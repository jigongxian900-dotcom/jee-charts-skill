'use strict';
const {h}=require('./editorial-charts.cjs');
const {compact,effects,signedList}=require('./report-reading.cjs');
const marks=require('./relational-figures.cjs');
const {contract,waterfall,focusTrend}=require('./figure-proof.cjs');
const {compute,frame}=require('./chart-cues.cjs');
const fmt=new Intl.NumberFormat('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
const int=new Intl.NumberFormat('zh-CN',{maximumFractionDigits:0});
const money=x=>fmt.format(x/1e4);
const sg=(x,f=money)=>(x<0?'−':x>0?'+':'')+f(Math.abs(x));
const C={ink:'#233749',soft:'#516274',rule:'#bfc8cf',faint:'#e8ecee',blue:'#365c77',pos:'#427362',neg:'#9e4d36',paper:'#fffefa'};
const text=(x,y,s,o={})=>'<text x="'+x+'" y="'+y+'" text-anchor="'+(o.a||'middle')+'" fill="'+(o.c||C.ink)+'" font-size="'+(o.size||17)+'" font-weight="'+(o.w||500)+'">'+h(String(s))+'</text>';
const r=(x,y,w,z,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+z+'" fill="'+fill+'" rx="1.7"/>';
const line=(x,y,x2,y2,c=C.rule,extra='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" '+extra+'/>';
const dot=(x,y,c,rad=4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="'+c+'"/>';
const svg=(label,code,H=210)=>'<svg viewBox="0 0 840 '+H+'" role="img" aria-label="'+h(label)+'" xmlns="http://www.w3.org/2000/svg">'+code+'</svg>';
const mon=x=>x.slice(2).replace('-', '年')+'月';
const markColor=v=>v<0?C.neg:v>0?C.pos:C.soft;
const cat=(x,y,s)=>text(x,y,s,{a:'start',c:C.soft,size:14,w:650});
const fig=(id,n,title,vis,note,details='',question=contract[id].question)=>'<figure class="ev" data-evidence="'+id+'" data-chart-question="'+h(question)+'"><div class="ev-label"><small>图 '+n+'</small><strong>'+h(title)+'</strong></div>'+vis+'<figcaption>'+h(note)+'</figcaption>'+details+'</figure>';
function region(rs){
 rs=[...rs].sort((a,b)=>a.d-b.d);const cap=Math.max(1,...rs.flatMap(q=>[q.A,q.P])), bound=Math.max(1,...rs.map(q=>Math.abs(q.d)));
 const left=105,W=227,mid=650,D=82;
 let g=cat(20,22,'区域')+cat(left,22,'实绩条 / 计划线')+cat(358,22,'实绩 / 计划')+text(mid,22,'←拖累  0  抵消→',{size:14,c:C.soft})+text(818,22,'净差',{a:'end',size:14,c:C.soft})+line(mid,30,mid,52+rs.length*43);
 rs.forEach((q,i)=>{const y=50+i*43,ax=q.A/cap*W,tx=q.P/cap*W,gx=q.d/bound*D;
 g+=line(20,y+19,820,y+19,C.faint)+text(20,y+5,q.label,{a:'start',w:750})+r(left,y-5,W,10,C.faint)+r(left,y-5,ax,10,C.blue)+line(left+tx,y-10,left+tx,y+10,C.ink,'stroke-width="1.8"')+text(358,y+5,money(q.A)+' / '+money(q.P),{a:'start',size:14,c:C.soft})+r(Math.min(mid,mid+gx),y-5,Math.abs(gx),10,markColor(q.d))+text(818,y+5,sg(q.d),{a:'end',c:markColor(q.d),size:15,w:700});});
 return svg('各区实绩、计划、差额（万元）：'+rs.map(q=>q.label+' '+money(q.A)+' / '+money(q.P)+' / '+sg(q.d)).join('、'),g,60+rs.length*43);
}
function bridge(M){
 const prev=M.at(-2),now=M.at(-1), E=now.ex-prev.ex,F=now.ef-prev.ef;
 const parts=[{key:'上期净差',lo:0,hi:prev.d,val:prev.d},{key:'店日项变化',lo:prev.d,hi:prev.d+E,val:E},{key:'日产出项变化',lo:prev.d+E,hi:now.d,val:F},{key:'本期净差',lo:0,hi:now.d,val:now.d}];
 const nums=parts.flatMap(q=>[q.lo,q.hi]), min=Math.min(0,...nums),max=Math.max(0,...nums), y=v=>30+(max-v)/Math.max(1,max-min)*115;
 let g=line(42,y(0),797,y(0))+text(33,y(0)+4,'0',{a:'end',c:C.soft,size:12});
 parts.forEach((q,i)=>{const x=115+i*202,top=Math.min(y(q.lo),y(q.hi)),H=Math.abs(y(q.lo)-y(q.hi));g+=r(x-36,top,72,H,i===0||i===3?C.blue:markColor(q.val))+text(x,176,sg(q.val),{w:750,c:i===1||i===2?markColor(q.val):C.ink})+text(x,201,i===0?mon(prev.label)+'净差':i===3?mon(now.label)+'净差':q.key,{size:15});if(i<3)g+=line(x+38,y(q.hi),x+164,y(q.hi),C.soft,'stroke-dasharray="3 4"');});
 return svg('净差变化，万元：'+parts.map(q=>q.key+' '+sg(q.val)).join('；')+'；净改善 '+sg(now.d-prev.d),g,214);
}
function focus(rows,label){
 const rs=rows.filter(x=>x.region===label).sort((a,b)=>a.month.localeCompare(b.month)), xs=i=>86+i*660/Math.max(1,rs.length-1);
 const ds=rs.map(q=>q.actualDays-q.planDays),qs=rs.map(q=>q.actualDays?q.actualRevenue/q.actualDays-q.planRevenue/q.planDays:null);
 const D=Math.max(1,...ds.map(Math.abs)), Q=Math.max(1,...qs.map(x=>Math.abs(x||0)));
 const yd=x=>84-x/D*32,yq=x=>205-x/Q*42;
 let g=cat(28,25,'实际店日－计划店日（个）')+cat(28,155,'实际日店均－计划日店均（元）')+line(23,84,810,84)+line(23,205,810,205);
 ds.forEach((v,i)=>{const x=xs(i),ydv=yd(v),q=qs[i];
 g+=r(x-8,Math.min(ydv,84),16,Math.abs(ydv-84),markColor(v))+text(x,ydv+(v<0?16:-9),sg(v,x=>int.format(x)),{size:14,c:markColor(v)})+line(x,178,x,229,C.faint);
 if(q!==null)g+=dot(x,yq(q),markColor(q),5)+text(x,yq(q)+(q<0?17:-10),sg(q,x=>int.format(x)),{size:14,c:markColor(q)});
 else g+=text(x,227,'未营业',{size:12,c:C.soft});
 g+=text(x,282,mon(rs[i].month),{size:14,w:700});});
 return svg(label+' 按月分开比较店日偏差与日店均偏差。店日：'+ds.join('、')+'；日店均：'+qs.join('、'),g,294);
}
function split(rs){
 const box=rs.map(q=>[q.ex,q.ef]).flat(), lim=Math.max(1,...box.map(Math.abs));
 let g=cat(20,20,'区域')+cat(125,20,'营业店日影响')+cat(455,20,'日店均影响');
 rs.forEach((q,i)=>{const y=50+i*40;g+=text(20,y+5,q.label,{a:'start',w:700})+line(20,y+20,820,y+20,C.faint);
 for(const [j,v] of [q.ex,q.ef].entries()){const x=245+329*j,k=v/lim*116;g+=line(x,y-14,x,y+14,C.rule)+r(Math.min(x,x+k),y-5,Math.abs(k),10,markColor(v))+text(x+146,y+5,sg(v),{a:'end',c:markColor(v),size:15,w:650});}
 });return svg('各区域店日和日店均两项构成。'+rs.map(q=>q.label+' '+sg(q.ex)+' / '+sg(q.ef)).join('；'),g,57+rs.length*40);
}
const stockTable=(heads,rows)=>'<table class="reading-table"><thead><tr>'+heads.map(v=>'<th scope="col">'+h(v)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((v,i)=>i===0?'<th scope="row">'+h(String(v))+'</th>':'<td>'+h(String(v))+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
const responsive=(wide,mobile)=>'<div class="evidence-fit"><div class="evidence-wide">'+wide+'</div><div class="v5-compact-only">'+mobile+'</div></div>';
const narrowBridge=M=>{const [p,q]=M.slice(-2);return signedList('缺口变化','首末为净差，中间为分项变化 · 万元',[[mon(p.label)+'净差',p.d],['店日项变化',q.ex-p.ex],['日产出项变化',q.ef-p.ef],[mon(q.label)+'净差',q.d]]);};
const narrowFocus=(rows,label)=>{const rs=rows.filter(r=>r.region===label).sort((a,b)=>a.month.localeCompare(b.month)),num=x=>sg(x,x=>int.format(x));return signedList('营业店日偏差','实际店日−计划店日 · 个',rs.map(r=>[mon(r.month),r.actualDays-r.planDays]),num)+signedList('日店均偏差','实际日店均−计划日店均 · 元',rs.map(r=>[mon(r.month),r.actualDays?r.actualRevenue/r.actualDays-r.planRevenue/r.planDays:null]),num);};
function evidence(s,z,requested,task,targetFocus="rate"){
 const mode=marks.patternChoice(s,z,task);
 const c=compute(s,z);
 const focusArea=[...z.regions].sort((a,b)=>a.d-b.d)[0],gap=focusArea.label;
 const recent=z.months.at(-1),prior=z.months.at(-2),swing=prior?recent.d-prior.d:0, maxHits=Math.max(...z.regions.map(q=>s.rows.filter(r=>r.region===q.label&&r.actualRevenue<r.planRevenue).length));
 const leaders=z.regions.filter(q=>s.rows.filter(r=>r.region===q.label&&r.actualRevenue<r.planRevenue).length===maxHits);
 const x={
 structure:()=>{if(!prior)throw Error('规模与贡献对照需要两个可比期间');const map=new Map(s.rows.map(r=>[r.region+'\u0000'+r.month,r.actualRevenue]));const rows=z.regions.map(r=>({label:r.label,first:map.get(r.label+'\u0000'+prior.label)/1e4,last:map.get(r.label+'\u0000'+recent.label)/1e4}));const payload={rows,before:prior.A/1e4,after:recent.A/1e4,unit:'万元',partition:'exclusive-and-complete',periods:[prior.label,recent.label]};return fig('structure',3,'本期规模与实绩增量贡献',require('./structure-evidence.cjs').render(payload),'两期已报实绩；增量不代表因果或目标缺口。');},
 attainment:()=>{const {responsive,responsiveCss}=require('./pair-viz.cjs'),{recommend}=require('./operating-chart-match.cjs');const spec={intent:'target',targetFocus,viewLabel:'营业额',unit:'万元',plotWidth:710,rows:z.regions.map(r=>({label:r.label,actual:r.A/1e4,target:r.P/1e4}))};const mode=recommend(spec).id;const title=mode==='target-pair'?'各区实际与目标两组原量':mode==='target-gap'?'各区偏差与实际、目标':['actual-plan','target-overlap'].includes(mode)?'各区实际量级与同期目标':'各区达成率及原值差额';const note=mode==='target-pair'?'两组都从零起，使用同一金额尺；差额同行标出。':mode==='target-gap'?'先查负差额较大的区域；条长只代表差额，不代表营业额。':mode==='target-overlap'?'浅框为目标，实柱为实际，共零点；端点之间为实绩与目标的差额。':mode==='actual-plan'?'条为实际，细线为目标，使用共同金额尺。':'先看相对于各自目标的完成情况，不能把条长当金额的规模比较。';return fig('attainment','A',title,'<div data-attainment-route="'+mode+'">'+responsive(spec)+'</div><style>'+responsiveCss+'</style>',note,'',mode==='target-pair'?'两组原值与差额各是多少？':mode==='target-gap'?'哪个区域的目标偏差应优先处理？':['actual-plan','target-overlap'].includes(mode)?'各区实际量级与同期目标分别是多少？':contract.attainment.question);},
 trend:()=>{const [worst]=[...z.months].sort((a,b)=>a.d-b.d);const last=z.months.at(-1), intro=z.months.length>1&&worst.d<0&&worst!==last?mon(worst.label)+'缺口最大，'+mon(last.label)+'净差 '+sg(last.d)+' 万元':'每月实际、同期目标与缺口走势';return fig('monthly',1,intro,((z.months.length>=2&&z.months.length<=24&&z.months.every(r=>r.A>=0&&r.P>=0))?require('./pair-viz.cjs').responsive({intent:'target',orderedTime:true,direction:'higher',unit:'万元',rows:z.months.map(r=>{const [year,m]=r.label.split('-').map(Number);return {label:mon(r.label),x:year*12+m,actual:r.A/1e4,target:r.P/1e4};}),interval:1}):marks.month(z.months)),'图中对齐同月实际与目标。正文只补经营解释；达成率以同期正目标为分母。');},
 regions:()=>{const sorted=[...z.regions].sort((a,b)=>a.d-b.d), grid=mode==="series"?marks.regionSeries(s,z):mode?marks.matrix(s,z):"";return fig('regions',2,sorted[0].d<0?sorted[0].label+'净差最低：'+sg(sorted[0].d)+' 万元':'分区累计净差与实际规模',marks.region(sorted),'按累计净差从小到大排列；差额条共用零线和金额尺度。达成率以各区同期目标为分母。')+(grid?fig('pattern',3,mode==='series'?'哪些区域反复未达？':leaders.length===1&&maxHits>0?leaders[0].label+'有 '+maxHits+'/'+z.months.length+' 个月低于计划':'同一月份，哪些区域低于计划？',grid,mode==='series'?'每个区域共用金额尺与月份位置。缺月不连线，末列为全期未达次数。':'同一个圆面积标尺贯穿各区和月份；颜色与正负号共同区分方向。末列为全期低于目标的月份数。'):'');},
 bridge:()=>fig('turn',4,swing===0?'最近两月净差持平，分项怎样变化？':'净差较上月'+(swing>0?'增加 ':'减少 ')+money(Math.abs(swing))+' 万元',frame('turn',waterfall(z.months,c.turn),c.turn),'两项变化之和＝本期净差−上期净差；金额为万元，展示值分别取舍入。')+
 fig('drivers',5,z.total.d<0?(z.total.ex<z.total.ef?'累计拖累更多来自营业店日':z.total.ef<z.total.ex?'累计拖累更多来自日店均':'累计两项拖累相同'):'累计与本月的店日、日店均影响',frame('drivers',effects([{label:'累计',...z.total},{...z.months.at(-1),label:mon(z.months.at(-1).label)}],c.drivers),c.drivers),'单位：万元。按区域×月计算并加总；分项是按计划口径分解，不等于管理动作的因果。'),
 focus:()=>fig('focus',6,gap+'：店日和日店均按月对齐',frame('focus',focusTrend(s.rows,gap,c.focus),c.focus),'上下两轨各用自己的零线与单位，不能横比柱长。— 表示未营业，不算日店均。')
 };
 const picks=requested||Object.keys(x).filter(k=>k!=="structure");return Object.fromEntries([...new Set(picks)].filter(k=>Object.hasOwn(x,k)).map(k=>{if(k==='bridge'){if(z.months.length<2)throw new Error('差额变化图需要至少两个期间');const m=z.months.slice(-2).map(q=>Number(q.label.slice(0,4))*12+Number(q.label.slice(5)));if(m[1]-m[0]!==1)throw new Error('最近两个期间不连续，禁止冒充环比桥');}return [k,x[k]()]}));
}
module.exports={evidence};
