/* Jee Charts · standalone template engine. SVG is generated only from validated arrays. */
'use strict';
const JeeKit=(()=>{
const list=[],ids=new Map(),sets=new Map();
const sum=a=>a.reduce((a,b)=>a+b,0),max=a=>Math.max(...a),min=a=>Math.min(...a),avg=a=>sum(a)/a.length;
const N=(n,dec=2)=>Number(n.toFixed(dec)).toLocaleString('en-US',{maximumFractionDigits:dec}),D=n=>(n>0?'+':'')+N(n),P=(n,d=1)=>N(n*100,d)+'%';
const col=(r,j=1)=>r.map(x=>x[j]),range=n=>Array.from({length:n},(_,i)=>i),by=(r,j=1)=>r.slice().sort((x,y)=>y[j]-x[j]);
const finite=n=>Number.isFinite(n)&&Math.abs(n)<=1e8&&(Math.abs(n)>=.01||n===0);
const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ok=(yes,msg='请检查数据范围')=>{if(!yes)throw new Error(msg)};
const span=(s,a=0,b=1)=>{const lo=min(s),hi=max(s);return v=>lo===hi?(a+b)/2:a+(v-lo)/(hi-lo)*(b-a)};
const assertPositive=(r,j=1)=>ok(col(r,j).every(v=>v>0),'第 '+(j+1)+' 列必须大于零');
const quant=(v,p)=>{const sorted=v.slice().sort((a,b)=>a-b),i=(v.length-1)*p,lo=Math.floor(i);return sorted[lo]+(sorted[Math.ceil(i)]-sorted[lo])*(i-lo)};
const labels=['南桥','晚亭','滨海','望江','青石','陆离','枫林','朝露','西溪','百川','星野','半山'];
const others=['印刷','装帧','摄影','调色','构图','素描','纸艺','雕刻','版画','速写','材料','布展'];
const L=(a,b=labels)=>a.map((v,i)=>[b[i],...[v].flat()]),K=(a,p='月')=>a.map((v,i)=>[(i+1)+p,...[v].flat()]);
const S=(id,unit,unit2,a,b)=>sets.set(id,[{rows:a,unit},{rows:b,unit:unit2}]);
const raw=[24,73,36,50,95,28,41,65],raw2=[12,46,39,85,27,11];
S('qty','件','人',L(raw),L(raw2,others));
S('signed','万元','人',L([32,-17,45,-21,-6,24,9]),L([-9,7,4,-12,21,16],others));
S('pair','件','人',L([[68,83],[28,45],[79,72],[60,52],[98,125],[32,24],[53,70]]),L([[110,96],[64,98],[141,113],[75,69],[80,88],[102,93]],others));
S('share','件','人',L([127,85,50,43,26,14]),L([57,148,302,184,75],others));
S('mix','件','份',L([[32,15,6],[18,35,13],[34,15,20],[15,10,18],[16,28,32],[40,13,16]]),L([[110,53,34],[54,11,52],[20,54,47],[34,23,44],[74,22,31]],others));
S('series','件','次',K([31,45,29,52,56,82,63,49,58,88,96,86]),K([270,305,250,287,198,202,230,276,321,301],'周'));
S('seqpair','件','份',K([[43,55],[53,52],[60,54],[42,58],[51,63],[62,71],[81,75],[86,78],[80,85],[97,94]]),K([[85,78],[95,83],[78,90],[89,80],[59,74],[65,71],[82,62],[66,61]],'周'));
S('series3','件','人',K([[36,28,12],[47,25,31],[40,24,23],[39,28,36],[50,44,34],[46,53,36],[51,41,32],[47,43,36],[45,52,58],[55,48,69]]),K([[132,81,104],[152,65,112],[136,117,102],[110,100,120],[95,115,134],[82,122,153],[124,138,135],[109,105,148]],'周'));
S('interval','分钟','小时',L([[39,28,53],[64,48,78],[42,32,48],[31,13,52],[43,34,55],[48,35,72],[58,38,68]]),L([[7,4,9],[3,1,6],[14,5,17],[10,6,11],[15,14,18]],others));
S('cloud','分','分',L([[17,47,31],[48,66,83],[64,39,56],[35,22,93],[90,80,42],[69,58,68],[84,22,52],[25,72,22],[58,78,64],[86,61,72]]),L([[57,38,62],[82,68,41],[22,89,84],[10,48,32],[80,81,90],[49,22,64],[30,68,54],[70,34,45]],others));
S('points','分','小时',sets.get('cloud')[0].rows.map(x=>x.slice(0,3)),sets.get('cloud')[1].rows.map(x=>x.slice(0,3)));
S('profile','分','分',sets.get('cloud')[0].rows.slice(0,5).map((a,i)=>a.concat([75,65,43,76,89][i],[90,71,88,54,47][i])),sets.get('cloud')[1].rows.slice(0,4).map((a,i)=>a.concat([33,64,92,52][i],[51,45,83,91][i])));
S('flow','人','笔',L([[41,13,4],[12,22,8],[5,5,10]],['达标','临界','偏低']),L([[83,6,9],[11,54,16],[8,6,21]],['正常','观察','异常']));
const rand=(n,k)=>Math.abs(Math.sin(n*18.71+k*4.42)*.72+Math.cos(11.97*n));
const vals=(n,k)=>range(n).map(i=>[String(i+1),Math.round(k+rand(i,k)*12+(i%15===2?25:0))]);
S('sample','分钟','天',vals(50,9),vals(34,20));
S('grouped','分钟','小时',range(56).map(i=>[['东站','南站','西站','北站'][i%4],Math.round(rand(i,2)*16+7+i%4*8+(i===52?31:0))]),range(45).map(i=>[['录音','剪辑','审听'][i%3],Math.round(23+rand(i,3)*7-i%3*5)]));
const matrix=(n,k)=>range(n).map(i=>[(k?others:labels)[i],...range(6).map(j=>Math.round(10+33*rand(6*i+j,k)+j*3))]);
S('heat','件','次',matrix(7,0),matrix(5,1));
S('ret','人','家',[['一月',240,181,161,123,110,94],['二月',196,155,114,109,88,null],['三月',273,180,155,147,null,null],['四月',201,168,134,null,null,null],['五月',283,214,null,null,null,null],['六月',182,null,null,null,null,null]],[['一期',110,87,62,54,43,39],['二期',94,78,51,59,49,41],['三期',120,66,58,75,63,null],['四期',73,56,46,32,null,null]]);
const kinds={s:'短标签',n:'非负数',p:'正数',v:'数值',i:'非负整数',r:'0–100',o:'非负整数或 null'};
function add(job,id,name,ask,columns,sig,set,n,m,hint,paint,check=()=>{}){
 const headers=columns.split(' ');ok(headers.length===sig.length&&!ids.has(id)&&sets.has(set),'定义错误：'+id);
 const t={job,id,name,ask,headers,sig,set,n,m,hint,paint,check};list.push(t);ids.set(id,t);
}
const topics={
 qty:['各分站包裹量','各工坊报名人数'],pair:['分站寄件量','工坊招生人数'],mix:['分站三种包裹规格','各工坊三类作品'],signed:['分站营业额变动','各工坊学员净增减'],
 series:['每月修复件数','每周借阅次数'],seqpair:['每月装订量','每周印样份数'],series3:['三条线路的月件量','三个场馆的周客流'],
 wick:['每日测评分的月内变化','每日收购价的周内变化'],band:['月寄件量的估计范围','周到访次数的估计范围'],limits:['月度平均候客时长','每周平均制作时长'],
 share:['分站寄件构成','报名工坊分布'],sample:['候车时长','制作周期'],grouped:['各站候车时长','各工序耗时'],interval:['各站候车时长估计','各工坊制作时长估计'],
 heat:['各站连续六期派送量','各工坊连续六期到访次数'],points:['初评 X 与复核 Y 得分','准备 X 与制作 Y 工时'],cloud:['设计分 X、工艺分 Y 与总积分','创意分 X、完成分 Y 与总积分'],
 profile:['五项服务得分','五项作品得分'],sets:['参加三类活动的人数','采用三种工艺的作品'],
 'pairs-cross':['沿街书店 · 同店达标的进与出','街角书店 · 同店达标的进与出'],flow:['同批学员考核状态','同批工单复核状态'],stages:['到访后的转化','投稿后的转化'],
 ret:['分月入组读者的回访','分期入组站点的活跃情况'],backlog:['维修工单月度增减','装帧工单周度增减'],slot:['出版日程','制作日程'],plan:['出版计划与实际交付','工序计划与实际完成'],
 clock:['逐时接单量','逐时入馆人数'],date:['七月逐日寄件量','二月逐日入馆人数'],rates:['分站考核达标率','工坊作品合格率'],sales:['寄件服务收入增减','工坊作品收入增减'],margin:['分站经营结果','工坊经营结果'],pairbase:['图册印量与定价','活动名额与票价'],inventory:['分站补货计划','工坊补料计划']
};
const customTitles={likert:['各站提案表决','各工坊意见征集'],radar:['两种方案的分站评分','两种方案的分项评分'],butterfly:['各站收件与寄件量','各工坊上午与下午人数'],'connected-scatter':['接件 X 与交付 Y','投稿 X 与录用 Y']};
function sample(id,k=0){const t=ids.get(id);ok(t,'模板不存在');const input=sets.get(t.set)[k];return {id,title:(customTitles[id]||topics[t.set])[k],unit:id==='likert'?'票':id==='radar'?'分':input.unit,source:'原创模拟数据 · 样例 '+(k?'B':'A'),rows:input.rows.map(r=>r.slice())}}
function clean(s,n,field){
 ok(typeof s==='string'&&s.trim().length>0&&Array.from(s.trim()).length<=n&&!/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069\ufffe\uffff]/.test(s),field+'请输入 1–'+n+' 个字符');return s.trim();
}
function validate(x){
 const t=ids.get(x?.id);ok(t,'请使用有效模板编号');
 const {rows:r}=x;ok(Array.isArray(r)&&r.length>=t.n&&r.length<=t.m,'需要 '+t.n+'–'+t.m+' 行，不足或超出的记录不会自动清除');
 clean(x.title,32,'标题');clean(x.unit,8,'单位');clean(x.source,75,'来源');
 const seen=new Set();
 r.forEach((row,i)=>{
  ok(Array.isArray(row)&&row.length===t.headers.length,'第 '+(i+1)+' 行需要 '+t.headers.length+' 列');
  row.forEach((v,j)=>{
   const k=t.sig[j],msg='第 '+(i+1)+' 行「'+t.headers[j]+'」';
   if(k==='s'){clean(v,t.id==='calendar'?10:8,msg);return}
   if(k==='o'&&v===null)return;
   ok(finite(v)&&(k==='v'||v>=0)&&(k!=='p'||v>0)&&(k!=='r'||v<=100)&&(!'io'.includes(k)||Number.isInteger(v)),msg+'应为'+kinds[k]+'，非零值绝对值须在 0.01 至 1 亿之间。');
  });
  if(t.set!=='grouped'&&t.sig[0]==='s'){ok(!seen.has(row[0].trim()),'首列有重复：'+row[0]);seen.add(row[0].trim())}
 });
 t.check(r);
 return t;
}
const ink='#183844',muted='#536c78',blue='#14589f',cyan='#147e8d',orange='#cc492b',gold='#d49334',pale='#dae5ea',grid='#a7bac2',paper='#fffef9';
const palette=[blue,cyan,gold,orange,'#875782','#558055','#597596','#a37658'];
const arc=(x,y,r,a,b)=>'M'+(x+Math.sin(a)*r)+' '+(y-Math.cos(a)*r)+'A'+r+' '+r+' 0 '+(b-a>Math.PI?1:0)+' 1 '+(x+Math.sin(b)*r)+' '+(y-Math.cos(b)*r);
const spot=(x,y,r,a)=>[x+r*Math.sin(a),y-r*Math.cos(a)],tau=Math.PI*2;
function draw(input,full=false){
 const t=validate(input),r=input.rows.map(a=>a.map(v=>typeof v==='string'?v.trim():v));
 const out=[],push=s=>out.push(s),hint=v=>v===undefined?'':'<title>'+e(v)+' · '+e(input.unit)+'</title>';
 const box=(x,y,w,h,f,z=0,hintText)=>push('<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+Math.max(0,h)+'" fill="'+f+'" rx="'+z+'">'+hint(hintText)+'</rect>');
 const line=(x,y,u,v,f=grid,w=1,d='')=>push('<path d="M'+x+' '+y+'L'+u+' '+v+'" fill="none" stroke="'+f+'" stroke-width="'+w+'" stroke-dasharray="'+(d||'none')+'"/>');
 const dot=(x,y,a,f=blue,s='none',w=0,title)=>push('<circle cx="'+x+'" cy="'+y+'" r="'+a+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'">'+hint(title)+'</circle>');
 const text=(x,y,str,size=17,f=ink,anchor='start',weight=500,width=0)=>{
 const v=String(str),need=Array.from(v).reduce((total,c)=>total+(c.charCodeAt(0)>255?1:.61),0)*size;
 push('<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="'+f+'" font-size="'+size+'" font-weight="'+weight+'" '+(width&&need>width?'textLength="'+width+'" lengthAdjust="spacingAndGlyphs"':'')+'>'+e(v)+'</text>')};
 const path=(d,f='none',s='none',w=1,title)=>push('<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linejoin="round">'+hint(title)+'</path>');
 const trace=a=>a.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ');
 const key=(items,y=39)=>items.forEach((v,i)=>{const x=38+i*760/items.length;box(x,y-13,14,14,v[1]);text(x+22,y,v[0],16,ink,'start',500,760/items.length-32)});
 const Y=(values,b=385,a=79)=>span([...values,0,1e-9],b,a);
 const row=(i,n,a=72,b=407)=>a+(i+.5)*(b-a)/n;
 const axes=(x=94,y=382,x2=791)=>line(x,y,x2,y,grid,1.25);
 const tick=(x,y,value,a=0)=>text(x,y,N(value,2),15,muted,a?'end':'middle',500,76);
 const scale=(values,b=378,a=78)=>{
  const nums=[...values,0],lo=min(nums),hi=max(nums)||1;
  const y=span([lo,hi],b,a);
  line(94,y(0),794,y(0),grid,1.4);
  for(let i=0;i<=4;i++){let v=lo+(hi-lo)*i/4;tick(82,y(v)+5,v,1);line(87,y(v),94,y(v),muted,1)}
  return y;
 };
 const labels=(x,arr,y=406)=>{const step=Math.max(1,Math.ceil(arr.length/9));arr.forEach((s,i)=>{if(i%step===0&&arr.length-i>step||i===arr.length-1)text(x(i),y,s,16,muted,'middle',500,Math.min(90,670*step/arr.length))})};
 const summary=t.paint({r,n:r.length,box,line,text,path,dot,trace,key,Y,row,axes,tick,scale,labels,push,unit:input.unit});
 ok(typeof summary==='string'&&summary.length>0,'缺少计算结果');
 line(32,430,808,430,pale,1.4);text(33,462,summary,19,ink,'start',600,770);
 let b=out.join('');ok(!/\b(?:NaN|Infinity|undefined)\b/.test(b),'数据超出可绘制范围');
 if(full){out.length=0;box(0,0,840,698,paper);text(34,37,'JEE CHARTS    /    '+t.name,15,muted,'start',650,500);text(804,37,'单位：'+input.unit,16,muted,'end',500,245);line(34,55,806,55,ink,2);text(34,104,input.title,31,ink,'start',650,765);push('<g transform="translate(0 120)">'+b+'</g>');text(34,633,t.hint,16,muted,'start',500,770);text(34,669,'来源：'+input.source,15,muted,'start',500,770);b=out.join('')}
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 '+(full?698:486)+'" width="840" height="'+(full?698:486)+'" font-family="Arial, PingFang SC, Microsoft YaHei, sans-serif" role="img" aria-label="'+e(input.title+'。'+summary)+'"><title>'+e(input.title)+'</title><desc>'+e(t.ask+'。'+summary)+'</desc>'+b+'</svg>';
 return {svg,summary};
}
const cp=(id,name,ask,columns,sig,set,n,m,hint,paint,check)=>add('比较与目标',id,name,ask,columns,sig,set,n,m,hint,paint,check);
cp('rankedbar','排序条形图','同单位的量，谁领先？','对象 数量','sn','qty',2,12,'按原值从高到低排列；条长从零起，保留全部对象。',({r,n,row,box,text})=>{
 const z=by(r),v=z[0][1]||1;
 z.forEach(([s,a],i)=>{let y=row(i,n,26,416);text(124,y+6,s,18,ink,'end',500,100);box(140,y-10,564*a/v,20,i===0?orange:blue);text(721,y+7,N(a),18,ink,'start',600,93)});
 return '最高 '+N(z[0][1])+'　·　最低 '+N(z.at(-1)[1])+'　·　极差 '+N(z[0][1]-z.at(-1)[1]);
});
cp('dumbbell','两期哑铃','同一对象从哪里移到了哪里？','对象 上期 本期','snn','pair',2,10,'空心为上期，实心为本期；按增量排序。同比需自行确认可比范围。',({r,n,row,text,line,dot})=>{
 const z=r.slice().sort((a,b)=>(b[2]-b[1])-(a[2]-a[1])),hi=max(z.flatMap(a=>a.slice(1)))||1,x=a=>149+429*a/hi;
 text(149,37,'○ 上期　● 本期',17,muted);text(803,37,'上期 → 本期　/　变化',16,muted,'end');
 z.forEach(([s,a,b],i)=>{const y=row(i,n),f=b>=a?blue:orange;text(126,y+6,s,18,ink,'end',500,105);line(148,y,580,y,pale,1.5);line(x(a),y,x(b),y,f,4);dot(x(a),y,8,paper,f,2.8);dot(x(b),y,5.5,f);text(609,y+6,N(a)+' → '+N(b),16,ink,'start',500,124);text(806,y+6,D(b-a),17,f,'end',620,66)});
 return '上升 '+r.filter(d=>d[2]>d[1]).length+' 项　·　下降 '+r.filter(d=>d[2]<d[1]).length+' 项　·　持平 '+r.filter(d=>d[2]===d[1]).length+' 项';
});
cp('butterfly','双侧蝴蝶图','同一批对象的两侧规模对称吗？','对象 左侧 右侧','snn','pair',2,9,'左右分别从中央向外增长，同一个长度代表同一个数值。',({r,n,row,box,text})=>{
 let v=max(r.flatMap(d=>d.slice(1)))||1;text(334,39,'左侧',17,blue,'end');text(508,39,'右侧',17,cyan);
 r.forEach(([s,a,b],i)=>{let y=row(i,n),w=247*a/v;text(420,y+6,s,17,ink,'middle',500,126);box(340-w,y-10,w,20,blue);box(500,y-10,247*b/v,20,cyan);text(80,y+6,N(a),16,blue,'end',580,66);text(760,y+6,N(b),16,cyan,'start',580,66)});
 return '左侧合计 '+N(sum(col(r)))+'　·　右侧合计 '+N(sum(col(r,2)))+'　·　右减左 '+D(sum(col(r,2))-sum(col(r)));
});
cp('grouped-bars','系列并列柱','每个类别内，三组原值谁大？','类别 甲 乙 丙','snnn','mix',2,8,'每组共用同一个零基线，三个系列须使用相同单位。',({r,n,key,scale,box,text})=>{
 const v=r.flatMap(x=>x.slice(1)),y=scale(v),w=692/n;
 key(['甲','乙','丙'].map((s,j)=>[s,palette[j]]));
 r.forEach(([s,...a],i)=>{const x=97+w*(i+.5);a.forEach((b,j)=>{let l=x+(j-1)*w*.27;box(l-w*.11,y(b),w*.22,y(0)-y(b),palette[j]);text(l,y(b)-8,N(b),14,ink,'middle',500,w*.25)});text(x,405,s,17,ink,'middle',500,w-8)});
 return '最大单项 '+N(max(v))+'　·　最小单项 '+N(min(v));
});
cp('bullet','目标刻线图','实际离各自的目标还有多远？','对象 目标 实际','spn','pair',2,9,'刻线为目标，实条为实际。以达到或超过目标为完成。',({r,n,key,row,text,line,box})=>{
 const hi=max(r.flatMap(a=>a.slice(1))),x=v=>140+437*v/hi;
 key([['实际达到目标',blue],['实际未达标',orange],['竖线：目标',ink]]);
 r.forEach(([s,a,b],i)=>{const y=row(i,n),f=b>=a?blue:orange;
 text(122,y+6,s,18,ink,'end',500,99);box(140,y-10,437,20,pale);box(140,y-7,x(b)-140,14,f);line(x(a),y-15,x(a),y+15,ink,3.6);
 text(597,y+6,N(b)+' / '+N(a),17,ink,'start',500,119);text(806,y+6,P(b/a),17,f,'end',600,80)});
 return '达标 '+r.filter(d=>d[2]>=d[1]).length+' / '+n+'　·　总实际 ÷ 总目标 = '+P(sum(col(r,2))/sum(col(r)))+'　·　仅适用于可相加的目标';
});
cp('target-gap','达成缺口尺','规模不同，谁偏离目标比例最大？','对象 目标 实际','spn','pair',2,10,'以各自目标为分母，零线对应正好达标。差额与达成偏差分开列。',({r,n,text,line,row,box})=>{
 const z=r.map(([s,a,b])=>[s,b-a,b/a-1]).sort((a,b)=>b[2]-a[2]),hi=max(z.map(a=>Math.abs(a[2])))||1;
 line(365,50,365,407,ink,1.8);text(365,38,'目标 100%',16,muted,'middle');text(683,38,'差额',16,muted,'end');text(800,38,'偏差',16,muted,'end');
 z.forEach(([s,a,b],i)=>{let y=row(i,n,60),w=223*b/hi,f=b>=0?blue:orange;text(125,y+6,s,17,ink,'end',500,106);box(365+Math.min(0,w),y-9,Math.abs(w),18,f);text(683,y+6,D(a),17,ink,'end',500,84);text(800,y+6,(b>0?'+':'')+P(b),17,f,'end',600,101)});
 return '低于目标 '+z.filter(a=>a[2]<0).length+' 项　·　最大相对偏差 '+P(max(z.map(a=>Math.abs(a[2]))));
});
cp('swing','正负变动图','哪些变化方向相反，抵消了多少？','对象 增减','sv','signed',2,11,'以零为界；按绝对变动量排序，保留正负号。合计要求各项互斥可加。',({r,n,row,line,text,box})=>{
 const z=r.slice().sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])),hi=Math.abs(z[0][1])||1;
 line(403,50,403,411,ink,2);text(403,37,'负向  ←　0　→  正向',17,ink,'middle');
 z.forEach(([s,v],i)=>{let y=row(i,n,60),dx=259*v/hi,f=v>=0?blue:orange;text(117,y+6,s,17,ink,'end',500,95);box(403+Math.min(dx,0),y-10,Math.abs(dx),20,f);text(798,y+6,D(v),18,f,'end',600,126)});
 const nums=col(r);return '正项 '+D(sum(nums.filter(x=>x>0)))+'　·　负项 '+D(sum(nums.filter(x=>x<0)))+'　·　净变动 '+D(sum(nums));
});
cp('waterfall','变化瀑布','每项增减后，累计净额到了哪里？','环节 本步变化','sv','signed',2,10,'从零开始依次累加，不把净额再次当作增量。每个环节使用同一单位。',({r,n,text,line,box,scale})=>{
 const v=col(r),steps=[0,...range(n).map(i=>sum(v.slice(0,i+1)))],y=scale(steps,364,83),w=696/(n+1);
 text(32,36,'从零累计　/　蓝为增加，橙为减少',17,muted);
 [...r,['净额',sum(v)]].forEach(([s,a],i)=>{const x=98+w*(i+.5),b=i===n?0:steps[i],u=y(b),v=y(b+a),f=i===n?ink:(a>=0?blue:orange);
 box(x-w*.34,Math.min(u,v),w*.68,Math.abs(u-v),f);if(i<n-1)line(x+w*.34,v,x+w*.66,v,muted,1.3,'3 3');text(x,Math.min(u,v)-9,D(a),16,f,'middle',600,w-.5);text(x,405,s,16,ink,'middle',500,w-5)});
 return '累计最高 '+N(max(steps))+'　·　最低 '+N(min(steps))+'　·　最终 '+D(steps.at(-1));
});
cp('pareto','累计贡献图','多少项合起来覆盖了八成？','类别 数量','sn','qty',3,13,'按总量从高到低排列。柱高读左轴，右轴累计占比从 0% 到 100%。',({r,n,box,line,dot,text,trace,path,labels})=>{
 const z=by(r),total=sum(col(z)),peak=z[0][1],w=664/n,x=i=>86+w*(i+.5),pts=[];
 text(34,34,'数量',16,muted);text(805,34,'累计占比',16,muted,'end');let cum=0,k=0;
 for(let a of [0,.5,1]){text(78,383-a*301,N(peak*a),15,muted,'end',500,68);text(758,383-301*a,P(a),15,muted)}
 z.forEach(([s,v],i)=>{cum+=v;if(cum>=.8*total&&!k)k=i+1;box(x(i)-w*.35,378-301*v/peak,.7*w,301*v/peak,k&&i>=k?pale:blue);pts.push([x(i),378-301*cum/total])});
 line(86,137.2,748,137.2,orange,1.5,'5 5');text(757,142,'80%',15,orange);path(trace(pts),'none',orange,3);pts.forEach(([x,y])=>dot(x,y,4.5,orange,paper,1.2));labels(x,col(z,0));
 return '前 '+k+' 项覆盖 '+P(sum(col(z).slice(0,k))/total)+'　·　首项占 '+P(peak/total)+'　·　共 '+n+' 项';
},r=>ok(sum(col(r))>0,'合计为零时没有占比'));
const series=(id,name,ask,keys,sig,data,m,hint,paint,check)=>add('走势与节奏',id,name,ask,keys,sig,data,3,m,hint,paint,check);
const xs=n=>i=>110+657*i/(n-1);
const stroke=({path,trace,dot},pts,c,w=3,show=true)=>{path(trace(pts),'none',c,w);if(show)pts.forEach(([x,y])=>dot(x,y,4.8,c,paper,1.2))};
const rolling=(values,size)=>values.map((v,i)=>i<size-1?null:avg(values.slice(i-size+1,i+1)));
series('line','时间折线','峰谷出现在什么时候？','时期 数量','sn','series',24,'按输入先后等距排布；只适用于连续等长时期。折线不补缺测。',p=>{
 const {r,n,text,labels,scale,dot}=p,v=col(r),x=xs(n),y=scale(v),k=v.indexOf(max(v));
 const pts=v.map((a,i)=>[x(i),y(a)]);stroke(p,pts,blue,4);
 dot(x(k),y(v[k]),8,orange,paper,2);text(33,37,'峰值 '+r[k][0]+'　'+N(v[k]),18,orange);labels(x,col(r,0));
 if(n<=14)v.forEach((a,i)=>text(x(i),y(a)-15,N(a),16,i===k?orange:ink,'middle',600,604/n));
 return '首期 '+N(v[0])+'　·　末期 '+N(v.at(-1))+'　·　相差 '+D(v.at(-1)-v[0]);
});
series('moving-average','三期移动平均','短期波动下面，水平如何改变？','时期 数值','sn','series',32,'每个平均值含本期和此前两期。最初两期样本不足，不显示平均。',p=>{
 const {r,n,key,labels,scale}=p,v=col(r),x=xs(n),y=scale(v),m=rolling(v,3);key([['本期读数',grid],['过去三期均值',blue]]);
 stroke(p,v.map((a,i)=>[x(i),y(a)]),grid,2);stroke(p,m.slice(2).map((a,i)=>[x(i+2),y(a)]),blue,4);
 labels(x,col(r,0));return '末期 '+N(v.at(-1))+'　·　三期平均 '+N(m.at(-1))+'　·　末期减均值 '+D(v.at(-1)-m.at(-1));
});
series('drawdown','距前高回落','每一期距当时最高点还有多远？','时期 水平','sp','series',30,'相对截至当期的最高值计算回落比例，回落幅度越大，离前高越远。',p=>{
 const {r,n,path,trace,text,labels,line}=p,v=col(r),x=xs(n),d=v.map((a,i)=>Math.min(0,a/max(v.slice(0,i+1))-1)),y=span([min(d)||-1,0],377,86),pts=d.map((a,i)=>[x(i),y(a)]);
 text(32,38,'以截至当期的峰值为零线',17,ink);line(110,86,767,86,ink,1.6);
 path(trace([[110,86],...pts,[767,86]])+'Z','#f4d9cc');stroke(p,pts,orange,3);
 text(89,91,'0%',16,muted,'end');text(89,382,P(min(d)||-1),16,muted,'end');labels(x,col(r,0));
 return '最大回落 '+P(-min(d))+'　·　首次出现在 '+r[d.indexOf(min(d))][0]+'　·　末期回落 '+P(-d.at(-1));
});
series('actual-target','柱线目标图','哪些时期完成了计划？','时期 目标 实际','spn','seqpair',18,'柱高是实际，折线是各期目标。达到目标记为完成。',p=>{
 const {r,n,box,key,scale,labels}=p,y=scale(r.flatMap(a=>a.slice(1))),w=694/n,x=i=>98+w*(i+.5);
 key([['达标',blue],['未达标',orange],['目标',ink]]);r.forEach(([s,a,b],i)=>box(x(i)-w*.32,y(b),w*.64,y(0)-y(b),b>=a?blue:orange));
 stroke(p,r.map(([s,a,b],i)=>[x(i),y(a)]),ink,2.7);labels(x,col(r,0));
 return '达标 '+r.filter(a=>a[2]>=a[1]).length+' / '+n+' 期　·　期间累计差额 '+D(sum(col(r,2))-sum(col(r)));
});
series('cumulative-plan','累计进度带','单期补上后，累计还差多少？','时期 本期计划 本期实际','spn','seqpair',24,'输入每期增量而非累计值；两条线都从第一期开始独立累加。',p=>{
 const {r,n,key,scale,labels,path,trace}=p,A=range(n).map(i=>sum(col(r).slice(0,i+1))),B=range(n).map(i=>sum(col(r,2).slice(0,i+1))),x=xs(n),y=scale([...A,...B]),a=A.map((v,i)=>[x(i),y(v)]),b=B.map((v,i)=>[x(i),y(v)]);
 key([['累计计划',muted],['累计实际',blue]]);path(trace([...a,...b.slice().reverse()])+'Z','#d4e0eb');
 stroke(p,a,muted,2.3,false);stroke(p,b,blue,3.7,true);labels(x,col(r,0));
 return '累计计划 '+N(A.at(-1))+'　·　实际 '+N(B.at(-1))+'　·　达成 '+P(B.at(-1)/A.at(-1));
});
series('index-compare','首期定基指数','体量不同，哪条序列增速更快？','时期 甲 乙 丙','sppp','series3',24,'各自首期定为 100，用相同尺度比较相对变化。不能据此比较绝对规模。',p=>{
 let {r,n,labels,scale,key}=p,z=[1,2,3].map(j=>r.map(a=>100*a[j]/r[0][j])),y=scale(z.flat()),x=xs(n);
 key(['甲','乙','丙'].map((s,i)=>[s+' · 末期 '+N(z[i].at(-1),1),palette[i]]));
 z.forEach((v,i)=>stroke(p,v.map((a,j)=>[x(j),y(a)]),palette[i],3,n<17));
 labels(x,col(r,0));return '首期 = 100　·　末期指数最高 '+N(max(z.map(v=>v.at(-1))),1)+'　·　最低 '+N(min(z.map(v=>v.at(-1))),1);
});
series('bump','名次迁移图','排名在哪一期发生翻转？','时期 甲 乙 丙','snnn','series3',18,'每期按原值从高到低名次排列。并列同名次；遇并列处断线，用数量标出。',p=>{
 const {r,n,key,dot,text,line,labels}=p,x=xs(n),rank=r.map(a=>a.slice(1).map(v=>a.slice(1).filter(q=>q>v).length+1)),y=k=>108+(k-1)*122;
 key(['甲','乙','丙'].map((s,i)=>[s,palette[i]]));
 [1,2,3].forEach(i=>{text(80,y(i)+6,i+' 名',16,muted,'end');line(100,y(i),788,y(i),pale,1.5)});
 const sole=(a,v)=>a.filter(q=>q===v).length===1;
 rank.forEach((a,i)=>a.forEach((k,j)=>{
 if(sole(a,k)){if(i&&sole(rank[i-1],rank[i-1][j]))line(x(i-1),y(rank[i-1][j]),x(i),y(k),palette[j],4);dot(x(i),y(k),8,palette[j],paper,1.6)}
 else if(a.indexOf(k)===j){dot(x(i),y(k),13,ink);text(x(i),y(k)+5,a.filter(v=>v===k).length,14,paper,'middle')}
 }));
 labels(x,col(r,0));return '末期首位 '+['甲','乙','丙'].filter((s,j)=>rank.at(-1)[j]===1).join('、')+'　·　出现并列的时期 '+rank.filter(a=>new Set(a).size<3).length+' 个';
});
series('smallmultiples','并行小多图','哪条序列的节奏与其余不同？','时期 甲 乙 丙','snnn','series3',30,'分行展示三条序列，共用最高点和零基线；各行右侧给出末期。',p=>{
 const {r,n,text,line,labels}=p,x=i=>130+529*i/(n-1),hi=max(r.flatMap(d=>d.slice(1)))||1;
 text(34,32,'同尺　0 – '+N(max(r.flatMap(d=>d.slice(1)))),16,muted);text(798,32,'末期',16,muted,'end');
 ['甲','乙','丙'].forEach((s,i)=>{let b=148+i*115,v=col(r,i+1);
 text(42,b-32,s,19,ink);line(120,b,670,b,grid);stroke(p,v.map((a,j)=>[x(j),b-86*a/hi]),palette[i],3,n<=14);text(796,b-31,N(v.at(-1)),20,palette[i],'end',600,103)});labels(x,col(r,0));
 return '全期振幅　'+['甲','乙','丙'].map((s,i)=>s+' '+N(max(col(r,i+1))-min(col(r,i+1)))).join('　·　');
});
S('wick','分','元',K([[30,48,25,43],[43,50,38,41],[41,47,17,24],[23,39,21,37],[37,54,34,50],[55,68,48,63],[62,70,54,56],[55,58,42,48],[48,64,45,61]]),K([[106,120,102,110],[108,113,96,99],[97,107,91,100],[106,119,100,111],[105,120,100,115],[115,123,109,112]],'周'));
series('candles','开高低收图','期内振幅与首尾变化一致吗？','时期 开 高 低 收','snnnn','wick',24,'细线起止为最低和最高，实体起止为开和收。蓝色收高，橙色收低。',({r,n,line,box,key,scale,labels})=>{
 const y=scale(r.flatMap(a=>a.slice(1))),x=xs(n),w=Math.min(44,333/n);key([['收高',blue],['收低',orange],['持平',ink]]);
 r.forEach(([s,a,h,l,b],i)=>{let f=b>a?blue:b<a?orange:ink;line(x(i),y(l),x(i),y(h),f,2.5);box(x(i)-w/2,Math.min(y(a),y(b)),w,Math.max(2,Math.abs(y(a)-y(b))),f)});
 labels(x,col(r,0));return '最高 '+N(max(col(r,2)))+'　·　最低 '+N(min(col(r,3)))+'　·　末期收于 '+N(r.at(-1)[4]);
},r=>ok(r.every(a=>a[2]>=Math.max(a[1],a[4])&&a[3]<=Math.min(a[1],a[4])),'最高值和最低值须包含开、收'));
S('band','件','次',K([[21,37,29],[26,43,33],[32,51,40],[27,46,37],[35,62,50],[36,74,56],[32,84,62],[40,95,71]]),K([[112,133,118],[98,115,107],[101,133,116],[118,155,135],[94,151,120],[77,139,105]],'周'));
const contained=r=>ok(r.every(a=>a[1]<=a[3]&&a[3]<=a[2]),'每一行须满足下界 ≤ 中心值 ≤ 上界');
series('fan','区间带','各期中心估计之外，区间有多宽？','时期 下界 上界 中心值','svvv','band',24,'阴影使用输入的上下界，不自行推断置信水平。请在来源中说明区间定义。',p=>{
 let {r,n,key,scale,labels,path,trace}=p,x=xs(n),y=scale(r.flatMap(a=>a.slice(1))),pts=j=>r.map((a,i)=>[x(i),y(a[j])]);key([['给定上下界','#a8cfdb'],['中心值',blue]]);
 path(trace([...pts(1),...pts(2).reverse()])+'Z','#c5e2e8');stroke(p,pts(3),blue,3.5);labels(x,col(r,0));
 return '末期中心 '+N(r.at(-1)[3])+'　·　给定区间 '+N(r.at(-1)[1])+' 至 '+N(r.at(-1)[2])+'　·　全期最宽 '+N(max(r.map(a=>a[2]-a[1])));
},contained);
S('limits','分钟','小时',K([18,19,16,24,22,31,24,20,12,17,18,26].map(v=>[14,26,v])),K([6,2,5,7,3,4,3,5].map((v,i)=>[3,i>4?5:6,v]),'周'));
series('control-chart','阈值监测','何时越界？边界值会触发吗？','时期 下限 上限 观测值','svvv','limits',26,'严格低于下限或高于上限才越界。界限由输入给定，不估算统计控制限。',p=>{
 const {r,n,path,trace,dot,key,labels,scale}=p,x=xs(n),y=scale(r.flatMap(a=>a.slice(1))),pts=j=>r.map((a,i)=>[x(i),y(a[j])]),hit=a=>a[3]<a[1]||a[3]>a[2];
 key([['允许区间','#b5cdd6'],['观测',blue],['越界',orange]]);path(trace([...pts(1),...pts(2).reverse()])+'Z','#dfebee');stroke(p,pts(3),blue,2.5,false);
 r.forEach((a,i)=>dot(x(i),y(a[3]),hit(a)?8:5,hit(a)?orange:blue,paper,1.2));labels(x,col(r,0));
 return '越界 '+r.filter(hit).length+' / '+n+' 期　·　刚好等于界限 '+r.filter(a=>[a[1],a[2]].includes(a[3])).length+' 期';
},r=>ok(r.every(a=>a[1]<=a[2]),'下限不能大于上限'));
const part=(id,name,ask,keys,sig,set,n,m,hint,paint,check=r=>ok(sum(col(r))>0,'请提供非零合计'))=>add('构成与占比',id,name,ask,keys,sig,set,n,m,hint,paint,check);
const split=r=>ok(r.every(a=>sum(a.slice(1))>0),'每行合计都须大于零');
const prop=(r,i)=>sum(col(r,i))/sum(r.flatMap(a=>a.slice(1)));
const topShare=r=>{const a=by(r)[0];return '合计 '+N(sum(col(r)))+'　·　最大项 '+a[0]+' 占 '+P(a[1]/sum(col(r)))};
function side(r,{row,text,box},x=450){
 const total=sum(col(r));r.forEach(([a,b],i)=>{let y=row(i,r.length,52,404);box(x,y-12,14,14,palette[i]);text(x+24,y,a,17,ink,'start',500,108);text(690,y,N(b),17,ink,'end',500,87);text(798,y,P(b/total),18,ink,'end',600,91)});
}
part('donut','占比环','总量之中，哪一块更大？','分项 数量','sn','share',2,7,'各项互斥且覆盖全部，右侧保留每项原值和占比。',p=>{
 let {r,text,path}=p,total=sum(col(r)),start=0;side(r,p);
 r.forEach(([s,v],j)=>{let end=start+v*tau/total;if(v>0)path(arc(222,227,150,start,Math.min(end,start+tau-.000001)),'none',palette[j],55);start=end});
 text(222,213,'合计',17,muted,'middle');text(222,258,N(total),38,ink,'middle',650,218);return topShare(r);
});
part('waffle','百格分配','如果折算为一百份，各项各得多少？','分项 数量','sn','share',2,7,'只表示折算后的整格份数。先向下取整，余格按小数余量从大到小分配。',p=>{
 const {r,box}=p,total=sum(col(r)),raw=col(r).map(v=>100*v/total),num=raw.map(Math.floor),order=range(r.length).sort((a,b)=>(raw[b]-num[b])-(raw[a]-num[a]));
 order.slice(0,100-sum(num)).forEach(j=>num[j]++);let pos=0;
 num.forEach((n,i)=>range(n).forEach(()=>{box(46+37*(pos%10),41+37*Math.floor(pos/10),32,32,palette[i],3,r[i][0]+' · '+n+' 格');pos++}));
 side(r,p);return '100 格　·　按图例依次分配 '+num.join(' / ')+' 格';
});
function tile(nodes,x,y,w,h,paint){
 if(nodes.length===1){paint(nodes[0],x,y,w,h);return}
 let total=sum(col(nodes)),k=1,a=nodes[0][1];
 while(k<nodes.length-1&&Math.abs(total/2-a-nodes[k][1])<Math.abs(total/2-a))a+=nodes[k++][1];
 let q=a/total;
 if(w>=h){tile(nodes.slice(0,k),x,y,w*q,h,paint);tile(nodes.slice(k),x+w*q,y,w*(1-q),h,paint)}
 else{tile(nodes.slice(0,k),x,y,w,h*q,paint);tile(nodes.slice(k),x,y+h*q,w,h*(1-q),paint)}
}
part('treemap','矩形树图','有限空间中，各分区占多大面积？','分区 数量','sp','share',2,8,'矩形面积按原量比例分割。很小的分区不塞文字，请看右侧读数。',p=>{
 let {r,box,text}=p,z=by(r);tile(z,32,50,394,346,([s,v],x,y,w,h)=>{box(x,y,w,h,palette[z.findIndex(a=>a[0]===s)],0,s+' '+N(v));if(w>52&&h>32)text(x+w/2,y+h/2+6,s,17,paper,'middle',600,w-10)});side(z,p);return topShare(r)
});
part('stacked','数量堆叠','总量差异主要来自哪一部分？','对象 甲 乙 丙','snnn','mix',2,10,'三部分互斥、可加。每行右侧给出合计；长度尺从零开始。',({r,n,key,text,box,row})=>{
 const totals=r.map(a=>sum(a.slice(1))),hi=max(totals);key(['甲','乙','丙'].map((s,j)=>[s,palette[j]]));
 r.forEach(([s,...a],i)=>{let y=row(i,n),x=141;text(126,y+6,s,17,ink,'end',500,100);a.forEach((v,j)=>{let w=552*v/hi;box(x,y-12,w,24,palette[j]);if(w>52)text(x+w/2,y+5,N(v),15,paper,'middle',620,w-6);x+=w});text(796,y+6,N(totals[i]),17,ink,'end',620,85)});
 return '最高合计 '+N(hi)+'　·　最低 '+N(min(totals))+'　·　全部 '+N(sum(totals));
},split);
part('percentstack','等长结构条','去掉总量影响后，内部比例有什么不同？','组别 甲 乙 丙','snnn','mix',2,9,'每一行单独折算成 100%，右侧仍保留分母。',({r,n,key,text,box,row})=>{
 const shares=r.map(a=>a[1]/sum(a.slice(1)));key(['甲','乙','丙'].map((s,i)=>[s,palette[i]]));
 r.forEach(([s,...a],i)=>{let y=row(i,n),x=132,total=sum(a);text(119,y+6,s,17,ink,'end',500,94);a.forEach((v,j)=>{let w=548*v/total;box(x,y-14,w,28,palette[j]);if(w>45)text(x+w/2,y+5,P(v/total,0),15,paper,'middle',580,w-8);x+=w});text(799,y+6,'共 '+N(total),17,ink,'end',500,107)});
 return '甲类占比　最低 '+P(min(shares))+'　·　最高 '+P(max(shares))+'　·　合并后 '+P(prop(r,1));
},split);
part('marimekko','变宽结构图','群体大小和各自构成，怎样同时看？','组别 甲 乙 丙','snnn','mix',2,8,'列宽为该组占全部的比例，列内高度为分项在本组占比。面积才是分项对总体的贡献。',({r,n,key,text,box,line})=>{
 let totals=r.map(a=>sum(a.slice(1))),all=sum(totals),x=57;key(['甲','乙','丙'].map((s,i)=>[s,palette[i]]));
 r.forEach(([s,...a],i)=>{let w=727*totals[i]/all,y=83;
 a.forEach((v,j)=>{let h=284*v/totals[i];box(x,y,w,h,palette[j]);if(w>50&&h>21)text(x+w/2,y+h/2+5,P(v/totals[i],0),15,paper,'middle',600,w-7);y+=h});
 line(x,83,x,367,paper,1.1);text(x+w/2,400,s,17,ink,'middle',500,w*.89);x+=w});
 return '合计 '+N(all)+'　·　占比最高的组 '+r[totals.indexOf(max(totals))][0]+' 占 '+P(max(totals)/all);
},r=>{split(r);ok(min(r.map(a=>sum(a.slice(1))))/sum(r.flatMap(a=>a.slice(1)))>=.045,'最窄列低于总量 4.5%，请改用等长结构条')});
part('likert','意见分歧图','正负意见抵消后，还剩多大分歧？','项目 反对 中立 支持','siii','mix',2,9,'中立票左右各分一半，以中心线对齐。右侧为支持率减反对率，单位为百分点。',({r,n,row,key,text,box,line})=>{
 key([['反对',orange],['中立',pale],['支持',blue]]);
 const d=[];r.forEach(([s,a,b,c],i)=>{const t=a+b+c,y=row(i,n),w=270/t,net=100*(c-a)/t;
 text(123,y+6,s,17,ink,'end',500,98);box(400-(a+b/2)*w,y-11,a*w,22,orange);box(400-b/2*w,y-11,b*w,22,pale);box(400+b/2*w,y-11,c*w,22,blue);
 text(798,y+5,D(net)+' pp',16,ink,'end',560,118);d.push(net)});
 line(400,59,400,406,ink,1.4);return '净支持为正 '+d.filter(v=>v>0).length+' 项　·　净支持范围 '+N(min(d),1)+' 至 '+N(max(d),1)+' 个百分点';
},split);
part('stream','堆叠面积','总量和内部结构如何随时间改变？','时期 甲 乙 丙','snnn','series3',3,24,'共用零基线，色带厚度为各项原值。按时间顺序输入，不自动补缺。',({r,n,key,scale,labels,trace,path})=>{
 let z=r.map(a=>sum(a.slice(1))),x=xs(n),y=scale(z);
 key(['甲','乙','丙'].map((s,j)=>[s,palette[j]]));
 for(let j=0;j<3;j++){const pts=k=>r.map((a,i)=>[x(i),y(sum(a.slice(1,1+k)))]);path(trace([...pts(j),...pts(j+1).reverse()])+'Z',palette[j],paper,1)}
 labels(x,col(r,0));return '首期合计 '+N(z[0])+'　·　末期合计 '+N(z.at(-1))+'　·　相差 '+D(z.at(-1)-z[0]);
},split);
part('sunburst','双层旭日','总盘拆到分区后，每个区内部如何划分？','分区 甲 乙 丙','snnn','mix',2,7,'内环颜色识别分区，外环沿顺时针由深至浅依次为甲、乙、丙。两层共用角度尺度。',p=>{
 let {r,n,path,text}=p,z=r.map(([s,...v])=>[s,sum(v)]),all=sum(col(z)),a=0;side(z,p);
 r.forEach(([s,...vs],i)=>{let end=a+tau*sum(vs)/all;
 path(arc(213,218,103,a,end),'none',palette[i],54);
 vs.forEach((v,j)=>{if(v>0){let b=a+tau*v/all;path(arc(213,218,158,a,b),'none',palette[i]+['ff','ad','55'][j],47,s+' '+['甲','乙','丙'][j]+' '+N(v));a=b}});
 });text(213,226,N(all),27,ink,'middle',600,135);return '总体结构　甲 '+P(prop(r,1))+'　·　乙 '+P(prop(r,2))+'　·　丙 '+P(prop(r,3));
},split);
const dist=(id,name,ask,set,hint,paint,check=()=>{})=>add('分布与区间',id,name,ask,set==='sample'?'编号 观测值':set==='interval'?'对象 估计 下界 上界':'组别 观测值',set==='interval'?'svvv':'sv',set,set==='grouped'?6:set==='interval'?2:5,set==='interval'?10:150,hint,paint,r=>{if(set==='grouped'){const g=group(r);ok(g.length>=2&&g.length<=6&&g.every(a=>a[1].length>=3),'需要 2 至 6 组，每组至少 3 个观测')}check(r)});
const group=r=>Array.from(new Set(col(r,0))).map(k=>[k,col(r.filter(a=>a[0]===k))]);
const bins=(v,lo=min(v),hi=max(v),n=9)=>{
 let q=range(n).map(()=>0);ok(hi>lo,'全部数值相同，请换图查看原值');
 v.forEach(a=>q[Math.min(n-1,Math.floor((a-lo)/(hi-lo)*n))]++);return q;
};
const ticks=({text,line},lo,hi,x0=102,x1=765,y=382)=>{line(x0,y,x1,y,grid,1.4);
 range(6).forEach(i=>{const x=x0+(x1-x0)*i/5;line(x,y,x,y+5,muted);text(x,y+24,N(lo+i*(hi-lo)/5),15,muted,'middle',500,97)})};
