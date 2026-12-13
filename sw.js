const CACHE_NAME = "masaze-pwa-v12";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-512-maskable.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME)
            .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

/* ══ PRZYPOMNIENIA W TLE (best-effort) ══
   Wspierane głównie na Androidzie/Chrome, gdy apka jest
   zainstalowana i ma zgodę "periodic-background-sync".
   Czyta te same dane co strona z IndexedDB (masazeDB/reminders),
   bo Service Worker nie ma dostępu do localStorage. */
const IDB_NAME = "masazeDB";
const IDB_VERSION = 2;
const IDB_STORE = "reminders";
const IDB_SETTINGS_STORE = "settings";

function swOpenDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(IDB_SETTINGS_STORE)) {
        db.createObjectStore(IDB_SETTINGS_STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function swNowHM(d) {
  return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}
function swTodayISO() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
function swAddDaysISO(baseISO, days) {
  const d = new Date(baseISO + "T00:00:00");
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

async function swCheckReminders() {
  try {
    const db = await swOpenDB();
    const now = new Date();
    const hm = swNowHM(now);
    const dziś = swTodayISO();
    const jutro = swAddDaysISO(dziś, 1);

    const settings = await new Promise(res => {
      const req = db.transaction(IDB_SETTINGS_STORE, "readonly").objectStore(IDB_SETTINGS_STORE).get("notif");
      req.onsuccess = () => res(req.result || { dayBeforeTime: "18:00", sameDayTime: "08:00" });
      req.onerror = () => res({ dayBeforeTime: "18:00", sameDayTime: "08:00" });
    });

    const tx = db.transaction(IDB_STORE, "readwrite");
    const store = tx.objectStore(IDB_STORE);

    const items = await new Promise(res => {
      const req = store.getAll();
      req.onsuccess = () => res(req.result || []);
      req.onerror = () => res([]);
    });

    for (const it of items) {
      const kogo = it.client ? " — " + it.client : "";
      const kiedy = it.time ? ` o ${it.time}` : "";

      if (it.date === jutro && !it.notifiedDayBefore && hm >= settings.dayBeforeTime) {
        await self.registration.showNotification("Jutro wizyta" + kogo, {
          body: `Zaplanowana na jutro${kiedy}.${it.service ? " " + it.service : ""}`,
          icon: "./icons/icon-192.png", badge: "./icons/icon-192.png"
        });
        it.notifiedDayBefore = true;
        store.put(it);
      }
      if (it.date === dziś && !it.notifiedSameDay && hm >= settings.sameDayTime) {
        await self.registration.showNotification("Dziś wizyta" + kogo, {
          body: `Zaplanowana na dziś${kiedy}.${it.service ? " " + it.service : ""}`,
          icon: "./icons/icon-192.png", badge: "./icons/icon-192.png"
        });
        it.notifiedSameDay = true;
        store.put(it);
      }
    }
  } catch (e) { /* ciche pominięcie */ }
}

self.addEventListener("periodicsync", event => {
  if (event.tag === "check-reminders") {
    event.waitUntil(swCheckReminders());
  }
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Strona (HTML): najpierw sieć, żeby poprawki docierały od razu; offline — z cache
  if (event.request.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith(".html")) {
    event.respondWith(
      fetch(event.request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => caches.match(event.request).then(c => c || caches.match("./index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      return fetch(event.request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => caches.match("./index.html"));
    })
  );
});
