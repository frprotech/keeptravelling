/* One destination page per file in data/destinations/<slug>.json. The slug must be one of the countries in data/outlines.json, the land in the hero draws itself from it.
   The text is one normal WordPress text box, the same one the live site has. An empty part disappears.
   title, desc      browser title and search description          name   the h1, set on one line or two by itself
   og, ogAlt        share image in assets/img, if there is one
   photo            {src,w,h,alt}  the featured image, it fills the land in the hero, the larger the better
   content          text before the first Heading 2 = overview, its first paragraph is set large, a picture stands beside the paragraph after it.
                    Heading 2 = a chapter (Culture, People, ...). A last paragraph that begins with "Contact us" becomes the big link, a picture before it stands beside it.
                    A Heading 2 with Details blocks under it = the questions. A question without an answer links to Contact Us
   tours            [{name,text,from,price,href,photo}], 0 to 6     activities   [{name,text?,href,photo}], any number, the photo is the one of that card on the Activities page (photo.at = its focus point), none shows noActivities ("No activities found.")
   Paths of pictures and pages count from the site root. */
import {page,esc,btn,icon,data,videos,reviews,text,parts,blocks,isImg,details,faqLd} from './kit.mjs';
const LAND=data('outlines.json');
// advance of every letter in the headline cut of Museo 700, so a name always fills the panel
const EM={'A':67,'B':63,'C':71,'D':72,'E':58,'F':53,'G':74,'H':77,'I':34,'J':54,'K':63,'L':56,'M':87,'N':77,'O':79,'P':60,'Q':79,'R':63,'S':55,'T':65,'U':74,'V':68,'W':99,'X':61,'Y':62,'Z':59,'a':56,'b':62,'c':54,'d':62,'e':56,'f':34,'g':61,'h':64,'i':30,'j':30,'k':55,'l':29,'m':94,'n':64,'o':62,'p':62,'q':62,'r':41,'s':47,'t':37,'u':64,'v':55,'w':84,'x':51,'y':55,'z':51,' ':26,'-':43,'/':37,':':31,"'":21,'’':24,'&':65};
const em=s=>[...s].reduce((n,c)=>n+(EM[c]??58)/100-.03,0);
const lines=n=>{const w=n.split(' ');if(w.length<2)return[n];let best;for(let i=1;i<w.length;i++){const l=[w.slice(0,i).join(' '),w.slice(i).join(' ')],m=Math.max(...l.map(em));if(!best||m<best.m)best={m,l}}return best.l};
const img=(R,p,cls='',lazy=true)=>`<img${cls?` class="${cls}"`:''} src="${R}${p.src}" alt="${esc(p.alt||'')}" width="${p.w}" height="${p.h}"${p.at?` style="object-position:${p.at}"`:''}${lazy?' loading="lazy"':''}>`;
const to=(R,h)=>/^https?:/.test(h)?h:R+h;

// the land as a slab of earth: layers below, light on the walls, then the top
const EARTH=['#ffdfae','#f7a441','#ef8425','#e2701a','#e2701a','#c95a12','#b24c0f','#c45a17','#9c410e','#8a380c','#8a380c','#a34a14','#78300b','#66290b','#742f0d','#55230b','#4a200c','#55230b','#3f1c0c','#361a0e'];
const rings=d=>d.split('M').filter(Boolean).map(s=>{const n=s.match(/-?\d*\.?\d+/g).map(Number);let x=n[0],y=n[1];const o=[[x,y]];for(let i=2;i<n.length;i+=2)o.push([x+=n[i],y+=n[i+1]]);return o});
function walls(d,z){
  const g={};
  for(const r of rings(d)){
    const a=r.reduce((s,p,i)=>{const q=r[(i+1)%r.length];return s+p[0]*q[1]-q[0]*p[1]},0),s=a>0?1:-1;
    r.forEach((p,i)=>{const q=r[(i+1)%r.length],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,nx=dy/l*s,ny=-dx/l*s;if(ny<=.02)return;
      const k=Math.round(nx*4);(g[k]??=[]).push(`M${p[0].toFixed(1)} ${p[1].toFixed(1)}l${dx.toFixed(1)} ${dy.toFixed(1)}v${z}l${(-dx).toFixed(1)} ${(-dy).toFixed(1)}z`)})}
  return Object.entries(g).filter(([k])=>+k).map(([k,v])=>`<path d="${v.join('')}" fill="${k>0?'#230d05':'#ffb765'}" opacity="${(Math.abs(k)*(k>0?.12:.055)).toFixed(2)}"/>`).join('')}
