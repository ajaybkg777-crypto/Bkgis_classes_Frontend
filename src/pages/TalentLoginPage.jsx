import { FaWhatsapp } from 'react-icons/fa';
import { useState } from 'react';
import { Link,useNavigate,useLocation } from 'react-router-dom';
import { GraduationCap,TicketCheck,ShieldCheck,Eye,EyeOff,KeyRound,UserRound,LoaderCircle,LifeBuoy } from 'lucide-react';
import { api } from '../services/api';
import { talentPath,talentError,rememberRegistration } from '../services/talent';
export default function TalentLoginPage(){
  const navigate=useNavigate(),location=useLocation(),[registrationId,setRegistrationId]=useState(''),[password,setPassword]=useState(''),[showPassword,setShowPassword]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
  async function login(e){e.preventDefault();setBusy(true);setError('');try{const {data}=await api.post(talentPath+'/login',{registrationId:registrationId.trim().toUpperCase(),password});rememberRegistration(data.data.registrationId,data.data.accessToken);setPassword('');navigate('/talent-search/status/'+data.data.registrationId+(new URLSearchParams(location.search).get('next')==='change-password'?'?view=change-password':''),{replace:true});}catch(e){setError(talentError(e));}finally{setBusy(false);}}
  return <div className="talent-page talent-login-page"><div className="talent-container">
    <Link className="talent-login-back" to="/talent-search">Examination details and registration</Link>
    <div className="talent-login-shell">
      <aside className="talent-login-intro"><div className="talent-login-mark"><GraduationCap size={30} aria-hidden="true"/></div><span className="talent-eyebrow">BKG TALENT SEARCH</span><h2>Your exam journey,<br/>all in one place.</h2><p>Welcome to your student portal. Keep your registration close and your next step clear.</p><div className="talent-login-benefits"><div><UserRound aria-hidden="true"/><span><strong>Your registration</strong><small>View your submitted student details.</small></span></div><div><ShieldCheck aria-hidden="true"/><span><strong>Payment status</strong><small>Check your verified payment updates.</small></span></div><div><TicketCheck aria-hidden="true"/><span><strong>Your admit card</strong><small>Download it when BKG CLASSES releases it.</small></span></div></div><p className="talent-login-mode">Online registration · Offline examination</p></aside>
      <section className="talent-login-form-panel" aria-labelledby="student-login-title"><span className="talent-login-kicker">STUDENT PORTAL</span><h1 id="student-login-title">Student login</h1><p className="talent-login-description">Welcome back. Enter your registration number and password to continue.</p>
        {error&&<p role="alert" id="student-login-error" className="talent-alert">{error}</p>}
        <form onSubmit={login} aria-busy={busy}><fieldset disabled={busy}>
          <label htmlFor="student-registration-number">Registration number</label><div className="talent-login-input"><UserRound size={19} aria-hidden="true"/><input id="student-registration-number" required autoComplete="username" autoCapitalize="characters" spellCheck={false} placeholder="e.g. BKG-7M4K2P8R" maxLength={40} value={registrationId} onChange={e=>setRegistrationId(e.target.value)} aria-describedby="registration-number-help"/></div><p id="registration-number-help" className="talent-login-field-help">Use the number you received after successful payment.</p>
          <label htmlFor="student-login-password">Password</label><div className="talent-login-input"><KeyRound size={19} aria-hidden="true"/><input id="student-login-password" required type={showPassword?'text':'password'} autoComplete="current-password" placeholder="Enter your password" maxLength={72} value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" className="talent-login-password-toggle" aria-label={showPassword?'Hide password':'Show password'} aria-controls="student-login-password" aria-pressed={showPassword} onClick={()=>setShowPassword(v=>!v)}>{showPassword?<EyeOff size={20}/>:<Eye size={20}/>}</button></div>
          <button className="talent-button primary talent-login-submit" disabled={busy}>{busy?<><LoaderCircle className="talent-login-spinner" size={18} aria-hidden="true"/>Signing in...</>:'Sign in'}</button>
        </fieldset></form>
        <div className="talent-login-help"><LifeBuoy size={21} aria-hidden="true"/><div><strong>Need help signing in?</strong><p>Check the credentials saved after successful payment or your registered email. You can also use your saved private registration link.</p><a href="tel:9203171375">Call 9203171375 for exam or form-filling help</a><a href="https://wa.me/919203171375?text=Hello%2C%20I%20need%20help%20with%20my%20BKG%20Talent%20Search%20student%20login." target="_blank" rel="noopener noreferrer" className="talent-whatsapp-link"><FaWhatsapp size={20} aria-hidden="true"/>WhatsApp help</a></div></div>
        <p className="talent-login-register">New to Talent Search? <Link to="/talent-search#talent-registration">Register here</Link></p>
      </section>
    </div><p className="talent-login-footer"><ShieldCheck size={15} aria-hidden="true"/>Your student details stay private.</p>
  </div></div>;
}
