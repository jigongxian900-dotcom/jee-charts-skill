'use strict';
const verify=require('./claim-proof.cjs'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.JEE_BROWSER_PATH||process.env.CHROMIUM_PATH||undefined});
 try{
  const page=await browser.newPage();
  const test=async expected=>(await verify(page,{claims:[{selector:'.peak',expected}]})).passed;
  await page.setContent('<p class="peak">升 8%</p><p class="peak">降 8%</p>');
  assert(!await test('升8%'));
  assert(await test(['降8%','升8%']));
  await page.setContent('<p class="peak">A12 3%</p>');
  assert(!await test('A1 23%'));
  await page.setContent('<p class="peak">A12   3,000%</p>');
  assert(await test('A12 3000%'));
  await page.setContent('<p class="peak">升 8%</p><p class="peak">降 8%</p>');
  const ranked=await verify(page,{claims:[{selector:'.peak',expected:['降8%','升8%'],ordered:true}]});
  assert(!ranked.passed);
  await page.locator('p').last().evaluate(x=>x.hidden=true);
  assert(await test('升8%'));
  assert(!await test(['升8%','升8%']));
  await page.locator('p').last().evaluate(x=>{x.hidden=false;x.textContent='升 8%'});
  assert(!await test('升8%'));
  assert(await test(['升8%','升8%']));
  await page.locator('p').last().evaluate(x=>x.remove());
  assert(await test('升8%'));
  await page.setContent('<h1>A</h1><button data-k="A">A</button><button data-k="B">B</button><p>A</p>');
  await page.evaluate(()=>document.addEventListener('click',e=>{
   const v=e.target.dataset.k;
   document.querySelector('p').textContent=v;
   if(v==='B'||window.repaired)document.querySelector('h1').textContent=v;
  }));
  const cfg={marks:'button',detail:'p',keys:['A','B'],restoredClaims:[{selector:'h1',expected:'A'}]};
  const stale=await verify(page,cfg);
  assert(!stale.passed&&stale.issues.some(x=>x.kind==='claim'));
  await page.evaluate(()=>window.repaired=true);
  assert((await verify(page,cfg)).passed);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
