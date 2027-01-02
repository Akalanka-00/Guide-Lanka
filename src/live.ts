// Information for a destination from free services that need no key: Wikipedia, Wikivoyage, OpenStreetMap and
// MET Norway. The places are saved in Firebase once a month. A part that is not saved is loaded here, live.
import type { Destination } from './destinations';
import { readSaved } from './firebase';
import { readHours, type Week } from './hours';

type Point = [lat: number, lon: number];
export type Hours = { text: string; week: Week | null; year?: string; from: 'Wikivoyage' | 'OpenStreetMap' };
export type Sight = {
  name: string;
  at?: Point;
  /** Kilometres from the destination, in a straight line. */
  km?: number;
  text?: string;
  file?: string;
  photo?: { src: string; page: string; credit: string };
  hours?: Hours;
  article?: string;
  wikidata?: string;
  size: number;
};
export type Food = { name: string; kind: string; at: Point; km: number; hours: Hours };
export type Nearby = { sights: Sight[]; others: Sight[] };

const json = async (url: string, init?: RequestInit) => {
  const answer = await fetch(url, { ...init, signal: AbortSignal.timeout(20_000) });
  if (!answer.ok) throw new Error(`${new URL(url).host} answered ${answer.status}`);
  return answer.json();
};

/** Keeps an answer until the tab is closed, so going back does not ask the services again. */
async function remember<T>(key: string, load: () => Promise<T>): Promise<T> {
  try {
    const saved = sessionStorage.getItem(key);
    if (saved) return JSON.parse(saved) as T;
  } catch {
    // Storage can be switched off. The page works without it.
  }
  const value = await load();
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Same here.
  }
  return value;
}

type WikiPage = {
  title: string;
  missing?: boolean;
  description?: string;
  extract?: string;
  length?: number;
  pageimage?: string;
  coordinates?: { lat: number; lon: number }[];
  pageprops?: { wikibase_item?: string };
  imageinfo?: { thumburl?: string; descriptionurl: string; extmetadata?: Record<string, { value: string } | undefined> }[];
};

const wiki = async (site: 'wikipedia' | 'wikivoyage', query: Record<string, string>) =>
  json(`https://en.${site}.org/w/api.php?${new URLSearchParams({ format: 'json', formatversion: '2', origin: '*', ...query })}`);
const wikiPages = async (query: Record<string, string>): Promise<WikiPage[]> =>
  (await wiki('wikipedia', { action: 'query', ...query })).query?.pages ?? [];

const distance = ([lat1, lon1]: Point, [lat2, lon2]: Point) => {
  const rad = Math.PI / 180;
  const x = (lon2 - lon1) * rad * Math.cos(((lat1 + lat2) / 2) * rad);
  return 6371 * Math.hypot(x, (lat2 - lat1) * rad);
};

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—' };

