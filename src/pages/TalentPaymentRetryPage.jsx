import { useEffect,useRef,useState } from 'react';
import { Link,useLocation,useNavigate } from 'react-router-dom';
import { CheckCircle2,ShieldCheck } from 'lucide-react';
import ExamHelp from '../components/ExamHelp';
import UpiQrFallback from '../components/UpiQrFallback';
import { api } from '../services/api';
import { clearRegistrationDraft } from '../services/registrationDraft';
import { talentPath,talentError,talentFeeLabel,registrationHeaders,openTalentCheckout } from '../services/talent';

export default function TalentPaymentRetryPage(){
  const location=useLocation(),navigate=useNavigate(),token=new URLSearchParams(location.hash.slice(1)).get('token')||'',path=talentPath+'/payment-retry';
  const [info,setInfo]=useState(null),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
  const started=useRef(false),lock=useRef(false),sequence=useRef(0);
  const valid=token.length<=2000&&/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token),reg=info?.registration;
  const confirmed=reg?.registrationStatus==='REGISTRATION_CONFIRMED'&&reg?.paymentStatus==='PAYMENT_SUCCESS';
  async function load(){
    const request=++sequence.current;
    if(!valid){setError('Open your saved payment link or return to the form and continue to secure payment.');return;}
    try{const {data}=await api.get(path,{headers:registrationHeaders(token)});if(request===sequence.current){setInfo(data.data);setError('');}}catch(error){if(request===sequence.current)setError(talentError(error));}
  }
  useEffect(()=>{load();const focus=()=>load();window.addEventListener('focus',focus);return()=>{sequence.current++;window.removeEventListener('focus',focus);};},[token]);
  useEffect(()=>{if(confirmed)clearRegistrationDraft();},[confirmed]);
  async function pay(upiQr=false){
    if(lock.current||!reg||confirmed)return;lock.current=true;setNotice('');setError('');
    await openTalentCheckout({...reg,profile:{}},token,{upiQr,checkoutPath:path,onVerified:()=>load(),onMessage:message=>{setNotice(message);load();},onBusy:value=>{lock.current=value;setBusy(value);}});
  }
  useEffect(()=>{
    if(!reg||confirmed||info.paymentOnHold||reg.paymentStatus==='PAYMENT_REFUNDED'||!location.state?.startPayment||started.current)return;
    started.current=true;navigate(location.pathname+location.hash,{replace:true,state:null});pay();
  },[info,confirmed,location.state?.startPayment]);
  async function check(){
    if(lock.current)return;lock.current=true;setBusy(true);setError('');
    try{await api.post(path+'/reconcile',{}, {headers:registrationHeaders(token)});await load();}catch(error){setError(talentError(error));}finally{lock.current=false;setBusy(false);}
  }
  return <div className="talent-page"><div className="talent-container talent-status"><section className="talent-card"><span className="talent-eyebrow">BKG TALENT SEARCH</span>
    <h1>{confirmed?'Payment verified':'Complete your registration payment'}</h1>
    {confirmed?<><CheckCircle2 aria-hidden="true"/><p>Your registration is confirmed. Your registration number and password will be emailed to the address used in your original form. Check your inbox and spam folder.</p><Link className="talent-button primary" to="/talent-search/login">Open student login</Link></>:<><p>Your application is already saved. Continue with the same application to complete payment.</p>{!info&&!error&&<p role="status">Preparing secure checkout...</p>}{reg&&<><p className="talent-payment-amount"><strong>{talentFeeLabel(reg.amountPaise)}</strong> registration fee</p>{info.paymentOnHold?<p role="status">Online payment is currently unavailable. Your application is saved.</p>:reg.paymentStatus==='PAYMENT_REFUNDED'?<p role="status">Contact BKG CLASSES about this refunded application.</p>:<div className="talent-status-actions"><button type="button" className="talent-button primary" disabled={busy} onClick={()=>pay()}><ShieldCheck size={18} aria-hidden="true"/>{busy?'Preparing secure payment...':'Pay '+talentFeeLabel(reg.amountPaise)+' securely'}</button><button type="button" className="talent-button outline" disabled={busy} onClick={check}>Check payment status</button></div>}<p className="talent-muted">If money was debited, check payment status before paying again. Registration is confirmed only after payment verification.</p></>}</>}
    {reg&&!confirmed&&!info.paymentOnHold&&reg.paymentStatus!=='PAYMENT_REFUNDED'&&<UpiQrFallback disabled={busy} onPay={()=>pay(true)}/>}
    {error&&<p role="alert" className="talent-alert">{error}</p>}{notice&&!confirmed&&<p role="status" className="talent-notice">{notice}</p>}
    <p><Link to="/talent-search">Return to registration form</Link></p><p><Link to="/talent-search/recover">Recover full access using your registered email</Link></p><ExamHelp/>
  </section></div></div>;
}
