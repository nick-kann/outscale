// Only allow the pre-launch fallback when we can confirm the service is absent.
const {CLOUDFLARE_ACCOUNT_ID:account,CLOUDFLARE_API_TOKEN:token}=process.env
const res=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/workers/scripts',{
 headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(15000)
})
const data=await res.json()
if(!data.success||!Array.isArray(data.result)||data.result.some(s=>s.id==='outscale-pantheon-rooms'))process.exitCode=1
