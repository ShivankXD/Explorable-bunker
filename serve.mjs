import http from 'node:http'
import { createReadStream, statSync } from 'node:fs'
import { extname } from 'node:path'
import { execFile } from 'node:child_process'
const port = 5183,
  host = '127.0.0.1',
  url = 'http://' + host + ':' + port + '/'
const types = {
  '.js': 'text/javascript',
  '.glb': 'model/gltf-binary',
  '.html': 'text/html; charset=UTF-8',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.css': 'text/css', '.txt':'text/plain; charset=utf-8',
}
function open() {
  console.log('B-03    ' + url)
  if (process.argv.includes('--open'))
    execFile('rundll32.exe', ['url.dll,FileProtocolHandler', url])
}
http
  .createServer((req, res) => {
    const path = req.url.split('?')[0].slice(1) || 'index.html'
    if (!/^((assets|mobile)\/)?[\w.-]+$/.test(path) || !types[extname(path)])
      return res.writeHead(404).end()
    const f = new URL('dist/' + path, import.meta.url)
    const info = statSync(f, { throwIfNoEntry: false })
    if (!info?.isFile()) return res.writeHead(404).end()
    res.writeHead(200, {
      'Content-Type': types[extname(path)],
      'Content-Length': info.size,
      'Cache-Control': 'no-cache',
      'X-Bunker': 'B03',
    })
    createReadStream(f).pipe(res)
  })
  .on('error', async (e) => {
    if (e.code === 'EADDRINUSE') {
      const check = await fetch(url)
      if (check.headers.get('X-Bunker') === 'B03') return open()
    }
    console.error(e.message)
    process.exitCode = 1
  })
  .listen(port, host, open)


