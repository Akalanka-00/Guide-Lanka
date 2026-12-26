import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { site } from './site.config.mjs';

// GitHub Pages serves a project from a subfolder such as /guide-lanka. The publish
// workflow sets these two values. Everywhere else the site runs at the root.
const base = (process.env.BASE_PATH || '').replace(/\/$/, '');

// Pages are written with links like "/budget/". This adds the subfolder after a build.
const subfolderLinks = {
  name: 'subfolder-links',
  hooks: {
    'astro:build:done': ({ dir }) => {
      if (!base) return;
      const root = fileURLToPath(dir);
      for (const f of readdirSync(root, { recursive: true }).map(String).filter((f) => f.endsWith('.html'))) {
        const html = readFileSync(root + f, 'utf8');
        writeFileSync(root + f, html.replace(/((?:href|src)=")(\/(?!\/)[^"]*)/g, (all, attr, url) => (url === base || url.startsWith(base + '/') ? all : attr + base + url)));
      }
    },
  },
};

export default defineConfig({
  site: process.env.SITE_URL || site.url,
  base: base || '/',
  trailingSlash: 'always',
  integrations: [sitemap(), subfolderLinks],
});
