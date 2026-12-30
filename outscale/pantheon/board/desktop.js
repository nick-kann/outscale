// Reuse the same marks and palettes as the orders on the field.
function decorateControls(){
 const star=[
  '.....#.......',
  '....#w#...#..',
  '....#g#..#g#.',
  '...#ygy#..#..',
  '..#ygwyc#....',
  '##ygwwwyc##..',
  '#wggwwwggy#..',
  '.##cywgy##...',
  '...#cgy#.....',
  '....#g#...#..',
  '....#y#..#g#.',
  '....#c#...#..',
  '.....#.......']
 for(const [key,art,palette,turn] of [
  ['hit',bladeMark,amber,0],['walk',lead,sky,1],['hold',waitMark,jade,0],['skill',star,gold,0]
 ]){
  const icon=makeCanvas(14,14)
  icon.className='commandIcon'
  icon.setAttribute('aria-hidden','true')
  glyph(icon.getContext('2d'),art,7,7,turn,palette)
  $('commands').querySelector('.'+key).prepend(icon)
 }
 const book=makeCanvas(17,15)
 elementGlyph(book,[
  '..####.....####..',
  '.#wwgg##.##ggww#.',
  '##ggggwy#ywgggg##',
  '#ywgccgg#ggyyggc#',
  '#yggggygygggggwc#',
  '#ygyccggbggcyywc#',
  '#yggggygbgygggwc#',
  '#ygyccggbggccgwc#',
  '#yggggygbgygggwc#',
  '#yccggggbggggccc#',
  '#ybbccggbggccbbc#',
  '#yyybbccbccbbccc#',
  '.###yybbbbbcc###.',
  '....##cyyyc##....',
  '......#####......'])
 $('watch').style.setProperty('--book','url('+book.toDataURL()+')')
 elementGlyph(document.querySelector('#gameMark canvas'),helmet)
}
