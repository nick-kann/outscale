// Repeat the dispersed block, then use a fresh block with the same method.
const {createHash}=require('node:crypto')
module.exports=Array.from({length:32},(_,i)=>createHash('sha256').update('collection-'+i).digest().readUInt32LE())
