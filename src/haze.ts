import * as T from 'three'
export function atmosphere(scene: T.Scene, lights: number[][]) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')!,
    grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  for (const [t, a] of [
    [0, 1],
    [0.085, 0.73],
    [0.22, 0.39],
    [0.48, 0.112],
    [0.78, 0.016],
    [1, 0],
  ])
    grad.addColorStop(t, 'rgba(255,255,255,' + a + ')')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)
  const map = new T.CanvasTexture(canvas)
  function halo(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    c: number,
    intensity: number,
  ) {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map,
        color: c,
        transparent: true,
        opacity: intensity,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
    sprite.position.set(x, y, z)
    sprite.scale.set(w, h, 1)
    scene.add(sprite)
  }
  for (let [x, y, z, p, k, size] of lights) {
    if (k === 0) {
      halo(x, y - 0.144, z, 3.5, 2.35, 0xfff8ee, 0.145)
      halo(x, y - 0.647, z, 2.31, 2.673, 0xe7e8ee, 0.049)
    } else {
      let lamp = size < 0.14
      halo(
        x,
        y,
        z,
        lamp ? 0.89 : 1.51,
        lamp ? 0.92 : 1.67,
        0xffa042,
        lamp ? 0.48 : 0.29,
      )
      halo(
        x,
        y,
        z,
        lamp ? 0.41 : 0.748,
        lamp ? 0.47 : 0.651,
        0xffc56f,
        lamp ? 1.31 : 0.75,
      )
    }
  }
}
