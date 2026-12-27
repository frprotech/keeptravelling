/* One podcast episode on its own page and its own address: podcast/<slug>/ (the client asked for this, it also helps SEO).
   A new episode = one new file templates/data/podcast/<slug>.json, then: node templates/build.mjs podcast
   In WordPress this is one post type "Episode"; every field below is a field in wp-admin. An empty field leaves no trace on the page.
   title        the episode title as on Buzzsprout              season, episode   numbers, shown as "Season 2 Episode 9"
   date         as it should read                              mp3, duration     the Buzzsprout audio file and its length in seconds
   cover        square picture, shown when there is no video
   video        the YouTube id of the whole episode            videoPhoto        its still, 1280 x 720
   reels        the social media reels, any number: {url: embed address, photo: still}
   blog         {title, href, photo?}  the blog post that belongs to the episode
   photos       pictures of the place, any number: {src, alt, w, h}
   faqs         one text box, any number of questions, each one a Details block (summary = question). Google and AI search read them as an FAQPage
   content      one normal text box: the episode notes from Buzzsprout, pasted as they are
   showVideos, showReviews   tick boxes for Video References and Written References */
import fs from 'node:fs';import path from 'node:path';
import {page,esc,btn,icon,videos,reviews,details,faqLd,ROOT} from './kit.mjs';
const time=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
// web addresses written out in the notes become links; the words stay as they are
const links=h=>h.replace(/(^|[\s>])((?:https?:\/\/|www\.)[^\s<]+[^\s<.,;:!?)])/g,(_,a,u)=>`${a}<a href="${u.startsWith('www.')?'https://'+u:u}" target="_blank" rel="noopener">${u}</a>`)
  .replace(/(^|[\s>])([\w.+-]+@[\w-]+\.[\w.-]+[a-z])/gi,(_,a,m)=>`${a}<a href="mailto:${m}">${m}</a>`);
// the app links are taken from the podcast page, so they are kept in one place
const apps=R=>{const s=fs.readFileSync(path.join(ROOT,'podcast/index.html'),'utf8'),a=s.indexOf('<ul class="apl">');if(a<0)return'';
  return`<section class="sec apps"><h2>Listen from wherever you get your Podcast</h2>${s.slice(a,s.indexOf('</ul>',a)+5).replaceAll('"../','"'+R)}</section>`};
const play=(R,src,photo,label,cls)=>`<button type="button" class="ep-v ${cls}" data-clip="${esc(src)}" aria-label="Play: ${esc(label)}"><img src="${R}${photo}" alt="" width="1280" height="720"${cls==='ep-wide'?' fetchpriority="high"':' loading="lazy"'}><i>${icon.play}</i></button>`;
const SHOW=8; // this many questions are in sight, the rest opens with Read More
const ask=q=>`<details><summary><h3>${q.q}</h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><div>${q.a}</div></details>`;
export function build(d,outRoot){
  const label=`Season ${d.season} Episode ${d.episode}`;
  const qs=details(d.faqs).filter(q=>q.a),reels=(d.reels||[]).filter(r=>r.url),blog=d.blog?.href?d.blog:null;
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
    <div class="ep-main">${qs.length?`
      <div class="ep-faq" id="faqs"><h2>FAQs</h2>${qs.slice(0,SHOW).map(ask).join('')}${qs.length>SHOW?`<div class="rm"><div class="rm-in"><div>${qs.slice(SHOW).map(ask).join('')}</div></div></div>`:''}</div>`:''}
      <div class="ep-body">${links(d.content)}</div>
    </div>
    <aside class="ep-side">${reels.length?`
      <div class="ep-reels"><p class="ep-h">Interview Highlights</p>${reels.map(r=>play(R,r.url,r.photo,'Interview Highlights','ep-reel')).join('')}</div>`:''}${blog?`
      <a class="ep-blog" href="${/^https?:/.test(blog.href)?blog.href:R+blog.href}">${blog.photo?`<img src="${R}${blog.photo}" alt="" loading="lazy">`:''}<span class="ep-h">Blog</span><b>${esc(blog.title)}</b></a>`:''}${(d.photos||[]).length?`
      <div class="ep-pics">${d.photos.map(p=>`<img src="${R}${p.src}" alt="${esc(p.alt)}" width="${p.w}" height="${p.h}" loading="lazy">`).join('')}</div>`:''}
      ${btn('Plan Your African Journey',R+'contact-us/','btn-ink')}</aside>
  </div>
</section>

${apps(R)}

${videos(R,undefined,undefined,d.showVideos)}

${reviews(R,undefined,undefined,d.showReviews)}`;
  return page({ld:faqLd(qs),crumbs:[['Podcast','podcast/'],[label,`podcast/${d.slug}/`]],path:`podcast/${d.slug}/`,title:`${label}: ${d.title} | Keep Travelling Podcast`,desc:`${label} of Keep Travelling: Your African Story. ${d.title}.`,og:'og-podcast.jpg',ogAlt:d.title,css:['podcast.css','episode.css'],js:['episode.js'],active:'podcast',main},outRoot)}
