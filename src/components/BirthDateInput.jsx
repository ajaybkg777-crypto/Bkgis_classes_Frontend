import { useEffect,useRef,useState } from 'react';

const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
export default function BirthDateInput({value,onChange,invalid,errorId}){
  const initial=value?value.split('-'):['','',''];
  const [parts,setParts]=useState({day:initial[2],month:initial[1],year:initial[0]});
  const dayInput=useRef(null),yearInput=useRef(null),currentYear=new Date().getUTCFullYear();
  const {day,month,year}=parts;
  const daysInMonth=month&&year?new Date(Date.UTC(Number(year),Number(month),0)).getUTCDate():31;
  const complete=!!(day&&month&&year&&year.length===4);
  const iso=complete?`${year}-${month}-${day.padStart(2,'0')}`:'';
  const valid=complete&&Number(year)>=1900&&Number(year)<=currentYear&&Number(day)>=1&&Number(day)<=daysInMonth&&iso<new Date().toISOString().slice(0,10);
  useEffect(()=>{
    dayInput.current?.setCustomValidity(complete&&!valid?'Enter a valid past date of birth.':'');
    yearInput.current?.setCustomValidity(year&&year.length!==4?'Enter the four-digit birth year.':'');
  },[complete,valid,year]);
  function update(key,value){
    const next={...parts,[key]:value};setParts(next);
    const {day,month,year}=next,date=day&&month&&year.length===4?`${year}-${month}-${day.padStart(2,'0')}`:'';
    onChange({target:{value:date}});
  }
  return <fieldset className="talent-birth-date" aria-describedby={['birth-date-help',errorId].filter(Boolean).join(' ')}>
    <legend>Date of birth <span aria-hidden="true">*</span></legend>
    <div className="talent-birth-date-parts">
      <label>Day<input ref={dayInput} aria-label="Birth day" type="number" inputMode="numeric" min="1" max={daysInMonth} placeholder="DD" required value={day} autoComplete="bday-day" aria-invalid={invalid||!!(complete&&!valid)} onChange={e=>update('day',e.target.value)}/></label>
      <label>Month<select aria-label="Birth month" required value={month} autoComplete="bday-month" onChange={e=>update('month',e.target.value)}><option value="">Month</option>{months.map((name,index)=><option key={name} value={String(index+1).padStart(2,'0')}>{name}</option>)}</select></label>
      <label>Year<input ref={yearInput} aria-label="Birth year" type="number" inputMode="numeric" min="1900" max={currentYear} placeholder="YYYY" required value={year} autoComplete="bday-year" aria-invalid={invalid} onChange={e=>update('year',e.target.value)} /></label>
    </div>
    <small id="birth-date-help" className="talent-input-help">Enter the day and four-digit year, then choose the month.</small>
    {errorId&&<small id={errorId} className="talent-field-error">Enter a valid past date of birth.</small>}
  </fieldset>;
}
