'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {pathToFileURL,fileURLToPath}=require('node:url');
const {chromium}=require('playwright-core');
const dir=path.resolve(__dirname,'../../docs/portfolio');
const file=s=>pathToFileURL(path.join(dir,s)).href;
const d=n=>JSON.parse(fs.readFileSync(path.join(dir,'data',n+'.json'),'utf-8'));
const river=d('rivers'), print=d('edition');
const blocks=river.nodes.filter(a=>a[3]>0);
assert.equal(blocks.length,18);
const n=river.nodes.length, at=id=>river.nodes.findIndex(a=>a[0]===id);
function shortest(pick){
 // Independent all-pairs oracle for the map's minimum-distance and population totals.
 const v=river.nodes.map((_,i)=>river.nodes.map((_,j)=>i===j?0:Infinity));
 const edges=river.edges.slice();
 if(pick>=0)edges.push(river.bridges[pick].slice(1));
 for(const [a,b,minutes] of edges)v[at(a)][at(b)]=v[at(b)][at(a)]=minutes;
 for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)v[i][j]=Math.min(v[i][j],v[i][k]+v[k][j]);
 return blocks.map(([id])=>Math.min(...river.libraries.map(l=>v[at(id)][at(l)])));
}
const times=[-1,0,1,2].map(shortest);
const counts=river.limits.map(t=>times.map(row=>row.reduce((s,d,i)=>s+(d<=t?blocks[i][3]:0),0)));
assert.deepEqual(counts,[[521,1016,521,951],[521,1016,605,1043],[975,1224,975,1532]]);
const fmt=n=>n.toLocaleString('en-US');
const names=['volume','gap','rate'];
const noOverflow=async p=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url());
async function checkSVG(p,selector){
 const faults=await p.locator(selector+' text').evaluateAll(items=>{
  const bad=[],v=items[0].ownerSVGElement.getBoundingClientRect();
  for(const [i,node] of items.entries()){
   const b=node.getBoundingClientRect();
   if(b.left<v.left-1||b.right>v.right+1||b.top<v.top-1||b.bottom>v.bottom+1)bad.push(['clipped',node.textContent]);
   for(const o of items.slice(0,i)){
    const a=o.getBoundingClientRect();
    if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)bad.push([node.textContent,o.textContent]);
   }
  }
  return bad;
 });
 assert.deepEqual(faults,[],p.url()+' '+JSON.stringify(faults));
}
async function download(page,name){
 const [item]=await Promise.all([page.waitForEvent('download'),page.locator('#download').click()]);
 assert.equal(item.suggestedFilename(),name+'.json');
 assert.deepEqual(JSON.parse(fs.readFileSync(await item.path(),'utf8')),d(name));
}
async function gallery(p){
 await p.goto(file('index.html'));
 await noOverflow(p);
 const links=await p.locator('a[href]').evaluateAll(items=>items.map(x=>x.href));
 for(const href of links.filter(s=>s.startsWith('file:')))assert(fs.existsSync(fileURLToPath(href)),href);
 for(const [key,targets] of Object.entries({edition:names,rivers:['10','11']})){
  for(const [i,target] of targets.entries()){
   const btn=p.locator('[data-work="'+key+'"][data-i="'+i+'"]');
   await btn.click();assert.equal(await btn.getAttribute('aria-pressed'),'true');
   assert.equal(await p.locator('#'+key+'-open').getAttribute('href'),key+'.html#'+target);
   assert.equal(await p.locator('#'+key+'-img').getAttribute('src'),'images/'+key+(i?'-'+(i+1):'')+'.png');
   await p.locator('#'+key+'-img').evaluate(a=>a.decode());await noOverflow(p);
  }
 }
}
async function rivers(p,full){
 await p.goto(file('rivers.html')+'#11');
 assert.match(await p.locator('#winner').innerText(),/南桥新增 522/);
 for(const [t,limit] of river.limits.entries()){
  await p.locator('[data-limit="'+t+'"]').click();
  const c=counts[t],best=Math.max(...c);
  const winner=river.bridges[c.indexOf(best)-1][0];
  assert.equal(await p.locator('#winner').textContent(),limit+' 分钟内，开'+winner+'新增 '+fmt(best-c[0])+' 户');
  for(let j=0;j<3;j++){
   const b=p.locator('[data-pick="'+j+'"]');
   await b.click();
   assert((await b.textContent()).endsWith('+'+fmt(c[j+1]-c[0])));
   assert((await p.locator('#sum').innerText()).includes(fmt(c[j+1])+' 户'));
   const reads=await p.locator('[data-area]').evaluateAll(items=>items.map(el=>el.getAttribute('aria-label')));
   assert.deepEqual(reads,blocks.map(([id,,,h],i)=>id+'，'+h+' 户，'+times[j+1][i]+' 分钟'));
   await noOverflow(p);await checkSVG(p,'#view');
   if(full){
    const trips=await p.evaluate(()=>Array.from(document.querySelectorAll('[data-area]'),x=>x.dataset.area).map(id=>{
     document.querySelector('[data-area="'+id+'"]').dispatchEvent(new MouseEvent('click'));
     return document.querySelector('#path').textContent;
    }));
    for(const [i,s] of trips.entries()){
     const m=s.match(/，([0-9 +]+) = (\d+) 分钟。$/);assert(m,s);
     assert.equal(+m[2],times[j+1][i]);assert.equal(m[1].split(' + ').reduce((n,v)=>n+Number(v),0),+m[2]);
    }
   }
  }
 }
 await p.locator('[data-area="C5"]').press('Enter');
 assert.equal(await p.locator('[data-area="C5"]').getAttribute('aria-checked'),'true');
 for(const [key,id] of [['ArrowUp','C4'],['ArrowLeft','B4'],['ArrowDown','B5'],['ArrowRight','C5'],['Home','A1'],['End','C6']]){
  await p.keyboard.press(key);
  assert.equal(await p.locator('[data-area][aria-checked="true"]').getAttribute('data-area'),id);
  assert.equal(await p.locator('[data-area][tabindex="0"]:focus').getAttribute('data-area'),id);
 }
 if(full)await download(p,'rivers');
}
async function edition(p,full){
 await p.goto(file('edition.html')+'#rate');
 assert.match(await p.locator('#answer').innerText(),/候鸟.*40%/);
 const rows=print.rows.filter(r=>r[1]>0);
 assert.equal(rows.length,7);
 assert.equal(rows.reduce((s,[,q,t])=>s+Math.max(q-t,0),0),4050);
 assert.equal(rows.reduce((s,[,q,t])=>s+t-q,0),-2950);
 assert.equal(rows.reduce((s,[,q,t])=>s+t,0),35150);
 assert.equal(rows.reduce((s,[,q])=>s+q,0),38100);
 for(const [j,slug] of names.entries()){
  await p.locator('[data-mode="'+j+'"]').press('Enter');
  assert.equal(new URL(p.url()).hash,'#'+slug);
  assert.match(await p.locator('#answer').textContent(),[/潮生.*12,600/,/故道.*2,100/,/候鸟.*40%/][j]);
  assert.match(await p.locator('#notes').textContent(),[/多交 600/,/少排 1,100/,/还差 800/][j]);
  assert.match(await p.locator('#base').textContent(),/37,250.*92.3%.*35,150.*38,100/);
  assert.equal(await p.locator('tr.best td:first-child').textContent(),['潮生','故道','候鸟'][j]);
  assert.equal(await p.locator('tbody tr:last-child').textContent(),'初雪待核2,100——');
  assert.equal(await p.locator('#real '+(j===2?'circle':'rect')).count(),[8,7,7][j]);
  await checkSVG(p,'#real');await noOverflow(p);
 }
 if(full)await download(p,'edition');
}
async function disconnected(page){
 const raw=fs.readFileSync(path.join(dir,'rivers.html'),'utf8');
 const copy=structuredClone(river);
 copy.edges=copy.edges.filter(r=>!r.slice(0,2).includes('C5'));
 await page.goto('about:blank');
 await page.setContent(raw.replace(/(<script[^>]+id="data"[^>]*>)[\s\S]*?<\/script>/,(_,prefix)=>prefix+JSON.stringify(copy)+'</script>'));
 const area=page.locator('[data-area="C5"]');await area.press('Space');
 assert.match(await area.getAttribute('aria-label'),/未连通/);
 assert.match(await page.locator('#event').innerText(),/92 户未连通/);
 assert.match(await page.locator('#path').innerText(),/暂时无法计算/);
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.JEE_BROWSER_PATH});
 try{
  const p=await browser.newPage({offline:true,acceptDownloads:true,reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  p.setDefaultTimeout(5000);
  for(const width of [390,1440,320,768,1024]){
   await p.setViewportSize({width,height:940});
   await gallery(p);await rivers(p,[390,1440].includes(width));await edition(p,[390,1440].includes(width));
   assert.deepEqual(errors,[]);console.log('PASS',width);
  }
  await disconnected(p);assert.deepEqual(errors,[]);
  console.log('PASS five offline widths, reachability, route sums, three lenses, data downloads and disconnected block');
 }finally{await browser.close()}
 const {preflight}=require('../../scripts/artifact_preflight.cjs');
 for(const name of ['rivers','edition']){
  const rapidSelectors=name==='rivers'?['[data-limit="0"]','[data-limit="1"]','[data-pick="1"]','[data-limit="2"]']:['[data-mode="0"]','[data-mode="1"]','[data-mode="2"]'];
  const finalText=name==='rivers'?'495 户':'12,600 册';
  const report=await preflight(path.join(dir,name+'.html'),{contract:{settleMs:180,rapidSelectors,finalText}});
  assert.equal(report.passed,true,JSON.stringify(report.checks.filter(x=>x.status==='fail'||report.required.includes(x.name)&&x.status==='untested')));
  console.log('PASS',name,'offline artifact preflight');
 }
})().catch(e=>{console.error(e);process.exitCode=1});
