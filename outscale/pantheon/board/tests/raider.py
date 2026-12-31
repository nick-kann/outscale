"""Check Raider, Marshal, Palm and advancing shooter decisions on both layouts."""
from preview import base, launch
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=launch(pw)
    states=[]
    for width,height in [(390,844),(1280,900)]:
        page=browser.new_page(viewport=dict(width=width,height=height),has_touch=width<500,is_mobile=width<500,reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(base+'practice.html?'+('valley' if width<500 else ''))
        page.wait_for_selector('#profiles button')
        states.append(page.evaluate("""async()=>{
          const chosen=[]
          for(const level of ['easy','normal','hard','expert']){
            for(const scenario of ['preset','balanced','melee','palm','fire']){
              if(mode!=='lobby')returnLobby()
              const fixture=scenario==='palm'||scenario==='fire'
              profile=fixture?'defense':scenario==='balanced'?'balanced':'rush'
              customRival=scenario==='melee'?'werewolf tin tortoise invisible hannibal beowulf bigfoot hercules buddha musashi'.split(' '):null
              seed=6688;levelSelect(level)
              if(labMethod!==levelTable[level])throw Error('difficulty')
              const teams=[scenario==='palm'?['buddha',...starter.slice(1)]:starter,rivalDeck()]
              let match=createMatch(teams,seed)
              if(fixture){
                match.round=14
                const add=(type,x,y,side,hp)=>{
                  const u=spawn(type,at(x,y),!!side,hp)
                  match.board[u.id]=u;match.teams[side].played.push(type)
                  return u
                }
                for(const team of match.teams){team.pile=[];team.hand=[]}
                if(scenario==='palm'){
                  add('buddha',0,6,0).ready=false
                  match.marks=[{id:'buddha',kind:'palm',foe:false}]
                  // Divine Phalanx needs two allies in range to protect the runner.
                  add('robin',1,1,1,2);add('athena',2,1,1);add('tin',2,0,1)
                }else{
                  add('robin',2,2,0);add('blackbeard',2,4,0)
                  add('robin',4,3,1);add('athena',5,3,1)
                }
              }else for(let r=1;r<=5;r++){
                const plans=teams.map((d,seat)=>chooseLevel('tactics',publicView(match,seat),seat?'rush':'defense',100*r+seat,d,null,672))
                match=resolveRound(match,plans).next
              }
              enterRound(match)
              const start=performance.now()
              while(!botPlan&&performance.now()-start<15000)await new Promise(resolve=>setTimeout(resolve,10))
              const stats={}
              const direct=chooseLevel(labMethod,publicView(state,1),profile,seed+state.round*371,rivalDeck(),stats,labBudget)
              if(preview.dataset.modeOfSearch!=='worker'||moveKey(direct)!==moveKey(botPlan))throw Error(level+' worker mismatch')
              if(level==='expert'&&(labBudget!==672||stats.depth&&stats.depth[0]!==672))throw Error('budget')
              validate(state,1,botPlan)
              if(scenario==='palm'&&level!=='easy'&&resolveRound(state,[{},botPlan]).next.winner!==1)
                throw Error(level+' missed a protected crossing')
              chosen.push(moveKey(botPlan))
            }
          }
          return chosen
        }"""))
        assert not errors,errors
        print(width,len(states[-1]),'worker matches',flush=True)
        page.close()
    assert states[0]==states[1]
    print('identical moves across both viewports and arenas')
    browser.close()
