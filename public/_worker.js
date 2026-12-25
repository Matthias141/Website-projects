const CANONICAL_HOST = 'dayorecovery.tech';
const REDIRECT_HOSTS = new Set([
  'www.dayorecovery.tech',
  'ifedayo-idowu.pages.dev',
]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (REDIRECT_HOSTS.has(url.hostname)) {
      url.hostname = CANONICAL_HOST;
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }

    return env.ASSETS.fetch(request);
  },
};
