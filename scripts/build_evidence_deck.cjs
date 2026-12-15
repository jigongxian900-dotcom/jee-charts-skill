/* Jee Charts. Draw a 16:9 evidence presentation from a page plan. */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const rateContext=require('./rate-context.cjs');
const jr=require('./operating-register.cjs');
const root=path.resolve(__dirname,'..');
const styles={
  register:{name:'墨尺 · 昼',use:'经营证据，旁栏定位与就地标数。'},
  'register-night':{name:'墨尺 · 夜',use:'质量专题，保留同样的证据语法。'},
  briefing:{name:'朱印',use:'先看结果，再看幅度。适合商务演示与决策汇报。'},
  narrative:{name:'夜潮',use:'让观众跟上数据的变化。适合专题讲述与作品集。'},
  audit:{name:'经纬',use:'让数字、口径和分项对得上。适合复盘与决策质询。'},
};
const layouts={
  poster:{name:'问题封面',charts:['trend','target-track']},
  trajectory:{name:'证据轨迹',charts:['trend','target-track']},
  compare:{name:'一尺对照',charts:['bars','rateBreadth']},
  bridge:{name:'起点、增量、结果',charts:['bridge','signed-bridge']},
  parallel:{name:'同基期变化',charts:['paired']},
  rank:{name:'取舍排序',charts:['bars']},
  structure:{name:'构成剖面',charts:['share']},
  ledger:{name:'口径账页',charts:['ledger']},
  decision:{name:'行动收束',charts:[]},
};
const assets=name=>fs.readFileSync(path.join(root,'assets',name),'utf8');
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const cn=new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2});
const allowed=['int','number','rate','delta'];
function valueOf(fact){
  if(fact.format==='rate') return cn.format(fact.value)+'%';
  if(fact.format==='delta') return (fact.value>0?'+':'')+cn.format(fact.value);
  return cn.format(fact.value);
}
function headlineNumber(fact){
  if(fact.unit==='英镑'&&Math.abs(fact.value)>=100000){
    return {value:valueOf({...fact,value:fact.value/10000}),unit:'万英镑',exact:valueOf(fact)+' 英镑'};
  }
  return {value:valueOf(fact),unit:fact.format==='rate'?'':fact.unit,exact:valueOf(fact)};
}
function ensure(ok,msg){
  if(!ok)throw Error(msg);
}
function small(value,max){return typeof value==='string'&&value.trim().length>0&&value.length<=max}

function decisionLogic(page,spec,i){
 if(page.logic===undefined)return;
 ensure(Array.isArray(page.logic)&&page.logic.length>=2&&page.logic.length<=3,'decision logic needs two or three tracks');
 const earlier=new Set(spec.pages.slice(0,i).flatMap(p=>[p.fact,...(spec.charts[p.chart]?.rows||[]).map(r=>r.fact),...jr.refs(spec.charts[p.chart])]));
 const seen=new Set();
 for(const t of page.logic){
   ensure(t&&small(t.subject,16)&&small(t.reading,32)&&small(t.action,32),'logic requires compact subject, reading and action');
   ensure(!seen.has(t.subject),'logic repeats an entity');seen.add(t.subject);
   ensure(earlier.has(t.fact),'decision logic fact must appear earlier in this deck');
   ensure(t.link==='checks','a diagnosis can point to a check, not claim a causal link');
 }
}
function projectionPhrase(text,enabled){const safe=esc(text);return enabled?safe.replace(/([+−-]?\d+(?:[.,，]\d+)*\s*(?:件|笔|单|次|台|人次|小时|分钟|个百分点|%|万|元))/gu,'<span class="proof-token">$1</span>'):safe;}
function logicHtml(page,spec,normalizedUnits=false){
 return '<div class="logic-view" aria-label="从已见证据到核查动作"><div class="logic-head"><span>同口径证据</span><span>经营判断</span><span>下一步核查</span></div>'+page.logic.map(t=>{
   const f=spec.facts[t.fact];return '<div class="logic-row" data-evidence-ref="'+esc(t.fact)+'"><div><strong>'+esc(t.subject)+'</strong><small>'+esc(valueOf(f)+(normalizedUnits&&f.format==='rate'&&f.unit==='%'?'':' '+f.unit))+'</small></div><div><strong>'+projectionPhrase(t.reading,spec.projection)+'</strong></div><div><strong>'+projectionPhrase(t.action,spec.projection)+'</strong></div></div>';
 }).join('')+'</div>';
}

