import test from 'node:test';
import assert from 'node:assert/strict';
import {createExamSettingsSync,validExamSettingsResponse} from '../src/services/examSettingsSync.js';
const info={settings:{feePaise:100,paymentHold:false,classes:['4','5','6','7','8','9','10','11','12'],syllabus:[],importantDates:[]},acceptingRegistrations:true,paymentConfigured:true};
function harness(fetchSettings){
 let clock=0,next=0;const jobs=new Map(),warnings=[],received=[];
 const sync=createExamSettingsSync({fetchSettings,onSettings:data=>received.push(data),onUnavailable:value=>warnings.push(value),now:()=>clock,schedule:(fn,delay)=>{jobs.set(++next,{fn,delay});return next;},cancel:id=>jobs.delete(id)});
 return {sync,jobs,warnings,received,advance(ms){clock+=ms;},async retry(){const[id,job]=jobs.entries().next().value;jobs.delete(id);clock+=job.delay;await job.fn();}};
}
test('four startup failures recover automatically without a visitor pressing Retry',async()=>{
 let attempts=0;const h=harness(async()=>{if(++attempts<=4)throw new Error('Backend starting');return info;});
 await h.sync.refresh(true);for(let n=0;n<4;n++)await h.retry();assert.equal(attempts,5);assert.deepEqual(h.warnings,[false]);assert.deepEqual(h.received,[info]);assert.equal([...h.jobs.values()][0].delay,30000);h.sync.dispose();
});
test('a real outage is disclosed after the grace period and automatic recovery clears it',async()=>{
 let online=false;const h=harness(async()=>{if(!online)throw new Error('Unavailable');return info;});
 await h.sync.refresh(true);h.advance(90000);await h.retry();assert.deepEqual(h.warnings,[true]);online=true;await h.retry();assert.deepEqual(h.warnings,[true,false]);h.sync.dispose();
});
test('malformed or HTML responses never become an open registration decision',async()=>{
 for(const response of ['<html>Starting</html>',null,{}, {...info,acceptingRegistrations:'true'}, {...info,settings:{...info.settings,feePaise:undefined}}, {...info,settings:{...info.settings,classes:['1']}}])assert.equal(validExamSettingsResponse(response),false);
 let attempt=0;const h=harness(async()=>++attempt===1?'<html>Starting</html>':{...info,acceptingRegistrations:false});await h.sync.refresh(true);assert.equal(h.received.length,0);await h.retry();assert.equal(h.received[0].acceptingRegistrations,false);h.sync.dispose();
});
test('focus storms do not overlap reads and leaving the page cancels requests and timers',async()=>{
 let calls=0,release,signal;const h=harness(options=>{calls++;signal=options.signal;assert.equal(options.timeout,12000);return new Promise(resolve=>{release=resolve;});});
 const request=h.sync.refresh(true);await h.sync.refresh(true);await h.sync.refresh();assert.equal(calls,1);h.sync.dispose();assert.equal(signal.aborted,true);release(info);await request;assert.equal(h.received.length,0);assert.equal(h.jobs.size,0);
});
test('returning to a successful page is throttled and retains the 30-second settings refresh',async()=>{
 let calls=0;const h=harness(async()=>{calls++;return info;});await h.sync.refresh(true);await h.sync.refresh();assert.equal(calls,1);h.advance(5001);await h.sync.refresh();assert.equal(calls,2);assert.equal(h.jobs.size,1);h.sync.dispose();assert.equal(h.jobs.size,0);
});
