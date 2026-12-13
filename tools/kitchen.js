function tin(x, y, z, R, h, id) {
  move(x, y, z, H + r(-0.75, 0.75), () => {
    cyl(0, h * 0.5, 0, R, h, 'can' + id, 0xffffff, null, 18)
    for (const k of [0, h])
      cyl(0, k, 0, R + 0.002, 0.008, 'chrome', metal, null, 18)
    cyl(0, h + 0.004, 0, R * 0.78, 0.002, 'iron', nickel, null, 16)
  })
}
function jar(x, y, z, sz = 0.057) {
  cyl(
    x,
    y + 0.079,
    z,
    sz,
    0.151,
    'hide',
    pick([0x875226, 0x914533, 0x847343]),
    null,
    18,
  )
  cyl(x, y + 0.166, z, sz, 0.026, 'glass', 0x83785f, null, 18, 0.75)
  cyl(x, y + 0.183, z, sz * 0.813, 0.018, 'iron', brass)
  cyl(x, y + 0.073, z, sz + 0.001, 0.075, 'can' + Math.floor(rand() * 6), off)
}
function racks() {
  move(3.128, 0, 0.355, 0, () => {
    block(0, 0.966, 0, 2.16, 1.954, 0.522)
    for (let x of [-1.071, 0.079, 1.078])
      for (let s of both) {
        box(x, 0.982, s * 0.241, 0.047, 1.96, 0.046, 'iron', metal, 0.004)
        if (s > 0)
          for (let j = 0; j < 22; j++)
            bolt(x, 0.129 + j * 0.082, 0.267, 0.007, coal)
      }
    for (let i = 0; i < 5; i++) {
      let y = 0.168 + i * 0.443
      box(0, y, 0, 2.147, 0.038, 0.491, 'steel', 0x918980, 0.004)
      sheet(0, y + 0.02, 0, 2.141, 0.478, 'steel', metal, up, 104)
      box(0, y, 0.237, 2.164, 0.052, 0.036, 'iron', metal)
      for (let x of [-1.07, 0.078, 1.074]) bolt(x, y, 0.268)
    }
    for (let row = 0; row < 4; row++) {
      let y = 0.196 + row * 0.443
      for (let bay = 0; bay < 2; bay++) {
        let x0 = bay ? 0.131 : -1.014,
          x1 = bay ? 1.037 : 0.049
        if (row === 0) {
          crate(x0 + 0.22, y, 0, 0.421, 0.309, 0.36, khaki)
          crate(x0 + 0.676, y, 0.003, 0.413, 0.232, 0.368, drab, -0.029)
          continue
        }
        for (let j = 0; j < 2; j++) {
          let x = x0 + 0.066,
            z = -0.076 + 0.246 * j
          if (row === 3 && !bay) {
            for (let k = 0; k < 5; k++) {
              let h = r(0.209, 0.332)
              box(
                x,
                y + h / 2,
                z,
                0.059,
                h,
                0.164,
                'hide',
                pick([0x734437, drab, khaki, coal]),
                0.005,
              )
              for (let b of [0.033, h - 0.054])
                box(x, y + b, z + 0.082, 0.052, 0.007, 0.002, 'plain', brass)
              x += 0.067
            }
          }
          if (row === 1 && bay) {
            crate(0.323, y, 0, 0.381, 0.271, 0.303, khaki)
            x += 0.387
          }
          for (; x < x1 - 0.044; x += 0.139) {
            let id = Math.floor(rand() * 6)
            if (row === 1 && rand() < 0.65) {
              jar(x, y, z)
              continue
            }
            let rad = r(0.046, 0.062),
              h = r(0.115, 0.172)
            tin(x, y, z + r(-0.021, 0.021), rad, h, id)
            if (rand() < 0.51 || row === 2)
              tin(
                x + r(-0.006, 0.006),
                y + h + 0.008,
                z,
                rad * 0.98,
                h,
                pick([id, id, id, (id + 3) % 6]),
              )
          }
        }
      }
    }
    crate(-0.396, 1.961, 0, 0.431, 0.264, 0.34, drab)
    crate(0.365, 1.961, -0.023, 0.405, 0.278, 0.367, gray, 0.072)
    crate(0.805, 1.961, 0.016, 0.351, 0.172, 0.334, khaki, -0.066)
    for (let j = 0; j < 4; j++)
      box(
        -0.943 + j * 0.073,
        2.087,
        0,
        0.064,
        0.272,
        0.218,
        'hide',
        pick([coal, khaki, drab]),
        0.005,
        [0, 0, -0.131],
      )
  })
}
racks()
function refrigerator() {
  move(4.607, 0, 1.281, -1.14, () => {
    block(0, 0.907, 0, 0.805, 1.813, 0.799)
    box(0, 0.916, -0.036, 0.799, 1.79, 0.669, 'paint', 0xe8dfc8, 0.053)
    for (let [y, h] of [
      [0.65, 1.216],
      [1.539, 0.532],
    ]) {
      box(0, y, 0.339, 0.793, h, 0.109, 'paint', 0xf2e9d7, 0.037)
      handle(-0.286, y + h * 0.223, 0.421, 0.053, 0.032)
      box(-0.291, y, 0.441, 0.038, h * 0.496, 0.042, 'chrome', nickel, 0.014)
      for (let s of both)
        box(
          0.382,
          y + s * h * 0.396,
          0.359,
          0.048,
          0.056,
          0.064,
          'iron',
          gray,
          0.007,
        )
    }
    for (let s of both)
      sheet(0.143 * s, 1.542, 0.401, 0.136, 0.196, 'note', off, [
        0,
        0,
        0.114 * s,
      ])
    for (let s of both)
      bolt(0.144 * s, 1.627, 0.41, 0.025, s < 0 ? 0x9e391a : gray)
    for (let j = 0; j < 4; j++) jar(-0.299 + j * 0.156, 1.813, 0.033)
  })
}
refrigerator()
function kettle(x, y, z) {
  move(x, y, z, 0, () => {
    cyl(0, 0.107, 0, 0.107, 0.194, 'chrome', nickel, null, 32, 0.775)
    cyl(0, 0.211, 0, 0.088, 0.024, 'chrome', metal, null, 32, 0.64)
    cyl(0, 0.232, 0, 0.024, 0.026, 'hide', coal)
    for (let y of [0.019, 0.05, 0.186])
      ring(0, y, 0, y > 0.17 ? 0.09 : 0.107, 0.003, 'chrome', nickel, face)
    tube(
      [
        [-0.083, 0.17, 0],
        [-0.095, 0.275, 0],
        [0, 0.318, 0],
        [0.094, 0.274, 0],
        [0.082, 0.162, 0],
      ],
      0.013,
      'iron',
      coal,
    )
    tube(
      [
        [0.081, 0.109, 0],
        [0.127, 0.129, 0],
        [0.158, 0.21, 0],
      ],
      0.024,
      'chrome',
      nickel,
    )
  })
}
function cook() {
  move(5.1, 0, 4.524, -H, () => {
    block(0, 0.45, 0.383, 4.907, 0.888, 0.775)
    block(0, 1.821, 0.215, 4.88, 0.583, 0.43)
    for (let j = -3; j <= 3; j++) {
      let a = j * 0.694
      move(a, 0.046, 0.353, 0, () => {
        if (j === -3 || j === 1) drawers(0.691, 0.768, 0.672, 4, metal)
        else {
          box(0, 0.321, 0, 0.691, 0.631, 0.677, 'steel', gray)
          for (let s of both) {
            box(
              s * 0.169,
              0.382,
              0.351,
              0.329,
              0.758,
              0.042,
              'steel',
              metal,
              0.009,
            )
            handle(s * 0.087, 0.667, 0.377, 0.086, 0.029)
          }
        }
      })
      box(a, 1.855, 0.191, 0.686, 0.598, 0.382, 'iron', gray, 0.008)
      box(
        a,
        1.855,
        0.403,
        0.667,
        0.567,
        0.046,
        'steel',
        j === 2 ? drab : metal,
        0.009,
      )
      box(a, 1.855, 0.428, 0.581, 0.481, 0.009, 'steel', 0x777064)
      handle(a + 0.211, 1.687, 0.435, 0.123, 0.024)
    }
    for (let [l, r, z, d] of [
      [-2.45, -0.725, 0.381, 0.749],
      [-0.035, 2.45, 0.381, 0.749],
      [-0.725, -0.035, 0.099, 0.188],
      [-0.725, -0.035, 0.707, 0.096],
    ]) {
      box((l + r) / 2, 0.841, z, r - l, 0.058, d, 'iron', nickel, 0.005)
      sheet(
        (l + r) / 2,
        0.871,
        z,
        r - l - 0.002,
        d - 0.003,
        'steel',
        nickel,
        up,
        138,
      )
    }
    box(0, 0.911, 0.032, 4.892, 0.107, 0.033, 'chrome', gray)
    let x = -0.38
    box(x, 0.724, 0.427, 0.695, 0.019, 0.486, 'chrome', metal, 0.008)
    for (let s of both) {
      box(
        x + 0.33 * s,
        0.804,
        0.427,
        0.033,
        0.161,
        0.479,
        'chrome',
        metal,
        0.007,
      )
      box(
        x,
        0.804,
        0.427 + 0.222 * s,
        0.686,
        0.161,
        0.032,
        'chrome',
        metal,
        0.007,
      )
      box(
        x + 0.336 * s,
        0.879,
        0.427,
        0.045,
        0.018,
        0.504,
        'chrome',
        nickel,
        0.008,
      )
      box(
        x,
        0.879,
        0.427 + 0.232 * s,
        0.721,
        0.018,
        0.044,
        'chrome',
        nickel,
        0.008,
      )
    }
    cyl(x, 0.738, 0.396, 0.044, 0.009, 'iron', coal)
    ring(x, 0.744, 0.396, 0.041, 0.004, 'chrome', nickel, face)
    for (let j = -2; j <= 2; j++)
      box(x + 0.011 * j, 0.744, 0.396, 0.004, 0.003, 0.063, 'chrome', metal)
    tube(
      [
        [x, 0.878, 0.154],
        [x, 1.135, 0.154],
        [x, 1.197, 0.272],
        [x, 1.174, 0.382],
        [x, 1.122, 0.416],
      ],
      0.016,
      'chrome',
      nickel,
    )
    for (let s of both)
      cyl(x + s * 0.114, 0.917, 0.157, 0.021, 0.071, 'chrome', nickel)
    box(-1.604, 0.898, 0.416, 0.708, 0.053, 0.55, 'iron', black, 0.009)
    for (let s of both)
      ring(-1.604 + 0.166 * s, 0.93, 0.416, 0.124, 0.015, 'chrome', metal, face)
    kettle(-1.761, 0.932, 0.416)
    rod([-2.288, 1.451, 0.139], [2.231, 1.451, 0.139], 0.013, 'iron', gray)
    for (let j = 0; j < 13; j++) {
      let a = -2.05 + j * 0.162,
        h = r(0.184, 0.281)
      ring(a, 1.43, 0.142, 0.027, 0.004, 'chrome', nickel, [0, H, 0], 14)
      rod([a, 1.396, 0.15], [a, 1.396 - h, 0.186], 0.009, 'chrome', metal)
      if (j % 3 === 0)
        box(a, 1.363 - h, 0.189, 0.057, 0.087, 0.009, 'chrome', nickel, 0.004)
      else ball(a, 1.361 - h, 0.189, 0.065, 0.094, 0.033, 'chrome', nickel)
    }
    for (let i = 0; i < 4; i++) jar(0.426 + i * 0.158, 0.878, 0.272)
    crate(1.648, 0.874, 0.339, 0.574, 0.316, 0.412, drab)
    mug(0.233, 0.872, 0.646, bone)
    for (let a of [-2.077, 1.508]) {
      box(a, 2.451, 0.202, 0.894, 0.047, 0.238, 'iron', metal)
      unlit(() => box(a, 2.41, 0.209, 0.757, 0.052, 0.132, 'glow', 0xffd18e))
      light(a, 2.347, 0.31, 1.24, 2, 0.29)
    }
    box(-0.81, 1.531, 0.281, 0.674, 0.023, 0.099, 'glow', 0xffda91)
    light(-0.81, 1.471, 0.283, 0.217, 1, 0.16)
  })
}
cook()
for (let j = 0; j < 2; j++)
  crate(
    2.814 + j * 0.033,
    j * 0.412,
    6.57,
    0.946 - j * 0.119,
    0.41,
    0.644,
    drab,
    -0.14 + j * 0.068,
    true,
  )
crate(3.99, 0, 6.799, 0.784, 0.549, 0.665, gray, 0.116, true)
crate(4.162, 0.552, 6.842, 0.568, 0.339, 0.412, khaki, -0.155, true)
