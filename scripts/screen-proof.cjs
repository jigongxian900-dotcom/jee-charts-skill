'use strict';
// Exercise explicitly selected, reversible controls in an offline Playwright page.
const assert=require('node:assert/strict');
const text=x=>typeof x==='string'&&x.trim().length>0;
module.exports=async function check(page,{sizes,watch=[],steps,settle=120}){
  assert(/^file:|^about:(blank|srcdoc)$/.test(page.url()),'local documents only');
  assert(Array.isArray(sizes)&&sizes.length&&sizes.every(v=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isInteger(n)&&n>0)),'viewport pairs');
  assert(Array.isArray(watch)&&watch.every(text)&&Number.isInteger(settle)&&settle>=0);
  assert(Array.isArray(steps)&&steps.length&&steps.every(s=>s&&text(s.click)&&text(s.read)&&Array.isArray(s.has)&&s.has.length&&s.has.every(text)&&(!('active'in s)||text(s.active))),'click, read and expected text are required');
  const errors=[],samples=[];
  for(const [width,height] of sizes){
    await page.setViewportSize({width,height});await page.reload({waitUntil:'load'});
    await page.evaluate(()=>document.fonts.ready);
    for(const [i,s] of [null,...steps].entries()){
      const fail=message=>errors.push({width,height,step:i,message});
      try{
        if(s)await page.locator(s.click).click({timeout:4000});
        await page.waitForTimeout(settle);
        const r=await page.evaluate(({watch,s})=>{
          const doc=document.documentElement,problems=[];
          if(doc.scrollWidth>innerWidth+1||doc.scrollHeight>innerHeight+1)problems.push('document overflow '+doc.scrollWidth+'x'+doc.scrollHeight);
          let content='';
          for(const q of new Set(watch.concat(s?[s.read,...(s.active?[s.active]:[])]:[]))){
            const nodes=document.querySelectorAll(q);
            if(nodes.length!==1){problems.push(q+' expected one element, got '+nodes.length);continue}
            const el=nodes[0],b=el.getBoundingClientRect();
            if(!b.width||!b.height||b.left< -1||b.top< -1||b.right>innerWidth+1||b.bottom>innerHeight+1||
              (el.checkVisibility&&!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})))problems.push(q+' hidden or outside');
            if(el.clientWidth&&el.clientHeight&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1))problems.push(q+' internal overflow');
            if(q===s?.read)content=(el.innerText??el.textContent??'').replace(/\s+/g,' ').trim();
          }
          return {problems,content};
        },{watch,s});
        r.problems.forEach(fail);
        if(s){
          samples.push({width,height,step:i,text:r.content});
          for(const expected of s.has)if(!r.content.includes(expected))fail('missing '+expected);
        }
      }catch(e){fail(String(e.message).slice(0,220));break}
    }
  }
  return {pass:!errors.length&&samples.length===sizes.length*steps.length,errors,samples};
};
