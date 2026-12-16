import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const thirdParty = [
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  '@fontsource-variable/dm-sans',
  '@fontsource-variable/jetbrains-mono',
  '@flaticon/flaticon-uicons',
].map(
  (name) =>
    name + '\n' + readFileSync('node_modules/' + name + '/LICENSE', 'utf8'),
)
writeFileSync(
  'dist/notices.txt',
  [
    readFileSync('LICENSE', 'utf8'),
    readFileSync('NOTICE.md', 'utf8'),
    ...thirdParty,
  ].join('\n\n'),
)
const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((x) => x.isFile() && x.name !== 'sw.js')
  .map((x) =>
    (x.parentPath + '/' + x.name).replaceAll('\\', '/').replace(/^dist/, ''),
  )
  .sort()
const hash = createHash('sha256')
for (const file of files) hash.update(file).update(readFileSync('dist' + file))
const worker = readFileSync('scripts/worker.js', 'utf8')
const version = hash.update(worker).digest('hex').slice(0, 16)
writeFileSync(
  'dist/sw.js',
  worker
    .replace('__VERSION__', version)
    .replace('__PRECACHE_FILES__', JSON.stringify(files)),
)
console.log('Offline bundle', version, files.length, 'assets')
