const paths={
  person:'M12 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8ZM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2Z',
  grid:'M3 3h18v18H3ZM9 3v18m6 0V3M3 9h18M3 15h18',
  flip:'M12 2v3m0 4v6m0 4v3M8 5 2 18h6ZM16 5l6 13h-6Z',
  landscape:'M3 4h18v16H3ZM3 17l6-7 5 6 3-3 4 5M16 8h1v1h-1Z',
  minus:'M5 12h14',plus:'M5 12h14m-7-7v14',
  next:'M5 5v14l10-7ZM19 5v14',back:'M19 5v14L9 12ZM5 5v14',
  play:'M6 4v16l13-8Z',pause:'M6 5h3v14H6Zm9 0h3v14h-3Z',
  loop:'M4 11V9a4 4 0 0 1 4-4h12m-3-3 3 3-3 3m3 5v2a4 4 0 0 1-4 4H4m3-3-3 3 3 3'
}
export function icon(button,key,title=button.title){
  const solid=['play','pause','back','next'].includes(key)
  button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(solid?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>'+button.textContent
  if(title){
    button.title=title
    button.setAttribute('aria-label',title)
  }
}

const colors={k:'#101222',w:'#fff7dc',b:'#96cddd',s:'#516f9d',g:'#ffcd63',o:'#ce7836',r:'#e44644',h:'#ff9070',l:'#884031',p:'#b2acc9',v:'#686580'}
const art={
 idle:[
  ' kkkkkkkkkkkk ',
  ' kggwwggggook ',
  ' kkkkkkkkkkkk ',
  '  skw     bk  ',
  '  skwgggggbk  ',
  '  s kbogobk   ',
  '  s  kbobk s  ',
  '  s   kgk  s  ',
  '  s  kb bk s  ',
  '  s kb g bk   ',
  '  skw ggg bk  ',
  '  skwgggggbk  ',
  ' kkkkkkkkkkkk ',
  ' kggwwggggook ',
  ' kkkkkkkkkkkk '],
 walk:[
  '     kkkkkkkkk ',
  '    kgwwggggok ',
  '    kkolllllk  ',
  '    kohlolllk  ',
  '    koollllk   ',
  'b bkkoollllk   ',
  '   kgwgggggok  ',
  '   kkkoollkk   ',
  ' bbkoollolllk  ',
  '  kohlolllllkk ',
  '  koolllooohhok',
  '  klllllllllllk',
  '  kgggkkgoooook',
  '  kkkkkkkkkkkkk'],
 attack:[
  '            kkkk',
  '           kwwbk',
  '          kwwsbk',
  '         kwwsbk ',
  '        kwwsbk  ',
  '       kwwsbk   ',
  '   kk kwwsbk    ',
  '   kgkwwsbk     ',
  '    kgwsbk      ',
  '    kggbk       ',
  '   kokgggk      ',
  '  kok kkook     ',
  'kkok    kk      ',
  'kgk             ',
  'kk              '],
 damage:[
  '       r     h  ',
  ' r     hr   r   ',
  ' hh   rgr  rr   ',
  '  hhr rggroh    ',
  '   hgggggggr rh ',
  ' rrrggwwgggggr  ',
  '  rggwwwwggr    ',
  'hgggwwwwwwggggr ',
  '  hggwwwwgggr   ',
  '   rggwwggghhr  ',
  '  rggrggghr  rh ',
  ' rgr rhgg rr    ',
  ' rh   rg  r r   ',
  'r      r       h',
  '       h        '],
 wounded:[
  '  kkkk   kkkk  ',
  ' kwhhhk krhhrk ',
  'kwhhrrrkkrrrrrk',
  'khhrrrkkrrrrrlk',
  'khrrrkkrrrrrrlk',
  'krrrrkkkkrrrllk',
  ' krrrrrkkrrllk ',
  '  krrrkkrrllk  ',
  '   krkkrrllk   ',
  '    kkklllk    ',
  '     kklkk     ',
  '      kk       '],
 victory:[
  '   kkkkkkkkk   ',
  '   kwgggggok   ',
  'kkkwwgggggokkkk',
  'kgkkwgggggokkgk',
  'kokkwgggggokkok',
  ' kogkwgggokgok ',
  '  kookgggkook  ',
  '   kkkogo kk   ',
  '      kgk      ',
  '     kggok     ',
  '    kkkkkkk    ',
  '   klgggggll   ',
  '   kkkkkkkkk   '],
 defeat:[
  '    kkkkkk    ',
  '  kkwpwwppkk  ',
  ' kwwwwwppppvk ',
  ' kwwwwpppppvk ',
  'kwwwpppppppvvk',
  'kwkkkppppkkkvk',
  'kpkkkppppkkkvk',
  'kppkkpkkpkkvvk',
  ' kpppvkkpvvvk ',
  '  kkppppvvkk  ',
  '   kpkppkvk   ',
  '   kpkppkvk   ',
  '    kkkkkk    ']
}
export function stateIcon(button){
  const rows=art[button.id]
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=16
  const ctx=canvas.getContext('2d')
  rows.forEach((line,j)=>[...line].forEach((color,i)=>{
    if(color===' ')return
    ctx.fillStyle=colors[color]
    ctx.fillRect(i+Math.floor((16-line.length)/2),j+Math.floor((16-rows.length)/2),1,1)
  }))
  button.prepend(canvas)
}
