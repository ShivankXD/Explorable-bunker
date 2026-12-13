const black = 0x221f1b,
  nickel = 0xcfc5ac,
  khaki = 0x948368,
  gray = 0x68655d
function bolt(x, y, z, R = 0.017, c = metal) {
  cyl(x, y, z, R, R * 0.9, 'iron', c, face, 6)
}
function border(w, h, R, y, z, t, c = metal) {
  for (let s of both) {
    rod(
      [(s * w) / 2, y - h / 2 + R, z],
      [(s * w) / 2, y + h / 2 - R, z],
      t,
      'iron',
      c,
    )
    rod(
      [-w / 2 + R, y + (s * h) / 2, z],
      [w / 2 - R, y + (s * h) / 2, z],
      t,
      'iron',
      c,
    )
    for (let k of both) {
      let pts = []
      for (let j = 0; j <= 7; j++)
        pts.push([
          s * (w / 2 - R + R * cos((j * H) / 7)),
          y + k * (h / 2 - R + R * sin((j * H) / 7)),
          z,
        ])
      tube(pts, t, 'iron', c, 1)
    }
  }
}
function bulkhead() {
  block(0, 1.24, 0.19, 1.93, 2.48, 0.38)
  box(0, 1.16, 0.065, 1.86, 2.36, 0.128, 'rust', 0x918978, 0.06)
  border(1.75, 2.28, 0.24, 1.15, 0.152, 0.069, 0x77726a)
  border(1.48, 2.07, 0.17, 1.1, 0.193, 0.055, black)
  box(0, 1.075, 0.173, 1.384, 2.035, 0.145, 'steel', 0x6c6963, 0.072)
  sheet(0, 1.075, 0.246, 1.29, 1.92, 'steel', 0x89898a, null, 178)
  border(1.12, 1.76, 0.095, 1.08, 0.257, 0.016, 0x655342)
  for (let s of both) {
    for (let i = 0; i < 10; i++) {
      bolt(s * 0.85, 0.26 + i * 0.203, 0.217, 0.022)
      bolt(s * 0.51, 0.37 + i * 0.166, 0.265, 0.012)
    }
    for (let y of [0.46, 1.06, 1.695]) {
      box(s * 0.598, y, 0.306, 0.255, 0.081, 0.086, 'steel', metal, 0.016)
      cyl(s * 0.731, y, 0.32, 0.036, 0.19, 'rust', metal)
      for (let x of [0.505, 0.634]) bolt(s * x, y, 0.357, 0.021)
    }
    box(s * 0.98, 1.265, 0.126, 0.13, 0.261, 0.15, 'iron', metal, 0.023)
    bolt(s * 0.98, 1.28, 0.216, 0.033, 0x9c311e)
    tube(
      [
        [s * 0.98, 1.4, 0.114],
        [s * 0.98, 2.17, 0.114],
        [s * 0.85, 2.47, 0.114],
        [s * 0.51, 2.56, 0.114],
        [0, 2.56, 0.114],
      ],
      0.019,
      'iron',
      metal,
    )
  }
  sheet(0, 0.715, 0.284, 0.885, 0.112, 'stripe')
  cyl(0, 1.27, 0.346, 0.081, 0.181, 'iron', coal, face)
  ring(0, 1.27, 0.44, 0.214, 0.018, 'iron', 0xb08c64, null, 48)
  for (let i = 0; i < 6; i++) {
    let a = (Tau * i) / 6 + 0.54
    rod(
      [0, 1.27, 0.428],
      [0.208 * cos(a), 1.27 + 0.208 * sin(a), 0.44],
      0.011,
      'iron',
      0xab9774,
    )
  }
  cyl(0, 1.27, 0.447, 0.054, 0.055, 'iron', metal, face)
  bolt(0, 1.27, 0.483, 0.03)
}
function fan(x, y, id) {
  move(x, y, 0, 0, () => {
    box(0, 0, 0.054, 1.08, 0.85, 0.098, 'paint', 0xa69d84, 0.032)
    cyl(0, 0, 0.11, 0.352, 0.039, 'iron', black, face, 48)
    ring(0, 0, 0.155, 0.354, 0.035, 'rust', gray, null, 48)
    partOf(id, () => {
      for (let j = 0; j < 8; j++)
        move(0, 0, 0.143, [0, 0, (j * P) / 4], () =>
          box(
            0.18,
            0,
            0,
            0.281,
            0.109,
            0.018,
            'steel',
            0x615647,
            0.009,
            [0.25, 0, 0.2],
          ),
        )
    })
    for (let j = 1; j <= 6; j++)
      ring(0, 0, 0.192, j * 0.054, 0.005, 'iron', gray, null, 44)
    for (let i = 0; i < 16; i++)
      rod(
        [0, 0, 0.204],
        [0.35 * cos((i * P) / 8), 0.35 * sin((i * P) / 8), 0.204],
        i % 4 ? 0.005 : 0.01,
        'iron',
        metal,
      )
    cyl(0, 0, 0.203, 0.083, 0.055, 'iron', 0x6f6557, face, 24)
    bolt(0, 0, 0.236, 0.026)
    for (let s of both)
      for (let k of both) bolt(s * 0.46, k * 0.354, 0.111, 0.022)
  })
}
function cage(x, y, z, ang = 0, horizontal = false) {
  move(x, y, z, ang, () =>
    move(0, 0, 0, [0, 0, horizontal ? H : 0], () => {
      box(0, 0, 0.04, 0.18, 0.352, 0.072, 'iron', coal, 0.035)
      unlit(() => {
        cyl(0, 0, 0.118, 0.075, 0.263, 'glow', 0xffb458, null, 24)
        for (let i = -2; i <= 2; i++)
          ring(0, i * 0.059, 0.115, 0.094, 0.009, 'iron', coal, face, 16)
        for (let i = -1; i <= 1; i++)
          rod(
            [i * 0.071, -0.132, 0.199 - abs(i) * 0.025],
            [i * 0.071, 0.132, 0.199 - abs(i) * 0.025],
            0.008,
            'iron',
            coal,
          )
        for (let s of both) cyl(0, s * 0.142, 0.112, 0.098, 0.037, 'iron', gray)
      })
      light(0, 0, 0.318, 1.09, 1, 0.17)
    }),
  )
}
bulkhead()
fan(-1.362, 3.065, 'fanA')
fan(1.663, 2.997, 'fanB')
cage(0, 2.375, 0.083, 0, true)
cage(-4.276, 2.431, 0.036, 0)
cage(5.1, 2.46, 9.5, -H)
cage(-5.1, 2.45, 11.42, H)
move(1.57, 1.87, 0.089, 0, () => {
  cyl(0, 0, 0, 0.195, 0.094, 'iron', coal, face, 48)
  sheet(0, 0, 0.05, 0.353, 0.353, 'clock')
  ring(0, 0, 0.057, 0.18, 0.016, 'iron', metal, null, 48)
  for (const [id, h, w, z, c] of [
    ['hour', 0.091, 0.013, 0.058, black],
    ['minute', 0.137, 0.009, 0.062, black],
    ['second', 0.157, 0.004, 0.068, 0xb42c14],
  ])
    partOf(id, () => box(0, h * 0.413, z, w, h, 0.004, 'plain', c))
  bolt(0, 0, 0.076, 0.015)
})
box(1.382, 1.223, 0.117, 0.432, 0.383, 0.198, 'steel', 0xad4333, 0.019)
for (let i of [0, 1])
  box(
    1.382,
    1.252,
    0.221,
    i ? 0.052 : 0.172,
    i ? 0.17 : 0.052,
    0.005,
    'steel',
    0xefe3ce,
  )
