import { Browser } from '../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const browser = await Browser.launch();
try {
  const page = await browser.newPage({width:1440,height:900,reducedMotion:true});
  await page.send('Emulation.setEmulatedMedia',{media:'print',features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await page.goto('http://127.0.0.1:8765/');
  const result = await page.eval(() => {
    const style = selector => {
      const element=document.querySelector(selector), computed=getComputedStyle(element);
      return {text:computed.color,background:computed.backgroundColor,display:computed.display};
    };
    return {printMedia:matchMedia('print').matches,tinyVariantLink:style('.project-tiny .project-link'),validationLink:style('.validation-artifact a'),validationNote:style('.validation-artifact .artifact-note'),navigation:style('nav'),overflow:document.documentElement.scrollWidth-innerWidth};
  });
  assert.equal(result.printMedia,true);
  assert.equal(result.tinyVariantLink.text,'rgb(0, 0, 0)');
  assert.equal(result.validationLink.text,'rgb(0, 0, 0)');
  assert.equal(result.validationNote.background,'rgb(255, 255, 255)');
  assert.equal(result.validationNote.text,'rgb(51, 51, 51)');
  assert.equal(result.navigation.display,'none');
  assert.equal(result.overflow,0);
  await page.eval(async()=>{await Promise.all([...document.images].map(async img=>{img.loading='eager';await img.decode();}));});
  await page.screenshot({path:'.impeccable/review/print-preview.png',format:'png',fullPage:true});
  writeFileSync('.impeccable/review/print-checks.json',JSON.stringify(result,null,2));
  console.log(JSON.stringify(result));
} finally {await browser.close();}
