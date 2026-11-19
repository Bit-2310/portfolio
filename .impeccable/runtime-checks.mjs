import { Browser } from '../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('.');
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.webp':'image/webp','.svg':'image/svg+xml','.pdf':'application/pdf','.csv':'text/csv'};
const server=createServer((req,res)=>{try { const path=resolve(root,decodeURIComponent(req.url.split('?')[0]).replace(/^\/portfolio\//,'/').replace(/^\//,'') || 'index.html'); if(!path.startsWith(root+'/') && !path.startsWith(root+'\\'))throw Error('outside root');res.setHeader('Content-Type',types[extname(path)]||'application/octet-stream');res.end(readFileSync(path));}catch{res.statusCode=404;res.end('Not found');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url=`http://127.0.0.1:${server.address().port}/`;
let browser;
const result={};
try {
 browser=await Browser.launch();
 for(const [name,width,height] of [['desktop',1440,900],['tablet',768,1024],['mobile',390,844]]) {
  const page=await browser.newPage({width,height,mobile:width<600});await page.goto(url);
  await page.eval(async()=>{await Promise.all([...document.images].map(async img=>{img.loading='eager';await img.decode();}));});
  await page.screenshot({path:`.impeccable/review/${name}.png`,format:'png'});
  await page.screenshot({path:`.impeccable/review/${name}-full.png`,format:'png',fullPage:true});
  result[name]=await page.eval(()=>({overflow:document.documentElement.scrollWidth-innerWidth,projects:document.querySelectorAll('.project').length,brokenImages:[...document.images].filter(i=>!i.complete||!i.naturalWidth).length}));
  assert.equal(result[name].overflow,0);assert.equal(result[name].brokenImages,0);
  await page.close();
 }
 const nojs=await browser.newPage({width:390,height:844,mobile:true});
 await nojs.send('Emulation.setScriptExecutionDisabled',{value:true});
 await nojs.goto(url);
 result.noJavaScript=await nojs.eval(()=>({projects:document.querySelectorAll('.project').length,navVisible:getComputedStyle(document.querySelector('nav')).display!=='none',overflow:document.documentElement.scrollWidth-innerWidth,heading:document.querySelector('h1').innerText,controlsHidden:document.querySelector('.lens-controls').hidden}));
 assert.equal(result.noJavaScript.projects,4);assert.equal(result.noJavaScript.navVisible,true);assert.equal(result.noJavaScript.overflow,0);assert.equal(result.noJavaScript.controlsHidden,true);
 await nojs.screenshot({path:'.impeccable/review/no-js-mobile.png',format:'png'});
 const reduced=await browser.newPage({width:390,height:844,mobile:true,reducedMotion:true});await reduced.goto(url);
 result.reducedMotion=await reduced.eval(()=>({requested:matchMedia('(prefers-reduced-motion:reduce)').matches,headingAnimation:getComputedStyle(document.querySelector('h1 span')).animationName,scrollBehavior:getComputedStyle(document.documentElement).scrollBehavior,fonts:[...document.fonts].map(f=>({family:f.family,status:f.status})),consoleErrors:0}));
 assert.equal(result.reducedMotion.requested,true);assert.equal(result.reducedMotion.headingAnimation,'none');assert.equal(result.reducedMotion.scrollBehavior,'auto');
 assert.ok(result.reducedMotion.fonts.some(f=>f.family==='Bricolage Grotesque'&&f.status==='loaded'));assert.ok(result.reducedMotion.fonts.some(f=>f.family==='Public Sans'&&f.status==='loaded'));
 await reduced.screenshot({path:'.impeccable/review/reduced-motion-mobile.png',format:'png'});
 const missing=await browser.newPage({width:390,height:844,mobile:true});await missing.goto(url+'404.html');
 result.notFound=await missing.eval(()=>({heading:document.querySelector('h1').innerText,overflow:document.documentElement.scrollWidth-innerWidth,fonts:[...document.fonts].map(f=>({family:f.family,status:f.status}))}));assert.equal(result.notFound.overflow,0);
 await missing.screenshot({path:'.impeccable/review/404-mobile.png',format:'png'});
 result.errors=[...nojs.consoleErrors,...reduced.consoleErrors,...missing.consoleErrors];assert.equal(result.errors.length,0);
 writeFileSync('.impeccable/review/runtime-checks.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
} finally {if(browser)await browser.close();await new Promise(r=>server.close(r));}
