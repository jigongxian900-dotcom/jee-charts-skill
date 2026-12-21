'use strict';
// Call on a loaded Playwright page. Expectations must come from an independent calculation.
module.exports=async function verify(page,{claims=[],restoredClaims,marks,detail,keys=[],idAttribute='data-k'}={}){
 if(!claims.length&&!keys.length)throw Error('Supply rendered claims or keyboard samples');
 const issues=[],events=[],listener=e=>issues.push({kind:'pageerror',message:e.message});
 const normalize=x=>String(x).replace(/(?<=\d)[\s\u200b]+(?=\d)/gu,'\u241f').replace(/[\s\u200b]/gu,'').replace(/(?<=\d)[,，](?=\d{3}(?!\d))/gu,'');
 page.on('pageerror',listener);
 try{
  await page.evaluate(()=>document.fonts.ready);
  if(restoredClaims!==undefined&&(!keys.length||!Array.isArray(restoredClaims)||!restoredClaims.length))throw Error('Restored claims require keyboard samples and non-empty expectations');
  async function validateClaims(list){
  for(const {selector,expected,ordered=false} of list){
   if(typeof ordered!=='boolean')throw Error('ordered must be boolean');
   const values=Array.isArray(expected)?expected:[expected];
   if(!selector||!values.length||!values.every(v=>typeof v==='string'&&normalize(v)))throw Error('Use a selector and non-empty expected text');
   const lines=await page.locator(selector).evaluateAll(ns=>ns.filter(el=>el.checkVisibility?.({checkOpacity:true,checkVisibilityCSS:true})!==false).map(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.y<innerHeight&&r.right>0&&r.x<innerWidth?(el.innerText??el.textContent):null}).filter(t=>t!==null));
   const required=values.map(normalize), actual=lines.map(normalize);
   if(!ordered){required.sort(); actual.sort()}
   if(actual.length!==required.length||actual.some((t,i)=>t!==required[i]))issues.push({kind:'claim',selector,expected,actual:lines.slice(0,6)});
  }
  }
  await validateClaims(claims);
  if(keys.length){
   if(!marks||!detail||keys.length<2||new Set(keys).size<2)throw Error('Supply marks, detail and at least two distinct IDs');
   const rows=page.locator(marks),ids=await rows.evaluateAll((ns,a)=>ns.map(n=>n.getAttribute(a)),idAttribute);
   for(const key of ['Enter','Space']){
    for(const id of [...keys,keys[0]]){
     if(!id||ids.indexOf(id)<0||ids.indexOf(id)!==ids.lastIndexOf(id)){issues.push({kind:'identity',id});continue}
     const cell=rows.nth(ids.indexOf(id));await cell.focus({timeout:1500});const active=await cell.evaluate(e=>document.activeElement===e);
     if(!active){issues.push({kind:'focus',id,key});continue}
     await page.keyboard.press(key);
     const pane=page.locator(detail);
     const ok=await pane.filter({hasText:id}).first().waitFor({state:'visible',timeout:800}).then(()=>true,()=>false);
     events.push({key,id,ok});if(!ok)issues.push({kind:'readout',key,id});
    }
    if(restoredClaims)await validateClaims(restoredClaims);
   }
  }
 }finally{page.off('pageerror',listener)}
 return {passed:!issues.length,claims:claims.length,events,issues};
};
