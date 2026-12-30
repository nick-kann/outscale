function view(x,y){
 if(valley)return pt(x,y)
 return [210+(x-3.5)*(48+y)*420/390,(147+y*39+y*y*.85)*shoreH/510]
}
function feet(x,y){return view(x+.5,y+.88)}
function position(el,x,y){
 el.style.left=x+'px';el.style.top=y+'px'
}
function runAnim(el,frames,time,props={}){
 if(abridge.matches)return
 let a=el.animate(frames,{duration:time,...props});animation.push(a);return a
}
function grass(){
 const c=$('bank').getContext('2d')
 let seed=1692
 const n=a=>floor((seed=Math.imul(seed,16807)>>>0)*a/4294967296)
 c.clearRect(0,0,196,110)
 function p(x,y,ink,w=1,h=1){c.fillStyle=ink;c.fillRect(round(x),round(y),w,h)}
 const glow=c.createRadialGradient(96,91,1,91,91,90)
 glow.addColorStop(0,'#c3753961');glow.addColorStop(1,'#b05a3b00')
 p(0,0,glow,196,110)
 for(let i=0;i<196;i++){
  let ht=4+6*sin(i*.086)+3*cos(i*.17)+n(5)
  p(i,86-ht,'#241722b3',1,round(ht)+13)
  p(i,86-ht,'#b35d378f',1,1)
 }
 for(let i=0;i<120;i++){
  let x=n(196),y=101-n(13),t=3+n(19)*(abs(x-97)/91),dx=n(20)*.042
  for(let j=0;j<t;j++)p(x-j*dx,y-j,'#130f19')
  if(n(5)===0)p(x-t*dx,y-t,'#d09957',1,2)
 }
 for(let i=0;i<39;i++)p(n(196),n(94),'#feae6aae',1,n(2)+1)
 let fade=c.createLinearGradient(0,0,196,0)
 for(let [u,v] of [[0,'transparent'],[.21,'#fff'],[.77,'#fff'],[1,'transparent']])fade.addColorStop(u,v)
 c.globalCompositeOperation='destination-in';p(0,0,fade,196,110)
 fade=c.createLinearGradient(0,0,0,110);fade.addColorStop(0,'#fff');fade.addColorStop(.81,'#fff');fade.addColorStop(1,'transparent')
 p(0,0,fade,196,110)
 c.globalCompositeOperation='source-over'
}
function surface(){
 canvas.width=420;canvas.height=H
 stopFalls()
 preview.classList.toggle('laurel',valley)
 $('viewport').classList.toggle('laurelView',valley)
 if(valley){
  btm=H-300
  topY=round(btm*.355)
  rows=btm-topY
  horizon=round(topY*175/208)
  $('sparks').replaceChildren()
  startFalls()
  return
 }else{
  shoreH=round((H-307)*510/462)
  btm=view(0,7)[1];topY=view(0,0)[1]
  const c=canvas.getContext('2d')
  c.imageSmoothingEnabled=false;c.drawImage(shore,0,0,420,shoreH)
  let g=c.createLinearGradient(0,btm,0,H)
  for(let [i,col] of [[0,'#0e0d1200'],[.13,'#19131de8'],[.38,'#18111b'],[1,'#0b0a11']])g.addColorStop(i,col)
  c.fillStyle=g;c.fillRect(0,btm,420,H-btm)
  let z=c.createRadialGradient(70,btm+23,0,70,btm+23,198)
  z.addColorStop(0,'#e36b3b3d');z.addColorStop(1,'#ed5f1a00')
  c.fillStyle=z;c.fillRect(0,btm+12,420,H-btm-12)
  for(let j=0;j<320;j++){
   let x=j*37%421,y=btm+17+(j*137%218)
   c.fillStyle=j%4?'#ffa76008':'#dea47b0d'
   c.fillRect(x,round(y),2+11*(j%4),1)
  }
  for(let x=0;x<420;x+=2){
   let k=round(12*cos(x*.029)+9*cos(x*.11)+4*sin(x*.77)+19)
   c.fillStyle='#0a09105a'
   c.fillRect(x,round(btm)+73-k,2,100)
  }
 }
 $('sparks').innerHTML=Array.from({length:39},(_,i)=>{
  let y=i<18?btm+83+(i*41)%120:115+(i*127)%round(btm-80)
  return '<i style="left:'+(i*97%411)+'px;top:'+y+'px;width:'+(1+i%2)+'px;height:2px;animation-delay:-'+(i*.963)+'s;animation-duration:'+(4+i%5)+'s"></i>'
 }).join('')
}
