"""Exercise mixed-roster playback on actual planning/film DOM and canvases."""
from preview import base, launch
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=launch(pw)
    page=browser.new_page(viewport=dict(width=390,height=844), reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(base+'practice.html')
    page.wait_for_selector('#profiles button')
    print(page.evaluate("""()=>{
      const ids=Object.keys(fighters),seen=new Set()
      let beats=0,options=0
      for(let i=0;i<90;i++){
       const d=Array.from({length:20},(_,j)=>ids[(i+19*j)%90])
       const s=createMatch([d.slice(0,10),d.slice(10)],356+i)
       s.round=8
       for(const seat of [0,1]){
        const first=10*seat
        const t=s.teams[seat]
        t.hand=d.slice(first+4,first+9);t.pile=[];t.energy=9
        t.played=d.slice(first,first+4).concat(d[first+9]);t.dead=[d[first+9]]
        for(const [j,id] of d.slice(first,first+4).entries()){
         const k=[16,23,30,17,18,24,31,25][4*seat+j]
         const u=spawn(id,k,!!seat,cards[id][2]-1)
         u.lost=true;s.board[u.id]=u
        }
       }
       const plans=[0,1].map(seat=>{
        const view=publicView(s,seat)
        const plans=tacticalPlans(tacticalBoard(view,seat),view.hand,styles.build,randomStream(1200+i),6)
        return plans.sort((a,b)=>units(b.orders).filter(o=>o.skill).length-units(a.orders).filter(o=>o.skill).length)[0]
       })
       state=s;start=s.board;roster=mine(start,0).map(u=>u.id);hand=s.teams[0].hand
       orders={};summons=[];mode='plan';active=d[0];action='skill';pending=null
       const pick=choices(active,action)[0]
       if(pick){pending=pick;render();options++}
       orders=plans[0].orders;summons=plans[0].drops;botPlan=plans[1];pending=null
       mode='ready';reveal();pauseFilm()
       for(const id of scene.fired)seen.add(baseId(id))
       for(beat=0;beat<film.length;beat++){paintBeat();beats++}
       endRound()
       if(nextState.winner===null){
        state=nextState;start=state.board;roster=mine(start,0).map(u=>u.id)
        hand=state.teams[0].hand;summons=[];orders={}
        mode='deal';makeHand();render()
       }
      }
      return {beats,options,signatures:seen.size}
    }"""),flush=True)
    assert not errors,errors
    browser.close()
