import { writeFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import gif from 'gifenc'
for (const size of [192, 512]) {
  const png = new PNG({ width: size, height: size })
  for (let i = 0; i < size * size; i++) {
    const x = Math.abs((i % size) / size - 0.5),
      y = Math.floor(i / size) / size
    const a = y - x * 0.54
    const c =
      x > 0.33
        ? [15, 14, 24]
        : a > 0.536 && a < 0.626
          ? [126, 76, 255]
          : a > 0.394 && a < 0.484
            ? [164, 120, 255]
            : a > 0.16 && y < 0.52 - x * 0.54
              ? [216 - y * 88, 198 - y * 96, 255]
              : [15, 14, 24]
    png.data.set([...c, 255], i * 4)
  }
  writeFileSync('public/icon-' + size + '.png', PNG.sync.write(png))
}
// Small indexed animation. The static first frame doubles as a reduced-motion avatar.
const palette = [
  '211646',
  '41327e',
  '6850c6',
  '8864ed',
  'be8dfa',
  'ffb2dd',
  'ffdec5',
  'fff2cd',
  '372562',
  '3f337e',
  '211a51',
  '171234',
  'a892ff',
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
