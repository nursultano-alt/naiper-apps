const CLEAN_ROUTES = new Map([
  ["/", "/index.html"],
  ["/index", "/index.html"],
  ["/apps", "/apps.html"],
  ["/download", "/download.html"],
  ["/guide", "/guide.html"],
  ["/architecture", "/architecture.html"],
  ["/faq", "/faq.html"],
  ["/support", "/support.html"]
]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;

    if (pathname === "/api/health") {
      return withSecurityHeaders(
        new Response(
          JSON.stringify({
            ok: true,
            service: "naiper-apps-portal",
            domain: "apps.naiper.dev",
            pages: Array.from(CLEAN_ROUTES.keys())
          }),
          {
            status: 200,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Cache-Control": "no-store"
            }
          }
        )
      );
    }

    const mapped = CLEAN_ROUTES.get(pathname);
    if (mapped) {
      const rewritten = new URL(mapped, url.origin);
      const assetReq = new Request(rewritten.toString(), request);
      const res = await env.ASSETS.fetch(assetReq);
      return withSecurityHeaders(res);
    }

    const assetRes = await env.ASSETS.fetch(request);
    if (assetRes.status === 404 && !pathname.includes(".")) {
      const notFoundReq = new Request(new URL("/index.html", url.origin).toString(), request);
      const fallback = await env.ASSETS.fetch(notFoundReq);
      return withSecurityHeaders(fallback, 404);
    }

    return withSecurityHeaders(assetRes);
  }
};

function withSecurityHeaders(response, overrideStatus) {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "SAMEORIGIN");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  return new Response(response.body, {
    status: overrideStatus || response.status,
    statusText: response.statusText,
    headers
  });
}
