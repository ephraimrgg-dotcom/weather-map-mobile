// Generate the bundled PNG icons using only Node.js built-ins.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');

const table = Array.from({length:256}, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
function chunk(type, data) {
  const name = Buffer.from(type);
  let crc = 0xffffffff;
  for (const byte of Buffer.concat([name, data])) crc = table[(crc ^ byte) & 255] ^ (crc >>> 8);
  const out = Buffer.alloc(data.length + 12);
  out.writeUInt32BE(data.length, 0);
  name.copy(out, 4);
  data.copy(out, 8);
  out.writeUInt32BE((crc ^ 0xffffffff) >>> 0, data.length + 8);
  return out;
}
function circle(x, y, cx, cy, r) {
  return (x-cx)**2 + (y-cy)**2 <= r*r;
}
function line(x, y, ax, ay, bx, by, r) {
  const dx = bx-ax, dy = by-ay;
  const t = Math.max(0, Math.min(1, ((x-ax)*dx + (y-ay)*dy)/(dx*dx+dy*dy)));
  return circle(x, y, ax+t*dx, ay+t*dy, r);
}
function pixel(x, y) {
  if (line(x,y,.31,.67,.65,.67,.014) || line(x,y,.39,.74,.58,.74,.012))
    return [84,223,189];
  if (circle(x,y,.62,.35,.105)) return [255,197,91];
  if (circle(x,y,.39,.48,.105) || circle(x,y,.50,.43,.135) ||
      circle(x,y,.63,.49,.10) || (x >= .38 && x <= .63 && y >= .48 && y <= .57))
    return [224,243,250];
  return [Math.round(15+12*(1-y)), Math.round(33+30*(1-y)), Math.round(51+32*(1-y))];
}
function generate(size) {
  const raw = Buffer.alloc((size*4+1)*size);
  for (let y=0; y<size; y++) for (let x=0; x<size; x++) {
    const i = y*(size*4+1)+1+x*4;
    const rgb = [0,0,0];
    for (const sy of [.25,.75]) for (const sx of [.25,.75]) {
      const c = pixel((x+sx)/size,(y+sy)/size);
      for (let k=0; k<3; k++) rgb[k] += c[k];
    }
    for (let k=0; k<3; k++) raw[i+k] = Math.round(rgb[k]/4);
    raw[i+3] = 255;
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size,0);
  header.writeUInt32BE(size,4);
  header[8] = 8;
  header[9] = 6;
  return Buffer.concat([
    Buffer.from([137,80,78,71,13,10,26,10]), chunk('IHDR',header),
    chunk('IDAT',zlib.deflateSync(raw)), chunk('IEND',Buffer.alloc(0))
  ]);
}
const dir = path.join(__dirname, '..', 'icons');
fs.mkdirSync(dir, {recursive:true});
for (const size of [192,512]) fs.writeFileSync(path.join(dir, 'icon-'+size+'.png'), generate(size));
fs.writeFileSync(path.join(__dirname, '..', 'icon-192.png'), generate(192));
fs.writeFileSync(path.join(__dirname, '..', 'icon.png'), generate(512));
