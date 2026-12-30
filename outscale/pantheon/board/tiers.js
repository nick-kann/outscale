// The entry level commits one legal, locally scored plan. It never simulates
// a rival response, reads a hidden hand, or receives a stat adjustment.
function chooseLevel(method,view,profile,seed,deck,stats,budget){
 if(method!=='easy')return runBot(method,view,profile,seed,deck,stats,budget)
 const rand=randomStream(seed)
 const picks=tacticalPlans(tacticalBoard(view,view.seat),view.hand,styles[profile],rand,3,false,true)
 const chosen=picks[Math.floor(rand()*picks.length)]
 return {orders:chosen.orders,drops:chosen.drops}
}
