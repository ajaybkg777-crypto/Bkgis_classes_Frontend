import { createContext, useContext, useEffect, useState, useRef } from 'react';
import { api } from '../services/api';
import { createPublicContentSync } from '../services/publicContentSync';
const Context = createContext({});
const cacheKey='bkg-public-site-v1';
function cachedPublicContent(){try{const value=JSON.parse(localStorage.getItem(cacheKey)||'null');return value&&typeof value==='object'&&!Array.isArray(value)?value:null;}catch{return null;}}
export function ContentProvider({ children }) {
  const [content,setContent]=useState(cachedPublicContent),[unavailable,setUnavailable]=useState(false);
  const syncRef=useRef(null);
  useEffect(()=>{
    const sync=createPublicContentSync({
      fetchContent:async options=>{const {data}=await api.get('/public/site',options);return data?.data?.sections;},
      onContent:sections=>{setContent(sections);try{localStorage.setItem(cacheKey,JSON.stringify(sections));}catch{/* Keep the public page usable when browser storage is full. */}},
      onUnavailable:setUnavailable,
    });
    syncRef.current=sync;
    const focus=()=>sync.refresh(),online=()=>sync.refresh(true);
    sync.refresh(true);window.addEventListener('focus',focus);window.addEventListener('online',online);
    return()=>{sync.dispose();syncRef.current=null;window.removeEventListener('focus',focus);window.removeEventListener('online',online);};
  },[]);
  return <Context.Provider value={content||{}}>{children}{unavailable&&<aside className="website-service-notice" role="status"><p>Website updates are temporarily delayed. Retrying automatically.</p><button type="button" onClick={()=>syncRef.current?.refresh(true)}>Try now</button></aside>}</Context.Provider>;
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
