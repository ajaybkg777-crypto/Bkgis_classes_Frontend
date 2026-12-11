const backend='https://veteran-darkgoldenrod-bison-02.hostingersite.com';
export default {
  async fetch(request,env){
    const url=new URL(request.url);
    if(!/^\/(?:api|media)(?:\/|$)/.test(url.pathname))return env.ASSETS.fetch(request);
    const target=new URL(backend);
    target.pathname=url.pathname;target.search=url.search;
    const headers=new Headers(request.headers);
    for(const name of ['host','forwarded','x-forwarded-for','x-forwarded-host','x-forwarded-proto'])headers.delete(name);
    const ip=request.headers.get('cf-connecting-ip');
    if(ip)headers.set('X-Forwarded-For',ip);
    headers.set('X-Forwarded-Host',url.host);
    headers.set('X-Forwarded-Proto','https');
    try{
      const upstream=await fetch(target,{method:request.method,headers,body:['GET','HEAD'].includes(request.method)?undefined:request.body,redirect:'manual',signal:AbortSignal.timeout(60000)});
      const response=new Response(upstream.body,upstream);
      response.headers.set('Cache-Control','private, no-store');
      response.headers.set('X-Content-Type-Options','nosniff');
      response.headers.set('Referrer-Policy','no-referrer');
      return response;
    }catch{
      return Response.json({error:{code:'BACKEND_UNAVAILABLE',message:'Online services are taking longer than usual. Please try again shortly.'}},{status:503,headers:{'Cache-Control':'private, no-store','Retry-After':'5'}});
    }
  },
};
