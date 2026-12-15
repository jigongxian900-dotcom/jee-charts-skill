'use strict';
const f=require('fs'),p=require('path'),a=require('assert/strict'),{execFileSync}=require('child_process');
const {draw}=require('./pair-viz.cjs'),{recommend}=require('./operating-chart-match.cjs'),{doc}=require('./c25-page.cjs');
const base={metric:'门店订货额',unit:'万元',periods:['上期','本期'],source:'合成经营数据；非实际市场',additive:true,partition:'exclusive-and-complete',reported:{before:1530,after:1531},rows:[['甲区',900,910],['乙区',240,300],['丙区',280,206],['丁区',100,97],['戊区',10,18]].map(([label,before,after])=>({label,before,after}))};
const p1='哪个区域的规模、绝对增量、相对增速分别排第一？',p2='全区总量为什么几乎没变，哪些增长被下滑抵消？';
const ask=(q,kind,payload=base)=>{const x={...payload,question:q},y=draw(x);a.equal(y.route.id,'c25-'+kind);a.equal(recommend(x).id,y.route.id);return y;};
const leaders=ask(p1,'leaders'),bridge=ask(p2,'bridge');
a.match(leaders.html,/data-group="甲区"[\s\S]*?910[\s\S]*?规模最大/);a.match(leaders.html,/data-group="乙区"[\s\S]*?\+60[\s\S]*?增量最大/);a.match(leaders.html,/data-group="戊区"[\s\S]*?\+80%[\s\S]*?增速最高/);
a.equal(bridge.model.ga,78);a.equal(bridge.model.lo,-77);a.equal(bridge.model.net,1);a.match(bridge.html,/data-step="丙区" data-amount="-74" data-from="70" data-to="-4"/);
const mismatch={...base,reported:{before:1530,after:1532}};
const mismatchNet=ask(p2,'unreconciled',mismatch),mismatchLeaders=ask(p1,'leaders',mismatch);
a.match(mismatchNet.html,/独立净变动 \+2，分组净变动 \+1/);a.doesNotMatch(mismatchNet.html,/class="wf|其他/);a.match(mismatchLeaders.html,/data-group="甲区"[\s\S]*?910/);
const flipped={...base,rows:base.rows.map(r=>r.label==='丁区'?{...r,after:95}:r),reported:{before:1530,after:1529}};
const flippedNet=ask(p2,'bridge',flipped);a.equal(flippedNet.model.net,-1);a.equal(flippedNet.model.lo,-79);
const offset=ask(p2,'unreconciled',{...base,reported:{before:1531,after:1532}});a.deepEqual(offset.model.residual,{before:1,after:1,net:0});
a.doesNotMatch(ask(p2,'unreconciled',{...base,unit:'%',additive:true}).html,/class="wf/);
a.doesNotMatch(ask(p2,'unreconciled',{...base,rows:base.rows.map(r=>r.label==='丁区'?{...r,after:null}:r)}).html,/class="wf/);
for(const p of ['谁的体量领先，谁涨得最多？','哪个市场订货金额最大，哪个贡献最高？','原量与增幅的排名是不是一致？'])ask(p,'leaders');
for(const p of ['总量几乎持平，怎么拆开看正负变化？','解释全盘净变化的构成','公司整体增减怎么对账？'])ask(p,'bridge');
a.throws(()=>draw({...base,question:'做张好看的图'}),/暂未识别/);
a.throws(()=>draw({...base,question:p2,rows:base.rows.map(r=>({...r,unit:'家'}))}),/单位冲突/);
const other={...base,metric:'合成门店回访量',reported:{before:1.4,after:1.4},rows:[{label:'北',before:1.1,after:1.2},{label:'南',before:.3,after:.2}]};
const exact=ask('请解释总体净额和分组变化为什么相抵','bridge',other);a.equal(exact.model.net,0);a.equal(exact.model.ga,.1);
const dir=process.argv[2];if(dir){
 const cli=p.join(__dirname,'question-figure.cjs');
 const scenes=[['规模与增长领先者',p1,base],['净额为何接近零',p2,base],['分组与总量不一致',p2,mismatch],['净额反向，领先者不变',p2,flipped]];
 const bodies=scenes.map(([name,q,payload],i)=>{
  const file=p.join(dir,'case-'+(i+1)+'.json');f.writeFileSync(file,JSON.stringify({...payload,question:q},null,2));
  const text=execFileSync(process.execPath,[cli,file,'auto','--html'],{encoding:'utf8'});
  a.match(text,/<figure class="c25"/);f.writeFileSync(p.join(dir,'首稿 '+(i+1)+'.html'),text);
  return '<section class="scene" data-scene="'+i+'" '+(i?'hidden':'')+'>'+text.slice(text.indexOf('<figure'),text.lastIndexOf('</figure>')+9)+'</section>';
 });
 const html=doc('<header class="top"><small>JEE CHARTS / C25 · 候选首稿</small><h1>同一本账，三种读法。</h1><p>题目不指定图型。回答规模、解释净变化、处理对不上账的分组，各走不同的原生出图路径。</p></header><nav>'+scenes.map(([s],i)=>'<button data-go="'+i+'" aria-pressed="'+(i===0)+'">'+s+'</button>').join('')+'</nav>'+bodies.join('')+'<div class="notes"><span>候选样稿均通过相同命令直接生成；无手工更换图型。</span><details><summary>读图题与核对答案</summary><p>甲区规模最大（910 万元），乙区绝对增量最大（+60 万元），戊区相对增速最高（+80%）。原题独立总体净增 +1，由 +78 与 −77 抵消；错账样例独立总体净增 +2，已知分组净增 +1，尚有 +1 未对上。</p></details></div><script>const btn=[...document.querySelectorAll("[data-go]")];btn.forEach(b=>b.onclick=()=>{btn.forEach(x=>x.setAttribute("aria-pressed",String(x===b)));document.querySelectorAll("[data-scene]").forEach(e=>e.hidden=e.dataset.scene!==b.dataset.go);});</script>');
 f.writeFileSync(p.join(dir,'Jee Charts C25｜原生首稿.html'),html);
}
console.log('PASS 2 native entry functions; 6 wording variants; flip, mismatch, unit, ambiguity, decimals, missing and nonadditivity');
