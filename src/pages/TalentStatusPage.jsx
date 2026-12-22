import StudentPasswordChange from '../components/StudentPasswordChange';
import ExamHelp from '../components/ExamHelp';
import { useEffect,useState,useMemo,useRef } from 'react';
import { Link,useLocation,useParams,useNavigate } from 'react-router-dom';
import { Download,FileText,CheckCircle2,ShieldCheck,Eye,EyeOff,LoaderCircle } from 'lucide-react';
import { api } from '../services/api';
import { talentFeeLabel,talentPath,talentError,registrationHeaders,savedToken,rememberRegistration,openTalentCheckout,downloadTalentFile } from '../services/talent';

export default function TalentStatusPage(){
  const {registrationId}=useParams(),location=useLocation(),navigate=useNavigate();
  const [initialPassword,setInitialPassword]=useState(''),[showPassword,setShowPassword]=useState(false);
  const [sessionOverride,setSessionOverride]=useState(null),loadSequence=useRef(0),checkoutStarted=useRef(false),credentialsRequested=useRef('');
  const tokenFromLink=new URLSearchParams(location.hash.slice(1)).get('token');
  const token=useMemo(()=>(sessionOverride?.registrationId===registrationId?sessionOverride.token:(/^[A-Za-z0-9_-]{43}$/.test(tokenFromLink||'')?tokenFromLink:savedToken(registrationId))),[registrationId,tokenFromLink,sessionOverride]);
  const [paymentOnHold,setPaymentOnHold]=useState(true),[paymentMode,setPaymentMode]=useState('test');
  const [reg,setReg]=useState(null),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[credentialsError,setCredentialsError]=useState(''),[credentialsAttempt,setCredentialsAttempt]=useState(0);
  const [downloading,setDownloading]=useState(''),[downloadFeedback,setDownloadFeedback]=useState(null);
  const downloadLock=useRef(false);
  const path=talentPath+'/registrations/'+registrationId;
  const registrationLoaded=reg?.registrationId===registrationId;
  const confirmed=registrationLoaded&&reg?.registrationStatus==='REGISTRATION_CONFIRMED'&&reg?.paymentStatus==='PAYMENT_SUCCESS';
  const changingPassword=confirmed&&new URLSearchParams(location.search).get('view')==='change-password';
  const fee=talentFeeLabel(reg?.amountPaise);

  useEffect(()=>{setInitialPassword('');setShowPassword(false);setReg(null);checkoutStarted.current=false;credentialsRequested.current='';},[registrationId]);
  async function load(){
    const sequence=++loadSequence.current;
    if(!token){setError('Open your saved payment link or sign in using your student login details.');return;}
    try{const{data}=await api.get(path,{headers:registrationHeaders(token)});if(sequence!==loadSequence.current)return;if(data.data.registration.registrationId!==registrationId){rememberRegistration(data.data.registration.registrationId,token);navigate('/talent-search/status/'+data.data.registration.registrationId,{replace:true});return;}setReg(data.data.registration);setPaymentOnHold(data.data.paymentOnHold!==false);setPaymentMode(data.data.paymentMode||'test');setError('');}
    catch(e){if(sequence===loadSequence.current)setError(talentError(e));}
  }
  useEffect(()=>{
    if(token)rememberRegistration(registrationId,token);load();
    const interval=setInterval(load,10000);window.addEventListener('focus',load);
    return()=>{loadSequence.current++;clearInterval(interval);window.removeEventListener('focus',load);};
  },[registrationId,token]);

  function pay(){
    setNotice('');setError('');
    return openTalentCheckout(reg,token,{onVerified:next=>{setReg(next);load();},onMessage:setNotice,onBusy:setBusy});
  }
  useEffect(()=>{
    if(!registrationLoaded||confirmed||paymentOnHold||reg.paymentStatus==='PAYMENT_REFUNDED'||!location.state?.startPayment||checkoutStarted.current)return;
    checkoutStarted.current=true;
    // Consume the intent once: cancellation or refresh must never reopen a payment modal.
    navigate(location.pathname+location.hash,{replace:true,state:null});pay();
  },[reg,confirmed,paymentOnHold,location.state?.startPayment,token]);

  useEffect(()=>{
    if(!confirmed||changingPassword||!token||!/^[A-Za-z0-9_-]{43}$/.test(token)||reg?.passwordChanged)return;
    const key=registrationId+':'+token+':'+credentialsAttempt;if(credentialsRequested.current===key)return;credentialsRequested.current=key;
    let active=true;setCredentialsError('');
    api.post(path+'/credentials',{}, {headers:registrationHeaders(token)}).then(({data})=>{
      if(active)setInitialPassword(data.data.credentials?.password||'');
    }).catch(()=>{if(active)setCredentialsError('Payment is confirmed. Please retry loading your login details.');});
    return()=>{active=false;if(credentialsRequested.current===key)credentialsRequested.current='';};
  },[confirmed,changingPassword,registrationId,token,reg?.passwordChanged,credentialsAttempt]);

  async function reconcile(){
    setBusy(true);setNotice('');setError('');
    try{const{data}=await api.post(path+'/reconcile',{}, {headers:registrationHeaders(token)});setReg(data.data.registration);if(data.data.registration.paymentStatus!=='PAYMENT_SUCCESS')setNotice('Payment confirmation is pending. Check again before retrying payment.');await load();}
    catch(e){setError(talentError(e));}finally{setBusy(false);}
  }
  async function download(kind){
    if(downloadLock.current||busy)return;
    downloadLock.current=true;setBusy(true);setDownloading(kind);setDownloadFeedback(null);
    try{await downloadTalentFile(path+'/'+kind,registrationId+'-'+kind+'.pdf',token);setDownloadFeedback({kind:'success',message:(kind==='admit-card'?'Admit card':'Receipt')+' PDF download started. Check your browser Downloads.'});}
    catch(e){const unpublished=kind==='admit-card'&&[404,409].includes(e.response?.status);setDownloadFeedback({kind:'error',message:unpublished?'Admit card is not released yet. Please check again after BKG CLASSES publishes it.':'The PDF could not be downloaded. Please check your connection and try again.'});}
    finally{downloadLock.current=false;setDownloading('');setBusy(false);}
  }
  async function copyLogin(){
    try{await navigator.clipboard.writeText('Registration number: '+registrationId+'\nPassword: '+initialPassword);setNotice('Login details copied. Keep them private.');}
    catch{setShowPassword(true);setNotice('Save the login details shown below.');}
  }
  function passwordChanged(nextToken){
    loadSequence.current++;rememberRegistration(registrationId,nextToken);setSessionOverride({registrationId,token:nextToken});
    setInitialPassword('');setShowPassword(false);setReg(previous=>({...previous,passwordChanged:true}));
    setNotice('Password changed successfully. Your old password and older login sessions no longer work.');navigate(location.pathname,{replace:true,state:null});
  }

  return <div className="talent-page"><main className="talent-container talent-status talent-checkout-page">
    {error&&<p className="talent-alert" role="alert">{error}</p>}
    {notice&&<p className="talent-notice" role="status">{notice}</p>}
    {!registrationLoaded&&!error&&<p role="status">Preparing your secure payment...</p>}
    {registrationLoaded&&(changingPassword?<>
      <Link className="talent-back-link" to={location.pathname+location.hash}>Back to confirmation</Link>
      <StudentPasswordChange key={registrationId} registrationId={registrationId} token={token} onChanged={passwordChanged}/>
    </>:confirmed?<section className="talent-card talent-payment-confirmed">
      <div className="talent-status-icon success"><CheckCircle2 size={40} aria-hidden="true"/></div>
      <span className="talent-eyebrow">BKG TALENT SEARCH EXAMINATION</span>
      <h1>Registration confirmed</h1><p>Your payment of {fee} was successful.</p>
      <div className="talent-confirmed-login"><div className="talent-confirmed-number"><span>Registration number</span><strong>{registrationId}</strong></div>
        {initialPassword?<div><label htmlFor="confirmed-password">Your password</label><div className="talent-confirmed-password"><input id="confirmed-password" readOnly autoComplete="off" type={showPassword?'text':'password'} value={initialPassword}/><button type="button" aria-label={showPassword?'Hide password':'Show password'} onClick={()=>setShowPassword(value=>!value)}>{showPassword?<EyeOff size={20}/>:<Eye size={20}/>}</button></div></div>:<p>Use the password from your confirmation email or your current student password.</p>}
      </div>
      {credentialsError&&<p className="talent-alert" role="alert">{credentialsError} <button type="button" onClick={()=>setCredentialsAttempt(value=>value+1)}>Retry login details</button></p>}
      <div className="talent-confirmed-actions">{initialPassword&&<button type="button" className="talent-button outline" onClick={copyLogin}>Copy login details</button>}<Link className="talent-button primary" to="/talent-search/login">Student login</Link></div>
      <Link className="talent-change-password-link" to={location.pathname+'?view=change-password'+location.hash}>Change your password</Link>
      <div className="talent-download-panel"><h2>Your documents</h2><p>Download and save your PDFs for the examination.</p><div className="talent-confirmed-downloads"><button type="button" aria-busy={downloading==='receipt'} disabled={busy} onClick={()=>download('receipt')}>{downloading==='receipt'?<LoaderCircle className="talent-download-spinner" size={19} aria-hidden="true"/>:<FileText size={19} aria-hidden="true"/>}{downloading==='receipt'?'Preparing receipt...':'Download receipt'}</button><button type="button" aria-busy={downloading==='admit-card'} disabled={busy} onClick={()=>download('admit-card')}>{downloading==='admit-card'?<LoaderCircle className="talent-download-spinner" size={19} aria-hidden="true"/>:<Download size={19} aria-hidden="true"/>}{downloading==='admit-card'?'Preparing admit card...':'Download admit card (PDF)'}</button></div><div aria-live="polite" aria-atomic="true">{downloading&&<p className="talent-download-feedback">Preparing your PDF. Please keep this page open.</p>}{downloadFeedback&&<p className={'talent-download-feedback '+downloadFeedback.kind} role={downloadFeedback.kind==='error'?'alert':undefined}>{downloadFeedback.kind==='success'&&<CheckCircle2 size={18} aria-hidden="true"/>}{downloadFeedback.message}</p>}</div></div>
    </section>:<section className="talent-card talent-payment-step">
      <div className="talent-status-icon"><ShieldCheck size={40} aria-hidden="true"/></div><span className="talent-eyebrow">BKG TALENT SEARCH EXAMINATION</span>
      <h1>{reg.paymentStatus==='PAYMENT_REFUNDED'?'Payment refunded':'Complete your payment'}</h1>
      <p>{reg.paymentStatus==='PAYMENT_REFUNDED'?'Please contact BKG CLASSES about your refund.':'Your registration number and password will be provided after successful payment.'}</p>
      {reg.paymentStatus!=='PAYMENT_REFUNDED'&&<><div className="talent-checkout-amount"><span>Registration fee</span><strong>{fee}</strong></div>
        {paymentOnHold?<p className="talent-notice">Online payment is temporarily paused. Your form details are saved.</p>:<>
          {paymentMode==='test'&&<p className="talent-notice">TEST MODE: no real money will be charged.</p>}
          <p className="talent-muted">For UPI, open this page in your phone browser to pay with a UPI app, or scan the QR code shown at checkout on a computer. Available methods depend on Razorpay.</p>
          <button type="button" className="talent-button primary" disabled={busy} onClick={pay}>{busy?<><LoaderCircle size={18} aria-hidden="true"/>Opening secure checkout...</>:'Pay '+fee+' securely'}</button>
          <button type="button" className="talent-payment-refresh" disabled={busy} onClick={reconcile}>Check payment status</button>
        </>}
      </>}
      <Link className="talent-back-link" to="/talent-search">Examination details</Link>
    </section>)}
    {(!confirmed||changingPassword)&&<ExamHelp/>}
  </main></div>;
}