/** Text without tags. It also runs outside a browser, and the result is only ever shown as text. */
const plain = (html: string) =>
  html
    .replace(/<(style|script)\b[\s\S]*?<\/\1>|<[^>]*>/gi, '')
    .replace(/&(?:#x([\da-f]{1,6})|#(\d{1,7})|(\w+));/gi, (all, hex?: string, number?: string, name?: string) => {
      if (name) return ENTITIES[name] ?? all;
      const code = hex ? parseInt(hex, 16) : Number(number);
      return code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/\s+/g, ' ')
    .trim();

/** The first sentences, up to about `limit` letters. */
export const shorten = (text: string, limit: number) => {
  if (text.length <= limit) return text;
  const end = text.slice(0, limit).search(/[.!?](?= [^.!?]*$)/);
  return end > limit / 3 ? text.slice(0, end + 1) : `${text.slice(0, limit).replace(/\s+\S*$/, '')}…`;
};

/* Wikipedia: places with a photo */

const SIGHT =
  /temple|stupa|vihar|devala|kovil|fort|castle|museum|waterfall|falls|lighthouse|beach|headland|island|islet|lake|lagoon|garden|park|reserve|sanctuary|bridge|mountain|peak|hill|sacred tree|church|cathedral|mosque|library|spring|monaster|hermitage|statue|ancient|archaeolog|historic|ruins?\b|palace|monument|relic|reservoir|cave|elephant|pools|post office|market|structure/i;
const NOT_SIGHT =
  /school|college|convent|hospital|hotel|railway station|stadium|\btown\b|\bcity\b|\bvillage\b|place in|district|province|secretariat|diocese|massacre|attack|battle|siege|accident|bombing|disaster|prison|power|hydro|\broad\b|airport|kingdom|capture of|destruction|air raid|incident|garrison|\bclub\b|institute|mill\b|wreck|\briver\b|stream|conflict|engagement|\bdam in\b|residence|person|politician|cricketer/i;

async function fromWikipedia(centre: Point): Promise<Sight[]> {
  const pages = await wikiPages({
    generator: 'geosearch',
    ggscoord: centre.join('|'),
    ggsradius: '10000',
    ggslimit: '100',
    prop: 'pageimages|description|pageprops|coordinates|info',
    piprop: 'name',
    pilimit: '50',
    colimit: '100',
    ppprop: 'wikibase_item',
  });
  return pages
    .filter((page) => page.pageimage && SIGHT.test(`${page.title} ${page.description}`) && !NOT_SIGHT.test(`${page.title} ${page.description}`))
    .map((page) => ({
      name: page.title.replace(/ \(.*\)$|, (?!.*,).*$/, ''),
      article: page.title,
      at: page.coordinates?.[0] && ([page.coordinates[0].lat, page.coordinates[0].lon] as Point),
      file: page.pageimage!.replace(/_/g, ' '),
      wikidata: page.pageprops?.wikibase_item,
      size: page.length ?? 0,
    }));
}

/* Wikivoyage: the See and Do lists, which often have opening times */

/** Cuts text at `|`, but not inside links and templates. */
function cut(text: string) {
  const parts: string[] = [];
  let part = '';
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const two = text.slice(i, i + 2);
    if (two === '{{' || two === '[[') depth++;
    if (two === '}}' || two === ']]') depth--;
    if (text[i] === '|' && depth === 0) {
      parts.push(part);
      part = '';
    } else part += text[i];
  }
  return [...parts, part];
}

const fromWikitext = (text = '') =>
  plain(
    text
      .replace(/<ref[\s\S]*?(?:<\/ref>|\/>)|<!--[\s\S]*?-->|\{\{[^{}]*\}\}/g, '')
      .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')
      .replace(/\[https?:\S+ ?([^\]]*)\]/g, '$1')
      .replace(/'{2,}/g, ''),
  );

