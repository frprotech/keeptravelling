/* One tour page. A new tour = one JSON file in templates/data/tours/<slug>.json, then `node templates/build.mjs tours/<slug>`.
   Same fields as on the live site. Only title is needed, the page closes up around the rest.
   title       "12 Nights Botswana". "12 Nights" / "11 Days" is set small, the rest runs big across the ticket
   seo, desc   browser title and meta description.  og: picture in assets/img for sharing
   photo       {src,w,h,alt}  the featured image.    price   "USD $965 PPPN"      highlights   one per line
   overview    one normal text box. Heading 2 = a part of the story, a picture under it is optional.
               Heading 3 = a sheet ("Rates Include:", "Rates Exclude:"), Heading 4 = a small heading on that sheet. "Exclude" in the heading puts crosses in place of ticks
   itinerary   one normal text box. Heading 3 = "Day 2-4: Safari Vibes at Camp Okavango!", under it a list
   faqs        questions for this tour: ids from templates/data/faqs.json and / or its own {q, a}
   map         ["https://www.google.com/maps/d/embed?mid=..."]   one or more Google maps */
import {page,btn,esc,videos,reviews,text,parts,photo,items,rows,faqs,ownFaqLd} from './kit.mjs';

// width of each letter of Museo 700, in hundredths of an em: lets the headline fill the ticket exactly, whatever the name
const EM={'A':67,'B':63,'C':71,'D':72,'E':58,'F':53,'G':74,'H':77,'I':34,'J':54,'K':63,'L':56,'M':87,'N':77,'O':79,'P':60,'Q':79,'R':63,'S':55,'T':65,'U':74,'V':68,'W':99,'X':61,'Y':62,'Z':59,'a':56,'b':62,'c':54,'d':62,'e':56,'f':34,'g':61,'h':64,'i':30,'j':30,'k':55,'l':29,'m':94,'n':64,'o':62,'p':62,'q':62,'r':41,'s':47,'t':37,'u':64,'v':55,'w':84,'x':51,'y':55,'z':51,' ':26,'-':43,'/':37,':':31,"'":21,'’':24,'&':65};
const em=s=>[...s].reduce((n,c)=>n+(EM[c]??(/[A-Z]/.test(c)?70:58))-3,0)/100;
// "12 Nights" + the name. A name wider than max goes on two lines: always on a phone, on a desktop only if it is very long
const name=t=>{const m=t.match(/^(\d+ (?:Nights?|Days?)) +(.+)$/i);return m?[m[1],m[2]]:['',t]};
const lines=(b,max)=>{const w=b.split(' ');let best=[b],low=1e9;if(em(b)>max)for(let i=1;i<w.length;i++){const l=[w.slice(0,i).join(' '),w.slice(i).join(' ')],n=Math.max(...l.map(em));if(n<low){low=n;best=l}}return best};

const svg=(d,c='')=>`<svg${c?` class="${c}"`:''} viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const TICK='M4.500 12.800c2.200 1.700 3.700 3.500 5 5.900C12.300 12.300 16 7.600 22.500 2.800',CROSS='M5 4.500c4.200 4 9 9.200 14 15.300M19.500 4C14 8.800 9 14.200 4.500 20.200';
export function build(o,outRoot){
  const [a,b]=name(o.title),big=lines(b,15),sm=lines(b,6.2),W=l=>Math.max(...l.map(em)).toFixed(3),ph=o.photo,maps=[].concat(o.map||[]);
  const img=(R,i,c='',lazy=1)=>i?`<img${c?` class="${c}"`:''} src="${R}${i.src}" width="${i.w}" height="${i.h}" alt="${esc(i.alt)}"${lazy?' loading="lazy"':' fetchpriority="high"'}>`:'';
  const price=(o.price||'').replace(/^(.*?)(\$?\d[\d,.]*)(.*)$/,(_,x,y,z)=>`${esc(x)}<b>${esc(y)}</b>${esc(z)}`)||esc(o.price);
  // one headline, with a line break that only counts on wide or on narrow screens
  const mark=(x,y)=>{const i=x.length>1?x[0].length:0,j=y.length>1?y[0].length:0;let h='';[...b].forEach((c,k)=>{h+=c===' '&&(k===i||k===j)?` <br class="${k===i?'t1-wi':''}${k===i&&k===j?' ':''}${k===j?'t1-na':''}">`:esc(c)});return h};
  // one sheet per Heading 3, one group per Heading 4
  const out=h=>/exclu|not included/i.test(h),hi=rows(o.highlights);
  const sheet=r=>{const bad=out(r.head),m=svg(bad?CROSS:TICK),g=parts(r.body,4);
    return`<article class="t1-sheet${bad?' t1-no':''}${g.length>2?' t1-many':''}"><h3>${esc(r.head)}</h3><div>${g.map(x=>`<section>${x.head?`<h4>${esc(x.head)}</h4>`:''}<ul${/^notes?\b/i.test(x.head)?' class="t1-note"':''}>${items(x.body).map(i=>`<li><i>${m}</i><span>${i}</span></li>`).join('')}</ul></section>`).join('')}</div></article>`};
  const main=R=>{
    const stories=[],sheets=[];parts(text(o.overview,R),2).forEach(p=>{const[a,...b]=p.body.split(/(?=<h3\b)/),own=/^<h3/.test(a)?'':a;if(p.head||own)stories.push({head:p.head,body:own});sheets.push(...parts((own?b:[a,...b]).join(''),3).filter(x=>x.head))});
    const no=sheets.filter(x=>out(x.head)),yes=sheets.filter(x=>!out(x.head)),days=parts(text(o.itinerary,R),3);
    const tabs=[['overview','Overview',stories.length],['itinerary','Itinerary',days.length],['map','Interactive Map',maps.length]].filter(t=>t[2]);
    const story=x=>{const[i,t]=photo(x.body),mid=i&&+(/width="(\d+)"/.exec(i)?.[1]||0)<1400;return`  <article${i?mid?' class="t1-mid"':'':' class="t1-txt"'}>${x.head?`<h2${x.head.length>55?' class="t1-lg"':''}>${esc(x.head)}</h2>`:''}<div class="t1-p">${t}</div>${i}</article>`};
    const day=x=>{const m=/^(Days?)\s*([\d][\d\s–-]*?)\s*(:|$)\s*(.*)$/i.exec(x.head),n=m?m[2].replace(/\s*[–-]\s*/,'-'):'';
      return`<li class="t1-day"><h3>${m?`<span class="t1-d">${esc(m[1])} <b>${esc(n)}</b>${m[3]&&m[4]?'<span class="sr">:</span>':''}</span>`:''}${!m||m[4]?` <span class="t1-t">${esc(m?m[4]:x.head)}</span>`:''}</h3><div class="t1-do">${x.body}</div></li>`};
    return`

