interface MiddlewareEnv {
  ASSETS: Fetcher;
}

const BLOCKED_PATH_RE = /(?:^|\/)\.(?:env|git|htaccess|DS_Store)|\.md$|^\/(?:wp-admin|wp-login|phpmyadmin)/i;

export const onRequest: PagesFunction<MiddlewareEnv> = async (context) => {
  const url = new URL(context.request.url);
  const pathname = url.pathname;
  if (pathname.startsWith('/api/')) {
    return context.next();
  }
  if (BLOCKED_PATH_RE.test(pathname)) {
    return new Response('Not Found', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
  const response = await context.next();
  if (response.status === 404 && !pathname.includes('.')) {
    const indexUrl = new URL('/index.html', url.origin);
    const indexRes = await context.env.ASSETS.fetch(new Request(indexUrl.toString(), { method: 'GET' }));
    const headers = new Headers(indexRes.headers);
    headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
    return new Response(indexRes.body, { status: 200, headers });
  }
  return response;
};
