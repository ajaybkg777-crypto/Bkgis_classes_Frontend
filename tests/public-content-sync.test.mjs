import test from 'node:test';
import assert from 'node:assert/strict';
import {createPublicContentSync} from '../src/services/publicContentSync.js';
function harness(fetchContent){
 let next=0,clock=0;const jobs=new Map(),warnings=[],contents=[];
 const sync=createPublicContentSync({fetchContent,onContent:data=>contents.push(data),onUnavailable:status=>warnings.push(status),now:()=>clock,schedule:(fn,delay)=>{jobs.set(++next,{fn,delay});return next;},cancel:id=>jobs.delete(id)});
 return {sync,jobs,warnings,contents,advance:ms=>{clock+=ms;},async retry(){const [id,job]=jobs.entries().next().value;jobs.delete(id);await job.fn();}};
}
test('temporary failures retry quietly; sustained failure is disclosed and clears on recovery',async()=>{
 let attempts=0;const h=harness(async()=>{if(++attempts<=4)throw new Error('offline');return {Homepage:{text:'Recovered'}};});
 await h.sync.refresh(true);assert.deepEqual(h.warnings,[]);assert.equal([...h.jobs.values()][0].delay,1500);
 await h.retry();assert.deepEqual(h.warnings,[]);assert.equal([...h.jobs.values()][0].delay,5000);
 await h.retry();assert.deepEqual(h.warnings,[]);h.advance(90000);await h.retry();assert.deepEqual(h.warnings,[true]);await h.retry();assert.deepEqual(h.warnings,[true,false]);assert.equal(h.contents.length,1);assert.equal([...h.jobs.values()][0].delay,60000);h.sync.dispose();assert.equal(h.jobs.size,0);
});
test('focus storms never overlap reads and disposal aborts a slow request',async()=>{
 let complete,calls=0,signal;const h=harness(options=>{calls++;signal=options.signal;assert.equal(options.timeout,45000);return new Promise(resolve=>{complete=resolve;});});
 const pending=h.sync.refresh(true);await h.sync.refresh(true);await h.sync.refresh();assert.equal(calls,1);
 h.sync.dispose();assert.equal(signal.aborted,true);complete({Homepage:{}});await pending;assert.equal(h.contents.length,0);assert.equal(h.jobs.size,0);
});
test('invalid responses do not replace saved public content and successful focus refreshes are throttled',async()=>{
 let calls=0;const h=harness(async()=>{calls++;return calls===1?{Homepage:{text:'Saved'}}:null;});
 await h.sync.refresh(true);await h.sync.refresh();assert.equal(calls,1);
 await h.sync.refresh(true);assert.equal(h.contents.length,1);assert.deepEqual(h.warnings,[false]);h.sync.dispose();
});
