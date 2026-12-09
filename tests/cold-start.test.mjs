import test from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';
import {installColdStartRecovery} from '../src/services/coldStartRecovery.js';
function harness(status=503){
 let calls=0;const client=axios.create({adapter:async config=>{
  calls++;if(status&&calls===1||status===504){const error=new Error('Temporarily unavailable');error.config=config;error.response={status};throw error;}
  return {config,status:200,data:{ok:true},headers:{}};
 }});installColdStartRecovery(client,{pause:async()=>{}});return {client,calls:()=>calls};
}
test('a temporary cold-start failure retries a safe read once',async()=>{const h=harness();assert.equal((await h.client.get('/public/talent/settings')).data.ok,true);assert.equal(h.calls(),2);});
test('persistent failures stop after one retry',async()=>{const h=harness(504);await assert.rejects(h.client.get('/public/site'));assert.equal(h.calls(),2);});
test('registration, payment and admin writes are never repeated',async()=>{for(const method of ['post','patch','put','delete']){const h=harness();await assert.rejects(h.client.request({url:'/write',method}));assert.equal(h.calls(),1);}});
test('authorization and application failures are not retried',async()=>{for(const status of [400,401,403,404,429,500]){const h=harness(status);await assert.rejects(h.client.get('/private'));assert.equal(h.calls(),1);}});
test('a cold-start read waits for shared readiness instead of repeating before startup finishes',async()=>{
 let calls=0,release,waits=0;const client=axios.create({adapter:async config=>{calls++;if(calls===1)throw Object.assign(new Error('Starting'),{config,response:{status:503}});return {status:200,config,data:{ok:true},headers:{}};}});
 installColdStartRecovery(client,{connection:{wait:()=>{waits++;return new Promise(resolve=>{release=resolve;});}}});
 const read=client.get('/public/talent/settings');await new Promise(resolve=>setImmediate(resolve));assert.equal(calls,1);assert.equal(waits,1);release();assert.equal((await read).data.ok,true);assert.equal(calls,2);
});
test('registration and payment writes never wait for or use automatic read recovery',async()=>{
 let waits=0,calls=0;const client=axios.create({adapter:async config=>{calls++;throw Object.assign(new Error('Starting'),{config,response:{status:503}});}});installColdStartRecovery(client,{connection:{wait:async()=>{waits++;}}});
 await assert.rejects(client.post('/registration'));await assert.rejects(client.post('/payment'));assert.equal(calls,2);assert.equal(waits,0);
});
