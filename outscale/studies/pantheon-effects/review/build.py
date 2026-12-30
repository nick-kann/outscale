"""Package the six existing effects studies without editing their modules or art."""
from pathlib import Path
from base64 import b64encode
import json, re, sys
from hashlib import sha256

root = Path(__file__).resolve().parent
output = Path(sys.argv[1]) if len(sys.argv)>1 else root/'index.html'
studies = ['second','legends','twelve','crossroads','journeys','mythics']
pictures, imports = {}, {}
def url(mime, data):
    return 'data:'+mime+';base64,'+b64encode(data).decode('ascii')
def picture(path):
    data=path.read_bytes()
    key=sha256(data).hexdigest()
    if key not in pictures:
        pictures[key]=url('image/'+path.suffix[1:],data)
    return key
for study in studies:
    src=root.parent/study
    refs={f.stem:picture(f) for f in (src/'assets').glob('*.png')}
    for f in sorted(src.glob('*.js')):
        if f.stem=='preview':
            continue
        # Each scene keeps its own atlas and event data. Only the asset URLs
        # and import specifiers change to allow reviewing it from a file URL.
        code=re.sub(r"from '\./([\w-]+)\.js'",rf"from '{study}/\1'",f.read_text())
        code=code.replace("'assets/'+id+'.png'", 'globalThis.art[('+json.dumps(refs)+')[id]]')
        if "'assets/scene-zeus.webp'" in code:
            code=code.replace("'assets/scene-zeus.webp'","globalThis.art['"+picture(src/'assets/scene-zeus.webp')+"']")
        imports[study+'/'+f.stem]=url('text/javascript',code.encode())
html=(root/'template.html').read_text()
html=html.replace('/* CSS */',(root/'style.css').read_text()).replace('/* JS */',(root/'review.js').read_text())
html=html.replace('/* MAP */',json.dumps(dict(imports=imports))).replace('/* ART */',json.dumps(pictures))
output.write_text(html)
