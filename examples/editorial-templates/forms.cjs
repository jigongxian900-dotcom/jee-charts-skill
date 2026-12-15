'use strict';
const ok=require('node:assert/strict');
const esc=s=>String(s).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
const n=(x,d=2)=>{ok(Number.isFinite(x),'非有效读数');return x.toLocaleString('en-US',{maximumFractionDigits:d})};
const pct=(x,d=1)=>n(x*100,d)+'%';
const sign=x=>(x>1e-8?'+':x< -1e-8?'−':'')+n(Math.abs(x));
const sum=a=>a.reduce((s,x)=>s+x,0);
const col=(rows,i)=>rows.map(r=>r[i]);
const names=(r,v,f=Math.max)=>{const m=f(...v);return r.filter((_,i)=>Math.abs(v[i]-m)<1e-7).map(x=>x[0]).join('、')};
const valid=(x,low=0,high=1e6,int=true)=>ok(Number.isFinite(x)&&x>=low&&x<=high&&(!int||Number.isInteger(x)),'数字或范围有误: '+x);
const rows=(r,min=2,max=6,N)=>{ok(Array.isArray(r)&&r.length>=min&&r.length<=max,'行数不在适用范围');r.forEach(v=>{ok(Array.isArray(v)&&typeof v[0]==='string'&&/^[\p{L}\d:： ·-]{1,6}$/u.test(v[0]),'组名限 1 至 6 个字母、数字或汉字，允许冒号、空格、点及连字符');if(N)ok(v.length===N+1,'列数不匹配')});ok(new Set(col(r,0)).size===r.length,'组名重复')};
const label=(val,tone='')=>`<b class="${tone}">${val}</b>`;
const tone=c=>`var(--${c})`;
const stretch=(start,len,c='a',css='')=>`<i aria-hidden="true" style="left:${100*start}%;width:${100*len}%;background:${tone(c)};${css}"></i>`;
const pin=(start,c='ink')=>`<i class="pin" aria-hidden="true" style="left:${100*start}%;background:${tone(c)}"></i>`;
const track=(inside,signed=false)=>`<div class="track${signed?' signed':''}">${inside}</div>`;
const row=(name,plot,reading)=>`<div class="row"><div>${name}</div>${plot}<div class="val">${reading}</div></div>`;
const grid=(r,fun)=>'<div class="rows">'+r.map(fun).join('')+'</div>';
function bars(r,v,options={}){
 const {signed=false,color=x=>x<0?'b':'a',val=(x)=>signed?sign(x):n(x),goal,extra,max}=options;
 const M=max||Math.max(1e-9,...v.map(Math.abs),goal??0);
 return grid(r,([name],i)=>{
 const x=v[i],len=Math.abs(x)/M/(signed?2:1);
 const mark=stretch(signed?.5-(x<0?len:0):0,len,color(x,i))+(goal===undefined?'':pin(goal/M));
 return row(name,track(mark,signed),label(val(x,i),x<0?'warn':'')+(extra?'<div class="sub">'+extra(x,i)+'</div>':''));
 });
}
function compare(r,x,y,extra){
 const M=Math.max(1e-7,...x,...y);
 return grid(r,([name],i)=>row(name,track(stretch(0,x[i]/M,'c','height:40%;')+stretch(0,y[i]/M,'a','top:56%;height:44%;')),label(n(x[i])+' → '+n(y[i]))+(extra?'<div class="sub">'+extra(i)+'</div>':'')));
}
const strip=a=>`<div class="band" style="--n:${a.length}">${a.map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join('')}</div>`;
const svg=(title,W,H,body)=>`<svg role="img" aria-label="${esc(title)}" class="photo" viewBox="0 0 ${W} ${H}"><title>${esc(title)}</title>${body}</svg>`;
const stage=(k,title,metric,unit,text,caption,guide,chart,note,wide=false)=>({k,title,metric,unit,text,caption,guide,chart,note,wide});
module.exports={ok,esc,n,pct,sign,sum,col,names,valid,rows,label,tone,stretch,pin,track,row,grid,bars,compare,strip,svg,stage};
