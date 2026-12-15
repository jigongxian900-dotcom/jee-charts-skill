'use strict';
const path=require('node:path');
const {chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.JEE_BROWSER_PATH?{executablePath:process.env.JEE_BROWSER_PATH}:{})});
 try{
 const root=path.resolve(__dirname,'../../docs/portfolio');
 for(const [name,w,h] of [['seats',1370,910],['wind',1360,880],['flow',1380,858],['seeds',1024,945],['ferry',1290,844],['repair',1440,810]]){
   const page=await browser.newPage({viewport:{width:w,height:h},reducedMotion:'reduce'});
   page.on('pageerror',e=>{throw e});
   await page.goto(require('node:url').pathToFileURL(path.join(root,name+'.html')).href);
   await page.evaluate(()=>document.fonts.ready.then(()=>true));
   const deck=name==='repair';
   for(let i=0;i<(deck?5:1);i++){
     if(i)await page.keyboard.press('ArrowRight');
     await page.waitForTimeout(550);
     const file=path.join(root,'images',name+(deck?'-'+(i+1):'')+'.png');
     await page.screenshot({path:file,fullPage:!deck&&name!=='ferry',animations:'disabled'});
     if(deck)console.log((await page.locator('body').innerText()).slice(0,112));
   }
   await page.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
