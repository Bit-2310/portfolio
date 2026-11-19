import { Browser,sleep } from '../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';
import {createServer} from 'node:http';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('.'),out='.impeccable/review/scroll';mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp','.svg':'image/svg+xml','.pdf':'application/pdf'};
const server=createServer((req,res)=>{try{const p=resolve(root,decodeURIComponent(req.url.split('?')[0]).replace(/^\//,'')||'index.html');if(!p.startsWith(root+'/')&&!p.startsWith(root+'\\'))throw Error();res.setHeader('Content-Type',types[extname(p)]||'application/octet-stream');res.end(readFileSync(p));}catch{res.statusCode=404;res.end('Not found');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}/`;
const browser=await Browser.launch(),result={chapters:[],responsive:[],reducedMotion:{}};
const hash=page=>page.eval(()=>document.querySelector('#dna-canvas').toDataURL());
async function seek(page,id,offset=0){
 await page.eval(({id,offset})=>{const node=document.getElementById(id),r=node.getBoundingClientRect(),compact=innerWidth<=900,anchorOffset=compact&&id!=='research-intro'?innerHeight*.5:Math.min(r.height*.1,100);scrollTo({top:scrollY+r.top+anchorOffset-innerHeight*(compact?.65:.42)+110+offset,behavior:'instant'});},{id,offset});
 await sleep(180);
}
try {
 const desktop=await browser.newPage({width:1440,height:900});await desktop.goto(url);
 assert.ok(await desktop.eval(()=>document.querySelector('.dna-ready')));
 for(const id of ['research-intro','openvax','spatial','tinyvariant','runrisk','experience','about','contact']){
  await seek(desktop,id);
  const state=await desktop.eval(()=>({chapter:document.querySelector('.research-scene').dataset.chapter,title:document.querySelector('.chapter-title').textContent,stickyTop:document.querySelector('.journey-sticky').getBoundingClientRect().top,overflow:document.documentElement.scrollWidth-innerWidth}));
  assert.equal(state.chapter,id);assert.equal(state.overflow,0);result.chapters.push(state);
  await desktop.screenshot({path:`${out}/desktop-${id}.png`,format:'png'});
 }
 await seek(desktop,'spatial');const held=await hash(desktop);await sleep(200);assert.equal(held,await hash(desktop));
 await seek(desktop,'spatial',35);assert.equal(held,await hash(desktop));result.holdsExactPoseWithinChapter=true;
 await seek(desktop,'tinyvariant');assert.notEqual(held,await hash(desktop));result.poseChangesBetweenChapters=true;
 await desktop.eval(()=>document.querySelector('.motion-toggle').click());
 await seek(desktop,'tinyvariant',-50);const paused=await hash(desktop);await seek(desktop,'tinyvariant',50);assert.equal(paused,await hash(desktop));result.pauseFreezesTravel=true;
 await desktop.eval(()=>document.querySelector('.motion-toggle').click());
 for(const width of [320,390,696,768,900,901,1024,1440]){
  await desktop.setViewport({width,height:900,mobile:width<600});
  await desktop.eval(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await sleep(120);
  const state=await desktop.eval(()=>({width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,projects:document.querySelectorAll('.project').length}));assert.equal(state.overflow,0);assert.equal(state.projects,4);result.responsive.push(state);
 }
 await desktop.eval(()=>document.querySelectorAll('details').forEach(d=>d.open=false));
 await desktop.setViewport({width:1440,height:900});await desktop.eval(()=>document.querySelector('[data-lens="research"]').click());await seek(desktop,'spatial');assert.equal(await desktop.eval(()=>document.querySelector('.research-scene').dataset.chapter),'spatial');result.followsReorderedProjects=true;
 await desktop.eval(()=>document.querySelector('[data-lens="all"]').click());
 const mobile=await browser.newPage({width:390,height:844,mobile:true});await mobile.goto(url);
 for(const id of ['research-intro','openvax','spatial','tinyvariant','runrisk','contact']){
  await seek(mobile,id);assert.equal(await mobile.eval(()=>document.querySelector('.research-scene').dataset.chapter),id);
  await mobile.screenshot({path:`${out}/mobile-${id}.png`,format:'png'});
 }
 // Photograph every tenth of the real content journey, not artificial blank scroll holds.
 for(const [page,name] of [[desktop,'desktop'],[mobile,'mobile']]){
  const range=await page.eval(()=>document.documentElement.scrollHeight-innerHeight);
  for(let index=0;index<=10;index++){await page.eval(y=>scrollTo({top:y,behavior:'instant'}),range*index/10);await sleep(110);await page.screenshot({path:`${out}/${name}-progress-${String(index*10).padStart(3,'0')}.jpg`,format:'jpeg',quality:66});}
 }
 const reduced=await browser.newPage({width:390,height:844,mobile:true,reducedMotion:true});await reduced.goto(url);
 await seek(reduced,'openvax');const reducedA=await reduced.eval(()=>document.querySelector('.scene-viewport').getBoundingClientRect().toJSON());await reduced.screenshot({path:`${out}/reduced-openvax.png`,format:'png'});
 const reducedShape=await reduced.eval(()=>({disabled:document.querySelector('.motion-toggle').disabled,animation:getComputedStyle(document.querySelector('h1 span')).animationName}));assert.equal(reducedShape.disabled,true);assert.equal(reducedShape.animation,'none');result.reducedMotion=reducedShape;
 result.errors=[...desktop.consoleErrors,...mobile.consoleErrors,...reduced.consoleErrors];assert.equal(result.errors.length,0);
 writeFileSync(`${out}/checks.json`,JSON.stringify(result,null,2));console.log(JSON.stringify(result));
} finally {await browser.close();await new Promise(r=>server.close(r));}
