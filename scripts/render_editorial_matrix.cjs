'use strict';
const fs=require('node:fs'),a=require('node:assert/strict'),p=require('node:path');
const {read}=require('./management-layers.cjs');
const {h}=require('./editorial-charts.cjs');
const fmt=new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2});
const f=n=>fmt.format(n),delta=n=>(n>0?'+':n<0?'−':'')+f(Math.abs(n));
function model(ledger){
 const b=read(ledger);
 a.ok(b.sequence.length<=6&&b.items.length<=8,'Editorial matrix supports up to 6 periods and 8 series; segment the view for wider comparisons');
 const rows=b.items.map((g,i)=>({...g,cells:ledger.periods.map(t=>({target:t.rows[i][0],actual:t.rows[i][1],v:t.rows[i][1]-t.rows[i][0]}))})).sort((a,b)=>a.delta-b.delta);
 const limit=Math.max(0,...rows.flatMap(r=>r.cells.map(c=>Math.abs(c.v))));
 const min=Math.min(0,...rows.flatMap(r=>r.cells.map(c=>c.v)));
 const loci=rows.flatMap(r=>r.cells.map((c,j)=>({group:r.label,month:b.sequence[j].label,v:c.v}))).filter(c=>c.v<0&&c.v===min);
 return {...b,rows,limit,min,loci};
}
const palette=[['#f3e3dc','#edcabb','#dba08b','#a44934','#773323'],['#e5ece7','#c9ddd3','#a5c8b7','#3d795f','#285e49']];
const color=(v,lim)=>v===0?['#f1efe9','#273630']:(()=>{const k=Math.min(4,Math.max(0,Math.ceil(Math.abs(v)/lim*5)-1));return [palette[v>0?1:0][k],k>=3?'#fff':'#20312c']})();
function matrix(m,bubble){
 const {rows,sequence,total,limit,min}=m;
 const labels='<thead><tr><th scope="col">店型</th>'+sequence.map(q=>'<th scope="col">'+h(q.label)+'</th>').join('')+'<th scope="col">累计差额</th></tr></thead>';
 const content=rows.map(r=>'<tr><th scope="row">'+h(r.label)+'</th>'+r.cells.map((c,j)=>{
 const sign=c.v<0?'neg':c.v>0?'pos':'eq', foc=c.v<0&&c.v===min?' peak':'';
 const cs=color(c.v,limit);
 const style=bubble?'--dot:'+(limit?Math.sqrt(Math.abs(c.v)/limit)*35:0)+'px':'--fill:'+cs[0]+';--fg:'+cs[1];
 return '<td data-v="'+c.v+'" title="'+h(r.label+' '+sequence[j].label+'：实际 '+f(c.actual)+'，目标 '+f(c.target)+'，差额 '+delta(c.v)+' '+m.unit)+'"><span class="mark '+sign+foc+'" style="'+style+'">'+(bubble?'<i aria-hidden="true"></i>':'')+'<b>'+delta(c.v)+'</b></span></td>';
 }).join('')+'<td class="subtotal">'+delta(r.delta)+'</td></tr>').join('');
 const footer='<tfoot><tr><th scope="row">合计</th>'+sequence.map(q=>'<td>'+delta(q.delta)+'</td>').join('')+'<td>'+delta(total.delta)+'</td></tr></tfoot>';
 return '<div class="matrix '+(bubble?'bubble':'heat')+'"><table aria-label="'+h(bubble?'气泡矩阵：格内差额':'热力矩阵：格内差额')+'">'+labels+'<tbody>'+content+'</tbody>'+footer+'</table></div>';
}
function render(ledger,options={}){
 const m=model(ledger),{rows,total,unit,scope,source,limit,loci}=m;
 const metric=options.metricName||'指标'; const isGap=total.delta<0, priority=rows[0], claim=isGap?metric+'缺口 '+f(-total.delta)+' '+unit+'，先看'+priority.label:total.delta>0?metric+'超目标 '+f(total.delta)+' '+unit:metric+'总体达到目标';
 const title=options.title||claim;const cross=loci.length===1?loci[0].group+' · '+loci[0].month+'，'+delta(loci[0].v)+' '+unit:loci.length>1?loci.length+' 个店型月份并列为最大缺口（'+delta(loci[0].v)+' '+unit+'）':'所列店型和月份均无缺口';
 const totalRate=total.target?f(100*total.actual/total.target)+'%':'不适用';
 const nums=[['实际',f(total.actual)],['同期目标',f(total.target)],['净差额',delta(total.delta)],['达成率',totalRate]];
 const panels='<section class="panel"><h2>热力矩阵</h2><p>明暗表示缺口量级，颜色与符号区分方向。</p>'+matrix(m,false)+'</section>'+(options.compare?'<section class="panel"><h2>气泡矩阵</h2><p>圆面积表示同一量级，实心为不足，空心为超额。</p>'+matrix(m,true)+'</section>':'');
 const css=fs.readFileSync(p.join(__dirname,'../assets/editorial-matrix.css'),'utf8');
 return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+h(title)+'</title><style>'+css+'</style><main><header><div class="meta"><span>'+h(scope)+'</span><span>经营复盘&nbsp; / &nbsp;目标达成</span></div><h1>'+h(title)+'</h1><div class="context"><p>最大单格缺口&nbsp; <strong>'+h(cross)+'</strong></p><small>差额＝实绩－目标</small></div></header><dl class="stats">'+nums.map(([k,v],i)=>'<div'+(i===2?' class="main-number"':'')+'><dt>'+k+(i<3?' · '+h(unit):'')+'</dt><dd>'+v+'</dd></div>').join('')+'</dl><div class="panels '+(options.compare?'compare':'')+'">'+panels+'</div><footer><span>颜色与面积范围：'+delta(-limit)+' 至 '+delta(limit)+' '+h(unit)+'，全矩阵共用范围。</span><span>来源：'+h(source)+'</span></footer></main>';
}
module.exports={model,color,render};
if(require.main===module){
 const [input,dest,mode]=process.argv.slice(2);
 if(!input||!dest)throw Error('usage: node render_editorial_matrix.cjs input.json out.html [--compare]');
 const obj=JSON.parse(fs.readFileSync(input,'utf8'));
 fs.writeFileSync(dest,render(obj.managementLedger||obj,{compare:mode==='--compare'}));
}
