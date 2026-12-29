import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {readFileSync} from 'node:fs'
import {sample} from './preview/player.js'

const local=name=>new URL(name,import.meta.url)
const atlas=JSON.parse(readFileSync(local('preview/art/motion.json')))
const {width,height,anchor,columns,fighters}=atlas
const rgba=name=>execFileSync('magick',[fileURLToPath(local(name)),'-depth','8','rgba:-'],{maxBuffer:4*1024*1024})

for(const id of ['robin','leonidas','mulan']){
  test(id+' has seven clips with deterministic boundaries and stills',()=>{
    const states=fighters[id]
    assert.deepEqual(Object.keys(states),['idle','walk','attack','damage','wounded','victory','defeat'])
    for(const clip of Object.values(states)){
      const {sequence,still}=clip
      assert.ok(sequence[still])
      assert.ok(new Set(sequence.map(([frame])=>frame)).size>3)
      let time=0
      for(const [index,[frame,ms]] of sequence.entries()){
        assert.ok(ms>0)
        assert.deepEqual(sample(clip,time),{frame,index,remaining:ms})
        assert.equal(sample(clip,time+ms-1).index,index)
        time+=ms
      }
      assert.equal(sample(clip,time).index,clip.loop?0:sequence.length-1)
      assert.equal(sample(clip,time,false).remaining,Infinity)
      assert.equal(sample(clip,2*time,true).index,0)
    }
  })

  test(id+' keeps the original neutral pose, palette and ground contact',()=>{
    const source=rgba('../../art/sprites/'+id+'.png')
    const sheet=rgba('preview/art/'+id+'.png')
    const palette=new Set()
    for(let i=0;i<source.length;i+=4)palette.add(source.readUInt32BE(i))
    const frames=new Set(Object.values(fighters[id]).flatMap(c=>c.sequence.map(([f])=>f)))
    for(const frame of frames){
      const ox=frame%columns*width,oy=Math.floor(frame/columns)*height
      let feet=0
      for(let y=0;y<height;y++)for(let x=0;x<width;x++){
        const color=sheet.readUInt32BE(4*((oy+y)*width*columns+ox+x))
        if(color&255){
          assert.ok(palette.has(color))
          assert.ok(x>0 && x<width-1 && y>0)
          if(y===anchor[1]-1)feet++
        }
        if(frame===fighters[id].idle.sequence[0][0]){
          const u=x-anchor[0]+32,v=y-anchor[1]+72
          const pixel=u>=0 && u<64 && v>=0?source.readUInt32BE(4*(v*64+u)):0
          assert.equal(color&255?color:0,pixel&255?pixel:0)
        }
      }
      assert.ok(feet>=3,'frame '+frame+' must contact the baseline')
    }
  })
}
