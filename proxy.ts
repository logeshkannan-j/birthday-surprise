const UNLOCK_AT = Date.parse("2026-12-01T00:00:00+05:30");
const OPEN_WINDOW_MS = 30_000;
const OPEN_UNTIL = UNLOCK_AT + OPEN_WINDOW_MS;
const NO_STORE = "no-store, max-age=0, must-revalidate";

function page(body: string, status = 200): Response {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": NO_STORE,
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
    },
  });
}

function closedPage(): string {
  return `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Surprise closed</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;text-align:center;color:#fdeef2;background:radial-gradient(ellipse at 50% 20%,#2b1740,#120a1d 75%);font:16px/1.6 system-ui,sans-serif}
main{max-width:34rem}h1{font:italic 400 clamp(2.4rem,9vw,3.8rem)/1.06 Georgia,serif}p{color:#c9b3d6}
</style>
<main><p>For Helensnowfia</p><h1>This surprise has closed.</h1><p>The 30-second window has passed, so it can’t be opened anymore.</p></main></html>`;
}

export default function proxy(request: Request): Response | undefined {
  const url = new URL(request.url);
  const now = Date.now();

  if (url.pathname === "/_opening-window") {
    if (request.method !== "GET") {
      return new Response(null, { status: 405, headers: { "Cache-Control": NO_STORE } });
    }

    // "too early" is NOT "closed": before midnight the page just waits (her phone clock may be a few seconds fast, or
    // someone is testing from the admin panel). `now` lets the page correct her clock. Only after the window: 410.
    const allowed = now >= UNLOCK_AT && now < OPEN_UNTIL;
    const early = now < UNLOCK_AT;
    return Response.json(
      { allowed, early, now, wait: early ? UNLOCK_AT - now : 0 },
      {
        status: allowed || early ? 200 : 410,
        headers: { "Cache-Control": NO_STORE },
      },
    );
  }

  // Before midnight the normal page loads (its own countdown with Snowki, Jessi, the songs and the
  // admin panel), and during the 30-second window everything works as usual. Opening the envelope is
  // still checked by /_opening-window above, so it can only happen inside the window.
  if (now < OPEN_UNTIL) return;

  // After the window nobody can START the surprise any more: every page address is closed. But someone who opened
  // it in time must be able to keep going. The film (an iframe inside the page), the songs, the album, the scripts
  // and the fonts are all loaded later by the page itself, minutes after the envelope opened, so those requests
  // are let through. (Closing them too would stop the film from ever loading.)
  const path = url.pathname;
  const dest = request.headers.get("sec-fetch-dest") ?? "";
  const accept = request.headers.get("accept") ?? "";
  const referer = request.headers.get("referer") ?? "";
  const isPageAddress =
    dest === "document" || dest === "iframe" || dest === "frame" || dest === "embed" || dest === "object" ||
    (dest === "" && accept.includes("text/html")) || path === "/" || path.endsWith(".html");
  const isFilmFrame =
    (path === "/film" || path === "/film/" || path === "/film/index.html") &&
    (dest === "iframe" || (dest === "" && referer.startsWith(url.origin + "/")));

  if (isPageAddress && !isFilmFrame) return page(closedPage(), 410);
  return;
}
