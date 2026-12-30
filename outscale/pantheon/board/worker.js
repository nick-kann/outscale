onmessage=e=>{
 const {id,args}=e.data
 const start=performance.now()
 const plan=chooseLevel(...args)
 postMessage({id,plan,time:performance.now()-start,mode:'worker'})
}
