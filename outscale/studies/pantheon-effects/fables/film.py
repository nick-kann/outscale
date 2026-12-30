"""Render the optional silent review reel with the same clocks and art as the preview."""
from playwright.sync_api import sync_playwright
import sys
p=sync_playwright().start()
browser=p.chromium.launch(executable_path='/usr/bin/chromium')
a=browser.new_page()
a.goto(sys.argv[1])
a.wait_for_selector('#targets button')
import base64
from PIL import Image
from io import BytesIO
a.evaluate("""async()=>{const {createScene}=await import('./scene.js');const canvas=document.createElement('canvas');canvas.width=420;canvas.height=468;const render=await createScene(canvas);window.frame=s=>{render(s);return canvas.toDataURL().split(',')[1]} }""")
def get(id,phase,time,trial='',day=False,home=3):
 return Image.open(BytesIO(base64.b64decode(a.evaluate("s=>frame(s)",dict(id=id,phase=phase,time=time,trial=trial,day=day,home=home)))))
import subprocess
from PIL import ImageDraw,ImageFont
gold='#ffd389'
fps=24
f1=ImageFont.truetype('DejaVuSerif.ttf',36)
f2=ImageFont.truetype('DejaVuSans-Bold.ttf',21)
f3=ImageFont.truetype('DejaVuSans.ttf',24)
heroes=a.evaluate('''async()=>Object.entries((await import('./events.js')).actors)''')
order=[]
for j,(key,hero) in enumerate(heroes):
 order.append((key,hero['name'],j%2,hero['trials'][int(key in ['achilles','mowgli'])][0],
    [('summon',hero['summon'],hero['tier']+' summon'),('cast',hero['cast'],hero['title'])]))
with subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','840x1056','-r',str(fps),'-i','-','-c:v','libx264','-threads','3','-preset','veryfast','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',sys.argv[2]],stdin=subprocess.PIPE) as movie:
 for idx,(id,name,day,trial,clips) in enumerate(order):
  print('Rendering',name,flush=True)
  for phase,length,title in clips:
   o=Image.new('RGB',(840,1056),'#131420')
   d=ImageDraw.Draw(o)
   d.rectangle((0,936,839,939),fill=gold)
   d.text((28,957),'P A N T H E O N     /     '+str(idx+1).zfill(2),font=f2,fill=gold)
   display='Wicked Witch' if id=='witch' else name
   d.text((27,990),display,font=f1,fill='#fff8e9')
   d.text((812,960),['Ashen Strand','Laurel Falls'][day],font=f3,anchor='rt',fill='#bbb7c1')
   d.text((812,1006),title.upper(),font=f2,anchor='rt',fill=gold)
   for i in range(round(length*fps/1000)+1):
    t=min(length,round(length*i/round(length*fps/1000)))
    o.paste(get(id,phase,t,trial,bool(day)).resize((840,936),Image.Resampling.NEAREST))
    movie.stdin.write(o.tobytes())
   movie.stdin.write(o.tobytes()*(21 if phase=='cast' else 12))
 movie.stdin.close()
 assert movie.wait()==0

browser.close()
p.stop()