function analysisMode(layout){return layout==='poster'?'opening':layout==='decision'?'closing':(['bridge','structure','ledger'].includes(layout)?'under':'side');}
function validateAnalysis(page,spec,i){
 const list=page.analysis;
 ensure(Array.isArray(list)&&list.length>=1&&list.length<=2,'projection page needs one or two analysis blocks: '+(i+1));
 if(page.layout==='decision')ensure(list.length===1&&page.logic,'projection decision needs one synthesis and the evidence/action logic: '+(i+1));
 const used=page.layout==='decision'?spec.pages.slice(0,i+1):[page];
 const local=new Set(used.flatMap(p=>[p.fact,spec.charts[p.chart]?.reference,...(spec.charts[p.chart]?.rows||[]).map(row=>row.fact),...rateContext.refs(spec.charts[p.chart]),...jr.refs(spec.charts[p.chart])].filter(Boolean)));
 const canon=x=>String(x).replace(/[\p{P}\s]/gu,'');
 const given=new Set([canon(page.title),canon(page.note)]);
 for(const part of list){
   ensure(part&&small(part.label,10)&&small(part.text,54)&&part.text.trim().length>=9,'projection analysis is not sized for the screen: '+(i+1));
   ensure(!given.has(canon(part.text)),'analysis repeats title, note or other analysis: '+(i+1));given.add(canon(part.text));
   ensure(Array.isArray(part.refs)&&part.refs.length>=1&&part.refs.length<=4&&new Set(part.refs).size===part.refs.length&&part.refs.every(id=>local.has(id)),'analysis cites a fact not in the shown evidence: '+(i+1));
 }
}
function analysisHtml(page){return '<aside class="pb-analysis" aria-label="页内分析">'+page.analysis.map(part=>'<div class="pb-reading" data-evidence-refs="'+part.refs.map(esc).join(' ')+'"><strong>'+esc(part.label)+'</strong><p>'+esc(part.text)+'</p></div>').join('')+'</aside>';}
function validate(spec){
  if(spec?.style==='fold-rule') return require('./fold-rule.cjs').validate(spec);
  ensure(spec?.projection===undefined||spec.projection===true,'projection mode must be true or omitted');
  ensure(spec?.source&&small(spec.source.label,120)&&(spec.source.kind==='fixture'&&!spec.source.url||/^https:\/\/[^\s]+$/.test(spec.source.url)),'source needs an HTTPS URL and a label');
  ensure(small(spec.source.note,1100),'source needs scope and units');
  ensure(small(spec.title,55),'title needs 1–55 characters');
  ensure(!!styles[spec.style||'narrative'],'style is unknown');
  ensure(spec.facts&&typeof spec.facts==='object'&&spec.charts&&typeof spec.charts==='object','facts and charts are required');
  for(const [key,f] of Object.entries(spec.facts)){
    ensure(/^[a-zA-Z0-9_-]+$/.test(key)&&Number.isFinite(f.value)&&allowed.includes(f.format)&&small(f.unit,22)&&small(f.label,49),'invalid fact: '+key);
    if(f.format==='int')ensure(Number.isInteger(f.value),'expected count: '+key);
    if(f.format==='rate')ensure(f.value>=0&&f.value<=100,'rate outside 0–100: '+key);
  }
  for(const [key,chart] of Object.entries(spec.charts)){
    if(chart.kind==='rateBreadth'){
      ensure(spec.projection && chart.groups?.length<=5,'rateBreadth requires projection with at most five groups');
      require('./rate-breadth.cjs').model(chart);
      continue;
    }
    if(chart.kind==='target-track'||chart.kind==='signed-bridge'){
      ensure(spec.projection&&Array.isArray(chart.rows)&&chart.rows.length>=2&&chart.rows.length<=(chart.kind==='target-track'?9:5)&&chart.rows.every(r=>small(r.label,chart.kind==='target-track'?8:12)),'invalid projection operating chart: '+key);
      if(chart.kind==='target-track')jr.targetData(chart,spec.facts);else jr.signedData(chart,spec.facts);
      continue;
    }
    const max={trend:14,bars:6,share:5,ledger:5,bridge:6,paired:6}[chart.kind];
    ensure(max,'unknown chart: '+key);
    ensure(Array.isArray(chart.rows)&&chart.rows.length>1&&chart.rows.length<=max,'invalid row count: '+key);
    ensure(chart.rows.every(row=>small(row.label,28)&&Object.hasOwn(spec.facts,row.fact)),'unknown row fact or long label: '+key);
    ensure(!chart.mark||chart.rows.some(r=>r.fact===chart.mark),'chart mark must occur in its rows: '+key);
    if(chart.interval!==undefined||chart.rows.some(row=>row.x!==undefined)){
      ensure(chart.kind==='trend'&&Number.isFinite(chart.interval)&&chart.interval>0&&
        chart.rows.every((row,i)=>Number.isFinite(row.x)&&(!i||row.x>chart.rows[i-1].x)),
      'dated trends need an interval and increasing row x values: '+key);
    }
    const values=chart.rows.map(r=>spec.facts[r.fact]);
    if(chart.reference!==undefined){const ref=spec.facts[chart.reference];ensure(chart.kind==='trend'&&ref&&ref.value>=0&&ref.unit===values[0].unit&&small(ref.label,16),'trend reference must be a nonnegative fact with matching unit: '+key);}
    if(chart.rateContext!==undefined){ensure(spec.projection,'rate context requires projection mode');rateContext.validateRateContext(chart,spec.facts,key,ensure,small);}
    if(['trend','bars','share','bridge'].includes(chart.kind))
      ensure(new Set(values.map(f=>f.unit)).size===1,'one chart needs one unit: '+key);
    if(['trend','bars','share'].includes(chart.kind))
      ensure(values.every(f=>f.value>=0)&&values.some(f=>f.value>0),'chart expects nonnegative values and at least one positive: '+key);
    if(chart.kind==='bridge'){
      const after=values.at(-1).value;
      let total=values[0].value;
      ensure(values.length>=3&&total>=0&&values.slice(1,-1).every(f=>(total+=f.value)>=0)
        &&Math.abs(total-after)<1e-7&&values.some(f=>f.value>0),'bridge must reconcile to the ending value: '+key);
    }
    if(chart.kind==='paired'){
      ensure(values.length>=4&&values.length%2===0&&chart.periods?.length===2&&chart.periods.every(p=>small(p,12)),
        'paired chart needs two periods and two or three row pairs: '+key);
      ensure(chart.view===undefined||chart.view==='absolute','unknown paired encoding: '+key);
      if(chart.view==='absolute')ensure(new Set(values.map(f=>f.unit)).size===1&&values.every(f=>f.value>=0)&&values.some(f=>f.value>0)&&chart.rows.every((r,i)=>i%2===0||r.label===chart.rows[i-1].label),'absolute pairs need one unit and nonnegative matched rows: '+key);
      else ensure(values.every((f,i)=>i%2
        ? f.value>=0&&Number.isFinite(f.value/values[i-1].value)&&f.unit===values[i-1].unit&&chart.rows[i].label===chart.rows[i-1].label
        : f.value>0),'paired chart needs a positive baseline and the same measure within each pair: '+key);
    }
  }
  ensure(Array.isArray(spec.pages)&&spec.pages.length>=2&&spec.pages.length<=24,'provide 2–24 pages');
  ensure(spec.pages[0].layout==='poster'&&spec.pages.at(-1).layout==='decision','start with poster and end with decision');
  spec.pages.forEach((page,i)=>{
    const layout=layouts[page.layout],chart=spec.charts[page.chart];
    ensure(layout&&small(page.title,42)&&small(page.topic,20)&&small(page.note,100)&&Object.hasOwn(spec.facts,page.fact),'invalid page labels or primary fact on page '+(i+1));
    ensure(page.suppressHero===undefined||(spec.projection&&typeof page.suppressHero==='boolean'),'suppressHero requires projection mode');
    if(page.suppressHero===false&&chart?.rateContext)ensure(chart.rows.some(r=>r.fact===page.fact),'rate context callout must be an on-chart rate');
    if(page.titleLines!==undefined){
      ensure(Array.isArray(page.titleLines)&&page.titleLines.length>=2&&page.titleLines.length<=3&&
        page.titleLines.every(s=>small(s,22))&&page.titleLines.join('')===page.title,
      'titleLines must reproduce the title: page '+(i+1));
    }
    if(page.layout==='decision'){
      ensure(!page.chart&&(page.logic!==undefined||Array.isArray(page.actions)&&page.actions.length>=2&&page.actions.length<=3&&page.actions.every(x=>small(x,64))),'decision needs 2–3 short actions or logic tracks');decisionLogic(page,spec,i);
    }else ensure(page.logic===undefined&&chart&&layout.charts.includes(chart.kind),'unsupported chart/layout on page '+(i+1));
    if(chart?.kind==='rateBreadth'){
      const m=require('./rate-breadth.cjs').model(chart);
      ensure(page.title===m.action && !page.titleLines && page.suppressHero!==false,'rateBreadth page title and focus must use calculated action');
    }
    if(spec.projection)validateAnalysis(page,spec,i);else ensure(page.analysis===undefined,'analysis requires the projection layout');
  });
  return spec;
}
const text=(x,y,label,cls='sm',anchor='start')=>`<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${esc(label)}</text>`;
const line=(x1,y1,x2,y2)=>`<line x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}" class="gloss"/>`;
const rect=(x,y,w,h,cls)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${cls}"/>`;
const dot=(x,y,r,cls)=>`<circle cx="${x}" cy="${y}" r="${r}" class="point ${cls}"/>`;
const beat=(cls,at,body)=>`<g class="${cls}" style="--at:${at}s">${body}</g>`;
const wrap=(w,h,alt,body)=>`<svg class="plot" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt)}">${body}</svg>`;
function plot(chart,facts,poster,hero){
  const rows=chart.rows.map(row=>({...row,value:facts[row.fact].value,display:valueOf(facts[row.fact])}));
  const alt=rows.map(row=>row.label+' '+row.display+' '+facts[row.fact].unit).join('；');
  const max=Math.max(...rows.map(x=>x.value));
  const selected=rows.findIndex(r=>r.fact===chart.mark);
  const mark=(i)=>i===selected;
  if(chart.kind==='trend'){
    const w=poster?770:1300,end=w-90,begin=56, baseline=354;
    const dated=chart.interval!==undefined;
    const position=i=>dated?(rows[i].x-rows[0].x)/(rows.at(-1).x-rows[0].x):i/(rows.length-1);
    const reference=facts[chart.reference], ce=Math.max(max,reference?.value??0);
    const Yof=v=>baseline-245*v/ce;
    const points=rows.map((r,i)=>[begin+(end-begin)*position(i),Yof(r.value)]);
    const guide=reference?'<line x1="'+begin+'" y1="'+Yof(reference.value)+'" x2="'+end+'" y2="'+Yof(reference.value)+'" stroke="var(--accent)" stroke-width="2" stroke-dasharray="7 6" data-trend-target="'+reference.value+'"/>'+text(begin,Yof(reference.value)-28,reference.label+' '+valueOf(reference)+' '+reference.unit,'label'):'';
    const trace=points.map(([X,Y],i)=>{
      const joined=i&&(!dated||rows[i].x-rows[i-1].x<=chart.interval);
      return (joined?'L':'M')+X+' '+Y;
    }).join(' ');
    return wrap(w,455,alt+(reference?'；'+reference.label+' '+valueOf(reference)+' '+reference.unit:''),line(begin,baseline,end,baseline)+guide+
      text(begin,425,'0 · '+facts[rows[0].fact].unit)+
      `<path class="evidence-line path-line" pathLength="1" d="${trace}"/>`+
      rows.map((r,i)=>{const [X,Y]=points[i];return `<g class="plot-pin" style="--arrival:${position(i).toFixed(4)}">`+dot(X,Y,mark(i)?10:5,mark(i)?'main':'data')+
        (reference&&rows.length<=6?text(X,Y+50,r.display,'read','middle'):mark(i)&&r.fact!==hero?text(X,Y-26,r.display,'major','middle'):'')+
        (!poster||i===0||i===rows.length-1||mark(i)||(reference&&rows.length<=6)?text(X,394,r.label,mark(i)?'label':'sm','middle'):'')+'</g>';
      }).join(''));
  }
  if(chart.kind==='bars'){
    const start=26,span=568,rowH=370/rows.length;
    return wrap(850,460,alt,rows.map((r,i)=>{
      const y=46+i*rowH,width=span*r.value/max,color=mark(i)?'main':'data';
      return text(start,y,r.label,mark(i)?'label':'sm')+
        beat('score-bar upper',.14+i*.15,
          rect(start,y+14,width,20,'broad-bar '+color)+rect(start,y+21,width,5,'slender-bar '+color))+
        beat('score-label',.14+i*.15,
          dot(start+width,y+23,6,'bar-dot '+color)+
          rect(start+width-1,y+12,2,22,'bar-tick '+color)+
          text(826,y+30,r.display,mark(i)?'read':'label','end'));
    }).join('')+text(start,443,'从 0 起 · '+facts[rows[0].fact].unit));
  }
  if(chart.kind==='bridge'){
    let current=0;
    const bars=rows.map((row,i)=>{
      const base=i===rows.length-1?0:current;
      current=base+row.value;
      return {row,base,end:current,x:60+1180*(i+.5)/rows.length};
    });
    const ceiling=Math.max(...bars.map(b=>Math.max(b.base,b.end)));
    const y=value=>351-276*value/ceiling;
    const width= Math.min(150,610/rows.length);
    const columns=line(60,351,1240,351)+text(35,359,'0','sm')+bars.map((bar,i)=>{
      const left=bar.x-width/2, barTop=y(Math.max(bar.base,bar.end)), height=Math.abs(y(bar.end)-y(bar.base));
      const link=i?line(bars[i-1].x+width/2,y(bars[i-1].end),left,y(bars[i-1].end)):'';
      const color=mark(i)?'main':i===0||i===bars.length-1?'data':'ink';
      const at=.07+i*.26;
      return text(bar.x,402,bar.row.label,'label','middle')+
        beat('bridge-rise'+(bar.row.value<0?' down':''),at,rect(left,barTop,width,height||1,color))+
        beat('bridge-note',at,text(bar.x,barTop-21,bar.row.display,mark(i)?'read':'label','middle')+link);
    }).join('')+text(1242,439,facts[rows[0].fact].unit,'sm','end');
    if(rows.length!==3)return wrap(1300,460,alt,columns);
    const [start,delta,end]=rows, yStart=y(start.value), yEnd=y(end.value), top=Math.min(yStart,yEnd);
    const slope=line(60,351,1220,351)+text(36,359,'0','sm')+
      `<path class="evidence-line path-line" d="M 166 ${yStart} L 903 ${yEnd}"/>`+
      `<g class="plot-pin" style="--arrival:0">${dot(166,yStart,9,'data')+text(166,yStart-27,start.display,'label','middle')}</g>`+
      `<g class="plot-pin" style="--arrival:1">${dot(903,yEnd,12,'main')+text(903,yEnd-30,end.display,'read','middle')+
        line(903,yEnd,1057,yEnd)+line(1020,yStart,1057,yStart)+rect(1053,top,4,Math.max(1,Math.abs(yEnd-yStart)),'main')+
        text(1075,top+Math.max(16,Math.abs(yEnd-yStart)/2)+8,delta.display,'label')}</g>`+
      text(166,402,start.label,'label','middle')+text(903,402,end.label,'label','middle')+text(1242,438,facts[start.fact].unit,'sm','end');
    const x=value=>359+615*value/ceiling;
    const reconciliation=line(x(0),76,x(0),349)+bars.map((bar,i)=>{
      const y=113+i*108, left=x(Math.min(bar.base,bar.end)), width=Math.abs(x(bar.end)-x(bar.base));
      return text(55,y+7,bar.row.label,'label')+
        beat('score-bar '+(bar.row.value<0?'paired-bar negative':'upper'),.10+i*.24,rect(left,y-5,Math.max(1,width),10,i===1?'main':'data'))+
        beat('score-label',.10+i*.24,text(1242,y+9,bar.row.display,i===1?'read':'label','end'))+
        (i===0?line(x(bar.end),y+8,x(bar.end),y+89):'');
    }).join('')+text(1242,429,facts[start.fact].unit,'sm','end');
    return wrap(1300,460,alt,
      '<g class="bridge-standard">'+columns+'</g><g class="bridge-slope">'+slope+'</g><g class="bridge-recon">'+reconciliation+'</g>');
  }
  if(chart.kind==='paired'){
    const pairs=rows.filter((_,i)=>i%2===0).map((before,i)=>{
      const after=rows[i*2+1];
      return {before,after,change:(after.value/before.value-1)*100};
    });
    if(chart.view==='absolute'){
      const cap=Math.max(...rows.map(r=>r.value)), axis=218, W=720;
      const header=text(axis,54,chart.periods[0]+' / '+chart.periods[1]+' · '+facts[rows[0].fact].unit+' · 共用零点','sm')+line(axis,82,axis,388);
      let output=header;
      pairs.forEach(({before,after},i)=>{const y=126+i*105;output+=text(57,y+18,before.label,'label');for(const [r,j] of [[before,0],[after,1]]){const w=W*(r.value/cap), yy=y+j*34;output+=beat('score-bar',.15+i*.14+j*.08,'<rect x="'+axis+'" y="'+(yy-11)+'" width="'+w+'" height="17" class="'+(j?'main':'data')+'" data-pair-value="'+r.value+'" data-pair-side="'+j+'"/>');output+=text(axis+w+20,yy+3,r.display,'read');}const delta=after.value-before.value;output+=text(1225,y+18,'差 '+(delta>0?'+':'')+cn.format(delta),'read','end');});
      return wrap(1300,450,pairs.map(({before,after})=>before.label+' '+chart.periods[0]+' '+before.display+'，'+chart.periods[1]+' '+after.display).join('；'),output);
    }
    const extent=Math.max(10,...pairs.map(p=>Math.abs(p.change)))*1.12;
    const baseline=805, x=change=>baseline+322*change/extent;
    const pairingAlt=pairs.map(({before,after})=>before.label+' '+chart.periods[0]+' '+before.display+' '+facts[before.fact].unit+
      '，'+chart.periods[1]+' '+after.display+' '+facts[after.fact].unit).join('；');
    return wrap(1300,450,pairingAlt,text(57,55,chart.periods.join(' → ')+' · '+chart.periods[0]+'为基期','sm')+
      text(baseline,55,'0%','sm','middle')+line(baseline,80,baseline,395)+pairs.map((p,i)=>{
        const y=131+i*101, end=x(p.change), left=Math.min(baseline,end), width=Math.abs(end-baseline);
        const color=p.after.fact===chart.mark?'main':'data';
        const change=(p.change>0?'+':'')+cn.format(p.change)+'%';
        const label=p.before.display+' → '+p.after.display+' '+facts[p.after.fact].unit;
        return text(57,y-15,p.before.label,'label')+text(57,y+24,label,'sm')+
          beat('score-bar paired-bar '+(p.change<0?'negative':'upper'),.1+i*.22,rect(left,y-7,width,14,color))+
          beat('score-label',.1+i*.22,dot(end,y,10,color)+text(end+(p.change>=0?21:-21),y+10,change,'read',p.change>=0?'start':'end'));
      }).join(''));
  }
  if(chart.kind==='share'){
    const total=rows.reduce((sum,x)=>sum+x.value,0),start=74,w=1152,y=163;
    let cursor=start;
    return wrap(1300,445,alt,rows.map((r,i)=>{
      const width=w*r.value/total,x=cursor;
      cursor+=width;
      return beat('score-bar upper',.17+i*.20,rect(x,y,width,83,mark(i)?'main':i%2?'context':'data'));
    }).join('')+rows.map((r,i)=>{
      const x=74+i*(1152/rows.length);
      return beat('score-label',.17+i*.20,text(x,331,r.label,'label')+
        text(x,381,r.display+' '+facts[r.fact].unit,'read'));
    }).join('')+text(start,108,'全体 · '+cn.format(total)+' '+facts[rows[0].fact].unit,'sm'));
  }
  return wrap(1300,435,alt,rows.map((r,i)=>{
    const y=72+i*70;
    return line(57,y+26,1244,y+26)+beat('receipt',.17+i*.22,text(60,y,r.label,'label')+
      text(1241,y,r.display+' '+facts[r.fact].unit,mark(i)?'read':'label','end'));
  }).join(''));
}
function assemble(input){
  if(input?.style==='fold-rule') return require('./fold-rule.cjs').assemble(input);
  let spec=validate(input);
  if(Object.values(spec.charts||{}).some(c=>c.kind==='rateBreadth'&&c.comparisonGroup!==undefined)){
    const pairs=Object.entries(spec.charts), aligned=require('./rate-breadth.cjs').align(pairs.map(([,chart])=>chart));
    spec={...spec,charts:Object.fromEntries(pairs.map(([key],i)=>[key,aligned[i]]))};
  }
  const registry=spec.projection&&Object.values(spec.charts).some(c=>['target-track','signed-bridge'].includes(c.kind));
  const initial=spec.style||(registry?'register':'narrative');
  const contextCss=spec.pages.some(p=>p.suppressHero||spec.charts[p.chart]?.rateContext);
  const scenes=spec.pages.map((p,i)=>{
    const f=spec.facts[p.fact],chart=spec.charts[p.chart];
    const hero=headlineNumber(f), context=chart?.rateContext, registered=['target-track','signed-bridge'].includes(chart?.kind), breadth=chart?.kind==='rateBreadth', noHero=p.suppressHero??Boolean(context||registered||breadth);
    const note=p.note;
    const mark=chart?.rows?.findIndex(row=>row.fact===chart.mark)??0;
    const offset=chart?.kind==='bars'?(.20+.15*Math.max(0,mark)):chart?.kind==='share'?(.23+.20*Math.max(0,mark)):.24;
    const arrival=chart?.kind==='trend'&&mark>=0
      ? (chart.interval!==undefined ? (chart.rows[mark].x-chart.rows[0].x)/(chart.rows.at(-1).x-chart.rows[0].x)
        : mark/(chart.rows.length-1))
      : 1;
    const at=p.layout==='decision'?'.2s':p.layout==='ledger'?'.87s':
      chart?.kind==='trend'?`calc(.18s + var(--slow) * ${arrival.toFixed(4)})`:
      chart?.kind==='bridge'?`${(.63+.26*Math.max(0,mark)).toFixed(2)}s`:`calc(${offset.toFixed(2)}s + var(--slow))`;
    const chartHtml=chart?'<div class="chart-area">'+(breadth?require('./rate-breadth.cjs').draw(chart,{host:'deck',includeStyle:false}):registered?(chart.kind==='target-track'?jr.targetPlot(chart,spec.facts):jr.signedPlot(chart,spec.facts)):context?rateContext.plotRateContext(chart,spec.facts,text,valueOf,wrap,line):plot(chart,spec.facts,p.layout==='poster'&&!noHero,p.fact))+'</div>':p.logic?logicHtml(p,spec,contextCss):'<div class="actions">'+p.actions.map(step=>'<p>'+esc(step)+'</p>').join('')+'</div>';
    const title=p.titleLines?p.titleLines.map(part=>'<span>'+esc(part)+'</span>').join(''):esc(p.title);
    return `<section class="scene scene-${p.layout}${registered?' scene-jr':''}${p.logic?' scene-logic':''}${spec.projection?' pb-'+analysisMode(p.layout):''}${context?' pb-rate-context':''}${noHero?' pb-no-hero':''}${breadth?' pb-breadth':''}" data-layout="${p.layout}" data-motion="evidence" data-page="${i+1}" data-label="${esc(p.title)}" data-tone="${['ledger','structure','decision'].includes(p.layout)?'counter':'paper'}"${i?' hidden':''}>`+
      (registry?'<div class="jr-spine" aria-hidden="true"><b>'+String(i+1).padStart(2,'0')+'</b><span>'+esc(p.topic)+'</span></div>':'')+
      `<header class="page-head"><p class="topic">${esc(p.topic)}</p>${breadth?'':`<h2>${title}</h2>`}<p class="note">${esc(note)}</p></header>`+
      (noHero?'':`<div class="dominant headline-data" data-primary="${esc(p.fact)}" title="${esc(hero.exact)}" style="--fact-at:${at};--digit-count:${hero.value.length}"><b>${esc(hero.value)}</b><span>${esc([hero.unit,f.label].filter(Boolean).join(' · '))}</span></div>`)+
      chartHtml+(spec.projection?analysisHtml(p):'')+`<footer class="frame-foot"><span>${esc(spec.source.label)}</span><time>${String(i+1).padStart(2,'0')} / ${spec.pages.length}</time></footer></section>`;
  }).join('');
  const choices=Object.entries(styles).filter(([id])=>registry?id.startsWith('register')||id===initial:!id.startsWith('register')||id===initial).map(([id,item])=>`<button type="button" data-design="${id}" aria-pressed="${id===initial}">${item.name}</button>`).join('');
  const switcher='document.addEventListener("click",event=>{const button=event.target.closest("[data-design]");if(!button)return;document.body.dataset.style=button.dataset.design;document.querySelectorAll("[data-design]").forEach(el=>el.setAttribute("aria-pressed",String(el===button)));const scene=document.querySelector(".stage > .scene:not([hidden])");document.querySelector(".viewport").style.setProperty("--stage-surround",getComputedStyle(scene).backgroundColor);});';
  const help=`<dialog class="tray" id="sources"><header><h2>数据与版式</h2><form method="dialog"><button>关闭</button></form></header><p>${esc(spec.source.note)}</p>${spec.source.url?'<a href="'+esc(spec.source.url)+'">'+esc(spec.source.label)+'</a>':'<p>'+esc(spec.source.label)+'</p>'}<div class="style-choices" aria-label="视觉风格">${choices}</div></dialog>`;
  const nav='<nav class="dockbar"><div class="dock"><button id="prev" data-action="prev" aria-label="上一页">←</button><span id="count"></span><button id="next" data-action="next" aria-label="下一页">→</button><button data-action="overview">总览</button><button data-action="replay">重播</button>'+(registry?'<button data-action="still">静态完成态</button>':'')+'<button id="auto" data-action="auto">连播</button><button data-action="sources">数据与版式</button><button data-action="full">全屏</button></div></nav>';
  const shell='<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(spec.title)+'</title>';
  return shell+'<style>'+assets('presentation-stage.css')+assets('evidence-deck.css')+(spec.projection?assets('projection-brief.css'):'')+(contextCss?assets('rate-context.css'):'')+(Object.values(spec.charts).some(c=>c.kind==='rateBreadth')?assets('rate-breadth.css')+assets('rate-breadth-deck.css'):'')+((registry||initial.startsWith('register'))?assets('operating-register.css'):'')+'</style></head><body class="kit"'+(spec.projection?' data-projection="true"':'')+' data-style="'+initial+'">'+
    '<main class="viewport"><div class="frame"><div class="stage" tabindex="-1">'+scenes+'</div></div></main>'+
    '<span class="visually-hidden" id="announcement" aria-live="polite"></span><button class="peek" data-action="overview">总览</button>'+nav+
    '<dialog class="tray" id="overview"><header><h2>演示总览</h2><form method="dialog"><button>关闭</button></form></header><div class="gallery"></div></dialog>'+help+
    '<script type="application/json" id="page-plan">'+JSON.stringify(spec).replaceAll('<','\\u003c')+'</script>'+
    '<script>'+assets('presentation-stage.js')+'\n'+switcher+'</script></body></html>\n';
}
if(require.main===module){
  try{
    const [input,output]=process.argv.slice(2);
    ensure(input&&output,'usage: node build_evidence_deck.cjs input.json output.html');
    const spec=JSON.parse(fs.readFileSync(input,'utf8').replace(/^\uFEFF/,''));
    fs.mkdirSync(path.dirname(path.resolve(output)),{recursive:true});
    fs.writeFileSync(output,assemble(spec));
    console.log(JSON.stringify({pages:spec.pages.length,style:spec.style||(spec.projection&&Object.values(spec.charts).some(c=>['target-track','signed-bridge'].includes(c.kind))?'register':'narrative'),output}));
  }catch(e){console.error(e.message);process.exitCode=1}
}
module.exports={styles,layouts,validate,assemble,valueOf};
