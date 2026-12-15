'use strict';
const {ok,n,pct,sign,sum,col,names,valid,rows,label,tone,stretch,pin,track,row,grid,bars,compare,strip,svg,stage:S}=require('./forms.cjs');
function post({rows:r}){
 rows(r,2,5,4);
 for(const [,x,a,y,b] of r){valid(a,1);valid(b,1);valid(x,0,a);valid(y,0,b)}
 const A=sum(col(r,2)),B=sum(col(r,4)),k=sum(col(r,1))/A,z=sum(col(r,3))/B,q=sum(r.map(([,x,a,y,b])=>a*y/b))/A;
 const diff=(z-k)*100,all=r.every(([,x,a,y,b])=>a*y>b*x);
 const bands=grid(r.concat([['合计',sum(col(r,1)),A,sum(col(r,3)),B]]),([name,x,a,y,b],i)=>{
 const s=x/a,t=y/b,color=t<s?'b':'a';
 return row(label(name,i===r.length?'hot':''),track(stretch(Math.min(s,t),Math.abs(s-t),color)+pin(s,'ink')+pin(t,color)),
 label(pct(s)+' → '+pct(t),t<s?'warn':'hot')+'<div class="sub">'+n(x)+'/'+n(a)+' · '+n(y)+'/'+n(b)+'</div>')});
 const load=[2,4].map((c,i)=>{let y=0,total=i?B:A;
 const part=r.map((d,j)=>{const w=d[c]/total,t=stretch(y,w,['a','c','b','dim','ink'][j]);y+=w;return t}).join('');
 return '<div>'+['上期','本期'][i]+' · '+n(total)+' 件</div>'+track(part)});
 const change=r.map(([,x,a,y,b])=>100*(b/B-a/A));
 return {name:'海岛邮路',pages:[
 S('全线准点率',all&&diff<0?'各线更准点，合计却下降':'邮路准点率，两次加权',sign(diff),'个百分点',`上期 ${pct(k,2)}，本期 ${pct(z,2)}。总体按件数算，不能把各线准点率简单平均。`,'线路与总体，结论一致吗？','短竖线标上期和本期 · 同尺 0–100% · 准点件 / 总件',bands,'原始分数参与计算，百分比只在显示时取整。'),
 S('件量重心','包裹转向了哪些线路？',names(r,change),'件量占比增幅最高',`比较各线占全部包裹的比重，而非只看件数的增长。两期件量相差 ${sign(B-A)} 件。`,'每期各为 100%','色段按下列顺序排列 · 右侧标出占比变化（百分点）','<div class="chart">'+load.join('')+'</div>'+strip(r.map(([name,x,a,y,b],i)=>[name+' · '+sign(change[i]),pct(a/A)+' → '+pct(b/B)])),'横带用件量加权；不同线路互斥，分段加总覆盖全部件量。',true),
 S('固定件量','如果还是上期那批件量',pct(q,2),'标准化准点率',`把本期各线准点率乘以上期件量。先换各线表现，合计变化 ${sign((q-k)*100)} 个百分点；再换件量结构，另变 ${sign((z-q)*100)} 个百分点。`,'把线路表现和结构拆开','同尺 0–100% · 中间一行是假设值',bars([['上期实绩'],['固定结构'],['本期实绩']],[k,q,z],{max:1,color:(_,i)=>['c','a','b'][i],val:x=>pct(x,2)}),'分解次序固定为先表现后结构，交换次序时各项贡献可能改变。')
 ],action:'复核各线承诺时效和派件区域是否一致。若规则改过，先在共同服务范围内重算，再谈运输效率。'};
}
function grove({rows:r}){
 rows(r,2,6,4);
 for(const [,a,p,b,q] of r){valid(a,0,1e5,false);valid(b,0,1e5,false);valid(p,0,1e3,false);valid(q,0,1e3,false)}
 const first=r.map(([,a,p])=>a*p),last=r.map(([,a,p,b,q])=>b*q);
 const vol=r.map(([,a,p,b,q])=>(b-a)*(p+q)/2),price=r.map(([,a,p,b,q])=>(q-p)*(a+b)/2),delta=first.map((x,i)=>last[i]-x);
 const V=sum(vol),P=sum(price),Y=sum(delta),M=Math.max(1,...vol.concat(price).map(Math.abs));
 ok(Math.abs(V+P-Y)<1e-5,'量价未对平');
 const twin=grid(r,([name],i)=>row(name,track([vol[i],price[i]].map((x,k)=>stretch(.5+Math.min(0,x)/2/M,Math.abs(x)/2/M,k?'b':'a',`top:${k*57}%;height:43%`)).join(''),true),label(sign(vol[i]),'hot')+' / '+label(sign(price[i]),'warn')));
 return {name:'山谷果园',pages:[
 S('出货季报',V*P<0?'一笔增加，一笔抵消':V>0&&P>0?'果园增收，量价各占多少？':'果园的量与价',sign(Y),'元 · 收入净变动',`本季收入 ${n(sum(last))} 元，上季 ${n(sum(first))} 元。分解后，出货量项 ${sign(V)} 元，单价项 ${sign(P)} 元。`,'出货量和单价，各自贡献了多少？','上条为数量项，下条为价格项 · 共用零线 · 元',twin,'两项相加等于该品种收入增减。先按品种拆分，再合计。',true),
 S('出货明细','收入变化最大的品种',names(r,delta.map(Math.abs)),'按变动绝对额',`同一品种对照两个出货季。这里用实际成交均价，不用本季末的挂牌价倒算。`,'公斤数 × 每公斤成交价','长度为单品收入 · 上期 → 本期，单位元',compare(r,first,last,i=>n(r[i][1])+'×'+n(r[i][2])+' → '+n(r[i][3])+'×'+n(r[i][4])),'数量变化按两季平均单价计；价格变化按两季平均数量计。量价交互项由双方各分一半。',true),
 S('增减对账','净额背后的相互抵消',n(sum(delta.map(Math.abs))),'元 · 各品种变动绝对额之和',`收入增加的品种合计 ${n(sum(delta.filter(x=>x>0)))} 元，减少的合计 ${n(Math.abs(sum(delta.filter(x=>x<0))))} 元。`,'各品种对果园的净贡献','中心为零 · 左减右增 · 元',bars(r,delta,{signed:true}),'收入不是利润；未计入采摘、包装或冷链成本。')
 ],action:'按等级和渠道复核成交价。若规格或等级发生变化，先分规格计算，再判断是否有调整报价的空间。'};
}
function tide({rows:r,threshold:t,run:k}){
 rows(r,2,6);const size=r[0].length-1;valid(size,4,12);valid(k,1,size);valid(t,0,998);
 const z=r.map(a=>a.slice(1));
 for(const a of z){ok(a.length===size);a.forEach(x=>{if(x!==null)valid(x,0,999)})}
 const longest=(a,missing)=>{let s=0,b=0;for(const x of a){s=(x===null?missing:x>t)?s+1:0;b=Math.max(b,s)}return b};
 const lo=z.map(a=>longest(a,false)),hi=z.map(a=>longest(a,true)),status=lo.map((x,i)=>x>=k?'触发':hi[i]>=k?'待核':'未触发');
 const marked=status.filter(x=>x==='触发').length,pend=status.filter(x=>x==='待核').length;
 const table=[['时刻',...Array.from({length:size},(_,i)=>String(i).padStart(2,'0'))],...r].map(([name,...v],j)=>`<div class="matrix-row"><b>${name}</b><div class="stitch" style="--n:${size}">${v.map(x=>!j?`<span>${x}</span>`:x===null?'<span class="gap">?</span>':`<b style="background:color-mix(in srgb,var(--${x>t?'b':'a'}) ${x>t?92:8+34*x/Math.max(1,t)}%,var(--paper));color:var(--${x>t?'paper':'ink'})">${x}</b>`).join('')}</div></div>`).join('');
 return {name:'赤潮标尺',pages:[
 S('岸线采样','哪几段读数连成了片？',String(marked),'站已触发',`连续 ${k} 小时严格大于 ${t}，才进入复采名单。另有 ${pend} 站受缺测影响，暂不下结论。`,'每格一小时 · 藻密度','橙色表示超过阈值，问号为缺测 · 万细胞 / 升','<div class="heat">'+table+'</div>','从 00 时起逐时读取，只判断窗口内的连续时长。'),
 S('连续窗口','缺失值会不会改变判断？',String(pend),'站待核','把每个缺测都视为越线，可得到最长连续时段的上界。只有结论可能变化的站点要优先补测。','已证实的最长时段与可能上界',`刻线 ${k} 小时 · 实色为已证实，浅色为可能多出的小时数`,grid(r,([name],i)=>row(name,track(stretch(0,hi[i]/size,'c')+stretch(0,lo[i]/size,lo[i]>=k?'b':'a')+pin(k/size)),label((hi[i]===lo[i]?lo[i]:lo[i]+'–'+hi[i])+' 小时 · '+status[i]))),'待核与已触发分开处理，不让缺失值充当零值。',true),
 S('峰值复核','峰值高，不等于持续久',String(z.flat().filter(x=>x===null).length),'个缺测时点','峰值来自实际观测。没有任何记录的站点无法判断峰值；单点越线不会代替连续时长判定。','峰值与监测线','每站有效读数中的最大值 · 万细胞 / 升',bars(r,z.map(a=>Math.max(0,...a.filter(x=>x!==null))),{goal:t,val:(x,i)=>z[i].every(y=>y===null)?'无记录':n(x),color:x=>x>t?'b':'a'}),'复采阈值为本例运营规则，不替代环境监测规范。')
 ],action:'先复采已触发站，再从仪器日志补齐待核时点。阈值只用于安排复采，不直接判断污染成因。'};
}
function midnight({rows:r}){
 rows(r,3,6);const m=r.length;
 for(const [i,a] of r.entries()){ok(a.length===m+1);valid(a[1],1);for(let j=2;j<=m;j++){if(j>m-i)ok(a[j]===null,'未满周填 null');else valid(a[j],0,a[j-1])}}
 const stat=Array.from({length:m-1},(_,i)=>{const a=r.slice(0,m-i-1),s=sum(col(a,i+1)),t=sum(col(a,i+2));ok(s>0,'上一周存量为零，不可比较');return ['第'+(i+1)+'周',s,t,1-t/s]});
 const worst=Math.max(...col(stat,3)),n0=sum(col(r,1));
 const heat=[['入组',...r.map((_,i)=>i?'+'+i+' 周':'首访')],...r].map(([name,...v],j)=>`<div class="matrix-row"><b>${name}</b><div class="stitch" style="--n:${m}">${v.map((x,i)=>!j?`<span>${x}</span>`:x===null?'<span class="gap">·</span>':`<b style="background:color-mix(in srgb,var(--a) ${i?9+88*x/v[0]:0}%,var(--paper));color:var(--${i&&x/v[0]>.45?'paper':'ink'})">${n(x)}</b>`).join('')}</div></div>`).join('');
 return {name:'夜读来信',pages:[
 S('夜场留存','哪周流失率最高？',names(stat,col(stat,3)),'流失率最高',`共有 ${n(n0)} 名新读者。只观察首访后每周都回来的人，一旦中断，就不再计入连续到馆。`,'从首访开始，下一周还剩多少人？','格内为人数，颜色按同批首访人数折算留存率 · 点号为未到期',heat,'横看同一批读者，竖看同一周龄。最右端只有首批读者经历过。'),
 S('风险人数','每一步都换回可比分母',pct(worst),'最高单周流失率','每一步只比较已走完整个观察周的批次。上一周还在的人，才是这一周可能流失的人。','单周流失比例与人数','每周流失数 / 上周仍连续到馆人数 · 0–100%',bars(stat,col(stat,3),{max:1,val:pct1,color:x=>x===worst?'b':'a',extra:(x,i)=>n(stat[i][1]-stat[i][2])+' / '+n(stat[i][1])}),'后期纳入的批次变少，不宜直接把差异归因于活动本身。',true),
 S('同龄比较','只比首访后第一周',pct(1-stat[0][3]),'合并首周留存率','用所有成熟批次的回访人数除以对应的首访人数，避免小批次和大批次权重相同。','同批首周回访 / 首访','只显示已满一周的批次',bars(r.slice(0,-1),r.slice(0,-1).map(a=>a[2]/a[1]),{max:1,val:pct1,extra:(x,i)=>n(r[i][2])+' / '+n(r[i][1])}),'最新一批尚未到期，不按零回访处理。')
 ],action:'按流失率最高的周龄安排读者回访。下一批到期后再以同周龄、同窗口复查，避免误把新客规模变化当成留存变化。'};
}
const pct1=x=>pct(x);
function loom({rows:r,limit:t}){
 rows(r,2,6);valid(t,.001,100,false);
 const a=r.map(x=>x.slice(1).sort((x,y)=>x-y));
 for(const v of a){valid(v.length,5,24);v.forEach(x=>valid(x,0,100,false))}
 const M=Math.max(t,...a.flat())*1.05;
 const miss=a.map(v=>v.filter(x=>x>t).length),rate=miss.map((x,i)=>x/a[i].length);
 const q=(v,p)=>{const f=(v.length-1)*p,i=Math.floor(f);return v[i]+(v[i+1]-v[i])*(f-i)};
 const tail=a.map(v=>q(v,.9)),typical=a.map(v=>q(v,.5));
 const cloud=grid(r,([name],i)=>{
 const used=[];
 const dots=a[i].map(x=>{let j=0;while(j<used.length&&x-used[j]<M*.048)j++;used[j]=x;return [x,j]});
 const chart=dots.map(([x,j])=>`<i class="dot" title="${n(x)}" style="left:${x/M*100}%;top:${100*(j+.5)/used.length}%;background:var(--${x>t?'b':'a'})"></i>`).join('');
 return row(name,`<div class="range" style="height:${Math.max(1.85,used.length*.67)}em"><i class="block" style="width:1px;background:var(--b);left:${100*t/M}%"></i>${chart}</div>`,label(miss[i]+' / '+a[i].length,miss[i]?'warn':''));
 });
 return {name:'布样暗房',pages:[
 S('染坊复测','哪块布的偏色藏在尾部？',names(r,tail),'第 90 百分位最高',`每点一张布样。色差大于 ${n(t)} 算超限，本轮 ${n(a.flat().length)} 张里有 ${sum(miss)} 张超过这条线。`,'色差 ΔE₀₀ · 越往右偏色越大',`共尺 0 至 ${n(M)} · 竖线是 ${n(t)} · 右列为超限 / 抽检`,cloud,'同一批挤在一起的点沿竖向错开，横坐标仍为原始测量值。',true),
 S('批次分布','看常见水平，也看高位偏差',n(Math.max(...tail)),'最高 P90 色差','只看中位数会忽略少量偏色明显的样本。这里按从小到大排列，在相邻顺位间做线性插值。','每批色差从最小到最大','细线覆盖全部样本 · 粗段标出中间一半 · 右列为中位数 / P90',grid(r,([name],i)=>{
 const v=a[i];return row(name,track(stretch(v[0]/M,(v.at(-1)-v[0])/M,'ink','top:47%;height:6%')+stretch(q(v,.25)/M,(q(v,.75)-q(v,.25))/M,'c')+pin(typical[i]/M)+pin(tail[i]/M,'b')),label(n(typical[i])+' / '+n(tail[i])))
 }),'深刻线为中位数，强调色刻线为 P90。P90 表示偏差水平，不代表方差。',true),
 S('复测次序','按实测超限比例排队',pct(Math.max(...rate)),'最高超限比例',sum(miss)?`先复测 ${names(r,rate)}。高位读数的大小和超限样本的比例是两个不同的判断。`:'样本未见超限，维持原有抽检安排。','超限张数 / 各自抽检张数','等于上限仍合格 · 分母不跨批次借用',bars(r,rate,{max:1,color:x=>x===Math.max(...rate)?'b':'a',val:pct1,extra:(x,i)=>miss[i]+' / '+a[i].length}),'抽样比例不能直接外推整批次。悬停首图的点可以查看样本原值。')
 ],action:'在相同光源和仪器条件下复测越线样本。若结论改变，先核对测量方法，再判断是否需要调整染色工序。'};
}
function airtime({rows:r}){
 rows(r,3,5,r.length);
 const m=r.map(v=>v.slice(1));m.flat().forEach(x=>valid(x));
 const start=m.map(sum),end=r.map((_,i)=>sum(col(m,i))),total=sum(start);
 ok(start.every(Boolean)&&end.every(Boolean),'每个时段需有听众');
 const diff=end.map((x,i)=>x-start[i]),inflow=end.map((x,i)=>x-m[i][i]),out=start.map((x,i)=>x-m[i][i]),stay=m.map((v,i)=>v[i]/start[i]);
 const gap=18,scale=(298-gap*(r.length-1))/total;
 function place(v){let s=7;return v.map(val=>{let o=s;s+=val*scale+gap;return o})}
 const l=place(start),k=place(end),u=[...l],v=[...k],ribbons=[],blocks=[];
 const c=['a','c','b','ink','dim'];
 for(let i=0;i<m.length;i++){
  for(let j=0;j<m.length;j++){
   const h=m[i][j]*scale,A=u[i],B=v[j];u[i]+=h;v[j]+=h;
   if(h)ribbons.push(`<path fill="var(--${c[i]})" opacity="${i===j?.69:.35}" d="M102 ${A} C260 ${A} 260 ${B} 418 ${B} v${h} C260 ${B+h} 260 ${A+h} 102 ${A+h}Z"><title>${r[i][0]}→${r[j][0]} ${m[i][j]} 人</title></path>`)
  }
  for(const right of [false,true]){
   const y=right?k[i]:l[i],val=right?end[i]:start[i],h=val*scale;
   blocks.push(`<rect x="${right?418:94}" y="${y}" width="8" height="${h}" fill="var(--${c[i]})"/>`+
    `<text font-size="19" font-weight="600" fill="var(--ink)" text-anchor="${right?'start':'end'}" x="${right?436:84}" y="${y+h/2+6}">${r[i][0]} ${n(val)}</text>`)
  }
 }
 const matrix=[['原选',...col(r,0)],...r].map(([name,...a],i)=>`<div class="matrix-row"><b>${name}</b><div class="stitch" style="--n:${m.length}">${a.map((x,j)=>!i?`<b>${x}</b>`:`<b style="background:color-mix(in srgb,var(--${i-1===j?'a':'b'}) ${i-1===j?89:7+30*x/Math.max(...inflow,1)}%,var(--paper));color:var(--${i-1===j?'paper':'ink'})">${n(x)}</b>`).join('')}</div></div>`).join('');
 return {name:'海风频率',pages:[
 S('时段迁移','听众换了收听时间',pct(sum(inflow)/total),'改变了首选时段',`跟踪同一批 ${n(total)} 名听众。${Math.max(...diff)>0?names(r,diff)+'净增最多，多了 '+n(Math.max(...diff))+' 人。':'各时段净增均为零。'}`,'上月首选 → 本月首选','带宽代表人数 · 沿原时段着色 · 两端按人数计',svg('两期首选时段的迁移带，原值见下一章',520,314,ribbons.concat(blocks).join('')),'只比较固定样本首选时段，不能据此推断电台整体增长。'),
 S('来去方向','看清从哪里来，到哪里去',names(r,inflow),'转入人数最多','对角线上的人保留原来选择，横看就知道原有听众去了哪里，竖看可找出新转入的人来自哪个时段。','每人只计一次 · 单位人','行是上月，列是本月 · 深色为未改变',matrix,'横向合计对应第一章左侧人数，纵向合计对应右侧人数。',true),
 S('此消彼长','转入还要扣掉转出',pct(Math.max(...stay)),'最高原时段留存',`${names(r,stay)}的留存率最高。留存用上月人数作分母，净增看转入减转出。`,'净变动 · 人','左减右增 · 次行依次为转入、转出、留存率',bars(r,diff,{signed:true,extra:(x,i)=>n(inflow[i])+' / '+n(out[i])+' / '+pct(stay[i])}),'时段偏好会变化；只凭两期记录不能区分节目影响和日程变化。')
 ],action:'在转入最多的时段跟踪四周，比较同批听众是否持续收听，再决定是否调整节目档期。'};
}
module.exports={post,grove,tide,midnight,loom,airtime};
