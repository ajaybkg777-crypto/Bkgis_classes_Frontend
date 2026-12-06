const key='bkg-talent-draft-v1',maxAge=2*60*60*1000;
export function readRegistrationDraft(storage,now=Date.now()){
  try{storage??=globalThis.sessionStorage;const draft=JSON.parse(storage.getItem(key)||'null');if(!draft||draft.version!==1||!Number.isFinite(draft.savedAt)||now-draft.savedAt>maxAge||draft.savedAt>now||!draft.form||typeof draft.form!=='object'||!draft.session||!/^[A-Za-z0-9_-]{43}$/.test(draft.session.token||'')||!/^[a-f0-9-]{36}$/i.test(draft.session.idempotencyKey||''))return null;return draft;}catch{return null;}
}
export function saveRegistrationDraft(draft,storage,now=Date.now()){
  try{storage??=globalThis.sessionStorage;storage.setItem(key,JSON.stringify({...draft,version:1,savedAt:now}));}catch{/* The form still works when storage is unavailable. */}
}
export function clearRegistrationDraft(storage){try{storage??=globalThis.sessionStorage;storage.removeItem(key);}catch{}}
