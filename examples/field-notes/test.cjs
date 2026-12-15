'use strict';
// Local-only interaction regression. No network, no downloads, no external fonts.
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const {chromium}=require('playwright-core');
const {pathToFileURL,fileURLToPath}=require('node:url');
const root=path.resolve(__dirname,'../../docs/portfolio');
const read=name=>JSON.parse(fs.readFileSync(path.join(root,'data',name+'.json'),'utf8'));
const checks=[], prior=read('seats'), weather=read('wind').data, stores=read('flow').stores;
assert.equal(new Set(stores.map(x=>x[0])).size,120);
assert.equal(weather.length,28);assert.ok(weather.every(d=>d.length===24&&d.every(Number.isFinite)));
const types=['index','seats','wind','flow','seeds','ferry','repair'];
const one=async(browser,name)=>{
 const page=await browser.newPage({viewport:{width:1440,height:910},reducedMotion:'reduce',offline:true});
 page.setDefaultTimeout(6500);
 page.on('pageerror',e=>checks.push([name,'script',String(e)]));
 page.on('request',r=>{if(/^https?:/.test(r.url()))checks.push([name,'network',r.url()])});
 await page.goto(pathToFileURL(path.join(root,name+'.html')).href);
 const txt=sel=>page.locator(sel).textContent();
 const checkBox=async()=>{
  const issues=await page.evaluate(()=>[...document.querySelectorAll('a,button,input,h1,h2,svg,table')].filter(n=>{
   const box=n.getBoundingClientRect();
   return box.width>0&&box.height>0&&!n.closest('[aria-hidden=true]')&&
   (box.left< -1||box.right>innerWidth+1)
  }).map(n=>n.tagName+' '+(n.id||n.className||n.textContent).toString().slice(0,40)));
  assert.ok((await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)),name+' scroll');
  if(name!=='repair')assert.deepEqual(issues,[],name+' horizontal clipping '+JSON.stringify(issues));
 };
 if(name==='index'){
  for(const item of await page.locator('a[href]').evaluateAll(ns=>ns.map(n=>n.href))){
   if(!item.startsWith('file:'))continue;
   const url=new URL(item);assert.ok(fs.existsSync(fileURLToPath(url)),item);
   if(url.hash&&url.pathname.endsWith('portfolio/index.html'))assert.equal(await page.locator(url.hash).count(),1,item);
  }
  await page.evaluate(()=>Promise.all([...document.images].map(im=>{im.loading='eager';return im.decode()})));
 }
 for(const width of [320,390,768,1024,1440]){
  await page.setViewportSize({width,height:880});
  await page.waitForTimeout(75);
  await checkBox();
 }
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:865});
  if(name==='index'||name==='seats'){
   for(let t=0;t<3;t++){
    await page.click('[data-show="'+t+'"]');
    for(let party=2;party<=4;party++){
     await page.click('[data-size="'+party+'"]');
     const rowTotals=prior.shows[t].rows.map(b=>b.reduce((sum,x)=>sum+x.split('1').reduce((n,g)=>n+Math.floor(g.length/party),0),0));
     const total=rowTotals.reduce((a,b)=>a+b,0),all=prior.shows[t].rows.flat().join('');
     const free=all.split('0').length-1;
     assert.equal(+await txt('#pairs'),total);
     assert.equal(await page.locator('.seat').count(),342);
     assert.equal(await page.locator('.link').count(),total);
     assert.equal(await page.locator('[data-kind="group"]').count(),total*party);
     assert.equal(await page.locator('[data-kind="single"]').count(),free-total*party);
     assert.deepEqual(await page.locator('#rows b').evaluateAll(ns=>ns.map(n=>+n.textContent)),rowTotals);
     if(t===1&&party===2){assert.equal(total,10);assert.equal(free,48);assert.equal(rowTotals[11],6)}
    }
   }
   if(name==='index')for(let i=1;i<=5;i++){
    await page.click('[data-page="'+i+'"]');
    await page.locator('#frame').evaluate(im=>im.decode());
    assert.equal(await page.locator('#frame').getAttribute('src'),'images/repair-'+i+'.png');
    assert.ok((await txt('#decknote')).startsWith('0'+i));
   }
  }
  if(name==='wind'){
   assert.equal(await page.locator('rect.interval').count(),672);
   for(const limit of [3,4,5]){
    await page.click('[data-level="'+limit+'"]');
    const counts=[];
    for(let h=0;h<=21;h++){
     const expected=weather.filter(d=>d[h]<=limit&&d[h+1]<=limit&&d[h+2]<=limit).length;
     counts.push(expected);
     await page.locator('#start').evaluate((input,v)=>{input.value=v;input.dispatchEvent(new Event('input'))},h);
     assert.equal(await page.locator('.hit').count(),expected);
     assert.equal(await txt('#score strong'),expected+' 天');
    }
    await page.click('#best');
    assert.equal(+await page.locator('#start').inputValue(),counts.indexOf(Math.max(...counts)));
    if(limit===4){assert.equal(counts[1],21);assert.equal(counts[6],7)}
   }
   await page.locator('#start').focus();await page.keyboard.press('ArrowRight');
   assert.equal(await page.locator('#start').inputValue(),'1');
  }
  if(name==='flow'){
   const zone=x=>x<80?2:x<100?1:0;
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const cnt=stores.filter(d=>zone(d[1])===i&&zone(d[2])===j).length;
    const item=page.locator('[data-cell="'+i+j+'"]');
    assert.equal(await item.textContent(),String(cnt));
    await item.click();
    assert.equal(await item.getAttribute('aria-pressed'),'true');
    assert.ok((await txt('#focus')).includes(cnt+' 家'));
   }
   for(const [m,n] of Object.entries({cross:34,up:22,down:25,same:73,all:120})){
    await page.click('[data-mode="'+m+'"]');
    assert.ok((await txt('#focus')).startsWith(n+' 家'));
   }
  }
  if(name==='repair'){
   const pages=read('repair').plan.pages;
   for(const p of pages){
    assert.ok((await page.locator('body').innerText()).includes(p.title));
    if(p!==pages.at(-1)){await page.keyboard.press('ArrowRight');await page.waitForTimeout(75)}
   }
   for(let i=0;i<4;i++)await page.keyboard.press('ArrowLeft');
   assert.ok((await page.locator('body').innerText()).includes(pages[0].title));
  }
  if(name==='seeds')for(const key of ['复查薄荷、鼠尾草','69.55%','73.41%'])assert.ok((await page.locator('body').innerText()).includes(key));
  if(name==='ferry')for(const key of ['119,200','128,800','9,600','另外六班看净增','白沙'])assert.ok((await page.locator('body').innerText()).includes(key));
 }
 await page.close();console.log('PASS',name);
};
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.JEE_BROWSER_PATH?{executablePath:process.env.JEE_BROWSER_PATH}:{})});
 try{
  for(const name of types)await one(browser,name);
  assert.deepEqual(checks,[]);
  console.log('PASS 7 offline views, 5 widths, 2 interactive widths; no external requests.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
