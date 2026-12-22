/* GENERATED — rebuilt with the app. Cache: 070246dc49b8 */
var CACHE = "repertoire-070246dc49b8";
/* The engine's files, in a cache of their own that NO update deletes (19 Dec). They are
   14 MB that have not changed since August, and every build used to throw them away with
   the old app: on a phone that meant downloading the engine again after each update,
   inside a start limit the download did not fit. The page fills this cache (see "GETTING
   THE ENGINE ONTO THE DEVICE" in the source); the name must match ENGINE_CACHE there. */
var ENGINE = "engine-sf18-lite-v1";
var ASSETS = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); })
    .then(function () { return self.skipWaiting(); }));
});

/* Every cache but this build's and the engine's is deleted, so old versions of the app
   cannot survive to be served later. */
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) { return k === CACHE || k === ENGINE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

/* Network first, falling back to the cache after a short wait. Cache first would open
   a few hundred milliseconds quicker and would also be the reason a fix appears not to
   have landed. Online he gets what is actually published; offline he gets the last
   version that worked. */
function fromNetwork(req, ms) {
  return new Promise(function (resolve, reject) {
    var t = setTimeout(function () { reject(new Error("slow")); }, ms);
    fetch(req).then(function (res) {
      clearTimeout(t);
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
      resolve(res);
    }, function (err) { clearTimeout(t); reject(err); });
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  if (new URL(req.url).origin !== self.location.origin) return;
  /* The engine: from the device if it is there, and otherwise straight from the network
     with no time limit and no fallback. The 2.5 s rule below is for the app's own page; on
     a 7 MB file over a slow link it turned "slow" into "failed". */
  /* Plain string tests, not a pattern: this text sits inside a template in build.mjs, which
     eats backslashes, and the first version shipped to the build as a syntax error. */
  var path = new URL(req.url).pathname, leaf = path.slice(path.lastIndexOf("/") + 1);
  if (leaf.indexOf("stockfish-") === 0 && (leaf.slice(-3) === ".js" || leaf.slice(-5) === ".wasm")) {
    e.respondWith(caches.open(ENGINE).then(function (c) { return c.match(req.url); })
      .then(function (hit) { return hit || fetch(req); }));
    return;
  }
  e.respondWith(fromNetwork(req, 2500).catch(function () {
    return caches.match(req).then(function (hit) { return hit || Response.error(); });
  }));
});
