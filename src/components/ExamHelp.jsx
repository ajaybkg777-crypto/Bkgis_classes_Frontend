import { FaWhatsapp } from 'react-icons/fa';
export default function ExamHelp(){
  return <aside className="talent-exam-help" aria-label="Exam and registration help">Need help with the exam or filling the form? <a href="tel:9203171375">Call 9203171375</a> <a href="https://wa.me/919203171375?text=Hello%2C%20I%20need%20help%20with%20the%20BKG%20Talent%20Search%20registration." target="_blank" rel="noopener noreferrer" className="talent-whatsapp-link"><FaWhatsapp size={20} aria-hidden="true"/>WhatsApp help</a></aside>;
}
