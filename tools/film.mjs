import { chromium } from 'playwright'
import { shots, pose, duration } from './tour.mjs'
import fs from 'node:fs'
let dest
const mode = process.argv[2] || 'preview',
  fps = 60
const width = mode === 'stills' ? 3840 : mode === 'preview' ? 960 : 1920,
  height = (width * 9) / 16
fs.mkdirSync('.capture', { recursive: true })
fs.mkdirSync('media/screenshots', { recursive: true })
const browser = await chromium.launch({
  channel: 'msedge',
  headless: true,
  args: [
    '--enable-gpu',
    '--force-high-performance-gpu',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
  ],
})
try {
  const p = await browser.newPage({ viewport: { width, height } })
  p.on('pageerror', (e) => console.error(e))
  p.on('console', (m) => console.log(m.text().slice(0, 800)))
  await p.goto('http://127.0.0.1:5183/?review&mode=native&capture')
  await p.waitForSelector('body[data-ready]', { timeout: 75000 })
  console.log(mode, width, height, duration)
  if (mode === 'film' || mode === 'test') {
    dest = '.capture/' + mode + '.h264'
    fs.writeFileSync(dest, '')
    await p.evaluate(
      async ({ fps, width, height }) => {
        const config = {
          codec: 'avc1.64002a',
          width,
          height,
          bitrate: 44000000,
          framerate: fps,
          latencyMode: 'realtime',
          avc: { format: 'annexb' },
        }
        const supported = await VideoEncoder.isConfigSupported(config)
        if (!supported.supported) throw Error('Encoder unsupported')
        window.parts = []
        window.encoder = new VideoEncoder({
          output: (chunk) => {
            const a = new Uint8Array(chunk.byteLength)
            chunk.copyTo(a)
            parts.push(a)
          },
          error: (e) => {
            window.failure = e.message
            console.error(e.message)
          },
        })
        encoder.configure(config)
      },
      { fps, width, height },
    )
  }
  let sec = 0
  for (const [name, dur, path] of shots) {
    if (mode === 'film' || mode === 'test') {
      for (let j = 0; j < dur * fps; j += fps) {
        const frames = Array.from({ length: fps }, (_, k) =>
          pose(path, (j + k) / (dur * fps)),
        )
        const b64 = await p.evaluate(
          async ({ frames, t, fps }) => {
            const canvas = document.querySelector('canvas')
            for (const [i, pt] of frames.entries()) {
              const stamp = t + i / fps
              window.inspectRoom.sample(pt, stamp)
              const frame = new VideoFrame(canvas, {
                timestamp: Math.round(stamp * 1000000),
                duration: Math.round(1000000 / fps),
              })
              encoder.encode(frame, { keyFrame: i === 0 })
              frame.close()
              while (encoder.encodeQueueSize >= 5)
                await new Promise((resolve) => setTimeout(resolve, 2))
              if (window.failure) throw Error(window.failure)
            }
            await encoder.flush()
            const buffer = await new Blob(parts).arrayBuffer()
            parts.length = 0
            const a = new Uint8Array(buffer),
              str = []
            for (let i = 0; i < a.length; i += 32768)
              str.push(String.fromCharCode(...a.subarray(i, i + 32768)))
            return btoa(str.join(''))
          },
          { frames, t: sec + j / fps, fps },
        )
        fs.appendFileSync(dest, Buffer.from(b64, 'base64'))
        if (mode === 'test' && j >= fps) break
      }
      console.log('encoded', name, sec + dur, fs.statSync(dest).size)
      if (mode === 'test') break
    } else {
      for (let t of mode === 'preview'
        ? [0, 0.5, 1]
        : [name === 'shelter' ? 0 : name === 'radio' ? 0.32 : 0.5]) {
        const bytes = await p.evaluate(
          ({ pt, time }) => {
            window.inspectRoom.sample(pt, time)
            return document
              .querySelector('canvas')
              .toDataURL('image/jpeg', 0.962)
              .split(',')[1]
          },
          { pt: pose(path, t), time: sec + t * dur },
        )
        fs.writeFileSync(
          mode === 'preview'
            ? '.capture/' + name + '-' + t + '.jpg'
            : 'media/screenshots/' + name + '.jpg',
          Buffer.from(bytes, 'base64'),
        )
      }
    }
    sec += dur
  }
} finally {
  await browser.close()
}
