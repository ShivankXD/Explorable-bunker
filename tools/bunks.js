const fabrics = JSON.parse(fs.readFileSync('raw/cloth.json', 'utf8'))
function fabric(name, x, y, z, col, rot = null) {
  let g = cached(name, () => {
    let { pos, uv, idx } = fabrics[name]
    let mesh = new T.BufferGeometry()
    mesh.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    mesh.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    mesh.setIndex(name === 'blanket' ? idx.slice().reverse() : idx)
    mesh.computeVertexNormals()
    return mesh
  })
  emit(g, 'cloth', col, x, y, z, rot, [1.4, 1.6])
}
function bed(x, z, n) {
  move(x, 0, z, 0, () => {
    block(0, 1.012, 0, 1.105, 2.024, 2.083)
    for (let a of both)
      for (let b of both) {
        box(
          0.515 * a,
          1.026,
          1.016 * b,
          0.047,
          2.052,
          0.047,
          'iron',
          gray,
          0.006,
        )
        for (let y of [0.041, 0.403, 1.381, 2.011]) {
          box(
            0.515 * a,
            y,
            1.016 * b,
            0.058,
            0.073,
            0.058,
            'rust',
            metal,
            0.004,
          )
          bolt(0.515 * a, y, 1.016 * b + 0.034, 0.013)
        }
      }
    for (let y of [0.342, 1.369]) {
      for (let a of both) {
        box(a * 0.493, y, 0, 0.044, 0.089, 2.031, 'iron', metal, 0.005)
        box(0, y, a * 1.011, 1.008, 0.092, 0.052, 'rust', gray, 0.004)
        rod(
          [-0.509, y + 0.523, a * 1.011],
          [0.509, y + 0.523, a * 1.011],
          0.018,
          'iron',
          gray,
        )
        rod(
          [-0.509, y + 0.338, a * 1.011],
          [0.509, y + 0.338, a * 1.011],
          0.016,
          'iron',
          gray,
        )
        for (let b = -1; b <= 1; b++)
          rod(
            [b * 0.307, y + 0.19, a * 1.011],
            [b * 0.307, y + 0.518, a * 1.011],
            0.011,
            'iron',
            gray,
          )
      }
      for (let i = -7; i <= 7; i++)
        box(0, y + 0.018, 0.129 * i, 1.011, 0.03, 0.061, 'wood', khaki)
      box(
        0,
        y + 0.117,
        0,
        0.989,
        0.171,
        1.99,
        'cloth',
        pick([0xd7bb99, bone, 0xc5aa88]),
        0.042,
      )
      for (let b of both)
        for (let a of both) {
          rod(
            [0.495 * a, y + 0.111 + b * 0.047, -0.977],
            [0.495 * a, y + 0.111 + b * 0.047, 0.977],
            0.004,
            'cloth',
            bone,
          )
          rod(
            [-0.47, y + 0.111 + b * 0.047, a * 0.994],
            [0.47, y + 0.111 + b * 0.047, a * 0.994],
            0.004,
            'cloth',
            bone,
          )
        }
      fabric('sheet', 0, y + 0.219, 0, bone)
      fabric('pillow', 0.034, y + 0.328, n === 3 ? -0.664 : 0.649, 0xffe5c8, [
        0.09,
        r(-0.128, 0.128),
        -0.104,
      ])
      if (y > 1 || n % 2)
        fabric(
          'blanket',
          0,
          y + 0.224,
          r(-0.278, 0.22),
          pick([drab, 0x665940, 0x777364, 0x867259]),
        )
      if (y > 1)
        for (let h of [0.422, 0.593])
          rod([0.518, y + h, -1.01], [0.518, y + h, 1.01], 0.014, 'iron', gray)
    }
    for (let k of both)
      rod(
        [0.569, 0.038, -0.733 + 0.132 * k],
        [0.569, 1.911, -0.733 + 0.132 * k],
        0.014,
        'iron',
        metal,
      )
    for (let j = 0; j < 7; j++)
      rod(
        [0.569, 0.175 + j * 0.262, -0.865],
        [0.569, 0.175 + j * 0.262, -0.601],
        0.012,
        'chrome',
        metal,
      )
    for (let j = 0; j < 3; j++)
      crate(
        0.071,
        0.018,
        (j - 1) * 0.594,
        0.488,
        0.239,
        0.734,
        pick([drab, khaki, gray]),
        H + 0.056,
      )
  })
}
function pack(x, z, ang) {
  move(x, 0, z, ang, () => {
    block(0, 0.289, 0, 0.437, 0.581, 0.318)
    move(0, 0.292, 0, [-0.207, 0, 0], () => {
      box(0, 0, 0, 0.393, 0.547, 0.213, 'cloth', 0x806744, 0.098)
      box(0, -0.097, 0.128, 0.317, 0.281, 0.109, 'cloth', drab, 0.048)
      for (let s of both) {
        for (let j = 0; j < 4; j++)
          box(
            s * 0.192,
            -0.18 + 0.055 * j,
            0.101,
            0.078,
            0.017,
            0.016,
            'cloth',
            khaki,
            0.003,
          )
        tube(
          [
            [s * 0.126, 0.217, 0.081],
            [s * 0.17, 0.147, 0.132],
            [s * 0.168, -0.082, 0.131],
            [s * 0.142, -0.258, 0.054],
          ],
          0.007,
          'cloth',
          dark,
        )
      }
      for (let j = 0; j < 4; j++)
        box(
          0,
          -0.204 + j * 0.038,
          0.189,
          0.274,
          0.012,
          0.007,
          'cloth',
          khaki,
          0.002,
        )
      box(0, -0.043, 0.184, 0.308, 0.127, 0.039, 'cloth', 0x887555, 0.019)
      box(0, 0.141, 0.091, 0.366, 0.187, 0.109, 'cloth', khaki, 0.053)
      box(0, 0.163, 0.154, 0.139, 0.061, 0.01, 'hide', 0x654125, 0.005)
      for (let s of both) {
        box(s * 0.189, -0.089, 0, 0.079, 0.228, 0.199, 'cloth', drab, 0.034)
        box(0.084 * s, 0.066, 0.176, 0.031, 0.222, 0.016, 'hide', coal, 0.006)
        box(0.084 * s, 0.006, 0.189, 0.046, 0.046, 0.021, 'iron', metal, 0.004)
        box(0.084 * s, 0.006, 0.202, 0.029, 0.024, 0.007, 'hide', dark)
        tube(
          [
            [0.107 * s, 0.197, -0.076],
            [0.144 * s, 0.215, -0.151],
            [0.232 * s, -0.031, -0.156],
            [0.155 * s, -0.217, -0.039],
          ],
          0.021,
          'cloth',
          khaki,
        )
      }
      tube(
        [
          [-0.059, 0.231, 0],
          [-0.043, 0.302, 0],
          [0.043, 0.302, 0],
          [0.059, 0.231, 0],
        ],
        0.012,
        'hide',
        dark,
      )
    })
  })
}
bed(-4.216, 1.621, 1)
bed(-4.334, 4.157, 2)
bed(-4.021, 6.555, 3)
bed(-4.321, 8.592, 4)
pack(-2.465, 5.861, 0.908)
pack(-3.343, 2.339, 1.462)
for (let j = 0; j < 2; j++) {
  move(-3.361, 0, 2.844 + j * 0.199, 0.896, () => {
    box(0, 0.071, 0, 0.115, 0.105, 0.272, 'hide', coal, 0.049)
    box(0, 0.025, 0, 0.122, 0.05, 0.285, 'iron', black, 0.021)
    cyl(0, 0.144, -0.065, 0.076, 0.177, 'hide', dark, null, 18, 0.881)
    cyl(0, 0.234, -0.065, 0.058, 0.002, 'iron', black)
    for (let k = 0; k < 5; k++)
      box(0, 0.112 + 0.017 * k, 0.014, 0.082, 0.004, 0.007, 'cloth', khaki)
  })
}
