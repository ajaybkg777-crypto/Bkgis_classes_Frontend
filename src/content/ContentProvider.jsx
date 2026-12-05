import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
const Context = createContext({});
const cacheKey='bkg-public-site-v1';
function cachedPublicContent(){try{const value=JSON.parse(localStorage.getItem(cacheKey)||'null');return value&&typeof value==='object'&&!Array.isArray(value)?value:null;}catch{return null;}}
export function ContentProvider({ children }) {
  const [content, setContent] = useState(cachedPublicContent), [error, setError] = useState(false), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    const load = () => api.get('/public/site').then(({ data }) => { const sections=data?.data?.sections;if(!sections||typeof sections!=='object'||Array.isArray(sections))throw new Error('Invalid website content');if (active) { setContent(sections); setError(false);try{localStorage.setItem(cacheKey,JSON.stringify(sections));}catch{/* Public content remains available when browser storage is full or disabled. */} } }).catch(() => { if (active) setError(true); });
    load(); const timer = setInterval(load, 30000); window.addEventListener('focus', load);
    return () => { active = false; clearInterval(timer); window.removeEventListener('focus', load); };
  }, [attempt]);
  if (!content&&!error) return <main style={{ padding: 70, textAlign: 'center' }} role="status"><h1>BKG Classes</h1><p>Loading website...</p></main>;
  return <Context.Provider value={content||{}}>{children}{error&&<aside className="website-service-notice" role="status"><p>Live updates and online services are temporarily unavailable. Please use our contact details for assistance.</p><button type="button" onClick={()=>setAttempt(n=>n+1)}>Reconnect</button></aside>}</Context.Provider>;
}
export function useContent(section) {
  const all = useContext(Context);
  return (key, fallback) => {
    const value = all[section]?.[key];
    if (value === undefined) return fallback;
    if (Array.isArray(value)) return value.map((item, index) => item && typeof item === 'object' && !Array.isArray(item) ? { ...(fallback[index] || fallback[0]), ...item } : item);
    if (typeof fallback === 'string' && fallback.startsWith(' ') && fallback.endsWith(' ')) return ' ' + value + ' ';
    return value;
  };
}
