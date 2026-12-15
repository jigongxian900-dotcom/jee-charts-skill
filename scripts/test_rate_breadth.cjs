'use strict';
const a=require('node:assert/strict'),fs=require('node:fs'),p=require('node:path');
const {model,draw,axisFor,align}=require('./rate-breadth.cjs'), entry=require('./first-draft-entry.cjs');
const rule={direction:'increase',operator:'atLeast',thresholdPp:'3',minGroups:2,localAction:'先查{groups}',sharedAction:'三处同步排查共用流程',noAction:'维持常规观察'};
const groups=after=>['港口','东郊','西站'].map((name,i)=>({name,before:{count:5,total:100},after:{count:after[i],total:100}}));
const A={kind:'rateBreadth',metric:'返工率',periods:['上周','本周'],source:'合成周会样本 · 网点返工工单 / 处理工单',comparable:true,completePartition:true,groups:groups([14,5,5]),rule};
const B={...A,groups:groups([8,8,8])}, C={...A,groups:[...A.groups].reverse()};
a.deepEqual([A,B,C].map(x=>model(x).status),['local','shared','local']);
a.deepEqual([A,B,C].map(x=>model(x).hitCount),[1,3,1]);
a.deepEqual(model(A).overall,model(B).overall);
a.equal(model(A).overall[1].count,24n);
a.equal(draw(A),draw(C));
a.deepEqual(axisFor([A,B]),[0,10]);
a.deepEqual(align([A,B].map(x=>({...x,comparisonGroup:'rework'}))).map(x=>x.axisRangePp),[[0,10],[0,10]]);
a.throws(()=>draw({...A,axisRangePp:[0,5]}));
const widths=x=>[...draw({...x,axisRangePp:[0,10]}).matchAll(/--length:([.\d]+)%/g)].map(m=>Number(m[1]));
a.ok(Math.abs(widths(A)[0]/widths(B)[0]-3)<1e-10);

a.ok(draw(A).includes('先查港口')&&draw(A).includes('+9')&&draw(A).includes('14 / 100'));
a.ok(draw(B).includes('三处同步排查共用流程')&&draw(B).match(/\+3<small>/g).length===3);
a.ok(draw(A).includes('总体 5% → 8%')&&draw(B).includes('总体 5% → 8%'));
a.equal(model({...B,rule:{...rule,operator:'greaterThan'}}).status,'none');
a.equal(model({...A,rule:{...rule,thresholdPp:'9.000001'}}).status,'none');
a.equal(model({...A,groups:A.groups.map((g,i)=>i===1?{...g,after:null}:g)}).status,'pending');
a.equal(model({...B,groups:B.groups.map((g,i)=>i===1?{...g,after:{count:0,total:0}}:g)}).status,'shared');
a.equal(model({...A,completePartition:false}).overall,null);
a.equal(model({...B,rule:{...rule,direction:'decrease'}}).status,'none');
a.equal(model({...A,groups:[{name:'甲',before:{count:12,total:300},after:{count:18,total:600}},{name:'乙',before:{count:9,total:30},after:{count:7,total:35}}],rule:{...rule,direction:'decrease',thresholdPp:'4.5',sharedAction:'联合查看两个点'}}).action,'先查乙');
a.throws(()=>model({...B,groups:[B.groups[0],B.groups[0]]}));
a.throws(()=>model({...A,groups:[A.groups[0],{...A.groups[1],after:{count:5,total:1}}]}));
a.equal(entry.inspect({delivery:'figure',chart:{...A,comparable:false}}).status,'review');
a.equal(entry.inspect({delivery:'figure',chart:{...A,kind:undefined}}).outcome,'local');
a.doesNotMatch(draw({...A,source:'<source>'}),/<source>/);
if(process.argv[2]){
 const out=p.resolve(process.argv[2]);fs.mkdirSync(out,{recursive:true});
 for(const [n,chart] of [['A',A],['B',B],['C',C]]){
  const request='给区域负责人做一张周会决策页：这周要查哪里，怎么安排？';
  chart.axisRangePp=axisFor([A,B]);
  const fig={delivery:'figure',request,chart};
  const rep={delivery:'report',plan:{format:'report',sources:[{id:'fixture',label:'合成周会样本',url:'#chapter-evidence'}],title:'周度质量简报',figures:[{...chart,source:'fixture',evidenceSource:chart.source,id:'scope',title:'返工率变动及处理范围'}],chapters:[{id:'evidence',label:'本周判断',title:'处置范围由网点变化决定',blocks:[{type:'evidence',refs:['scope']}]},{id:'follow-up',label:'复查',title:'按被点名的范围查分录',blocks:[{type:'text',paragraphs:['复查返工工单记录，不预设根因。']}]}]}};
  const status=model(chart);
  const deck={delivery:'deck',plan:{projection:true,title:'周会质量判断',source:{kind:'fixture',label:'合成质量工单',note:'同窗同口径，不能据门槛推定根因。'},facts:{old:{label:'上周区域返工率',unit:'%',format:'rate',value:5},now:{label:'本周区域返工率',unit:'%',format:'rate',value:8}},charts:{trend:{kind:'trend',rows:[{label:'上周',fact:'old'},{label:'本周',fact:'now'}]},proof:chart},pages:[{layout:'poster',title:'本周区域返工率上行',topic:'异常提示',note:'按相同观察窗统计',fact:'now',chart:'trend',analysis:[{label:'口径',text:'以返工工单除以处理工单计算。',refs:['now']}]},{layout:'compare',title:status.action,topic:'核查范围',note:'按分组变化判定',fact:'now',chart:'proof',analysis:[{label:'限制',text:'门槛只决定排查范围，不说明成因。',refs:['now']}]},{layout:'decision',title:'按图中范围核查',topic:'执行',note:'先核同口径工单',fact:'now',logic:[{subject:'上周记录',reading:'复核上周的分子分母',action:'取原始工单',fact:'old',link:'checks'},{subject:'本周记录',reading:'结合分点证据核查',action:'记录发现和例外',fact:'now',link:'checks'}],analysis:[{label:'证据边界',text:'复查后再判断是否有共同原因。',refs:['now']}] }] }};
  for(const [kind,input] of [['figure',fig],['report',rep],['deck',deck]]){
   const {html,route}=entry.render(input);a.equal(route.status,'ready');
   a.ok(html.includes('data-decision="'+status.status+'"')&&html.includes(status.action));
   a.ok(!/<figcaption>[\s\S]{0,100}<section class="appendix"/.test(html));
   fs.writeFileSync(p.join(out,n+'-'+kind+'.html'),html);
  }
  fs.writeFileSync(p.join(out,n+'.json'),JSON.stringify(fig,null,2));
 }
}
console.log('rateBreadth: differential cases, exact edges, missing data, independent row order, three native formats verified');
