'use strict';
const a=require('node:assert/strict'),f=require('node:fs'),p=require('node:path');
const text=x=>typeof x==='string'&&x.trim().length>0;
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const products={
 deck:/PPTX?|PowerPoint|演示(?:文稿)?|上会讲|上台讲|投屏讲|幻灯片|投影稿|放映/i,
 report:/长报告|分析报告|经营报告|季报|月报|周报|年报|白皮书|经营复盘|报告|自读稿/,
 dashboard:/看板|dashboard|仪表板/i,
 diagram:/流程图|组织架构图|关系图|时间线图/,
 figure:/单图|[横竖]版(?:长)?图|[一1]张图|一幅图|一图看懂|信息图|做张图|画张图|图表|海报|插图|柱状图|条形图|折线图|散点图|饼图/
};
function positive(request=''){
 // Discard excluded products and source material. Preserve the clauses that replace them.
 return request.replace(/\s+/g,'')
  .replace(/(?:不要|不做|不必|别做|不用|无需|不需要|不想要|取消|不出|不含)[^，。；,;！？]*?(?=只要|只做|只画|只交|改成|改为|换成|[，。；,;！？]|$)/g,'')
  .split(/改成|改为|转成|换成|转换为/).at(-1);
}
function clause(request){
 request=request.split(/做成|提炼成|整理成|制成|转为/).at(-1);
 const names=Object.entries(products).filter(([,re])=>re.test(request)).map(([k])=>k);
 const graphic=names.includes('diagram')?'diagram':names.includes('figure')?'figure':null;
 if(!graphic)return names;
 const container=names.filter(k=>k!==graphic&&k!=='figure');
 if(container.length===0)return [graphic];
 const firstGraphic=request.search(products[graphic]);
 const firstContainer=Math.min(...container.map(k=>request.search(products[k])));
 const inserted=/(?:图|图表)[,，]?(?:放[到入进在]|插[到入进]|用[做于]|加[进到]|给)/.test(request);
 const extracted=/(?:里|中)(?:的|抽出|提取|取出|只做|只交|只画)|插图|只给我|单独提取/.test(request);
 if(/(?:给|为|供).*(?:报告|[年月季周]报|PPTX?|演示|看板).{0,4}(?:做|画|配|制)(?:一|张|图)/i.test(request))return [graphic];
 if(inserted||firstGraphic<firstContainer&&/用$/.test(request))return [graphic];
 if(firstContainer<firstGraphic&&extracted&&!/里面放|其中放|其中加|内含|包含|附上/.test(request))return [graphic];
 return container;
}
function delivery(q){
 if(q.delivery!==undefined){
  a.ok(Object.hasOwn(products,q.delivery),'delivery 不在支持列表');
  return [q.delivery];
 }
 const request=positive(q.request);
 const pieces=request.split(/并给出|再配|还要|以及|同时|另[交给做出附]|另外|再[交给做出]|和|[+＋]/);
 const modes=[...new Set(pieces.flatMap(clause))];
 if(modes.length)return modes;
 if(q.chart!==undefined)return ['figure'];
 if(q.plan?.pages&&q.plan?.charts)return ['deck'];
 return ['report'];
}
const make=(status,mode,path,why,extra={})=>({status,delivery:mode,path,why,...extra});
const miss=(mode,path,why)=>make('author',mode,path,why);
function select(q,modes){
 const m=modes[0];
 if(modes.length>1)return make('multiple',null,'references/three-format-editions.md','保留不同成品，各自跑一份输入；不把报告缩成演示。',{options:modes});
 if(!q.delivery&&m==='report'&&!q.plan&&!positive(q.request)&&q.request)return miss(m,'references/production-routes.md','只识别到排除项，请先明确目标成品。');
 if(q.outputFormat&&!/^html?$/i.test(q.outputFormat))return miss(m,'references/production-routes.md','指定格式需要相应制作入口。');
 if(m==='report'){
  if(!obj(q.plan))return miss(m,'references/professional-reports.md','先在正文中组织可核对的证据与判断，再提交原生报告计划。');
  a.ok(q.plan.format==='report'&&Array.isArray(q.plan.chapters)&&q.plan.chapters.length>=2,'需要至少两章的连续报告计划');
  return make('ready',m,'scripts/build_editorial_report.cjs','连续自读报告；正文承载决策原值。');
 }
 if(m==='deck'){
  if(/\bPPTX\b/i.test(positive(q.request))&&!/HTML\s*(?:演示|版|投影)/i.test(positive(q.request)))return miss(m,'references/production-routes.md','确认所需可编辑或素材交付，不把原生 HTML 冒称 PPTX。');
  if(!obj(q.plan))return miss(m,'references/projection-editorial.md','先写会场证据与动作计划；不同页角色不复用一套构图。');
  require('./build_evidence_deck.cjs').validate(q.plan);return make('ready',m,'scripts/build_evidence_deck.cjs','原生 16:9 演示，保留各页对应证据。');
 }
 if(m==='dashboard'||m==='diagram')return miss(m,m==='dashboard'?'references/dashboard-mode.md':'references/knowledge-visuals.md','该类型走对应既有产线，不强制改成单图。');
 const x=q.chart;
 if(!obj(x))return miss('figure','references/chart-choice.md','先给可比较原值和业务问题，不能从文字捏造数据。');
 const phrase=[q.request,x.question].filter(text).join(' ');
 if(x.kind==='rateBreadth'||(!x.kind&&x.rule&&x.groups&&x.periods)){
  try{
   const z=require('./rate-breadth.cjs').model(x);
   return make('ready','figure','scripts/rate-breadth.cjs','用分组证据决定处理范围；图由同一计算结果提供动作和焦点。',{family:'rate-breadth',outcome:z.status,action:z.action});
  }catch(e){if(e.code!=='ERR_ASSERTION'&&!(e instanceof TypeError))throw e;return make('review','figure','references/rate-breadth.md',e.message);}
 }
 const thresholdIntent=/(相邻|连续).{0,10}(月|期)|连续.{0,8}(越线|超限|超标)/i.test(phrase)&&/(阈值|上限|红线|越线|暂停|超过|超限)/.test(phrase);
 if(x.kind==='thresholdRun'||thresholdIntent){
  if(x.kind&&x.kind!=='thresholdRun')return make('review','figure','references/threshold-run.md','输入图型标注与读者的连续门槛问题冲突；先核实规则。');
  if(!Array.isArray(x.groups)||!x.from||!x.through||x.threshold==null)return make('review','figure','references/threshold-run.md','不能判连续：先核同月分子、分母、阈值及自然月时间范围。');
  const o=require('./threshold-run.cjs').model(x);
  return make('ready','figure','scripts/threshold-run.cjs','按原值区分超限、等于、缺报；只突出已核实的相邻窗口。',{family:'threshold-run',outcomes:o.entities.map(e=>({group:e.name,status:e.status}))});
 }
 if((x.kind==='target'||x.intent==='target')&&x.orderedTime===true){
  if(!Array.isArray(x.rows)||x.rows.length<2)return make('review','figure','references/target-editions.md','时间目标图需要多期原值。');
  return make('ready','figure','scripts/pair-viz.cjs','保留计划、实际和缺报独立状态。',{family:'target'});
 }
 if(Array.isArray(x.rows)&&text(x.metric)&&x.periods?.length===2&&x.rows.every(r=>Object.hasOwn(r,'before')&&Object.hasOwn(r,'after'))){
  const qtext=x.question||q.request;
  if(text(qtext)&&require('./c25-question.cjs').classify(qtext)){
   const out=require('./c25-question.cjs').route({...x,question:qtext});
   return make('ready','figure','scripts/question-figure.cjs','分组领先与整体对账是不同读题。',{family:'c25',selection:out.id});
  }
 }
 return miss('figure','references/chart-choice.md','不存在已核准的自动入口；按真实数据形状选现有组件。');
}
function inspect(q){return render(q).route;}
function render(q){
 a.ok(obj(q),'输入须为 JSON 对象');
 a.ok(q.request===undefined||text(q.request),'request 需为问题文字');
 const modes=delivery(q);
 try{return produce(q,modes);}
 catch(e){
  if((e.code&&e.code!=='ERR_ASSERTION')||(!e.code&&!(e instanceof TypeError)&&e.constructor!==Error))throw e;
  return {route:make('review',modes[0],'references/first-draft-entry.md',e.message)};
 }
}
function produce(q,modes){
 const route=select(q,modes);if(route.status!=='ready')return {route};
 let html;
 if(route.delivery==='report')html=require('./build_editorial_report.cjs').build(q.plan);
 else if(route.delivery==='deck')html=require('./build_evidence_deck.cjs').assemble(q.plan);
 else if(route.family==='rate-breadth')html=require('./rate-breadth.cjs').page(q.chart);
 else if(route.family==='threshold-run')html='<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>连续月份判定</title><body style="margin:0;background:#f7f5ed"><main style="max-width:1120px;margin:3vw auto">'+require('./threshold-run.cjs').draw(q.chart)+'</main></body></html>';
 else {
  const v=route.family==='target'?{...q.chart,intent:'target'}:{...q.chart,question:q.chart.question||q.request};
  const out=require('./pair-viz.cjs').draw(v);
  if(route.family==='target')a.ok(out.html&&out.route?.id!=='value-table','目标数据不足以生成该图，保留原值与状态后复核。');
  html=require('./c25-page.cjs').single(out);
 }
 const data=route.family==='rate-breadth'?q.chart:route.delivery==='report'?q.plan.capacityAnalysis??q.plan.changeAndMix:null;
 if(data)html=html.replace('</body>',()=>'<script type="application/json" id="data">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script></body>');
 return {route,html};
}
module.exports={delivery,inspect,render};
if(require.main===module){
 try{const [file,target,flag]=process.argv.slice(2);
 a.ok(file&&target&&flag===undefined,'node scripts/first-draft-entry.cjs request.json --inspect | output.html');
 const q=JSON.parse(f.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
 if(target==='--inspect')console.log(JSON.stringify(inspect(q),null,2));
 else{a.ok(/\.html?$/i.test(target)&&p.resolve(file)!==p.resolve(target),'请选择新的 HTML 输出路径');const out=render(q);a.ok(out.html,JSON.stringify(out.route));f.mkdirSync(p.dirname(p.resolve(target)),{recursive:true});f.writeFileSync(target,out.html,{flag:"wx"});console.log(JSON.stringify(out.route));}
 }catch(e){console.error(e.message);process.exitCode=1;}
}
