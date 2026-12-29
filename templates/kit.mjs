// Shared parts for every page made from a template: head, header, footer, videos, reviews, buttons and icons.
// Video References and Written References can be switched off per page: showVideos:false / showReviews:false in the page's data (a tick box in wp-admin later).
// R is the way back to the site root ("../" one level down, "../../" two levels down).
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const SITE='https://keeptravelling.vercel.app/';
const part=n=>fs.readFileSync(path.join(ROOT,'templates/parts',n+'.html'),'utf8');
const fill=(s,o)=>s.replace(/\{\{(\w+)\}\}/g,(_,k)=>o[k]??'');
export const esc=s=>String(s??'').replace(/&(?!\w+;|#\d+;)/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const icon={out:ic('M7 17L17 7M8.500 7H17v8.500'),prev:ic('M19 12H5M11 6l-6 6 6 6'),next:ic('M5 12h14M13 6l6 6-6 6'),close:ic('M6 6l12 12M18 6L6 18'),play:ic('M8 5.5v13l11-6.500z')};
// label without its arrow; cls: "", "btn-ink"
export const btn=(label,href,cls='')=>`<a class="btn${cls?' '+cls:''}" href="${href}"><span>${esc(label)}</span><i>${icon.out}</i></a>`;
export const arw=(dir,label)=>`<button class="arw" type="button" data-dir="${dir}" aria-label="${esc(label)}">${dir<0?icon.prev:icon.next}</button>`;
export const videos=(R,h='Video References',p='Happy clients talk about their Keep Travelling experience',show=true)=>show===false?'':fill(part('videos'),{R,H:esc(h),P:esc(p)});
// Breadcrumbs: trail is [['Tours','tours/'],['12 Nights Botswana']], the last one is the page itself. Home comes first by itself.
// nav goes after the page's hero (where the template writes <!--crumbs-->), ld goes in the head for Google.
export const crumbs=(R,trail)=>{const all=[['Home','']].concat(trail);
  const nav=`<nav class="crumbs" aria-label="Breadcrumb"><ol>${all.map(([n,h],i)=>i<all.length-1?`<li><a href="${R}${h}">${esc(n)}</a></li>`:`<li><span aria-current="page">${esc(n)}</span></li>`).join('')}</ol></nav>`;
  const ld=`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:all.map(([n,h],i)=>({'@type':'ListItem',position:i+1,name:n,...(i<all.length-1||h!==undefined?{item:SITE+(h??'')}:{})}))})}</script>`;
  return{nav,ld}};
// questions and answers in the form Google and the AI search tools read: qs = [{q, a}], the answer may hold HTML
const bare=h=>String(h||'').replace(/<\/(p|li|h\d)>/g,' ').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();
export const faqLd=qs=>{const on=(qs||[]).filter(x=>bare(x.a));return on.length?`<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity:on.map(x=>({'@type':'Question',name:bare(x.q),acceptedAnswer:{'@type':'Answer',text:bare(x.a)}}))}).replace(/</g,'\\u003c')}</script>`:''};
// all questions of the FAQs page, and the short list of them on a tour or a property.
// pick = ids of questions from the FAQs page ("visa") and / or questions of this page alone ({q, a}). None = no section.
// Only the page's own questions go to Google from here, the shared ones are already marked up on the FAQs page
export const FAQS=JSON.parse(fs.readFileSync(path.join(ROOT,'templates/data/faqs.json'),'utf8'));
const picked=l=>(l||[]).map(x=>typeof x==='string'?FAQS.find(f=>f.id===x):x).filter(Boolean);
export const faqs=(R,l)=>{const q=picked(l);return q.length?`<section class="sec fqs"><div class="fqs-h"><h2>FAQs</h2>${btn('See All FAQs',R+'faqs/')}</div><div class="fqs-l">${q.map(x=>`<details><summary><h3>${esc(x.q)}</h3>${ic('M6 9l6 6 6-6')}</summary><div><p>${esc(x.a)}</p></div></details>`).join('')}</div></section>`:''};
export const ownFaqLd=l=>faqLd((l||[]).filter(x=>typeof x!=='string'));
// every question of a text box that uses Details blocks
export const details=h=>[...String(h||'').matchAll(/<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map(m=>({q:m[1].replace(/<[^>]+>/g,'').trim(),a:m[2].trim()}));
export const reviews=(R,h='Written References',p='Traceable references to know that you are dealing with a 100% reputable company',show=true)=>show===false?'':fill(part('reviews'),{R,H:esc(h),P:esc(p)});
/* page({path:'tours/12-nights-botswana/',title,desc,og:'og-x.jpg',ogAlt,css:['tour.css'],js:['tour.js'],main:R=>'...',active:'tours'}) writes <path>index.html */
export function page(o,outRoot=ROOT){
  const R='../'.repeat(o.path.split('/').filter(Boolean).length);
  let head=fill(part('header'),{R}).replaceAll(`href="${R}${o.path}"`,'href="./" aria-current="page"');
  if(o.active)head=head.replaceAll(`href="${R}${o.active}/"`,`href="${R}${o.active}/" aria-current="true"`);
  let foot=fill(part('footer'),{R}).replaceAll(`href="${R}${o.path}"`,'href="./" aria-current="page"');
  const t=esc(o.title),d=esc(o.desc),og=`${SITE}assets/img/${o.og||'og-image.jpg'}`;
  const html=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t}</title>
<meta name="description" content="${d}">
<link rel="icon" href="${R}favicon.ico" sizes="32x32">
<link rel="icon" href="${R}assets/img/favicon.png" type="image/png" sizes="512x512">
<link rel="apple-touch-icon" href="${R}assets/img/apple-touch-icon.png">
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Keep Travelling">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:url" content="${SITE}${o.path}">
<meta property="og:image" content="${og}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(o.ogAlt||o.title)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${R}assets/fonts/museo-300.otf" as="font" type="font/otf" crossorigin>
<link rel="preload" href="${R}assets/fonts/museo-700.otf" as="font" type="font/otf" crossorigin>
${o.crumbs?crumbs(R,o.crumbs).ld:''}${o.ld?`\n${o.ld}`:''}
${['style.css','tours.css','destinations.css',...(o.css||[])].map(c=>`<link rel="stylesheet" href="${R}assets/css/${c}">`).join('\n')}
<script>document.documentElement.className='js'</script>
</head>
<body>
${head}
<main id="content">
${o.crumbs?o.main(R).replace('<!--crumbs-->',crumbs(R,o.crumbs).nav):o.main(R)}
</main>

${foot}
${[...(o.js||[]),'main.js'].map(c=>`<script src="${R}assets/js/${c}"></script>`).join('\n')}
</body></html>
`;
  const f=path.join(outRoot,o.path,'index.html');fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,html);return f}
export const data=f=>JSON.parse(fs.readFileSync(path.join(ROOT,'templates/data',f),'utf8'));
// One normal WordPress text box feeds a whole page. These read it.
// plain lines become paragraphs (a blank line between them), {R} = way to the site root
export const text=(t,R='')=>(/<(p|ul|ol|h\d|details)\b/.test(t||'')?t:(t||'').split(/\n\s*\n/).filter(x=>x.trim()).map(x=>`<p>${x.trim()}</p>`).join('\n')).replace(/&(?!#?\w+;)/g,'&amp;').replaceAll('{R}',R).replace(/<img /g,'<img loading="lazy" ');
// cut at every heading of one size: [{head, body}], the first one is what stands before any heading
export const parts=(h,n)=>h.split(new RegExp(`(?=<h${n}\\b)`)).map(x=>{const m=new RegExp(`^<h${n}[^>]*>([\\s\\S]*?)</h${n}>`).exec(x);return{head:m?m[1].replace(/<[^>]+>/g,'').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu,'').trim():'',body:(m?x.slice(m[0].length):x).trim()}}).filter(x=>x.head||x.body);
// the blocks in order: paragraphs, lists, pictures, questions
export const blocks=h=>(h.match(/<figure\b[\s\S]*?<\/figure>|<(p|ul|ol|details|blockquote|h\d)\b[\s\S]*?<\/\1>|<img[^>]*>/g)||[]).map(x=>/^<p[^>]*>\s*<img/.test(x)||/^<figure/.test(x)?(/<img[^>]*>/.exec(x)||[''])[0]:x).filter(Boolean);
export const isImg=x=>/^<img/.test(x);
// first picture, and the rest without it
export const photo=h=>{const b=blocks(h),i=b.findIndex(isImg);return[i<0?'':b[i],b.filter((x,j)=>j!==i).join('\n')]};
// a list, or lines typed one under the other, as single items
export const items=h=>(/<li\b/.test(h)?[...h.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map(m=>m[1]):h.split(/<br\s*\/?>|<\/p>/).map(x=>x.replace(/<p[^>]*>/g,''))).map(x=>x.trim()).filter(Boolean);
export const rows=t=>(t||'').split('\n').map(x=>x.trim()).filter(Boolean);
