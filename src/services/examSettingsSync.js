export function validExamSettingsResponse(info){
  const settings=info?.settings;
  return !!settings&&typeof info.acceptingRegistrations==='boolean'&&typeof info.paymentConfigured==='boolean'
    &&Number.isSafeInteger(settings.feePaise)&&settings.feePaise>=100&&settings.feePaise<=10000000
    &&typeof settings.paymentHold==='boolean'&&Array.isArray(settings.classes)&&settings.classes.length>0
    &&new Set(settings.classes).size===settings.classes.length&&settings.classes.every(value=>['4','5','6','7','8','9','10','11','12'].includes(value))
    &&Array.isArray(settings.syllabus)&&Array.isArray(settings.importantDates);
}

// Public GETs only. Never cache an open/closed decision or replay a form/payment submission.
export function createExamSettingsSync({fetchSettings,onSettings,onUnavailable,schedule=setTimeout,cancel=clearTimeout,now=Date.now,grace=90000}){
  let stopped=false,inFlight=false,timer,controller,failures=0,outageSince=null,lastAttempt=-Infinity;
  const delays=[1500,3000,5000,10000,15000];
  function queue(delay){cancel(timer);timer=schedule(()=>refresh(true),delay);}
  async function refresh(force=false){
    if(stopped||inFlight||(!force&&now()-lastAttempt<5000))return;
    cancel(timer);inFlight=true;lastAttempt=now();controller=new AbortController();
    if(outageSince===null)outageSince=now();
    try{
      const info=await fetchSettings({signal:controller.signal,timeout:12000});
      if(!validExamSettingsResponse(info))throw new Error('Invalid examination response');
      if(!stopped){failures=0;outageSince=null;onSettings(info);onUnavailable(false);}
    }catch{
      if(!stopped){failures++;if(now()-outageSince>=grace)onUnavailable(true);}
    }finally{
      inFlight=false;
      if(!stopped)queue(failures?delays[Math.min(failures-1,delays.length-1)]:30000);
    }
  }
  function dispose(){stopped=true;cancel(timer);controller?.abort();}
  return {refresh,dispose};
}
