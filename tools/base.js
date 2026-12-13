import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { Document, NodeIO } from '@gltf-transform/core'
import { EXTMeshoptCompression } from '@gltf-transform/extensions'
import { MeshoptEncoder } from 'meshoptimizer'
import fs from 'node:fs'
const { sin, cos, PI: P, pow, abs, min, max, sqrt } = Math,
  H = P / 2,
  Tau = P * 2,
  v = (...a) => new T.Vector3(...a)
let seed = 4589
const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296,
  r = (a, b) => a + (b - a) * rand(),
  pick = (a) => a[Math.floor(rand() * a.length)],
  both = [-1, 1]
const chunks = {},
  lights = [],
  solid = [],
  regions = [],
  data = [],
  tri = [],
  cache = new Map()
let mat = new T.Matrix4(),
  part = 'static',
  shadow = true
function xf(x, y, z, rot) {
  return mat
    .clone()
    .multiply(
      (rot instanceof T.Quaternion
        ? new T.Matrix4().makeRotationFromQuaternion(rot)
        : new T.Matrix4().makeRotationFromEuler(
            new T.Euler(
              ...(Array.isArray(rot) ? rot : [0, rot || 0, 0]),
              'YXZ',
            ),
          )
      ).setPosition(x, y, z),
    )
}
function move(x, y, z, rot, fn) {
  let old = mat
  mat = xf(x, y, z, rot)
  fn()
  mat = old
}
const at = (x, y, z) => v(x, y, z).applyMatrix4(mat)
function block(x, y, z, w, h, d) {
  let p = at(x, y, z)
  solid.push([
    p.x,
    p.y,
    p.z,
    w,
    h,
    d,
    Math.atan2(mat.elements[8], mat.elements[0]),
  ])
}
function partOf(id, fn) {
  let was = part
  part = id
  fn()
  part = was
}
function unlit(fn) {
  let was = shadow
  shadow = false
  fn()
  shadow = was
}
function light(x, y, z, power, kind = 0, sz = 0.2) {
  lights.push([...at(x, y, z).toArray(), power, kind, sz])
}
const scale = {
  wall: 3.9,
  floor: 3.7,
  steel: 1.31,
  rust: 1.18,
  iron: 1.47,
  red: 1.5,
  wood: 1.87,
  cloth: 0.68,
  hide: 0.55,
  plaster: 3.1,
  paint: 1.13,
}
function emit(
  g,
  m,
  c,
  x = 0,
  y = 0,
  z = 0,
  rot = null,
  uv = null,
  region = null,
  fac = [1, 1, 1],
) {
  const p = g.attributes.position,
    n = g.attributes.normal,
    t = g.attributes.uv,
    idx = g.index,
    X = xf(x, y, z, rot),
    start = data.length / 6,
    cen = v().applyMatrix4(X)
  const key = [
    part,
    m,
    part === 'static'
      ? Math.floor((cen.z + 0.01) / 4) + '_' + Math.round(cen.x / 4)
      : '',
  ].join('__')
  const group = (chunks[key] ??= {
    p: [],
    n: [],
    uv: [],
    c: [],
    id: [],
    idx: [],
    lm: [],
  })
  const offset = group.id.length,
    col = new T.Color(c),
    a = v(),
    b = v(),
    uvScale = scale[m],
    u0 = rand(),
    v0 = rand(),
    f = v(...fac)
  const norm = new T.Matrix3().getNormalMatrix(X.clone().scale(f))
  for (let i = 0; i < p.count; i++) {
    a.fromBufferAttribute(p, i).multiply(f).applyMatrix4(X)
    b.fromBufferAttribute(n, i).applyMatrix3(norm).normalize()
    data.push(a.x, a.y, a.z, b.x, b.y, b.z)
    group.id.push(start + i)
    group.p.push(a.x, a.y, a.z)
    group.n.push(b.x, b.y, b.z)
    group.c.push(col.r, col.g, col.b)
    let u = t?.getX(i) || 0,
      q = t?.getY(i) || 0
    if (uv) group.uv.push(u * uv[0] + u0, q * uv[1] + v0)
    else if (uvScale) {
      const local = v().fromBufferAttribute(n, i),
        xx = p.getX(i) * fac[0],
        yy = p.getY(i) * fac[1],
        zz = p.getZ(i) * fac[2]
      group.uv.push(
        (abs(local.x) > 0.65 ? -zz : xx) / uvScale + u0,
        (abs(local.y) > 0.65 ? -zz : yy) / uvScale + v0,
      )
    } else group.uv.push(u, q)
    group.lm.push(region ? [region, u, q] : null)
  }
  for (let j = 0; j < (idx?.count || p.count); j++) {
    let i = idx ? idx.getX(j) : j
    group.idx.push(offset + i)
    if (shadow && m !== 'glow' && m !== 'glass') tri.push(start + i)
  }
}
function cached(k, make) {
  if (!cache.has(k)) cache.set(k, make())
  return cache.get(k)
}
function box(x, y, z, w, h, d, m = 'steel', c = 0xffffff, b = 0, rot = null) {
  if (b > 0) {
    let g = cached([w, h, d, b].join(), () =>
      mergeVertices(new RoundedBoxGeometry(w, h, d, b > 0.04 ? 2 : 1, b)),
    )
    emit(g, m, c, x, y, z, rot)
  } else
    emit(
      cached('box', () => new T.BoxGeometry()),
      m,
      c,
      x,
      y,
      z,
      rot,
      null,
      null,
      [w, h, d],
    )
}
function sheet(x, y, z, w, h, m, c = 0xffffff, rot = null, density = 0) {
  let region = null
  if (density) {
    const X = xf(x, y, z, rot),
      a = v(-w / 2, -h / 2, 0).applyMatrix4(X)
    region = {
      o: a.toArray(),
      u: v(w / 2, -h / 2, 0)
        .applyMatrix4(X)
        .sub(a)
        .toArray(),
      v: v(-w / 2, h / 2, 0)
        .applyMatrix4(X)
        .sub(a)
        .toArray(),
      w: Math.ceil(w * density),
      h: Math.ceil(h * density),
    }
    regions.push(region)
  }
  emit(
    cached('pl', () => new T.PlaneGeometry()),
    m,
    c,
    x,
    y,
    z,
    rot,
    scale[m] ? [w / scale[m], h / scale[m]] : null,
    region,
    [w, h, 1],
  )
}
function cyl(
  x,
  y,
  z,
  R,
  h,
  m = 'iron',
  c = 0xffffff,
  rot = null,
  num = 16,
  rat = 1,
) {
  const g = cached(
    'c' + num + '_' + rat,
    () => new T.CylinderGeometry(rat, 1, 1, num),
  )
  emit(
    g,
    m,
    c,
    x,
    y,
    z,
    rot,
    scale[m] ? [(Tau * R) / scale[m], h / scale[m]] : null,
    null,
    [R, h, R],
  )
}
function rod(a, b, R, m = 'iron', c = 0xffffff, N = 10) {
  const p = v(...a),
    q = v(...b),
    d = q.clone().sub(p)
  p.lerp(q, 0.5)
  cyl(
    p.x,
    p.y,
    p.z,
    R,
    d.length(),
    m,
    c,
    new T.Quaternion().setFromUnitVectors(v(0, 1, 0), d.normalize()),
    N,
  )
}
function tube(arr, R, m = 'iron', c = 0xffffff, k = 3) {
  const g = new T.TubeGeometry(
    new T.CatmullRomCurve3(arr.map((a) => v(...a))),
    arr.length * k,
    R,
    8,
  )
  emit(
    g,
    m,
    c,
    0,
    0,
    0,
    null,
    scale[m]
      ? [g.parameters.path.getLength() / scale[m], (Tau * R) / scale[m]]
      : null,
  )
}
function ring(x, y, z, R, b, m = 'iron', c = 0xffffff, rot = null, num = 32) {
  emit(
    cached('t' + [R, b, num], () => new T.TorusGeometry(R, b, 6, num)),
    m,
    c,
    x,
    y,
    z,
    rot,
    scale[m] ? [(Tau * R) / scale[m], (Tau * b) / scale[m]] : null,
  )
}
function ball(x, y, z, w, h, d, m, c, N = 12, rot = null) {
  emit(
    cached('s' + N, () => new T.SphereGeometry(1, N, Math.round(N * 0.65))),
    m,
    c,
    x,
    y,
    z,
    rot,
    scale[m] ? [(P * w) / scale[m], (P * h) / 2 / scale[m]] : null,
    null,
    [w / 2, h / 2, d / 2],
  )
}
const up = [-H, 0, 0],
  face = [H, 0, 0],
  side = [0, 0, H],
  metal = 0x989083,
  coal = 0x403931,
  brass = 0xd79b53,
  drab = 0x797250,
  bone = 0xe4cda9,
  dark = 0x302b25,
  off = 0xb5afa1
