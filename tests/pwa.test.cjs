const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');

test('manifest icons exist and match their declared sizes', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  assert.equal(manifest.display, 'standalone');
  for (const icon of manifest.icons) {
    const png = fs.readFileSync(path.join(root, icon.src));
    if (icon.type === 'image/svg+xml') {
      assert.match(png.toString(), /<svg[^>]*viewBox=/);
      assert.equal(icon.sizes, 'any');
      continue;
    }
    assert.equal(png.subarray(1,4).toString(), 'PNG');
    const [width, height] = icon.sizes.split('x').map(Number);
    assert.equal(png.readUInt32BE(16), width);
    assert.equal(png.readUInt32BE(20), height);
  }
});

test('worker caches the shell and serves offline navigation without intercepting live data', async () => {
  const scope = 'https://example.test/weather-map-mobile/';
  const handlers = {}, entries = new Map();
  const cache = {
    async addAll(urls) {
      for (const request of urls) {
        const url = typeof request === 'string' ? request : request.url;
        const relative = new URL(url).pathname.slice(new URL(scope).pathname.length);
        assert.ok(fs.existsSync(path.join(root, relative)), 'Missing shell file: '+relative);
        entries.set(url, {url});
      }
    },
    async match(request) { return entries.get(typeof request === 'string' ? request : request.url); }
  };
  const self = {
    registration:{scope}, clients:{async claim() {}},
    addEventListener(name, fn) { handlers[name] = fn; }
  };
  const caches = {async open() { return cache; }, async keys() { return []; }, async delete() {}};
  vm.runInNewContext(fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8'), {
    self, caches, URL, Request, fetch:async () => { throw Error('offline'); }
  });
  let pending;
  handlers.install({waitUntil(p) { pending = p; }});
  await pending;
  handlers.activate({waitUntil(p) { pending = p; }});
  await pending;
  handlers.fetch({request:{url:scope, method:'GET', mode:'navigate'},
    respondWith(p) { pending = p; }});
  assert.equal((await pending).url, scope+'index.html');
  for (const url of ['https://api.open-meteo.com/v1/forecast', scope+'api/forecast',
                     'https://tile.openstreetmap.org/1/0/0.png']) {
    let intercepted = false;
    handlers.fetch({request:{url, method:'GET', mode:'cors'},
      respondWith() { intercepted = true; }});
    assert.equal(intercepted, false);
  }
});
