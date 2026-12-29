// One row per key, in milliseconds. Coordinates are offsets in source pixels.
// x/y move the hips, nod/chin the head, wind the cape, tip the plume.
// grip/lift/angle move the weapon hand. guard/raise are shield offsets.
// near/far = [boot travel, boot clearance, knee bend].
const clip=(still,...keys)=>({still,keys})
const rest={}
function walk(tempo,stride,base) {
  // Alternate contacts. Front leg crosses in front of the other at the passing pose.
  const poses=[
    [[1,0,0],[-1,0,0],0,0],
    [[.5,0,1],[-.78,2,2],1,1],
    [[0,0,1],[0,4,4],-1,1],
    [[-.5,0,0],[.74,2,2],-1,0],
    [[-1,0,0],[1,0,0],0,-1],
    [[-.78,2,2],[.5,0,1],1,-1],
    [[0,4,4],[0,0,1],-1,-1],
    [[.74,2,2],[-.5,0,0],-1,0]
  ]
  const leg=([t,h,k],sign)=>[Math.round(sign*2+t*stride),h,k]
  return clip(2,...poses.map(([a,b,y,s],i)=>[tempo,{
    ...base,walk:true,y,near:leg(a,1),far:leg(b,-1),grip:s,lift:-s,
    angle:base.angle+s*3,raise:s,wind:[-2,-1,0,-1,-3,-2,-1,-2][i],tip:-s*2
  }]))
}

