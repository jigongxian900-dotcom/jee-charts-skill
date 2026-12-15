'use strict';
const fs=require('fs'),p=require('path'),a=require('node:assert/strict'),e=require('./cohort-evidence-contract.cjs'),{h}=require('./editorial-charts.cjs');
const n=(v,d=0)=>v===null?'—':v.toLocaleString('zh-CN',{minimumFractionDigits:d,maximumFractionDigits:d});
const w=x=>n(x/10000,2),signed=(x,f=w)=>(x<0?'−':x>0?'+':'')+f(Math.abs(x)), pct=x=>x===null?'—':n(100*x,1)+'%';
const C={ink:'#172839',blue:'#385c7b',pale:'#b4bfc7',line:'#d1d9db',rust:'#9a492e',olive:'#456e5f',fill:'#efece6'};
const tx=(x,y,s,oo={})=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(oo.a||'middle')+'" font-size="'+(oo.s||15)+'" fill="'+(oo.c||C.ink)+'" font-weight="'+(oo.w||550)+'">'+h(String(s))+'</text>';
const ln=(x,y,X,Y,ex='',color=C.line)=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+color+'" '+ex+'/>';
const rt=(x,y,W,H,c)=>'<rect x="'+x+'" y="'+y+'" width="'+W+'" height="'+H+'" rx="1.5" fill="'+c+'"/>';
const q=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const sgc=v=>v<0?C.rust:C.olive;
const svg=(W,H,label,s)=>'<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+h(label)+'">'+s+'</svg>';
const card=(id,k,title,vis,caption)=>'<figure id="'+id+'" data-exhibit="'+k+'"><div class="caphead"><span>'+id.toUpperCase().replace('G','图 ')+'</span><strong>'+h(title)+'</strong></div>'+vis+'<figcaption>'+h(caption)+'</figcaption></figure>';
function compare(a,b){return require('./pair-viz.cjs').responsive({intent:'absolute',unit:'元/店日',viewLabel:'日店均',plotWidth:680,rows:[{label:'全网',before:a.p.daily,after:a.c.daily},{label:'固定店',before:b.p.daily,after:b.c.daily}]})+ '<style>'+require('./pair-viz.cjs').responsiveCss+'</style>';}
function bridge(t,groups){
 const arr=[{name:'前窗',from:0,to:t.p.revenue,value:t.p.revenue,end:true}];let run=t.p.revenue;
 const names={fixed:'固定店变动',entry:'进入组当期',exit:'退出组基期',partial:'其余两期开店'};
 groups.filter(x=>x.key!=='partial'||x.p.active||x.c.active).forEach(g=>{arr.push({name:names[g.key],from:run,to:run+g.delta,value:g.delta});run+=g.delta;});
 arr.push({name:'本窗',from:0,to:t.c.revenue,value:t.c.revenue,end:true});const max=Math.max(1,...arr.map(i=>i.to));const Y=v=>171-v/max*130,X=i=>82+i*556/(arr.length-1);let s=ln(22,171,696,171)+tx(20,20,'营业额 · 万元',{a:'start',s:12});
 arr.forEach((x,i)=>{const y=Math.min(Y(x.from),Y(x.to));s+=rt(X(i)-37,y,74,Math.abs(Y(x.from)-Y(x.to)),x.end?C.blue:sgc(x.value))+tx(X(i),y-9,x.end?w(x.value):signed(x.value),{c:x.end?C.ink:sgc(x.value),w:750})+tx(X(i),195,x.name,{s:14});if(i<arr.length-1)s+=ln(X(i)+38,Y(x.to),X(i+1)-38,Y(x.to),'stroke-dasharray="3 3"');});
 return svg(720,206,'两窗总营业额及固定、进入、退出组的可加总金额桥。',s);
}
function region(r){
 const d=Math.max(1,...r.flatMap(g=>[Math.abs(g.all.delta),Math.abs(g.fixed.delta)]));let s=tx(14,20,'区域',{a:'start',s:13})+tx(217,20,'全网净增（万元）',{s:13})+tx(477,20,'固定店净增（万元）',{s:13})+tx(711,20,'固定店日店均变化',{a:'end',s:13});
 r.sort((a,b)=>b.all.delta-a.all.delta).forEach((g,i)=>{const y=49+i*34;s+=tx(14,y+5,g.label,{a:'start',w:750})+ln(12,y+17,712,y+17);
 for(const [k,o] of [g.all,g.fixed].entries()){const center=202+249*k,wid=o.delta/d*93; s+=ln(center,y-11,center,y+10)+rt(Math.min(center+wid,center),y-4,Math.abs(wid),8,sgc(o.delta))+tx(center+140,y+5,signed(o.delta),{a:'end',s:14,c:sgc(o.delta),w:700});}
 s+=tx(711,y+5,g.fixed.dailyGrowth===null?'—':signed(g.fixed.dailyGrowth,v=>pct(v)),{a:'end',s:14,c:sgc(g.fixed.dailyGrowth||0),w:700});});
 return svg(720,58+34*r.length,'按区域对照全网和固定店的营业额净增，并给固定店日店均变化。',s);
}
function mix(l){let s='';const xs=116,len=424;for(const [i,[label,share]] of [['营业店日',l.facts.get('entry.daysShare').value],['营业额',l.facts.get('entry.revenueShare').value]].entries()){const y=36+i*46;s+=tx(16,y+6,label,{a:'start'})+rt(xs,y-9,len,17,C.fill)+rt(xs,y-9,len*(share??0),17,C.blue)+tx(564,y+5,pct(share),{a:'start',w:750});}return svg(640,113,'本窗进入组在全网营业店日和营业额中的份额。',s);}
function table(headers,body){return '<div class="table-wrap"><table><thead><tr>'+headers.map(x=>'<th scope="col">'+h(x)+'</th>').join('')+'</tr></thead><tbody>'+body.map(c=>'<tr '+(c.attr||'')+'>'+c.values.map((x,i)=>i===0?'<th scope="row">'+h(String(x))+'</th>':'<td>'+h(String(x))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';}
const escAttr=x=>h(String(x));
function render(input,ms){
 a.ok(input.target==null,'该专题入口不接受目标：有目标请走计划达成长报告');const l=e.make(input),f=s=>e.bind(l,s,h);a.ok(Array.isArray(ms.sections)&&ms.sections.length>=6,'需完整研究正文');
 a.equal(new Set(ms.sections.map(s=>s.id)).size,ms.sections.length,'章节重复');
 for(const x of ms.claims||[])e.requireClaim(l,x);a.ok(ms.claims?.length>=2,'至少绑定两项可失效结论');
 const art={
  compare:card('g1','window','全网和固定同店的日店均对照',compare(l.total,l.same),'两期条形使用相同的零起点。变动是对比等长前窗，不是同比或目标达成。'),
  bridge:card('g2','bridge','固定、进入和退出：把总增量接回原账',bridge(l.total,l.groups),'单位：人民币万元。进入组的前窗、退出组的本窗不存在营业，只在金额恒等式中作零，不进入日店均。'),
  region:card('g3','region','区域全网净增不等于固定店改善',region([...l.regs]),'两个差额列共尺（万元）；百分比只比较同一地区的固定店日店均。'),
  mix:card('g4','mix','进入组：营业额份额高于营业店日份额',mix(l),'蓝色为进入组，两根均以当期全网为各自分母；不代表这一组的长期效率。'),
  action:table(['时点','负责人','怎么做、怎么停'],ms.actions.map(values=>({values})))
 };
 for(const key of ['compare','bridge','region','mix'])a.ok(ms.sections.some(x=>x.visuals?.includes(key)),'缺少主线证据图 '+key);
 const nav='<nav aria-label="目录">'+ms.sections.map((x,i)=>'<a href="#'+h(x.id)+'">'+String(i+1).padStart(2,'0')+' '+h(x.label)+'</a>').join('')+'</nav>';
 const body=ms.sections.map((x,i)=>'<section id="'+h(x.id)+'" class="section '+(x.style==='side'?'side':'')+'"><div class="chapter-head"><small>'+String(i+1).padStart(2,'0')+'　'+h(x.label)+'</small><h2>'+f(x.title)+'</h2></div><div class="chapter-content">'+(x.visuals||[]).map(k=>{a.ok(art[k],'unknown exhibit');return art[k];}).join('')+'<div class="prose">'+(x.paragraphs||[]).map(v=>'<p>'+f(v)+'</p>').join('')+'</div></div></section>').join('');
 const rg=l.regs.map(r=>'<option>'+h(r.label)+'</option>').join('');const groups=[['fixed','固定店'],['entry','进入组'],['exit','退出组'],['partial','其他不完整店']];
 const fmtP=(x,k)=>x===null?'不在营':k==='days'?n(x.days):n(x.revenue);const rows=l.base.map(s=>({attr:'data-region="'+escAttr(s.region)+'" data-cohort="'+escAttr(s.cohort)+'"',values:[s.id,s.region,groups.find(g=>g[0]===s.cohort)[1],fmtP(s.prior,'days'),fmtP(s.prior,'revenue'),fmtP(s.current,'days'),fmtP(s.current,'revenue')]}));
 const tableBody=table(['门店ID','区域','组别','前窗店日','前窗营业额（元）','本窗店日','本窗营业额（元）'],rows);
  const agg=table(['分组','前窗店日','前窗营业额（元）','本窗店日','本窗营业额（元）','金额净变（元）'],[...l.groups.filter(z=>z.p.active||z.c.active).map(z=>({label:groups.find(q=>q[0]===z.key)[1],...z})),{label:'全网',...l.total}].map(z=>({values:[z.label,z.p.active?n(z.p.days):'不在营',z.p.active?n(z.p.revenue):'不在营',z.c.active?n(z.c.days):'不在营',z.c.active?n(z.c.revenue):'不在营',signed(z.delta,v=>n(v))]}))); const drill='<div class="drill"><label>区域 <select id="area"><option value="">全部区域</option>'+rg+'</select></label><label>门店组别 <select id="group"><option value="">全部组别</option>'+groups.filter(([k])=>l.base.some(s=>s.cohort===k)).map(([k,t])=>'<option value="'+k+'">'+t+'</option>').join('')+'</select></label><output aria-live="polite" id="calc"></output></div>';
 const payload=JSON.stringify(l.base).replaceAll('<','\\u003c');
 const js='<script>const rows='+payload+',a=document.querySelector("#area"),g=document.querySelector("#group"),tr=[...document.querySelectorAll("#appendix .table-wrap:last-child tbody tr")],o=document.querySelector("#calc");const fmt=x=>x.toLocaleString("zh-CN");function renderSelection(){let p=0,c=0,pd=0,cd=0,k=0;tr.forEach((el,i)=>{const r=rows[i],v=(!a.value||a.value===r.region)&&(!g.value||g.value===r.cohort);el.toggleAttribute("data-filtered",!v);if(v){k++;p+=r.prior?.revenue??0;c+=r.current?.revenue??0;pd+=r.prior?.days??0;cd+=r.current?.days??0;}});if(!k){o.textContent="没有符合区域和组别的门店，不产生指标。";return}const block=(v,d)=>d?fmt(v)+" 元 / "+fmt(d)+" 店日，日店均 "+(v/d).toLocaleString("zh-CN",{minimumFractionDigits:2,maximumFractionDigits:2}):"该组无在营门店，日店均不适用";o.textContent=k+" 家 · 前窗 "+block(p,pd)+"；本窗 "+block(c,cd)+"；金额变化 "+(c>=p?"+":"")+fmt(c-p)+" 元。";}a.addEventListener("change",renderSelection);g.addEventListener("change",renderSelection);renderSelection();</script>';
 const css=fs.readFileSync(p.join(__dirname,'../assets/cohort-research.css'),'utf8');
 return '<!doctype html><html lang="zh-Hans"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+h(ms.title.replace(/\{\{[^}]+\}\}/g,''))+'</title><style>'+css+'</style><main data-evidence-hash="'+l.hash+'"><header><span class="brand">'+h(l.brand)+' <b>经营研究</b></span><span>区域经营会｜两期等长窗口</span></header><div class="mast"><div><h1>'+f(ms.title)+'</h1><p>'+f(ms.deck)+'</p></div><aside><small>先判同店，再决定投哪</small><b>'+f('{{cohort.fixed.dailyGrowth:s}}')+'</b><span>固定门店日店均较前窗</span></aside></div><div class="scope">'+h(l.windows.map(x=>x.label).join(' 对 '))+' · 模拟 · 人民币营业额及营业店日 · 不代表整月 · 未提供目标</div><div class="total-line"><span><small>前窗营业额</small>'+f('{{network.prior.revenue}}')+'</span><span><small>本窗营业额</small>'+f('{{network.current.revenue}}')+'</span><span><small>金额变动 · 相对前窗</small>'+f('{{network.delta:s}}')+' / '+f('{{network.growth:s}}')+'</span></div>'+nav+body+'<section id="appendix" class="section appendix"><div class="chapter-head"><small>附表</small><h2>原始门店，按区和组别复算</h2></div><p>金额按元保留。未经营不进入店日和效率分母；正文的全网与固定店判断不会被网页筛选改写。</p>'+agg+drill+tableBody+'</section><footer>来源：'+h(l.source)+'。现场证据见正文章节。｜证据编号 '+l.hash.slice(0,10)+'</footer></main>'+js;
}
if(require.main===module){const [source,man,out]=process.argv.slice(2);const l=JSON.parse(fs.readFileSync(source,'utf8'));fs.writeFileSync(out,render(l,JSON.parse(fs.readFileSync(man,'utf8'))));}
module.exports={render};