const sampleStats=v=>'样本 '+v.length+'　·　中位数 '+N(quant(v,.5))+'　·　90 分位数 '+N(quant(v,.9));
dist('histogram','等宽直方图','数据最集中在哪个区间？','sample','横轴为等宽区间，纵轴为样本数。左闭右开，最后一档含右端点。',p=>{
 let {r,text,scale,box}=p,v=col(r),d=bins(v, min(v),max(v),10),y=scale(d,382,77);text(32,36,'观测数',17,muted);
 d.forEach((a,i)=>{box(102+i*66.3,y(a),64.3,y(0)-y(a),a===max(d)?orange:blue);text(134+i*66.3,y(a)-10,a,16,ink,'middle')});
 ticks(p,min(v),max(v));return sampleStats(v);
});
dist('ecdf','经验累计分布','给定时限覆盖多少观测？','sample','阶梯高度表示小于或等于横轴值的样本占比；相同值一次累加。',p=>{
 let{r,path,trace,text,line}=p,v=col(r).sort((a,b)=>a-b),x=span(v,102,765),last=0,pts=[[102,380]];
 ok(min(v)!==max(v),'请提供至少两个不同的观测值');
 for(const a of new Set(v)){pts.push([x(a),380-last*308]);last=(v.lastIndexOf(a)+1)/v.length;pts.push([x(a),380-last*308])}
 range(5).forEach(i=>text(88,386-i*77,P(i/4),15,muted,'end'));
 line(102,226,765,226,orange,1.3,'4 5');path(trace(pts),'none',blue,3.3);ticks(p,min(v),max(v));return sampleStats(v);
});
dist('box','箱线与离群点','组间中位数与长尾差多远？','grouped','箱体为一、三分位数。须线延伸到 1.5 倍四分位距以内最远观测，其余逐点标出。',p=>{
 const {r,row,line,text,box,dot}=p,g=group(r),v=col(r),x=span(v,161,741);
 g.forEach(([s,a],i)=>{let y=row(i,g.length,32,365),q=quant(a,.25),b=quant(a,.75),m=quant(a,.5),d=1.5*(b-q),v=a.filter(z=>z>=q-d&&z<=b+d);
 text(133,y+5,s+' · '+a.length,16,ink,'end',550,110);line(x(min(v)),y,x(max(v)),y,ink,2);
 for(let o of [min(v),max(v)])line(x(o),y-10,x(o),y+10,ink,2);
 box(x(q),y-15,x(b)-x(q),30,'#88bdcc');line(x(m),y-15,x(m),y+15,ink,4);
 a.filter(z=>z<q-d||z>b+d).forEach(z=>dot(x(z),y,4,orange,paper,1,z));
 });
 ticks(p,min(v),max(v),161,741);return '共 '+g.length+' 组　·　'+sampleStats(v);
},r=>ok(min(col(r))<max(col(r)),'观测值无差异'));
dist('beeswarm','蜂群点阵','单个观测如何聚集，会不会被平均数遮住？','grouped','每点是一条观测。横坐标不扰动，纵向避让仅为显示密集区域。',p=>{
 let {r,row,line,text,dot}=p,g=group(r),v=col(r),x=span(v,150,770);
 ok(min(v)!==max(v),'观测值无差异');
 g.forEach(([s,a],i)=>{let y=row(i,g.length,27,360),placed=[];text(122,y+6,s,17,ink,'end',500,105);line(143,y,780,y,pale,1.1);
 a.sort((a,b)=>a-b).forEach(v=>{let h=x(v),k=range(40).map(j=>Math.ceil(j/2)*(j%2?1:-1)*10.5).find(d=>placed.every(([u,w])=>Math.hypot(u-h,w-d)>10));
 ok(k!==undefined&&Math.abs(k)<154/g.length,'同值点过密，请改用箱线图');placed.push([h,k]);dot(h,y+k,4.9,palette[i],paper,.65,s+' '+v)})});
 ticks(p,min(v),max(v),150,770);return sampleStats(v);
});
dist('ridgeline','分组频率山脊','多个群体的高峰是否移位？','grouped','各组共用十个等宽区间，高度表示组内样本占比；连接分箱中点，不作密度估计。',p=>{
 let {r,text,line,path,trace}=p,g=group(r),v=col(r),q=g.map(([k,a])=>bins(a,min(v),max(v),10).map(n=>n/a.length)),hi=max(q.flat());
 q.forEach((a,i)=>{let y=24+(i+1)*331/g.length;line(148,y,782,y,grid);text(127,y-9,g[i][0],16,ink,'end',500,110);
 path(trace([[151,y],...a.map((v,j)=>[151+(j+.5)*62.5,y-298/g.length*v/hi]),[776,y]])+'Z',palette[i]+'42',palette[i],2.4)});
 ticks(p,min(v),max(v),151,776);return '单一区间最高占比 '+P(hi)+'　·　'+g.length+' 组共 '+v.length+' 个观测';
});
dist('forest','区间森林图','哪些估计区间穿过零线？','interval','水平线为给定估计区间，圆点为估计值。包含零不意味着没有变化。',({r,n,row,text,line,dot})=>{
 const a=[0,...r.flatMap(q=>q.slice(1))],x=span(a,149,574),cross=r.filter(q=>q[2]<=0&&q[3]>=0);
 line(x(0),53,x(0),406,orange,1.4,'4 3');text(x(0),38,'0',16,orange,'middle');text(795,38,'估计　[下界, 上界]',16,muted,'end');
 r.forEach(([s,v,l,h],i)=>{const y=row(i,n),f=l<=0&&h>=0?muted:blue;text(124,y+6,s,17,ink,'end',500,104);line(x(l),y,x(h),y,f,3);
 [l,h].forEach(a=>line(x(a),y-7,x(a),y+7,f,2));dot(x(v),y,7.5,f,paper,1.5);text(798,y+5,N(v)+'　['+N(l)+', '+N(h)+']',16,ink,'end',550,200)});
 return '共 '+n+' 个区间　·　含零 '+cross.length+' 个　·　全在零线上方 '+r.filter(a=>a[2]>0).length+' 个';
},r=>ok(r.every(([s,v,l,h])=>l<=v&&v<=h),'估计值须位于下界和上界之间'));
dist('lorenz','累计集中曲线','排在前面的低值样本合计占多少？','sample','按值升序排列。横轴累计样本比例，纵轴累计数量比例。对角线代表均分。',({r,n,text,path,line,trace})=>{
 const v=col(r).sort((a,b)=>a-b),total=sum(v),x=i=>125+602*i/n,y=v=>372-v*305;
 let pts=[[125,372]],cum=0;v.forEach((a,i)=>{cum+=a;pts.push([x(i+1),y(cum/total)])});
 range(5).forEach(i=>{text(108,y(i/4)+5,P(i/4),15,muted,'end');text(x(n*i/4),401,P(i/4),15,muted,'middle')});
 path(trace(pts)+'Z','#d5e6e7');line(125,372,727,67,muted,1.5,'5 4');path(trace(pts),'none',blue,3.5);
 const g=2*sum(v.map((a,i)=>(i+1)*a))/(n*total)-(n+1)/n;
 return '样本 '+n+'　·　基尼系数 '+N(g,3)+'　·　最大 '+Math.ceil(n/10)+' 项占 '+P(sum(v.slice(-Math.ceil(n/10)))/total);
},r=>{ok(min(col(r))>=0&&sum(col(r))>0,'需要非负数且合计为正')});
const mat=(id,name,ask,hint,draw)=>add('分布与区间',id,name,ask,'对象 一 二 三 四 五 六','snnnnnn','heat',2,8,hint,draw);
mat('heatmap','单元热图','哪个位置出现最高值？','所有格子使用同一数值尺度，颜色越深数值越高。',({r,n,text,box})=>{
 let v=r.flatMap(a=>a.slice(1)),x=span(v,0,1);
 range(6).forEach(i=>text(186+i*109,41,['一','二','三','四','五','六'][i],16,muted,'middle'));
 r.forEach(([s,...a],i)=>{let y=58+351*(i+.5)/n;text(119,y+5,s,16,ink,'end',500,97);
 a.forEach((q,j)=>{let shade=x(q);box(133+j*109,y-171/n,106,342/n,shade<.2?'#e9f1f4':shade<.4?'#bad8e0':shade<.6?'#79bac7':shade<.8?'#327695':'#10476e');text(186+j*109,y+6,N(q),16,shade>=.6?paper:ink,'middle',560,92)})});
 return n*6+' 个单元　·　最小 '+N(min(v))+'　·　最大 '+N(max(v));
});
mat('matrix-totals','边际总量矩阵','格子之外，哪行哪列的总量最大？','圆面积为单元数值。右侧汇总每行，顶部汇总每列。只适用可加数据。',({r,n,text,box,dot})=>{
 const totals=r.map(d=>sum(d.slice(1))),cols=range(6).map(j=>sum(col(r,j+1))),hi=max(r.flatMap(d=>d.slice(1)))||1,h=299/n;
 text(760,66,'行合计',16,muted,'middle');
 cols.forEach((a,j)=>{let x=155+j*77,w=44*a/(max(cols)||1);box(x-17,63-w,34,w,cyan);text(x,84,N(a),14,ink,'middle',500,69);text(x,410,j+1,16,muted,'middle')});
 r.forEach(([s,...a],i)=>{let y=94+h*(i+.5);text(111,y+5,s,16,ink,'end',500,96);a.forEach((v,j)=>dot(155+j*77,y,Math.min(22,h*.43)*Math.sqrt(v/hi),blue,'none',0,s+' 第 '+(j+1)+' 期：'+v));
 box(598,y-9,106*totals[i]/(max(totals)||1),18,cyan);text(795,y+5,N(totals[i]),16,ink,'end',600,80)});
 return '全表合计 '+N(sum(cols))+'　·　行合计最大 '+N(max(totals))+'　·　列合计最大 '+N(max(cols));
});
const rel=(id,name,ask,cols,sig,set,n,m,hint,paint,check)=>add('关系与权衡',id,name,ask,cols,sig,set,n,m,hint,paint,check);
function corr(a,b){
 const m=avg(a),n=avg(b),s=sum(a.map((v,i)=>(v-m)*(b[i]-n))),vx=sum(a.map(v=>(v-m)**2)),vy=sum(b.map(v=>(v-n)**2));
 ok(vx>0&&vy>0,'至少一个维度没有变化，无法计算相关系数');
 return {value:s/Math.sqrt(vx*vy),slope:s/vx,intercept:n-s/vx*m};
}
function xy(p,m=0){
 const {r,text,line}=p,a=col(r),b=col(r,2),xm=max(a)||1,ym=max(b)||1;
 const x=v=>110+v/xm*(636-m),y=v=>366-v/ym*(260-m);
 line(110,366,758-m,366);line(110,82+m,110,366);
 for(const i of [0,.25,.5,.75,1]){text(x(i*xm),392,N(i*xm),15,muted,'middle',500,90);text(88,y(i*ym)+5,N(i*ym),15,muted,'end',500,70)}
 text(792,391,'X',16,ink);text(91,76,'Y',16,ink,'end');return {x,y,a,b}
}
rel('scatter','配对散点图','两个观测量是否同步变化？','对象 X Y','snn','points',3,100,'一行对应一个对象；相同坐标可能重叠。Pearson 相关系数仅描述线性关系。',p=>{
 const {r,n,dot,text}=p,{x,y,a,b}=xy(p),c=corr(a,b);text(33,38,'同一批对象　/　X 与 Y',17,muted);
 r.forEach(([s,u,v])=>dot(x(u),y(v),n<25?9:5,blue+'c0',paper,1,s+' '+u+' / '+v));
 return n+' 个对象　·　相关系数 '+N(c.value,3)+'　·　不代表因果';
});
rel('bubble','三变量气泡','相似位置的点，规模是否相同？','对象 X Y 规模','snnp','cloud',3,42,'圆心给出 X 和 Y，面积按规模成比例缩放。重叠对象请在明细中核对。',p=>{
 const {r,n,dot,text}=p,{x,y}=xy(p),hi=max(col(r,3));
 text(32,37,'圆面积 = 规模',17,muted);text(798,37,'最大规模 '+N(hi),17,blue,'end');
 by(r,3).forEach(([s,u,v,z])=>dot(x(u),y(v),Math.sqrt(z/hi)*31,cyan+'8a',blue,1.5,s+' '+u+' / '+v+' / '+z));
 return '对象 '+n+'　·　规模合计 '+N(sum(col(r,3)))+'　·　最大项 '+by(r,3)[0][0];
});
rel('quadrant-layered','中位分区','哪些对象在两个指标上都不低于中位数？','对象 X Y 规模','snnp','cloud',3,60,'阈值取各维度样本中位数，等于阈值也算入右侧或上侧。面积表示规模。',p=>{
 const {r,n,dot,key,line}=p,{x,y,a,b}=xy(p),u=quant(a,.5),v=quant(b,.5),hi=max(col(r,3)),q=r.filter(d=>d[1]>=u&&d[2]>=v);
 key([['同时达到中位数',blue],['其余对象',grid]]);
 line(x(u),90,x(u),366,orange,1.6,'4 4');line(110,y(v),746,y(v),orange,1.6,'4 4');
 by(r,3).forEach(([s,i,j,w])=>dot(x(i),y(j),Math.sqrt(w/hi)*19,i>=u&&j>=v?blue:grid,paper,1.2,s+' '+i+' / '+j+' / '+w));
 return 'X 中位数 '+N(u)+'　·　Y 中位数 '+N(v)+'　·　双达标 '+q.length+' / '+n;
});
rel('regression-marginal','拟合与边际分布','整体斜率和两个单独分布是否一致？','对象 X Y','snn','points',4,120,'最小二乘直线仅绘制在观测范围内。上方与右侧是各维度等宽频数分布。',p=>{
 const {r,text,box,dot,line}=p,{x,y,a,b}=xy(p,36),c=corr(a,b),A=bins(a,0,max(a),10),B=bins(b,0,max(b),10);
 A.forEach((v,i)=>{let h=31*v/max(A);box(110+i*60,91-h,57,h,grid)});
 B.forEach((v,i)=>box(735,366-(i+1)*22.4,56*v/max(B),20.4,grid));
 r.forEach(([s,u,v])=>dot(x(u),y(v),6.7,blue+'ce',paper,1.1,s+' '+u+' / '+v));
 const f=v=>v*c.slope+c.intercept,l=min(a),h=max(a);
 let pts=[l,h];if(c.slope!==0)for(let k of [0,max(b)]){let x=(k-c.intercept)/c.slope;if(x>l&&x<h)pts.push(x)}
 pts=pts.filter(q=>f(q)>=-1e-6&&f(q)<=max(b)+1e-6).sort((a,b)=>a-b);
 ok(pts.length>=2,'当前数值跨度超出拟合显示范围');line(x(pts[0]),y(f(pts[0])),x(pts.at(-1)),y(f(pts.at(-1))),orange,2.6);
 text(33,35,'线性拟合　/　每轴 10 档频数',16,muted);return '斜率 '+N(c.slope,3)+'　·　截距 '+N(c.intercept,3)+'　·　R² '+N(c.value**2,3);
});
rel('connected-scatter','时序路径散点','两个量如何沿同一条时间路径移动？','时期 X Y','snn','seqpair',3,20,'按行顺序相连。编号 1 为起点，橙色为末点。坐标不是时间。',p=>{
 const {r,n,text,path,trace,dot}=p,{x,y}=xy(p),pts=r.map(d=>[x(d[1]),y(d[2])]);
 text(33,40,r[0][0]+' → '+r.at(-1)[0],17,muted);path(trace(pts),'none',cyan,2.7);
 pts.forEach(([u,v],i)=>{dot(u,v,12,i===n-1?orange:blue,paper,1.3);text(u,v+5,i+1,14,paper,'middle',600)});
 return '首末变化　X '+D(r.at(-1)[1]-r[0][1])+'　·　Y '+D(r.at(-1)[2]-r[0][2]);
});
const dims=['甲','乙','丙','丁','戊'];
rel('parallel-coordinates','平行坐标','同一对象的多项读数在哪里相互牵制？','对象 甲 乙 丙 丁 戊','srrrrr','profile',2,7,'五维均使用 0–100 尺度。按原值连线，不计算综合得分。',p=>{
 const {r,n,key,text,line}=p,x=i=>122+610*i/4,y=v=>369-v*2.64;
 key(r.map((d,j)=>[d[0],palette[j]]));dims.forEach((s,j)=>{text(x(j),402,s,18,ink,'middle');line(x(j),y(0),x(j),y(100),grid,1.2)});
 [0,25,50,75,100].forEach(v=>text(96,y(v)+6,v,16,muted,'end'));
 r.forEach(([s,...a],i)=>stroke(p,a.map((v,j)=>[x(j),y(v)]),palette[i],2.7));
 const a=dims.map((s,j)=>max(col(r,j+1))-min(col(r,j+1)));return '对象间极差最大：'+dims[a.indexOf(max(a))]+'　·　相差 '+N(max(a));
});
rel('radar','双对象雷达','两种方案各自在哪些维度有优势？','维度 甲 乙','srr','points',3,10,'各轴均为 0–100，朝外为高。请比较单轴得分，不比较多边形面积。',p=>{
 const {r,n,path,line,trace,text}=p,point=(i,v)=>spot(272,220,1.55*v,tau*i/n);
 [25,50,75,100].forEach(v=>path(trace(range(n).map(i=>point(i,v)))+'Z','none',pale,1.3));
 r.forEach(([s,a,b],i)=>{line(272,220,...point(i,100),grid);text(...point(i,120),s,15,ink,'middle',550,86)});
 [1,2].forEach((k,i)=>path(trace(col(r,k).map((v,j)=>point(j,v)))+'Z',palette[i]+'20',palette[i],3));
 text(530,43,'维度',16,ink);text(695,43,'甲',16,blue,'end');text(787,43,'乙',16,cyan,'end');r.forEach(([s,a,b],i)=>{let y=74+327*i/n;text(530,y,s,16,ink,'start',500,96);text(695,y,N(a),16,blue,'end');text(787,y,N(b),16,cyan,'end')});
 return '甲占优 '+r.filter(d=>d[1]>d[2]).length+' 维　·　乙占优 '+r.filter(d=>d[1]<d[2]).length+' 维　·　共 '+n+' 维';
});
rel('correlation','相关系数矩阵','多项指标中，哪一对变化最同步？','对象 甲 乙 丙 丁 戊','svvvvv','profile',4,120,'对同一批完整观测计算 Pearson 相关系数。小样本结果只作探索，不解释因果。',({r,n,text,box})=>{
 const q=[];dims.forEach((s,i)=>{text(172+i*117,44,s,17,ink,'middle');text(89,104+i*69,s,18,ink,'end');
 dims.forEach((l,j)=>{let v=corr(col(r,i+1),col(r,j+1)).value; if(i<j)q.push([s+' / '+l,v]);
 box(115+j*117,65+i*69,114,66,(v>=0?blue:orange)+Math.round(255*Math.abs(v)).toString(16).padStart(2,'0'));
 text(172+j*117,104+i*69,N(v,2),17,Math.abs(v)>.65?paper:ink,'middle',570)})});
 q.sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));return '样本 '+n+'　·　绝对相关最高 '+q[0][0]+'　·　r = '+N(q[0][1],3);
});
rel('scatter-matrix','两两散点矩阵','一组多维数据的变量关系是否由个别点驱动？','对象 甲 乙 丙 丁 戊','svvvvv','profile',4,60,'列为横轴，行为纵轴；每个变量都按自身样本最小到最大缩放。对角线列示范围。',({r,n,text,dot,box})=>{
 const arr=dims.map((a,i)=>col(r,i+1));
 dims.forEach((s,i)=>{text(70,101+i*69,s,16,ink,'end');text(159+i*139,42,s,16,ink,'middle');
 dims.forEach((z,j)=>{let l=93+139*j,t=60+69*i;box(l,t,131,64,i===j?pale:'#f0f5f5');
 if(i===j){text(l+65,t+37,N(min(arr[i]))+'–'+N(max(arr[i])),15,ink,'middle',560,114);return}
 const x=span(arr[j],l+8,l+123),y=span(arr[i],t+57,t+7);r.forEach(d=>dot(x(d[j+1]),y(d[i+1]),n<15?4:2.6,j>i?blue:cyan,'none',0,d[0]+' '+d[j+1]+' / '+d[i+1]))})});
 return '同一批 '+n+' 个对象　·　5 个维度　·　10 对关系';
});
S('sets','人','份',[[1,0,0,65],[0,1,0,48],[0,0,1,52],[1,1,0,36],[0,1,1,27],[1,0,1,14],[1,1,1,21]],[[1,1,1,15],[0,0,1,34],[1,0,1,17],[0,1,0,8],[0,1,1,47]]);
rel('set-intersections','集合交集图','单项与组合分别覆盖多少对象？','甲 乙 丙 独立数','iiii','sets',2,7,'前三列用 0 或 1 标记是否属于该组。每一列是一种互斥组合，未输入的组合不计数。',({r,n,text,dot,line,box})=>{
 let z=by(r,3),hi=max(col(z,3))||1,x=i=>140+635*(i+.5)/n;
 line(135,243,782,243,grid,1.3);['甲','乙','丙'].forEach((s,j)=>text(118,295+j*48,s,18,muted,'end'));
 z.forEach((a,i)=>{let h=a[3]*174/hi,y=243-h,d=a.slice(0,3);box(x(i)-137/n,y,274/n,h,i===0?orange:blue);text(x(i),y-12,N(a[3]),17,ink,'middle',600,561/n);
 line(x(i),289+d.indexOf(1)*48,x(i),289+d.lastIndexOf(1)*48,ink,3);d.forEach((v,j)=>dot(x(i),289+48*j,8,v?ink:pale))});
 return '已列组合 '+n+' 种　·　总数 '+N(sum(col(r,3)))+'　·　涉及多组 '+N(sum(r.filter(a=>sum(a.slice(0,3))>1).map(a=>a[3])));
},r=>{ok(r.every(a=>a.slice(0,3).every(v=>v===0||v===1)&&sum(a.slice(0,3))>0),'前三列只能填 0 或 1，且至少一列为 1');ok(new Set(r.map(a=>a.slice(0,3).join(''))).size===r.length,'组合不可重复')});
const flow=(id,name,ask,cols,sig,set,n,m,hint,paint,check)=>add('流程与迁移',id,name,ask,cols,sig,set,n,m,hint,paint,check);
const flows=r=>{split(r);ok(sum(r.flatMap(d=>d.slice(1)))>0,'至少一个流量应为正')};
S('pairs-cross','家','家',[[41,17,17,45]],[[41,13,17,29]]);
flow('store-transition','达标进出账','前后两期都达标的，还是同一批店吗？','连续达标 新达标 跌出 连续未达','iiii','pairs-cross',1,1,'四类互斥，只能用同一批门店和相同达标口径。灰蓝表示状态未变，蓝色新达标，红色跌出。',({r,text,path,box,line,unit})=>{
 const [stay,up,down,below]=r[0],before=stay+down,after=stay+up,total=sum(r[0]),q=224/total;
 const cap=(x,a,b,l)=>{text(x,32,a,17,muted,l);text(x,82,N(b),44,ink,l,620,200)};
 cap(167,'上期达标',before,'start');cap(673,'本期达标',after,'end');
 text(420,57,'净变化  '+D(up-down)+' '+unit,21,up===down?ink:up>down?blue:orange,'middle',640,242);
 const band=(name,count,a,b,fill)=>{
  const h=q*count;if(h===0)return;
  path('M167 '+a+' C386 '+a+' 454 '+b+' 673 '+b+'v'+h+' C454 '+(b+h)+' 386 '+(a+h)+' 167 '+(a+h)+'Z',fill,'none',0,name+' '+N(count));
 };
 const top=111,end=top+224+28;
 band('连续达标',stay,top,top,'#b4cdd8');
 band('连续未达',below,end-below*q,end-below*q,'#d6e3e8');
 band('跌出',down,top+stay*q,top+after*q+28,orange+'da');
 band('新达标',up,top+before*q+28,top+stay*q,blue+'de');
 for(const [x,pass] of [[158,before],[673,after]]){
  box(x,top,9,pass*q,ink);box(x,top+pass*q+28,9,(total-pass)*q,muted);
 }
 const tag=(x,y,k,v,f,a)=>{text(x,y,k,17,f,a,500,125);text(x,y+31,N(v),25,f,a,660,125)};
 tag(131,141,'连续达标',stay,ink,'end');tag(131,286,'跌出',down,orange,'end');
 tag(708,141,'新达标',up,blue,'start');tag(708,286,'连续未达',below,muted,'start');
 text(167,401,'未达标 '+N(total-before),18,muted);text(673,401,'未达标 '+N(total-after),18,muted,'end');
 return '固定 '+N(total)+' '+unit+'　·　达标 '+N(before)+' → '+N(after)+'　·　新达标 '+N(up)+' − 跌出 '+N(down)+' = '+D(up-down);
},r=>ok(sum(r[0])>0,'固定样本总计须大于零'));
flow('sankey','三态流带','同一批对象，期初到期末流向哪里？','原状态 到状态一 到状态二 到状态三','siii','flow',3,3,'首列同时规定两期状态顺序。三列数量是去向，带宽按人数或件数等比缩放。',({r,text,path,box})=>{
 const l=r.map(a=>sum(a.slice(1))),h=[1,2,3].map(i=>sum(col(r,i))),total=sum(l),w=310/total;
 const pos=(a,i)=>56+i*20+sum(a.slice(0,i))*w;
 const routes=[];
 text(126,30,'期初',16,muted,'end');text(719,30,'期末',16,muted);
 r.forEach(([s,...a],i)=>{
 const y=pos(l,i),z=pos(h,i);
 for(const [q,u,t,b,d] of [[y,128,l[i],140,'end'],[z,712,h[i],690,'start']]){
 box(b,q,10,t*w,ink);text(u,q+t*w/2+6,s+' '+N(t),16,ink,d,600,114)}
 a.forEach((v,j)=>{if(v===0)return;
 let p=y+sum(a.slice(0,j))*w,q=pos(h,j)+sum(col(r.slice(0,i),j+1))*w,k=v*w;
 routes.push([v,()=>path('M150 '+p+' C361 '+p+',479 '+q+',690 '+q+' v'+k+' C479 '+(q+k)+',361 '+(p+k)+',150 '+(p+k)+' Z',i===j?'#c4d7dd':palette[i]+'bc','none',0,s+' → '+r[j][0]+' '+N(v))])});
 });
 routes.sort((a,b)=>b[0]-a[0]).forEach(a=>a[1]());
 return '共 '+N(total)+'　·　留在原状态 '+N(sum(r.map((a,i)=>a[i+1])))+'　·　发生迁移 '+N(total-sum(r.map((a,i)=>a[i+1])));
},r=>{flows(r);let t=sum(r.flatMap(a=>a.slice(1)));ok(min([...r.map(a=>sum(a.slice(1))),...[1,2,3].map(j=>sum(col(r,j)))])>=.04*t,'状态规模太小，请使用迁移矩阵')});
flow('migration-matrix','行归一迁移矩阵','从每个原状态出发，有多少比例留在原位？','原状态 到状态一 到状态二 到状态三','siii','flow',3,3,'列顺序沿用首列的状态顺序。每一行使用原状态总量作分母；对角线表示留存。',({r,text,box})=>{
 let total=0,stay=0;text(40,44,'期初 → 期末',16,muted);text(793,44,'期初总量',16,muted,'end');
 r.forEach(([s,...a],i)=>{let y=71+i*114,h=sum(a);total+=h;stay+=a[i];text(140,y+56,s,17,ink,'end',500,115);text(246+170*i,44,s,17,ink,'middle',500,151);
 a.forEach((v,j)=>{let x=163+170*j,f=v/h;box(x,y,166,109,(i===j?blue:cyan)+Math.round(26+216*f).toString(16).padStart(2,'0'));text(x+83,y+51,P(f),24,f>.64?paper:ink,'middle',620);text(x+83,y+78,N(v),15,f>.64?paper:ink,'middle')});text(793,y+55,N(h),19,ink,'end',580,103)});
 return '不变比例 '+P(stay/total)+'　·　迁移比例 '+P(1-stay/total)+'　·　同批对象 '+N(total);
},flows);
S('stages','人','件',[['到访',1720],['咨询',1210],['预约',737],['到场',510],['完成',408]],[['提交',840],['初审',760],['复核',525],['入档',452]]);
flow('funnel','同批转化漏斗','从哪一步开始流失最多？','阶段 到达数','si','stages',3,8,'同一批对象连续筛选，后一阶段是前一阶段的子集。右侧比较到达上一阶段后的转化率。',({r,n,row,text,box})=>{
 const top=r[0][1],loss=[];text(594,36,'到达数',16,muted,'end');text(792,36,'环节转化',16,muted,'end');
 r.forEach(([s,v],i)=>{const y=row(i,n,55),w=v/top*406;box(358-w/2,y-130/n,w,260/n,i===0?blue:cyan);text(129,y+6,s,17,ink,'end',500,111);text(657,y+6,N(v),17,ink,'end',600,88);
 if(i)loss.push(r[i-1][1]-v);text(792,y+6,i&&r[i-1][1]>0?P(v/r[i-1][1]):'—',18,ink,'end')});
 return '全程转化 '+P(r.at(-1)[1]/top)+'　·　最大一步流失 '+N(max(loss))+'　·　出现在进入「'+r[loss.indexOf(max(loss))+1][0]+'」时';
},r=>ok(r[0][1]>0&&r.every((a,i)=>!i||a[1]<=r[i-1][1]),'同批漏斗首项必须为正，数量不得回升'));
const cohort=(id,name,ask,hint,paint)=>flow(id,name,ask,'起始批 首期 第1期 第2期 第3期 第4期 第5期','siooooo','ret',2,6,hint,paint,r=>{assertPositive(r);
 ok(r.every(a=>a.slice(2).every((v,i)=>v===null||(a[i+1]!==null&&v<=a[1]))),'成熟期人数不能超过首期，未成熟的尾部连续填 null');
 ok(r.some(a=>a[2]!==null),'缺少后续观察')});
