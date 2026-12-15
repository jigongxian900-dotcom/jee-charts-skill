'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');
const {preflight}=require('../../scripts/artifact_preflight.cjs');
const dir=path.join(__dirname,'../../docs/portfolio');
const file=id=>pathToFileURL(path.join(dir,id+'.html')).href;
const data=id=>JSON.parse(fs.readFileSync(path.join(dir,'data',id+'.json'),'utf8'));
const heat=data('heat'),orders=data('returns');
const approx=(a,b)=>assert(Math.abs(a-b)<1e-7,[a,b].join(' != '));
const fmt=v=>v.toLocaleString('en-US'),percent=n=>(100*n).toFixed(2)+'%';
const scores=t=>heat.data.map(({name,low})=>{
 assert.equal(low.length,31);
 const measured=low.filter(Number.isFinite),met=measured.filter(v=>v>=t).length;
 return {name,low,met,upper:met+31-measured.length};
}).sort((a,b)=>b.met-a.met||b.upper-a.upper);
assert.equal(heat.data.length,8);
assert.deepEqual([27,28,29].map(t=>scores(t).map(s=>[s.met,s.upper])),[
 [[25,25],[20,22],[20,21],[19,23],[18,19],[16,19],[16,16],[7,9]],
 [[18,18],[15,19],[15,17],[12,13],[10,13],[8,9],[6,6],[1,3]],
 [[12,12],[10,12],[9,13],[8,9],[5,6],[4,7],[4,4],[0,2]]
]);
const sum=a=>a.reduce((s,n)=>s+n,0);
const rows=orders.rows;
assert(rows.every(([,a,b,c,d])=>b*c<d*a));
const totals=[1,2,3,4].map(i=>sum(rows.map(r=>r[i])));
assert.deepEqual(totals,[20000,1722,24000,1200]);
const mix=sum(rows.map(([,a,b,c])=>c*b/a))/totals[2],fixed=sum(rows.map(([,a,,c,d])=>d*a/c))/totals[0];
approx(mix,.0415);approx(fixed,.0987);
const extra=rows.map(([,a,b,c,d])=>(d*a-c*b)/a);
assert.deepEqual(extra,[45,54,15,27,63]);assert.equal(sum(extra),204);
async function checkDownload(p,id){
 const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#download').click()]);
 assert.equal(dl.suggestedFilename(),id+'.json');
 assert.deepEqual(JSON.parse(fs.readFileSync(await dl.path(),'utf8')),data(id));
}
async function layout(p){
 const trouble=await p.evaluate(()=>{
  const bad=[];
  if(document.documentElement.scrollWidth>innerWidth)bad.push('horizontal scroll');
  const boxes=[];
  const scan=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  let node;
  while(node=scan.nextNode()){
   if(!node.textContent.trim()||node.parentElement.closest('script,style,title,svg,details:not([open]) #math'))continue;
   const style=getComputedStyle(node.parentElement);
   if(style.visibility==='hidden'||style.display==='none'||parseFloat(style.fontSize)<1)continue;
   const range=document.createRange();range.selectNodeContents(node);
   for(const r of range.getClientRects()){
    if(r.width<1||r.height<1)continue;
    if(r.left< -1||r.right>innerWidth+1)bad.push('overflow '+node.textContent);
    for(const [a,label] of boxes)if(Math.min(a.right,r.right)-Math.max(a.left,r.left)>2&&Math.min(a.bottom,r.bottom)-Math.max(a.top,r.top)>Math.max(4,.25*Math.min(a.height,r.height)))bad.push([label,node.textContent]);
    boxes.push([r,node.textContent]);
   }
  }
  const marks=[...document.querySelectorAll('#ribbon text')];
  for(const [i,t] of marks.entries()){
   const b=t.getBoundingClientRect(),canvas=t.ownerSVGElement.getBoundingClientRect();
   if(b.left<canvas.left-1||b.right>canvas.right+1||b.top<canvas.top-1||b.bottom>canvas.bottom+1)bad.push('clipped: '+t.textContent);
   for(const u of marks.slice(0,i)){const a=u.getBoundingClientRect();if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)bad.push([t.textContent,u.textContent])}
  }
  return bad;
 });
 assert.deepEqual(trouble,[],p.url()+' '+p.viewportSize().width+' '+JSON.stringify(trouble.slice(0,5)));
}
async function weather(p,full){
 await p.goto(file('heat')+'#27');
 assert.match(await p.locator('#answer').innerText(),/25 夜.*确实最多/);
 for(const [index,t] of heat.thresholds.entries()){
  await p.locator('[data-t="'+index+'"]').press('Enter');
  assert.equal(new URL(p.url()).hash,'#'+t);
  const expected=scores(t),certain=expected[0].met>Math.max(...expected.slice(1).map(s=>s.upper));
  const title=await p.locator('#answer').textContent();
  assert.equal(title,expected[0].name+' '+expected[0].met+' 夜，'+(certain?'确实最多':'第一还没定'));
  const view=await p.evaluate(()=>[...document.querySelectorAll('.site')].map(e=>({
   name:e.querySelector('.siteName').textContent,tot:e.querySelector('.totals b').textContent,
   marks:[...e.querySelectorAll('.tile')].map(t=>t.classList[1])
  })));
  assert.deepEqual(view,expected.map(s=>({name:s.name,tot:s.met+(s.upper>s.met?'–'+s.upper:''),marks:s.low.map(v=>v===null?'slash':v<t?'low':v<t+1?'warm':v<t+2?'mid':'high')})));
  const count=await p.locator('.day').evaluateAll(els=>els.map(e=>[+e.innerText,+e.querySelector('i.slash').style.getPropertyValue('--nb')]));
  assert.deepEqual(count,Array.from({length:31},(_,i)=>[expected.filter(s=>s.low[i]>=t).length,expected.filter(s=>s.low[i]===null).length]));
  await layout(p);
  if(!full)continue;
  await p.locator('#date').press('Home');
  for(let day=0;day<31;day++){
   if(day)await p.keyboard.press('ArrowRight');
   const [label,temps]=await p.evaluate(()=>[document.querySelector('.head').textContent,[...document.querySelectorAll('.temp')].map(u=>u.textContent)]);
   assert.equal(label,(day+1)+' 日 · °C');
   assert.deepEqual(temps,expected.map(s=>s.low[day]===null?'缺测':s.low[day].toFixed(1)));
  }
  await p.locator('#next').press('Enter');assert.equal(await p.locator('#date').inputValue(),'1');
  await p.locator('#prev').press('Enter');assert.equal(await p.locator('#date').inputValue(),'31');
  await p.locator('.site').first().locator('[data-day="19"]').click();
  assert.equal(await p.locator('#date').inputValue(),'20');
 }
 if(full)await checkDownload(p,'heat');
}
async function retail(p,full){
 await p.goto(file('returns')+'#rates');assert.match(await p.locator('#walk').innerText(),/9.87%/);
 const values=await p.locator('#rates .row:not(.labels)').evaluateAll(els=>els.map(e=>[...e.children].map(s=>s.textContent)));
 const items=[['全部',...totals],...rows];
 for(const [i,[name,a,b,c,d]] of items.entries()){
  const row=values[i],v0=b/a,v1=d/c;
  assert.deepEqual(row,[name,fmt(b)+' / '+fmt(a),fmt(d)+' / '+fmt(c),percent(v0)+percent(v1),(i?'↑ +':'↓ −')+(Math.abs(v1-v0)*100).toFixed(2)]);
 }
 const bars=await p.locator('.meter i').evaluateAll(els=>els.map(e=>[parseFloat(e.style.left),parseFloat(e.style.width)]));
 for(const [i,[,a,b,c,d]] of items.entries()){
  assert(Math.abs(bars[i][0]-Math.min(b/a,d/c)/.15*100)<.0001);
  assert(Math.abs(bars[i][1]-Math.abs(b/a-d/c)/.15*100)<.0001);
 }
 assert.equal(await p.locator('#ribbon path').count(),10);
 assert.deepEqual(await p.locator('#contributions span').allTextContents(),rows.map(([s],i)=>s+' +'+extra[i]));
 for(const [i,slug] of ['mix','rates'].entries()){
  await p.locator('[data-way="'+i+'"]').press('Enter');assert.equal(new URL(p.url()).hash,'#'+slug);
  assert.deepEqual(await p.locator('#walk b').allTextContents(),i?['8.61%','+1.26','9.87%','−4.87','5.00%']:['8.61%','−4.46','4.15%','+0.85','5.00%']);
  assert.match(await p.locator('#target').innerText(),/204 单.*头巾/);
  await layout(p);
 }
 await p.locator('summary').press('Enter');
 assert.match(await p.locator('#math').innerText(),/1,200 单.*996 单.*204 单/);
 await layout(p);
 if(full)await checkDownload(p,'returns');
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.JEE_BROWSER_PATH});
 try{
  const page=await browser.newPage({offline:true,reducedMotion:'reduce',acceptDownloads:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  page.setDefaultTimeout(5000);
  for(const width of [390,1360,320,375,640,641,768,801,1001,1024,1191,1440]){
   const full=width===390||width===1360;
   await page.setViewportSize({width,height:930});
   await page.goto(file('index'));
   for(const name of ['heat','returns']){
    await page.locator('.directions [href="#'+name+'"]').press('Enter');
    assert.equal(new URL(page.url()).hash,'#'+name);
    await page.locator('#'+name+' img').evaluate(i=>i.decode());
    assert.equal(await page.locator('#'+name+' .go').getAttribute('href'),name+'.html');
   }
   await weather(page,full);await retail(page,full);assert.deepEqual(errors,[]);console.log('PASS',width);
  }
 }finally{await browser.close()}
 for(const name of ['heat','returns']){
  const rapidSelectors=name==='heat'?['[data-t="1"]','[data-t="0"]','[data-t="2"]']:['[data-way="0"]','[data-way="1"]'];
  const finalText=name==='heat'?'18 夜':'4.15%';
  const r=await preflight(path.join(dir,name+'.html'),{contract:{rapidSelectors,finalText,settleMs:160}});
  assert.equal(r.passed,true,JSON.stringify(r.checks.filter(c=>c.status==='fail'||c.status==='untested'&&r.required.includes(c.name))));
  console.log('PASS',name,'artifact preflight');
 }
})().catch(e=>{console.error(e);process.exitCode=1});
