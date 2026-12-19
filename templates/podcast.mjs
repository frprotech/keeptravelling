/* One podcast episode on its own page and its own address: podcast/<slug>/ (the client asked for this, it also helps SEO).
   A new episode = one new file templates/data/podcast/<slug>.json, then: node templates/build.mjs podcast
   In WordPress this is one post type "Episode"; every field below is a field in wp-admin.
   title        the episode title as on Buzzsprout              season, episode   numbers, shown as "Season 2 Episode 9"
   date         as it should read                              mp3, duration     the Buzzsprout audio file and its length in seconds
   cover        square picture (assets/site/podcast/..)        clip, clipPhoto   Interview Highlights video (optional) and its still
   content      one normal text box: the episode notes from Buzzsprout, pasted as they are
   showVideos, showReviews   tick boxes for Video References and Written References */
import fs from 'node:fs';import path from 'node:path';
import {page,esc,btn,icon,videos,reviews,ROOT} from './kit.mjs';
const time=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
// web addresses written out in the notes become links; the words stay as they are
const links=h=>h.replace(/(^|[\s>])((?:https?:\/\/|www\.)[^\s<]+[^\s<.,;:!?)])/g,(_,a,u)=>`${a}<a href="${u.startsWith('www.')?'https://'+u:u}" target="_blank" rel="noopener">${u}</a>`)
  .replace(/(^|[\s>])([\w.+-]+@[\w-]+\.[\w.-]+[a-z])/gi,(_,a,m)=>`${a}<a href="mailto:${m}">${m}</a>`);
// the "Listen from wherever you get your Podcast" row is taken from the podcast page, so it is kept in one place
const apps=R=>{const s=fs.readFileSync(path.join(ROOT,'podcast/index.html'),'utf8'),a=s.indexOf('<section class="sec apps">');if(a<0)return'';
  return s.slice(a,s.indexOf('</section>',a)+10).replaceAll('"../','"'+R)};
export function build(d,outRoot){
  const label=`Season ${d.season} Episode ${d.episode}`;
  const main=R=>`<section class="epg">
  <div class="ep-top">
    <figure class="ep-cov"><img src="${R}${d.cover}" alt="${esc(d.title)}, cover art of Keep Travelling: Your African Story" width="480" height="480" fetchpriority="high"></figure>
    <div class="ep-t">
      <a class="ep-back" href="../#list">${icon.prev}<span>All Episodes</span></a>
      <p class="ep-n">${label}</p>
      <h1>${esc(d.title)}</h1>
      <p class="meta"><span>${esc(d.date)}</span> <span>${time(d.duration)}</span></p>
      <audio class="ep-play" controls preload="none" src="${esc(d.mp3)}"></audio>
    </div>
  </div>
  <div class="ep-in">
    <div class="ep-body">${links(d.content)}</div>${d.clip?`
    <aside class="ep-clip"><p class="ep-h">Interview Highlights</p><button type="button" class="ep-v" data-clip="${esc(d.clip)}" aria-label="Play: Interview Highlights"><img src="${R}${d.clipPhoto}" alt="" width="540" height="324" loading="lazy"><i>${icon.next}</i></button>
      ${btn('Plan Your African Journey',R+'contact-us/','btn-ink')}</aside>`:''}
  </div>
</section>

${apps(R)}

${videos(R,undefined,undefined,d.showVideos)}

${reviews(R,undefined,undefined,d.showReviews)}`;
  return page({path:`podcast/${d.slug}/`,title:`${label}: ${d.title} | Keep Travelling Podcast`,desc:`${label} of Keep Travelling: Your African Story. ${d.title}.`,og:'og-podcast.jpg',ogAlt:d.title,css:['podcast.css','episode.css'],js:['episode.js'],active:'podcast',main},outRoot)}
