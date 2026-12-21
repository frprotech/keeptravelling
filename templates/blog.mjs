/* One blog post, built so that it can move to WordPress as it is.
   Around the article the theme needs only what every post has: title, author, date, featured image.
   The article itself (.entry-content) is exactly what the default block editor writes: paragraph, heading, list, quote, image,
   gallery, button, embed, table. No class or field has to be set by hand. The list of contents is made by post.js from the H2 headings.

   data/blog/<slug>.json, written by templates/import-post.py:
   title, metaTitle, desc   as on the client's page
   date      "2026-12-09"                     author   optional
   lead      {src,w,h,alt}                    the featured image (the one he makes in Canva each week, also on the blog list card), shown
                                              as its own header picture under the title, since it carries words. src counts from the site root
   body      list of blocks, x is text with inline html (links, bold):
             {t:"p",x} {t:"h2",x} {t:"h3",x} {t:"ul",x:[..]} {t:"ol",x:[..]} {t:"quote",x} {t:"cta",x,href}
             {t:"img",src,w,h,alt}            two or more in a row become a gallery
             {t:"pod",u}                      Buzzsprout episode, the client's small player
   og        optional, file name in assets/img for the share picture */
import fs from 'node:fs';import path from 'node:path';
import {page,esc,videos,reviews,ROOT} from './kit.mjs';
const SITE='keeptravelling.africa',LOCAL=['','tours/','destinations/','activity/','properties/','podcast/','blog/','contact-us/','about-us/','faqs/','privately-guided/','tours/12-nights-botswana/','destinations/botswana/','activity/african-safari-holidays/','blog/felinefields/'];
const MOVED={'why-keep-travelling-africa/':'about-us/','enquire-now/':'contact-us/'};
// an address on the client's site becomes our own page when we have it
const to=(R,h)=>{const u=h.replace(/&amp;/g,'&');if(/^(mailto|tel):|^#/.test(u))return h;let x;try{x=new URL(u,`https://${SITE}/`)}catch{return h}
  if(x.hostname.replace(/^www\./,'')!==SITE)return h;
  let p=x.pathname.slice(1);if(p&&!p.endsWith('/')&&!/\.\w+$/.test(p))p+='/';p=MOVED[p]??p;
  const own=LOCAL.includes(p)||/^(tours|destinations|activity|blog)\/[\w-]+\/$/.test(p)&&fs.existsSync(path.join(ROOT,'templates/data',p.slice(0,-1)+'.json'));
  return own?esc((R+p||'./')+x.search+x.hash):esc(`https://${SITE}/${p}${x.search}${x.hash}`)};
const day=d=>{const[y,m,n]=d.split('-').map(Number);return `${n} ${['January','February','March','April','May','June','July','August','September','October','November','December'][m-1]} ${y}`};

export function build(d,outRoot){
  const main=R=>{
    const rich=x=>x.replace(/<a href="([^"]*)"/g,(_,h)=>`<a href="${to(R,h)}"`);
    const img=(b,lazy=true)=>{if(!b.w||!b.h)throw Error(`${d.slug}: ${b.src} needs w and h`);return `<img src="${R}${esc(b.src)}" alt="${esc(b.alt)}" width="${b.w}" height="${b.h}"${lazy?' loading="lazy"':' fetchpriority="high"'}>`};
    const fig=b=>`<figure class="wp-block-image size-full">${img(b)}</figure>`;
    const list=d.body||[];let o='';
    for(let i=0;i<list.length;i++){const b=list[i];switch(b.t){
      case'h2':o+=`<h2 class="wp-block-heading">${rich(b.x)}</h2>\n\n`;break;
      case'h3':o+=`<h3 class="wp-block-heading">${rich(b.x)}</h3>\n\n`;break;
      case'ul':case'ol':o+=`<${b.t} class="wp-block-list">${b.x.map(l=>`<li>${rich(l)}</li>`).join('')}</${b.t}>\n\n`;break;
      case'quote':o+=`<blockquote class="wp-block-quote"><p>${rich(b.x)}</p></blockquote>\n\n`;break;
      case'cta':o+=`<div class="wp-block-buttons"><div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="${to(R,b.href)}">${esc(b.x)}</a></div></div>\n\n`;break;
      case'pod':o+=`<iframe src="${esc(b.u)}?client_source=small_player&amp;iframe=true" title="Podcast episode" loading="lazy" width="100%" height="200"></iframe>\n\n`;break;
      case'img':{const run=[b];while(list[i+1]?.t==='img')run.push(list[++i]);
        o+=run.length<2?fig(b)+'\n\n':`<figure class="wp-block-gallery has-nested-images columns-default is-cropped">${run.map(fig).join('')}</figure>\n\n`;break}
      default:if(b.x)o+=`<p>${rich(b.x)}</p>\n\n`}}
    return `<article class="p1${d.lead?'':' p1-nl'}">
<header class="p1-h">
  <!--crumbs-->
  <h1>${esc(d.title)}</h1>
  <p class="p1-by">${d.author?`<b>${esc(d.author)}</b> `:''}${d.date?`<time datetime="${d.date}">${day(d.date)}</time>`:''}</p>
</header>
${d.lead?`<figure class="p1-lead">${img(d.lead,false)}</figure>\n`:''}<div class="p1-b"><aside></aside>
<div class="entry-content">
${o.trim()}
</div></div>
</article>


${videos(R,undefined,undefined,d.showVideos)}

${reviews(R,undefined,undefined,d.showReviews)}`};
  return page({crumbs:[['Blog','blog/'],[d.title,`blog/${d.slug}/`]],path:`blog/${d.slug}/`,title:d.metaTitle||d.title,desc:d.desc,og:d.og||'og-blog.jpg',ogAlt:d.title,css:['post.css'],js:['post.js'],active:'blog',main},outRoot)}
