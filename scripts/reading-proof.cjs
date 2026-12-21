'use strict';
// Inspect rendered DOM and SVG text. Canvas, paths and visual occlusion require a separate image check.
module.exports=async function check(page,{smallPx=12,tolerance=2}={}){
 if(!Number.isFinite(smallPx)||smallPx<0||!Number.isFinite(tolerance)||tolerance<0)throw TypeError('Expected nonnegative pixel limits');
 await page.evaluate(async()=>{if(document.fonts)await document.fonts.ready});
 return page.evaluate(({smallPx,tolerance:t})=>{
  const rows=[],it=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  let n;
  while((n=it.nextNode())){
   const el=n.parentElement,text=n.nodeValue.trim();
   if(!text||el.closest('title,desc,defs,script,style,noscript,template'))continue;
   const style=getComputedStyle(el);
   if(style.visibility!=='visible'||(el.checkVisibility&&!el.checkVisibility({opacityProperty:true,checkOpacity:true})))continue;
   const range=document.createRange();range.selectNodeContents(n);
   for(const r of range.getClientRects()){
    if(r.width<=0||r.height<=0)continue;
    const flags=[],h=+r.height.toFixed(2);
    if(h<smallPx)flags.push('small');
    if(r.left<-t||r.top<-t||r.bottom>innerHeight+t||r.right>innerWidth+t)flags.push('viewport');
    for(let a=el;a&&a!==document.body;a=a.parentElement){
     const css=getComputedStyle(a);
     if(css.overflowX==='visible'&&css.overflowY==='visible')continue;
     const b=a.getBoundingClientRect();
     if((css.overflowX!=='visible'&&(r.left<b.left-t||r.right>b.right+t))||(css.overflowY!=='visible'&&(r.top<b.top-t||r.bottom>b.bottom+t))){flags.push('clip');break}
    }
    rows.push({value:text.slice(0,65),h,x:Math.round(r.left),y:Math.round(r.top),flags});
   }
  }
  const heights=rows.map(r=>r.h).sort((a,b)=>a-b);
  return {width:innerWidth,height:innerHeight,lines:rows.length,min:heights[0]??null,p10:heights[Math.floor(heights.length*.1)]??null,flags:rows.filter(r=>r.flags.length),canvas:document.querySelectorAll('canvas').length};
 },{smallPx,tolerance:tolerance});
};
