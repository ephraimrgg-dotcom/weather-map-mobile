const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');

function viewer() {
  let image;
  const slider = {value:'90'};
  const canvas = {
    getContext() {
      return {
        createImageData(w,h) { return {data:new Uint8ClampedArray(w*h*4)}; },
        putImageData(data) { image = data.data; }
      };
    },
    toDataURL() { return 'data:image/png;base64,example'; }
  };
  const context = vm.createContext({
    document:{getElementById() { return slider; }, createElement() { return canvas; }},
    L:{imageOverlay() { return {addTo() { return this; }, remove() {}}; }}
  });
  const source = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  vm.runInContext(source.slice(0, source.indexOf('async function boot()')), context);
  return {context, slider, image:() => image};
}

test('opacity defaults to 90% and supports the full 20–100% range', () => {
  const {context, slider} = viewer();
  const opacity = () => vm.runInContext('weatherOpacity()', context);
  assert.equal(opacity(), .9);
  slider.value = '20'; assert.equal(opacity(), .2);
  slider.value = '100'; assert.equal(opacity(), 1);
  slider.value = '5'; assert.equal(opacity(), .2);
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /id="opacity"[^>]*min="20" max="100" value="90"/);
});

test('rain traces are transparent while measurable rain and other fields render', () => {
  const {context, image} = viewer();
  const draw = (field, value) => {
    vm.runInContext("field='"+field+"'; drawGrid(Array(4).fill("+value+"),2,2,[{lat:1,lon:0},{lat:1,lon:1},{lat:0,lon:0},{lat:0,lon:1}])", context);
    return image().filter((_, i) => i%4 === 3);
  };
  for (const value of [0, .05]) assert.ok(draw('precipitation', value).every(a => a === 0));
  for (const value of [.1, 1]) assert.ok(draw('precipitation', value).every(a => a === 255));
  assert.ok(draw('wind_speed', 0).every(a => a === 255));
});
