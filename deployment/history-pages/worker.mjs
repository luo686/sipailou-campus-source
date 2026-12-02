const privateHeaders = {
  'Cache-Control': 'private, no-store',
  'Vary': 'Authorization',
  'X-Robots-Tag': 'noindex, nofollow',
};

export default {
  async fetch(request, env) {
    let pathname;
    try {
      pathname = new URL(request.url).pathname;
      for (let i = 0; i < 4 && pathname.includes('%'); i++) pathname = decodeURIComponent(pathname);
      pathname = pathname.replaceAll('\\', '/').replace(/\/{2,}/g, '/');
      pathname = new URL(`https://history.invalid${pathname}`).pathname;
    } catch {
      return new Response('无效的网址。', { status: 400 });
    }
    const protectedPath = pathname === '/versions' || pathname.startsWith('/versions/');
    if (!protectedPath) return env.ASSETS.fetch(request);

    const expected = env.HISTORY_LOGIN_SHA256;
    if (!/^[a-f0-9]{64}$/i.test(expected || '')) {
      return new Response('历史版本登录服务暂不可用。', { status: 503, headers: privateHeaders });
    }
    let authorized = false;
    const authorization = request.headers.get('Authorization') || '';
    if (authorization.startsWith('Basic ')) {
      try {
        const input = atob(authorization.slice(6));
        const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input)));
        const target = Uint8Array.from(expected.match(/../g), byte => parseInt(byte, 16));
        let difference = 0;
        for (let i = 0; i < digest.length; i++) difference |= digest[i] ^ target[i];
        authorized = difference === 0;
      } catch {
        authorized = false;
      }
    }
    if (!authorized) {
      return new Response('请使用管理员账号登录后查看历史版本。', {
        status: 401,
        headers: {
          ...privateHeaders,
          'Content-Type': 'text/plain; charset=utf-8',
          'WWW-Authenticate': 'Basic realm="Campus version history", charset="UTF-8"',
        },
      });
    }
    const upstream = await env.ASSETS.fetch(request);
    const response = new Response(upstream.body, upstream);
    for (const [key, value] of Object.entries(privateHeaders)) response.headers.set(key, value);
    return response;
  },
};