function frame(x, y, z, w, h, t, m, c) {
  for (let s of both) {
    box(x + (s * (w - t)) / 2, y, z, t, h, t, m, c)
    box(x, y + (s * (h - t)) / 2, z, w - 2 * t, t, t, m, c)
  }
}
function finish() {
  let cx = 0,
    cy = 0,
    rh = 0,
    W = 2048
  for (let a of regions.sort((a, b) => b.h - a.h)) {
    if (cx + a.w + 8 > W) {
      cy += rh
      cx = rh = 0
    }
    a.x = cx + 4
    a.y = cy + 4
    cx += a.w + 8
    rh = max(rh, a.h + 8)
  }
  let height = Math.ceil((cy + rh) / 4) * 4
  fs.writeFileSync('public/room.json', JSON.stringify({ solid, lights }))
  fs.writeFileSync(
    'raw/bake.json',
    JSON.stringify({ regions, lights, W, height }),
  )
  fs.writeFileSync('raw/verts.bin', new Float32Array(data))
  fs.writeFileSync('raw/tris.bin', new Uint32Array(tri))
  console.log(
    data.length / 6,
    'vertices',
    tri.length / 3,
    'triangles',
    W,
    height,
    lights.length,
    'lights',
  )
  if (process.argv.includes('--bake')) return
  let l = process.argv.includes('--pack')
    ? new Uint8Array(fs.readFileSync('raw/light.bin'))
    : null
  if (l && l.length !== data.length / 2) throw Error('Rebake lighting')
  const doc = new Document(),
    scene = doc.createScene(),
    buf = doc.createBuffer()
  const acc = (arr, type, format = Float32Array, n = false) =>
    doc
      .createAccessor()
      .setBuffer(buf)
      .setType(type)
      .setArray(new format(arr))
      .setNormalized(n)
  for (let [key, g] of Object.entries(chunks)) {
    const uv1 = [],
      ir = []
    for (let j = 0; j < g.id.length; j++) {
      const entry = g.lm[j]
      if (entry) {
        const [a, u, q] = entry
        uv1.push((a.x + u * a.w) / W, (a.y + q * a.h) / height)
      } else uv1.push(-1, -1)
      const k = g.id[j] * 3
      ir.push(...(l ? [l[k], l[k + 1], l[k + 2]] : [130, 123, 115]))
    }
    const pr = doc
      .createPrimitive()
      .setAttribute('POSITION', acc(g.p, 'VEC3'))
      .setAttribute(
        'NORMAL',
        acc(
          g.n.map((x) => Math.round(x * 127)),
          'VEC3',
          Int8Array,
          true,
        ),
      )
      .setAttribute('TEXCOORD_0', acc(g.uv, 'VEC2'))
      .setAttribute('TEXCOORD_1', acc(uv1, 'VEC2'))
      .setAttribute(
        'COLOR_0',
        acc(
          g.c.map((x) => Math.round(255 * sqrt(x))),
          'VEC3',
          Uint8Array,
          true,
        ),
      )
      .setAttribute('_LIGHT', acc(ir, 'VEC3', Uint8Array, true))
      .setIndices(
        acc(g.idx, 'SCALAR', g.id.length < 65535 ? Uint16Array : Uint32Array),
      )
    scene.addChild(
      doc.createNode(key).setMesh(doc.createMesh(key).addPrimitive(pr)),
    )
  }
  return (async () => {
    await MeshoptEncoder.ready
    const io = new NodeIO()
      .registerExtensions([EXTMeshoptCompression])
      .registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
    doc
      .createExtension(EXTMeshoptCompression)
      .setRequired(true)
      .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER })
    await io.write('public/room.glb', doc)
  })()
}
