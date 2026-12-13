function shell() {
  sheet(0, 2.15, 0, 10.2, 4.3, 'wall', 0x898989, null, 100)
  sheet(0, 2.15, 13.6, 10.2, 4.3, 'wall', 0x9f9b90, [0, P, 0], 72)
  for (const s of both) {
    const start = s < 0 ? -6.65 : -1.08,
      end = s < 0 ? -1.28 : 6.11
    const old = mat
    mat = new T.Matrix4().set(
      1,
      0,
      0.18,
      -0.94,
      0,
      1,
      0,
      0,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1,
    )
    sheet(
      (start + end) / 2,
      0,
      6.8,
      end - start,
      13.6,
      'floor',
      0x8c8a89,
      up,
      105,
    )
    mat = old
    sheet(
      s * 5.1,
      1.13,
      6.8,
      13.6,
      2.26,
      'plaster',
      0xbcb4a3,
      [0, -s * H, 0],
      86,
    )
    for (let i = 0; i < 20; i++) {
      const q = ((i + 0.5) * H) / 20
      sheet(
        s * (3.06 + 2.04 * cos(q)),
        2.26 + 2.04 * sin(q),
        6.8,
        13.6,
        0.161,
        'wall',
        0x999283,
        [q, -s * H, 0],
        64,
      )
    }
  }
  sheet(0, 4.3, 6.8, 6.12, 13.6, 'wall', 0x817a68, [H, 0, 0], 58)
}
shell()
if (process.argv.includes('--preview')) {
  for (let [x, y, z, w, h, d, c] of [
    [0, 1.12, 0.1, 1.56, 2.24, 0.18, metal],
    [-2.26, 1.66, 0.08, 2.2, 1.12, 0.05, brass],
    [-2.08, 0.4, 0.45, 2, 0.8, 0.8, drab],
    [3.14, 0.96, 0.34, 2.18, 1.92, 0.52, drab],
    [4.5, 0.9, 1.6, 0.86, 1.8, 0.88, off],
    [4.7, 0.43, 4.5, 0.8, 0.86, 5, metal],
    [0.77, 0.76, 5.02, 1.65, 0.08, 1.76, brass],
    [0.84, 0.01, 5.15, 3.4, 0.02, 2.85, 0x903522],
    [-4.49, 1.04, 4.6, 1.05, 2.08, 6.4, drab],
    [1.15, 0.99, 5.45, 0.17, 0.38, 0.17, bone],
    [0.79, 0.932, 4.64, 0.36, 0.264, 0.15, coal],
  ])
    box(x, y, z, w, h, d, 'plain', c)
  for (const x of [-1.37, 1.68])
    cyl(x, 3.04, 0.15, 0.36, 0.2, 'plain', coal, face)
  ring(0, 1.3, 0.3, 0.218, 0.025, 'plain', brass)
  await finish()
  process.exit(0)
}
