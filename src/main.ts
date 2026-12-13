import './mobile.css'
import {mobile,touch} from './mobile'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { pipeline } from './renderer'
import { controller, acoustics, fov } from './player'
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(fov, innerWidth / innerHeight, 0.023, 40)
cam.rotation.order = 'YXZ'
function restore() {
  cam.position.set(0, 1.51, 10.6)
  cam.rotation.set(-0.043, 0, 0, 'YXZ')
  cam.fov = fov
  cam.updateProjectionMatrix()
}
restore()
const cue = document.querySelector('button')!,
  hud = document.querySelector('pre')!,
  notice = document.querySelector('output')!
const qs = new URLSearchParams(location.search),
  review = qs.has('review')
let timer = 0
function message(s: string) {
  clearTimeout(timer)
  notice.textContent = s
  notice.hidden = false
  timer = window.setTimeout(() => (notice.hidden = true), 1750)
}
async function main() {
  const renderer = new T.WebGLRenderer({
    antialias: false,
    powerPreference: 'high-performance',
  })
  renderer.info.autoReset = false
  const canvas = renderer.domElement
  document.body.appendChild(canvas)
  canvas.addEventListener("webglcontextlost",()=>{cue.hidden=false;cue.disabled=false;cue.textContent="Graphics paused · Tap to reload";cue.onclick=()=>location.reload()})
  const [{ scene: room }, { solid, lights }] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./room.glb'),
    fetch('./room.json').then((r) => r.json()),
  ])
  scene.add(room)
  const spin: Array<[T.Mesh, T.Vector3, string]> = []
  room.traverse((obj: any) => {
    if (!obj.isMesh) return
    const id = obj.name.split('__')[0]
    if (id === 'static') return
    const center = new T.Box3().setFromObject(obj).getCenter(new T.Vector3())
    if (['hour', 'minute', 'second'].includes(id)) center.set(1.57, 1.87, 0.09)
    obj.geometry.translate(-center.x, -center.y, -center.z)
    obj.position.copy(center)
    if (id.startsWith('fan'))
      obj.geometry
        .getAttribute('color')
        .array.forEach((c: number, i: number, a: Uint8Array) => {
          a[i] = Math.min(255, c * 1.47)
        })
    spin.push([obj, center, id])
  })
  cue.textContent = 'Warming lights'
  const pipe = await pipeline(renderer, scene, cam, lights)
  const player = controller(cam, solid, canvas, restore),
    audio = acoustics(cam)
  let scale = 1,
    mode = qs.get('mode') === 'native' ? 1 : 0
  const modes = ['Auto', 'Native', 'Balanced', 'Performance']
  function resize() {
    pipe.resize(scale)
  }
  window.addEventListener('resize', resize)
  const info = () => ({
    width: canvas.width,
    height: canvas.height,
    display: [innerWidth, innerHeight],
    mode: modes[mode],
    scale,
    calls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
    ...renderer.info.memory,
  })
  function draw(t: number, fixedTime?: number) {
    const seconds =
      fixedTime ?? Date.now() / 1000 - new Date().getTimezoneOffset() * 60
    for (const [o, center, id] of spin) {
      if (id.startsWith('fan'))
        o.rotation.z = t * (id === 'fanA' ? 0.725 : -0.941)
      else if (id === 'signal') {
        const sweep = 0.046 + 0.043 * Math.sin(t * 1.8)
        o.position.x = center.x + sweep * Math.cos(0.076)
        o.position.z = center.z + sweep * Math.sin(0.076)
      } else
        o.rotation.z =
          (-Math.PI * 2 * seconds) /
          (id === 'hour' ? 43200 : id === 'minute' ? 3600 : 60)
    }
    renderer.info.reset()
    pipe.render(t)
  }
  for (let a of [Math.PI, 1.51, -1.51, 0]) {
    cam.rotation.y = a
    draw(0)
  }
  renderer.getContext().finish()
  const locked = () => document.pointerLockElement === canvas
  function enter() {
    try{audio.init()}catch{} 
    if(mobile){
      if(!document.getElementById("controls"))touch(cam,canvas,player.restore,audio.toggle,player.toggle,player.zoom)
      cue.hidden=true
      return
    }
    if (!locked())
      try {
        canvas.requestPointerLock()?.catch(() => {
          cue.hidden = true
          message('Drag to look · WASD to walk')
        })
      } catch {
        cue.hidden = true
        message('Drag to look · WASD to walk')
      }
  }
  document.addEventListener('pointerlockchange', () => {
    cue.hidden = locked() || review
  })
  cue.disabled = false
  cue.hidden = review
  cue.textContent = mobile ? 'Tap to explore' : 'Click to explore'
  cue.title =
    'WASD walk · Shift run · C crouch · Hold right click to zoom · R reset · M mute · Q quality · F stats · Esc release'
  cue.onclick = enter
  canvas.onclick = () => {
    if (!locked() && !cue.hidden) enter()
  }
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return
    if (e.code === 'KeyF') hud.hidden = !hud.hidden
    if (e.code === 'KeyM') message(audio.toggle() ? 'Sound off' : 'Sound on')
    if (e.code === 'KeyQ') {
      mode = (mode + 1) % 4
      scale = [1, 1, 0.852, 0.7][mode]
      resize()
      message(modes[mode])
    }
  })
  let prev = 0,
    avg = 16.67,
    next = 0,
    counter = 0,
    slow = 0,
    fast = 0,
    skipUntil = 2500
  let route: ((elapsed: number, dt: number) => void) | undefined
  const start = performance.now()
  function tick(now: number) {
    const ms = prev ? now - prev : 16.7
    prev = now
    const dt = Math.max(0, Math.min(0.09, ms / 1000))
    if (route) route(now, ms)
    else audio.update(player.tick(dt))
    draw((now - start) / 1000)
    if (ms > 0 && ms < 200) avg = 0.94 * avg + 0.06 * ms
    if (now > next) {
      next = now + 380
      if (!hud.hidden)
        hud.textContent =
          Math.round(1000 / avg) +
          ' FPS  ·  ' +
          canvas.width +
          ' × ' +
          canvas.height +
          '  ·  ' +
          modes[mode]
    }
    if (mode === 0 && now - start > skipUntil && ms > 0 && ms < 150) {
      slow = avg > 19.15 ? slow + 1 : Math.max(0, slow - 2)
      fast = avg < 14.6 ? fast + 1 : Math.max(0, fast - 2)
      if ((slow > 40 && scale > 0.69) || (fast > 310 && scale < 1)) {
        scale = T.MathUtils.clamp(scale + (slow > 40 ? -0.085 : 0.043), 0.68, 1)
        resize()
        skipUntil = now - start + 1900
        slow = fast = 0
      }
    }
    counter++
    requestAnimationFrame(tick)
  }
  if (review) {
    const pose = ([x, y, z, a, b, f]: number[]) => {
      cam.position.set(x, y, z)
      cam.rotation.set(b, a, 0, 'YXZ')
      cam.fov = f || fov
      cam.updateProjectionMatrix()
    }
    ;(window as any).inspectRoom = {
      info,
      sample: (p: number[], t: number) => {
        pose(p)
        draw(t, 36600 + 12 + t)
      },
      pose: (p: number[]) => {
        route = () => {}
        pose(p)
        draw(1)
      },
      resume: () => {
        player.restore()
        route = undefined
      },
      location: () => [
        ...cam.position.toArray(),
        cam.rotation.y,
        cam.rotation.x,
        cam.fov,
        player.check(),
      ],
      bench: (points: number[][], seconds: number) =>
        new Promise((resolve) => {
          let t0 = 0,
            last = 0,
            hits = 0
          const samples: number[] = [],
            resolutions: any[] = []
          route = (t, ms) => {
            if (!t0) t0 = t
            const f = ((t - t0) / 1000 / seconds) * (points.length - 1),
              j = Math.min(points.length - 2, Math.floor(f))
            pose(
              points[j].map((v, i) =>
                T.MathUtils.lerp(v, points[j + 1][i], Math.min(1, f - j)),
              ),
            )
            if (t > t0) samples.push(ms)
            if (player.check()) hits++
            if (canvas.width !== last) {
              resolutions.push([(t - t0) / 1000, canvas.width, canvas.height])
              last = canvas.width
            }
            if (f >= points.length - 1) {
              route = () => {}
              resolve({ samples, resolutions, hits, info: info() })
            }
          }
        }),
    }
  }
  document.body.dataset.ready = '1'
  if (!review || !qs.has('capture')) requestAnimationFrame(tick)
}
main().catch((e) => {
  console.error(e)
  cue.disabled=false; cue.textContent="Tap to retry · WebGL 2 required"; cue.onclick=()=>location.reload()
})