cohort('cohort-triangle','批次留存三角','同一观察期内，哪一批留存最高？','每期以各自首期数作分母，未成熟的尾部填 null。真实零值仍显示为 0%。',({r,n,row,text,box})=>{
 range(6).forEach(j=>text(162+j*113,40,j?'第 '+j+' 期':'首期',16,muted,'middle'));
 r.forEach(([s,v,...a],i)=>{let y=row(i,n,57);text(91,y+5,s,17,ink,'end',500,74);text(162,y+6,N(v),16,ink,'middle',600,95);
 a.forEach((q,j)=>{const x=275+113*j;if(q===null){text(x,y+5,'—',16,grid,'middle');return}
 let f=q/v;box(x-54,y-161/n,108,322/n,blue+Math.round(23+228*f).toString(16).padStart(2,'0'));text(x,y+6,P(f),18,f>.64?paper:ink,'middle',600)})});
 return '首期合计 '+N(sum(col(r)))+'　·　首期后第 1 期加权留存 '+P(sum(col(r,2))/sum(r.filter(a=>a[2]!==null).map(a=>a[1])));
});
cohort('retention-curves','留存曲线','随观察期推进，批次差异是否扩大？','只连接已有观察值，不把未成熟期画成零。每批人数可在后续观察期回升。',p=>{
 const {r,n,text,key,line}=p,x=i=>110+i*131,y=f=>379-283*f;
 key(r.map((a,i)=>[a[0],palette[i]]));range(5).forEach(j=>text(90,y(j/4)+6,P(j/4),16,muted,'end'));
 range(6).forEach(j=>text(x(j),406,j?'第 '+j+' 期':'首期',16,muted,'middle'));
 r.forEach(([s,v,...a],i)=>stroke(p,[v,...a].filter(n=>n!==null).map((q,j)=>[x(j),y(q/v)]),palette[i],3.3));
 const mature=r.filter(a=>a[2]!==null),k=min(mature.map(a=>a.filter(v=>v!==null).length-2)),z=mature.map(a=>a[k+1]/a[1]);return '已回访 '+mature.length+' 批　·　共同成熟第 '+k+' 期　·　留存范围 '+P(min(z))+' – '+P(max(z));
});
S('backlog','件','单',K([[62,54],[43,51],[90,76],[82,65],[69,72],[53,46],[42,47],[73,48]]),K([[270,224],[158,185],[210,172],[184,167],[235,223],[195,257]],'周'));
flow('work-backlog','新增与消化','哪几期的新增超过处理能力？','时期 新增 完成','sii','backlog',3,16,'新增在上、完成在下，长度均为原量。下方为完成量，按正数标示。',({r,n,text,line,key,box,labels})=>{
 const w=693/n,x=i=>90+w*(i+.5),hi=max(r.flatMap(a=>a.slice(1)))||1;
 key([['新增',orange],['完成',blue]]);line(88,220,782,220,ink,1.5);
 r.forEach(([s,a,b],i)=>{let p=123*a/hi,q=123*b/hi;box(x(i)-w*.31,220-p,w*.62,p,orange);box(x(i)-w*.31,221,w*.62,q,blue);text(x(i),210-p,N(a),15,orange,'middle',560,w-3);text(x(i),241+q,N(b),15,blue,'middle',560,w-3)});labels(x,col(r,0));
 return '净新增 '+D(sum(col(r))-sum(col(r,2)))+'　·　新增超过完成 '+r.filter(a=>a[1]>a[2]).length+' / '+n+' 期　·　不含期初积压';
});
S('plan','天','小时',[['立项',0,3,4],['采样',2,6,8],['打样',4,8,7],['送审',7,10,13],['成片',10,14,16],['发布',14,16,17]],[['备料',1,6,6],['分装',4,9,8],['冷却',7,10,10],['发运',9,13,12]]);
S('slot','天','小时',...sets.get('plan').map(d=>d.rows.map(a=>a.slice(0,3))));
flow('gantt','任务甘特','哪些任务在同一段时间重叠？','任务 开始 结束','snn','slot',2,10,'区间左闭右开。数值从同一计时原点计算，结束时刻不再占用资源。',({r,n,row,line,box,text})=>{
 const last=max(col(r,2)),x=span([0,last],159,677);range(5).forEach(i=>text(x(i*last/4),37,N(i*last/4),16,muted,'middle'));
 text(796,37,'时长',16,muted,'end');r.forEach(([s,a,b],i)=>{let y=row(i,n,53);text(129,y+6,s,17,ink,'end',500,107);box(x(a),y-11,x(b)-x(a),22,i%2?cyan:blue);text(796,y+6,N(b-a),17,ink,'end',600,95)});
 const k=max(col(r).map(x=>r.filter(d=>d[1]<=x&&d[2]>x).length));return '最大并行 '+k+' 项　·　首尾历时 '+N(last-min(col(r)))+'　·　任务时长合计 '+N(sum(col(r,2))-sum(col(r)));
},r=>ok(r.every(a=>a[1]<a[2]),'结束须晚于开始'));
flow('schedule-variance','计划与交付偏差','哪些工作晚于约定时间完成？','任务 开始 计划结束 实际结束','snnn','plan',2,9,'同一起算点。细线为计划工期，粗线为实际。延误为实际结束减计划结束。',({r,n,row,text,line,key,dot})=>{
 const x=span([0,...r.flatMap(d=>d.slice(1))],138,680);key([['计划',grid],['准时或提前',blue],['延期',orange]]);
 r.forEach(([s,a,b,c],i)=>{let y=row(i,n),f=c>b?orange:blue;text(122,y+6,s,17,ink,'end',500,99);
 line(x(a),y-6,x(b),y-6,grid,3);line(x(b),y-11,x(b),y+11,ink,1.6);line(x(a),y+5,x(c),y+5,f,9);dot(x(c),y+5,5.8,f);text(800,y+6,D(c-b),17,f,'end',600,103)});
 return '延期 '+r.filter(a=>a[3]>a[2]).length+' 项　·　最晚实际结束 '+N(max(col(r,3)))+'　·　最晚计划结束 '+N(max(col(r,2)));
},r=>ok(r.every(a=>a[1]<a[2]&&a[1]<a[3]),'计划和实际结束均须晚于开始'));
S('clock','单','人',...[[8,5,2,4,8,24,36,75,86,42,32,41,68,57,40,47,62,85,113,75,41,34,16,12],[12,8,4,1,5,6,7,13,29,56,81,117,124,104,80,72,86,92,73,52,41,34,23,19]].map(v=>v.map((a,i)=>[String(i).padStart(2,'0'),a])));
flow('clock','昼夜刻度盘','全天 24 小时的高峰落在哪里？','小时 数量','sn','clock',24,24,'从正上方 00 点开始顺时针排列。每根线的长度表示该小时数量，不用面积读数。',({r,n,text,line,dot})=>{
 let hi=max(col(r)),peak=col(r).indexOf(hi),total=sum(col(r));
 r.forEach(([s,a],i)=>{let angle=i*tau/24,p=spot(290,219,76,angle),u=spot(290,219,76+95*a/hi,angle);line(...p,...u,a===hi?orange:cyan,10);
 if(i%2===0)text(...spot(290,224,193,angle),s,16,ink,'middle')});
 text(290,214,'全天合计',16,muted,'middle');text(290,246,N(total),22,ink,'middle',610,125);
 text(562,84,'数量最高的五个小时',17,muted);by(r).slice(0,5).forEach(([s,a],i)=>{text(562,135+i*51,s+':00',19,ink);text(767,135+i*51,N(a),21,i?ink:orange,'end',600,110)});
 return '最高 '+N(hi)+'　·　最早峰值 '+r[peak][0]+':00　·　占全天 '+P(hi/total);
},r=>ok(max(col(r))>0&&r.every((a,i)=>a[0]===String(i).padStart(2,'0')),'按 00 到 23 的两位数小时输入，合计须为正'));
S('date','件','人',...[31,28].map((n,k)=>range(n).map(i=>['2026-'+(k?'02':'07')+'-'+String(i+1).padStart(2,'0'),Math.round(15+rand(i,9+k)*54)])));
flow('calendar','自然月热力','月内峰值集中在哪些日期？','日期 数量','sn','date',28,31,'按自然月完整输入，日期格式 YYYY-MM-DD。周一在左，日期下方是当日读数。',({r,n,text,box})=>{
 const first=(new Date(r[0][0]+'T00:00:00Z').getUTCDay()+6)%7,rows=Math.ceil((n+first)/7),q=span(col(r),0,1);
 '一二三四五六日'.split('').forEach((s,j)=>text(104+j*105,37,'周'+s,16,muted,'middle'));
 r.forEach(([s,v],i)=>{let x=53+105*((i+first)%7),w=355/rows,y=54+Math.floor((i+first)/7)*w,f=q(v),c=f>.63?paper:ink;box(x,y,101,w-4,blue+Math.round(22+226*f).toString(16).padStart(2,'0'));text(x+10,y+18,i+1,13,c);text(x+90,y+w-15,N(v),18,c,'end',580,75)});
 return r[0][0].slice(0,7)+'　·　合计 '+N(sum(col(r)))+'　·　最高 '+N(max(col(r)))+'　·　最低 '+N(min(col(r)));
},r=>{let s=r[0][0];ok(/^(?:19|20)\d\d-(?:0[1-9]|1[0-2])-01$/.test(s)&&r.length===new Date(Date.UTC(+s.slice(0,4),+s.slice(5,7),0)).getUTCDate()&&r.every((a,i)=>a[0]===s.slice(0,8)+String(i+1).padStart(2,'0')),'须按日期完整连续输入一个自然月（1900–2099）')});
const op=(id,name,ask,cols,sig,set,n,m,hint,paint,check)=>add('经营拆解',id,name,ask,cols,sig,set,n,m,hint,paint,check);
S('rates','人','件',L([[85,100,320,400],[144,200,73,100],[350,500,66,100],[66,100,105,150],[120,200,60,100]]),L([[50,80,81,120],[60,100,75,100],[130,200,45,100],[80,100,180,200],[72,120,96,128],[42,70,84,100]],others));
const validRates=r=>ok(r.every(([,a,b,c,d])=>b>0&&d>0&&a<=b&&c<=d),'分母须为正；达成数不能大于观察数');
op('rate-bridge','加权率拆解','总体比率变化，有多少是样本结构改变？','组别 上期达成 上期观察 本期达成 本期观察','siiii','rates',2,10,'先换本期样本权重，保留上期各组比率，再换本期组内比率。加法分解并非因果。',({r,text,line,box})=>{
 const old=sum(col(r))/sum(col(r,2)),mix=sum(r.map(a=>a[1]/a[2]*a[4]))/sum(col(r,4)),now=sum(col(r,3))/sum(col(r,4));
 [old,mix,now].forEach((a,i)=>{let x=60+i*267;box(x,343-283*a,186,283*a,i===1?grid:blue);text(x+93,329-283*a,P(a,2),21,ink,'middle',650);text(x+93,380,['上期实际','仅换样本结构','本期实际'][i],18,ink,'middle')});line(40,344,800,344,ink,1.2);
 return '结构 '+D((mix-old)*100)+' 个百分点　·　组内变化 '+D((now-mix)*100)+' 个百分点　·　净变化 '+D((now-old)*100)+' 个百分点';
},validRates);
op('rate-threshold','分组复核线','总体变化下，哪些小组下降至少 4 个百分点？','组别 上期达成 上期观察 本期达成 本期观察','siiii','rates',2,9,'分组单独判断，含正好下降 4 个百分点。门槛按整数交叉相乘判断，不用四舍五入结果。',({r,n,text,dot,line,row})=>{
 let delta=r.map(a=>100*(a[3]/a[4]-a[1]/a[2])),x=span([...delta,-4,0],165,499);
 line(x(-4),65,x(-4),409,orange,1.8,'4 4');line(x(0),65,x(0),409,ink,1.3);text(x(-4),41,'−4 pp',16,orange,'middle');text(775,41,'上期 → 本期　/　百分点',16,muted,'end');
 const hits=r.map(([,a,b,c,d])=>100n*(BigInt(a)*BigInt(d)-BigInt(c)*BigInt(b))>=4n*BigInt(b)*BigInt(d));
 r.forEach(([s,a,b,c,d],i)=>{const y=row(i,n),f=hits[i]?orange:blue;text(120,y+6,s,17,ink,'end',500,101);line(x(0),y,x(delta[i]),y,f,5);dot(x(delta[i]),y,7,f);text(525,y+6,P(a/b)+' → '+P(c/d),16,ink,'start',520,167);text(792,y+6,D(delta[i]),17,f,'end',600,88)});
 return '需复核 '+hits.filter(Boolean).length+' / '+n+' 组　·　总体由 '+P(sum(col(r))/sum(col(r,2)),2)+' 变为 '+P(sum(col(r,3))/sum(col(r,4)),2);
},validRates);
S('sales','元','元',L([[72,15,90,18],[56,20,42,25],[90,29,110,29],[70,13,52,12],[80,15,74,24],[76,23,110,20]]),L([[750,11,860,12],[590,14,740,12],[620,19,780,21],[960,10,850,12]],others));
op('volume-price','量价贡献','收入变动是数量还是单价推动？','分项 上期数量 上期均价 本期数量 本期均价','spppp','sales',2,9,'先按上期均价计算数量影响，再按本期数量计算价格影响。两项之和等于收入差额。',({r,n,key,line,box,text,row})=>{
 let a=r.map(([,q,p,Q,P])=>[(Q-q)*p,(P-p)*Q]),hi=max(a.flat().map(Math.abs))||1;
 key([['数量变化',blue],['单价变化',gold],['右侧：收入净差额',ink]]);line(396,58,396,411,ink,1.4);
 a.forEach((z,i)=>{let y=row(i,n);text(122,y+5,r[i][0],17,ink,'end',500,102);
 z.forEach((v,j)=>{let w=248*v/hi;box(396+Math.min(0,w),y-12+j*13,Math.abs(w),11,j?gold:blue,0,(j?'均价':'数量')+' '+D(v))});text(796,y+6,D(sum(z)),17,ink,'end',600,135)});
 return '数量 '+D(sum(col(a,0)))+'　·　单价 '+D(sum(col(a,1)))+'　·　净差额 '+D(sum(a.flat()));
});
S('margin','万元','元',L([[145,20],[210,17],[128,-5],[90,23],[170,37],[69,8]]),L([[3200,550],[8150,1020],[10500,315],[6210,-270],[7850,1460]],others));
op('margin-scale','规模和利润率','营业额规模与利润率是否同向？','对象 营业额 利润','spv','margin',2,10,'左侧按营业额统一起零；右侧按利润 ÷ 营业额，保留负值。整体利润率按总额加权。',({r,n,key,line,row,text,box,dot})=>{
 let hi=max(col(r)),d=r.map(a=>a[2]/a[1]),x=span([0,...d],490,705);
 text(143,39,'营业额',17,muted);text(490,39,'利润率',17,muted);line(x(0),57,x(0),402,ink,1.3);
 r.forEach(([s,v,p],i)=>{let y=row(i,n,60),f=p<0?orange:cyan;text(121,y+6,s,17,ink,'end',500,101);box(142,y-9,v*212/hi,18,blue);text(453,y+6,N(v),16,ink,'end',500,88);line(x(0),y,x(d[i]),y,f,3);dot(x(d[i]),y,6,f);text(804,y+6,P(d[i]),16,f,'end',620,86)});
 return '整体利润率 '+P(sum(col(r,2))/sum(col(r)))+'　·　亏损项 '+r.filter(a=>a[2]<0).length+' / '+n;
});
S('pairbase','元','元',[['数量',720],['单价',15]],[['数量',1080],['单价',10.5]]);
op('scenario-grid','二维情景推算','数量和价格双向变化，收入落在哪一档？','参数 基准','sp','pairbase',2,2,'输入两行，依次为数量和单价。两轴均按相对基准变化，无额外折扣或成本假设。',({r,text,box})=>{
 const base=r[0][1]*r[1][1],q=[.8,.9,1,1.1,1.2],v=['−20%','−10%','基准','+10%','+20%'];
 text(31,42,'数量 / 单价',16,muted);q.forEach((a,i)=>{let y=63+i*70;text(116,y+39,v[i],16,ink,'end');text(196+i*135,42,v[i],16,ink,'middle');
 q.forEach((b,j)=>{let f=a*b,x=131+j*135,focus=i===2&&j===2;box(x,y,131,66,focus?ink:(f<1?'#f1d5cb':f===1?pale:'#b4dbd4'));text(x+65,y+39,N(f*base),17,focus?paper:ink,'middle',550,119)})});
 return '基准收入 '+N(base)+'　·　情景区间 '+N(.64*base)+' 至 '+N(1.44*base);
},r=>ok(r[0][0]==='数量'&&r[1][0]==='单价','首列请依次填数量和单价'));
op('rank-spark-table','末期排名与走势','末期看似领先，此前六期是否稳定？','对象 一 二 三 四 五 六','snnnnnn','heat',2,10,'按第六期排序。折线共用零基线与同一个最大值。右侧为末期和首末差。',p=>{
 const {r,n,text,line,dot,row}=p,z=by(r,6),hi=max(r.flatMap(a=>a.slice(1)))||1;
 text(186,36,'第 1 → 6 期',16,muted);text(657,36,'末期',16,muted,'end');text(794,36,'首末差',16,muted,'end');
 z.forEach(([s,...v],i)=>{let y=row(i,n,55),h=292/n,f=v[5]>=v[0]?blue:orange;
 text(137,y+6,s,17,ink,'end',500,111);stroke(p,v.map((q,j)=>[190+j*68,y+h*.5-h*q/hi]),f,2.6,false);dot(530,y+h*.5-h*v[5]/hi,4.5,f);
 text(657,y+6,N(v[5]),17,ink,'end',600,98);text(794,y+6,D(v[5]-v[0]),17,f,'end',570,120)});
 return '末期最高 '+N(z[0][6])+'　·　与首期相比上升 '+r.filter(a=>a[6]>a[1]).length+' / '+n+' 项';
});
S('inventory','件','箱',L([[38,42,61],[65,38,41],[15,46,76],[24,46,53],[87,24,127],[83,35,37]]),L([[103,220,180],[45,110,128],[51,40,87],[61,243,260]],others));
op('available-inventory','可用量对照','各点原有库存加上补货，能否覆盖计划需求？','站点 现有 补入 需求','snnn','inventory',2,10,'横条为现有与计划补入之和，刻线为需求。盈余不能自动抵消其他站点的不足。',({r,n,key,text,row,line,box})=>{
 const hi=max(r.flatMap(a=>[a[1]+a[2],a[3]]))||1;key([['现有',blue],['补入',cyan],['需求线',ink]]);
 r.forEach(([s,a,b,c],i)=>{let y=row(i,n),k=485/hi;text(119,y+6,s,17,ink,'end',500,95);box(138,y-10,a*k,20,blue);box(138+a*k,y-10,b*k,20,cyan);line(138+c*k,y-14,138+c*k,y+14,ink,3);
 text(792,y+6,(a+b<c?'缺 ':'余 ')+N(Math.abs(a+b-c)),17,a+b<c?orange:ink,'end',600,150)});
 return '待补缺口 '+N(sum(r.map(([,a,b,c])=>Math.max(0,c-a-b))))+'　·　有缺口 '+r.filter(([,a,b,c])=>c>a+b).length+' 个站点';
});
return {list,ids,validate,sample,draw,e,kinds};
})();
if(typeof module!=='undefined')module.exports=JeeKit;
