import { useRef } from 'react';
import { CalendarDays } from 'lucide-react';

export default function BirthDateInput({value,onChange,invalid,errorId}){
  const input=useRef(null);
  const yesterday=new Date();yesterday.setUTCDate(yesterday.getUTCDate()-1);
  function openCalendar(event){
    event.preventDefault();
    input.current?.focus();
    try{input.current?.showPicker?.();}catch{/* Keep keyboard entry available when the browser cannot open a picker. */}
  }
  return <>
    <div className="talent-birth-date">
      <input ref={input} type="date" required value={value} onChange={onChange} autoComplete="bday" min="1900-01-01" max={yesterday.toISOString().slice(0,10)} aria-invalid={invalid} aria-describedby={['birth-date-help',errorId].filter(Boolean).join(' ')}/>
      <button type="button" aria-label="Open birth date calendar" onClick={openCalendar}><CalendarDays size={20} aria-hidden="true"/></button>
    </div>
    <small id="birth-date-help" className="talent-input-help">Type your birth date or use the calendar. Select the month and year to find your date faster.</small>
  </>;
}
