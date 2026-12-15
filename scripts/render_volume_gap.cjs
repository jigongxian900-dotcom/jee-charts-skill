'use strict';
const {model,color}=require('./render_editorial_matrix.cjs');
const {h}=require('./editorial-charts.cjs');
const fs=require('node:fs'),p=require('node:path');
const fmt=new Intl.NumberFormat('zh-CN',{maximumFractionDigits:2});
const n=x=>fmt.format(x), sg=x=>(x<0?'−':x>0?'+':'')+n(Math.abs(x));
const es=c=>h(String(c));
function diagnose(ledger){
 const m=model(ledger); const byVolume=[...m.rows].sort((a,b)=>b.actual-a.actual);
 const top=byVolume.filter(r=>r.actual===byVolume[0].actual);
 const lowest=m.rows.filter(r=>r.delta===m.rows[0].delta&&r.delta<0);
 const ceiling=Math.max(1,...m.rows.flatMap(r=>[r.actual,r.target]));
 const distinct=lowest.length>0&&!top.some(x=>lowest.some(y=>y.label===x.label));
 return {...m,byVolume,top,lowest,ceiling,distinct};
}
function render(ledger,opt={}){
 const m=diagnose(ledger),title=opt.metricName||'当前指标', {total,source,unit,sequence,limit}=m;
 const map=r=>r.map(x=>x.label).join('、');
 const big=map(m.top), gap=map(m.lowest);
 let headline=m.distinct?big+'体量最大，'+gap+'缺口最大':m.lowest.length?'优先核查'+gap+'的缺口':total.delta>0?title+'超过同期目标':title+'达到同期目标';
 const stats=[['实际',n(total.actual)],['同期目标',n(total.target)],['净差额',sg(total.delta)],['达成率',total.target?n(total.actual/total.target*100)+'%':'不适用']];
 const size=Math.max(1,m.top[0].actual);
 const cap=m.ceiling;
 const l1=m.loci.length===1?m.loci[0].group+' · '+m.loci[0].month+'，'+sg(m.min)+' '+unit:m.loci.length>1?m.loci.length+' 个店型月份并列最低（'+sg(m.min)+' '+unit+'）':'各店型各期间均未低于目标';
 const figures=m.byVolume.map(r=>{
 const dia=34*Math.sqrt(r.actual/size);
 const a=r.actual/cap*100,t=r.target/cap*100;
 const largest=m.top.some(x=>x.label===r.label), worst=m.lowest.some(x=>x.label===r.label);
 const side=r.delta<0?'under':r.delta>0?'over':'equal';
 const scale='<span class="vol'+(largest?' top':'')+'"><i aria-hidden="true" data-size="'+r.actual+'" style="--dia:'+dia+'px"></i><b>'+n(r.actual)+'</b></span>';
 const meter='<div class="meter '+side+'" role="img" aria-label="'+es('实际 '+n(r.actual)+'，目标 '+n(r.target)+'，差额 '+sg(r.delta))+'"><span class="rail"><i data-actual="'+r.actual+'" style="width:'+a+'%"></i><em data-target="'+r.target+'" style="left:'+t+'%"></em></span><span class="goal">'+n(r.target)+'</span><b class="delta'+(worst?' worst':'')+'">'+sg(r.delta)+'</b></div>';
 const time=r.cells.map((c,j)=>{const [bg,fg]=color(c.v,limit);return '<td class="period" data-v="'+c.v+'" title="'+es(r.label+' '+sequence[j].label+': 实际 '+n(c.actual)+' / 目标 '+n(c.target))+'"><span class="cell'+(c.v<0&&c.v===m.min?' hit':'')+'" style="--cell:'+bg+';--fg:'+fg+'">'+sg(c.v)+'</span></td>'}).join('');
 return '<tr><th scope="row">'+es(r.label)+'</th><td>'+scale+'</td><td>'+meter+'</td>'+time+'</tr>';
 }).join('');
 const heads=sequence.map(q=>'<th class="period" scope="col">'+es(q.label)+'</th>').join('');
 const foot=sequence.map(q=>'<td class="period">'+sg(q.delta)+'</td>').join('');
 const css=fs.readFileSync(p.join(__dirname,'../assets/volume-gap.css'),'utf8');
 return '<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+es(headline)+'</title><style>'+css+'</style><main><header><div class="kicker"><span>'+es(m.scope)+'</span><span>'+es(title)+' / 目标达成</span></div><h1>'+es(headline)+'</h1><p class="lead">最大单期缺口：<strong>'+es(l1)+'</strong></p></header><dl>'+stats.map(([k,v],i)=>'<div'+(i===2?' class="net"':'')+'><dt>'+k+(i<3?' · '+es(unit):'')+'</dt><dd>'+v+'</dd></div>').join('')+'</dl><figure><figcaption><h2>先看体量，再核缺口</h2><p>圆面积＝实绩；横条＝实绩，竖线＝目标。每月差额＝实绩−目标。</p></figcaption><div class="table-zone"><table><colgroup><col class="nm"><col class="vol-col"><col class="meter-col"><col span="'+sequence.length+'"></colgroup><thead><tr><th scope="col">店型</th><th scope="col">实际</th><th scope="col">目标 / 差额</th>'+heads+'</tr></thead><tbody>'+figures+'</tbody><tfoot><tr><th scope="row">合计</th><td>'+n(total.actual)+'</td><td>'+n(total.target)+' / '+sg(total.delta)+'</td>'+foot+'</tr></tfoot></table></div></figure><footer><span>单位：'+es(unit)+' · '+es(source)+'</span><span>同一金额尺：0–'+n(cap)+'；逐月色标：'+sg(-limit)+' 至 '+sg(limit)+'</span></footer></main>';
}
module.exports={diagnose,render};
if(require.main===module){const [input,output]=process.argv.slice(2);if(!input||!output)throw new Error('usage: node render_volume_gap.cjs input.json output.html');const obj=JSON.parse(fs.readFileSync(input,'utf8'));fs.writeFileSync(output,render(obj.managementLedger||obj,{metricName:obj.metricName}));}
