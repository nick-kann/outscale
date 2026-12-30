// Each fighter owns the poses and timing of the entire idle loop.
import { leonidas } from './idles/leonidas.mjs'
import { robin } from './idles/robin.mjs'
import { mulan } from './idles/mulan.mjs'
import { shere } from './idles/shere.mjs'
import { genie } from './idles/genie.mjs'
import { guards } from './idles/guards.mjs'
import { adventurers } from './idles/adventurers.mjs'
import { mystics } from './idles/mystics.mjs'
import { creatures } from './idles/creatures.mjs'

const pilot = { leonidas, robin, mulan, shere, genie }
const drawings = { ...guards, ...adventurers, ...mystics, ...creatures }

export function reviseIdle(context) {
  const { id, paint } = context
  if (pilot[id]) return pilot[id](context)
  const draw = drawings[id]
  if (!draw) throw Error('Missing idle for ' + id)
  const { keys, render } = draw(context)
  // Keep the original costume and leg cels on the neutral key. Aseprite
  // links these across actions, including walk contacts and victory holds.
  return { still: 0, keys, render: (pose, i) => i === 0 ? paint({}) : render(pose, i) }
}
