/* One activity, seen through its own tool. A new activity = one new file templates/data/activity/<slug>.json, then: node templates/build.mjs activity
   Every field is something you type, upload or pick. An empty one disappears.
   title, desc   browser title and description                     og, ogAlt   share picture (assets/img/..), optional
   name          the big word: "Safari", "Beach Holidays"
   tool          pick one: binoculars (safari) | mask (beach) | cup (golf) | porthole (fishing) | viewfinder (photographic) | window (signature)
   photos        the pictures seen through the tool, 1 or more, any shape: {src, alt, w, h}. 1400 wide or more stays sharp
   content       one normal WordPress text box. Text before the first Heading 2 = intro, its first sentence is set large.
                 Heading 2 = a part, what stands before a colon is set large. One picture under it is optional. Links, bold and lists are allowed.
                 The layouts and colours take turns by themselves */
import {page,arw,btn,esc,videos,reviews,text,parts,photo} from './kit.mjs';
// width of each letter of the big word in em, so every name fits its line
const L={'A':67,'B':63,'C':71,'D':72,'E':58,'F':53,'G':74,'H':77,'I':34,'J':54,'K':63,'L':56,'M':87,'N':77,'O':79,'P':60,'Q':79,'R':63,'S':55,'T':65,'U':74,'V':68,'W':99,'X':61,'Y':62,'Z':59,'a':56,'b':62,'c':54,'d':62,'e':56,'f':34,'g':61,'h':64,'i':30,'j':30,'k':55,'l':29,'m':94,'n':64,'o':62,'p':62,'q':62,'r':41,'s':47,'t':37,'u':64,'v':55,'w':84,'x':51,'y':55,'z':51,' ':26,'-':43,'/':37,':':31,"'":21,'’':24,'&':65};
const em=(s,track=3)=>([...s].reduce((n,c)=>n+(L[c]??58)-track,0)/100).toFixed(2);
// the part of the glass that shows the picture, in a 1000 x 540 box (the rim hides its edge); on: how wide the tool is on a phone, in panels
const TOOL={
  binoculars:{on:1.72,d:'M270-5A275 275 0 1 0 270 545A275 275 0 0 0 500 420A275 275 0 0 0 730 545A275 275 0 1 0 730-5A275 275 0 0 0 500 120A275 275 0 0 0 270-5Z'},
  mask:{on:1.5,d:'M200-6H800A206 206 0 0 1 1006 194V346A206 206 0 0 1 800 546H640Q590 540 570 505Q500 440 430 505Q410 540 360 546H200A206 206 0 0 1-6 346V194A206 206 0 0 1 200-6Z'},
  porthole:{on:1.45,d:'M262-4H738A266 266 0 0 1 738 544H262A266 266 0 0 1 262-4Z'},
  viewfinder:{on:1.3,d:'M22-4H978Q1004-4 1004 22V518Q1004 544 978 544H22Q-4 544-4 518V22Q-4-4 22-4Z'},
  window:{on:1.3,d:'M150-2H850A152 152 0 0 1 1002 150V390A152 152 0 0 1 850 542H150A152 152 0 0 1-2 390V150A152 152 0 0 1 150-2Z'},
  cup:{on:1.4,d:'M500-2A502 272 0 1 1 500 542A502 272 0 1 1 500-2Z'}};
const img=(R,p,o='loading="lazy"')=>`<img src="${R}${p.src}" alt="${esc(p.alt)}" width="${p.w}" height="${p.h}" ${o}>`;
const view=(R,t,ph)=>`<div class="a1-view a1-${t}" data-view style="--on:${TOOL[t].on}">
    <svg width="0" height="0" aria-hidden="true"><clipPath id="a1-c" clipPathUnits="objectBoundingBox"><path transform="scale(.001 .00185185)" d="${TOOL[t].d}"/></clipPath></svg>
    <div class="a1-glass"><div class="a1-ph">${ph.map((p,i)=>img(R,p,i?'class="a1-p" loading="lazy"':'class="a1-p on" fetchpriority="high"')).join('')}</div></div>
    <img class="a1-rim" src="${R}assets/img/view-${t}.webp" alt="" width="1860" height="1170">${t==='binoculars'&&ph.length>1?`
    <span class="a1-wheel" aria-hidden="true"><img src="${R}assets/img/view-wheel.webp" alt="" width="400" height="400"></span>`:''}
  </div>`;
