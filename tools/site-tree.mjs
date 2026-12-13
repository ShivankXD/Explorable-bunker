// Build a detached Pages commit from tracked files without changing the checkout.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const tmp = mkdtempSync(join(tmpdir(), 'b03-pages-'))
const git = (...args) =>
  execFileSync('git', args, {
    encoding: 'utf8',
    env: { ...process.env, GIT_INDEX_FILE: join(tmp, 'site.index') },
  }).trim()
try {
  const previous = git('rev-parse', 'origin/gh-pages')
  git('read-tree', 'HEAD:dist')
  for (const file of [
    'index.html',
    'gallery/shelter.jpg',
    'Explorable-Bunker-1080p.mp4',
  ]) {
    const blob = git('rev-parse', 'HEAD:media/' + file)
    git(
      'update-index',
      '--add',
      '--cacheinfo',
      '100644,' + blob + ',tour/' + file,
    )
  }
  const tree = git('write-tree')
  console.log(
    tree === git('rev-parse', previous + '^{tree}')
      ? previous
      : git(
          'commit-tree',
          tree,
          '-p',
          previous,
          '-m',
          'Publish B-03 and chaptered walkthrough',
        ),
  )
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
