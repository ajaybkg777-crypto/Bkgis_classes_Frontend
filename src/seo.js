export const siteOrigin='https://www.bkgclasses.in';
export const publicPages={
  '/':{title:'BKG Classes Khargone | JEE, NEET & School Coaching',description:'BKG Classes in Khargone, Madhya Pradesh offers coaching for school exams, JEE, NEET and foundation learning. Explore courses, faculty and contact details.'},
  '/about':{title:'About BKG Classes | Coaching Institute in Khargone',description:'Learn about BKG Classes in Khargone and our approach to strong concepts, disciplined study and preparation for school exams, JEE and NEET.'},
  '/courses':{title:'Courses | JEE, NEET & Foundation Coaching | BKG Classes',description:'Explore BKG Classes coaching courses for school exams, JEE, NEET and foundation learning in Khargone, Madhya Pradesh.'},
  '/results':{title:'Student Results | BKG Classes Khargone',description:'Explore student results and achievements at BKG Classes, Khargone.'},
  '/faculty':{title:'Our Faculty | BKG Classes Khargone',description:'Meet the teaching team at BKG Classes in Khargone for school exams, JEE, NEET and foundation learning.'},
  '/contact':{title:'Contact BKG Classes | Khargone, Madhya Pradesh',description:'Contact BKG Classes in Khargone for course information, coaching enquiries and guidance on school exams, JEE and NEET preparation.'},
  '/talent-search':{title:'BKG Talent Search Examination | BKG Classes Khargone',description:'Read BKG Talent Search Examination information, eligibility and registration details. Register online through the official BKG Classes website.'},
};
export function pageSeo(pathname){
  const path=pathname.length>1?pathname.replace(/\/+$/,''):pathname;
  return publicPages[path]?{...publicPages[path],url:siteOrigin+path,robots:'index, follow, max-image-preview:large'}:{title:'Student Portal | BKG Classes',description:'BKG Classes student registration and payment portal.',url:siteOrigin+path,robots:'noindex, follow'};
}
