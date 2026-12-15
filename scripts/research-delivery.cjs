'use strict';
const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict'),{createHash}=require('node:crypto');
const stable=x=>x===null||typeof x!=='object'?JSON.stringify(x):Array.isArray(x)?'['+x.map(stable).join(',')+']':'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+stable(x[k])).join(',')+'}';
const hash=x=>createHash('sha256').update(x).digest('hex'), HX=x=>hash(stable(x));
const read=x=>JSON.parse(fs.readFileSync(x,'utf8'));
const engines={
 'plan-window':{entry:'render_long_operating_report.cjs',render:require('./render_long_operating_report.cjs').render,review:require('./render_long_operating_report.cjs').ledger,files:['scripts/long-report-evidence.cjs','scripts/report-reading.cjs','assets/long-report.css','assets/report-reading.css','scripts/report-editorial.cjs','assets/research-editorial.css','scripts/monthly-proof.cjs','assets/monthly-proof.css','assets/editorial-edition.css','assets/figure-proof.css','scripts/figure-proof.cjs','scripts/chart-cues.cjs','assets/chart-cues.css','scripts/relational-figures.cjs','assets/relational-figures.css']},
 'store-cohort':{entry:'render_cohort_research.cjs',render:require('./render_cohort_research.cjs').render,review:s=>Object.fromEntries([...require('./cohort-evidence-contract.cjs').make(s).facts]),files:['scripts/cohort-evidence-contract.cjs','assets/cohort-research.css']}
};
function prepare(mode,s,m){
 const e=engines[mode];a.ok(e,'请选择明确的报告口径，不自动把同店与达成混成一条');
 a.ok(typeof s.source==='string'&&s.source.trim(),'报告必须提供数据来源');
 return {mode,sourceSha:HX(s),manuscriptSha:HX(m),evidence:e.review(s)};
}
function seal(mode,s,m,reviewer){
 a.ok(typeof reviewer==='string'&&reviewer.trim(),'需标记操作者是谁；不是盲评');
 const r=prepare(mode,s,m);return {mode,sourceSha:r.sourceSha,manuscriptSha:r.manuscriptSha,reviewer};
}
function build(mode,s,m,approved,stage='draft'){
 const e=engines[mode],r=prepare(mode,s,m);
 a.ok(stage==='draft'||stage==='revision'||stage==='fixture','须记录是首稿、修订还是测试');
 a.ok(approved&&approved.mode===mode&&approved.reviewer&&approved.sourceSha===r.sourceSha&&approved.manuscriptSha===r.manuscriptSha,'数据或稿件已变化；复核证据后重新冻结，不能沿用旧稿');
 const inputs=['scripts/'+e.entry,'scripts/pair-viz.cjs','scripts/operating-chart-match.cjs','scripts/editorial-charts.cjs',...e.files,'scripts/research-delivery.cjs'];
 const receipt={mode,stage,sourceSha:r.sourceSha,manuscriptSha:r.manuscriptSha,engine:e.entry,engineFiles:Object.fromEntries(inputs.map(n=>[n,hash(fs.readFileSync(path.join(__dirname,'..',n)))]))};
 const html=e.render(s,m).replace(/<html\b/,'<html data-evidence-sha="'+receipt.sourceSha+'"');
 a.ok(html.includes('data-evidence-sha='),'缺少成品绑定');const charts=mode==='plan-window'?require('./figure-proof.cjs').verifyCharts(html):undefined;
 return {html,receipt:{...receipt,...(charts?{charts,chartCues:Object.fromEntries(Object.entries(require('./chart-cues.cjs').compute(s,r.evidence)).filter(([k])=>!['monthly','regions','pattern'].includes(k)))}:{}),artifactSha:hash(html)}};
}
if(require.main===module){
 const [cmd,mode,sf,mf,arg,out,stage]=process.argv.slice(2);
 const s=read(sf),m=read(mf);
 if(cmd==='review')fs.writeFileSync(arg,JSON.stringify(prepare(mode,s,m),null,2));
 else if(cmd==='seal')fs.writeFileSync(out,JSON.stringify(seal(mode,s,m,arg),null,2));
 else if(cmd==='build'){const r=build(mode,s,m,read(arg),stage);fs.writeFileSync(out,r.html);fs.writeFileSync(out+'.receipt.json',JSON.stringify(r.receipt,null,2));}
 else throw Error('review / seal / build');
}
module.exports={prepare,seal,build,hash};
