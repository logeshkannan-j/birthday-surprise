const UNLOCK_AT = Date.parse("2026-12-01T00:00:00+05:30");
const NO_STORE = "no-store, max-age=0, must-revalidate";

// No time limit any more: from 12:00 midnight the surprise opens any time (there used to be a 30-second window).
// This only tells the page the server's time, so her envelope opens at the real midnight even if her phone's clock
// is a few seconds off. Every other request passes straight through.
export default function proxy(request: Request): Response | undefined {
  const url = new URL(request.url);

  if (url.pathname === "/_opening-window") {
    if (request.method !== "GET") {
      return new Response(null, { status: 405, headers: { "Cache-Control": NO_STORE } });
    }
    const now = Date.now();
    const early = now < UNLOCK_AT;
    return Response.json(
      { allowed: !early, early, now, wait: early ? UNLOCK_AT - now : 0 },
      { status: 200, headers: { "Cache-Control": NO_STORE } },
    );
  }

  return;
}
