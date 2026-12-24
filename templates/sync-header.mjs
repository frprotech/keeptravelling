// The hand-made pages (home, tours, destinations, activities, properties, podcast, blog, contact) carry their own copy of the header and the footer.
// This puts templates/parts/header.html and footer.html into each of them, so both are the same everywhere. build.mjs runs it at the end.
import fs from 'node:fs';import path from 'node:path';import {ROOT} from './kit.mjs';
const pages={'index.html':'','tours/index.html':'tours','destinations/index.html':'destinations','activity/index.html':'activity','properties/index.html':'properties','podcast/index.html':'podcast','blog/index.html':'blog','contact-us/index.html':'contact-us'};
const read=n=>fs.readFileSync(path.join(ROOT,'templates/parts',n+'.html'),'utf8').trim();
const part=read('header'),foot=read('footer');
export function sync(out=ROOT){
  for(const [f,me] of Object.entries(pages)){
    const file=path.join(out,f);if(!fs.existsSync(file))continue;
    let s=fs.readFileSync(file,'utf8');const R='../'.repeat(f.split('/').length-1);
    let h=part.replaceAll('{{R}}',R);
    if(!R)h=h.replace('class="brand" href=""','class="brand" href="./"');
    if(me)h=h.replaceAll(`href="${R}${me}/"`,'href="./" aria-current="page"');
    const a=s.indexOf('<a class="skip"'),d=s.indexOf('id="drawer"'),b=s.indexOf('</div></div>',d)+12;
    if(a<0||d<0||b<12)throw new Error('header not found in '+f);
    s=s.slice(0,a)+h+s.slice(b);
    let g=foot.replaceAll('{{R}}',R);if(me)g=g.replaceAll(`href="${R}${me}/"`,'href="./" aria-current="page"');
    const c=s.indexOf('<footer class="foot'),e=s.indexOf('</footer>',c)+9;if(c<0||e<9)throw new Error('footer not found in '+f);
    s=s.slice(0,c)+g+s.slice(e);
    s=s.replace(/<link rel="icon" href="([^"]*)assets\/img\/favicon\.svg" type="image\/svg\+xml">/,'<link rel="icon" href="$1assets/img/favicon.png" type="image/png" sizes="512x512">');
    fs.writeFileSync(file,s);console.log('header and footer synced',f)}
}
if(process.argv[1]&&process.argv[1].endsWith('sync-header.mjs'))sync();
