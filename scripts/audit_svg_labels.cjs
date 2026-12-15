'use strict';
const {pathToFileURL}=require('node:url');
const path=require('node:path');
async function audit(file){
 const {chromium}=require('playwright');
 const browser=await chromium.launch(process.env.JEE_BROWSER_PATH?{executablePath:process.env.JEE_BROWSER_PATH}:{channel:process.platform==='win32'?'msedge':undefined});
 try{
  const page=await browser.newPage({reducedMotion:'reduce'});
  const rows=[];
  for(const width of [1440,390]){
   await page.setViewportSize({width,height:900});
   await page.goto(pathToFileURL(path.resolve(file)).href);
   await page.evaluate(()=>document.fonts.ready);
   const labels=await page.evaluate(()=>[...document.querySelectorAll('svg text')].flatMap(t=>{
    const svg=t.ownerSVGElement, b=t.getBoundingClientRect(), a=svg.getBoundingClientRect();
    const overflow=getComputedStyle(svg).overflow;
    if(!b.width||!a.width||!['hidden','clip','scroll','auto'].includes(overflow))return [];
    const px=Math.max(a.left-b.left,b.right-a.right,a.top-b.top,b.bottom-a.bottom);
    return px>1?[{label:t.textContent,pixels:+px.toFixed(2)}]:[];
   }));
   rows.push({width,labels});
  }
  return rows;
 }finally{await browser.close()}
}
module.exports={audit};
if(require.main===module){if(!process.argv[2]){console.error('Usage: node audit_svg_labels.cjs report.html');process.exitCode=2;}else audit(process.argv[2]).then(r=>{console.log(JSON.stringify(r,null,2));if(r.some(x=>x.labels.length))process.exitCode=1}).catch(e=>{console.error(e.message);process.exitCode=2;});}
