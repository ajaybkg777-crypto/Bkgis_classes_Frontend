import { Link } from 'react-router-dom';
import { ArrowUpRight,GraduationCap } from 'lucide-react';
export function TalentCta({onClick,className=''}){return <Link to="/talent-search" onClick={onClick} className={'talent-cta '+className}>BKG Talent Search Exam <span>Register Now</span><ArrowUpRight size={17}/></Link>;}
export function TalentBanner(){return <aside className="talent-banner"><div className="talent-banner-inner"><GraduationCap size={30}/><div><strong>BKG Talent Search Examination</strong><p>For Classes 4 to 12. View examination details and registration.</p></div><TalentCta/></div></aside>;}
