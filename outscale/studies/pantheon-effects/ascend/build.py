"""Build self-contained Legendary and Mythic reviews, including an unchanged Mythic baseline."""
from pathlib import Path
from base64 import b64encode
from hashlib import sha256
import re,json,sys
from extend import attach
here=Path(__file__).resolve().parent
study=here.parent
game=study.parent.parent/'pantheon'
if not (game/'motion').exists():game=study/'reference'
def url(mime,data):return 'data:'+mime+';base64,'+b64encode(data).decode('ascii')
def build(myth,extended=False):
    art,modules,portraits={},{},{}
    def asset(path):
        data=path.read_bytes()
        key=sha256(data).hexdigest()[:16]
        art[key]=url('image/'+path.suffix[1:],data)
        return key
    def add(folder,name,code,refs):
        code=re.sub(r"from '\./([\w-]+)\.js'",rf"from '{folder}/\1'",code)
        code=code.replace("'assets/'+id+'.png'",'globalThis.art[('+json.dumps(refs)+')[id]]')
        if "'assets/scene-zeus.webp'" in code:code=code.replace("'assets/scene-zeus.webp'","globalThis.art['"+portraits['zeus']+"']")
        modules[folder+'/'+name]=url('text/javascript',code.encode())
    ids=('zeus odin ra reaper wukong buddha' if myth else 'loki ares hermes athena apollo poseidon hades anubis michael hercules merlin santa heimdall').split()
    for key in ids:
        matches=[d/'assets'/('scene-'+key+'.webp') for d in [study,*[study/n for n in ['legends','mythics','second','twelve','crossroads','journeys']]]]
        portraits[key]=asset(next(f for f in matches if f.exists()))
    if myth:
        if extended:
            modules['heavens']=url('text/javascript',(here/'heavens.js').read_bytes())
        for folder in ['mythics','second','lotus']:
            base=study if folder=='lotus' else study/folder
            refs={f.stem:asset(f) for f in (base/'assets').glob('*.png')}
            for f in base.glob('*.js'):
                if f.stem!='preview':add(folder,f.stem,attach(folder,f.stem,f.read_text()) if extended else f.read_text(),refs)
    else:
        assets=game/'motion/preview/art'
        atlas=json.loads((assets/'motion.json').read_text())
        names=list(dict.fromkeys(ids+'leonidas robin tin nightingale mulan blackbeard werewolf'.split()))
        refs={key:asset(assets/(key+'.png')) for key in names}
        refs['shore']=asset(study/'journeys/assets/shore.png')
        clips={k:atlas[k] for k in ['width','height','anchor','columns']}
        clips['fighters']={key:atlas['fighters'][key] for key in names}
        data=json.loads((game/'playtests/effect-fixtures.json').read_text())
        assert data['version']=='pantheon-board-90-v3'
        records={row['name']:row['viewers'] for row in data['examples'] if row['name'].split(' · ')[0] in
          ['Earthshaker','Divine Phalanx','Wings of Olympus','Bifröst','God of War','Army of the Underworld']}
        assert len(records)==12
        for label,value in [('atlas',clips),('records',records)]:
            code='export const '+label+'='+json.dumps(value,separators=(',',':'),ensure_ascii=False)+'\n'
            name='clips' if label=='atlas' else label
            (here/(name+'.js')).write_text(code)
        for f in here.glob('*.js'):
            if f.stem not in ['review','heavens']:add('ascend',f.stem,f.read_text(),refs)
    hero='Extended Mythic summons' if extended else 'Mythic summons' if myth else 'Legendary effects'
    html=(here/'template.html').read_text().replace('TITLE',hero).replace('/* CSS */',(here/'style.css').read_text())
    html=html.replace('/* JS */',(here/'review.js').read_text()).replace('/* MAP */',json.dumps(dict(imports=modules)))
    html=html.replace('/* ART */',json.dumps(dict(art=art,cards=portraits,myth=myth,extended=extended)))
    path=(here/'mythic-v2' if extended else here/'mythic' if myth else here)/'index.html'
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(html)
    print(path,path.stat().st_size)
if __name__=='__main__':
    if 'legend' not in sys.argv:
        build(True)
        build(True,True)
    if 'myth' not in sys.argv:build(False)
