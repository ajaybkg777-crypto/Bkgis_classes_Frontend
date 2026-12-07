export default function BirthDateInput({value,onChange,invalid,errorId}){
  const yesterday=new Date();yesterday.setUTCDate(yesterday.getUTCDate()-1);
  return <label className="talent-birth-date">Date of birth <span aria-hidden="true">*</span>
    <input type="date" required value={value} onChange={onChange} autoComplete="bday" min="1900-01-01" max={yesterday.toISOString().slice(0,10)} aria-invalid={invalid} aria-describedby={['birth-date-help',errorId].filter(Boolean).join(' ')}/>
    <small id="birth-date-help" className="talent-input-help">Type your birth date or select it from the calendar.</small>
    {errorId&&<small id={errorId} className="talent-field-error">Enter a valid past date of birth.</small>}
  </label>;
}
