// Writes the pages made from templates.
//   node templates/build.mjs                  every page
//   node templates/build.mjs tours            every tour that has a data file
//   node templates/build.mjs tours/12-nights-botswana   one page
//   node templates/build.mjs legal/cookies              one of the four legal pages, written to cookies/
// A new tour, destination, activity, blog post or podcast episode = one new JSON file in templates/data/<kind>/, then run this.
import fs from 'node:fs';import path from 'node:path';import {ROOT} from './kit.mjs';
const here=path.join(ROOT,'templates'),want=process.argv[2]||'',out=process.env.OUT||ROOT;
for(const kind of ['tours','destinations','activity','properties','blog','podcast','legal']){
  const t=path.join(here,kind+'.mjs'),dir=path.join(here,'data',kind);if(!fs.existsSync(t)||!fs.existsSync(dir))continue;
  const {build}=await import(t);
  for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort()){const slug=f.slice(0,-5);if(want&&want!==kind&&want!==`${kind}/${slug}`)continue;
    console.log(build({slug,...JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'))},out))}}
for(const n of ['about-us','faqs','privately-guided']){const t=path.join(here,n+'.mjs');if(fs.existsSync(t)&&(!want||want===n))console.log((await import(t)).build(out))}
const {sync}=await import(path.join(here,'sync-header.mjs'));if(!want)sync(out);
