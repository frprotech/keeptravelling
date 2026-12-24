/* Privately Guided: Rael speaks. The hero is the same airstrip as the home page teaser (the client asked for them to match).
   After it there are two parts and no more (client, round 3): the personal journey under the sunset, and Rael with the one call to action.
   Everything else the client wrote opens with Read More. Text: the client's own */
import {page,btn,videos,reviews} from './kit.mjs';
const main=R=>`<section class="pg-hero">
  <img src="${R}assets/img/guided-airstrip.webp" alt="Two travellers met beside a small plane on a bush airstrip" width="2200" height="1238" fetchpriority="high">
  <h1><span>Privately</span> <span>Guided</span></h1>
</section>
<!--crumbs-->

<section class="pg-a">
  <div class="pg-sky">
    <picture><source media="(max-width:760px)" srcset="${R}assets/img/guide-sky.webp" width="1200" height="1770"><img src="${R}assets/site/guided/arms-up.webp" alt="A traveller seen from behind with both arms raised to an orange sunset over the sea" width="2048" height="1770" loading="lazy"></picture>
    <h2>A genuinely personal travel experience</h2>
  </div>
  <div class="pg-tx">
    <p class="st-lead">Every traveller has different expectations. Rather than following a rigid timetable, we shape the journey around your interests whenever possible.</p>
    <div>
      <p>Because I travel with you personally, we can adapt where practical and respond to changing circumstances. For example, we may stay longer at an incredible wildlife sighting, adjust the day’s schedule or take advantage of an unexpected opportunity that wasn’t part of the original plan.</p>
      <div class="rm"><div class="rm-in"><div class="st-more">
        <p>Some guests want to spend hours photographing wildlife, while others dream of relaxing on pristine beaches or enjoying Africa’s finest golf courses. Families often prefer a slower pace, whereas couples celebrating a special occasion may want something more exclusive and intimate.</p>
        <h3>Your holiday begins the moment you leave home</h3>
        <p>A luxury holiday shouldn’t start with stress. Long airport queues, unfamiliar terminals, flight connections, immigration procedures and baggage transfers can quickly become overwhelming, especially if you’re travelling long distances or visiting Africa for the first time.</p>
        <p>That’s why our privately guided service can begin from your chosen departure point. Whether you’re flying from the United Kingdom, South Africa or another agreed location, I’ll meet you before your journey starts and travel alongside you throughout the experience.</p>
        <p>Together we’ll check in, navigate security, manage flight connections, complete immigration formalities and arrive knowing every detail has already been carefully planned. As a result, you can focus on the excitement of your adventure instead of worrying about logistics.</p>
        <h3>A service that is never outsourced</h3>
        <p>This is one of the most exclusive experiences Keep Travelling offers, so I personally deliver every privately guided journey. When you book one of our Privately Guided African Tours, you travel with me from beginning to end.</p>
        <h3>Luxury is travelling without uncertainty</h3>
        <p>Luxury isn’t defined only by five-star lodges or private safari vehicles. Instead, real luxury comes from knowing someone is quietly taking care of every detail while you enjoy the journey.</p>
      </div></div></div>
    </div>
  </div>
</section>

<section class="pg-me panel">
  <figure><img src="${R}assets/site/guided/rael.webp" alt="Rael Zieve smiling by the sea at dusk, harbour lights behind him" width="2048" height="1770" loading="lazy"></figure>
  <div class="pg-met">
    <h2>More than a guide</h2>
    <p class="st-lead">Ultimately, my role is simple: I want you to spend your time enjoying Africa instead of managing the details.</p>
    <div class="rm"><div class="rm-in"><div class="st-more">
      <p>Many people hear the phrase Private Guided African Tours and imagine someone pointing out wildlife during a game drive. However, this service goes far beyond traditional guiding.</p>
      <p>I help manage flights, transfers, accommodation, restaurant reservations, special celebrations, itinerary adjustments and unexpected challenges throughout your journey. Meanwhile, you can relax knowing someone is always looking ahead and solving problems before they become stressful.</p>
      <p>If you’re looking for a truly personal African travel experience, I’d be honoured to share the journey with you and help create memories that will last a lifetime.</p>
    </div></div></div>
    <p class="pg-sign">I look forward to welcoming you to Africa. <b>Rael Zieve</b> <span>Founder, Keep Travelling</span></p>
    ${btn('Contact Us',R+'contact-us/')}
  </div>
</section>

${videos(R)}
${reviews(R)}`;
export const build=outRoot=>page({crumbs:[['Privately Guided','privately-guided/']],path:'privately-guided/',title:'Private Guided African Safaris | Keep Travelling',desc:'Book a privately guided African safari with Keep Travelling. Enjoy personalized itineraries, expert guides, and unforgettable travel experiences.',og:'guide-og.jpg',ogAlt:'An orange front door that opens onto the African savanna',css:['guided.css','story.css'],main},outRoot);
