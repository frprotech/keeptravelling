/* One podcast episode on its own page and its own address: podcast/<slug>/ (the client asked for this, it also helps SEO).
   A new episode = one new file templates/data/podcast/<slug>.json, then: node templates/build.mjs podcast
   In WordPress this is one post type "Episode"; every field below is a field in wp-admin. An empty field leaves no trace on the page.
   title        the episode title as on Buzzsprout              season, episode   numbers, shown as "Season 2 Episode 9"
   date         as it should read                              mp3, duration     the Buzzsprout audio file and its length in seconds
   cover        square picture, shown when there is no video
   video        the YouTube id of the whole episode            videoPhoto        its still, 1280 x 720
   reels        the social media videos, any number: {url, title, photo}. url = the normal link of the post, pasted from Facebook, Instagram, LinkedIn or YouTube.
                The page works out the network and the player by itself and groups them. photo = the cover, standing 9:16 (480 x 853)
   blog         {title, href, text?, photo?}  the blog post that belongs to the episode
   faqs         one text box, any number of questions, each one a Details block (summary = question). A Heading 3 between them starts a new group. Google and AI search read them as an FAQPage
   Under the video the page is four tabs: FAQs, Social Media Videos, Blog, Show Notes. A tab without content is not shown. #videos, #blog, #show-notes in the address opens that tab
   content      one normal text box: the episode notes from Buzzsprout, pasted as they are
   showVideos, showReviews   tick boxes for Video References and Written References */
import fs from 'node:fs';import path from 'node:path';
import {page,esc,btn,icon,videos,reviews,details,parts,faqLd,ROOT} from './kit.mjs';
const time=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
// web addresses written out in the notes become links; the words stay as they are
const links=h=>h.replace(/(^|[\s>])((?:https?:\/\/|www\.)[^\s<]+[^\s<.,;:!?)])/g,(_,a,u)=>`${a}<a href="${u.startsWith('www.')?'https://'+u:u}" target="_blank" rel="noopener">${u}</a>`)
  .replace(/(^|[\s>])([\w.+-]+@[\w-]+\.[\w.-]+[a-z])/gi,(_,a,m)=>`${a}<a href="mailto:${m}">${m}</a>`);
// the app links are taken from the podcast page, so they are kept in one place
const apps=R=>{const s=fs.readFileSync(path.join(ROOT,'podcast/index.html'),'utf8'),a=s.indexOf('<ul class="apl">');if(a<0)return'';
  return`<section class="sec apps"><h2>Listen from wherever you get your Podcast</h2>${s.slice(a,s.indexOf('</ul>',a)+5).replaceAll('"../','"'+R)}</section>`};
const play=(R,src,photo,label,cls)=>`<button type="button" class="ep-v ${cls}" data-clip="${esc(src)}" aria-label="Play: ${esc(label)}"><img src="${R}${photo}" alt="" width="1280" height="720"${cls==='ep-wide'?' fetchpriority="high"':' loading="lazy"'}><i>${icon.play}</i></button>`;
// a normal post link in, the network and its player out. A link it does not know opens the post itself in a new tab
const social=u=>{let m;
  if(/facebook\.com|fb\.watch/.test(u))return{on:'Facebook',src:`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u)}&show_text=false&width=400`};
  if(m=u.match(/instagram\.com\/(?:[\w.]+\/)?(reel|p|tv)\/([\w-]+)/))return{on:'Instagram',src:`https://www.instagram.com/${m[1]}/${m[2]}/embed/`};
  if(/linkedin\.com/.test(u)){m=u.match(/(activity|ugcPost|share)[:-](\d{15,})/);return{on:'LinkedIn',src:m?`https://www.linkedin.com/embed/feed/update/urn:li:${m[1]}:${m[2]}?compact=1`:''}}
  if(m=u.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/))return{on:'YouTube',src:`https://www.youtube.com/embed/${m[1]}?autoplay=1&rel=0`};
  return{on:'',src:''}};
const reel=(R,r)=>{const cov=r.photo?`<img src="${R}${r.photo}" alt="" width="480" height="853" loading="lazy">`:`<b>${esc(r.title||r.on||'Video')}</b>`,name=esc([r.title||'Interview Highlights',r.on].filter(Boolean).join(', '));
  return r.src?`<button type="button" class="ep-v ep-reel" data-clip="${esc(r.src)}" data-on="${r.on}" data-post="${esc(r.url)}" aria-label="Play: ${name}">${cov}<i>${icon.play}</i></button>`
    :`<a class="ep-v ep-reel" href="${esc(r.url)}" target="_blank" rel="noopener" aria-label="Watch: ${name}">${cov}<i>${icon.play}</i></a>`};
