import * as coats from './guards/coats.mjs'
import * as travellers from './guards/travellers.mjs'
import * as vanguard from './guards/vanguard.mjs'
import * as bronze from './guards/bronze.mjs'

export const guards = { ...bronze, ...vanguard, ...travellers, ...coats }
