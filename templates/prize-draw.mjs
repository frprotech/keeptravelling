// Prize draw: an elephant hands over a raffle ticket, and the form is that ticket. prize.css, prize.js
import {page,icon,videos,reviews,duo,ROOT} from './kit.mjs';
// name, label (the client's words), type, extra attributes. Every question is required but the one about the podcast
const F=[
  ['first','First Name','text','autocomplete="given-name" autocapitalize="words" data-m="Please fill in your first name."'],
  ['last','Last Name','text','autocomplete="family-name" autocapitalize="words" data-m="Please fill in your last name."'],
  ['phone','Phone Number','tel','autocomplete="tel" inputmode="tel" data-m="Please fill in your phone number."'],
  ['country','What country do you live in?','text','autocomplete="country-name" autocapitalize="words" data-m="Please tell us your country."'],
  ['platform','In which social media platform did you find this prize draw giveaway being advertised?','text','autocomplete="off" data-m="Please name the platform."'],
  ['link','Please add the link here','text','autocomplete="off" inputmode="url" autocapitalize="none" spellcheck="false" data-m="Please add the link."'],
  ['draw','Please tell us which current running prize draw would you like to be entered for?','text','autocomplete="off" data-m="Please name the prize draw."'],
  ['podcast',"What's your favourite part of the weekly podcast?",'area',''],
  ['email','Email','email','autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" data-m="Please fill in your email address."']];
const field=([n,l,t,a])=>{const id=`id="pz-${n}" name="${n}"`,e=t=='area'?'':` required aria-describedby="pe-${n}"`;
  return `<p class="pz-f"><label for="pz-${n}"${e?' class="rq"':''}>${l}</label>${t=='area'?`<textarea ${id} rows="1"></textarea>`:`<input ${id} type="${t}" ${a}${e}><span class="pz-er" id="pe-${n}" aria-live="polite"></span>`}</p>`};
export const build=out=>page({path:'prize-draw/',title:'Win Our Weekly Prize Draw | Keep Travelling',
  desc:'Enter the Keep Travelling Africa prize draw for a chance to win luxury safari holidays, exclusive travel experiences, and unforgettable African adventures.',
  og:'prize-og.jpg',ogAlt:'An elephant holding out an orange raffle ticket',css:['prize.css'],js:['prize.js'],
  main:R=>`<section class="pz">
  <h1><span class="pz-w">Win</span><span class="sr"> - </span><span class="pz-e">Enter Our Weekly&nbsp;Prize&nbsp;Draw</span></h1>
  <div class="pz-el"><img src="${R}assets/img/prize-elephant.webp" srcset="${R}assets/img/prize-elephant-m.webp 1300w, ${R}assets/img/prize-elephant.webp 2463w" sizes="(max-width:700px) 560px, 95vw" alt="A friendly African elephant holding out an orange raffle ticket with its trunk" width="2463" height="1312" fetchpriority="high"><canvas aria-hidden="true" hidden></canvas><a class="pz-go" href="#ticket" aria-label="Go to the prize draw ticket"><i>${icon.next}</i></a></div>
</section>

<section class="pz-sec">
  <div class="pz-t" id="ticket">
    <div class="pz-st"><div class="pz-p">
      <h2>Welcome to “Keep Travelling&nbsp;– Your African&nbsp;Story”</h2>
      <p>This form is simple to complete with 8 easy questions to answer. We ask that you take a moment to complete the questions correctly, as this could make the difference between winning and losing….. <strong>GOOD LUCK!!!</strong></p>
    </div></div>
    <div class="pz-bd"><form class="pz-p" method="post" novalidate aria-label="Enter Our Weekly Prize Draw">
      ${F.map(field).join('\n      ')}
      <div class="pz-sn"><button class="btn btn-ink" type="submit"><span>Send</span><i>${icon.out}</i></button></div>
    </form></div>
    <div class="pz-ok" role="status" tabindex="-1" hidden><p class="pz-ty">Thank you<span></span>.</p><p>Your ticket is on its way to us.</p><button type="button">Fill in another ticket</button></div>
  </div>
</section>

${duo(R)}

${videos(R)}

${reviews(R)}`},out||ROOT);
