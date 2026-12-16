// About Us: two chairs by the river, Julia's story, and the paperwork nobody sees.
import {page,btn,videos,reviews} from './kit.mjs';
// the seven papers on the desk. First numbers: size and middle of the sheet on a 1416 x 836 desk, then the same for an upright 366 x 640 desk, then how crooked it lies.
// They end as one pile with its lower left corner at PILE.
const PILE=[[650,770],[20,474]];
const papers=[
 ['mail','The countless emails.',[330,204,700,206],[170,106,92,262],-5,R=>`<img src="${R}assets/img/contact-stamp.webp" alt="" width="420" height="560"><svg class="ab-pm" viewBox="0 0 150 60" aria-hidden="true"><circle cx="118" cy="30" r="27"/><circle cx="118" cy="30" r="18"/><path d="M2 14c9-7 16-7 25 0s16 7 25 0 16-7 25 0 16 7 25 0M2 26c9-7 16-7 25 0s16 7 25 0 16-7 25 0 16 7 25 0M2 38c9-7 16-7 25 0s16 7 25 0 16-7 25 0 16 7 25 0"/></svg>`],
 ['map','The carefully planned routes.',[312,244,1190,212],[152,120,278,270],4,()=>`<svg viewBox="0 0 312 244" preserveAspectRatio="none" aria-hidden="true"><path class="w" d="M-5 190C40 176 58 214 104 196s52-58 96-60 60 40 118 12v60c-50 22-70-12-112-6s-58 54-104 60-70-18-107-6z"/><path class="c" d="M20-6c10 40 62 44 76 18S150-20 168 20s60 34 72 10 30-20 80-12M-6 60c34-12 58 20 98 8s48-22 84 2 62 8 84-10 40-8 56-4M-6 108c30-14 46 16 88 10s50-26 80-8"/><path class="r" d="M44 62c30-26 62 28 92 16s34-46 72-38 30 46 62 44"/><circle cx="44" cy="62" r="7"/><circle cx="136" cy="78" r="7"/><circle cx="208" cy="40" r="7"/><circle cx="270" cy="84" r="7"/></svg>`],
 ['pass','The flight connections.',[372,156,862,420],[178,88,97,369],3,()=>`<svg class="ab-pl" viewBox="0 0 24 24" aria-hidden="true"><path d="M21.500 2.500c-1-1-2.700-.8-3.800.3L14 6.500 4.600 4.200 3 5.800l7.700 4-3.600 3.700-3-.5L3 14.200l4 2.800 2.800 4 1.200-1.200-.5-3 3.700-3.600 4 7.700 1.600-1.600L17.500 10l3.700-3.700c1.100-1.100 1.300-2.800.3-3.800z"/></svg><i class="ab-bar"></i>`],
 ['key','The lodge recommendations.',[236,296,1264,548],[142,134,288,401],-4,R=>`<img src="${R}assets/img/key-13.webp" alt="" width="330" height="798">`],
 ['plan','The contingency plans.',[276,216,194,598],[152,104,88,471],4,()=>`<svg viewBox="0 0 276 120" aria-hidden="true"><path class="g" d="M24 62h92"/><path class="g" d="M160 62h92"/><path class="x" d="M127 51l22 22M149 51l-22 22"/><path class="o" d="M66 62c14 0 14-40 34-40h76c20 0 20 40 34 40"/><circle cx="24" cy="62" r="8"/><circle cx="252" cy="62" r="8"/></svg>`],
 ['late','The <em>last-minute</em> changes.',[250,222,512,594],[136,106,80,580],-6,()=>`<svg viewBox="0 0 250 110" aria-hidden="true"><path class="g" d="M22 24h130M22 50h96M22 76h150"/><path class="o" d="M16 28c40-8 90 2 142-8M180 24h46M16 54c30-9 70 3 108-7M140 50c20-4 50 3 84-2"/></svg>`],
 ['tick','The small details that most travellers never notice because everything simply works.',[344,262,884,642],[176,150,268,551],2,()=>`<svg viewBox="0 0 120 110" aria-hidden="true"><path class="g" d="M36 20h74M36 54h60M36 88h68"/><path class="o" d="M8 20l7 7 13-17M8 54l7 7 13-17M8 88l7 7 13-17"/></svg>`]
];
const vars=(p,n)=>[p[2],p[3]].map(([w,h,x,y],k)=>{const s=k?3:7,[l,b]=PILE[k],cx=l+n*s+w/2,cy=b-n*s-h/2,m=k?'m':'d';return `--${m}w:${w};--${m}h:${h};--${m}l:${l+n*s};--${m}t:${b-n*s-h};--${m}x:${x-cx};--${m}y:${y-cy}`}).join(';');
const paper=(R,p,n)=>`<span class="ab-pa ab-${p[0]}" style="--n:${n};--r:${p[4]};${vars(p,n)}">${p[5](R)}<b>${p[1]}</b></span>`;
const print=(R,f,w,h,alt,cls)=>`<figure class="ab-ph ${cls}"><img src="${R}assets/site/about/${f}.webp" alt="${alt}" width="${w}" height="${h}" loading="lazy"></figure>`;
const steam=n=>`<svg class="ab-st s${n}" viewBox="0 0 60 150"><path d="M22 148c-16-22 18-34 6-58s14-32 6-56 8-22 4-32"/><path d="M38 148c14-18-12-36 2-56s-12-30-2-50"/></svg>`;

