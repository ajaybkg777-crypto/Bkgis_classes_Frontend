// Retry public reads only. Registration/payment submissions never use this helper.
export function createPublicContentSync({fetchContent,onContent,onUnavailable,schedule=setTimeout,cancel=clearTimeout,now=Date.now,grace=90000}) {
  let stopped=false,inFlight=false,timer,controller,failures=0,outageSince=null,lastAttempt=-Infinity;
  const retryDelays=[1500,5000,15000,30000,60000];
  function queue(delay){cancel(timer);timer=schedule(()=>refresh(true),delay);}
  async function refresh(force=false){
    if(stopped||inFlight||(!force&&now()-lastAttempt<15000))return;
    cancel(timer);inFlight=true;lastAttempt=now();controller=new AbortController();
    if(outageSince===null)outageSince=now();
    try{
      const sections=await fetchContent({signal:controller.signal,timeout:45000});
      if(!sections||typeof sections!=='object'||Array.isArray(sections))throw new Error('Invalid website content');
      if(!stopped){failures=0;outageSince=null;onContent(sections);onUnavailable(false);}
    }catch(error){
      if(!stopped){failures+=1;if(now()-outageSince>=grace)onUnavailable(true);}
    }finally{
      inFlight=false;
      if(!stopped)queue(failures?retryDelays[Math.min(failures-1,retryDelays.length-1)]:60000);
    }
  }
  function dispose(){stopped=true;cancel(timer);controller?.abort();}
  return {refresh,dispose};
}
