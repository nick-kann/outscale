// Small, shared palette for the Fenrir shop, crew badges and detail art.
const palette = {
  k:'#130e20', s:'#472336', b:'#914236', o:'#e36437', a:'#ff9e46',
  g:'#ffcb59', y:'#fff1a0', w:'#fffde6', d:'#103650', t:'#097981',
  c:'#25cebd', m:'#8dfbdf', v:'#412e69', p:'#7651bb', l:'#be97ff', h:'#f3d7ff'
}

const well = [
 '.........kk.........',
 '........kcck....m...',
 '...m...kmctk...mwm..',
 '..mwm..kwcctk...m...',
 '...m...kmcttk.......',
 '........kttk........',
 '..kkkkkkkkkkkkkkkk..',
 '.kyyyyygmmgggggggak.',
 '.kaccccmwwmccccttok.',
 '..kygggggggggaaabk..',
 '..kdmtcccccttttdsk..',
 '...kmcttggtttdbsk...',
 '....kctgyagtddsk....',
 '.....kbogaobssk.....',
 '......kkggbbkk......',
 '........kybk........',
 '........kgsk........',
 '......kkgyabkk......',
 '.....kyygggaabk.....',
 '.....kkkkkkkkkk.....'
]

// Face-on lion hide with flared mane and two ivory fangs.
const mane = [
 '....kk...k',
 '.kkkookkka',
 '.kaaboggag',
 '.kggoaagay',
 '.koboaggag',
 '..kbaayyag',
 '.kobaagggg',
 'kookssogga',
 'kakgkyksog',
 'kbkaokkkga',
 '.kokbaggya',
 '.kaokgyykk',
 'kagooyygsk',
 'kkobkygksb',
 '.kbokwmssb',
 '.kokkwkagb',
 '.kk.kbkggb',
 '....kkboaa',
 '......kkbo',
 '........kk'
]
const pelt = mane.map(row=>row+[...row].reverse().join(''))

const helm = [
 '.......kkkkkk.......',
 '.....kkhhlpllkk.....',
 '....khhlpppvvppk....',
 '...khllppvvvvkppk...',
 '..khllppvkkkk.kpvk..',
 '..klppvkk.ggk..kvk..',
 '..kpvkkkgyggakk.kk..',
 '...kkhhlkyaklpvk....',
 '...kwhllkyaklppvk...',
 '..khhllpkyakpppvk...',
 '..khllppkyakpvvvk...',
 '..kyyyyygaggggaak...',
 '..kbgakkagaakkabk...',
 '..khlvkkkybkkklpk...',
 '..khlpvkkybkklpvk...',
 '..klpvk.kabk.kpvk...',
 '..kppvk.kabk.kvvk...',
 '..kpvk..kkk...kvk...',
 '..kvk..........kk...',
 '..kk................'
]

function sprite(rows){
 const paths = {}
 rows.forEach((line,y)=>{
  if(line.length!==20)throw Error('Invalid relic sprite row '+line)
  for(const match of line.matchAll(/([a-z])\1*/g)){
   const color=match[1], n=match[0].length
   paths[color]=(paths[color]||'')+'M'+match.index+' '+y+'h'+n+'v1h-'+n+'z'
  }
 })
 return '<svg class="relic-illustration" viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true">'+
  Object.entries(paths).map(([key,d])=>'<path fill="'+palette[key]+'" d="'+d+'"/>').join('')+'</svg>'
}
const art={ well:sprite(well), pelt:sprite(pelt), helm:sprite(helm) }
export const illustration=id=>art[id]
