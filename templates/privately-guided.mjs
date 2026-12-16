/* Privately Guided: Rael speaks. The hero is a front door that opens onto the savanna, after it six chapters.
   guided.js draws two dashed lines down the page, the way his own map is drawn: the dark one is you, leaving your door,
   the orange one is Rael, who joins you at chapter one and stays beside you to the last panel. Text: the client's own */
import {page,btn,videos,reviews} from './kit.mjs';
const ph=(R,n,alt,c)=>`<figure class="${c}"><img src="${R}assets/site/guided/${n}.webp" alt="${alt}" width="2048" height="1770" loading="lazy"></figure>`;
const main=R=>`<div class="pg-track"><section class="pg-hero">
  <div class="pg-rig">
    <picture><source media="(max-width:1000px) and (orientation:portrait)" srcset="${R}assets/img/guide-door-tall.webp" width="1600" height="2002"><source media="(max-width:800px)" srcset="${R}assets/img/guide-door-m.webp" width="1600" height="1019"><img class="pg-room" src="${R}assets/img/guide-door.webp" alt="A dark hallway with an orange front door standing open onto the savanna, where elephants walk past. A leather bag and a straw hat wait on the floor" width="2688" height="1712" fetchpriority="high"></picture>
    <h1><span>Privately</span> <span>Guided</span></h1>
    <i class="pg-shade" aria-hidden="true"></i>
  </div>
  <i class="pg-sun" aria-hidden="true"></i>
</section></div>

<div class="pg-walk">
<section class="pg-1">
  <h2>Your holiday begins the moment you leave home</h2>
  <div class="pg-1t">
    <p class="pg-b">A luxury holiday shouldn’t start with stress.</p>
    <p>Long airport queues, unfamiliar terminals, flight connections, immigration procedures and baggage transfers can quickly become overwhelming, especially if you’re travelling long distances or visiting Africa for the first time.</p>
    <p>That’s why our privately guided service can begin from your chosen departure point.</p>
    <p>Whether you’re flying from the United Kingdom, South Africa or another agreed location, I’ll meet you before your journey starts and travel alongside you throughout the experience.</p>
  </div>
  ${ph(R,'rael-driving','Rael Zieve smiling at the wheel, in sunglasses, on his way','pg-drive')}
  <p class="pg-steps"><span>Together we’ll check in,</span> <span>navigate security,</span> <span>manage flight connections,</span> <span>complete immigration formalities</span> <span>and arrive knowing every detail has already been carefully planned.</span></p>
  <p class="pg-1e">As a result, you can focus on the excitement of your adventure instead of worrying about logistics.</p>
</section>

<section class="pg-2">
  <div class="pg-sky">
    <figure class="pg-arms"><picture><source media="(max-width:760px)" srcset="${R}assets/img/guide-sky.webp" width="1200" height="1770"><img src="${R}assets/site/guided/arms-up.webp" alt="A traveller seen from behind with both arms raised to an orange sunset over the sea" width="2048" height="1770" loading="lazy"></picture></figure>
    <h2>A genuinely personal travel experience</h2>
    <p class="pg-back">Every traveller has different expectations.</p>
  </div>
  <div class="pg-2t">
    <p>Some guests want to spend hours photographing wildlife, while others dream of relaxing on pristine beaches or enjoying Africa’s finest golf courses. Families often prefer a slower pace, whereas couples celebrating a special occasion may want something more exclusive and intimate.</p>
    <p>Because I travel with you personally, we can adapt where practical and respond to changing circumstances. For example, we may stay longer at an incredible wildlife sighting, adjust the day’s schedule or take advantage of an unexpected opportunity that wasn’t part of the original plan.</p>
    <p class="pg-b">Rather than following a rigid timetable, we shape the journey around your interests whenever possible.</p>
  </div>
</section>

<section class="pg-3">
  ${ph(R,'map-finger','A finger pointing out a place on an unfolded street map','pg-finger')}
  <div class="pg-3t">
    <h2>More than a guide</h2>
    <p>Many people hear the phrase Private Guided African Tours and imagine someone pointing out wildlife during a game drive.</p>
    <p>However, this service goes far beyond traditional guiding.</p>
    <p>I help manage flights, transfers, accommodation, restaurant reservations, special celebrations, itinerary adjustments and unexpected challenges throughout your journey.</p>
    <p>Meanwhile, you can relax knowing someone is always looking ahead and solving problems before they become stressful.</p>
    <p class="pg-b">Ultimately, my role is simple: I want you to spend your time enjoying Africa instead of managing the details.</p>
  </div>
</section>

<section class="pg-4">
  <h2>A service that is never outsourced</h2>
  <p class="pg-4a">This is one of the most exclusive experiences Keep Travelling offers, so I personally deliver every privately guided journey.</p>
  <div class="pg-4b"><p>You’ll never arrive to discover that another representative has taken my place.</p>
  <p>Likewise, I never subcontract this service to another company or assign it to a local escort.</p></div>
  <p class="pg-4c">When you book one of our Privately Guided African Tours, you travel with me from beginning to end.</p>
  <p class="pg-4d">That promise is central to everything this service represents.</p>
</section>

<section class="pg-5">
  <h2>Built on first-hand African knowledge</h2>
  <div class="pg-5t"><p>Over the years, I’ve travelled extensively throughout Africa, visiting lodges, exploring safari regions, discovering coastal retreats and building trusted relationships with tourism professionals across the continent.</p>
  <p>Because of those experiences, I can offer practical advice that goes well beyond a standard itinerary.</p></div>
  ${ph(R,'old-map','Hands holding an old map on which a route is drawn in dashes, with arrows and a red cross','pg-map')}
  <p class="pg-5p">Perhaps I’ll recommend the perfect viewpoint for sunrise, suggest a hidden lunch stop, adjust the day’s plans after hearing about exceptional wildlife activity or explain local customs that enrich your experience.</p>
  <p class="pg-5e">Instead of relying on guidebooks, I share knowledge gained through years of travelling Africa myself.</p>
</section>

<section class="pg-6">
  <h2>Luxury is travelling without uncertainty</h2>
  <p class="pg-6a">Luxury isn’t defined only by five-star lodges or private safari vehicles.</p>
  <p class="pg-6b">Instead, real luxury comes from knowing someone is quietly taking care of every detail while you enjoy the journey.</p>
  <div class="pg-6c"><p>Our Privately Guided African Tours provide exactly that experience.</p>
  <p>From the moment you leave home until you return, you’ll travel with someone who planned your itinerary, understands your expectations and remains personally committed to making every day memorable.</p></div>
  <div class="pg-me">
    ${ph(R,'rael','Rael Zieve smiling by the sea at dusk, harbour lights behind him','pg-rael')}
    <div class="pg-met"><p>If you’re looking for a truly personal African travel experience, I’d be honoured to share the journey with you and help create memories that will last a lifetime.</p>
    <p class="pg-hi">I look forward to welcoming you to Africa.</p>
    <p class="pg-sign"><b>Rael Zieve</b> <span>Founder, Keep Travelling</span></p>
    ${btn('Contact Us',R+'contact-us/')}</div>
  </div>
</section>
</div>

${videos(R,'Our References','From thrilling adventures to relaxed luxury escapes.')}
${reviews(R,'What Customers Say','Our Most Popular African experience, carefully selected for unforgettable journeys.')}`;
export const build=outRoot=>page({path:'privately-guided/',title:'Private Guided African Safaris | Keep Travelling',desc:'Book a privately guided African safari with Keep Travelling. Enjoy personalized itineraries, expert guides, and unforgettable travel experiences.',og:'guide-og.jpg',ogAlt:'An orange front door that opens onto the African savanna',css:['guided.css'],js:['guided.js'],main},outRoot);
