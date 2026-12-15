'use strict';
const {model}=require('./render_monthly_editions.cjs');
const fs=require('node:fs');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const f=x=>new Intl.NumberFormat('zh-CN',{maximumFractionDigits:8}).format(x);
const signed=x=>(x<0?'−':x>0?'+':'')+f(Math.abs(x));
const m=(r,showYear=false)=>(showYear?r.month.slice(0,4)+' 年 ':'')+Number(r.month.slice(-2))+' 月';
function chart(input,d){
 const rows=d.rows,crossYear=rows[0].month.slice(0,4)!==rows.at(-1).month.slice(0,4),W=760,H=300,x=i=>80+i*(600/(rows.length-1));
 const lower=0, upper=Math.ceil(d.scale/5)*5, y=v=>210-(v-lower)/(upper-lower)*160;
 const paths=key=>{let on=false;return rows.map((r,i)=>{if(r[key]===null){on=false;return '';}const s=(on?'L':'M')+x(i)+','+y(r[key]);on=true;return s;}).join(' ');};
 const t=(x,y,s,a='middle',c='muted')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" class="'+c+'">'+esc(s)+'</text>';
 const highlight=d.recovery??d.latest;
 let body='';
 const lastKnown=rows.findIndex(r=>r.status==='future');
 if(lastKnown>0){const z=(x(lastKnown-1)+x(lastKnown))/2;body+='<rect x="'+z+'" y="30" width="'+(720-z)+'" height="181" fill="#e7efec"/>'+t(z+8,47,'仅列目标','start');}
 body+='<line x1="58" y1="210" x2="720" y2="210" stroke="#9aaea8"/>'+t(49,214,'0','end')+t(49,56,f(upper),'end')+t(58,20,input.unit,'start');
 body+='<path data-series="target" d="'+paths('target')+'" fill="none" stroke="#5c716b" stroke-width="2" stroke-dasharray="6 5"/><path data-series="actual" d="'+paths('actual')+'" fill="none" stroke="#215a4a" stroke-width="4"/>';
 rows.forEach((r,i)=>{const xx=x(i);body+='<g data-period="'+r.month+'"><circle cx="'+xx+'" cy="'+y(r.target)+'" r="4" fill="#f8faf7" stroke="#5c716b" stroke-width="2"/>';if(r.actual!==null)body+='<circle data-mark="actual" cx="'+xx+'" cy="'+y(r.actual)+'" r="'+(highlight===r?7:4.5)+'" fill="'+(highlight===r?'#963b1d':'#215a4a')+'" stroke="#fff" stroke-width="1.5"/>';body+=t(xx,238,m(r,crossYear),'middle','month')+t(xx,267,r.status==='missing'?'实绩未报':r.delta===null?'—':signed(r.delta),'middle',r===highlight?'accent':'muted')+'</g>';});
 return '<div class="figure-scroll" tabindex="0" aria-label="趋势图可横向滚动"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="逐月实绩与目标，完整数值见下表">'+body+'</svg></div>';
}
function section(input,index){
 const d=model(input), r=d.latest, gap=d.windowDelta, crossYear=d.rows[0].month.slice(0,4)!==d.rows.at(-1).month.slice(0,4), missing=d.rows.some(a=>a.status==='missing'), verb=r.delta<0?'低于':r.delta>0?'高于':'持平于';
 const headline=missing?m(r,crossYear)+ '实绩'+verb+'目标，但缺报期间不能判断是否恢复':m(r,crossYear)+'实绩'+verb+'目标，'+(gap<0?'累计仍差 '+f(-gap)+input.unit:gap>0?'累计超出 '+f(gap)+input.unit:'累计正好达标');
 return '<article><p class="source">'+esc(input.scope)+' · 模拟数据</p><h2>'+esc(headline)+'</h2><p class="intro">'+(missing?'灰虚线是目标，绿实线是实际。缺报处实际线断开；仅合计有实际的月份，与这些月份的目标比较。':'灰虚线是目标，绿实线是实际。图下有符号读数是当月差额；累计差额另列，不能用当月达标替代。')+'</p><figure>'+chart(input,d)+'</figure><div class="read"><div><b>最新已报月份</b><span>'+m(r,crossYear)+esc('实际 '+f(r.actual)+' / 目标 '+f(r.target)+' '+input.unit)+'</span></div><div><b>'+ (missing?'已报月份合计':'已发生月份累计')+'</b><span>'+esc(f(d.windowActual)+' / '+f(d.windowTarget)+' '+input.unit+' · 差额 '+signed(gap))+'</span></div></div><details open><summary>逐月对账 · '+esc(input.unit)+'</summary><table><thead><tr><th>月份</th><th>实际</th><th>目标</th><th>月差</th><th>累计差</th></tr></thead><tbody>'+d.rows.map(a=>'<tr><th>'+m(a,crossYear)+'</th><td>'+(a.status==='missing'?'未报':a.actual===null?'—':f(a.actual))+'</td><td>'+f(a.target)+'</td><td>'+(a.delta===null?'—':signed(a.delta))+'</td><td>'+(a.cumulative===null?'—':signed(a.cumulative))+'</td></tr>').join('')+'</tbody></table></details>'+(d.recovery?'<p class="note">'+m(d.recovery,crossYear)+'首次回到月目标。是否填平前期缺口，读累计差列。</p>':missing?'<p class="note">先补齐缺报月，再判断完整窗口是否恢复。</p>':'')+'</article>';
}
function page(inputs){
 return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>见数 · 两道新题</title><style>*{box-sizing:border-box}body{margin:0;background:#f1f3ee;color:#19312a;font:16px/1.55 "Microsoft YaHei",sans-serif}main{margin:auto;max-width:940px;padding:clamp(12px,4vw,38px)}h1{font-size:clamp(26px,4vw,38px);margin:0 0 8px}h2{font-size:clamp(22px,3vw,29px);line-height:1.3;margin:4px 0 8px}p{margin:0}.intro,.source,.note{color:#4a645a;font-size:14px}article{background:#fafbf7;margin:26px 0 32px;padding:clamp(12px,4vw,30px);border-top:3px solid #215a4a}figure{margin:17px 0 2px}.figure-scroll{overflow-x:auto}.figure-scroll:focus-visible{outline:2px solid #215a4a}svg{display:block;width:100%;min-width:530px}.muted{fill:#4b635b;font-size:15px}.month{fill:#19312a;font-size:16px;font-weight:700}.accent{fill:#963b1d;font-size:16px;font-weight:750}.read{border-block:1px solid #b6c7be;padding:12px 0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.read b,.read span{display:block}.read span{font-size:14px;color:#4a645a}details{margin-top:14px}summary{cursor:pointer;font-weight:750}table{width:100%;border-collapse:collapse;margin:7px 0 12px;font-size:14px;font-variant-numeric:tabular-nums}th,td{padding:5px 3px;border-bottom:1px solid #d3ddd6;text-align:right}th:first-child{text-align:left}.note{margin-top:8px}@media(max-width:460px){.read{grid-template-columns:1fr}}@media print{main{padding:0}article{break-inside:avoid}article+article{break-before:page}svg{min-width:0}*{print-color-adjust:exact}}</style><main><h1>当月偏差与累计偏差</h1><p>两道新题，同一趋势组件</p>'+inputs.map(section).join('')+'</main></html>';
}
module.exports={page,chart};
if(require.main===module){const [source,out]=process.argv.slice(2);fs.writeFileSync(out,page(JSON.parse(fs.readFileSync(source,'utf8').replace(/^\uFEFF/,''))),'utf8');}
