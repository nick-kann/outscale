// First upload only. Report the Cloudflare error code and HTTP status for
// account setup issues. All subsequent migrations go through Wrangler.
import {readFileSync} from 'node:fs'
const {CLOUDFLARE_ACCOUNT_ID:account,CLOUDFLARE_API_TOKEN:token}=process.env
const api='https://api.cloudflare.com/client/v4/accounts/'+account+'/workers/'
const auth={Authorization:'Bearer '+token}
const config=JSON.parse(readFileSync('rooms/wrangler.jsonc','utf8'))
async function call(path,opts={}){
 const res=await fetch(api+path,{headers:auth,...opts})
 const data=await res.json()
 if(!res.ok||!data.success){
  console.error('Cloudflare',res.status,data.errors?.map(e=>({code:e.code,message:e.message})))
  throw Error('Worker setup failed at '+path)
 }
 return data.result
}
const scripts=await call('scripts')
if(!scripts.some(script=>script.id===config.name)){
 const form=new FormData()
 form.set('metadata',JSON.stringify({
  main_module:'worker.js',compatibility_date:config.compatibility_date,
  migrations:{new_tag:'v1',steps:[{new_sqlite_classes:['DuelRoom']}]},
  bindings:[{type:'durable_object_namespace',name:'ROOMS',class_name:'DuelRoom'}]
 }))
 form.set('worker.js',new Blob([readFileSync(process.argv[2])],{type:'application/javascript+module'}),'worker.js')
 await call('scripts/'+config.name,{method:'PUT',body:form})
 console.log('Room Worker initialized')
}
