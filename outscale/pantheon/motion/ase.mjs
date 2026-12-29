// Small indexed Aseprite writer. Keep repeated drawings linked even if their
// positions change. Animation tags and timing are shared with the runtime sheet.
import { deflateSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import Aseprite from 'ase-parser'

const b = (...ns) => Buffer.from(ns),
  pad = (n) => Buffer.alloc(n),
  cat = (...ns) => Buffer.concat(ns)
const w = (n) => b(n, n >> 8),
  d = (n) => cat(w(n), w(n >> 16)),
  string = (s) => cat(w(Buffer.byteLength(s)), Buffer.from(s))
function chunk(type, ...parts) {
  const content = cat(...parts)
  return cat(d(content.length + 6), w(type), content)
}

export function encode(frames, palette, tags, W, H) {
  const names = [...new Set(frames.flatMap((f) => Object.keys(f.parts))), 'Original reference']
  const colors = [0, ...palette]
  const paletteChunk = chunk(
    0x2019,
    d(colors.length),
    d(0),
    d(colors.length - 1),
    pad(8),
    ...colors.map((v) => cat(w(0), b(v >>> 24, v >>> 16, v >>> 8, v)))
  )
  const layerChunks = names.map((name, i) => {
    const ref = i === names.length - 1
    return chunk(0x2004, w(ref ? 16 : 3), w(0), w(0), pad(4), w(0), b(ref ? 128 : 255), pad(3), string(name))
  })
  const tagData = chunk(
    0x2018,
    w(tags.length),
    pad(8),
    ...tags.map(([title, from, to], i) =>
      cat(w(from), w(to), b(0), w(0), pad(6), b(100 + 15 * i, 180 - i * 12, 195, 0), string(title))
    )
  )
  const cache = names.map(() => new Map())
  function cel(layer, i, t) {
    let left = W,
      top = H,
      right = -1,
      bottom = -1
    for (let j = 0; j < layer.length; j++)
      if (layer[j] >= 0) {
        const x = j % W,
          y = Math.floor(j / W)
        left = Math.min(left, x)
        top = Math.min(top, y)
        right = Math.max(right, x)
        bottom = Math.max(bottom, y)
      }
    if (right < 0) return null
    const width = right - left + 1,
      height = bottom - top + 1
    const pixels = Buffer.alloc(width * height)
    for (let v = 0; v < height; v++)
      for (let u = 0; u < width; u++) pixels[v * width + u] = layer[(v + top) * W + left + u] + 1
    const key = width + ':' + height + ':' + pixels.toString('base64')
    const ref = cache[i].get(key)
    if (ref === undefined) cache[i].set(key, t)
    const body = ref === undefined ? cat(w(width), w(height), deflateSync(pixels)) : w(ref)
    return chunk(0x2005, w(i), w(left), w(top), b(255), w(ref === undefined ? 2 : 1), w(0), pad(5), body)
  }
  const body = Buffer.concat(
    frames.map(({ parts, ms }, t) => {
      const cs = t === 0 ? [paletteChunk, ...layerChunks, tagData] : []
      names.forEach((name, i) => {
        const layer = i === names.length - 1 ? frames[0].art : parts[name]
        if (layer) {
          const c = cel(layer, i, t)
          if (c) cs.push(c)
        }
      })
      const data = Buffer.concat(cs)
      return cat(d(data.length + 16), w(0xf1fa), w(cs.length), w(ms), w(0), d(cs.length), data)
    })
  )
  const header = cat(
    d(body.length + 128),
    w(0xa5e0),
    w(frames.length),
    w(W),
    w(H),
    w(8),
    d(1),
    w(100),
    pad(8),
    b(0),
    pad(3),
    w(colors.length),
    b(1, 1),
    w(24),
    w(24),
    w(1),
    w(1),
    pad(84)
  )
  return cat(header, body)
}

export function decode(data, palette) {
  const file = new Aseprite(data, 'fighter.aseprite')
  file.parse()
  const colors = file.palette.colors.map(({ red, green, blue, alpha }) =>
    palette.indexOf(((red * 256 + green) * 256 + blue) * 256 + alpha)
  )
  return file.frames.map((f) => {
    const parts = {}
    for (const c of f.cels) {
      const layer = file.layers[c.layerIndex]
      if (!layer.flags.visible) continue
      const dest = (parts[layer.name] = new Int8Array(file.width * file.height).fill(-1))
      for (let k = 0; k < c.rawCelData.length; k++) {
        const p = c.rawCelData[k]
        if (p) dest[(Math.floor(k / c.w) + c.ypos) * file.width + c.xpos + (k % c.w)] = colors[p]
      }
    }
    return { parts, ms: f.frameDuration }
  })
}
export function leonidas(palette) {
  return decode(readFileSync('../../art/animation/leonidas.aseprite'), palette)
}
