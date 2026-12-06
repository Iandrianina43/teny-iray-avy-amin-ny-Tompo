/* Service worker — Teny iray avy amin'ny Tompo / Une parole du Seigneur
 * - Hors-ligne : pages déjà vues + pré-chargement des 30 prochains jours
 * - Notifications Web Push (verset du jour à minuit, heure de Madagascar)
 */
const VERSION = "v1";
const PAGES = `pages-${VERSION}`;
const ASSETS = `assets-${VERSION}`;
const SHELL = ["/", "/calendrier", "/manifest.webmanifest", "/icons/icon-192.png"];
const TZ = "Indian/Antananarivo";
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const ALL_KEYS = DAYS_IN_MONTH.flatMap((n, m) =>
  Array.from({ length: n }, (_, d) => `${String(m + 1).padStart(2, "0")}-${String(d + 1).padStart(2, "0")}`),
);

const OFFLINE_HTML = `<!doctype html><html lang="mg"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tsy misy internet</title><style>body{font:17px/1.6 system-ui,sans-serif;background:#f6efe3;color:#2a2119;display:grid;place-items:center;min-height:100dvh;margin:0;padding:24px;text-align:center}
a{display:inline-block;margin-top:16px;padding:12px 18px;border-radius:12px;background:#a8462a;color:#fff;text-decoration:none;font-weight:600}p{max-width:30ch;margin:8px auto}</style></head>
<body><main><p><svg width="35" height="44" viewBox="40 12 176 224" aria-hidden="true"><path fill="#1F2A63" d="M98 22H122V100H98ZM98 134H122V226H98ZM134 22H158V66H134ZM134 100H158V226H134Z"/><path fill="#9C3D74" d="M50 72H92V94H50ZM128 72H206V94H128ZM50 106H128V128H50ZM164 106H206V128H164Z"/></svg></p><p><strong>Tsy misy internet</strong><br>Mbola tsy voatahiry ato amin'ny finday ity andro ity.</p>
<p style="color:#5d4f42">Hors ligne : ce jour n'est pas encore enregistré sur le téléphone.</p>
<a href="/">Ny tenin'ny andro anio · Le verset du jour</a></main></body></html>`;

function todayKey() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  return `${parts.find((p) => p.type === "month").value}-${parts.find((p) => p.type === "day").value}`;
}

function upcomingDayUrls(count) {
  const start = ALL_KEYS.indexOf(todayKey());
  return Array.from({ length: count }, (_, i) => `/jour/${ALL_KEYS[(start + i) % ALL_KEYS.length]}`);
}

async function cacheUrls(urls) {
  const cache = await caches.open(PAGES);
  for (const url of urls) {
    try {
      if (await cache.match(url)) continue;
      const res = await fetch(url, { credentials: "same-origin" });
      if (res.ok) await cache.put(url, res);
    } catch {
      /* hors-ligne : on réessaiera plus tard */
    }
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PAGES);
      await Promise.allSettled(SHELL.map((u) => cache.add(u)));
      await cacheUrls(upcomingDayUrls(7));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = [PAGES, ASSETS];
      for (const k of await caches.keys()) if (!keep.includes(k)) await caches.delete(k);
      await self.clients.claim();
      cacheUrls(upcomingDayUrls(31));
    })(),
  );
});

// Messages depuis la page : pré-chargement à la demande
self.addEventListener("message", (event) => {
  const { type } = event.data || {};
  if (type === "warm") event.waitUntil(cacheUrls(upcomingDayUrls(31)));
  if (type === "download-all") {
    event.waitUntil(
      (async () => {
        await cacheUrls(ALL_KEYS.map((k) => `/jour/${k}`));
        const clients = await self.clients.matchAll();
        clients.forEach((c) => c.postMessage({ type: "download-all-done" }));
      })(),
    );
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  // Fichiers statiques versionnés : cache d'abord
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") || /\.(woff2?|png|svg|ico)$/.test(url.pathname)) {
    event.respondWith(
      caches.open(ASSETS).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      }),
    );
    return;
  }

  // Pages : réseau d'abord, puis cache (hors-ligne)
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(PAGES);
        try {
          const res = await fetch(req);
          if (res.ok) cache.put(url.pathname, res.clone());
          return res;
        } catch {
          const hit = await cache.match(url.pathname);
          if (hit) return hit;
          return new Response(OFFLINE_HTML, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
        }
      })(),
    );
  }
});

// ---- Notifications push ----
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data && event.data.text() };
  }
  const title = data.title || "Teny iray avy amin'ny Tompo";
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(title, {
        body: data.body || "",
        icon: "/icons/icon-192.png",
        badge: "/icons/badge-96.png",
        tag: data.tag || "verset-du-jour",
        renotify: true,
        data: { url: data.url || "/" },
      }),
      // profite du réveil pour mettre en cache la page annoncée
      data.url ? cacheUrls([data.url]) : Promise.resolve(),
    ]),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || "/";
  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const c of all) {
        if ("focus" in c) {
          await c.navigate(target).catch(() => {});
          return c.focus();
        }
      }
      return self.clients.openWindow(target);
    })(),
  );
});