const slab=(id,z,d)=>{const n=EARTH.length;return EARTH.map((c,i)=>`<use href="#${id}" y="${((n-i)*z/n).toFixed(1)}" fill="${EARTH[n-1-i]}"/>`).join('')+walls(d,z)};

export function build(it,outRoot){
  const L=LAND[it.slug];if(!L)throw new Error(`No outline for ${it.slug} in data/outlines.json`);
  const tabs=['Overview','Tour','Activities'],W=L.w,H=L.h,z=52;
  const main=R=>{
    const u=to(R,'contact-us/'),two=lines(it.name),f=Math.max(...two.map(em)),ph=it.photo;
    // the photo covers the box of the land, shown at most a little over its real size
    const s=ph?Math.max(W/ph.w,H/ph.h):1,iw=ph?ph.w*s:0,ih=ph?ph.h*s:0,at=ph?`x="${((W-iw)/2).toFixed(1)}" y="${((H-ih)/2).toFixed(1)}" width="${iw.toFixed(1)}" height="${ih.toFixed(1)}"`:'',mw=ph?Math.round(Math.min(1.15*W/s,1100)):760;
    const box=`viewBox="0 0 ${W} ${H}"`,ny=.74;
    const hero=`<section class="d1-land${L.near?'':' d1-sea'}" style="--a:${(W/H).toFixed(4)};--mw:${mw}px;--em:${f.toFixed(2)};--n:${two.length}">
  <div class="d1-box">
    <svg class="d1-g" ${box}${ph?` role="img" aria-label="${esc(ph.alt)}"`:' aria-hidden="true"'}>
      <defs><path id="d1o" d="${L.d}"/><clipPath id="d1c"><use href="#d1o"/></clipPath><linearGradient id="d1s" x1="0" y1="0" x2="0" y2="1"><stop offset="${(ny-.46).toFixed(2)}" stop-color="#14302c" stop-opacity="0"/><stop offset="${(ny-.16).toFixed(2)}" stop-color="#14302c" stop-opacity=".42"/><stop offset="${(ny+.12).toFixed(2)}" stop-color="#14302c" stop-opacity="0"/></linearGradient><filter id="d1b" x="-30%" y="-30%" width="170%" height="170%"><feGaussianBlur stdDeviation="26"/></filter></defs>
      ${L.near?`<g class="d1-near"><path class="d1-surf" d="${L.near}"/><path d="${L.near}"/><use href="#d1o"/></g>`:'<g class="d1-reef"><use href="#d1o"/><use href="#d1o"/></g>'}
      <g class="d1-shade" filter="url(#d1b)"><use href="#d1o" x="44" y="${z+58}"/></g>
      <g class="d1-slab">${slab('d1o',z,L.d)}<use href="#d1o" class="d1-top"/>${ph?`<g clip-path="url(#d1c)"><image href="${R}${ph.src}" ${at} preserveAspectRatio="none"/><rect width="${W}" height="${H}" fill="url(#d1s)"/></g>`:''}<use href="#d1o" class="d1-rim"/></g>
    </svg>
    <h1>${two.map(esc).join('<br>')}</h1>
  </div>
</section>
<!--crumbs-->`;
    const nav=`<nav class="d1-nav" aria-label="On this page"><div>${tabs.map((t,i)=>i===1&&!it.tours?.length?'':`<a href="#${['overview','tour','activities'][i]}">${esc(t)}</a>`).join('')}${btn('Enquire Now',u)}</div></nav>`;

    // the text box: what stands before the first heading, the chapters, the questions
    const all=parts(text(it.content,R),2),faqP=all.find(x=>/<details\b/.test(x.body)),open=all[0]&&!all[0].head?all[0]:null,chaps=all.filter(x=>x!==open&&x!==faqP);
    let call='';const end=chaps.at(-1);if(end){const b=blocks(end.body),t=b.at(-1),plain=(t||'').replace(/<[^>]+>/g,'').trim();
      if(/^contact us/i.test(plain)){const pic=isImg(b.at(-2)||'')?b.at(-2):'';end.body=b.slice(0,pic?-2:-1).join('\n');
        call=`<section class="sec d1-call${pic?'':' d1-solo'}">${pic?`<figure class="rv">${pic}</figure>`:''}<a class="rv" href="${u}"><span>${plain}</span><i>${icon.out}</i></a></section>`}}

    // overview: one large opening, then a paragraph beside each picture, the ones without a picture in two columns
    const ov=[];let wait='';blocks(open?.body||'').forEach(b=>{if(isImg(b))wait=b;else{ov.push({html:b,pic:wait});wait=''}});if(wait&&ov.length)ov.at(-1).pic||=wait;
    const tall=i=>+(/height="(\d+)"/.exec(i)?.[1]||0)>+(/width="(\d+)"/.exec(i)?.[1]||1),rest=ov.slice(1),bare=rest.filter(o=>!o.pic);
    const over=ov.length?`<section class="sec d1-over" id="overview">
  ${ov[0].pic?`<div class="d1-o d1-first">${ov[0].pic}<div class="d1-lead">${ov[0].html}</div></div>`:`<div class="d1-lead${ov[0].html.replace(/<[^>]+>/g,'').length>620?' d1-long':''} rv">${ov[0].html}</div>`}
  ${rest.filter(o=>o.pic).map(o=>`<div class="d1-o ${tall(o.pic)?'d1-tall':'d1-wide'} rv">${o.pic}<div class="d1-p">${o.html}</div></div>`).join('\n  ')}
  ${bare.length?`<div class="d1-bare">${bare.map(o=>`<div class="rv">${o.html}</div>`).join('')}</div>`:''}
</section>`:'<div id="overview"></div>';

    const chap=chaps.length?`<section class="d1-chap panel">
  ${chaps.map(c=>`<article><h2>${esc(c.head)}</h2><div>${c.body}</div></article>`).join('\n  ')}
</section>`:'';

    const qs=faqP?[...faqP.body.matchAll(/<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map(m=>({q:m[1].replace(/<[^>]+>/g,'').trim(),a:m[2].trim()})):[];
    const faq=qs.length?`<section class="sec d1-faq"><h2>${esc(faqP.head)}</h2><div class="d1-list">${qs.map(q=>q.a.replace(/<[^>]+>/g,'').trim()?`<details><summary><h3>${q.q}</h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><div>${q.a}</div></details>`:`<a class="d1-ask" href="${u}"><h3>${q.q}</h3><i>${icon.out}</i></a>`).join('')}</div></section>`:'';

    const tr=it.tours||[],ac=it.activities||[];
    const trips=`<section class="sec d1-trips" id="tour">${tr.length?`<h2>${esc(tabs[1])}</h2>
  <div class="d1-cards d1-n${Math.min(tr.length,6)}">${tr.map(t=>`<article class="rv"><a href="${to(R,t.href)}" tabindex="-1" aria-hidden="true">${img(R,{...t.photo,alt:''})}</a><div><h3><a href="${to(R,t.href)}">${esc(t.name)}</a></h3><p>${esc(t.text)}</p><p class="d1-pr"><span>${esc(t.from)}</span><b>${esc(t.price)}</b></p>${btn('Find Out More',to(R,t.href))}</div></article>`).join('\n  ')}</div>`:''}
  <div class="d1-acts${ac.length?' d1-has':''}" id="activities"><h2>${esc(tabs[2])}</h2>${ac.length?`<ul>${ac.map(a=>`<li class="rv"><a href="${to(R,a.href)}">${img(R,a.photo)}<h3>${esc(a.name)}</h3>${a.text?`<p>${esc(a.text)}</p>`:''}</a></li>`).join('')}</ul>`:`<p>${esc(it.noActivities||'No activities found.')}</p>`}</div>
</section>`;
    return`<div class="d1">\n${[hero,nav,over,chap,call,faq,trips].filter(Boolean).join('\n\n')}\n</div>\n\n${[videos(R,undefined,undefined,it.showVideos),reviews(R,undefined,undefined,it.showReviews)].filter(Boolean).join('\n\n')}`};
  return page({ld:faqLd(details(it.content)),crumbs:[['Destinations','destinations/'],[it.name||it.title,`destinations/${it.slug}/`]],path:`destinations/${it.slug}/`,title:it.title,desc:it.desc,og:it.og,ogAlt:it.ogAlt,css:['destination.css'],js:['destination.js'],active:'destinations',main},outRoot)}
