/* About Us. After the picture there are two parts and no more (client, round 3): Julia, and Keep Travelling with the one call to action.
   Each part shows a heading, a lead and a short text; the rest of the client's words opens with Read More.
   In WordPress: per part a heading, a lead, a text, a "read more" text and a picture. Text: the client's own */
import {page,btn,videos,reviews} from './kit.mjs';
const steam=n=>`<svg class="ab-st s${n}" viewBox="0 0 60 150"><path d="M22 148c-16-22 18-34 6-58s14-32 6-56 8-22 4-32"/><path d="M38 148c14-18-12-36 2-56s-12-30-2-50"/></svg>`;
const more=h=>`<div class="rm"><div class="rm-in"><div class="st-more">${h}</div></div></div>`;

const main=R=>`<section class="ab-sit">
  <div class="ab-bg"><div class="ab-rig"><img src="${R}assets/img/about-chairs.webp" srcset="${R}assets/img/about-chairs-m.webp 1600w, ${R}assets/img/about-chairs.webp 2688w" sizes="(max-width:900px) 190vw, 108vw" alt="Two empty orange canvas safari chairs on a river bank at dawn, with two steaming mugs and a notebook on the little table between them" width="2688" height="1512" fetchpriority="high"><span aria-hidden="true">${steam(1)}${steam(2)}</span></div></div>
  <h1><span>About</span> <span>Us</span></h1>
  <div class="ab-fr" aria-hidden="true"><div class="ab-rig"><img src="${R}assets/img/about-backs.webp" alt="" width="1440" height="222" fetchpriority="high"></div></div>
  <h2>Every unforgettable journey begins with someone you can trust</h2>
</section>
<!--crumbs-->

<section class="st st-a">
  <figure class="st-ph"><img src="${R}assets/site/about/julia.webp" alt="Julia Zieve smiling by the sea" width="1349" height="1166" loading="lazy"></figure>
  <div class="st-t">
    <h2>Where others see problems, Julia sees solutions.</h2>
    <p class="st-lead">For many of our clients, Julia is the first person they speak to and the person they remember long after they return home. She has built her reputation not through flashy sales pitches, but through something much more valuable—earning people’s trust.</p>
    <p>Clients regularly describe her as calm under pressure, organised, responsive, reliable and reassuring. One traveller wrote that she <mark>“instils a calm feeling”</mark> because every detail is handled with care. Another described her service as <mark>“nothing short of a gold standard.”</mark> Those words are especially meaningful because they come from people who have experienced her dedication first-hand.</p>
    ${more(`<p>Over many years, Julia has planned luxury holidays, private safaris, family adventures, business travel, golf tours, beach escapes, and complex multi-country itineraries throughout Africa. Every journey is different, but her approach never changes. She listens carefully, asks the right questions, pays attention to the smallest details, and treats every trip as if it were her own.</p>
    <p>Travel can become complicated very quickly. Flights change. Lodges fill unexpectedly. Connections don’t always work as planned. Families have different priorities. Business schedules shift. Sometimes the smallest change creates a chain reaction that affects an entire itinerary.</p>
    <p>What they rarely see is everything that happened before those moments became memories. The countless emails. The flight connections. The carefully planned routes. The lodge recommendations. The contingency plans. The last-minute changes. The small details that most travellers never notice because everything simply works. That is where Julia Zieve comes in.</p>
    <p>Many of our clients return year after year. Some have trusted Julia to plan their travels for more than a decade, while others have relied on her expertise for over twenty years. Relationships like these aren’t built through marketing—they’re built through consistency, honesty, and always being there when it matters most.</p>`)}
  </div>
</section>

<section class="st st-b panel">
  <div class="st-t">
    <h2>Welcome to Keep Travelling.</h2>
    <p class="st-lead">At Keep Travelling, we believe there is a world of difference between booking a holiday and designing a journey.</p>
    <p>Because the greatest luxury isn’t always a five-star lodge or a private safari vehicle. Sometimes, it’s simply knowing that someone genuinely cares about your journey as much as you do.</p>
    <p>If that’s the kind of travel experience you’re looking for, we’d be honoured to help you discover Africa.</p>
    ${more(`<p>Anyone can search for flights or compare hotel prices online. Creating an exceptional African experience requires something much deeper. It takes local knowledge, trusted relationships, careful planning, and genuine understanding of what each traveller hopes to experience.</p>
    <p>Africa is an extraordinary continent, but it rewards thoughtful planning. Every destination has its own seasons, wildlife movements, cultures, transport networks, and hidden gems. Choosing the right lodge, combining destinations that work naturally together, allowing enough time to enjoy each experience, and anticipating the unexpected are all part of creating a seamless journey.</p>
    <p>That is why Julia spends time getting to know every client before making recommendations. Whether you are dreaming of your first safari, celebrating a special anniversary, planning a family adventure, combining a safari with an Indian Ocean beach escape, organising a golfing holiday, or travelling for business, every itinerary is carefully tailored to fit your interests, pace and expectations.</p>
    <p>Behind Julia is a trusted network of carefully selected partners throughout Africa—people and properties that share the same commitment to exceptional service, reliability and attention to detail. These long-standing relationships allow us to recommend destinations and experiences with confidence.</p>
    <p>While Julia oversees the planning and day-to-day care of our clients, Keep Travelling was built around a shared passion for showcasing the very best of Africa. Together, our team believes that travel should feel personal, never transactional, and that every client deserves honest advice, thoughtful planning and genuine support from beginning to end.</p>
    <p>Our goal has never been to become the biggest African travel company. Our goal is much simpler. We want every client to feel completely confident that someone is looking after them before they travel, while they are travelling, and long after they return home.</p>`)}
    ${btn('Contact Us',R+'contact-us/','btn-ink')}
  </div>
  <figure class="st-ph"><img src="${R}assets/site/about/couple.webp" alt="Julia and Rael Zieve together beside a palm-lined pool" width="2048" height="1770" loading="lazy"></figure>
</section>

${videos(R)}

${reviews(R)}`;

export const build=outRoot=>page({crumbs:[['About Us','about-us/']],path:'about-us/',title:'Why Choose Keep Travelling Africa? Book Today',desc:'Discover why Keep Travelling Africa is trusted for tailor-made safaris, luxury holidays, expert travel planning, and unforgettable African adventures.',og:'about-og.jpg',ogAlt:'Two folding chairs facing an African river at sunset',css:['about.css','story.css'],main},outRoot);
