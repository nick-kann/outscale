// Report permission and onboarding failures without printing credentials or
// listing any other Worker names. This check never changes an account setting.
const {CLOUDFLARE_ACCOUNT_ID:account,CLOUDFLARE_API_TOKEN:token}=process.env
for(const path of ['workers/scripts','workers/subdomain']){
 const response=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/'+path,{
  headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(15000)
 })
 const data=await response.json()
 console.log(path,response.status,data.success?'available':data.errors?.map(e=>e.code+' '+e.message))
 if(path==='workers/subdomain'&&data.success&&!data.result?.subdomain)console.warn('Register a free workers.dev subdomain in Workers & Pages.')
}
