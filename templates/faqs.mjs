// The FAQS page. Every question is written once, in templates/data/faqs.json: {id: address after the #, q: question, a: answer}.
// Tours and properties show a few of them by naming their id (WordPress: one post type "FAQ" and a field on the page to pick from it)
import {page,esc,icon,videos,reviews} from './kit.mjs';
import {FAQS} from './kit.mjs';
const QA=FAQS.map(x=>[x.id,x.q,x.a]);
// the middle of the track in the pixels of the photograph, from the top left end of the curve to the water
const ROAD='M1545 411 1553 376 1565 342 1581 310 1600 280 1622 252 1647 228 1674 206 1703 187 1735 171 1767 159 1801 151 1835 148 1870 147 1906 151 1941 158 1976 168 2009 181 2040 198 2069 218 2094 242 2116 268 2132 298 2143 331 2149 364 2150 399 2144 432 2133 464 2115 494 2093 521 2068 546 2041 571 2014 596 1988 621 1964 647 1942 674 1923 703 1907 733 1894 765 1884 798 1877 833 1872 869 1869 905 1867 941 1866 976 1866 1008';
const ld={'@context':'https://schema.org','@type':'FAQPage',mainEntity:QA.map(([id,q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))};
const main=R=>`<section class="fq-hero">
  <div class="fq-rig">
    <picture><source media="(max-aspect-ratio:5/6)" srcset="${R}assets/img/faq-land-m.webp" width="1300" height="1844"><img class="fq-land" src="${R}assets/img/faq-land.webp" alt="Golden savanna from the air, where a red dirt track bends into a huge question mark and a round waterhole is its dot" width="2900" height="1457" fetchpriority="high"></picture>
    <i class="fq-cloud"></i>
    <h1><span>Frequently</span> <span>Asked</span> <span>Questions</span></h1>
    <img class="fq-trees" src="${R}assets/img/faq-trees.webp" alt="" width="720" height="460">
    <svg class="fq-path" viewBox="0 0 2688 1512" aria-hidden="true"><path d="${ROAD}"/></svg>
    <i class="fq-sh"></i><img class="fq-car" src="${R}assets/img/faq-jeep.webp" alt="" width="307" height="620">
  </div>
</section>
<!--crumbs-->

<section class="fq-list" aria-label="Frequently Asked Questions">
  <div class="fq-road" aria-hidden="true"><i class="fq-strip"></i><img class="fq-pool" src="${R}assets/img/faq-pool.webp" alt="" width="400" height="400" loading="lazy"><span class="fq-mini"><img src="${R}assets/img/faq-jeep.webp" alt="" width="307" height="620"></span></div>
  <div class="fq-qs">
${QA.map(([id,q,a],i)=>`    <details class="fq-q" id="${id}"${i?'':' open'}><summary><h2>${esc(q)}</h2><i></i></summary><div class="fq-a"><div><p>${esc(a)}</p>${i<QA.length-1?`<button class="fq-next" type="button"><span>Next question</span>${icon.next}</button>`:''}</div></div></details>`).join('\n')}
  </div>
</section>
<section class="fq-ask panel" id="ask" aria-labelledby="ask-h">
  <div class="fq-ask-t"><h2 id="ask-h">Still have a question?</h2><p>Ask us here and we will reply by email.</p></div>
  <div class="fq-box">
    <form class="fq-form" novalidate aria-label="Ask a question">
      <p class="fl"><input id="q-name" name="name" type="text" autocomplete="name" placeholder=" " required aria-describedby="e-name"><label for="q-name">Your Name*</label><span class="er" id="e-name" aria-live="polite"></span></p>
      <p class="fl"><input id="q-email" name="email" type="email" autocomplete="email" placeholder=" " required aria-describedby="e-email"><label for="q-email">Email*</label><span class="er" id="e-email" aria-live="polite"></span></p>
      <p class="fl ms"><textarea id="q-msg" name="question" rows="3" placeholder=" " required aria-describedby="e-question"></textarea><label for="q-msg">Your Question*</label><span class="er" id="e-question" aria-live="polite"></span></p>
      <p class="fl cap"><input id="q-cap" name="cap" type="text" inputmode="numeric" autocomplete="off" placeholder=" " required aria-describedby="e-cap" maxlength="3"><label for="q-cap">Security check: <span class="cap-q">3 + 4</span> =*</label><span class="er" id="e-cap" aria-live="polite"></span></p>
      <p class="hp" aria-hidden="true"><label for="q-web">Leave this empty</label><input id="q-web" name="website" type="text" tabindex="-1" autocomplete="off"></p>
      <div class="fq-go"><button class="btn" type="submit"><span>Send Question</span><i>${icon.out}</i></button></div>
    </form>
    <div class="fq-ok" role="status" tabindex="-1" hidden><p class="fq-ty">Thank you<span></span>.</p><p>Your question is on its way to us. We will reply by email soon.</p><button type="button">Ask another question</button></div>
  </div>
</section>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>

${videos(R)}

${reviews(R)}`;
export const build=outRoot=>page({crumbs:[['FAQs','faqs/']],path:'faqs/',title:'View Travel FAQs | Keep Travelling',desc:'Get answers before you travel with Keep Travelling. Browse our FAQs for expert guidance on African safaris, bookings, payments, and more.',og:'faq-og.jpg',ogAlt:'Frequently Asked Questions: a safari car on a red track in the shape of a question mark',css:['faq.css'],js:['faq.js'],main},outRoot);
