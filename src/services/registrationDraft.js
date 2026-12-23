const key='bkg-talent-draft-v1',maxAge=2*60*60*1000;
const allowed=['name','dateOfBirth','gender','schoolName','schoolId','className','subject','board','mobile','email','state','district','city','address','pinCode','fatherName','fatherOccupation','fatherMobile','fatherEmail','motherName','motherOccupation','motherMobile','motherEmail'];
function clean(draft){
 if(!draft||!draft.form||typeof draft.form!=='object'||!draft.session||!/^[A-Za-z0-9_-]{43}$/.test(draft.session.token||'')||!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(draft.session.idempotencyKey||''))return null;
 return {form:Object.fromEntries(allowed.filter(field=>typeof draft.form[field]==='string').map(field=>[field,draft.form[field].slice(0,1000)])),step:Math.max(0,Math.min(3,Math.floor(Number(draft.step)||0))),session:{token:draft.session.token,idempotencyKey:draft.session.idempotencyKey}};
}
export function readRegistrationDraft(storage,now=Date.now()){
 try{storage??=globalThis.sessionStorage;const saved=JSON.parse(storage.getItem(key)||'null'),draft=clean(saved);if(!draft||saved.version!==1||!Number.isFinite(saved.savedAt)||now-saved.savedAt>maxAge||saved.savedAt>now){storage.removeItem(key);return null;}return draft;}catch{return null;}
}
export function saveRegistrationDraft(draft,storage,now=Date.now()){
 try{storage??=globalThis.sessionStorage;const safe=clean(draft);if(safe)storage.setItem(key,JSON.stringify({...safe,version:1,savedAt:now}));}catch{/* The form still works when storage is unavailable. */}
}
export function clearRegistrationDraft(storage){try{storage??=globalThis.sessionStorage;storage.removeItem(key);}catch{}}
