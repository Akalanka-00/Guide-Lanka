import { site } from '../../site.config.mjs';
export const GET = () => new Response(site.adsense.client
  ? `google.com, ${site.adsense.client.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`
  : '# No ad sellers yet\n');
