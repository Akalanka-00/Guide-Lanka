// Reads opening times such as "Tu-Sa 09:00-17:00; Su off" or "9AM-5PM daily".
// Anything more complicated is shown as it was written, without "Open now".

type Span = [from: number, to: number];
export type Week = Span[][]; // Monday first, minutes after midnight

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SHORT = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const DAY = `(?:${SHORT.join('|')})`;
const RULE = new RegExp(`^(${DAY}(?:-${DAY})?(?:[ ,]+${DAY}(?:-${DAY})?)*)?[ :]*(off|closed|\\d\\d?:\\d\\d-\\d\\d?:\\d\\d(?:[ ,]+\\d\\d?:\\d\\d-\\d\\d?:\\d\\d)*)$`, 'i');

const minutes = (time: string) => {
  const [hour, minute] = time.split(':').map(Number);
  return hour! * 60 + minute!;
};

const tidy = (text: string) =>
  text
    .replace(/[–—‑−]/g, '-')
    .replace(/\bnoon\b/gi, '12:00')
    // "2-4PM" leaves out the first PM. In "9-5PM" the first one must be AM.
    .replace(/(\d{1,2})((?:[:.]\d\d)?)\s*-\s*(\d{1,2})((?:[:.]\d\d)?)\s*([ap])m\b/gi, (_, from, a, to, b, half: string) => {
      const first = Number(from) % 12 < Number(to) % 12 ? half : half.toLowerCase() === 'p' ? 'a' : 'p';
      return `${from}${a}${first}m-${to}${b}${half}m`;
    })
    .replace(/(\d{1,2})(?:[:.](\d\d))?\s*([ap])\.?m\b\.?/gi, (_, hour: string, minute = '00', half: string) => {
      const value = (Number(hour) % 12) + (half.toLowerCase() === 'p' ? 12 : 0);
      return `${value}:${minute}`;
    })
    .replace(/\b(mon|tue|wed|thu|fri|sat|sun)(?:s|rs?|nes|ur)?(?:day)?s?\b/gi, (day) => day[0]!.toUpperCase() + day[1]!.toLowerCase())
    .replace(/\bM\b/g, 'Mo')
    .replace(/\bW\b/g, 'We')
    .replace(/\bF\b/g, 'Fr')
    .replace(/\b(open|daily|every day|all week|Mo-Su)\b[ ,:]*/gi, '')
    .replace(/\s*(?:-|\bto\b)\s*/g, '-')
    .replace(/[\s.,;]+$/, '')
    .trim();

export function readHours(text: string): Week | null {
  if (/^(24\/7|24 hours|open 24 hours)$/i.test(text.trim())) return DAYS.map(() => [[0, 1440]]);
  const week: Week = DAYS.map(() => []);
  const rules = tidy(text)
    .split(/\s*;\s*|,\s*(?=[A-Z][a-z]\b.*\d)/)
    .filter((rule) => rule && !/^PH\b/.test(rule));
  if (!rules.length) return null;
  for (const rule of rules) {
    const match = RULE.exec(rule);
    if (!match) return null;
    const days = new Set<number>();
    for (const part of match[1]?.split(/[ ,]+/) ?? ['Mo-Su']) {
      const [from, to = from] = part.split('-').map((day) => SHORT.findIndex((item) => item.toLowerCase() === day.toLowerCase()));
      for (let day = from!; ; day = (day + 1) % 7) {
        days.add(day);
        if (day === to) break;
      }
    }
    const spans = [...match[2]!.matchAll(/(\d\d?:\d\d)-(\d\d?:\d\d)/g)].map(([, from, to]): Span => {
      const start = minutes(from!);
      const end = minutes(to!);
      return [start, end <= start ? end + 1440 : end];
    });
    if (spans.some(([from, to]) => from >= 1440 || to > 2880)) return null;
    for (const day of days) week[day] = spans;
  }
  return week.some((spans) => spans.length) ? week : null;
}

const clock = (value: number) => `${String(Math.floor(value / 60) % 24).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;

/** The day and minute in Sri Lanka, wherever the visitor is. */
function colomboNow() {
  const now = new Date(Date.now() + 5.5 * 3600_000);
  return { day: (now.getUTCDay() + 6) % 7, minute: now.getUTCHours() * 60 + now.getUTCMinutes() };
}

export function openNow(week: Week) {
  const { day, minute } = colomboNow();
  for (const [offset, at] of [[0, minute], [6, minute + 1440]] as const) {
    const span = week[(day + offset) % 7]!.find(([from, to]) => at >= from && at < to);
    if (span) return { open: true, text: span[1] - span[0] === 1440 ? 'Open all day' : `Open now, closes at ${clock(span[1])}` };
  }
  for (let offset = 0; offset < 8; offset++) {
    const next = week[(day + offset) % 7]!.find(([from]) => offset > 0 || from > minute);
    if (!next) continue;
    const when = offset === 0 ? '' : offset === 1 ? 'tomorrow ' : `on ${DAYS[(day + offset) % 7]} `;
    return { open: false, text: `Closed now, opens ${when}at ${clock(next[0])}` };
  }
  return { open: false, text: 'Closed' };
}

/** "Tuesday to Saturday 09:00–17:00". Days that are not named are closed. */
export function sayWeek(week: Week) {
  const say = (spans: Span[]) => spans.map(([from, to]) => `${clock(from)}–${clock(to)}`).join(' and ');
  const groups: { from: number; to: number; text: string }[] = [];
  week.forEach((spans, day) => {
    const text = say(spans);
    const last = groups.at(-1);
    if (last?.text === text) last.to = day;
    else groups.push({ from: day, to: day, text });
  });
  return groups
    .filter((group) => group.text)
    .map(({ from, to, text }) => {
      if (to - from === 6) return text === '00:00–00:00' ? 'Every day, day and night' : `Every day ${text}`;
      return `${DAYS[from]}${to > from ? ` to ${DAYS[to]}` : ''} ${text}`;
    })
    .join(', ');
}
