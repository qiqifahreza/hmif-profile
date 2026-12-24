import worker from '../worker';
import { readPhoto } from './fixtures';
export default {
  async fetch(request,env) {
    const url = new URL(request.url);
    if (!env.STAGING_HASH || env.SUPABASE_SERVICE_ROLE_KEY || !url.hostname.endsWith('.pages.dev')) {
      return new Response('Staging only',{status:503});
    }
    const file = url.pathname.match(/^\/api\/preview\/([a-f0-9]{64}\.(png|jpg))$/);
    if (file) return readPhoto(file[1]);
    if (url.pathname==='/robots.txt') return new Response('User-agent: *\nDisallow: /\n');
    return worker.fetch(request,env);
  },
};
