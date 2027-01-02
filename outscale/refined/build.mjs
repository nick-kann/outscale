// From this directory, run npm exec --package=esbuild@0.25.12 -- node build.mjs
// Keep the first screen, static sprites and rules in a single response.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
const read = path => readFileSync(path, 'utf8')
const compile = (args, input) => execFileSync('esbuild', [...args, '--minify'], {input,encoding:'utf8'})

// The sound and harbor playback modules resolve their assets from /outscale/.
const script = compile(['app.js','--bundle','--format=esm','--target=es2022',
  '--define:import.meta.url=assets','--banner:js=const assets=new URL("../",import.meta.url).href;'])
const styles = read('../draft-preview/style.css')
  .replace('url(/pantheon/serif.ttf)','url(./book.woff);font-display:swap')
  .replace('url(./Jersey10-Regular.ttf)','url(./bit.woff);font-display:swap')
  .replaceAll('url(./fenrir.webp)','url(../draft-preview/fenrir.webp)')
  +read('../relics/trial.css')+read('refined.css')
const css = compile(['--loader=css','--target=safari16'],styles)
const html = read('page.html')
  .replace('/* preview styles */',()=>css)
  .replace('/* preview script */',()=>script)
writeFileSync('index.html',html)
