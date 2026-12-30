// A scent catches his attention. Lift the nose, load the shoulders,
// then flick the tail as the muzzle comes back over the leading paw.
import { blank } from '../paint.mjs'
import { pos } from '../posture.mjs'

// Tail turns over the haunch. Stamp each drawing up from the same black
// ring at y=41. Keep the bright outer stripe and the dark end of the hook.
const tails = [
  null,
  [
    '         00000',
    '       002bb820',
    '     00200bbb20',
    '    02bb0008800',
    '   00bbb000000',
    '  1008800',
    '  5b2000',
    ' 1bb80',
    ' 1bb80',
    ' 00010',
    ' 12200',
    ' 0bbb0',
    ' 0bb80',
    '  080000'
  ],
  [
    '     00000',
    '   002bb820',
    '  0020bbb20',
    ' 0bb8008800',
    ' 0bb800000',
    ' 0b500',
    '10000',
    '12200',
    '1bb80',
    '0bb80',
    '00010',
    ' 12200',
    ' 0bbb0',
    ' 0bb80',
    '  080000'
  ],
  [
    '  00000',
    ' 02bb820',
    '00bbbb20',
    '00b58800',
    '0000000',
    '0bb80',
    '0bb80',
    '0b520',
    '10000',
    ' 12200',
    ' 1bb80',
    ' 0bb80',
    ' 00010',
    '  12200',
    '  0bbb0',
    '  0bb80',
    '   080000'
  ],
  [
    '  0000',
    ' 02bb80',
    ' 0bbb820',
    ' 00bb500',
    ' 000000',
    '0bb800',
    '0bbb0',
    '0b850',
    '00000',
    '01220',
    ' 1bb80',
    ' 0bbb0',
    ' 0b820',
    '  00010',
    '  12200',
    '   0bbb0',
    '   0bb80',
    '    080000'
  ]
]
const keys = [
  // ms, nose x and y, shoulder lift, tail
  [350,  0,  0, 0, 0],
  [140,  0, -1, 0, 0],
  [120, -1, -2, 1, 0],
  [120, -2, -4, 2, 0],
  [150, -2, -5, 3, 1],
  [230, -2, -6, 3, 1],
  [130, -1, -6, 3, 2],
  [100, -1, -5, 3, 3],
  [110,  0, -4, 2, 4],
  [130,  0, -3, 2, 4],
  [140,  1, -2, 1, 3],
  [140,  1, -1, 1, 2],
  [160,  2,  0, 0, 1],
  [210,  2,  1, 0, 0],
  [170,  1,  1, 0, 0]
].map(([ms, x, y, lift, tip]) => [ms, { x, y, lift, tip }])

// Follow the pale ruff down from the ear. The striped foreleg and
// all four paws stay in the original drawing below it.
const ruff = [48,47,46,46,45,44,43,42,42,42,42,42,42,43,44,45,48,49,50,50,50]
export function shere({ src }) {
  return {
    still: 0, keys,
    render({ x, y, lift, tip }) {
      const feet = blank(), tail = blank(), back = blank(), head = blank()
      src.forEach((c, i) => {
        if (c < 0) return
        const u = i % 64, v = i >> 6
        if (v <= 41 && u <= (v <= 34 ? 18 : 9)) {
          if (!tip) tail[pos(u, v)] = c
        } else if (u >= ruff[v - 37]) {
          head[pos(u + x, v + y)] = c
        } else if (u >= 21 && v <= 46) {
          const rise = Math.min(lift, u < 26 ? 1 : u < 32 ? 2 : 3)
          back[pos(u, v - rise)] = c
          if (v === 46)
            for (let j = 0; j < rise; j++) back[pos(u, v - j)] = c
        } else feet[pos(u, v)] = c
      })
      // Extend the stripe under the ruff as he stretches forward. Leave
      // the notch of daylight between the raised chin and the paw open.
      if (x || y) {
        const lining = ['b50','b82','b52','b80','b80','850','b80','b82','851','851','851','521','210','110','100','000','00']
        lining.forEach((line, j) => {
          const v = 37 + j - (j < 8 ? lift : 0)
          for (let i = 0; i < line.length; i++) {
            const index = pos(ruff[j] + i, v)
            if (back[index] < 0 && feet[index] < 0) back[index] = parseInt(line[i], 16)
          }
        })
      }
      // Last exposed pixels of the throat, just before the chin clears.
      if ((x === -1 && y === -2) || (x === 1 && y === -1)) back[pos(48, 52)] = 0
      if (x === 1 && y < 0) back[pos(42, 44)] = 8
      if (x === -2 && y === -4) {
        back[pos(45, 49)] = 1
        for (const u of [46, 47, 48]) back[pos(u, 50)] = 0
        for (const u of [47, 48]) back[pos(u, 51)] = 0
        back[pos(48, 52)] = 0
      }
      if (tip) {
        const rows = tails[tip]
        const left = [0, 0, 0, -1, -2][tip]
        rows.forEach((line, j) => {
          for (let i = 0; i < line.length; i++)
            if (line[i] !== ' ') tail[pos(left + i, 42 - rows.length + j)] = parseInt(line[i], 16)
        })
      }
      return { 'Planted legs': feet, 'Tail curl': tail, Shoulders: back, 'Head and ruff': head }
    }
  }
}
