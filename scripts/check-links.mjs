// Checks every internal link in dist/ and basic SEO tags. Run after "npm run build".
import { readdirSync, readFileSync, existsSync } from 'node:fs';
const files = readdirSync('dist', { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
const base = (process.env.BASE_PATH || '').replace(/\/$/, '');
const bad = [], titles = new Set();
for (const f of files) {
  const h = readFileSync('dist/' + f, 'utf8');
  for (const [, u] of h.matchAll(/(?:href|src)="(\/[^"#?]*)/g))
  {
    if (!u.startsWith(base + '/')) { bad.push(`${f}: link misses the subfolder ${u}`); continue; }
    const p = u.slice(base.length);
    if (!existsSync('dist' + p + (p.endsWith('/') ? 'index.html' : ''))) bad.push(`${f}: broken link ${u}`);
  }
  const t = h.match(/<title>(.*?)<\/title>/)?.[1], d = h.match(/name="description" content="(.*?)"/)?.[1];
  if (!t || titles.has(t)) bad.push(`${f}: missing or duplicate title`);
  titles.add(t);
  if (!d || d.length > 175) bad.push(`${f}: description missing or long (${d?.length})`);
  if ((h.match(/<h1/g) || []).length !== 1) bad.push(`${f}: needs exactly one h1`);
}
console.log(bad.length ? bad.join('\n') : `${files.length} pages OK`);
process.exitCode = bad.length ? 1 : 0;