const low={y:3,chin:1,nod:2,grip:-2,lift:6,angle:-14,draw:2,wind:1,tip:2}
const wall={y:4,chin:2,nod:1,guard:-5,raise:-8,angle:12,lift:-2}
const ready={x:1,y:3,chin:1,nod:-1,grip:1,lift:2,angle:11,tip:1,wind:1}
export const clips={
  robin:{
    idle:clip(0,
      [640,rest],[250,{tip:-1,wind:-1}],[440,{lift:-1,tip:-2,wind:-2}],
      [270,{lift:-1,wind:-1}],[540,rest],[110,{blink:true}],[920,rest],
      [160,{grip:-1,draw:1,wind:-1}],[310,{grip:-2,lift:1,draw:2,wind:-2,tip:-1}],
      [180,{grip:-1,lift:1,draw:1,wind:-2}],[320,{wind:-1,tip:1}],[780,rest]),
    walk:walk(100,10,{angle:-9,draw:1}),
    attack:clip(4,
      [120,rest],[110,{x:-1,grip:1,draw:-1,wind:-1}],
      [260,{x:-2,grip:3,draw:-3,chin:1,wind:-2,tip:-1}],
      [48,{grip:2,shot:8,draw:-2,wind:-3,tip:-2}],
      [55,{x:1,grip:2,shot:20,draw:-2,wind:-4,tip:-2}],
      [145,{x:1,grip:1,shot:26,draw:-3,wind:-2,tip:-1}],
      [210,{grip:-1,lift:2,shot:26,draw:-1,wind:1}],[130,{lift:1,draw:1}],[270,rest]),
    damage:clip(2,[100,rest],[60,{x:-3,y:1,chin:-2,blink:true,lift:-2,tip:-2}],
      [125,{x:-5,y:3,nod:-1,chin:-2,blink:true,grip:-3,lift:2,angle:-10,wind:-4,tip:-3}],
      [120,{x:-2,y:4,nod:2,lift:4,tip:1}],[155,{y:1,lift:2,wind:1}],[320,rest]),
    wounded:clip(0,[510,low],[360,{...low,nod:1,lift:5,wind:0,tip:1}],
      [480,{...low,y:2,nod:1,lift:5,tip:0,wind:-1}],[240,{...low,nod:1,wind:0}],
      [650,low],[185,{...low,nod:3,blink:true,tip:3}],[580,{...low,nod:3,tip:3}]),
    victory:clip(4,[125,rest],[150,{y:1,draw:1,lift:1}],
      [115,{y:-1,lift:-3,angle:-8,wind:-2}],
      [130,{y:-2,lift:-8,angle:-18,nod:-1,tip:2,wind:-4,shot:26}],
      [540,{y:-1,lift:-7,angle:-19,nod:-1,tip:1,wind:-2,shot:26}],
      [210,{lift:-4,angle:-12,tip:-1,shot:26}],[780,{lift:2,angle:-6,draw:1,nod:-1,shot:26}]),
    defeat:clip(4,[120,rest],[120,{x:-2,y:2,blink:true,grip:-2,lift:3}],
      [180,low],[140,{y:8,chin:2,nod:3,lift:6,draw:2,shot:26,wind:-3,near:[7,0,0]}],
      [1350,{y:13,x:2,nod:4,chin:3,lift:6,angle:-23,draw:2,shot:26,blink:true,near:[10,0,-2],tip:4,wind:2}])
  },
  leonidas:{
    idle:clip(0,[720,rest],[400,{raise:-1}],[530,{y:-1,lift:1,raise:-1,wind:-1}],
      [270,{y:-1,lift:1,raise:-1}],[390,{raise:-1}],[590,rest],
      [120,{blink:true}],[470,rest],[220,{guard:1,raise:-1,angle:2}],
      [380,{guard:2,raise:-3,angle:3,wind:-1}],[240,{guard:1,raise:-2,angle:2}],[610,rest]),
    walk:walk(115,10,{angle:9,guard:1}),
    attack:clip(4,[140,rest],[130,{x:-1,y:1,grip:-2,angle:28,raise:-2}],
      [135,{x:-3,y:2,grip:-3,angle:69,raise:-4,guard:-2}],
      [75,{x:1,grip:6,angle:76,raise:-2,guard:2,lift:-2}],
      [155,{x:6,y:2,grip:22,lift:-3,angle:84,guard:5,raise:-1,wind:-5,far:[3,0,2]}],
      [135,{x:4,y:2,grip:11,lift:-2,angle:80,guard:4,wind:-3}],
      [135,{grip:3,angle:49,raise:-2,wind:-1}],[105,{angle:19}],[280,rest]),
    damage:clip(2,[120,rest],[70,{guard:3,raise:-4,angle:4}],
      [150,{x:-3,y:2,guard:-4,raise:-6,angle:-9,chin:-1,blink:true,wind:-3}],
      [140,{x:-1,y:2,guard:-2,raise:-4,angle:4}],[190,{raise:-2}],[360,rest]),
    wounded:clip(0,[740,wall],[390,{...wall,raise:-9,guard:-4}],
      [580,{...wall,y:3,raise:-9,guard:-4,wind:-1,angle:10}],
      [280,{...wall,raise:-9,wind:-1}],[790,wall],[140,{...wall,blink:true}],
      [480,{...wall,nod:2,angle:14}]),
    victory:clip(4,[180,rest],[140,{y:1,guard:-2,raise:-2,angle:5}],
      [110,{lift:-5,angle:12,guard:1,wind:-1}],
      [140,{y:-2,lift:-12,angle:8,guard:2,raise:-3,wind:-3}],
      [670,{y:-1,lift:-11,angle:5,guard:2,raise:-2,nod:-1,wind:-1}],
      [210,{lift:-4,angle:2}],[95,{lift:2,y:1,nod:1}],[650,{guard:-1,raise:-3}]),
    defeat:clip(4,[150,rest],[200,wall],[170,{y:6,nod:2,angle:-12,lift:-3,raise:-4,near:[3,0,1]}],
      [160,{y:10,nod:3,chin:1,angle:-24,lift:-4,near:[6,0,2],wind:-3}],
      [1400,{y:12,nod:4,chin:3,angle:-34,lift:-4,raise:0,guard:1,near:[7,0,2],blink:true,wind:0}])
  },
  mulan:{
    idle:clip(0,[420,rest],[230,{tip:-1,wind:-1}],[250,{tip:-2,lift:-1,angle:-3,wind:-2}],
      [460,{tip:-1,lift:-1,angle:-3,wind:-1}],[220,{lift:-1,angle:-2}],
      [690,rest],[90,{blink:true}],[430,rest],
      [170,{chin:1,tip:1,wind:-1}],[310,{chin:1,grip:1,angle:4,wind:-2}],
      [230,{grip:1,angle:2,wind:-1,tip:-1}],[660,rest]),
    walk:walk(82,11,{angle:5,chin:1}),
    attack:clip(4,[105,rest],[100,{x:-2,y:1,lift:-3,grip:-2,angle:-27,tip:2}],
      [160,{x:-3,y:2,grip:2,lift:-9,angle:-42,tip:3,wind:2}],
      [70,{x:2,y:1,grip:4,lift:-6,angle:-13,wind:-3,tip:-2}],
      [75,{x:6,y:2,grip:6,lift:-2,slash:true,angle:43,chin:2,wind:-6,tip:-5,far:[4,0,3]}],
      [120,{x:5,y:4,grip:5,lift:3,slash:true,angle:78,chin:2,wind:-4,tip:-4,far:[3,0,3]}],
      [140,{x:2,y:2,grip:3,lift:3,angle:55,wind:-1}],[105,{angle:12,tip:2}],[340,rest]),
    damage:clip(2,[105,rest],[60,{x:-3,nod:1,blink:true,angle:-12,tip:-3}],
      [100,{x:-5,y:2,chin:-2,nod:1,angle:-22,grip:-2,lift:-2,blink:true,wind:-4,tip:-5}],
      [110,{x:-2,y:4,chin:1,grip:1,lift:3,angle:19,tip:-1}],
      [130,ready],[135,{chin:1,tip:2,wind:1}],[320,rest]),
    wounded:clip(0,[500,ready],[240,{...ready,wind:0,tip:-1,angle:8}],
      [440,{...ready,y:2,lift:1,tip:-2,angle:3,wind:-1}],[210,{...ready,lift:1,angle:5,wind:0}],
      [370,ready],[125,{...ready,blink:true,nod:0}],[410,{...ready,nod:0,tip:2,angle:13}]),
    victory:clip(4,[120,rest],[140,{y:1,lift:2,angle:20}],
      [115,{x:1,grip:4,lift:-2,angle:4,wind:-2,tip:1}],
      [160,{grip:3,y:-2,lift:-9,angle:-28,tip:3,wind:-3}],
      [560,{grip:3,y:-1,lift:-8,angle:-34,nod:-1,wind:-1}],
      [210,{lift:-2,angle:-30}],[310,{nod:2,blink:true,angle:-32,tip:2}],[680,{angle:-32}]),
    defeat:clip(4,[130,rest],[180,ready],[140,{y:6,nod:1,angle:43,lift:4,wind:-3,near:[5,0,1]}],
      [140,{y:9,nod:2,angle:72,lift:4,tip:-2,near:[8,0,1]}],
      [1350,{y:12,nod:4,chin:3,blink:true,angle:88,lift:3,tip:4,wind:2,near:[11,0,1]}])
  }
}