<section class="t1-hero${ph?'':' t1-bare'}" style="--wl:${W(big)};--ll:${big.length};--wm:${W(sm)};--lm:${sm.length}${ph?`;--pw:${ph.w};--ph:${ph.h}`:''}">
  <div class="t1-body">${img(R,ph,'t1-ph',0)}<h1>${a?`<span class="t1-a">${esc(a)}</span> `:''}<span class="t1-b">${mark(big,sm)}</span></h1></div>
  <div class="t1-stub"><span class="t1-b" aria-hidden="true"><i data-l="${big.map(esc).join('&#10;')}"></i></span>
    <div class="t1-in">${o.price?`<p class="t1-pr">${price}</p>`:''}${hi.length?`<ul>${hi.map(h=>`<li>${esc(h)}</li>`).join('')}</ul>`:''}${btn('Enquire Now',R+'contact-us/','btn-ink')}</div></div>
</section>
<!--crumbs-->

<div class="t1-trip">
${tabs.length<2?'':`<nav class="t1-nav" aria-label="On this page"><div>${tabs.map(t=>`<a href="#${t[0]}">${t[1]}</a>`).join('')}${btn('Enquire Now',R+'contact-us/')}</div></nav>`}
${stories.length?`<section class="t1-over sec" id="overview">
${stories.map(story).join('\n')}
</section>`:'<div id="overview"></div>'}
${sheets.length?`<section class="t1-rates panel${no.length?' t1-mix':` t1-r${Math.min(yes.length,3)}`}">${no.length?`<div>${yes.map(sheet).join('\n')}</div>
<div class="t1-side">${no.map(sheet).join('\n')}<img src="${R}assets/img/pod-suitcase.webp" width="897" height="1300" alt="" loading="lazy"></div>`:yes.map(sheet).join('\n')}</section>`:''}
${days.length?`<section class="t1-iti panel" id="itinerary">
  <h2>Itinerary</h2>
  <ol class="t1-days">
${days.map(day).join('\n')}
  </ol>
</section>`:''}
${maps.length?`<section class="t1-live sec" id="map"><h2>Interactive Map</h2><div class="t1-g${Math.min(maps.length,3)}">${maps.map((m,i)=>{const u=esc(m.replace(/ehbc=\w+/,'ehbc=1f6a69'));return`<div class="t1-frame" data-src="${u}" data-title="Interactive Map of ${esc(o.title)}${i?' '+(i+1):''}"><noscript><iframe src="${u}" title="Interactive Map of ${esc(o.title)}"></iframe></noscript></div>`}).join('')}</div></section>`:''}
</div>
${faqs(R,o.faqs)}
${videos(R,undefined,undefined,o.showVideos)}
${reviews(R,undefined,undefined,o.showReviews)}`};
  return page({ld:ownFaqLd(o.faqs),crumbs:[['Tours','tours/'],[o.title,`tours/${o.slug}/`]],path:`tours/${o.slug}/`,title:o.seo||o.title,desc:o.desc,og:o.og,ogAlt:o.title,css:['tour.css'],js:['tour.js'],active:'tours',main},outRoot)}