const main=R=>`<section class="ab-sit">
  <div class="ab-bg"><div class="ab-rig"><img src="${R}assets/img/about-chairs.webp" srcset="${R}assets/img/about-chairs-m.webp 1600w, ${R}assets/img/about-chairs.webp 2688w" sizes="(max-width:900px) 190vw, 108vw" alt="Two empty orange canvas safari chairs on a river bank at dawn, with two steaming mugs and a notebook on the little table between them" width="2688" height="1512" fetchpriority="high"><span aria-hidden="true">${steam(1)}${steam(2)}</span></div></div>
  <h1><span>About</span> <span>Us</span></h1>
  <div class="ab-fr" aria-hidden="true"><div class="ab-rig"><img src="${R}assets/img/about-backs.webp" alt="" width="1440" height="222" fetchpriority="high"></div></div>
  <h2>Every unforgettable journey begins with someone you can trust</h2>
</section>

<section class="ab-mem">
  <p>When people remember an African holiday years later, they usually talk about the sunrise over the Serengeti, the elephant that wandered past their lodge, the laughter around a campfire, or the quiet moment they watched the sun disappear behind the Zambezi River.</p>
  ${print(R,'river-sunset',600,520,'The sun going down over the islands of the Zambezi River','')}
</section>

<section class="ab-desk"><div class="ab-pin">
  <p class="ab-rare">What they rarely see is everything that happened before those moments became memories.</p>
  <div class="ab-top">
    <p class="ab-papers">${papers.map((p,n)=>paper(R,p,n)).join(' ')}</p>
    ${print(R,'julia',1349,1166,'Julia Zieve smiling by the sea','ab-jz')}
  </div>
  <p class="ab-in">That is where Julia Zieve comes in.</p>
</div></section>

<section class="ab-who">
  <p class="ab-l">For many of our clients, Julia is the first person they speak to and the person they remember long after they return home. She has built her reputation not through flashy sales pitches, but through something much more valuable—earning people’s trust.</p>
  <p>Over many years, Julia has planned luxury holidays, private safaris, family adventures, business travel, golf tours, beach escapes, and complex multi-country itineraries throughout Africa. Every journey is different, but her approach never changes. She listens carefully, asks the right questions, pays attention to the smallest details, and treats every trip as if it were her own.</p>
  <p>Travel can become complicated very quickly. Flights change. Lodges fill unexpectedly. Connections don’t always work as planned. Families have different priorities. Business schedules shift. Sometimes the smallest change creates a chain reaction that affects an entire itinerary.</p>
</section>

<section class="ab-say">
  <p><span>Where others see problems,</span> <span><mark>Julia sees solutions.</mark></span></p>
</section>

<section class="ab-calm">
  ${print(R,'julia-evening',2048,1770,'Julia at a restaurant in the evening, smiling','')}
  <p class="ab-l">Clients regularly describe her as calm under pressure, organised, responsive, reliable and reassuring. One traveller wrote that she <mark>“instils a calm feeling”</mark> because every detail is handled with care. Another described her service as <mark>“nothing short of a gold standard.”</mark> Those words are especially meaningful because they come from people who have experienced her dedication <em>first-hand.</em></p>
  <p>Many of our clients return year after year. Some have trusted Julia to plan their travels for more than a decade, while others have relied on her expertise for over twenty years. Relationships like these aren’t built through <em>marketing—they’re</em> built through consistency, honesty, and always being there when it matters most.</p>
</section>

<section class="ab-way panel">
  <p class="ab-xl">At Keep Travelling, we believe there is a world of difference between booking a holiday and designing a journey.</p>
  <p class="ab-l">Anyone can search for flights or compare hotel prices online. Creating an exceptional African experience requires something much deeper. It takes local knowledge, trusted relationships, careful planning, and genuine understanding of what each traveller hopes to experience.</p>
  <div><p>Africa is an extraordinary continent, but it rewards thoughtful planning. Every destination has its own seasons, wildlife movements, cultures, transport networks, and hidden gems. Choosing the right lodge, combining destinations that work naturally together, allowing enough time to enjoy each experience, and anticipating the unexpected are all part of creating a seamless journey.</p>
  <p>That is why Julia spends time getting to know every client before making recommendations. Whether you are dreaming of your first safari, celebrating a special anniversary, planning a family adventure, combining a safari with an Indian Ocean beach escape, organising a golfing holiday, or travelling for business, every itinerary is carefully tailored to fit your interests, pace and expectations.</p></div>
</section>

<section class="ab-duo">
  <div><p class="ab-l">Behind Julia is a trusted network of carefully selected partners throughout Africa—people and properties that share the same commitment to exceptional service, reliability and attention to detail. These long-standing relationships allow us to recommend destinations and experiences with confidence.</p>
  <p>While Julia oversees the planning and day-to-day care of our clients, Keep Travelling was built around a shared passion for showcasing the very best of Africa. Together, our team believes that travel should feel personal, never transactional, and that every client deserves honest advice, thoughtful planning and genuine support from beginning to end.</p></div>
  ${print(R,'couple',2048,1770,'Julia and Rael Zieve together beside a palm-lined pool','')}
</section>

<section class="ab-goal">
  <p class="ab-big">Our goal has never been to become the biggest African travel company.</p>
  <p class="ab-sm">Our goal is much simpler.</p>
  <p class="ab-l">We want every client to feel completely confident that someone is looking after them before they travel, while they are travelling, and long after they return home.</p>
  <p class="ab-lux">Because the greatest luxury isn’t always a five-star lodge or a private safari vehicle.</p>
  <p class="ab-xl">Sometimes, it’s simply knowing that someone genuinely cares about your journey as much as you do.</p>
</section>

<section class="ab-end panel">
  ${print(R,'river-dusk',600,520,'Chairs around a camp fire on the river bank after sunset','')}
  <div><p class="ab-l">If that’s the kind of travel experience you’re looking for, we’d be honoured to help you discover Africa.</p></div>
  <p class="ab-wel">Welcome to <span>Keep Travelling.</span></p>
  ${btn('Contact Us',R+'contact-us/','btn-ink')}
</section>

${videos(R,'Our References','From thrilling adventures to relaxed luxury escapes.')}

${reviews(R,'What Customers Say','Our Most Popular African experience, carefully selected for unforgettable journeys.')}`;

export const build=outRoot=>page({path:'about-us/',title:'Why Choose Keep Travelling Africa? Book Today',desc:'Discover why Keep Travelling Africa is trusted for tailor-made safaris, luxury holidays, expert travel planning, and unforgettable African adventures.',ogAlt:'Two safari chairs on a river bank at dawn',og:'about-og.jpg',ogAlt:'Two folding chairs facing an African river at sunset',css:['about.css'],js:['about.js'],main},outRoot);
