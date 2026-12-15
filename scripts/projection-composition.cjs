'use strict';
const assert=require('node:assert/strict');
const esc=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const W=1600,H=900, ink='#24332e', body='#465950', blue='#31554a', red='#a23f24', pale='#e4ece4', redp='#f4e4db', paper='#f7f5ef', linec='#aab9ae', hair='#cfd9d0';
const n=x=>x.toLocaleString('zh-CN'), pct=v=>(v*100).toFixed(2)+'%';
const lt=(x,y,s,z=20,fill=ink,b=540,a='start',attrs='')=>'<text x="'+x+'" y="'+y+'" font-size="'+z+'" fill="'+fill+'" font-weight="'+b+'" text-anchor="'+a+'" '+attrs+'>'+esc(s)+'</text>';
const li=(x1,y1,x2,y2,s=linec,w=1,d='')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+s+'" stroke-width="'+w+'" '+(d?'stroke-dasharray="'+d+'"':'')+'/>';
const rect=(x,y,w,h,fill,stroke='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+stroke+'"/>';
const pts=(points,c=ink,w=2,arrow='')=>'<polyline points="'+points.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" '+(arrow?'marker-end="url(#'+arrow+')"':'')+'/>';
const units=s=>[...String(s)].reduce((n,c)=>n+(/[\u3000-\u9fff\uff00-\uffef]/u.test(c)?1:c===' '?0.27:.59),0);
function lines(str,max){let r=[],s='';for(const c of [...String(str)]){if(c==='\n'||units(s+c)>max){r.push(s.trim());s='';if(c==='\n')continue;}s+=c;}if(s.trim())r.push(s.trim());return r;}
function copy(x,y,s,w,{size=23,gap=1.36,fill=body,b=520,maxLines=4}={}){const r=lines(s,w/size);assert(r.length<=maxLines,'Copy exceeds allotted lines: '+s);return r.map((t,i)=>lt(x,y+size*gap*i,t,size,fill,b)).join('');}
function heading(p,number){return li(82,50,1518,50,ink,3)+li(82,50,202,50,blue,6)+lt(82,86,p.kicker,17,ink,700)+lt(1518,86,number+' / '+p.eyebrow,17,body,650,'end')+copy(82,162,p.title,1436,{size:60,fill:ink,b:760,maxLines:1})+copy(82,215,p.lead,1436,{size:26,fill:body,maxLines:1})+li(82,251,1518,251,ink,1);}
function footer(s){return li(82,839,1518,839,linec)+copy(82,869,s,1436,{size:16,fill:body,maxLines:1});}
function rateTracks(p,editorial=false,refined=false){const X=p.records.map((_,i)=>395+i*1040/(p.records.length-1));const rec=p.records;const top=362,bot=549;const cap=p.limit;const rates=rec.map(r=>r.rate);assert(Array.isArray(p.domain)&&p.domain.length===2,'Provide readable rate axis');const [min,max]=p.domain;assert(min<=Math.min(cap,...rates)&&max>=Math.max(cap,...rates)&&min<max,'Rate axis must cover the threshold and data');const y=v=>bot-(v-min)*(bot-top)/(max-min);
 let s=heading(p,'01')+lt(82,297,p.rateTitle,22,ink,720)+lt(82,327,p.axisNote,16,body)+lt(1518,294,p.legend,16,body,600,'end');
 s+=editorial?li(308,566,1518,566,hair):rect(308,344,1210,222,'#eff2eb');
 const grid=[...new Set((p.ticks||[min,cap,max]).concat(cap))].sort((a,b)=>a-b);
 for(const tick of grid){const yy=y(tick),isCap=tick===cap;s+=li(308,yy,1518,yy,isCap?red:hair,isCap?2:1,isCap?'8 6':'')+lt(291,yy+6,isCap?p.limitLabel:pct(tick),17,isCap?red:body,650,'end');}
 s+=pts(X.map((x,i)=>[x,y(rec[i].rate)]),blue,3);
 X.forEach((x,i)=>{const r=rec[i],yy=y(r.rate),color=r.status==='over'?red:blue;
 const below=refined&&r.rate<cap&&yy-y(cap)<58; s+=(refined?li(x,yy+(below?13:-17),x,yy+(below?21:-10),color,1.3)+lt(x,yy+(below?48:-23),p.rateLabels?.[i]??pct(r.rate),28,color,790,'middle','data-rate-label="'+i+'"'):li(x,337,x,yy-9,linec,1,'3 5')+lt(x,327,p.rateLabels?.[i]??pct(r.rate),25,color,760,'middle','data-rate-label="'+i+'"'))+'<circle data-rate="'+r.rate+'" cx="'+x+'" cy="'+yy+'" r="7" fill="'+color+'" stroke="'+paper+'" stroke-width="2"/>';
 s+=lt(x,603,r.period,23,ink,730,'middle');});s+=li(82,620,1518,620,linec);
 for(const [key,lbl,i] of [['denominator',p.denominatorLabel,0],['numerator',p.numeratorLabel,1]]){
  const yy=661+i*78,maxV=Math.max(...rec.map(r=>r[key]));
  s+=lt(82,yy,lbl,22,ink,760)+lt(82,yy+23,'件 · 由零起',16,body);
  X.forEach((x,j)=>{const r=rec[j],v=r[key];s+=lt(x,yy,n(v),25,blue,750,'middle')+rect(x-89,yy+10,178,refined?4:7,pale)+rect(x-89,yy+10,maxV?v/maxV*178:0,refined?4:7,refined?'#6e8271':i?blue:'#718d80','data-count="'+v+'"');});if(i===0)s+=li(308,707,1518,707,hair);
 }
 return s+footer(p.footer);
}
function actionTree(p){
 const arrow='<defs><marker id="branch-tip" markerWidth="10" markerHeight="8" refX="8" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L9 4L0 8Z" fill="'+blue+'"/></marker></defs>';
 const branch=(pts0)=>pts(pts0,blue,2,'branch-tip');
 let s=heading(p,'02')+arrow;const left=82, seam=427, start=459, end=1518, tip='branch-tip';s+=li(seam,276,seam,808,linec)+lt(left,302,p.evidenceTitle,21,ink,770);
 assert(p.rank.length>=1&&p.rank.length<=4,'Use one through four ranked evidence rows');
 p.rank.forEach((r,j)=>{const y=334+j*110, focus=j===0, hi=r.status==='over';
   s+=(focus?rect(left,y-8,320,102,redp):li(left,y-6,402,y-6,hair));
   s+=lt(99,y+24,r.object,27,ink,760)+lt(390,y+24,hi?'超 '+r.delta+' 件':r.status==='at'?'恰好达线':'未越线',22,hi?red:blue,730,'end')
      +lt(99,y+57,n(r.numerator)+' / '+n(r.denominator),20,body,720)+lt(390,y+57,'允许 '+n(r.allowed)+' 件',17,body,600,'end');});
 if(p.rankNote)s+=copy(83,806,p.rankNote,320,{size:16,maxLines:1});
 const box=(x,y,w,h,title,desc,{mode='plain',head=25,size=21,maxLines=4}={})=>{
 const color=mode==='focus'?red:blue,bg=mode==='focus'?redp:mode==='start'?pale:paper;
 return rect(x,y,w,h,bg,linec)+li(x,y,x+w,y,color,mode==='focus'||mode==='start'?3:1.6)+copy(x+17,y+35,title,w-34,{size:head,fill:color,b:770,maxLines:1})+copy(x+17,y+69,desc,w-34,{size,fill:body,b:520,maxLines});};
 const R=p.rules;const tag=(x,y,value,color=blue)=>lt(x+12,y,value,17,color,740,'start','data-branch-tag="'+x+'"');
 s+=box(start,277,end-start,92,R.verify.title,R.verify.detail,{mode:'start',maxLines:1})+branch([[989,370],[989,410],[640,410],[640,460]])+branch([[989,410],[1200,410],[1200,460]])+tag(640,447,R.different.tag)+tag(1200,447,R.same.tag);
 s+=box(start,468,363,287,R.different.title,R.different.detail,{head:24,size:22,maxLines:7})+box(851,468,667,106,R.same.title,R.same.detail,{head:25,size:22,maxLines:1});
 s+=branch([[1200,575],[1200,602],[1003,602],[1003,650]])+branch([[1200,602],[1359,602],[1359,650]])+tag(1003,635,R.within.tag)+tag(1359,635,R.over.tag,red);
 s+=box(851,658,301,151,R.within.title,R.within.detail,{head:24,size:19,maxLines:3})+box(1173,658,345,151,R.over.title,R.over.detail,{mode:'focus',head:24,size:19,maxLines:4});
 return s+footer(p.footer);
}
function actionFocus(p){
 const R=p.rules, L=82, sep=420, X=863, edge=1518, mid=1167, noteEnd=789;
 const arrow='<defs><marker id="focus-tip" markerWidth="11" markerHeight="9" refX="9" refY="4.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L10 4.5L0 9Z" fill="'+blue+'"/></marker></defs>';
 const go=(nodes)=>pts(nodes,blue,1.8,'focus-tip');
 const caption=(x,y,s0,hot=false)=>lt(x,y,s0,19,hot?red:body,680,'start','data-focus-branch');
 let s=heading(p,'02')+arrow+li(sep,282,sep,803,linec)+lt(L,315,p.evidenceTitle,20,body,690);
 assert(p.rank.length>=1&&p.rank.length<=4,'Use 1–4 ranked evidence rows');
 const active=p.rank.some(r=>r.status==='over');
 const peak=Math.max(0,...p.rank.map(r=>r.delta));
 p.rank.forEach((r,i)=>{const y=360+i*99, hero=active&&r.delta===peak;
  s+=li(L,y-22,385,y-22,hair)+ (hero?li(L,y-22,L+43,y-22,red,3):'');
  s+=lt(L,y+13,r.object,29,ink,770)+lt(385,y+13,r.status==='over'?'超 '+r.delta+' 件':r.status==='at'?'恰好达线':'未越线',23,r.status==='over'?red:blue,730,'end');
  s+=lt(L,y+46,n(r.numerator)+' / '+n(r.denominator),21,body,650)+lt(385,y+46,'允许 '+n(r.allowed)+' 件',20,body,550,'end');});
 if(p.rankNote)s+=copy(L,793,p.rankNote,309,{size:17,maxLines:1});
 function gate(y,k,top){return (top?rect(X,y,edge-X,96,pale):li(X,y,edge,y,hair,1))+copy(X+16,y+36,k.title,edge-X-30,{size:30,fill:ink,b:770,maxLines:1})+copy(X+16,y+69,k.detail,edge-X-30,{size:21,maxLines:1});}
 function side(y,k){return li(470,y-19,noteEnd,y-19,hair)+copy(470,y+14,k.title,319,{size:25,fill:ink,b:760,maxLines:1})+copy(470,y+48,k.detail,313,{size:21,maxLines:3});}
 s+=gate(288,R.verify,true)+go([[mid,384],[mid,415],[805,415]])+caption(871,403,R.different.tag)+side(417,R.different);
 s+=go([[mid,415],[mid,479]])+caption(mid+19,462,R.same.tag)+gate(484,R.same,false);
 s+=go([[mid,578],[mid,615],[805,615]])+caption(865,601,R.within.tag)+side(617,R.within);
 s+=go([[mid,615],[mid,680]])+caption(mid+19,662,R.over.tag,active);
 const color=active?red:blue, panel=active?redp:pale;
 s+=rect(X,689,edge-X,110,panel)+li(X,689,edge,689,color,4)+copy(X+20,737,R.over.title,610,{size:38,fill:color,b:800,maxLines:1})+copy(X+20,774,R.over.detail,610,{size:23,maxLines:1});
 return s+footer(p.footer);
}

function actionEditorial(p,connected=false){
 const R=p.rules,L=82,right=1518,split=456,x=504,lane=1130;
 assert(p.rank.length>=1&&p.rank.length<=4,'Use 1–4 ranked evidence rows');
 let s=heading(p,'02')+li(split,294,split,803,linec)+lt(L,310,p.evidenceTitle,22,ink,750);
 p.rank.forEach((r,i)=>{
  const y=366+i*95,over=r.status==='over',c=over?red:body;
  s+=li(L,y-28,414,y-28,hair)+lt(L,y+9,r.object,31,ink,780)+lt(414,y+9,over?'超 '+r.delta+' 件':r.status==='at'?'恰好达线':'未越线',23,c,760,'end')
    +lt(L,y+42,n(r.numerator)+' / '+n(r.denominator),23,body,650)+lt(414,y+42,'允许 '+n(r.allowed)+' 件',19,body,570,'end');
 });
 if(p.rankNote)s+=copy(L,794,p.rankNote,328,{size:18,maxLines:1});
 s+=lt(x,310,'复核路径',22,ink,750)+li(x,338,right,338,hair)+li(lane-22,361,lane-22,785,hair);
 const step=(y,k,index)=>{
  const XX=x+75;
  return li(x+19,y-30,x+19,y-14,blue,2)+lt(x,y+16,index,25,blue,740)
    +copy(XX,y+11,k.title,lane-XX-50,{size:29,fill:ink,b:780,maxLines:1})
    +copy(XX,y+48,k.detail,lane-XX-49,{size:23,maxLines:2});
 };
   const toSide=(y,k,parent)=>{
    const yy=y+4,x0=Math.min(lane-79,x+75+units(parent.title)*29+17);
    return li(x0,yy,lane+6,yy,blue,1.8)+pts([[lane-2,yy-5],[lane+6,yy],[lane-2,yy+5]],blue,1.8)
     +copy(lane+19,y+11,k.tag,350,{size:21,fill:ink,b:720,maxLines:1})
     +copy(lane+19,y+43,k.title,350,{size:25,fill:ink,b:760,maxLines:1})
     +copy(lane+19,y+74,k.detail,350,{size:19,maxLines:2});
  };
 const side=(y,k)=>li(lane-65,y-22,lane+3,y-22,linec,1)
    +copy(lane+15,y-14,k.tag,360,{size:20,fill:body,b:650,maxLines:1})
    +copy(lane+15,y+20,k.title,360,{size:25,fill:ink,b:760,maxLines:1})
    +copy(lane+15,y+51,k.detail,360,{size:19,maxLines:2});
 s+=step(389,R.verify,'01')+(connected?toSide(389,R.different,R.verify):side(389,R.different))
   +li(x+19,426,x+19,487,linec,1.4)+lt(x+75,484,R.same.tag,20,body,650)
   +step(525,R.same,'02')+(connected?toSide(525,R.within,R.same):side(525,R.within))
   +li(x+19,567,x+19,647,linec,1.4);
 const c=p.rank.some(r=>r.status==='over')?red:blue;
 s+=li(x,651,lane-46,651,c,2.5)+lt(x,690,'03',25,c,750)+copy(x+75,690,R.over.conditionLine||R.over.tag+'，才执行下列处置',lane-x-123,{size:25,fill:c,b:770,maxLines:1})+
 copy(x+75,744,R.over.title,lane-x-123,{size:39,fill:ink,b:810,maxLines:1})+
 copy(x+75,783,R.over.detail,lane-x-123,{size:22,maxLines:1});
 return s+footer(p.footer);
}


function actionDecisionMap(p,refined=false){
 const R=p.rules,L=82,r=1518,g=456,x=505,t=570,end=1115;
 function line(a,b,c,d,clr=blue,w=2){return li(a,b,c,d,clr,w)}
 function arrow(nodes){const [ex,ey]=nodes.at(-1),[px,py]=nodes.at(-2); const dx=Math.sign(ex-px),dy=Math.sign(ey-py);return pts(nodes,blue,2)+pts([[ex-9*dx+6*dy,ey-9*dy-6*dx],[ex,ey],[ex-9*dx-6*dy,ey-9*dy+6*dx]],blue,2)}
 const diamond=(cx,cy)=>'<path d="M'+cx+' '+(cy-10)+'L'+(cx+10)+' '+cy+'L'+cx+' '+(cy+10)+'L'+(cx-10)+' '+cy+'Z" fill="'+paper+'" stroke="'+blue+'" stroke-width="2"/>';
 let s=heading(p,'02')+line(g,298,g,801,linec,1)+lt(L,319,p.evidenceTitle,22,ink,760)+lt(x,319,'区域质检：先核口径，再判上限',25,ink,780)+line(x,341,r,341,hair,1)+(refined?line(1125,370,1125,639,hair,1):'');
 assert(p.rank.length>=1&&p.rank.length<=4,'Use 1–4 evidence rows');
 p.rank.forEach((a,i)=>{const y=365+i*98,hi=a.status==='over';
 s+=line(L,y-24,414,y-24,hair,1)+lt(L,y+11,a.object,31,ink,780)+lt(414,y+11,hi?'超 '+a.delta+' 件':a.status==='at'?'恰好达线':'未越线',23,hi?red:body,760,'end')+
 lt(L,y+44,n(a.numerator)+' / '+n(a.denominator),23,body,650)+lt(414,y+44,'允许 '+n(a.allowed)+' 件',19,body,580,'end');
 });
 if(p.rankNote)s+=copy(L,792,p.rankNote,328,{size:18,maxLines:1});
 function gate(y,label,detail){return diamond(522,y)+copy(t,y+10,label,494,{size:31,fill:ink,b:790,maxLines:1})+copy(t,y+44,detail,510,{size:22,maxLines:2})}
 function exit(y,k,start){return arrow([[start,y],[end,y]])+copy(end+(refined?32:21),y+8,k.tag,350,{size:refined?19:18,fill:refined?body:blue,b:750,maxLines:1})+copy(end+(refined?32:21),y+44,k.title,350,{size:27,fill:ink,b:780,maxLines:1})+copy(end+(refined?32:21),y+77,k.detail,350,{size:19,maxLines:2})}
 s+=gate(392,R.verify.question||R.verify.title,R.verify.detail)+exit(392,R.different,1013)
  +arrow([[522,403],[522,533]])+lt(541,504,R.same.tag,18,blue,740)
  +gate(548,R.same.question||R.same.title,R.same.detail)+exit(548,R.within,961)
  +arrow([[522,559],[522,refined?673:678]])
  +(refined?rect(x,681,605,120,'#efece3')+line(x,681,x,801,red,3)
    +lt(x+22,712,R.over.tag,21,red,800)
    +copy(x+22,752,R.over.title,565,{size:36,fill:ink,b:810,maxLines:1})+copy(x+22,783,R.over.detail,563,{size:22,maxLines:1})
   :lt(541,651,R.over.tag,18,red,760)+line(x,694,1087,694,red,2.4)
    +copy(x,743,R.over.title,570,{size:39,fill:ink,b:810,maxLines:1})+copy(x,786,R.over.detail,570,{size:23,maxLines:1}));
 return s+footer(p.footer);
}

function build({title,result,decision,visual}) {
 assert(result.records.length>=2&&result.records.length<=5,'Use two through five periods');
 const slide=(id,p,markup)=>'<section class="slide" id="'+id+'" aria-label="'+esc(p.title)+'"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(p.title)+'"><title>'+esc(p.title)+'</title><desc>'+esc(p.lead)+'</desc>'+markup+'</svg></section>';
 return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><style>*{box-sizing:border-box}html,body{margin:0;background:#dce4dc;color:'+ink+';font-family:"Microsoft YaHei","PingFang SC",sans-serif;font-variant-numeric:tabular-nums}html{scrollbar-width:none}main{max-width:1920px;margin:auto}.slide{margin:0 0 12px;background:'+paper+';width:100%;aspect-ratio:16/9}.slide svg{display:block;width:100%;height:100%;overflow:hidden}text{font-family:inherit;font-variant-numeric:tabular-nums}text[data-rate-label]{paint-order:stroke;stroke:#f7f5ef;stroke-width:3px;stroke-linejoin:round}.slide:last-child{margin:0}@media print{@page{size:320mm 180mm;margin:0}html,body,main{width:320mm;background:white}.slide{margin:0;width:320mm;height:180mm;break-after:page;print-color-adjust:exact;-webkit-print-color-adjust:exact}.slide:last-child{break-after:auto}}</style></head><body><main>'+slide('page-01',result,rateTracks(result,['oil-editorial','oil-editorial-linked','decision-map'].includes(decision.composition),visual==='refined'))+slide('page-02',decision,(decision.composition==='decision-map'?actionDecisionMap(decision,visual==='refined'):['oil-editorial','oil-editorial-linked'].includes(decision.composition)?actionEditorial(decision,decision.composition==='oil-editorial-linked'):decision.composition==='focused-action'?actionFocus(decision):actionTree(decision)))+'</main></body></html>';
}
module.exports={build};
