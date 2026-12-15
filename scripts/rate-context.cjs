'use strict';
const {periodAxis,upperLimit}=require('./period-evidence.cjs');
function refs(chart){return chart?.rateContext?chart.rows.flatMap(r=>[r.numerator,r.denominator]):[];}
function validateRateContext(chart,facts,key,ensure,small){
 const c=chart.rateContext;
 ensure(chart.kind==='trend'&&c&&chart.rows.length<=8&&chart.reference&&Object.keys(c).every(k=>['denominatorLabel','numeratorLabel','rateLabel','display','direction'].includes(k))&&['denominatorLabel','numeratorLabel','rateLabel'].every(k=>small(c[k],16)),'rate context needs a referenced trend, 2–8 periods and three named measures: '+key);
 ensure(c.display===undefined||c.display==='ledger','unknown rate context display: '+key);
 ensure(c.display==='ledger'?c.direction==='upper':c.direction===undefined,'ledger requires an explicit upper limit: '+key);
 const target=facts[chart.reference], periods=new Set(), ids=new Set([chart.reference]);
 ensure(target?.format==='rate'&&target.unit==='%','rate context threshold must be a percentage: '+key);
 if(c.display==='ledger') ensure(chart.interval===undefined&&chart.rows.every(r=>r.x===undefined&&small(r.label,7))&&['denominatorLabel','numeratorLabel','rateLabel'].every(k=>small(c[k],7))&&small(target.label,8)&&Math.abs(target.value*100-Math.round(target.value*100))<1e-8,'ledger needs short labels, equally spaced category periods and a limit stated to a whole basis point: '+key);
 for(const row of chart.rows){
  const period=row.label.normalize('NFKC').trim();
  ensure(!periods.has(period),'duplicate rate context period: '+period);
  periods.add(period);
  const rate=facts[row.fact], n=facts[row.numerator], d=facts[row.denominator];
  ensure([row.fact,row.numerator,row.denominator].every(id=>id&&!ids.has(id))&&new Set([row.fact,row.numerator,row.denominator]).size===3,'rate context requires distinct facts per period: '+period);
  [row.fact,row.numerator,row.denominator].forEach(id=>ids.add(id));
  ensure(d?.format==='int'&&n?.format==='int'&&d.unit===n.unit&&d.value>0&&n.value>=0&&n.value<=d.value&&rate?.format==='rate'&&rate.unit==='%'&&Math.abs(rate.value-100*n.value/d.value)<=1e-8,'rate context numerator/denominator does not reconcile: '+period);
  if(c.display==='ledger') ensure(Number.isSafeInteger(n.value)&&Number.isSafeInteger(d.value)&&d.value<=99999999,'ledger counts exceed supported label width: '+period);
 }
 const units=new Set(chart.rows.map(r=>facts[r.denominator].unit));
 ensure(units.size===1,'rate context count units must be consistent: '+key);
}
function plotLedger(chart,facts,t,v,wrap,line) {
 const {rows,rateContext:c}=chart, target=facts[chart.reference], bp=Math.round(target.value*100);
 const X=periodAxis(rows.map(r=>r.label),280,1335), left=206,right=1420, base=243,W=1440,H=451;
 const max=Math.max(1,target.value,...rows.map(r=>facts[r.fact].value))*1.1;
 const y=n=>base-173*n/max;
 const records=rows.map((r,i)=>{
   const f=facts[r.fact], n=facts[r.numerator], d=facts[r.denominator];
   const {status,excess}=upperLimit(n.value,d.value,bp);
   return {r,i,f,n,d,x:X[r.label],y:y(f.value),status,read:status==='over'?'超 '+excess.toLocaleString('zh-CN'):status==='at'?'正好达线':'未超上限'};
 });
 const alt=target.label+' ≤'+v(target)+'；'+records.map(({r,f,n,d,read})=>r.label+' '+v(f)+'，'+v(n)+' / '+v(d)+'，'+read).join('；');
 const yLimit=y(target.value), overClass='rc-limit';
 // Upper-limit label occupies the left gutter, never the inside plot.
 let svg=t(left-16,yLimit+7,'上限 ≤'+v(target),overClass,'end')+
   '<line class="rc-threshold" x1="'+left+'" x2="'+right+'" y1="'+yLimit+'" y2="'+yLimit+'" data-rl-limit="'+target.value+'"/>'+
   line(left,base,right,base)+t(left-16,base+7,'0%','sm','end')+
   '<path class="evidence-line" d="'+records.map(({x,y},i)=>(i?'L':'M')+x+' '+y).join(' ')+'"/>'+
   line(left,306,right,306)+line(left,449,right,449)+
   t(8,344,c.numeratorLabel,'sm')+t(8,388,c.denominatorLabel,'sm')+t(8,432,'超限 '+records[0].n.unit,'sm');
 const draw=(d,lane,y,label,cls)=>t(d.x,y,label,cls,'middle').replace('<text ','<text data-rl-lane="'+lane+'" data-rl-i="'+d.i+'" ');
 for(const d of records){
   const {x,y,i,r,f,n,d:total,status,read}=d;
   svg+='<circle class="point '+(status==='over'?'main':'data')+'" cx="'+x+'" cy="'+y+'" r="7" data-rl-i="'+i+'" data-rl-rate="'+f.value+'" data-rl-status="'+status+'"/>'+
     draw(d,'rate',y-17,v(f),'label')+draw(d,'period',288,r.label,'sm')+
     draw(d,'numerator',344,v(n),'label')+draw(d,'denominator',388,v(total),'label')+
     draw(d,'status',432,read,status==='over'?overClass:'sm');
 }
 return wrap(W,H,alt,svg).replace('<svg ', '<svg style="transform:translateY(-38px)" ');
}
function plotRateContext(chart,facts,t,v,wrap,line){
 if(chart.rateContext.display==='ledger') return plotLedger(chart,facts,t,v,wrap,line);
 const c=chart.rateContext, rows=chart.rows, target=facts[chart.reference], decimal=v(target), W=1440,H=476, left=246,right=1320;
 const x=i=>left+(right-left)*(i+.5)/rows.length, bw=Math.min(92,450/rows.length), top=[12,142,272], h=85;
 const domains=[Math.max(...rows.map(r=>facts[r.denominator].value)),Math.max(1,...rows.map(r=>facts[r.numerator].value)),Math.max(1,target.value,...rows.map(r=>facts[r.fact].value))*1.13];
 const countUnit=facts[rows[0].denominator].unit;
 const label=(i)=>[c.denominatorLabel,c.numeratorLabel,c.rateLabel][i];
 const alt=rows.map(r=>r.label+' '+c.denominatorLabel+' '+v(facts[r.denominator])+' '+c.numeratorLabel+' '+v(facts[r.numerator])+' '+c.rateLabel+' '+v(facts[r.fact])).join('；')+'；'+target.label+' '+decimal;
 let svg='';
 for(let j=0;j<3;j++){
  const base=top[j]+h+28, y=value=>base-h*value/domains[j];
  svg+=t(0,top[j]+63,label(j),'label')+t(0,top[j]+91,j===2?'0% 起':countUnit+' · 从 0 起','sm')+line(left,base,right,base);
  if(j<2){const id=j?'numerator':'denominator';rows.forEach((r,i)=>{const f=facts[r[id]], yy=y(f.value);svg+='<rect class="'+(j?'main':'data')+'" x="'+(x(i)-bw/2)+'" y="'+yy+'" width="'+bw+'" height="'+(base-yy)+'" data-rate-count="'+f.value+'" data-rate-panel="'+j+'"/>'+t(x(i),yy-9,v(f),'label','middle');});}
  else{
   const yy=y(target.value), hy=rows.map(r=>y(facts[r.fact].value));
   svg+='<line x1="'+left+'" x2="'+right+'" y1="'+yy+'" y2="'+yy+'" class="rc-threshold" data-rate-target="'+target.value+'"/>'+t(left-14,yy+6,target.label+' '+decimal,'rc-limit','end');
   svg+='<path class="evidence-line" d="'+hy.map((y,i)=>(i?'L':'M')+x(i)+' '+y).join(' ')+'"/>';
   rows.forEach((r,i)=>{const f=facts[r.fact];svg+='<circle class="point '+(r.fact===chart.mark?'main':'data')+'" cx="'+x(i)+'" cy="'+hy[i]+'" r="6" data-rate-value="'+f.value+'"/>'+t(x(i),hy[i]-15,v(f),'label','middle')+t(x(i),base+34,r.label,'sm','middle');});
  }
 }
 return wrap(W,H,alt,svg);
}
module.exports={validateRateContext,plotRateContext,refs};
