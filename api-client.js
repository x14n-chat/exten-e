/* Transport only. No business logic, no shared secret. Wire via service worker after staging. */
(function(root){
  const paths={me:['GET','/me'],analyze:['POST','/analyze'],model:['POST','/model'],searches:['POST','/searches'],history:['GET','/history'],projects:['GET','/projects'],createProject:['POST','/projects'],profile:['GET','/profile'],saveProfile:['PUT','/profile'],logout:['POST','/auth/logout']};
  async function request(base,token,action,body){
    const route=paths[action];if(!route)return {ok:false,error:{code:'INVALID_ACTION',message:'Operação inválida'}};
    let url;try{url=new URL(base);if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)throw Error();}catch{return {ok:false,error:{code:'CONFIG',message:'Configure a API HTTPS'}};}
    if(typeof token!=='string'||!token)return {ok:false,error:{code:'UNAUTHENTICATED',message:'Entre na sua conta'}};
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
    try{
      const r=await fetch(url.href.replace(/\/$/,'')+route[1],{method:route[0],headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:route[0]==='GET'?undefined:JSON.stringify(body||{}),signal:controller.signal,credentials:'omit',redirect:'error',cache:'no-store'});
      if(!r.ok)return {ok:false,error:{code:'HTTP_'+r.status,message:'API retornou '+r.status}};
      const j=await r.json();return j&&typeof j.ok==='boolean'?j:{ok:false,error:{code:'INVALID_RESPONSE',message:'Resposta inválida'}};
    }catch{return {ok:false,error:{code:'OFFLINE',message:'API indisponível'}};}finally{clearTimeout(timer);}
  }
  const api={request};if(typeof module!=='undefined')module.exports=api;else root.MineraTransport=api;
})(globalThis);
