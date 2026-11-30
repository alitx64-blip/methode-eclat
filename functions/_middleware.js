export function onRequest({ request, next }) {
  if (new URL(request.url).pathname === "/sw.js" && request.method === "GET") return next();
  return new Response(request.method === "HEAD" ? null : "Cette page a été retirée.", {
    status: 410,
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });
}
