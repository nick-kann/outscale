"""Attach extra environment layers only in the new cut. Keep the baseline intact."""
# Place the effects in their intended depth planes. Refuse a mismatched
# source revision instead of silently painting over the UI or actors.
hooks={
 ('mythics','arrivals'):[
  ('storms.get(field)(c,x,y,t,s.home*7)', 'storms.get(field)(c,x,y,t,s.home*7)\n  extra.tempest(c,s,x,y,t)'),
  ('alpha(c,smooth(t,0,.14)*','alpha(c,smooth(t,.306,.419)*'),
  ('// Huginn','extra.tree(c,s,x,y)\n  // Huginn'),
  ('alpha(c,face,()=>cowl','extra.winterNight(c,s,x,y,t)\n  alpha(c,face,()=>cowl'),
  ('const shine=pulse(t,.29','extra.eclipse(c,s,x,y,t)\n  const shine=pulse(t,.29')],
 ('mythics','scene'):[('if(!entry&&!s.reduced)foreground','extra.veil(c,s)\n    if(!entry&&!s.reduced)foreground')],
 ('second','entrances'):[
  ('function cloudRide(c,x,y,t,day,field){','function cloudRide(c,x,y,t,day,field,s){'),
  ('return cloudRide(c,x,y,t,s.day,field)','return cloudRide(c,x,y,t,s.day,field,s)'),
  ('  for(let i=9;i>0;i--){','  extra.summit(c,s,x,y,s.reel,cumulus,drawCel,pose)\n  for(let i=9;i>0;i--){')],
 ('lotus','scene'):[('dawn(c,subject,p)','dawn(c,subject,p,state)')],
 ('lotus','effects'):[('function dawn(c,unit,t){','function dawn(c,unit,t,state){\n  extra.sanctuary(c,state,state.reel,flower)')]
}
def attach(d,k,src):
    edits=hooks.get((d,k),[])
    for pattern,replacement in edits:
        assert src.count(pattern)==1,(d,k,pattern)
        src=src.replace(pattern,replacement)
    return ("import * as extra from 'heavens'\n" if edits else '')+src
