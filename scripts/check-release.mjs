import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
const read = (f) => readFileSync(join('dist', f), 'utf8')
const worker = read('sw.js')
const assets = JSON.parse(worker.match(/const ASSETS = (\[.*?\])/)[1])
const manifest = JSON.parse(read('manifest.webmanifest'))
assert.equal(manifest.short_name, 'ArcH IT')
for (const asset of [
  '/index.html',
  '/manifest.webmanifest',
  '/avatar.gif',
  '/mark.svg',
  ...manifest.icons.map((x) => x.src),
])
  assert.ok(assets.includes(asset), asset)
const dist = readdirSync('dist', { recursive: true }).filter(
  (f) => statSync(join('dist', f)).isFile() && f !== 'sw.js',
)
assert.deepEqual(assets, dist.map((f) => '/' + f.replaceAll('\\', '/')).sort())
const size = dist.reduce((s, f) => s + statSync(join('dist', f)).size, 0)
console.log(
  assets.length +
    ' offline assets, ' +
    (size / 1e6).toFixed(2) +
    ' MB uncompressed',
)
assert.ok(
  size < 2500000,
  'Review offline bundle growth and update the budget when justified',
)
