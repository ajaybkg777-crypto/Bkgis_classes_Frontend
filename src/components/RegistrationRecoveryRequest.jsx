import { useRef,useState } from 'react';
import { api } from '../services/api';
import { talentPath,talentError } from '../services/talent';

export default function RegistrationRecoveryRequest({profile}){
  const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
  const lock=useRef(false);
  async function send(){
    if(lock.current||message)return;lock.current=true;setBusy(true);setError('');
    try{const {data}=await api.post(talentPath+'/registration-recovery',{name:profile.name,dateOfBirth:profile.dateOfBirth,fatherMobile:profile.fatherMobile,email:profile.email});
      if(typeof data?.data?.message!=='string')throw new Error('INVALID_RECOVERY_RESPONSE');setMessage(data.data.message);
    }catch(error){setError(talentError(error));}finally{lock.current=false;setBusy(false);}
  }
  return <div className="talent-resume-card talent-recovery-card"><div><strong>Your application may already be saved</strong><p>Payment failed or your private link is missing? Request a recovery link at the email used in your original form. No new registration is needed.</p>
    <button type="button" className="talent-button primary" onClick={send} disabled={busy||!!message}>{busy?'Requesting recovery link...':message?'Recovery link requested':'Email me a recovery link'}</button>
    {message&&<p role="status">{message}</p>}{error&&<p role="alert" className="talent-field-error">{error}</p>}
    <p className="talent-muted">Cannot access that email? Call <a href="tel:9203171375">9203171375</a>.</p>
  </div></div>;
}