const head=h=>{const m=/^(.+?:)\s+(.+)$/.exec(h),a=m?m[1]:h,b=m?m[2]:'',ls=a.split(/ (?=and )/),n=Math.max(...ls.map(l=>+em(l,2.5)));
  return {n,html:`<h2><span class="a1-n" style="--n:${n};--m:${em(a,2.5)}">${ls.map(l=>`<span>${esc(l)}</span>`).join(' ')}</span>${b?` <span class="a1-h">${esc(b)}</span>`:''}</h2>`}};
// every country named before the colon gets its own anchor, so a destination page can link straight to it: activity/<slug>/#botswana
const slug=t=>t.toLowerCase().replace(/&amp;|&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const anchors=h=>{const m=/^(.+?):/.exec(h);return m?m[1].split(/,\s*|\s+and\s+/).map(slug).filter(Boolean):[]};
const section=(s,look,tone,flip)=>{const ids=anchors(s.head);return`<section class="a1-s a1-${look}${tone?' a1-'+tone:''}${flip?' flip':''}"${ids[0]?` id="${ids[0]}"`:''}>${ids.slice(1).map(i=>`<i class="a1-at" id="${i}"></i>`).join('')}
  <div class="a1-hd">${head(s.head).html}</div>
  <div class="a1-tx">${s.text}</div>${s.pic?`
  <figure class="a1-pic">${s.pic}</figure>`:''}
</section>`};

export function build(it,outRoot){
  const t=TOOL[it.tool]?it.tool:'window',P=it.photos,W=it.name;
  // layouts and colours take turns, whatever the number of sections
  const looks=['base','side','top','side'],tones=['deep','sun','haze','amber','teal'];let a=0,c=0,f=0;
  const main=R=>{const all=parts(text(it.content,R),2),intro=all[0]&&!all[0].head?all.shift().body:'',upright=i=>+(/height="(\d+)"/.exec(i)?.[1]||0)>+(/width="(\d+)"/.exec(i)?.[1]||1);
    const plan=all.map((x,i)=>{const[pic,t]=photo(x.body);let look=!pic?'type':upright(pic)?'side':looks[a++%4];if(!i&&look==='side')look='base';
      return section({head:x.head,text:t,pic},look,look==='side'?'':tones[c++%5],look==='side'&&f++%2)});
    let [,lead='',rest='']=/^<p[^>]*>([\s\S]*?[.!?])(?:\s+([\s\S]*?))?<\/p>/.exec(intro)||[];if(/<(a|strong|em)\b/.test(lead)){lead=(/^<p[^>]*>([\s\S]*?)<\/p>/.exec(intro)||[])[1]||'';rest=''}
    const more=intro.replace(/^<p[\s\S]*?<\/p>/,'');
    return `<section class="a1-hero" style="--n:${em(W)}"${/[gjpqy]/.test(W)?' data-low':''}>
  <canvas class="a1-far" width="72" height="42" aria-hidden="true"></canvas>
  ${view(R,t,P)}
  <h1 class="a1-w">${esc(W)}</h1>${P.length>1?`
  <div class="a1-go">${arw(-1,'Previous photo')}${arw(1,'Next photo')}</div>`:''}
</section>
<!--crumbs-->
${lead?`
<section class="a1-in">
  <p class="a1-lead">${lead}</p>
  <div class="a1-say">${rest?`<p>${rest}</p>`:''}${more}${btn('Plan Your African Journey',R+'contact-us/')}</div>
</section>`:''}
${plan.join('\n')}

<section class="a1-end panel"><h2>Plan Your African Journey</h2>${btn('Contact Us',R+'contact-us/','btn-ink')}</section>


${videos(R,it.videos?.h,it.videos?.p,it.showVideos)}

${reviews(R,it.reviews?.h,it.reviews?.p,it.showReviews)}`};
  return page({crumbs:[['Activities','activity/'],[it.name||it.title,`activity/${it.slug}/`]],path:`activity/${it.slug}/`,title:it.title,desc:it.desc,og:it.og||'og-activity.jpg',ogAlt:it.ogAlt,css:['act.css'],js:['act.js'],active:'activity',main},outRoot)}
