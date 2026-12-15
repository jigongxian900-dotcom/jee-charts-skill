'use strict';
/* Offline coverage for the shipping shell, not screenshots of a separate demo app. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {execFileSync}=require('node:child_process');
const os=require('node:os');
const lib=require('./charts.js');
const read=p=>fs.readFileSync(p,'utf8');
const here=f=>path.resolve(__dirname,f);
const tdir=here('../../docs/templates');
const written=JSON.parse(read(path.join(tdir,'editorial/manifest.json')));
const checkTitle=(svg,part)=>assert(svg.includes(part),part);
const show=(id,rows)=>lib.draw({...lib.sample(id),rows},true);
function test(){
 execFileSync(process.execPath,[here('build.cjs'),'--check'],{stdio:'inherit'});
 assert.equal(lib.ids.size,lib.list.length);
 assert.equal(new Set(lib.list.map(t=>t.paint)).size,lib.list.length);
 for(const t of lib.list){
  const a=lib.sample(t.id),b=lib.sample(t.id,1);
  assert.notDeepEqual(a.rows,b.rows);
  for(const full of [true,false]){
   const A=lib.draw(a,full),B=lib.draw(b,full);
   assert.notEqual(A.svg,B.svg,t.id);
   assert.doesNotMatch(A.svg+B.svg,/NaN|Infinity|undefined|<script|<foreignObject/i,t.id);
   if(full)for(const x of [a.title,a.unit,a.source,A.summary])checkTitle(A.svg,lib.e(x));
  }
  assert.throws(()=>show(t.id,[]));
  assert.throws(()=>show(t.id,[...a.rows.slice(1),a.rows[0].concat(999)]));
  const invalid=a.rows.map(row=>row.slice());
  invalid[0][t.sig.search(/[^s]/)]='23';
  assert.throws(()=>show(t.id,invalid));
 }
 const old=JSON.parse(read(here('../../docs/portfolio/data/flow.json'))).stores;
 const categories=[0,0,0,0];for(const [,a,b] of old)categories[(a<100?1:0)+(b<100?2:0)]++;
 assert.deepEqual(categories,lib.sample('store-transition').rows[0]);
 const x=lib.draw(lib.sample('store-transition',1),true);
 assert.match(x.summary,/100 家.*58 → 54.*13 − 跌出 17 = -4/);
 for(const [label,value] of [['连续达标',41],['新达标',13],['跌出',17],['连续未达',29]]){
  const m=x.svg.match(new RegExp('<path d="([^"]+)"[^>]*><title>'+label+' '+value+' · 家</title>'));
  assert(m,label);
  const thick=Number(m[1].split('v')[1].split(' ')[0]);
  assert(Math.abs(thick/224-value/100)<1e-10,label);
 }
 assert.match(show('store-transition',[[10,0,0,0]]).summary,/10 → 10/);
 assert.throws(()=>show('store-transition',[[0,0,0,0]]));
 assert.match(show('rate-threshold',[['甲',90,100,86,100],['乙',90,100,861,1000]]).summary,/1 \/ 2/);
 assert.match(show('bump',[['1',3,4,5],['2',5,5,4],['3',8,2,4]]).summary,/并列的时期 1/);
 assert.throws(()=>show('bullet',[['a',0,41],['b',1,20]]));
 assert.throws(()=>show('funnel',[['a',12],['b',7],['c',8]]));
 assert.throws(()=>show('calendar',lib.sample('calendar').rows.slice(0,-1)));
 const unsafe=lib.draw({...lib.sample('bullet'),title:'<img src=x onerror="X()">',unit:'<&标签'},true).svg;
 assert(!unsafe.includes('<img')&&unsafe.includes('&lt;img')&&unsafe.includes('&lt;&amp;'));
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'jee-svg-'));
 try{
  const src=path.join(folder,'in.json'),out=path.join(folder,'out.svg');
  fs.writeFileSync(src,JSON.stringify(lib.sample('store-transition',1)));
  const run=()=>execFileSync(process.execPath,[here('build.cjs'),src,out],{stdio:'pipe'});
  run();assert.equal(read(out).trim(),x.svg);assert.throws(run);
 }finally{fs.rmSync(folder,{recursive:true,force:true})}
 console.log('Passed A/B data, rendering, invalid types, blank rows, held-out facts, XML escaping and CLI checks.');
}
async function checkBrowser(){
 const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
 const browser=await chromium.launch({headless:true,executablePath:process.env.JEE_BROWSER_PATH||undefined});
 try{
  const url=pathToFileURL(path.join(tdir,'index.html')).href;
  const page=await browser.newPage({acceptDownloads:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(9000);
  const errors=[];
  page.on('pageerror',err=>errors.push(String(err)));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
  const nav=async slug=>{
   await page.goto(url+'#'+slug);
   await page.waitForFunction(slug=>location.hash==='#'+slug&&(slug.includes('/')?document.querySelector('#detail .go span')?.textContent.endsWith(slug.split('/')[1]):!document.querySelector('#library').hidden&&document.querySelector('[aria-current=page]')?.hash==='#'+slug),slug);
  };
  const dims=async(label,w)=>{
   const scroll=await page.evaluate(()=>document.documentElement.scrollWidth);
   assert(scroll<=w,label+' scrolls '+scroll+' / '+w);
  };
  for(const width of [320,390,768,1024,1440]){
   await page.setViewportSize({width,height:900});
   for(const section of ['chart','report','deck']){
    await nav(section);await dims(section,width);
    assert.equal(await page.locator('.card').count(),section==='chart'?lib.list.length:written.filter(t=>t.type===section).length);
    if(section!=='chart')assert(await page.evaluate(async()=>{const all=[...document.querySelectorAll('.card img')];for(const a of all)a.loading='eager';await Promise.all(all.map(a=>a.decode()));return all.every(a=>a.naturalWidth>0)}));
    for(const id of section==='chart'?['store-transition','parallel-coordinates','rate-threshold','regression-marginal']:written.filter(t=>t.type===section).map(t=>t.id)){
     await nav(section+'/'+id);await dims(id,width);
     if(section!=='chart'){
      const entry=written.find(t=>t.id===id);
      const links=await page.locator('#detail .actions a').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href')));
      assert.deepEqual(links,[entry.preview,entry.spec,entry.preview].map(f=>'editorial/'+f));
     }
    }
   }
  }
  await nav('chart');
  await page.fill('#q','子弹图');assert.equal(await page.locator('.card').count(),1);
  await page.fill('#q','not-a-real-template');
  assert(await page.locator('#reset').isVisible());await page.click('#reset');
  for(const job of new Set(lib.list.map(t=>t.job))){
   await page.click('[data-job="'+job+'"]');assert.equal(await page.locator('.card').count(),lib.list.filter(t=>t.job===job).length);
  }
  await page.click('[data-job=""]');
  await page.focus('#goto-store-transition');await page.keyboard.press('Enter');
  await page.waitForSelector('#show svg');await page.focus('#b');await page.keyboard.press('Enter');
  for(const [id,suffix] of [['saveSvg','svg'],['savePage','html'],['saveSpec','json'],['blank','tsv']]){
   const [down]=await Promise.all([page.waitForEvent('download'),page.click('#'+id)]);
   assert.equal(down.suggestedFilename(),'store-transition.'+suffix);
   const body=read(await down.path()),spec=lib.sample('store-transition',1);
   if(suffix==='svg'||suffix==='html')checkTitle(body,lib.draw(spec,true).svg);
   if(suffix==='html')checkTitle(body,'<td>13</td>');
   if(suffix==='json')assert.deepEqual(JSON.parse(body),spec);
   if(suffix==='tsv')assert.equal(body.trim(),lib.ids.get('store-transition').headers.join('\t'));
  }
  await page.fill('#values','1\t-1\t0\t0');await page.click('button[type=submit]');
  assert(await page.locator('#saveSvg').isDisabled());
  assert((await page.textContent('#error')).length>0);
  await page.fill('#values','连续达标\t新达标\t跌出\t连续未达\n41\t23\t17\t19');
  await page.fill('#heading','<b>本期</b>');await page.click('button[type=submit]');
  assert.match(await page.textContent('#read'),/58 → 64.*\+6/);
  assert.equal(await page.locator('#show b').count(),0);
  const A=lib.sample('store-transition');
  await page.setInputFiles('#open',{name:'a.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(A))});
  await page.waitForFunction(()=>document.querySelector('#read').textContent.includes('58 → 58'));
  await page.click('.go a:first-child');
  await page.waitForSelector('#goto-store-transition');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'goto-store-transition');
  await nav('chart/store-transition/b');
  assert.match(await page.textContent('#read'),/100 家.*58 → 54/);
  const ids=lib.list.map(t=>t.id);
  const facts=await page.evaluate(async ids=>{
   const all=[];
   for(const id of ids){
    await new Promise(resolve=>{window.addEventListener('hashchange',resolve,{once:true});location.hash='chart/'+id});
    const $=s=>document.querySelector(s);
    for(const k of [0,1]){
     $(k?'#b':'#a').click();
     const s=$('#show svg'),xml=new DOMParser().parseFromString(new XMLSerializer().serializeToString(s),'image/svg+xml');
     if(xml.querySelector('parsererror'))throw Error('SVG XML invalid: '+id);
     const size=s.getBoundingClientRect(),labels=[...s.querySelectorAll('text')],boxes=labels.map(e=>e.getBoundingClientRect());
     const errors=[];
     for(let i=0;i<labels.length;i++){
      const r=boxes[i];
      if(r.left<size.left-1||r.top<size.top-1||r.right>size.right+1||r.bottom>size.bottom+1)errors.push(['bounds',labels[i].textContent]);
      for(let j=0;j<i;j++){
       const p=boxes[j];
       if(Math.min(r.right,p.right)-Math.max(r.left,p.left)>1.5&&Math.min(r.bottom,p.bottom)-Math.max(r.top,p.top)>2)errors.push(['collision',labels[i].textContent,labels[j].textContent]);
      }
     }
     all.push({id,k,errors,title:s.querySelector('title').textContent,answers:$('#read').textContent,table:[...document.querySelectorAll('#sourceTable tbody tr')].map(row=>[...row.cells].map(cell=>cell.textContent))});
    }
   }
   return all;
  },ids);
  for(const {id,k,errors,title,answers,table} of facts){
   const spec=lib.sample(id,k);
   assert.deepEqual(errors,[],id+' sample '+k+': '+JSON.stringify(errors));
   assert.equal(title,spec.title);
   assert(answers.startsWith(lib.draw(spec,true).summary),id);
   assert.deepEqual(table,spec.rows.map(r=>r.map(v=>v===null?'未观察':String(v))),id);
  }
  assert.deepEqual(errors,[]);
  console.log('Offline browser: '+facts.length+' chart renders; visible numbers, XML, label bounds, input tables, keyboard, 4 downloads, JSON & TSV import and 5 viewport checks passed.');
 }finally{await browser.close()}
}
test();
if(process.argv.includes('--browser'))checkBrowser().catch(err=>{console.error(err);process.exitCode=1});
