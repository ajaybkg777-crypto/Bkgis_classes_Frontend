import { useRef,useState } from 'react';
import { Link,useLocation,useNavigate } from 'react-router-dom';
import ExamHelp from '../components/ExamHelp';
import BirthDateInput from '../components/BirthDateInput';
import RegistrationRecoveryRequest from '../components/RegistrationRecoveryRequest';
import { api } from '../services/api';
import { talentPath,talentError,validRegistrationId,rememberRegistration } from '../services/talent';

export default function TalentRecoveryPage(){
  const location=useLocation(),navigate=useNavigate(),lock=useRef(false),token=new URLSearchParams(location.hash.slice(1)).get('token')||'';
  const [profile,setProfile]=useState({name:'',dateOfBirth:'',fatherMobile:'',email:''}),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const valid=/^[A-Za-z0-9_-]{43}$/.test(token);
  async function open(){
    if(lock.current)return;lock.current=true;setBusy(true);setError('');
    try{const {data}=await api.post(talentPath+'/registration-recovery/verify',{token});const session=data?.data;
      if(!validRegistrationId(session?.registrationId)||typeof session.accessToken!=='string'||!session.accessToken)throw new Error('INVALID_RECOVERY_RESPONSE');
      rememberRegistration(session.registrationId,session.accessToken);navigate('/talent-search/status/'+session.registrationId,{replace:true});
    }catch(error){setError(talentError(error));}finally{lock.current=false;setBusy(false);}
  }
  return <div className="talent-page talent-recovery-page"><div className="talent-container talent-status"><section className="talent-card"><span className="talent-eyebrow">BKG TALENT SEARCH</span><h1>Continue your registration</h1>
    <p>If payment failed, your application is still saved. Open it to check payment status and pay only if the fee is still due.</p>
    {valid?<><p>This private email link expires after 15 minutes and can be used once.</p><button type="button" className="talent-button primary" disabled={busy} onClick={open}>{busy?'Opening saved registration...':'Open my saved registration'}</button>{error&&<p role="alert" className="talent-alert">{error}</p>}<p><Link to="/talent-search/recover">Request a new recovery link</Link></p></>:<>
      {token&&<p role="alert" className="talent-alert">This link is incomplete. Request a new link below.</p>}
      <p>Enter these four details from your original form. We will email a private link to the original registered address.</p>
      <form onSubmit={event=>{event.preventDefault();setReady(true);}}><div className="talent-form-grid">
        <label>Student full name<input required maxLength={180} autoComplete="name" value={profile.name} onChange={event=>{setReady(false);setProfile({...profile,name:event.target.value});}}/></label>
        <BirthDateInput value={profile.dateOfBirth} onChange={event=>{setReady(false);setProfile({...profile,dateOfBirth:event.target.value});}}/>
        <label>Father's contact number<input required type="tel" inputMode="numeric" maxLength={10} pattern="[6-9][0-9]{9}" autoComplete="tel" value={profile.fatherMobile} onChange={event=>{setReady(false);setProfile({...profile,fatherMobile:event.target.value});}}/></label>
        <label>Registered student / father email<input required type="email" maxLength={254} autoComplete="email" value={profile.email} onChange={event=>{setReady(false);setProfile({...profile,email:event.target.value});}}/></label>
      </div><button className="talent-button outline" type="submit">Continue to email recovery</button></form>
      {ready&&<RegistrationRecoveryRequest profile={profile}/>}
    </>}
    <ExamHelp/><Link to="/talent-search">Examination details</Link></section></div></div>;
}
