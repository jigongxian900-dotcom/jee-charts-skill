'use strict';
const {ok,n,pct,sign,sum,col,names,valid,rows,label,tone,stretch,pin,track,row,grid,bars,compare,strip,svg,stage:S}=require('./forms.cjs');
function lasttrain({rows:r,extra:e}){
 rows(r,3,6,2);valid(e,1);for(const [,d,c] of r){valid(d);valid(c,1)}
 const D=col(r,1),C=col(r,2),diff=D.map((x,i)=>x-C[i]),wait=diff.map(x=>Math.max(x,0)),W=sum(wait),gain=wait.map(x=>Math.min(x,e)),pick=gain.indexOf(Math.max(...gain)),add=gain[pick],M=Math.max(...D,...C);
 const block=10**Math.max(0,Math.ceil(Math.log10(M/26))),span=Math.ceil(M/block)*block;
 const graph=grid(r,([name,d,c])=>{
 const seats=stretch(0,Math.min(c,d)/span,'a')+stretch(Math.min(c,d)/span,Math.abs(d-c)/span,d>c?'b':'c');
 const gaps=Array.from({length:span/block-1},(_,i)=>stretch((i+1)*block/span,0,'paper','width:2px;transform:translateX(-50%);')).join('');
 return row(name,track(seats+gaps+pin(c/span)),label(d+' / '+c,d>c?'warn':''));
 });
 return {name:'末班加座',pages:[
 S('乘车需求',W?'还有空座，为何仍要候补？':'各班座位够用',n(W),'人候补',`${sum(C)} 个座位，${sum(D)} 人申请。逐班核对后，有 ${n(sum(C)-sum(D)+W)} 个座位空在了别的时间。`,'每班申请人数 / 原座位数',`每格 ${block} 席 · 竖线为容量 · 橙色候补，灰绿空座`,graph,'每人只申请一班，不把前一班空位算给后一班。'),
 S('时间错配','看到车次，才能调车厢',n(Math.max(...wait)),'人 · 单班候补峰值','开得早或开得晚的空位，不能自动接走另一班的人。先逐班减去容量，再把正缺口加起来。','各班申请数减去座位数','左为空座，右为候补 · 人',bars(r,diff,{signed:true,color:x=>x>0?'b':'c'}),'不假设乘客愿意跨班改签。',true),
 S('单次加挂',W?'把车厢挂在受益最多的班次':'暂不加挂',String(add),'人最多能补上座位',`只加挂一节 ${e} 座车厢。单班能多接的人数，不能超过候补人数，也不能超过加挂席位。`,'逐班试算 · 各方案互斥','刻线为新增席位 · 柱长为可接走的人数',bars(r,gain,{goal:e,color:x=>x===add?'a':'c'}),'每一行都是独立方案，不能把受益人数相加。'),
 S('调度建议',W?'优先安排 '+r[pick][0]:'按原班次运行',String(W-add),'人仍需候补',W?`若可加挂，选取能接走最多人的班次。同效方案按输入顺序取第一班。核准站台长度与车厢条件后再放票。`:'各班均未出现候补，不为未发生的需求增加运力。','本次加挂前后 · 候补人数','上方为原状，下方为本次方案',compare(r,wait,wait.map((x,i)=>x-(pick===i?add:0))),'若乘客接受跨班改签，先更新分班申请数再重排。')
 ]};
}
function press({rows:r}){
 rows(r,3,6);for(const x of r){valid(x.length-1,1,16);x.slice(1).forEach(v=>valid(v,1,1000))}
 const a=r.map(x=>x.slice(1)),freq=a.map(x=>x.length),hours=a.map(sum),peak=a.map(x=>Math.max(...x)),trim=hours.map((x,i)=>x-peak[i]),M=Math.max(...hours),winner=names(r,hours),other=names(r,trim);
 const blocks=grid(r,([name],i)=>{let left=0;return row(name,track(a[i].map(x=>{let t=stretch(left,x/M,x===peak[i]?'a':'c','outline:1px solid var(--paper);');left+=x/M;return t}).join('')),label(hours[i]+' 分'))});
 return {name:'印厂停机',pages:[
 S('停机原貌',names(r,freq)===winner?'次数和损失指向同一项':'最常见的，未必最费时',n(sum(hours)),'分钟停机',`${sum(freq)} 次停机互不重叠。累计损失最多的是${winner}，共 ${M} 分钟，占 ${pct(M/sum(hours))}。`,'一次停机，一段长度','每行按记录顺序拼接 · 红段为该行最长单次',blocks,'各段按实际时长绘制，最长单次并列时一起标出。'),
 S('发生频次','哪种故障更常发生？',names(r,freq),'发生次数最多',`一次平均停机 ${n(sum(hours)/sum(freq),1)} 分钟。频次相近的两类问题，处理时长可能完全不同。`,'每类故障的停机次数','长度按次数，右侧为次数与单次平均分钟',bars(r,freq,{val:(x,i)=>x+' 次 · '+n(hours[i]/x,1)+' 分'}),'所有停机均以整分钟记录。',true),
 S('敏感性检验','拿掉各自最长的一次',other,'剩余停机最多',`每类各去掉一条最长记录。${winner===other?'首位保持不变。':'按剩余时长比较，首位发生变化。'}这是假设，不是删掉真实损失。`,'累计停机分钟 · 原值 → 去掉一次后','两条共用零点 · 并列最长只扣一次',compare(r,hours,trim),'用于判断单次极值对排序的影响。'),
 S('检修顺序',other===winner?'优先复查累计损失':'分开查长停机和反复停机',n(Math.max(...peak)),'分钟 · 最长单次',`查${names(r,peak)}的最长一笔，再看其余停机是否集中在同一操作环节。下周按同样的时长口径复核。`,'该类停机有多依赖单次极值？','最长单次 / 本类总分钟数',bars(r,peak.map((x,i)=>x/hours[i]),{max:1,val:(x,i)=>pct(x)+' · '+peak[i]+'/'+hours[i]}),'若机器运行时长不同，后续应按实际开机小时数校正。')
 ]};
}
function kiln({rows:r,minimum:t}){
 rows(r,3,6,3);valid(t,1);
 for(const [,a,b,c] of r){valid(a,1);valid(b,1,a);valid(c,0,1e6,false)}
 const qty=col(r,2),cost=col(r,3),unit=cost.map((x,i)=>x/qty[i]),rate=r.map(([,a,b])=>b/a),able=qty.filter(x=>x>=t).length;
 const best=Math.min(...unit.filter((_,i)=>qty[i]>=t)),winner=able?names(r,unit.map((x,i)=>qty[i]>=t?x:Infinity),Math.min):'待补样';
 const color=(_,i)=>qty[i]>=t?'a':'b';
 const max=Math.max(t,...col(r,1)),scale=186/max,step=510/r.length;
 const kilns=svg('每批投入和合格品数量，细横线为合格件数要求',554,288,r.map(([name,a,b],i)=>{
 const x=22+step*(i+.5),w=step*.6;
 return '<g text-anchor="middle" font-size="19" fill="var(--ink)"><rect x="'+(x-w/2)+'" y="'+(228-a*scale)+'" width="'+w+'" height="'+a*scale+'" fill="var(--c)" opacity=".4"/><rect x="'+(x-w/2)+'" y="'+(228-b*scale)+'" width="'+w+'" height="'+b*scale+'" fill="var(--'+color(b,i)+')"/><text x="'+x+'" y="254" font-weight="700">'+name+'</text><text x="'+x+'" y="279">'+n(b)+'/'+n(a)+'</text></g>';
 }).join('')+'<path d="M20 '+(228-t*scale)+' H534" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="5 4"/>');
 return {name:'窑火试制',pages:[
 S('交付底线','先看交得够不够',String(able),'种工艺能按量交货',`每次只能开一窑，要求至少 ${n(t)} 件合格品。投坯多并不一定交付多。`,'单窑合格件数 / 投坯件数',`虚线为 ${n(t)} 件底线 · 浅色为未合格件，赭色为未达标工艺`,kilns,'每种工艺测一窑，产品规格相同。'),
 S('成品率','哪种工艺损耗更小？',pct(Math.max(...rate)),'最高合格率',`${names(r,rate)}的合格率最高。比例反映损耗，不能代替交货数量。`,'合格件 / 投坯件','按合格率比较 · 右侧标出未合格件数',bars(r,rate,{max:1,color,val:(x,i)=>pct(x)+' · '+(r[i][1]-qty[i])+' 件未合格'}),'颜色仍按本批能否交够数量区分。',true),
 S('成本比较','成本摊到能交的每一件',able?n(best):'待定','元 / 合格件 · 达标最低',`把整窑成本除以合格件数。只有达标工艺进入比价，未达标的低价不作推荐。`,'合格单件成本','元 / 件 · 次行是整窑成本和合格数',bars(r,unit,{color,extra:(x,i)=>n(cost[i])+' / '+n(qty[i])}),'未计返工的潜在回收价值。'),
 S('下一窑',able?'用下一窑验证推荐工艺':'本轮没有工艺达标',winner,able?'达标工艺中单件成本最低':'先核查损耗','按相同规格和装窑条件再试一窑，重新测算合格件数和整窑成本。单次试制不能保证以后每批都稳定达标。','相对交付底线还能差几件？','不足在左，富余在右 · 件',bars(r,qty.map(x=>x-t),{signed:true}),'若采购以整窑支付且余量无法使用，应改比达标总成本。')
 ]};
}
function observatory({rows:r}){
 rows(r,3,6,3);for(const [,a,b,c] of r){valid(a,0,11);valid(b,a+1,12);valid(c,1,999)}
 const opts=[];
 for(let mask=0;mask<2**r.length;mask++){
 const idx=r.map((_,i)=>i).filter(i=>mask>>i&1).sort((a,b)=>r[a][1]-r[b][1]);
 if(idx.some((i,j)=>j>0&&r[idx[j-1]][2]>r[i][1]))continue;
 opts.push({idx,score:sum(idx.map(i=>r[i][3]))});
 }
 opts.sort((a,b)=>b.score-a.score);
 const top=opts[0],one=col(r,3).indexOf(Math.max(...col(r,3))),forced=opts.find(o=>o.idx.includes(one)),used=sum(top.idx.map(i=>r[i][2]-r[i][1]));
 const stamp=x=>String((18+x)%24).padStart(2,'0');
 function dial(){
 const cx=141,cy=144,step=96/r.length;
 const point=(hour,radius)=>[cx+Math.sin(hour*Math.PI/6)*radius,cy-Math.cos(hour*Math.PI/6)*radius];
 const arc=(a,b,radius)=>{const xy=point(a,radius),end=point(b,radius);
  return b-a===12?'<circle cx="'+cx+'" cy="'+cy+'" r="'+radius+'"/>':'<path d="M'+xy.join(' ')+' A '+radius+' '+radius+' 0 '+(b-a>6?1:0)+' 1 '+end.join(' ')+'"/>'};
 const dialTicks=Array.from({length:12},(_,i)=>{
 const [x,y]=point(i,131),[a,b]=point(i,112),[m,z]=point(i,117);
 return '<path stroke="var(--dim)" d="M'+a+' '+b+'L'+m+' '+z+'"/>'+(i%2===0?'<text text-anchor="middle" fill="var(--dim)" x="'+x+'" y="'+(y+6)+'" font-size="17">'+stamp(i)+'</text>':'');
 }).join('');
 const marks=r.map(([name,a,b,c],i)=>{
 const rad=109-step*(i+.5),hot=top.idx.includes(i),y=27+i*238/(r.length-1);
 const color=hot?'a':'c';
 return '<g fill="none" stroke-width="'+(step-3)+'"><circle cx="'+cx+'" cy="'+cy+'" r="'+rad+'" stroke="var(--ink)" opacity=".07"/><g stroke="var(--'+color+')">'+arc(a,b,rad)+'</g></g>'+
 '<g font-size="19" fill="var(--ink)"><text x="306" y="'+y+'" font-weight="700" fill="var(--'+(hot?'a':'ink')+')">'+(hot?'✓ ':'· ')+name+'</text><text x="403" y="'+y+'">'+stamp(a)+'–'+stamp(b)+'</text><text text-anchor="end" x="560" y="'+y+'">'+n(c)+' 分</text></g>';
 }).join('');
 return svg('从外到内各环按右侧顺序表示固定观测时段',568,292,dialTicks+marks);
}
 const timeline=selection=>grid(r,([name,a,b,c],i)=>row(name,track(stretch(a/12,(b-a)/12,selection.includes(i)?'a':'c')+pin(.5,'b')),label(stamp(a)+'–'+stamp(b)+' 时 · '+c+' 分',selection.includes(i)?'hot':'')));
 const top4=opts.slice(0,4).filter(x=>x.idx.length);
 return {name:'群星排班',pages:[
 S('望远镜排期','一台望远镜，谁先看？',n(top.score),'分 · 最高总积分',`固定时窗不能移动。共有 ${opts.length-1} 种非空排法，最高分方案可安排 ${top.idx.length} 个项目。`,'从 18 时顺时针读到次日 06 时','由外到内对应右列，从上到下 · 勾选为推荐项目',dial(),'一圈十二小时，读角度而非弧长。上一项结束即可交接。'),
 S('单项选择','先选分数最高的一项呢？',n(top.score-forced.score),'分 · 强制选择的代价',`把 ${r[one][0]} 固定下来，其余窗口再找最优组合。此时最多可得 ${forced.score} 分。`,'保留单项最高分后的最优排法','亮青为选中 · 竖线为午夜',timeline(forced.idx),'单项最高并列时，按输入顺序固定第一项。',true),
 S('备选清单','第一与第二差了多少？',n(top.score-opts[1].score),'分 · 方案差距','列出总分靠前的排法。分数相同的方案保留各自组合，按原输入位序组成的编号排序。','候选方案 · 总积分','按得分从高到低，最多四组',bars(top4.map(x=>[x.idx.map(i=>r[i][0]).join(' · ')]),top4.map(x=>x.score),{color:(_,i)=>i?'c':'a'}),'不把能互相替代的方案加在一起。'),
 S('执行顺序','按开始时间交接设备',String(used),'小时有效观测',`按推荐组合排班，十二小时内还有 ${12-used} 小时空余。若设备换向或校准需要时间，应先预留再重排。`,'当晚时序 · 18 时至次日 06 时','按计划顺序显示每项的起止时刻与积分',grid(top.idx,i=>{const [name,a,b,c]=r[i];return row(name,track(stretch(a/12,(b-a)/12)+pin(.5,'b')),label(stamp(a)+':00–'+stamp(b)+':00 · '+c+' 分'))}),'排程没有加入云量、月相和设备切换耗时。')
 ]};
}
function reserve({rows:r,opening:o,floor:f}){
 rows(r,3,6,2);valid(o,0,10000);valid(f,0,10000);for(const [,x,y] of r){valid(x,0,10000);valid(y,0,10000)}
 function ledger(late){
 let bal=o;return [o,...r.map(([,a,b],i)=>bal+=(late?(i?r[i-1][1]:0):a)-b)]
 }
 const on=ledger(false),late=ledger(true),low=Math.min(...on),risk=Math.min(...late),short=Math.max(0,f-low),loss=Math.max(0,f-risk);
 const namesAt=[['期初'],...r],net=r.map(([,a,b])=>a-b),L=namesAt.map(x=>x[0]);
 function curve(v){
 const a=Math.min(0,...on,...late),b=Math.max(1,f,...on,...late);
 const at=i=>40+i*504/r.length,y=x=>248-192*(x-a)/(b-a),pts=v.map((x,i)=>at(i)+','+y(x));
 const ticks=v.map((x,i)=>`<g fill="var(--${x<f?'b':'a'})"><circle cx="${at(i)}" cy="${y(x)}" r="5"/><text text-anchor="middle" x="${at(i)}" y="${y(x)+(x<f&&y(x)<226?26:-14)}" font-size="23" font-weight="700" stroke="var(--paper)" stroke-width="4" paint-order="stroke">${x}</text></g><text x="${at(i)}" y="282" text-anchor="middle" fill="var(--ink)" font-size="19">${L[i]}</text>`).join('');
 return svg('按顺序的账面余额：'+v.join('、'),584,294,`<path d="M40,${y(0)} L${pts.join(' ')} L544,${y(0)}Z" fill="var(--c)" opacity=".21"/><path d="M40 ${y(f)}H544" stroke="var(--b)" stroke-dasharray="4 6" stroke-width="2"/><path d="M40 ${y(0)}H544" stroke="var(--dim)"/><polyline points="${pts.join(' ')}" stroke="var(--a)" stroke-width="3.5" fill="none"/>${ticks}`)
 }
 return {name:'开幕之前',pages:[
 S('展览现金',short?'何时会动用备用金？':'每周末都能守住备用金',n(low),'万元 · 最低余额',`期初 ${o} 万元，末周 ${on.at(-1)} 万元。低点出现在${names(namesAt,on,Math.min)}。`,'按期到账 · 各周末余额',`虚线为 ${f} 万元备用金底线 · 低于线的点另标色`,curve(on),'按周末余额判断，不代表周内每一天都充足。'),
 S('收支节奏','把收款和付款放在同一周看',sign(sum(net)),'万元 · 全期净流入','各周的净流入累加后，加回期初现金，应和末周余额相等。','本周到账减去付出','中线为零 · 右侧为净额和到账 / 付出，单位万元',bars(r,net,{signed:true,val:(x,i)=>sign(x)+' · '+r[i][1]+' / '+r[i][2]}),'不对未来收入进行折现。',true),
 S('延期情景','如果每笔款都晚到一周',n(risk),'万元 · 情景最低余额',`在付款日不变的前提下，首周没有新到账。末周原定的 ${r.at(-1)[1]} 万元移到观察期外。`,'延迟到账 · 各周末余额',`与首图同尺 · 虚线为 ${f} 万元底线`,curve(late),'这是延迟情景，不是已经发生的现金流。'),
 S('最低补足额','开幕前该预留多少缓冲？',n(loss),'万元 · 延期情景需补足',`假定所补资金在期初一次到位，且期内不归还。按期到账时需补 ${short} 万元；延期时多需 ${loss-short} 万元。`,'守住各周末底线的最小补足额','以底线减去全期最低余额，负值取零 · 万元',bars([['正常到账'],['延期一周']],[short,loss],{color:(_,i)=>i?'b':'a'}),'如有大额同日收付，改用日余额重新核算。')
 ]};
}
function bookshop({rows:r,lift:L}){
 rows(r,4,6,1);valid(L,0,100,false);r.forEach(([,x],i)=>valid(x,1,i?r[i-1][1]:1e6));
 const qty=col(r,1),a=qty[0],z=qty.at(-1),s=r.slice(1),step=s.map(([,x],i)=>x/qty[i]),lost=s.map(([,x],i)=>qty[i]-x),gain=step.map(v=>z*(Math.min(1,v+L/100)/v-1)),best=Math.max(...gain);
 const q=qty.map((v,i)=>{const h=58,y=18+i*h,w=344*v/a,k=i===r.length-1?w:344*qty[i+1]/a;
 return `<path d="M${263-w/2} ${y}h${w}L${263+k/2} ${y+h-2}h-${k}Z" fill="var(--${i===0||i===qty.length-1?'a':'c'})" opacity="${i===0||i===qty.length-1?1:1-.42*i/qty.length}"/><g fill="var(--ink)" font-size="22" font-weight="600"><text x="0" y="${y+17}">${r[i][0]}</text><text x="532" y="${y+17}" text-anchor="end">${n(v)}</text></g>`
 }).join('');
 return {name:'书店入会',pages:[
 S('首访路径','从走进书店到成为会员',pct(z/a),'最终入会率',`${n(a)} 名首访者中有 ${n(z)} 人走完所有步骤。各步只统计上一环节已到达的人。`,'同一批人 · 每段起点宽度代表人数','逐步收窄 · 相邻人数之差为该步流失',svg('各步骤到达人数：'+qty.join('、'),534,24+qty.length*58,q),'按顺序去重，不允许跳步或重复入会。'),
 S('流失环节','哪一步少的人最多？',names(s,lost),'流失人数最多',`本批次共流失 ${n(a-z)} 人，各步分别相减就能核对这个总数。`,'进入该步骤之前损失的人数','右列为流失人数及当步实际转化率',bars(s,lost,{color:x=>x===Math.max(...lost)?'a':'c',val:(x,i)=>n(x)+' 人 · '+pct(step[i])}),'每一步转化率以上一步的人数为分母。',true),
 S('同幅度试算','每次只改善一个环节',n(best,1),'人 · 最大增量估计',`把每一步单独提高 ${n(L)} 个百分点，封顶 100%。其他转化率保持原样，比较最终多出的会员数。`,'各自单独改善时的增量估计','相对本批入会人数 · 备选情景不能相加',bars(s,gain,{color:x=>x===best?'a':'c',val:x=>n(x,1)+' 人'}),'小数是情景期望值，不是实际登记人数。'),
 S('试验设计',best?'先试改单步增量最大的环节':'本次试算没有改善空间',best?names(s,gain):'持平','优先验证',`选取新一批首访读者，记录起点与最终入会数。与同期未改流程的一组比较，避免把客流差异当成转化提升。`,'原始转化率 → 单步试算上限','每行单独干预，长度为百分比',grid(s,([name],i)=>row(name,track(stretch(0,Math.min(1,step[i]+L/100),'b')+stretch(0,step[i])),label(pct(step[i])+' → '+pct(Math.min(1,step[i]+L/100))))),'若改动同时改变后续转化率，重新估算。')
 ]};
}
module.exports={lasttrain,press,kiln,observatory,reserve,bookshop};
