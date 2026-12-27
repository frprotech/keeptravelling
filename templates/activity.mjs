/* One activity: a full picture of it from edge to edge, its name on top. A new activity = one new file templates/data/activity/<slug>.json, then: node templates/build.mjs activity
   Every field is something you type, upload or pick. An empty one disappears.
   title, desc   browser title and description                     og, ogAlt   share picture (assets/img/..), optional
   name          the big word: "Safari", "Beach Holidays"
   photos        the pictures of the activity, 1 or more: {src, alt, w, h, at}. 1800 wide or more stays sharp. The first one opens the page,
                 more than one gives the arrows. at = the point to keep in sight on a phone, "66% 50%" (optional)
   content       one normal WordPress text box. Text before the first Heading 2 = intro, its first sentence is set large.
                 Heading 2 = a part, what stands before a colon is set large. One picture under it is optional. Links, bold and lists are allowed.
                 The layouts and colours take turns by themselves */
import {page,arw,btn,esc,videos,reviews,text,parts,photo} from './kit.mjs';
// width of each letter of the big word in em, so every name fits its line
const L={'A':67,'B':63,'C':71,'D':72,'E':58,'F':53,'G':74,'H':77,'I':34,'J':54,'K':63,'L':56,'M':87,'N':77,'O':79,'P':60,'Q':79,'R':63,'S':55,'T':65,'U':74,'V':68,'W':99,'X':61,'Y':62,'Z':59,'a':56,'b':62,'c':54,'d':62,'e':56,'f':34,'g':61,'h':64,'i':30,'j':30,'k':55,'l':29,'m':94,'n':64,'o':62,'p':62,'q':62,'r':41,'s':47,'t':37,'u':64,'v':55,'w':84,'x':51,'y':55,'z':51,' ':26,'-':43,'/':37,':':31,"'":21,'’':24,'&':65};
const em=(s,track=3)=>([...s].reduce((n,c)=>n+(L[c]??58)-track,0)/100).toFixed(2);
const img=(R,p,o='loading="lazy"')=>`<img src="${R}${p.src}" alt="${esc(p.alt)}" width="${p.w}" height="${p.h}" ${o}>`;
const view=(R,ph)=>`<div class="a1-ph" data-view>${ph.map((p,i)=>img(R,p,`class="a1-p${i?'':' on'}"${p.at?` style="--at:${p.at}"`:''} ${i?'loading="lazy"':'fetchpriority="high"'}`)).join('')}</div>`;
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
  const P=it.photos,W=it.name;
  // layouts and colours take turns, whatever the number of sections
  const looks=['base','side','top','side'],tones=['deep','sun','haze','amber','teal'];let a=0,c=0,f=0;
  const main=R=>{const all=parts(text(it.content,R),2),intro=all[0]&&!all[0].head?all.shift().body:'',upright=i=>+(/height="(\d+)"/.exec(i)?.[1]||0)>+(/width="(\d+)"/.exec(i)?.[1]||1);
    const plan=all.map((x,i)=>{const[pic,t]=photo(x.body);let look=!pic?'type':upright(pic)?'side':looks[a++%4];if(!i&&look==='side')look='base';
      return section({head:x.head,text:t,pic},look,look==='side'?'':tones[c++%5],look==='side'&&f++%2)});
    let [,lead='',rest='']=/^<p[^>]*>([\s\S]*?[.!?])(?:\s+([\s\S]*?))?<\/p>/.exec(intro)||[];if(/<(a|strong|em)\b/.test(lead)){lead=(/^<p[^>]*>([\s\S]*?)<\/p>/.exec(intro)||[])[1]||'';rest=''}
    const more=intro.replace(/^<p[\s\S]*?<\/p>/,'');
    return `<section class="a1-hero" style="--n:${em(W)}"${/[gjpqy]/.test(W)?' data-low':''}>
  ${view(R,P)}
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
