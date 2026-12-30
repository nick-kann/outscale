"""Build an HTML review copy with no servers, CDN or build dependencies."""
from base64 import b64encode
from pathlib import Path
import json
import sys

root=Path(__file__).parent
def url(mime,data):
    return 'data:'+mime+';base64,'+b64encode(data).decode('ascii')

assets={'assets/'+p.name:url('image/'+p.suffix[1:],p.read_bytes()) for p in (root/'assets').iterdir()}
html=(root/'index.html').read_text().replace('<link rel="stylesheet" href="style.css">','<style>'+(root/'style.css').read_text()+'</style>')
for path,data in assets.items():
    html=html.replace(path,data)
modules={}
for name in ['pixels','player','landscape','clips','records','events','field','storm','sky','arrivals','signatures','scene','preview']:
    source=(root/(name+'.js')).read_text()
    for module in modules:
        source=source.replace("'./"+module+".js'","'"+module+"'")
    source=source.replace("'assets/'+id+'.png'",json.dumps({key:data for key,data in assets.items() if key.endswith('.png')})+"['assets/'+id+'.png']")
    if name=="preview":
        source=source.replace("'url(assets/scene-'+id+'.webp)'","'url('+("+json.dumps({k.split('scene-')[1].split('.')[0]:v for k,v in assets.items() if k.endswith('.webp')})+")[id]+')'")
    if name in ('signatures','preview'):
        for path,data in assets.items():source=source.replace(path,data)
    modules[name]=url('text/javascript',source.encode())
tags='<script type="importmap">'+json.dumps(dict(imports=modules))+'</script><script type="module">import "preview"</script>'
html=html.replace('<script type="module" src="preview.js"></script>',tags)
Path(sys.argv[1]).write_text(html)
