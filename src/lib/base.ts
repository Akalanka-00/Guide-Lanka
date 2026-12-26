// For links made in the browser. Links in page HTML are handled by astro.config.mjs.
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const link = (path: string) => base + path;
