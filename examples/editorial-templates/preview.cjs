'use strict';
// Optional browser audit. Set PLAYWRIGHT_MODULE and JEE_BROWSER_PATH as needed.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const dir=path.resolve(__dirname,'../../docs/templates/editorial');
const thumb=process.argv.includes('--thumbnail');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.JEE_BROWSER_PATH?{executablePath:process.env.JEE_BROWSER_PATH}:{})});
 const errors=[];
 try{
 const catalog=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'),'utf8'));
 const sizes=thumb?[[1440,810]]:[[1600,900],[1280,720],[1024,768],[768,1024],[390,844],[320,700]];
 for(const [width,height] of sizes){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:thumb?2/3:1,reducedMotion:'reduce'});
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())});
 for(const item of catalog){
 const deck=item.type==='deck';
 await page.goto(pathToFileURL(path.join(dir,item.preview)).href);
 await page.evaluate(()=>document.fonts.ready);
 const count=await page.locator('section').count();
 assert.equal(count,deck?4:3);
 if(thumb){await page.screenshot({path:path.join(dir,item.thumbnail)});console.log(item.id,'ready');continue}
 for(let i=0;i<(deck?count:1);i++){
 if(deck&&i)await page.keyboard.press('ArrowRight');
 if(deck)assert.equal(await page.locator('section:not([hidden])').getAttribute('aria-labelledby'),'topic'+i);
 const stats=await page.evaluate(()=>{
 const root=document.documentElement,over=[];
 for(const el of document.querySelectorAll('section:not([hidden]) figure, .row,.matrix-row,.stitch>*,.measure,section:not([hidden]) .intro,h1,h2,button,header,footer,nav')){
 if(el.clientWidth&&el.scrollWidth>el.clientWidth+4)over.push([el.className||el.nodeName,el.scrollWidth-el.clientWidth]);
 }
 return [root.scrollWidth,root.scrollHeight,over]});
 if(stats[0]>width+1||stats[2].length||deck&&width>=1000&&stats[1]>height+1)errors.push([item.id,width,i+1,stats]);
 }
 if(deck){
 await page.keyboard.press('Home');
 await page.locator('#next').click();
 await page.locator('#prev').click();
 await page.locator('[data-to="3"]').click();
 await page.keyboard.press('ArrowLeft');
 assert.equal(await page.locator('section:not([hidden])').getAttribute('aria-labelledby'),'topic2');
 }
 }
 console.log('checked',width,height);
 await page.close();
 }
 }finally{await browser.close()}
 console.log('browser errors',errors.length,JSON.stringify(errors));if(errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
