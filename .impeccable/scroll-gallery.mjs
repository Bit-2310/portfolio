import {Browser} from '../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const browser=await Browser.launch();
try {for(const mode of ['desktop','mobile']){
 const page=await browser.newPage({width:1600,height:1000});
 await page.goto(pathToFileURL(resolve(`.impeccable/review/scroll/${mode}-gallery.html`)).href);
 await page.eval(async()=>{await Promise.all([...document.images].map(image=>image.decode()));});
 await page.screenshot({path:`.impeccable/review/scroll/${mode}-gallery.png`,format:'png',fullPage:true});
}} finally {await browser.close();}
