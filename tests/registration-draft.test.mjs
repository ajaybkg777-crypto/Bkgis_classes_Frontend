import test from 'node:test';
import assert from 'node:assert/strict';
import {readRegistrationDraft,saveRegistrationDraft,clearRegistrationDraft} from '../src/services/registrationDraft.js';
test('a tab draft preserves form and request identity; expires after two hours and clears on success',()=>{
 const values=new Map(),storage={getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key)};
 const draft={form:{name:'Draft Student',className:'1'},step:1,session:{token:'a'.repeat(43),idempotencyKey:'11111111-1111-4111-8111-111111111111'}};
 saveRegistrationDraft(draft,storage,100);assert.equal(readRegistrationDraft(storage,200).form.name,'Draft Student');assert.deepEqual(readRegistrationDraft(storage,200).session,draft.session);assert.equal(readRegistrationDraft(storage,2*60*60*1000+101),null);clearRegistrationDraft(storage);assert.equal(readRegistrationDraft(storage,200),null);
});
test('corrupt drafts or blocked browser storage do not prevent registration',()=>{assert.equal(readRegistrationDraft({getItem:()=>'{bad'}),null);assert.doesNotThrow(()=>saveRegistrationDraft({},{setItem:()=>{throw Error('blocked');}}));});

test('blocked sessionStorage access never crashes the registration page',()=>{const previous=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage');try{Object.defineProperty(globalThis,'sessionStorage',{configurable:true,get(){throw Error('blocked');}});assert.equal(readRegistrationDraft(),null);assert.doesNotThrow(()=>saveRegistrationDraft({}));assert.doesNotThrow(()=>clearRegistrationDraft());}finally{if(previous)Object.defineProperty(globalThis,'sessionStorage',previous);else delete globalThis.sessionStorage;}});

test('draft persistence excludes passwords, consent, extra fields and removes expired personal details',()=>{
 const values=new Map(),storage={getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key)};
 const session={token:'a'.repeat(43),idempotencyKey:'11111111-1111-4111-8111-111111111111'};saveRegistrationDraft({form:{name:'Test',password:'must-not-store',consent:true,extra:'private'},password:'must-not-store',session:{...session,password:'must-not-store'},step:99},storage,100);
 const stored=[...values.values()][0];assert.ok(!stored.includes('must-not-store'));assert.ok(!stored.includes('consent'));assert.ok(!stored.includes('extra'));assert.equal(readRegistrationDraft(storage,200).step,3);assert.equal(readRegistrationDraft(storage,2*60*60*1000+101),null);assert.equal(values.size,0);
});
