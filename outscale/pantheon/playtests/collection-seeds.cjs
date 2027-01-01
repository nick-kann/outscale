// First block keeps the same partner at the bottom of the deck. Add an
// independent spread of deals, retaining both blocks in the final report.
const {createHash}=require('node:crypto')
module.exports=Array.from({length:32},(_,d)=>d<16?116000+d:
 createHash('sha256').update('collection-'+(d-16)).digest().readUInt32LE())