async function fromWikivoyage(article: string): Promise<Sight[]> {
  const answer = await wiki('wikivoyage', { action: 'parse', prop: 'wikitext', redirects: '1', page: article.replace(/_/g, ' ') });
  const wikitext: string = answer.parse?.wikitext ?? '';
  const sights: Sight[] = [];
  for (const [, , section] of wikitext.matchAll(/^==\s*(See|Do)\s*==\s*$([\s\S]*?)(?=^==[^=]|$(?![\s\S]))/gm)) {
    for (const start of section!.matchAll(/\{\{\s*(?:see|do|listing)\s*\|/gi)) {
      let depth = 0;
      let end = start.index;
      do {
        if (section!.startsWith('{{', end)) depth++, (end += 2);
        else if (section!.startsWith('}}', end)) depth--, (end += 2);
        else end++;
      } while (depth > 0 && end < section!.length);
      const field: Record<string, string> = {};
      for (const part of cut(section!.slice(start.index + 2, end - 2)).slice(1)) {
        const [key, ...value] = part.split('=');
        field[key!.trim()] = value.join('=').trim();
      }
      const name = fromWikitext(field.name);
      if (!name) continue;
      const hours = fromWikitext(field.hours);
      // Old prices are worse than none.
      const text = fromWikitext(field.content)
        .split(/(?<=[.!?]) (?=[A-Z])/)
        .filter((sentence) => !/\b(Rs|LKR|USD|rupees?)\b|[$€£]|\(updated/i.test(sentence))
        .join(' ');
      const at: Point = [Number(field.lat), Number(field.long)];
      sights.push({
        name,
        at: at[0] && at[1] ? at : undefined,
        text: text.length > 20 ? shorten(text, 220) : undefined,
        file: field.image?.replace(/^(File|Image):/i, '').replace(/_/g, ' ') || undefined,
        hours: hours ? { text: hours, week: readHours(hours), year: field.lastedit?.slice(0, 4) || undefined, from: 'Wikivoyage' } : undefined,
        article: field.wikipedia || undefined,
        wikidata: field.wikidata || undefined,
        size: 3000,
      });
    }
  }
  return sights;
}

/* OpenStreetMap: opening times, and places to eat */

export type MapTime = { tags: Record<string, string>; at: Point; hours: Hours };
export type MapPlaces = { times: MapTime[]; food: Food[] };
type MapItem = { lat?: number; lon?: number; center?: { lat: number; lon: number }; tags: Record<string, string> };

const fromMap = (place: Destination) =>
  remember(`map-${place.slug}`, async () => {
    const around = centres(place)
      .map((centre) => `nwr(around:12000,${centre.join()})[name][opening_hours][~"^(tourism|historic|leisure|amenity)$"~"^(attraction|museum|viewpoint|zoo|gallery|park|garden|nature_reserve|fort|archaeological_site|ruins|place_of_worship)$"];`)
      .join('');
    const eat = `nwr(around:6000,${(place.around?.[0] ?? place.map).join()})[name][opening_hours][amenity~"^(restaurant|cafe)$"];`;
    const ask = (): Promise<{ elements: MapItem[] }> =>
      json('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: new URLSearchParams({ data: `[out:json][timeout:15];(${around}${eat});out center tags 150;` }),
      });
    // The free map server is sometimes busy, so ask once more a little later.
    const answer = await ask().catch(async () => {
      await new Promise((done) => setTimeout(done, 8000));
      return ask();
    });
    return answer.elements.map(({ tags, center, lat, lon }) => ({
      tags,
      at: [center?.lat ?? lat!, center?.lon ?? lon!] as Point,
      hours: { text: tags.opening_hours!, week: readHours(tags.opening_hours!), from: 'OpenStreetMap' } as Hours,
    }));
  });

/* Putting it together */

const centres = (place: Destination): Point[] => [place.map, ...(place.around ?? []).filter((point) => point.join() !== place.map.join())];
const COMMON = /^(sri|lanka|temple|church|museum|national|fort|park|beach|lake|fall|ancient|royal|raja|maha|vihara|viharaya|the|of|and|saint|st|old|dutch|archaeological)$/;
const words = (name: string) =>
  name
    .toLowerCase()
    .normalize('NFD')
    .replace(/['’]s?\b|[\u0300-\u036f]/g, '')
    .split(/[^a-z]+/)
    .filter((word) => word.length > 2)
    .map((word) => word.replace(/s$/, ''));

function isSame(a: Sight, b: Pick<Sight, 'name' | 'at' | 'wikidata' | 'article'>, town: string[]) {
  if (a.wikidata && b.wikidata) return a.wikidata === b.wikidata;
  if (a.article && a.article === b.article) return true;
  const first = words(a.name);
  const second = words(b.name);
  if (first.join() === second.join()) return true;
  if (!a.at || !b.at) return false;
  const shared = first.filter((word) => second.includes(word) && !COMMON.test(word) && !town.includes(word)).length;
  return shared > 0 && distance(a.at, b.at) < (shared > 1 ? 3 : 0.6);
}

/**
 * Opening times do not belong to the photo, so they are added when the map answers.
 * `complete` is for saving: one missing answer is then an error, so half a list never replaces a full one.
 */
export async function collectSights(place: Destination, complete = false): Promise<Nearby> {
  return remember(`sights-${place.slug}`, async () => {
    const answers = await Promise.allSettled([
      place.voyage ? fromWikivoyage(place.voyage) : Promise.resolve([]),
      ...centres(place).map(fromWikipedia),
    ]);
    const lost = answers.find((answer) => answer.status === 'rejected');
    if (complete && lost) throw lost.reason;
    const found = answers.filter((answer) => answer.status === 'fulfilled');
    if (!found.length || answers.slice(1).every((answer) => answer.status === 'rejected')) throw new Error('No answer from Wikipedia');

    const town = words(place.town ?? place.name);
    const own = decodeURIComponent(place.pedia).replace(/_/g, ' ');
    const all: Sight[] = [];
    // Wikipedia goes first: its names and photos are better. Wikivoyage then adds its text and times.
    for (const sight of [...found.slice(1), found[0]!].flatMap((answer) => answer.value)) {
      if (sight.article === own || words(sight.name).join() === town.join()) continue;
      const same = all.find((other) => isSame(other, sight, town));
      if (same) {
        same.text ??= sight.text;
        same.hours ??= sight.hours;
        same.file ??= sight.file;
        same.size += 3000;
      } else all.push(sight);
    }
    for (const sight of all) {
      sight.km = sight.at && distance(place.map, sight.at);
      if (sight.hours) sight.size += 20_000;
      sight.size /= 1 + (sight.km ?? 5) / 8; // closer places first
    }
    all.sort((a, b) => b.size - a.size);

    const withPhoto = all.filter((sight) => sight.file).slice(0, 12);
    const noText = withPhoto.filter((sight) => !sight.text && sight.article);
    const [texts, photos] = await Promise.all([
      noText.length
        ? wikiPages({ titles: noText.map((sight) => sight.article).join('|'), prop: 'extracts', exintro: '1', explaintext: '1', exlimit: '20' })
        : [],
      withPhoto.length
        ? wikiPages({
            titles: withPhoto.map((sight) => `File:${sight.file}`).join('|'),
            prop: 'imageinfo',
            iiprop: 'url|extmetadata',
            iiurlwidth: '960',
            iiextmetadatafilter: 'Artist|LicenseShortName',
          })
        : [],
    ]);
    for (const sight of withPhoto) {
      const extract = texts.find((page) => page.title === sight.article)?.extract;
      if (!sight.text && extract) {
        // Names in other scripts and sounds in brackets make the first line hard to read.
        sight.text = shorten(extract.replace(/\s*\([^()]*(?:\([^()]*\)[^()]*)*\)/g, '').replace(/\s+/g, ' ').replace(/ ,/g, ','), 220);
      }
      const info = photos.find((page) => page.title.slice(5) === sight.file![0]!.toUpperCase() + sight.file!.slice(1))?.imageinfo?.[0];
      if (!info?.thumburl) continue;
      const artist = shorten(plain(info.extmetadata?.Artist?.value ?? ''), 60);
      sight.photo = {
        src: info.thumburl,
        page: info.descriptionurl,
        credit: [artist, info.extmetadata?.LicenseShortName?.value].filter(Boolean).join(', ') || 'Wikimedia Commons',
      };
    }
    return {
      sights: withPhoto.filter((sight) => sight.photo),
      others: all.filter((sight) => !sight.file && (sight.hours || (sight.text && sight.at))).slice(0, 8),
    };
  });
}

export async function collectMap(place: Destination): Promise<MapPlaces> {
  const items = await fromMap(place);
  const start = place.around?.[0] ?? place.map;
  const eats = items.filter(({ tags }) => /^(restaurant|cafe)$/.test(tags.amenity ?? ''));
  return {
    times: items.filter((item) => !eats.includes(item)),
    food: eats
      .map(({ tags, at, hours }): Food => ({
        name: tags['name:en'] ?? tags.name!,
        kind: [tags.cuisine?.split(';').slice(0, 2).join(' and ').replace(/_/g, ' '), tags.amenity === 'cafe' ? 'café' : 'restaurant'].filter(Boolean).join(' '),
        at,
        km: distance(start, at),
        hours,
      }))
      .filter((item) => item.hours.week)
      .sort((a, b) => a.km - b.km)
      .slice(0, 9),
  };
}

/** Adds the times from the map to the places already found, and lists the rest. */
export function addTimes(place: Destination, { sights, others }: Nearby, times: MapTime[]): Nearby {
  const town = words(place.town ?? place.name);
  const result = { sights: sights.map((item) => ({ ...item })), others: others.map((item) => ({ ...item })) };
  for (const { tags, at, hours } of times) {
    const name = tags['name:en'] ?? tags.name!;
    const same = [...result.sights, ...result.others].find((item) => isSame(item, { name, at, wikidata: tags.wikidata }, town));
    // A time we can read beats one we can only show.
    if (same) same.hours = same.hours?.week ? same.hours : hours;
    else if (words(name).join() !== town.join()) result.others.push({ name, at, km: distance(place.map, at), hours, size: 0 });
  }
  result.others = result.others.sort((a, b) => Number(!!b.hours) - Number(!!a.hours)).slice(0, 9);
  return result;
}

/** The start of the Wikipedia article about the destination. */
export const collectStory = (place: Destination) =>
  remember(`story-${place.slug}`, async () => {
    const [page] = await wikiPages({ titles: decodeURIComponent(place.pedia), redirects: '1', prop: 'extracts', exintro: '1', explaintext: '1' });
    return (page?.extract ?? '')
      .replace(/\s*\([^()\n]*(?:\([^()\n]*\)[^()\n]*)*\)/g, '')
      .split(/\n+/)
      .map((part) => part.trim())
      .filter((part) => part.length > 60)
      .slice(0, 2)
      .map((part) => shorten(part, 600));
  });

/* What the pages ask for: the saved copy first */

export type Place = { sights: Nearby; map: MapPlaces; story: string[] };

export const loadSights = async (place: Destination) => (await readSaved(place.slug)).sights ?? collectSights(place);
export const loadMap = async (place: Destination) => (await readSaved(place.slug)).map ?? collectMap(place);
export const loadStory = async (place: Destination) => (await readSaved(place.slug)).story ?? collectStory(place);

/* Weather */

type MetStep = {
  time: string;
  data: {
    instant: { details: { air_temperature: number } };
    next_1_hours?: { summary: { symbol_code: string }; details: { precipitation_amount?: number } };
    next_6_hours?: { summary: { symbol_code: string }; details: { precipitation_amount?: number } };
  };
};
export type Sky = 'sun' | 'part' | 'cloud' | 'rain' | 'storm';
export type Weather = { now: number; sky: Sky; days: { name: string; high: number; sky: Sky; rain: number }[] };

const skyOf = (code = ''): Sky =>
  /thunder/.test(code) ? 'storm' : /rain|sleet|snow/.test(code) ? 'rain' : /clearsky|fair/.test(code) ? 'sun' : /partly/.test(code) ? 'part' : 'cloud';

export async function loadWeather({ map: [lat, lon] }: Destination): Promise<Weather> {
  const answer = await json(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat}&lon=${lon}`);
  const steps: MetStep[] = answer.properties.timeseries;
  const local = (step: MetStep) => new Date(Date.parse(step.time) + 5.5 * 3600_000).toISOString();
  const days = new Map<string, MetStep[]>();
  for (const step of steps) {
    const date = local(step).slice(0, 10);
    days.set(date, [...(days.get(date) ?? []), step]);
  }
  const current = steps.filter((step) => Date.parse(step.time) <= Date.now()).at(-1) ?? steps[0]!;
  return {
    now: Math.round(current.data.instant.details.air_temperature),
    sky: skyOf((current.data.next_1_hours ?? current.data.next_6_hours)?.summary.symbol_code),
    days: [...days]
      .slice(1, 5)
      .map(([date, list]) => {
        const noon = list.find((step) => Number(local(step).slice(11, 13)) >= 11 && step.data.next_6_hours) ?? list[0]!;
        return {
          name: new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: 'UTC' }).format(new Date(date)),
          high: Math.round(Math.max(...list.map((step) => step.data.instant.details.air_temperature))),
          sky: skyOf(noon.data.next_6_hours?.summary.symbol_code),
          rain: list.reduce((sum, step) => sum + ((step.data.next_1_hours ?? step.data.next_6_hours)?.details.precipitation_amount ?? 0), 0),
        };
      }),
  };
}
