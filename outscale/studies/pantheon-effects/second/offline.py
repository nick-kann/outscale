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
for name in ['pixels','player','landscape','clips','events','field','entrances','monkey','scene','preview']:
    source=(root/(name+'.js')).read_text()
    for module in modules:
        source=source.replace("'./"+module+".js'","'"+module+"'")
    source=source.replace("'assets/'+id+'.png'",json.dumps({key:data for key,data in assets.items() if key.endswith('.png')})+"['assets/'+id+'.png']")
    if name=="preview":
        for path,data in assets.items():source=source.replace(path,data)
    modules[name]=url('text/javascript',source.encode())
tags='<script type="importmap">'+json.dumps(dict(imports=modules))+'</script><script type="module">import "preview"</script>'
html=html.replace('<script type="module" src="preview.js"></script>',tags)
if '--monkey-army' in sys.argv:
    html=html.replace('<body>', '<body data-review="monkey-army">')
Path(sys.argv[1]).write_text(html)
