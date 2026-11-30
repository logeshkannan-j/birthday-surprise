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

    const allowed = now >= UNLOCK_AT && now < OPEN_UNTIL;
    return Response.json(
      { allowed },
      {
        status: allowed ? 200 : 410,
        headers: { "Cache-Control": NO_STORE },
      },
    );
  }

  // Before midnight the normal page loads (its own countdown with Snowki, Jessi, the songs and the
  // admin panel), and during the 30-second window everything works as usual. Opening the envelope is
  // still checked by /_opening-window above, so it can only happen inside the window.
  if (now < OPEN_UNTIL) return;

  const isDocument =
    request.headers.get("accept")?.includes("text/html") ||
    url.pathname === "/" ||
    url.pathname.endsWith(".html") ||
    url.pathname === "/film" ||
    url.pathname === "/film/";

  return isDocument
    ? page(closedPage(), 410)
    : new Response(null, { status: 410, headers: { "Cache-Control": NO_STORE } });
}