const ask=(q,h)=>`<details><summary><${h}>${q.q}</${h}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><div>${q.a}</div></details>`;
export function build(d,outRoot){
  const label=`Season ${d.season} Episode ${d.episode}`;
  const qs=details(d.faqs).filter(q=>q.a),reels=(d.reels||[]).filter(r=>r.url).map(r=>({...r,...social(r.url)})),blog=d.blog?.href?d.blog:null;
  // the questions in their groups
  const groups=parts(d.faqs||'',3).map(g=>({head:g.head,qs:details(g.body).filter(q=>q.a)})).filter(g=>g.qs.length);
  const nets=[...new Set(reels.map(r=>r.on||''))].map(n=>({n,list:reels.filter(r=>(r.on||'')===n)}));
  const tabs=[
    qs.length&&{id:'faqs',name:'FAQs',n:qs.length,html:()=>`<div class="ep-faq">${groups.map(g=>`${g.head?`<h3>${g.head}</h3>`:''}<div>${g.qs.map(q=>ask(q,g.head?'h4':'h3')).join('')}</div>`).join('')}</div>`},
    reels.length&&{id:'videos',name:'Social Media Videos',html:R=>nets.map(g=>`<div class="ep-net">${g.n?`<h3>${esc(g.n)}</h3>`:''}<div>${g.list.map(r=>reel(R,r)).join('')}</div></div>`).join('')},
    blog&&{id:'blog',name:'Blog',html:R=>{const u=/^https?:/.test(blog.href)?blog.href:R+blog.href;return`<article class="ep-blog">${blog.photo?`<a href="${u}" tabindex="-1" aria-hidden="true"><img src="${R}${blog.photo}" alt="" loading="lazy"></a>`:''}<h3><a href="${u}">${esc(blog.title)}</a></h3>${blog.text?`<p>${esc(blog.text)}</p>`:''}${btn('Read More',u)}</article>`}},
    d.content&&{id:'show-notes',name:'Show Notes',html:()=>`<div class="ep-body">${links(d.content)}</div>`}].filter(Boolean);
  const main=R=>`<section class="epg">
  <div class="ep-top${d.video?' ep-film':''}">
    ${d.video?play(R,`https://www.youtube.com/embed/${d.video}?autoplay=1&rel=0`,d.videoPhoto,d.title,'ep-wide'):`<figure class="ep-cov"><img src="${R}${d.cover}" alt="${esc(d.title)}, cover art of Keep Travelling: Your African Story" width="480" height="480" fetchpriority="high"></figure>`}
    <div class="ep-t">
      <!--crumbs-->
      <p class="ep-n">${label}</p>
      <h1>${esc(d.title)}</h1>
      <p class="meta"><span>${esc(d.date)}</span> <span>${time(d.duration)}</span></p>
      <audio class="ep-play" controls preload="none" src="${esc(d.mp3)}"></audio>
    </div>
  </div>
  <div class="ep-in">
    <div class="ep-side">
      <div class="ep-tabs">${tabs.map(t=>`<a href="#${t.id}">${t.name}${t.n?`<small>${t.n}</small>`:''}</a>`).join('')}</div>
      ${btn('Plan Your African Journey',R+'contact-us/','btn-ink')}
    </div>
    <div class="ep-main">${tabs.map(t=>`
      <section class="ep-pan" id="${t.id}"><h2>${t.name}</h2>${t.html(R)}</section>`).join('')}
    </div>
  </div>
</section>

${apps(R)}

${videos(R,undefined,undefined,d.showVideos)}

${reviews(R,undefined,undefined,d.showReviews)}`;
  return page({ld:faqLd(qs),crumbs:[['Podcast','podcast/'],[label,`podcast/${d.slug}/`]],path:`podcast/${d.slug}/`,title:`${label}: ${d.title} | Keep Travelling Podcast`,desc:`${label} of Keep Travelling: Your African Story. ${d.title}.`,og:'og-podcast.jpg',ogAlt:d.title,css:['podcast.css','episode.css'],js:['episode.js'],active:'podcast',main},outRoot)}
