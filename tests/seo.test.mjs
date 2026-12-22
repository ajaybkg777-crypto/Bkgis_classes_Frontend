import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'vite';
import {JSDOM} from 'jsdom';
import {pageSeo,publicPages,siteOrigin} from '../src/seo.js';
const result=await build({logLevel:'silent',build:{write:false}});
const files=new Map(result.output.filter(file=>file.type==='asset').map(file=>[file.fileName,String(file.source)]));

test('built public pages expose their own canonical and metadata before JavaScript runs',async()=>{
  for(const [path,seo] of Object.entries(publicPages)){
    const file=path==='/'?'index.html':path.slice(1)+'/index.html';
    const html=files.get(file);assert.ok(html,file);
    const dom=new JSDOM(html),doc=dom.window.document;
    assert.equal(doc.title,seo.title,path);
    assert.equal(doc.querySelector('meta[name="description"]').content,seo.description,path);
    assert.equal(doc.querySelector('link[rel="canonical"]').href,siteOrigin+path,path);
    assert.match(doc.querySelector('meta[name="robots"]').content,/^index,/);
    assert.ok(doc.querySelector('script[type="module"][src^="/assets/"]'),path);
    assert.doesNotMatch(html,/bkgis\.in|CBSE school/i);
    dom.window.close();
  }
});
test('crawler files list only public pages and private portal routes stay noindex',async()=>{
  const xml=files.get('sitemap.xml');assert.ok(xml);
  const dom=new JSDOM(xml,{contentType:'text/xml'});
  assert.deepEqual([...dom.window.document.querySelectorAll('loc')].map(node=>node.textContent),Object.keys(publicPages).map(path=>siteOrigin+path));
  dom.window.close();
  const robots=files.get('robots.txt');assert.ok(robots);
  assert.match(robots,/User-agent: \*/);
  assert.ok(robots.includes('Sitemap: '+siteOrigin+'/sitemap.xml'));
  for(const path of ['/talent-search/login','/talent-search/status/BKG-000001','/talent-search/password-setup','/unknown'])assert.equal(pageSeo(path).robots,'noindex, follow');
});
