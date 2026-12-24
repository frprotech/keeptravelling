/* Payment Terms, Privacy Policy, Cookies, Terms and Conditions. One JSON file each in templates/data/legal/<slug>.json, address <slug>/
   In WordPress these are four ordinary pages in the default editor: a title and one text box. The list of headings beside the text makes itself.
   title      the h1          seo, desc   browser title and description
   content    normal text. Heading 2 = a part */
import {page,esc,text,parts} from './kit.mjs';
const ALL=[['payment-terms','Payment Terms'],['privacy-policy','Privacy Policy'],['cookies','Cookies'],['terms-and-conditions','Terms and Conditions']];
const id=t=>t.toLowerCase().replace(/&amp;|&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export function build(d,outRoot){
  const main=R=>{const all=parts(text(d.content,R),2),heads=all.filter(x=>x.head);
    return`<section class="lg-top"><!--crumbs--><h1>${esc(d.title)}</h1>
  <nav class="lg-tabs" aria-label="Legal">${ALL.map(([s,n])=>`<a href="${s===d.slug?'./" aria-current="page':`${R}${s}/`}">${n}</a>`).join('')}</nav></section>
<section class="lg-body${heads.length>1?'':' lg-one'}">
  ${heads.length>1?`<nav class="lg-nav" aria-label="On this page"><div>${heads.map(x=>`<a href="#${id(x.head)}">${esc(x.head)}</a>`).join('')}</div></nav>`:''}
  <div class="lg-tx">${all.map(x=>x.head?`<section id="${id(x.head)}"><h2>${esc(x.head)}</h2>${x.body}</section>`:x.body).join('\n')}</div>
</section>`};
  return page({crumbs:[[d.title,`${d.slug}/`]],path:`${d.slug}/`,title:d.seo||d.title,desc:d.desc,css:['legal.css'],main},outRoot)}
