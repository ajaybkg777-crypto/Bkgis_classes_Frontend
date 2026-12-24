import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
test('Talent Search student experience: validation, multi-step review and payment trust',{timeout:60000},async t=>{
  const dom=new JSDOM('<!doctype html><html><body></body></html>',{url:'http://127.0.0.1:5173/talent-search'});
  for(const key of ['window','document','navigator','HTMLElement','HTMLInputElement','Event','MouseEvent','File','Blob','FormData','sessionStorage','localStorage'])Object.defineProperty(globalThis,key,{configurable:true,value:dom.window[key]});
  globalThis.IS_REACT_ACT_ENVIRONMENT=true;URL.createObjectURL=()=> 'blob:test-photo';URL.revokeObjectURL=()=>{};
  globalThis.IntersectionObserver=window.IntersectionObserver=class{constructor(){this.root=null;this.rootMargin='0px';this.thresholds=[0];}observe(){}unobserve(){}disconnect(){}takeRecords(){return [];}};
  window.scrollTo=()=>{};
  window.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});
  const server=await createServer({server:{middlewareMode:true},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}});t.after(async()=>{await server.close();dom.window.close();});
  const React=await import('react'),{MemoryRouter,Routes,Route,useLocation}=await import('react-router-dom');
  const{render,screen,fireEvent,waitFor,cleanup,act}=await import('@testing-library/react');
  const{default:Registration}=await server.ssrLoadModule('/src/pages/TalentRegistrationPage.jsx');
  const{api}=await server.ssrLoadModule('/src/services/api.js');
  const service=await server.ssrLoadModule('/src/services/talent.js');
  const settings={feePaise:100,paymentHold:false,title:'BKG Talent Search Examination',schoolName:'BKG CLASSES',introduction:'Test-only exam information',classes:['4','5','6','7','8','9','10','11','12'],syllabus:[],importantDates:[],eligibility:'Classes 4 to 12',requireAdditionalDocument:false,additionalDocumentLabel:'Supporting document',contactPhone:'9826763101',contactEmail:'info@example.test',contactAddress:'Khargone'};
  let accepting=true,posted=[];
  api.get=async()=>({data:{data:{settings,acceptingRegistrations:accepting,paymentConfigured:true}}});
  api.post=async(path,body,options)=>{posted.push({path,body,options});return {data:{data:{registration:{registrationId:'BKG-TSE-11111111111111'}}}};};
  const defaultGet=api.get;t.afterEach(()=>{cleanup();api.get=defaultGet;localStorage.clear();window.history.replaceState({},'', '/talent-search');});
  const element=()=>React.createElement(MemoryRouter,{initialEntries:['/talent-search']},React.createElement(Routes,null,React.createElement(Route,{path:'/talent-search',element:React.createElement(Registration)}),React.createElement(Route,{path:'/talent-search/status/:id',element:React.createElement('p',null,'Saved registration status page')})));
  await t.test('school autocomplete selects the explicit branch and permits Other School',async()=>{
    const {default:SchoolInput}=await server.ssrLoadModule('/src/components/SchoolInput.jsx');
    const school={_id:'123456789012345678901234',name:'Branch School',branchLabel:'Kasrawad Road, Khargone'};let selected;
    api.get=async()=>({data:{data:{items:[school]}}});
    function Field(){const [value,setValue]=React.useState('');return React.createElement(SchoolInput,{value,'aria-label':'School name',onChange:e=>setValue(e.target.value),onSelect:s=>{selected=s;setValue(s.name);},onOther:()=>{selected=undefined;}});}
    render(React.createElement(Field));const input=screen.getByRole('combobox',{name:'School name'});
    fireEvent.change(input,{target:{value:'Branch'}});const option=await screen.findByRole('option');
    assert.match(option.textContent,/Kasrawad Road/);fireEvent.click(option);assert.equal(selected._id,school._id);assert.equal(input.value,school.name);
    fireEvent.click(screen.getByRole('button',{name:/Other School/}));assert.equal(selected,undefined);
  });
  await t.test('registration displays the server fee without a fixed INR 100 price',async()=>{
    render(element());await screen.findByLabelText(/Student full name/);
    assert.ok(screen.getAllByText(service.talentFeeLabel(100),{exact:true}).length>=2);
    assert.equal(screen.queryByText(/100 registration fee/),null);
    assert.ok(screen.getByRole('heading',{name:'Syllabus & paper pattern'}));
    assert.equal(screen.getAllByText('To be announced by BKG CLASSES.').length,2);
    assert.ok(screen.getByText('To be announced',{exact:true}));
    assert.ok(screen.getAllByText('Secure online payment',{exact:true}).length>=1);
    assert.equal(screen.queryByText('Payment on hold',{exact:true}),null);
    const classOptions=[...screen.getByLabelText(/Current class/).options].map(option=>option.value).filter(Boolean);
    assert.deepEqual(classOptions,['4','5','6','7','8','9','10','11','12']);
    cleanup();
  });
  await t.test('Classes 11 and 12 show a required Biology/Mathematics/Commerce select and changing to a lower class clears it',async()=>{
    render(element());await screen.findByLabelText(/Student full name/);const currentClass=screen.getByLabelText(/Current class/);
    assert.equal(screen.queryByLabelText(/Exam subject/),null);
    fireEvent.change(currentClass,{target:{value:'11'}});const subject=screen.getByLabelText(/Exam subject/);assert.equal(subject.tagName,'SELECT');assert.equal(subject.required,true);assert.equal(subject.checkValidity(),false);
    assert.deepEqual([...subject.options].map(option=>option.value),['','Biology','Mathematics','Commerce']);
    fireEvent.change(subject,{target:{value:'Commerce'}});assert.equal(subject.checkValidity(),true);assert.equal(JSON.parse(sessionStorage.getItem('bkg-talent-draft-v1')).form.subject,'Commerce');
    fireEvent.change(currentClass,{target:{value:'12'}});assert.equal(screen.getByLabelText(/Exam subject/).value,'Commerce');
    fireEvent.change(currentClass,{target:{value:'10'}});assert.equal(screen.queryByLabelText(/Exam subject/),null);
    fireEvent.change(currentClass,{target:{value:'12'}});assert.equal(screen.getByLabelText(/Exam subject/).value,'');cleanup();sessionStorage.removeItem('bkg-talent-draft-v1');
  });
  await t.test('public pages render immediately and transient errors recover without a reconnect popup',async()=>{
    const {ContentProvider,useContent}=await server.ssrLoadModule('/src/content/ContentProvider.jsx');
    function PublicPage(){const content=useContent('Homepage');return React.createElement('h1',null,content('text_2','Original public website'));}
    const originalGet=api.get;api.get=async()=>{throw {response:{status:503}};};localStorage.clear();render(React.createElement(ContentProvider,null,React.createElement(PublicPage)));
    await screen.findByRole('heading',{name:'Original public website'});assert.equal(screen.queryByText(/Website updates are temporarily delayed/),null);assert.equal(screen.queryByText('Website is temporarily unavailable. Please try again.'),null);
    api.get=async()=>({data:{data:{sections:{Homepage:{text_2:'Latest published public website'}}}}});fireEvent(window,new Event('online'));await screen.findByRole('heading',{name:'Latest published public website'});assert.equal(screen.queryByText(/Website updates are temporarily delayed/),null);assert.match(localStorage.getItem('bkg-public-site-v1'),/Latest published/);cleanup();localStorage.clear();api.get=originalGet;
  });
  await t.test('saved short registration numbers open the same private portal flow',async()=>{
    for(const id of ['BKG-000001','BKG-7M4K2P8R']){assert.equal(service.validRegistrationId(id),true);sessionStorage.setItem('bkg-talent-latest',id);render(element());await screen.findByLabelText(/Student full name/);assert.equal(screen.getByRole('link',{name:'Continue your saved payment'}).getAttribute('href'),'/talent-search/status/'+id);cleanup();sessionStorage.removeItem('bkg-talent-latest');}assert.equal(service.validRegistrationId('BKG-000000'),false);
  });
  await t.test('closed registration displays exam information and collects no student details',async()=>{
    accepting=false;render(element());await screen.findByText('Registrations are currently closed.');assert.equal(screen.queryByLabelText(/Student full name/),null);cleanup();
  });
  await t.test('the actual homepage and navigation remain usable during an API outage',async()=>{
    const {ContentProvider}=await server.ssrLoadModule('/src/content/ContentProvider.jsx');
    const {default:App}=await server.ssrLoadModule('/src/App.jsx');
    const originalGet=api.get;api.get=async()=>{throw {response:{status:503}};};localStorage.clear();window.history.replaceState({},'', '/');
    render(React.createElement(ContentProvider,null,React.createElement(App)));
    await screen.findByRole('heading',{name:/Welcome to BKG CLASSES/});assert.ok(screen.getByRole('navigation',{name:'Primary navigation'}));assert.ok(screen.getAllByRole('link',{name:/BKG Talent Search Exam/}).length>=2);assert.equal(screen.getByRole('link',{name:'BKG Talent Search Exam Registration'}).getAttribute('href'),'/talent-search');assert.equal(screen.getByRole('link',{name:'BKG Talent Search Exam Login'}).getAttribute('href'),'/talent-search/login');assert.equal(screen.queryByRole('button',{name:'Try now'}),null);
    cleanup();api.get=originalGet;window.history.replaceState({},'', '/talent-search');
  });
  await t.test('unfinished student details restore after leaving and reopening the form',async()=>{
    accepting=true;render(element());await screen.findByLabelText(/Student full name/);
    fireEvent.change(screen.getByLabelText(/Student full name/),{target:{value:'Draft Student'}});
    fireEvent.change(screen.getByLabelText(/Date of birth/),{target:{value:'2014-01-02'}});
    const saved=JSON.parse(sessionStorage.getItem('bkg-talent-draft-v1'));cleanup();render(element());await screen.findByLabelText(/Student full name/);
    assert.equal(screen.getByLabelText(/Student full name/).value,'Draft Student');assert.equal(screen.getByLabelText(/Date of birth/).value,'2014-01-02');assert.equal(JSON.parse(sessionStorage.getItem('bkg-talent-draft-v1')).session.idempotencyKey,saved.session.idempotencyKey);
    cleanup();sessionStorage.removeItem('bkg-talent-draft-v1');
  });
  await t.test('student, father and mother sections submit in order without document uploads',async()=>{
    accepting=true;settings.paymentHold=true;render(element());await screen.findByLabelText(/Student full name/);
    assert.equal(screen.queryByLabelText(/Father's name/),null);assert.equal(document.querySelector('input[type=file]'),null);
    fireEvent.click(screen.getByRole('button',{name:'Continue'}));assert.ok(screen.getByLabelText(/Student full name/));
    const board=screen.getByRole('combobox',{name:/Board/});
    for(const name of ['CBSE','MP Board (MPBSE)','ICSE / ISC','State Board','NIOS','Other'])assert.ok([...board.options].some(option=>option.text===name));
    const birthDate=screen.getByLabelText(/Date of birth/);assert.equal(birthDate.type,'date');assert.equal(birthDate.autocomplete,'bday');
    fireEvent.change(birthDate,{target:{value:'2099-01-01'}});assert.equal(birthDate.checkValidity(),false);
    fireEvent.change(birthDate,{target:{value:'2014-01-02'}});assert.equal(birthDate.checkValidity(),true);
    const change=(label,value)=>fireEvent.change(screen.getByLabelText(label),{target:{value}});
    for(const[label,value]of [[/Student full name/,'Test Student'],[/Gender/,'Female'],[/Current class/,'4'],[/School name/,'Test School'],[/Board/,'CBSE'],[/Student mobile number/,'9826763101'],[/Student \/ Father email address/,'student@example.test'],[/^State/,'Madhya Pradesh'],[/District/,'Khargone'],[/City \/ village/,'Khargone'],[/Complete address/,'Test address'],[/PIN code/,'451001']])change(label,value);
    fireEvent.click(screen.getByRole('button',{name:'Continue'}));await screen.findByLabelText(/Father's name/);assert.equal(document.activeElement,screen.getByRole('heading',{name:"Father's details"}));assert.equal(screen.queryByLabelText(/Mother's name/),null);assert.equal(screen.queryByLabelText(/Parent \/ guardian mobile number/),null);
    for(const[label,value]of [[/Father's name/,'Test Father'],[/Father's occupation/,'Teacher'],[/Father's contact number/,'9876543210']])change(label,value);
    fireEvent.click(screen.getByRole('button',{name:'Continue'}));await screen.findByLabelText(/Mother's name/);assert.equal(document.activeElement,screen.getByRole('heading',{name:"Mother's details"}));
    for(const[label,value]of [[/Mother's name/,'Test Mother'],[/Mother's occupation/,'Teacher']])change(label,value);
    fireEvent.click(screen.getByRole('button',{name:'Continue'}));await screen.findByText('Review your details');assert.equal(document.activeElement,screen.getByRole('heading',{name:'Review your details'}));assert.ok(screen.getByText('Test Student'));assert.ok(screen.getByRole('button',{name:'Edit student details'}));assert.ok(screen.getByRole('button',{name:"Edit father's details"}));assert.ok(screen.getByRole('button',{name:"Edit mother's details"}));assert.equal(screen.queryByText('Photograph'),null);
    fireEvent.click(screen.getByLabelText(/I confirm that the details are correct/));fireEvent.click(screen.getByRole('button',{name:'Submit registration'}));await screen.findByText('Saved registration status page');
    assert.equal(posted.length,1);assert.match(posted[0].options.headers['X-Registration-Token'],/^[A-Za-z0-9_-]{43}$/);assert.equal(JSON.parse(posted[0].body.get('details')).schoolName,'Test School');assert.equal(JSON.parse(posted[0].body.get('details')).className,'4');assert.equal(JSON.parse(posted[0].body.get('details')).dateOfBirth,'2014-01-02');assert.equal(JSON.parse(posted[0].body.get('details')).board,'CBSE');assert.equal(JSON.parse(posted[0].body.get('details')).parentMobile,'9876543210');assert.equal(posted[0].body.get('consent'),'true');assert.equal(posted[0].body.get('photograph'),null);assert.equal(posted[0].body.get('document'),null);assert.ok(sessionStorage.getItem('bkg-talent:BKG-TSE-11111111111111'));cleanup();
  });
  await t.test('resubmitting after failed payment opens the original private application instead of a duplicate error',async()=>{
    const originalPost=api.post,id='BKG-TSE-11111111111111',token=service.savedToken(id),profile=JSON.parse(posted[0].body.get('details'));
    const {saveRegistrationDraft}=await server.ssrLoadModule('/src/services/registrationDraft.js');
    saveRegistrationDraft({form:profile,step:3,session:service.newRegistrationSession()});
    api.post=async()=>{throw {response:{status:409,data:{error:{code:'ALREADY_REGISTERED',message:'Duplicate registration'}}}};};
    api.get=async(path,options)=>{if(path.endsWith('/settings'))return defaultGet();assert.equal(options.headers['X-Registration-Token'],token);return {data:{data:{registration:{registrationId:id,profile,paymentStatus:'PAYMENT_FAILED'}}}};};
    render(element());await screen.findByText('Review your details');fireEvent.click(screen.getByLabelText(/I confirm that the details are correct/));fireEvent.click(screen.getByRole('button',{name:'Submit registration'}));
    await screen.findByText('Saved registration status page');assert.equal(service.savedToken(id),token);assert.equal(screen.queryByText('Duplicate registration'),null);
    cleanup();api.post=originalPost;api.get=defaultGet;
  });
  await t.test('duplicate application without browser storage offers email recovery instead of another registration submission',async()=>{
    sessionStorage.clear();const originalPost=api.post,profile=JSON.parse(posted[0].body.get('details')),requests=[];
    const {saveRegistrationDraft}=await server.ssrLoadModule('/src/services/registrationDraft.js');saveRegistrationDraft({form:profile,step:3,session:service.newRegistrationSession()});
    api.post=async(path,body)=>{requests.push({path,body});if(path.endsWith('/registrations'))throw {response:{status:409,data:{error:{code:'ALREADY_REGISTERED',message:'Duplicate registration'}}}};return {data:{data:{message:'If the details match, check the registered inbox.'}}};};
    render(element());await screen.findByText('Review your details');fireEvent.click(screen.getByLabelText(/I confirm that the details are correct/));fireEvent.click(screen.getByRole('button',{name:'Submit registration'}));
    const recovery=await screen.findByRole('button',{name:'Email me a recovery link'});assert.equal(screen.queryByRole('button',{name:'Submit registration'}),null);assert.equal(screen.queryByText('Duplicate registration'),null);
    fireEvent.click(recovery);await screen.findByText('If the details match, check the registered inbox.');assert.equal(requests.length,2);assert.equal(requests[1].path,'/public/talent/registration-recovery');assert.deepEqual(requests[1].body,{name:profile.name,dateOfBirth:profile.dateOfBirth,fatherMobile:profile.fatherMobile,email:profile.email});assert.equal(screen.getByRole('button',{name:'Recovery link requested'}).disabled,true);
    cleanup();api.post=originalPost;sessionStorage.clear();
  });
  await t.test('email recovery needs an explicit click, consumes only the private link and opens saved status without automatically charging',async()=>{
    const {default:Recovery}=await server.ssrLoadModule('/src/pages/TalentRecoveryPage.jsx'),originalPost=api.post,token='R'.repeat(43),access='A'.repeat(43);let calls=[];
    api.post=async(path,body)=>{calls.push({path,body});return {data:{data:{registrationId:'BKG-7M4K2P8R',accessToken:access}}};};
    function Recovered(){const location=useLocation();assert.equal(location.hash,'');assert.equal(location.state?.startPayment,undefined);return React.createElement('p',null,'Recovered application opened');}
    render(React.createElement(MemoryRouter,{initialEntries:['/talent-search/recover#token='+token]},React.createElement(Routes,null,React.createElement(Route,{path:'/talent-search/recover',element:React.createElement(Recovery)}),React.createElement(Route,{path:'/talent-search/status/:id',element:React.createElement(Recovered)}))));
    assert.equal(calls.length,0);fireEvent.click(screen.getByRole('button',{name:'Open my saved registration'}));await screen.findByText('Recovered application opened');assert.deepEqual(calls,[{path:'/public/talent/registration-recovery/verify',body:{token}}]);assert.equal(service.savedToken('BKG-7M4K2P8R'),access);
    cleanup();api.post=originalPost;sessionStorage.clear();
  });
  await t.test('Continue to secure payment opens Razorpay directly for a previously failed application without browser storage',async()=>{
    sessionStorage.clear();const originalPost=api.post,originalRazorpay=window.Razorpay,{default:RetryPayment}=await server.ssrLoadModule('/src/pages/TalentPaymentRetryPage.jsx'),profile=JSON.parse(posted[0].body.get('details')),token='synthetic.retry.token';
    const {saveRegistrationDraft}=await server.ssrLoadModule('/src/services/registrationDraft.js');saveRegistrationDraft({form:profile,step:3,session:service.newRegistrationSession()});
    let opens=0,options,confirmed=false;const calls=[];
    const registration=()=>({registrationStatus:confirmed?'REGISTRATION_CONFIRMED':'FORM_SUBMITTED',paymentStatus:confirmed?'PAYMENT_SUCCESS':'PAYMENT_FAILED',amountPaise:10000,currency:'INR'});
    api.get=async path=>path.endsWith('/settings')?defaultGet():({data:{data:{registration:registration(),paymentOnHold:false}}});
    api.post=async(path,body,headers)=>{calls.push(path);if(path.endsWith('/registrations'))return {data:{data:{checkout:{accessToken:token}}}};assert.equal(headers.headers['X-Registration-Token'],token);if(path.endsWith('/order'))return {data:{data:{order:{id:'order_Saved1234',amount:10000,currency:'INR'},keyId:'rzp_test_synthetic',schoolName:'BKG CLASSES'}}};if(path.endsWith('/verify')){confirmed=true;return {data:{data:{registration:registration()}}};}throw Error('Unexpected retry endpoint');};
    window.Razorpay=class{constructor(value){options=value;}on(){}open(){opens++;options.modal.ondismiss();}};
    render(React.createElement(MemoryRouter,{initialEntries:['/talent-search']},React.createElement(Routes,null,React.createElement(Route,{path:'/talent-search',element:React.createElement(Registration)}),React.createElement(Route,{path:'/talent-search/payment',element:React.createElement(RetryPayment)}))));
    await screen.findByText('Review your details');fireEvent.click(screen.getByLabelText(/I confirm that the details are correct/));fireEvent.click(screen.getByRole('button',{name:'Submit registration'}));
    await waitFor(()=>assert.equal(opens,1));assert.equal(screen.queryByRole('button',{name:'Email me a recovery link'}),null);assert.equal(options.order_id,'order_Saved1234');assert.equal(calls.filter(path=>path.endsWith('/registrations')).length,1);
    fireEvent.click(screen.getByRole('button',{name:/Pay .* securely/}));await waitFor(()=>assert.equal(opens,2));assert.equal(options.order_id,'order_Saved1234');
    assert.deepEqual(options.config.display.sequence,['upi']);
    fireEvent.click(screen.getByRole('button',{name:'Try UPI QR payment'}));await waitFor(()=>assert.equal(opens,3));
    assert.equal(options.order_id,'order_Saved1234');assert.deepEqual(options.config.display.blocks.upi_qr.instruments,[{method:'upi',flows:['qr']}]);assert.equal(options.config.display.preferences.show_default_blocks,true);
    await act(async()=>{await options.handler({razorpay_order_id:'order_Saved1234',razorpay_payment_id:'pay_Captured1234',razorpay_signature:'synthetic'});});await screen.findByRole('heading',{name:'Payment verified'});assert.ok(screen.getByText(/emailed to the address used in your original form/));assert.equal(screen.queryByRole('button',{name:/Pay .* securely/}),null);assert.equal(calls.some(path=>path.includes('/credentials')||path.includes('registration-recovery')),false);
    cleanup();api.post=originalPost;api.get=defaultGet;window.Razorpay=originalRazorpay;sessionStorage.clear();
  });
  await t.test('the original payment page requests UPI QR in the same checkout session without changing browsers',async()=>{
    const {default:Status}=await server.ssrLoadModule('/src/pages/TalentStatusPage.jsx'),id='BKG-7M4K2P8R',token='q'.repeat(43),originalPost=api.post,originalRazorpay=window.Razorpay;
    let options,opens=0,confirmed=false;const calls=[];
    const registration=()=>({registrationId:id,profile:{name:'Synthetic Student',email:'synthetic@example.test',mobile:'9000000000'},registrationStatus:confirmed?'REGISTRATION_CONFIRMED':'FORM_SUBMITTED',paymentStatus:confirmed?'PAYMENT_SUCCESS':'PAYMENT_PENDING',amountPaise:10000});
    api.get=async()=>({data:{data:{registration:registration(),paymentOnHold:false,paymentMode:'live'}}});
    api.post=async(path,body,config)=>{
      calls.push(path);assert.equal(config.headers['X-Registration-Token'],token);
      if(path.endsWith('/order'))return {data:{data:{order:{id:'order_Existing123',amount:10000,currency:'INR'},keyId:'rzp_live_synthetic',schoolName:'BKG CLASSES'}}};
      if(path.endsWith('/verify')){confirmed=true;return {data:{data:{registration:registration()}}};}
      if(path.endsWith('/credentials'))return {data:{data:{credentials:null}}};
      throw Error('Unexpected payment request');
    };
    window.Razorpay=class{constructor(value){options=value;}on(){}open(){opens++;}};
    render(React.createElement(MemoryRouter,{initialEntries:['/talent-search/status/'+id+'#token='+token]},React.createElement(Routes,null,React.createElement(Route,{path:'/talent-search/status/:registrationId',element:React.createElement(Status)}))));
    const qr=await screen.findByRole('button',{name:'Try UPI QR payment'});assert.equal(opens,0);
    fireEvent.click(qr);await waitFor(()=>assert.equal(opens,1));
    assert.equal(options.order_id,'order_Existing123');assert.equal(options.amount,10000);assert.deepEqual(options.config.display.blocks.upi_qr.instruments,[{method:'upi',flows:['qr']}]);assert.equal(options.config.display.preferences.show_default_blocks,true);
    assert.equal(screen.getByRole('button',{name:'Try UPI QR payment'}).disabled,true);assert.equal(calls.filter(path=>path.endsWith('/order')).length,1);assert.equal(screen.queryByText('Registration confirmed'),null);
    await act(async()=>{await options.handler({razorpay_order_id:'order_Existing123',razorpay_payment_id:'pay_Captured123',razorpay_signature:'synthetic'});});
    await screen.findByRole('heading',{name:'Registration confirmed'});assert.equal(screen.queryByRole('button',{name:'Try UPI QR payment'}),null);
    cleanup();api.post=originalPost;api.get=defaultGet;window.Razorpay=originalRazorpay;sessionStorage.clear();
  });
  await t.test('duplicate form recovery requires the saved private token and the same student identity',async()=>{
    const id='BKG-7M4K2P8R',token='T'.repeat(43),profile={name:'Test Student',dateOfBirth:'2014-01-02',fatherMobile:'9876543210'};
    sessionStorage.clear();let reads=0;
    api.get=async(path,options)=>{reads++;assert.equal(path,'/public/talent/registrations/'+id);assert.equal(options.headers['X-Registration-Token'],token);return {data:{data:{registration:{registrationId:id,paymentStatus:'PAYMENT_FAILED',profile:{...profile,parentMobile:profile.fatherMobile}}}}};};
    assert.equal(await service.recoverSavedRegistration(profile),null);assert.equal(reads,0);
    service.rememberRegistration(id,token);
    const recovered=await service.recoverSavedRegistration({...profile,name:'TEST  STUDENT'});assert.equal(recovered.registration.registrationId,id);assert.equal(recovered.token,token);
    for(const changed of [{name:'Other Student'},{dateOfBirth:'2014-02-02'},{fatherMobile:'9876543211'}])assert.equal(await service.recoverSavedRegistration({...profile,...changed}),null);
    api.get=async()=>{throw {response:{status:404}};};await assert.rejects(service.recoverSavedRegistration(profile));
    sessionStorage.clear();api.get=defaultGet;
  });
  await t.test('student login reports invalid credentials and saves only a successful student session',async()=>{
    const {default:StudentLogin}=await server.ssrLoadModule('/src/pages/TalentLoginPage.jsx');
    render(React.createElement(MemoryRouter,{initialEntries:['/talent-search/login']},React.createElement(Routes,null,React.createElement(Route,{path:'/talent-search/login',element:React.createElement(StudentLogin)}),React.createElement(Route,{path:'/talent-search/status/:id',element:React.createElement('p',null,'Student portal opened')}))));
    fireEvent.change(screen.getByLabelText('Registration number'),{target:{value:'BKG-TSE-11111111111111'}});fireEvent.change(screen.getByLabelText('Password'),{target:{value:'SyntheticTestPassword'}});
    assert.equal(screen.getByLabelText('Password').type,'password');fireEvent.click(screen.getByRole('button',{name:'Show password'}));assert.equal(screen.getByLabelText('Password').type,'text');fireEvent.click(screen.getByRole('button',{name:'Hide password'}));assert.equal(screen.getByLabelText('Password').type,'password');
    api.post=async()=>{throw {response:{data:{error:{message:'Registration number or password is incorrect'}}}};};fireEvent.click(screen.getByRole('button',{name:'Sign in'}));await screen.findByRole('alert');assert.equal(screen.queryByText('Student portal opened'),null);
    api.post=async(path,body)=>{assert.equal(path,'/public/talent/login');assert.equal(body.password,'SyntheticTestPassword');return {data:{data:{registrationId:'BKG-TSE-11111111111111',accessToken:'synthetic.student.session'}}};};
    fireEvent.click(screen.getByRole('button',{name:'Sign in'}));await screen.findByText('Student portal opened');assert.equal(service.savedToken('BKG-TSE-11111111111111'),'synthetic.student.session');cleanup();
  });
  await t.test('email password-change link opens the password form after login and arbitrary redirects are ignored',async()=>{
    const {default:Login}=await server.ssrLoadModule('/src/pages/TalentLoginPage.jsx');
    function Destination(){const location=useLocation();return React.createElement('p',null,'Destination: '+location.pathname+location.search);}
    const id='BKG-7M4K2P8R';
    for(const [query,suffix]of [['change-password','?view=change-password'],['https%3A%2F%2Fevil.example','']]){
      api.post=async path=>{assert.equal(path,'/public/talent/login');return {data:{data:{registrationId:id,accessToken:'synthetic.student.session'}}};};
      render(React.createElement(MemoryRouter,{initialEntries:['/talent-search/login?next='+query]},React.createElement(Routes,null,React.createElement(Route,{path:'/talent-search/login',element:React.createElement(Login)}),React.createElement(Route,{path:'/talent-search/status/:registrationId',element:React.createElement(Destination)}))));
      fireEvent.change(screen.getByLabelText('Registration number'),{target:{value:id}});fireEvent.change(screen.getByLabelText('Password'),{target:{value:'SyntheticPassword'}});fireEvent.click(screen.getByRole('button',{name:'Sign in'}));
      await screen.findByText('Destination: /talent-search/status/'+id+suffix);cleanup();
    }
  });
  await t.test('newly submitted forms open checkout once and reveal no login details before verified payment',async()=>{
    const {default:Status}=await server.ssrLoadModule('/src/pages/TalentStatusPage.jsx');const id='BKG-7M4K2P8R',token='a'.repeat(43);let opens=0;
    const registration={registrationId:id,profile:{name:'Student',email:'student@example.test',mobile:'9000000000'},registrationStatus:'FORM_SUBMITTED',paymentStatus:'PAYMENT_PENDING',amountPaise:100};
    api.get=async()=>({data:{data:{registration,paymentOnHold:false,paymentMode:'live'}}});
    api.post=async path=>{assert.equal(path,'/public/talent/registrations/'+id+'/order');return {data:{data:{order:{id:'order_SyntheticAuto',amount:100},keyId:'rzp_live_synthetic',schoolName:'BKG CLASSES'}}};};
    window.Razorpay=class{constructor(options){this.options=options;assert.equal(options.prefill.contact,'+919000000000');assert.equal(options.prefill.email,registration.profile.email);assert.equal(options.hidden.contact,true);assert.equal(options.hidden.email,true);}on(){}open(){opens++;this.options.modal.ondismiss();}};
    render(React.createElement(MemoryRouter,{initialEntries:[{pathname:'/talent-search/status/'+id,hash:'#token='+token,state:{startPayment:true,initialPassword:'MustNeverBeShown'}}]},React.createElement(Routes,null,React.createElement(Route,{path:'/talent-search/status/:registrationId',element:React.createElement(Status)}))));
    await waitFor(()=>assert.equal(opens,1));assert.ok(screen.getByRole('heading',{name:'Complete your payment'}));assert.equal(screen.queryByText(id),null);assert.equal(screen.queryByDisplayValue('MustNeverBeShown'),null);assert.equal(screen.queryByRole('heading',{name:'Change your password'}),null);assert.equal(screen.queryByRole('heading',{name:'Student login email'}),null);
    fireEvent(window,new Event('focus'));await waitFor(()=>assert.ok(screen.getByRole('button',{name:/Pay.*securely/})));assert.equal(opens,1);cleanup();
  });
  await t.test('verified payment shows a compact confirmation with credentials and a separate password-change link',async()=>{
    const {default:Status}=await server.ssrLoadModule('/src/pages/TalentStatusPage.jsx');const id='BKG-7M4K2P8R',token='b'.repeat(43);
    api.get=async()=>({data:{data:{registration:{registrationId:id,registrationStatus:'REGISTRATION_CONFIRMED',paymentStatus:'PAYMENT_SUCCESS',amountPaise:100},paymentOnHold:false,paymentMode:'live'}}});
    api.post=async path=>{assert.equal(path,'/public/talent/registrations/'+id+'/credentials');return {data:{data:{credentials:{registrationId:id,password:'SyntheticPaidPassword'}}}};};
    render(React.createElement(MemoryRouter,{initialEntries:['/talent-search/status/'+id+'#token='+token]},React.createElement(Routes,null,React.createElement(Route,{path:'/talent-search/status/:registrationId',element:React.createElement(Status)}))));
    assert.equal((await screen.findByLabelText('Your password')).value,'SyntheticPaidPassword');assert.ok(screen.getByRole('heading',{name:'Registration confirmed'}));assert.ok(screen.getByText(id));assert.match(screen.getByRole('link',{name:'Change your password'}).getAttribute('href'),/view=change-password/);assert.equal(screen.queryByLabelText('Current password'),null);assert.equal(screen.queryByRole('heading',{name:'Registration details'}),null);assert.equal(screen.queryByRole('heading',{name:'Student login email'}),null);assert.equal(screen.queryByRole('button',{name:/Pay.*securely/}),null);assert.ok(!JSON.stringify({...sessionStorage}).includes('SyntheticPaidPassword'));cleanup();
  });
  await t.test('malformed announcements cannot crash the homepage and invalid items are ignored',async()=>{
    const {Announcements}=await server.ssrLoadModule('/src/components/WebsiteExtras.jsx');let calls=0;
    api.get=async()=>{calls++;return {data:{data:{items:[null,{title:{bad:true},message:'invalid'},{_id:'synthetic',title:'Valid update',message:'Valid announcement'}]}}};};
    render(React.createElement(Announcements));await screen.findByText('Valid announcement');assert.equal(screen.queryByText('invalid'),null);cleanup();
    api.get=async()=>{calls++;return {data:{data:{}}};};render(React.createElement(Announcements));await waitFor(()=>assert.equal(calls,2));assert.equal(screen.queryByRole('heading',{name:'Latest Announcements'}),null);cleanup();
  });
  await t.test('password change validates confirmation and returns the rotated session without storing a password',async()=>{
    const {default:PasswordChange}=await server.ssrLoadModule('/src/components/StudentPasswordChange.jsx');
    const id='BKG-000001',raw='a'.repeat(43),nextToken='new.synthetic.student.session';let writes=0,changedToken;
    api.post=async(path,body,options)=>{writes++;assert.equal(path,'/public/talent/registrations/'+id+'/change-password');assert.equal(options.headers['X-Registration-Token'],raw);assert.equal(body.newPassword,'NewChosenPassword');return {data:{data:{accessToken:nextToken}}};};
    render(React.createElement(MemoryRouter,null,React.createElement(PasswordChange,{registrationId:id,token:raw,onChanged:token=>{changedToken=token;}})));
    fireEvent.change(screen.getByLabelText('Current password'),{target:{value:'InitialOnlyPassword'}});fireEvent.change(screen.getByLabelText('New password'),{target:{value:'NewChosenPassword'}});fireEvent.change(screen.getByLabelText('Confirm new password'),{target:{value:'DifferentPassword'}});fireEvent.click(screen.getByRole('button',{name:'Change password',exact:true}));await screen.findByText('New passwords do not match.');assert.equal(writes,0);
    fireEvent.change(screen.getByLabelText('Confirm new password'),{target:{value:'NewChosenPassword'}});fireEvent.click(screen.getByRole('button',{name:'Change password',exact:true}));await waitFor(()=>assert.equal(changedToken,nextToken));assert.equal(writes,1);assert.equal(screen.getByLabelText('Current password').value,'');assert.equal(screen.getByLabelText('New password').value,'');assert.ok(!JSON.stringify({...sessionStorage}).includes('NewChosenPassword'));cleanup();
  });
  await t.test('password setup checks confirmation and opens the student session only after server acceptance',async()=>{
    const {default:PasswordSetup}=await server.ssrLoadModule('/src/pages/TalentPasswordSetupPage.jsx');
    render(React.createElement(MemoryRouter,{initialEntries:['/talent-search/password-setup#registrationId=BKG-TSE-11111111111111&token='+'a'.repeat(43)]},React.createElement(Routes,null,React.createElement(Route,{path:'/talent-search/password-setup',element:React.createElement(PasswordSetup)}),React.createElement(Route,{path:'/talent-search/status/:id',element:React.createElement('p',null,'Password setup completed')}))));
    fireEvent.change(screen.getByLabelText('New password'),{target:{value:'SyntheticSetupPassword'}});fireEvent.change(screen.getByLabelText('Confirm new password'),{target:{value:'DifferentSetupPassword'}});
    let requests=0;api.post=async(path,body)=>{requests++;assert.equal(path,'/public/talent/password-setup');assert.equal(body.token,'a'.repeat(43));return {data:{data:{registrationId:body.registrationId,accessToken:'synthetic.setup.session'}}};};
    fireEvent.click(screen.getByRole('button',{name:'Set password & sign in'}));await screen.findByRole('alert');assert.equal(requests,0);
    fireEvent.change(screen.getByLabelText('Confirm new password'),{target:{value:'SyntheticSetupPassword'}});fireEvent.click(screen.getByRole('button',{name:'Set password & sign in'}));await screen.findByText('Password setup completed');assert.equal(requests,1);cleanup();
  });
  await t.test('cancelled checkout preserves saved registration and does not claim payment success',async()=>{
    let verified=false,busy=false,notice='',calls=[];
    api.post=async path=>{calls.push(path);return {data:{data:{order:{id:'order_Test1234',amount:10000},keyId:'rzp_test_test',schoolName:'Test School'}}};};
    window.Razorpay=class{constructor(options){this.options=options;}on(){}open(){this.options.modal.ondismiss();}};
    await service.openTalentCheckout({registrationId:'BKG-TSE-11111111111111',profile:{name:'Test',email:'test@example.test',mobile:'9826763101'}},'a'.repeat(43),{onVerified:()=>{verified=true;},onBusy:value=>{busy=value;},onMessage:value=>{notice=value;}});
    assert.equal(verified,false);assert.equal(busy,false);assert.equal(calls.length,1);assert.match(notice,/Checkout closed/);
  });
  await t.test('a success callback rejected by the server never becomes a confirmed registration',async()=>{
    let verified=false,notice='';
    api.post=async path=>{if(path.endsWith('/verify'))throw {response:{data:{error:{message:'Payment could not be verified'}}}};return {data:{data:{order:{id:'order_Test1234',amount:10000},keyId:'rzp_test_test',schoolName:'Test School'}}};};
    window.Razorpay=class{constructor(options){this.options=options;}on(){}open(){this.options.handler({razorpay_order_id:'order_Test1234',razorpay_payment_id:'pay_Fake1234',razorpay_signature:'invalid'});}};
    await service.openTalentCheckout({registrationId:'BKG-TSE-11111111111111',profile:{name:'Test',email:'test@example.test',mobile:'9826763101'}},'a'.repeat(43),{onVerified:()=>{verified=true;},onMessage:value=>{notice=value;}});await waitFor(()=>assert.match(notice,/could not be verified/));assert.equal(verified,false);
  });
  await t.test('callback requests show success only for a confirmed save and retain fields on failure',async()=>{
    const {EnquiryForm}=await server.ssrLoadModule('/src/components/WebsiteExtras.jsx');
    render(React.createElement(EnquiryForm));
    const fill=()=>{fireEvent.change(screen.getByLabelText('Your name'),{target:{value:'Callback test'}});fireEvent.change(screen.getByLabelText('Mobile number'),{target:{value:'9000000000'}});fireEvent.change(screen.getByLabelText('How can we help?'),{target:{value:'Integration-only callback request'}});};
    api.post=async(path,body)=>{assert.equal(path,'/public/enquiries');assert.equal(body.message,'Integration-only callback request');return {data:{data:{id:'a'.repeat(24)}}};};
    fill();fireEvent.click(screen.getByRole('button',{name:'Send enquiry'}));await screen.findByText('Thank you. Our team will contact you soon.');assert.equal(screen.getByLabelText('Your name').value,'');
    api.post=async()=>({data:'unexpected proxy HTML'});fill();fireEvent.click(screen.getByRole('button',{name:'Send enquiry'}));await screen.findByRole('alert');assert.equal(screen.getByLabelText('Your name').value,'Callback test');assert.equal(screen.queryByText('Thank you. Our team will contact you soon.'),null);cleanup();
  });

});
