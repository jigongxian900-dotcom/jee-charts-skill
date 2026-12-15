'use strict';
const graph=document.getElementById('clock');
if(graph){
  // The 24×3 mock dataset and time windows are the existing Jee Charts Urban Rhythm case.
  const data=[[1,2,0],[1,1,0],[0,1,0],[0,0,0],[1,1,0],[4,3,1],[15,9,4],[38,18,9],[46,22,13],[27,17,8],[21,13,8],[24,14,10],[25,16,12],[22,15,10],[20,13,9],[23,14,11],[29,17,13],[41,23,15],[53,26,18],[46,25,16],[29,18,12],[21,14,9],[12,10,5],[6,6,2]];
  const windows=[[6,10,'早高峰'],[10,14,'午间'],[16,20,'晚高峰'],[20,24,'夜间']];
  const colors=['#ddec94','#8fc4c2','#e7a18a'], names=['地铁','公交','骑行'];
  const ns='http://www.w3.org/2000/svg', x=293,y=281, inner=60;
  const ang=t=>t*Math.PI/12;
  const pt=(r,a)=>[(x+r*Math.sin(a)).toFixed(2),(y-r*Math.cos(a)).toFixed(2)];
  function add(tag,attrs={},text=''){
    const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;graph.append(e);return e;
  }
  function path(r0,r1,a,b){
    const p=pt(r1,a),q=pt(r1,b),z=pt(r0,b),w=pt(r0,a);
    return 'M'+p+'A'+r1+','+r1+' 0 0 1 '+q+'L'+z+'A'+r0+','+r0+' 0 0 0 '+w+'Z';
  }
  [60,98,136,174,212,250].forEach(r=>add('circle',{cx:x,cy:y,r,class:'axis'}));
  const beam=add('path',{class:'focusArc'});
  const slices=data.map((row,i)=>{
    const a=ang(i+.11),b=ang(i+.89);let r=inner;
    return row.map((v,j)=>{const to=r+1.88*v;const e=v?add('path',{d:path(r,to,a,b),fill:colors[j],class:'slice','data-hour':i}):null;r=to;return e;});
  });
  for(let i=0;i<24;i++){
    const [ax,ay]=pt(i%3===0?241:245,ang(i)),[bx,by]=pt(252,ang(i));add('line',{x1:ax,y1:ay,x2:bx,y2:by,class:'tick'});
    if(i%3===0){const [tx,ty]=pt(268,ang(i));add('text',{x:tx,y:Number(ty)+4,class:'hour','text-anchor':'middle'},String(i).padStart(2,'0'))}
  }
  add('circle',{cx:x,cy:y,r:50,fill:'#1e293c',stroke:'#687887','stroke-width':'.75'});
  const lab=add('text',{x,y:y-4,class:'label'}),clocktime=add('text',{x,y:y+15,class:'clocktime'});
  const buttons=[...document.querySelectorAll('[data-period]')];
  function select(i){
    const [from,to,title]=windows[i],hour=t=>String(t).padStart(2,'0')+':00';
    const label=hour(from)+'–'+hour(to), sums=[0,0,0];beam.setAttribute('d',path(inner,250,ang(from),ang(to)));
    slices.forEach((p,h)=>{const active=h>=from&&h<to;p.forEach((m,j)=>{if(m)m.style.opacity=active?'1':'.28';if(active)sums[j]+=data[h][j]})});
    const total=sums.reduce((n,v)=>n+v,0);
    const byId=id=>document.getElementById(id);byId('sum').textContent=total;byId('window').textContent=label;lab.textContent=title;clocktime.textContent=label;
    byId('modes').replaceChildren(...sums.map((v,j)=>{const el=document.createElement('span'),dot=document.createElement('i');dot.style.setProperty('--c',colors[j]);el.append(dot,names[j]+' '+v);return el;}));
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    graph.setAttribute('aria-label',title+' '+label+'，'+total+' 千次出行。'+sums.map((v,j)=>names[j]+' '+v).join('，'));
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));select(2);
  graph.removeAttribute('hidden');document.getElementById('clock-poster').hidden=true;
  const tabs=[...document.querySelectorAll('[data-gallery]')];
  function show(i){tabs.forEach((t,j)=>{t.setAttribute('aria-selected',String(i===j));t.tabIndex=i===j?0:-1;document.getElementById('exhibit-'+t.dataset.gallery).hidden=i!==j;});}
  tabs.forEach((t,i)=>{
    t.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();show(i);});
    t.addEventListener('keydown',e=>{let n;switch(e.key){case'ArrowLeft':n=(i+2)%3;break;case'ArrowRight':n=(i+1)%3;break;case'Home':n=0;break;case'End':n=2;break;case' ':n=i;break;default:return;}e.preventDefault();show(n);tabs[n].focus();});
  });show(0);
}
const proof=document.getElementById('case-proof');
if(proof){
 const opts=[...proof.querySelectorAll('[data-proof]')], values=[['4.15%','换成 4 月的发货占比，保留 3 月品类退货率。'],['9.87%','保留 3 月的发货占比，只换成 4 月品类退货率。']];
 opts.forEach((btn,i)=>btn.addEventListener('click',()=>{proof.querySelector('#scenario-value').textContent=values[i][0];proof.querySelector('#scenario-note').textContent=values[i][1];opts.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));}));
}
