import {stick} from './mobile'
import * as T from 'three'
type Collider = {
  x: number
  y: number
  z: number
  w: number
  h: number
  d: number
  c: number
  s: number
}
export const fov = 39.24
const radius = 0.207
export function controller(
  cam: T.PerspectiveCamera,
  solid: number[][],
  canvas: HTMLCanvasElement,
  reset: () => void,
) {
  const cells = new Map<number, Collider[]>()
  for (const [x, y, z, w, h, d, a] of solid) {
    const o = {
      x,
      y,
      z,
      w: w * 0.5,
      h: h * 0.5,
      d: d * 0.5,
      c: Math.cos(a),
      s: Math.sin(a),
    }
    const R = Math.hypot(w, d) * 0.5 + radius + 0.15
    for (let i = Math.floor(x - R); i <= x + R; i++)
      for (let j = Math.floor(z - R); j <= z + R; j++) {
        const id = i * 100 + j
        if (!cells.has(id)) cells.set(id, [])
        cells.get(id)!.push(o)
      }
  }
  const keys = new Set<string>(),
    pos = cam.position,
    vel = new T.Vector3(),
    dir = new T.Vector3()
  let zoom = false,
    drag = false,
    crouch = false
  function overlap(height: number, resolve: boolean) {
    let hit = false
    for (const b of cells.get(Math.floor(pos.x) * 100 + Math.floor(pos.z)) ||
      []) {
      const dx = pos.x - b.x,
        dz = pos.z - b.z,
        x = b.c * dx - b.s * dz,
        z = b.s * dx + b.c * dz
      const dy = Math.max(0, b.y - b.h - height + radius, radius - b.y - b.h)
      if (dy >= radius) continue
      let a = x - T.MathUtils.clamp(x, -b.w, b.w),
        q = z - T.MathUtils.clamp(z, -b.d, b.d)
      const len = Math.hypot(a, q),
        limit = Math.sqrt(radius * radius - dy * dy)
      if (len >= limit - 0.000001) continue
      hit = true
      if (!resolve) return true
      if (len < 0.00001) {
        if (b.w - Math.abs(x) < b.d - Math.abs(z))
          a = Math.sign(x || 1) * (b.w - Math.abs(x) + limit)
        else q = Math.sign(z || 1) * (b.d - Math.abs(z) + limit)
      } else {
        a *= limit / len - 1
        q *= limit / len - 1
      }
      pos.x += b.c * a + b.s * q
      pos.z += b.c * q - b.s * a
    }
    pos.x = T.MathUtils.clamp(pos.x, -4.759, 4.759)
    pos.z = T.MathUtils.clamp(pos.z, 0.365, 13.25)
    return hit
  }
  function clear() {
    keys.clear()
    vel.set(0, 0, 0)
    zoom = drag = false
  }
  function restore() {
    clear()
    crouch = false
    reset()
  }
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey) return
    if (e.code === 'KeyR') restore()
    if (e.code === 'KeyC' && !e.repeat) crouch = !crouch
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code))
      e.preventDefault()
    keys.add(e.code)
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  window.addEventListener('blur', clear)
  document.addEventListener('pointerlockchange', clear)
  canvas.oncontextmenu = (e) => e.preventDefault()
  canvas.addEventListener('mousedown', (e) => {
    if (e.button === 2) zoom = true
    else drag = true
  })
  window.addEventListener('mouseup', (e) => {
    if (e.button === 2) zoom = false
    else drag = false
  })
  window.addEventListener('mousemove', (e) => {
    if (!document.pointerLockElement && !drag) return
    let f = (0.00169 * cam.fov) / fov
    cam.rotation.y -= e.movementX * f
    cam.rotation.x = T.MathUtils.clamp(
      cam.rotation.x - e.movementY * f,
      -1.569,
      1.569,
    )
  })
  const key = (s: string) => Number(keys.has(s))
  function tick(dt: number) {
    const theta = cam.rotation.y,
      s = Math.sin(theta),
      c = Math.cos(theta)
    const x = key('KeyD') - key('KeyA') + stick.x,
      z = key('KeyS') - key('KeyW') + stick.z
    const low = crouch || (pos.y < 1.48 && overlap(1.695, false))
    pos.y = T.MathUtils.damp(pos.y, low ? 0.764 : 1.51, 14, dt)
    dir
      .set(x * c + z * s, 0, z * c - x * s)
      .clampLength(0,1)
      .multiplyScalar(
        low ? 1.18 : key('ShiftLeft') || key('ShiftRight') ? 3.51 : 1.942,
      )
    vel.lerp(dir, 1 - Math.exp(-18 * dt))
    const prevX = pos.x,
      prevZ = pos.z
    const count = Math.max(1, Math.ceil((dt * vel.length()) / 0.055))
    for (let i = 0; i < count; i++) {
      const x0 = pos.x,
        z0 = pos.z
      pos.addScaledVector(vel, dt / count)
      for (let j = 0; j < 8 && overlap(pos.y + 0.185, true); j++) {}
      if (overlap(pos.y + 0.185, false)) {
        pos.x = x0
        pos.z = z0
      }
    }
    cam.rotation.y += (key('ArrowLeft') - key('ArrowRight')) * dt * 1.71
    cam.rotation.x = T.MathUtils.clamp(
      cam.rotation.x + (key('ArrowUp') - key('ArrowDown')) * dt * 1.36,
      -1.569,
      1.569,
    )
    const target = zoom ? 21 : fov
    if (Math.abs(target - cam.fov) > 0.005) {
      cam.fov = T.MathUtils.damp(cam.fov, target, 15, dt)
      cam.updateProjectionMatrix()
    }
    return Math.hypot(prevX - pos.x, prevZ - pos.z)
  }
  return { tick, restore, clear,toggle:()=>{crouch=!crouch},zoom:(active:boolean)=>{zoom=active}, check: () => overlap(pos.y + 0.173, false) }
}
export function acoustics(cam: T.PerspectiveCamera) {
  let ctx: AudioContext,
    master: GainNode,
    noise: AudioBuffer,
    muted = false,
    steps = 0
  function init() {
    if (ctx) {
      ctx.resume()
      return
    }
    ctx = new AudioContext()
    master = ctx.createGain()
    master.connect(ctx.destination)
    master.gain.value = muted ? 0 : 0.38
    noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
    const a = noise.getChannelData(0)
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
    for (const [x, y, z] of [
      [-1.36, 3, 0.2],
      [1.66, 3, 0.2],
      [2, 3, 13],
    ]) {
      const pan = new PannerNode(ctx, {
        positionX: x,
        positionY: y,
        positionZ: z,
        refDistance: 2,
        rolloffFactor: 0.74,
      })
      const filter = new BiquadFilterNode(ctx, {
        type: 'lowpass',
        frequency: 377,
        Q: 0.18,
      })
      const source = new AudioBufferSourceNode(ctx, {
        buffer: noise,
        loop: true,
        playbackRate: 0.91 + Math.random() * 0.22,
      })
      source
        .connect(filter)
        .connect(new GainNode(ctx, { gain: 0.66 }))
        .connect(pan)
        .connect(master)
      source.start()
      const hum = new OscillatorNode(ctx, { frequency: 51 + Math.random() * 3 })
      hum.connect(new GainNode(ctx, { gain: 0.037 })).connect(pan)
      hum.start()
    }
  }
  const dir = new T.Vector3()
  function update(d: number) {
    if (!ctx) return
    const p = cam.position,
      l = ctx.listener
    cam.getWorldDirection(dir)
    l.positionX.value = p.x
    l.positionY.value = p.y
    l.positionZ.value = p.z
    l.forwardX.value = dir.x
    l.forwardY.value = dir.y
    l.forwardZ.value = dir.z
    steps += d
    if (steps > 0.766) {
      steps = 0
      const source = new AudioBufferSourceNode(ctx, { buffer: noise }),
        gain = ctx.createGain(),
        now = ctx.currentTime
      const rug = Math.abs(p.x - 0.76) < 1.48 && Math.abs(p.z - 5.1) < 1.31
      const filter = new BiquadFilterNode(ctx, {
        type: 'lowpass',
        frequency: rug ? 133 : 261 + Math.random() * 83,
      })
      source.connect(filter).connect(gain).connect(master)
      gain.gain.setValueAtTime(0, now)
      gain.gain.linearRampToValueAtTime(rug ? 0.61 : 1.33, now + 0.016)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.27)
      source.start(now, Math.random())
      source.stop(now + 0.31)
    }
  }
  return {
    init,
    update,
    toggle() {
      muted = !muted
      if (ctx)
        master.gain.setTargetAtTime(muted ? 0 : 0.38, ctx.currentTime, 0.03)
      return muted
    },
  }
}

