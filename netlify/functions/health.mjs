export default async function handler(request) {
  const url = new URL(request.url);
  return new Response(
    JSON.stringify({
      ok: true,
      service: 'portfolio-api',
      project: 'daffa-zain-portfolio',
      path: url.pathname,
      timestamp: new Date().toISOString(),
    }),
    {
      status: 200,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
      },
    }
  );
}
