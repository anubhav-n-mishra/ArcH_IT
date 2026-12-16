import { writeFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import gif from 'gifenc'
for (const size of [192, 512]) {
  const png = new PNG({ width: size, height: size })
  for (let i = 0; i < size * size; i++) {
    const x = ((i % size) / size - 0.5) * 58 + 24,
      y = (Math.floor(i / size) / size) * 58 - 5
    const c =
      y >= 9 &&
      y < 39 &&
      ((x >= 20 - (14 * (y - 9)) / 30 && x <= 28 - (12 * (y - 9)) / 30) ||
        (y >= 16 &&
          x >= 29 - (9 * (y - 16)) / 23 &&
          x <= 29 + (13 * (y - 16)) / 23 &&
          Math.abs(x - 29) > (3 * (y - 32)) / 7))
        ? [255, 255, 255]
        : [240, 82, 36]
    png.data.set([...c, 255], i * 4)
  }
  writeFileSync('public/icon-' + size + '.png', PNG.sync.write(png))
}
// Small indexed animation. The static first frame doubles as a reduced-motion avatar.
const palette = [
  '1f3848',
  '4e6473',
  '71828c',
  'b78a75',
  'ed9367',
  'ffb589',
  'ffdec5',
  'fff2cd',
  '86574c',
  '5d5051',
  '29363c',
  '182127',
  'fe7441',
  'ffffff',
].map((x) => x.match(/../g).map((v) => parseInt(v, 16)))
const avatar = gif.GIFEncoder()
for (let f = 0; f < 20; f++) {
  const p = new Uint8Array(48 * 48)
  for (let i = 0; i < p.length; i++) {
    const x = i % 48,
      y = Math.floor(i / 48)
    let c = Math.min(6, Math.floor(y / 5) + 1)
    if ((x - 28) ** 2 + (y - 20) ** 2 < 62) c = 7
    if (y >= 14 + Math.abs(x - 10) * 0.9 + Math.sin(x * 2)) c = 9
    if (y >= 16 + Math.abs(x - 42) * 0.86 + Math.cos(x)) c = 8
    if (y > 27 + Math.sin(x / 4) * 3 + x * 0.18) c = 10
    if (y > 42 - x * 0.35 + Math.cos(x / 2)) c = 11
    if (y < 14 && (x * 31 + y * 17) % 63 === 4) c = (x + f) % 10 < 4 ? 13 : 12
    if (y === 9 && x >= f * 3 - 9 && x <= f * 3 - 5) c = 13
    p[i] = c
  }
  avatar.writeFrame(p, 48, 48, { palette, delay: 150, repeat: 0 })
  if (!f) {
    const png = new PNG({ width: 48, height: 48 })
    p.forEach((idx, i) => png.data.set([...palette[idx], 255], i * 4))
    writeFileSync('public/avatar.png', PNG.sync.write(png))
  }
}
avatar.finish()
writeFileSync('public/avatar.gif', avatar.bytes())
