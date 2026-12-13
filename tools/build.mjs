import fs from 'node:fs'
const files = [
  'base.js',
  'scene.mjs',
  'architecture.js',
  'furnish.js',
  'kitchen.js',
  'bunks.js',
  'details.js',
]
fs.writeFileSync(
  'tools/generated.mjs',
  files
    .filter((f) => fs.existsSync('tools/' + f))
    .map((f) => fs.readFileSync('tools/' + f, 'utf8'))
    .join('\n') + '\nawait finish()',
)
await import('./generated.mjs')
