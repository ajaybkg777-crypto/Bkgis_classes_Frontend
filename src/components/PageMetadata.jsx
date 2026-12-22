import {useLayoutEffect} from 'react';
import {useLocation} from 'react-router-dom';
import {pageSeo} from '../seo';
export default function PageMetadata(){
  const {pathname}=useLocation();
  useLayoutEffect(()=>{
    const seo=pageSeo(pathname);
    document.title=seo.title;
    for(const [selector,value] of [
      ['meta[name="description"]',seo.description],['meta[name="robots"]',seo.robots],
      ['meta[property="og:title"]',seo.title],['meta[property="og:description"]',seo.description],['meta[property="og:url"]',seo.url],
    ])document.querySelector(selector)?.setAttribute('content',value);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href',seo.url);
  },[pathname]);
  return null;
}