sheet(1.382, 1.094, 0.222, 0.177, 0.052, 'aid')
for (let z of [1.27, 3.98, 6.69, 9.4, 12.11]) {
  for (let s of both) {
    let arc = []
    for (let k = 0; k <= 20; k++) {
      let a = (k * H) / 20
      arc.push([s * (3.06 + 2 * cos(a)), 2.26 + 2 * sin(a), z])
    }
    tube(arc, 0.056, 'rust', gray, 1)
    box(s * 5.042, 1.14, z, 0.115, 2.28, 0.132, 'iron', gray, 0.007)
    for (let y of [0.19, 1.07, 2.1])
      box(s * 5.0, y, z, 0.077, 0.113, 0.21, 'rust', metal)
  }
  box(0, 4.22, z, 6.22, 0.161, 0.174, 'iron', gray, 0.008)
  box(0, 4.131, z, 6.22, 0.034, 0.243, 'steel', 0x776955)
}
for (let x of [-2.51, -1.98, -1.54, -1.35, -0.69, 0.47, 1.82, 2.97]) {
  box(x, 4.16, 6.8, 0.11, 0.182, 13.6, 'rust', 0x776b5b)
  box(x, 4.062, 6.8, 0.194, 0.025, 13.6, 'iron', gray)
}
for (let [x, y, rad, m, c] of [
  [2.445, 3.534, 0.189, 'red', 0xca6f48],
  [-2.44, 3.653, 0.084, 'iron', gray],
  [-3.39, 3.722, 0.043, 'iron', metal],
  [3.132, 3.759, 0.067, 'iron', metal],
  [-1.73, 3.972, 0.032, 'iron', gray],
]) {
  rod([x, y, 0], [x, y, 13.6], rad, m, c, 32)
  for (let z = 0.55; z < 13.6; z += 1.29) {
    cyl(x, y, z, rad * 1.13, 0.086, 'rust', metal, face, 24)
    box(x, (y + 4.23) / 2, z, 0.038, 4.23 - y, 0.049, 'iron', coal)
    if (rad > 0.1)
      for (let i of both) ring(x, y, z + i * 0.064, rad, 0.013, 'iron', coal)
  }
}
for (let s of both) {
  let x = s < 0 ? -3.54 : 2.66
  rod([x, 0, 0.117], [x, 4.3, 0.117], 0.054, 'iron', gray)
  for (let y = 0.1; y < 4.3; y += 0.675)
    cyl(x, y, 0.117, 0.074, 0.066, 'rust', metal)
  for (let y of [0.124, 2.566, 3.61])
    rod([-5, y, 0.077], [5, y, 0.077], 0.024, 'iron', gray)
}
function lamp(x, y, z, ang) {
  move(x, y, z, ang, () => {
    box(0, 0.056, 0, 1.35, 0.085, 0.359, 'iron', gray, 0.019)
    unlit(() => {
      for (let s of both) {
        rod(
          [-0.61, -0.024, s * 0.069],
          [0.61, -0.024, s * 0.069],
          0.043,
          'glow',
          0xfff6e8,
          16,
        )
        box(0, -0.035, s * 0.178, 1.35, 0.041, 0.018, 'iron', coal)
        box(s * 0.65, 0, 0, 0.043, 0.125, 0.369, 'iron', metal, 0.007)
        rod(
          [s * 0.481, 0.083, 0],
          [s * 0.481, 4.29 - y, 0],
          0.015,
          'iron',
          gray,
        )
      }
      for (let a = -2; a <= 2; a++)
        rod(
          [a * 0.306, -0.079, -0.172],
          [a * 0.306, -0.079, 0.172],
          0.005,
          'iron',
          coal,
        )
    })
    light(0, -0.133, 0, 3.62, 0, 0.84)
  })
}
for (let a of [
  [0.43, 3.29, 0.82, 0],
  [0.778, 3.629, 3.23, 0],
  [-2.58, 3.32, 1.59, H],
  [3.56, 3.125, 1.655, H],
  [-1.75, 3.59, 6.92, 0],
  [1.35, 3.665, 10.9, 0],
  [-2.9, 3.26, 12.25, H],
])
  lamp(...a)
move(-2.12 + 0.18 * 6.8, 0, 6.8, Math.atan(0.18), () =>
  move(1.18, 0, -6.8, 0, () => {
    box(-1.18, -0.094, 6.8, 0.233, 0.103, 13.84, 'iron', black)
    for (let i = -2; i <= 2; i++)
      box(-1.18 + i * 0.048, -0.014, 6.8, 0.011, 0.029, 13.84, 'rust', metal)
    for (let i = 0; i < 301; i++)
      box(-1.18, -0.017, i * 0.046, 0.198, 0.028, 0.01, 'iron', metal)
    for (let i = 0; i < 24; i++)
      box(-1.18, -0.002, i * 0.59, 0.224, 0.009, 0.028, 'rust', metal)
  }),
)
for (let s of both)
  for (let i = 1; i < 9; i++)
    box(s * 2.55, 0.0005, i * 1.58, 5.095, 0.001, 0.0035, 'iron', dark)
sheet(-4.96, 2.872, 1.91, 1.23, 0.51, 'mark', 0xffffff, [0.303, H, 0])
