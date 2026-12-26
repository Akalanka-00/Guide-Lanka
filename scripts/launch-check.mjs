import { site } from '../site.config.mjs';
const missing = [
  [site.url.includes('example.com'), 'url: set your real domain'],
  [!site.author, 'author: add your name'],
  [!site.authorBio, 'authorBio: add a short true bio'],
  [!site.contactEmail, 'contactEmail: add a public contact address'],
].filter(([bad]) => bad).map(([, m]) => m);
const c = site.adsense.client;
if (c && !/^ca-pub-\d{16}$/.test(c)) missing.push('adsense.client: should look like ca-pub- followed by 16 digits');
if (missing.length) {
  console.log('Not ready to launch. Fix these in site.config.mjs:\n- ' + missing.join('\n- '));
  process.exitCode = 1;
} else console.log('Settings are complete.' + (c ? '' : ' AdSense is off until you add your publisher ID.'));
