import { api } from './api';
export const talentPath='/public/talent';
export const talentError=error=>error.code==='BACKEND_WAKING'?error.message:error.response?.data?.error?.message||'Unable to connect. Your saved registration is safe; please try again.';
export function registrationHeaders(token){return {'X-Registration-Token':token};}
export function newRegistrationSession(){const bytes=crypto.getRandomValues(new Uint8Array(32));return {token:btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=',''),idempotencyKey:crypto.randomUUID()};}
export function rememberRegistration(id,token){try{sessionStorage.setItem('bkg-talent:'+id,token);sessionStorage.setItem('bkg-talent-latest',id);}catch{/* The private resume link still works without browser storage. */}}
export function savedToken(id){try{return sessionStorage.getItem('bkg-talent:'+id)||'';}catch{return '';}}
export async function recoverSavedRegistration(profile){
  let id;try{id=sessionStorage.getItem('bkg-talent-latest');}catch{return null;}
  if(!validRegistrationId(id))return null;
  const token=savedToken(id);if(!token)return null;
  const {data}=await api.get(talentPath+'/registrations/'+id,{headers:registrationHeaders(token)});
  const registration=data?.data?.registration,saved=registration?.profile;
  const name=value=>typeof value==='string'?value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim():'';
  if(!saved||!validRegistrationId(registration.registrationId)||!name(profile.name)||name(saved.name)!==name(profile.name)||saved.dateOfBirth!==profile.dateOfBirth||!profile.fatherMobile||(saved.parentMobile||saved.fatherMobile)!==profile.fatherMobile)return null;
  return {registration,token};
}
let checkoutPromise;
function loadCheckout(){if(window.Razorpay)return Promise.resolve();if(checkoutPromise)return checkoutPromise;checkoutPromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://checkout.razorpay.com/v1/checkout.js';script.async=true;script.onload=()=>{if(window.Razorpay)resolve();else{checkoutPromise=null;script.remove();reject(new Error('Secure checkout is unavailable'));}};script.onerror=()=>{checkoutPromise=null;script.remove();reject(new Error('Secure checkout could not load. Check your connection and retry.'));};document.head.appendChild(script);});return checkoutPromise;}
export async function openTalentCheckout(registration,token,{onVerified,onMessage,onBusy,checkoutPath,upiQr=false}){
  onBusy?.(true);const headers=registrationHeaders(token),path=checkoutPath||talentPath+'/registrations/'+registration.registrationId;
  try{
    const {data}=await api.post(path+'/order',{}, {headers});await loadCheckout();
    // Reuse details already collected by the registration form at checkout.
    const contact=registration.profile.mobile;
    const email=registration.profile.email;
    // Keep checkout in the current browser and let Razorpay handle supported UPI flows.
    // Display configuration cannot enable a payment method disabled on the merchant account.
    const display=upiQr
      ?{blocks:{upi_qr:{name:'Pay using UPI QR',instruments:[{method:'upi',flows:['qr']}]}},sequence:['block.upi_qr'],preferences:{show_default_blocks:true}}
      :{sequence:['upi'],preferences:{show_default_blocks:true}};
    const options={key:data.data.keyId,order_id:data.data.order.id,amount:data.data.order.amount,currency:'INR',name:data.data.schoolName,description:'BKG Talent Search Examination registration',prefill:{name:registration.profile.name,email,contact:/^[6-9]\d{9}$/.test(contact)?'+91'+contact:contact},hidden:{contact:!!contact,email:!!email},theme:{color:'#173B63'},modal:{ondismiss(){onBusy?.(false);onMessage?.('Checkout closed. Your form details are saved. Continue payment here when you are ready.');}},handler:async response=>{
      onBusy?.(true);try{const result=await api.post(path+'/verify',response,{headers});onVerified?.(result.data.data.registration);}catch(error){onMessage?.(talentError(error)+' Use Check payment status before paying again.');}finally{onBusy?.(false);}
    }};
    options.config={display};
    const checkout=new window.Razorpay(options);checkout.on('payment.failed',async()=>{onMessage?.('The payment attempt was unsuccessful. We are checking the payment status; do not create a new registration.');try{const result=await api.post(path+'/reconcile',{}, {headers});onVerified?.(result.data.data.registration);}catch{/* The status page offers reconciliation without treating a browser event as proof. */}finally{onBusy?.(false);}});checkout.open();
  }catch(error){onBusy?.(false);onMessage?.(error.response?talentError(error):error.message);}
}
export async function downloadTalentFile(path,filename,token){const {data}=await api.get(path,{responseType:'blob',headers:registrationHeaders(token)}),url=URL.createObjectURL(data),a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}

export function talentFeeLabel(paise){return Number.isSafeInteger(paise)&&paise>=100?'\u20b9'+(paise/100).toLocaleString('en-IN',{minimumFractionDigits:paise%100?2:0,maximumFractionDigits:2}):'\u2014';}

export const validRegistrationId=value=>typeof value==='string'&&/^(?:BKG-(?:[A-HJ-NP-Z2-9]{8}|(?!0+$)\d{6,12})|BKG-TSE-[A-F0-9]{14})$/.test(value);
