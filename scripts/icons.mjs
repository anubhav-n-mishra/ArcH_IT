import { writeFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import gif from 'gifenc'
// One blueprint for the small header mark, favicon and safe-area install icons.
const base = '162e32'
const shapes = [
  [
    'ff693d',
    [
      [7, 15],
      [24, 5],
      [41, 15],
      [34, 19],
      [24, 13],
      [14, 19],
    ],
  ],
  [
    'fff8e9',
    [
      [7, 19],
      [14, 23],
      [14, 39],
      [7, 35],
    ],
  ],
  [
    'ffb787',
    [
      [17, 21],
      [24, 17],
      [31, 21],
      [24, 25],
    ],
  ],
  [
    '4ad2b3',
    [
      [27, 27],
      [41, 19],
      [41, 35],
      [34, 39],
      [34, 27],
    ],
  ],
  [
    'f15b30',
    [
      [17, 25],
      [24, 29],
      [24, 44],
      [17, 40],
    ],
  ],
]
const paths = shapes
  .map(
    ([color, points]) =>
      '<polygon fill="#' + color + '" points="' + points.join(' ') + '"/>',
  )
  .join('\n  ')
writeFileSync(
  'public/mark.svg',
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">\n  <rect width="48" height="48" rx="12" fill="#' +
    base +
    '"/>\n  ' +
    paths +
    '\n</svg>\n',
)
function contains(points, x, y) {
  let inside = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [a, b] = points[i],
      [c, d] = points[j]
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a)
      inside = !inside
  }
  return inside
}
const colors = Object.fromEntries(
  [base, ...shapes.map((s) => s[0])].map((hex) => [
    hex,
    hex.match(/../g).map((s) => parseInt(s, 16)),
  ]),
)
for (const size of [192, 512]) {
  const png = new PNG({ width: size, height: size })
  for (let i = 0; i < size * size; i++) {
    const total = [0, 0, 0]
    for (const dx of [0.25, 0.75])
      for (const dy of [0.25, 0.75]) {
        const x = (((i % size) + dx) / size - 0.5) * 56 + 24,
          y = ((Math.floor(i / size) + dy) / size - 0.5) * 56 + 24
        const color =
          shapes.find(([, points]) => contains(points, x, y))?.[0] ?? base
        colors[color].forEach((v, k) => (total[k] += v / 4))
      }
    png.data.set([...total.map(Math.round), 255], 4 * i)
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
