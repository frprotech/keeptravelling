/* One property on its own page: properties/<slug>/. A new property = one new file templates/data/properties/<slug>.json, then: node templates/build.mjs properties
   In WordPress this is one post type "Property"; every field is something you type, upload or pick. An empty one disappears.
   title, desc   browser title and description            og, ogAlt   share picture (assets/img/..), optional
   name          the property                             country, countryPage   its country and the page the country links to
   photo         the main picture {src,w,h,alt}
   content       one normal WordPress text box. Heading 2 = a part, one picture under it is optional.
                 A part made of lines that begin with an italic label ("LAUNDRY SERVICE – Daily, ...") becomes a tidy list by itself
   gallery       more pictures, any number                tours       the tours that stay here: {name, price, href, photo}
   faqs          questions for this property: ids from templates/data/faqs.json and / or its own {q, a}
   showVideos, showReviews   tick boxes for Video References and Written References */
import {page,esc,btn,icon,videos,reviews,text,parts,photo,faqs,ownFaqLd} from './kit.mjs';
const img=(R,p,o='loading="lazy"')=>`<img src="${R}${p.src}" alt="${esc(p.alt)}" width="${p.w}" height="${p.h}" ${o}>`;
const to=(R,h)=>/^https?:/.test(h)?h:R+h;
// "<em>LABEL</em> – words" on every line
const specs=h=>{const l=h.replace(/<\/?p[^>]*>/g,'\n').split(/<br\s*\/?>|\n/).map(x=>x.trim()).filter(Boolean).map(x=>/^<em>([\s\S]+?)<\/em>\s*[–—:-]\s*([\s\S]+)$/.exec(x));return l.length>1&&l.every(Boolean)?l.map(m=>[m[1].trim(),m[2]]):null};
const row=([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`;
const SHOW=4; // this many lines are in sight, the rest opens with Read More

export function build(it,outRoot){
  const main=R=>{const all=parts(text(it.content,R),2).map(c=>({...c,list:specs(c.body)})),prose=all.filter(c=>!c.list),lists=all.filter(c=>c.list),g=it.gallery||[],tr=it.tours||[];
    return`<section class="p1-hero">
  <div class="p1-t"><h1>${esc(it.name)}${it.country?` <span>${esc(it.country)}</span>`:''}</h1>${btn('Contact Us',R+'contact-us/')}</div>
  <figure>${img(R,it.photo,'fetchpriority="high"')}</figure>
</section>
<!--crumbs-->
${prose.length?`
<section class="sec p1-story">
${prose.map(c=>{const[pic,t]=photo(c.body);return`  <article${pic?'':' class="p1-bare"'}>${pic?`<figure>${pic}</figure>`:''}<div><h2>${esc(c.head)}</h2>${t}</div></article>`}).join('\n')}
</section>
`:''}${g.length?`
<section class="p1-gal p1-g${Math.min(g.length,5)}" aria-label="Photos">${g.map(p=>`<figure>${img(R,p)}</figure>`).join('')}</section>
`:''}${lists.length?`
<section class="sec p1-facts">
${lists.map(c=>`  <div class="p1-f"><h2>${esc(c.head)}</h2><div><dl>${c.list.slice(0,SHOW).map(row).join('')}</dl>${c.list.length>SHOW?`<div class="rm"><div class="rm-in"><div><dl>${c.list.slice(SHOW).map(row).join('')}</dl></div></div></div>`:''}</div></div>`).join('\n')}
</section>
`:''}
${faqs(R,it.faqs)}
<section class="p1-end panel">
  <div><h2>Plan Your African Journey</h2>${btn('Contact Us',R+'contact-us/','btn-ink')}</div>${tr.length?`
  <ul>${tr.map(t=>`<li><a href="${to(R,t.href)}"><img src="${R}${t.photo}" alt="" loading="lazy"><span><b>${esc(t.name)}</b>${esc(t.price)}</span><i>${icon.out}</i></a></li>`).join('')}</ul>`:''}
</section>

${[videos(R,undefined,undefined,it.showVideos),reviews(R,undefined,undefined,it.showReviews)].filter(Boolean).join('\n\n')}`};
  return page({ld:ownFaqLd(it.faqs),crumbs:[['Properties','properties/'],[it.name,`properties/${it.slug}/`]],path:`properties/${it.slug}/`,title:it.title,desc:it.desc,og:it.og||'og-properties.jpg',ogAlt:it.ogAlt||it.name,css:['property.css'],active:'properties',main},outRoot)}
