import {pageSeo,publicPages,siteOrigin} from '../src/seo.js';
const escape=value=>value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function seoHead(path){
  const {title,description,url,robots}=pageSeo(path);
  return `<title>${escape(title)}</title>
    <meta name="description" content="${escape(description)}" />
    <meta name="robots" content="${robots}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:site_name" content="BKG Classes" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${escape(title)}" />
    <meta property="og:description" content="${escape(description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${siteOrigin}/assets/logo.png" />
    <meta name="twitter:card" content="summary" />`;
}
export function publicSeo(){return {
  name:'public-page-seo',
  transformIndexHtml:{order:'pre',handler:html=>html.replace('</head>',seoHead('/')+'\n</head>')},
  generateBundle:{order:'post',handler(_,bundle){
    const home=bundle['index.html'];
    if(!home||home.type!=='asset')throw new Error('Built homepage is missing');
    for(const path of Object.keys(publicPages).filter(path=>path!=='/')){
      const source=String(home.source).replace(seoHead('/'),seoHead(path));
      this.emitFile({type:'asset',fileName:path.slice(1)+'/index.html',source});
    }
    const urls=Object.keys(publicPages).map(path=>`  <url><loc>${siteOrigin}${path}</loc></url>`).join('\n');
    this.emitFile({type:'asset',fileName:'sitemap.xml',source:`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`});
    this.emitFile({type:'asset',fileName:'robots.txt',source:`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${siteOrigin}/sitemap.xml\n`});
  }},
};}
