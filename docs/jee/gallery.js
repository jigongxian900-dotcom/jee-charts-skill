"use strict";
(()=>{
const by=id=>document.getElementById(id);
const seats={"time":"19:30","rows":[["0111111","1110111","1111110"],["1111011","1111111","1011111"],["11101111","11111011","11110111"],["10111111","11111101","11101111"],["101111111","111111111","111111011"],["110011111","111111111","111111011"],["1110111111","1101111111","1111101111"],["1010111111","1111111111","1111011111"],["11111011111","11111111111","11111100111"],["10111111111","01111111111","10001111111"],["000111111111","111011111111","111110101111"],["100001111111","110000111111","111100001111"]]};
const heat=[{"name":"城西货场","low":[26.7,27.8,27.2,28.5,30.9,32,30.1,29.2,null,28.9,27.3,24.9,25.5,26.8,29.4,27.6,null,28.9,31.6,32.2,null,null,28.6,28,26.6,26.5,28.3,30,29.1,26.9,26.6]},{"name":"沿江新城","low":[27,27,26.7,28.8,31.1,31.5,29.8,30.1,29.5,29.2,26.4,24.4,25.9,27,28.9,27.3,29.7,30.2,31.7,31.3,28.8,28.9,28.8,27.4,26.3,27.5,29.6,30.1,28.3,26.4,27]},{"name":"槐荫街","low":[25.1,null,26.8,29.1,30.4,30.6,29.7,30.2,28.4,27.2,25.2,24.5,26.1,26.3,null,27.2,29.7,29.1,29.8,30.1,28.9,29.1,28.1,26.6,26.2,27.5,28.5,28.2,27.1,26.5,27.2]},{"name":"站前路","low":[24.9,26.7,27.6,28.5,29.2,30.1,29.8,29.8,27.5,27.1,26.2,25.3,25.5,25.1,27.6,27.3,29.3,null,29.7,31.1,29.7,28.5,26.9,26.2,26.4,27,27.5,28.1,28.2,27.3,26.6]},{"name":"长堤东","low":[25.2,26.7,null,27,28.8,30.7,30,29.2,27.1,27.4,26.2,24.1,23.9,null,28.2,27.5,28.6,27.8,30,null,28.4,26.9,26.5,26.8,26.5,26.4,27.2,28.5,28.1,26,25]},{"name":"环山路","low":[null,26,25.5,27.2,29.9,31,29.1,28.1,26.9,27.4,25.5,23.2,24.2,25.8,28.4,26.5,27.6,27.7,30,30.3,27.6,27.2,27.6,27,25.5,25.4,27.1,28.4,27.3,25.2,25.3]},{"name":"松林湾","low":[24.9,25.1,25.2,27.4,29.3,29.3,27.5,27.9,27.3,27,24.6,22.9,24.4,25.2,26.7,25,27.5,28,29.6,29.5,27.3,27.4,27,25.3,24,25.3,27.4,28,26.5,24.9,25.5]},{"name":"北岭","low":[22.8,23.4,24.3,26.2,27.4,27.8,27.3,28,26.2,25,23,22,23.2,null,25.2,24.8,27.5,26.9,27.6,27.9,26.5,26.2,25,23.8,23.9,25.3,26.3,25.9,24.9,24.1,null]}];
const rides=[[1,2,0],[1,1,0],[0,1,0],[0,0,0],[1,1,0],[4,3,1],[15,9,4],[38,18,9],[46,22,13],[27,17,8],[21,13,8],[24,14,10],[25,16,12],[22,15,10],[20,13,9],[23,14,11],[29,17,13],[41,23,15],[53,26,18],[46,25,16],[29,18,12],[21,14,9],[12,10,5],[6,6,2]];
const graph=by("clock"),data=rides;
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
  const buttons=[...document.querySelectorAll('#period button')];
  function select(i){
    const [from,to,title]=windows[i],hour=t=>String(t).padStart(2,'0')+':00';
    const label=hour(from)+'–'+hour(to), sums=[0,0,0];beam.setAttribute('d',path(inner,250,0,ang(4)));beam.style.transform='rotate('+(from*15)+'deg)';by('when').textContent='一座城市的'+title;
    slices.forEach((p,h)=>{const active=h>=from&&h<to;p.forEach((m,j)=>{if(m)m.style.opacity=active?'1':'.28';if(active)sums[j]+=data[h][j]})});
    const total=sums.reduce((n,v)=>n+v,0);
    const byId=id=>document.getElementById(id);byId('sum').textContent=total;byId('window').textContent=label;lab.textContent=title;clocktime.textContent=label;
    byId('modes').replaceChildren(...sums.map((v,j)=>{const el=document.createElement('span'),dot=document.createElement('i');dot.style.setProperty('--c',colors[j]);el.append(dot,names[j]+' '+v);return el;}));
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    graph.setAttribute('aria-label',title+' '+label+'，'+total+' 千次出行。'+sums.map((v,j)=>names[j]+' '+v).join('，'));
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));select(2);

const $=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>Array.from(p.querySelectorAll(s));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const play=(el,frames,duration=220)=>{if(!reduce.matches&&el.animate)el.animate(frames,{duration,easing:'cubic-bezier(.22,1,.36,1)'})};
const catalog=JSON.parse(by('catalog').textContent);
function segmented(id,initial,fn){
 const options=all('button',by(id));
 function go(u){options.forEach((e,i)=>e.setAttribute('aria-pressed',String(i===u)));fn(u)}
 options.forEach((e,i)=>e.addEventListener('click',()=>go(i)));
 go(initial);
}
const hall=by('hall');
const seatsList=[];
hall.innerHTML='<path d="M255 17Q390 46 525 17" stroke="#997c58" fill="none" stroke-width="2"/><text y="65" x="390" text-anchor="middle" fill="#806743" font-size="21">舞 台</text>';
seats.rows.forEach((row,i)=>{
 const r=194+i*23+(i>=6?14:0);
 row.forEach((line,block)=>{
  const len=line.length;
  [...line].forEach((s,index)=>{
   const a=(block-1)*.616+((index+.5)/len-.5)*.529;
   const g=document.createElementNS(ns,'g');
   const x=390+r*Math.sin(a),y=-52+r*Math.cos(a),w=Math.min(17.4,.44*r/len);
   g.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+') rotate('+(-a*180/Math.PI).toFixed(2)+')');
   g.innerHTML='<rect x="'+(-w/2)+'" y="-8" width="'+w+'" height="14.5" rx="3" stroke-width="1.6"/><path d="M'+(-w/2)+' 10h'+w+'" stroke-width="2.5" stroke-linecap="round"/><title/>';
   hall.append(g);
   seatsList.push({g,s,index,line,t:'第 '+(i+1)+' 排'+['左','中','右'][block]+'区 '+(index+1)+' 座'});
  });
 });
});
segmented('party',0,j=>{
 const n=j+2;
 let count=0;
 for(const entry of seatsList){
  const {g,s,index,line,t}=entry;
  const before=line.slice(0,index).split('1').pop().length;
  const after=line.slice(index+1).split('1')[0].length;
  const linked=s==='0'&&before%n+1+after>=n;
  const color=linked?'#dd3213':s==='0'?'#806f5b':'#192328';
  if(linked)count++;
  g.children[0].setAttribute('fill',s==='0'&&!linked?'#f4ead8':color);
  g.children[0].setAttribute('stroke',color);g.children[1].setAttribute('stroke',color);
  g.children[2].textContent=t+(linked?'，可连座':s==='0'?'，剩余空座':'，已售');
 }
 by('pairs').textContent=count/n+' 组连座';
 hall.setAttribute('aria-label','19:30 场，共 342 席。深色 294 席已售，红色 '+count+' 席可组成 '+count/n+' 组 '+n+' 人座，空心 '+(48-count)+' 席不能再成组。');
 play(by('pairs'),[{opacity:.4,transform:'translateY(4px)'},{opacity:1,transform:'none'}]);
});
segmented('degrees',1,j=>{
 const limit=27+j,plot=by('heatmap');
 let v='<defs><pattern id="stripe" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(29)"><rect width="2.5" height="7" fill="#a7a6ae"/></pattern></defs>';
 const n=heat.map(s=>s.low.filter(t=>t!==null&&t>=limit).length);
 heat.forEach((station,i)=>{
  const y=31+i*36;
  v+='<text x="0" y="'+(y+23)+'" font-size="20" fill="#f8eeee">'+station.name+'</text>';
  station.low.forEach((t,d)=>{
   const x=97+d*17;
   if(!i&&[0,4,9,14,19,24,30].includes(d))v+='<text x="'+(x+6)+'" y="20" text-anchor="middle" font-size="18" fill="#c7bfd3">'+(d+1)+'</text>';
   v+='<rect x="'+x+'" y="'+y+'" width="14" height="30" fill="'+(t===null?'url(#stripe)':t<limit?'#42435e':t>limit+2?'#ff7e56':'#ffce78')+'"><title>'+station.name+' 7 月 '+(d+1)+' 日 '+(t===null?'缺测':t+'℃')+'</title></rect>';
  });
  v+='<text x="684" y="'+(y+23)+'" text-anchor="end" font-size="20" fill="#ffce78">'+n[i]+' 夜</text>';
 });
 plot.innerHTML=v;
 const alt='最低温达到 '+limit+'℃ 的夜晚：沿江新城 '+n[1]+' 夜，城西货场确认 '+n[0]+' 夜、缺测 4 夜。';
 by('hotline').textContent=alt;plot.setAttribute('aria-label',alt);play(plot,[{opacity:.7},{opacity:1}]);
});
const resize=()=>{for(const stack of all('.masonry')){
 if(innerWidth<=700){stack.classList.remove('stacked');continue;}
 const gap=parseFloat(getComputedStyle(stack).columnGap),vGap=parseFloat(getComputedStyle(stack).rowGap);
 const fraction=parseFloat(getComputedStyle(stack).getPropertyValue('--fraction'))||.5;
 const sizes=[(stack.clientWidth-gap)*fraction,(stack.clientWidth-gap)*(1-fraction)],heights=[0,0];
 stack.classList.add('stacked');
 for(const [n,item] of Array.from(stack.children).entries()){
  const i=stack.classList.contains('opening')||stack.classList.contains('decks')?n%2:heights[0]<=heights[1]?0:1;
  item.style.setProperty('--width',sizes[i]+'px');item.style.setProperty('--y',heights[i]+'px');
  item.style.setProperty('--x',(i?sizes[0]+gap:0)+'px');
  heights[i]+=item.getBoundingClientRect().height+vGap;
 }
 stack.style.setProperty('--stack-height',Math.max(...heights)-vGap+'px');
}};
resize();
if('ResizeObserver'in window){
 const ro=new ResizeObserver(resize);all('.masonry>.item').forEach(el=>ro.observe(el))
}
addEventListener('resize',resize);
document.fonts.ready.then(resize);
const mast=$('.mast'),sections=all('.chapter');
const readPosition=()=>{
 const s=sections.filter(el=>el.getBoundingClientRect().top<=mast.offsetHeight+28&&el.getBoundingClientRect().bottom>mast.offsetHeight+28).pop();
 const id=s?s.id:'';
 if(mast.dataset.ch!==id){
  mast.dataset.ch=id;
  all('nav a',mast).forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
 }
 mast.classList.toggle('scrolled',scrollY>4);
};
addEventListener('scroll',readPosition,{passive:true});readPosition();
if('IntersectionObserver'in window&&!reduce.matches){
 const io=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(!entry.isIntersecting)return;
  const item=entry.target;io.unobserve(item);
  if(item.closest('.brands'))play(item,[{clipPath:'inset(0 0 14% 0)'},{clipPath:'inset(0 0 0 0)'}],470);
  else play(item,[{transform:'translateY(12px)',opacity:.7},{transform:'none',opacity:1}],340);
 }),{rootMargin:'0px 0px 20px'});
 all('.chapter .item,.proof,.light,.denim,.juice,.zhe').forEach(x=>io.observe(x));
}
const viewer=by('viewer'),screen=$('.screen'),pick=$('.pick'),zoom=by('zoom'),out=by('download');
let arr=[],pos=0,owner,scrollAt;
function changePage(i){
 pos=(i+arr.length)%arr.length;
 const image=new Image();image.src=arr[pos][0];image.alt=arr[pos][1];
 screen.classList.remove('magnify');zoom.textContent='放大';
 screen.replaceChildren(image);
 screen.scrollTop=screen.scrollLeft=0;
 image.onclick=()=>zoom.click();
 play(image,[{opacity:.58,transform:'translateX(8px)'},{opacity:1,transform:'none'}]);
 all('button',pick).forEach((b,n)=>b.setAttribute('aria-pressed',String(n===pos)));
}
zoom.onclick=()=>{
 const big=screen.classList.toggle('magnify');zoom.textContent=big?'适应':'放大';
 if(!big)screen.scrollTop=screen.scrollLeft=0;
};
function present(el){
 const data=catalog[el.dataset.open];
 owner=el;scrollAt=scrollY;
 by('v-title').textContent=data.title;
 by('v-info').textContent=data.info;
 if(data.source){
  const l=document.createElement('a');l.href=data.source;l.textContent=' 论文来源 ↗';l.rel='noopener';l.target='_blank';by('v-info').append(l)
 }
 pick.replaceChildren();arr=data.imgs||[];
 screen.classList.remove('magnify');
 zoom.hidden=!arr.length;
 out.hidden=!data.dl;
 if(data.dl){out.href=data.dl[0];out.textContent=data.dl[1];out.target='_blank';out.rel='noopener'}
 if(arr.length){
  arr.forEach(([src,alt],j)=>{
   const b=document.createElement('button'),im=new Image();im.src=src;im.alt=alt;b.append(im);
   b.onclick=()=>changePage(j);b.title=alt;pick.append(b);
  });
  changePage(Number(el.dataset.page||0));
 }else{
  const f=document.createElement('iframe');f.title=data.title;f.sandbox='allow-scripts allow-downloads';f.src=data.web;
  screen.replaceChildren(f);
 }
 viewer.showModal();
}
by('close').onclick=()=>viewer.close();
viewer.addEventListener('click',e=>{if(e.target===viewer&&e.target!==screen)viewer.close()});
viewer.addEventListener('close',()=>{
 screen.replaceChildren();pick.replaceChildren();
 owner.focus({preventScroll:true});if(Math.abs(scrollY-scrollAt)>1)scrollTo({top:scrollAt,behavior:'instant'});
});
viewer.addEventListener('keydown',e=>{
 if(!arr.length||screen.classList.contains('magnify'))return;
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();changePage(pos+(e.key==='ArrowRight'?1:-1))}
});
let gesture=null;
screen.addEventListener('touchstart',e=>{gesture=e.touches.length===1?e.touches[0]:null},{passive:true});
screen.addEventListener('touchend',e=>{
 if(!gesture||!arr.length||screen.classList.contains('magnify'))return;
 const dx=e.changedTouches[0].clientX-gesture.clientX,dy=e.changedTouches[0].clientY-gesture.clientY;
 if(Math.abs(dx)>55&&Math.abs(dy)<45)changePage(pos+(dx<0?1:-1));gesture=null;
},{passive:true});
all('[data-open]').forEach(el=>el.addEventListener('click',()=>present(el)));
all('[data-deck]').forEach(deck=>{
 const imgs=catalog[deck.dataset.deck].imgs, cover=$('.plate',deck), output=$('output',deck);
 let index=Number(cover.dataset.page);
 all('[data-step]',deck).forEach(button=>button.addEventListener('click',()=>{
  const dir=Number(button.dataset.step);index=(index+dir+imgs.length)%imgs.length;
  const image=$('img',cover);image.src=imgs[index][0];image.alt=imgs[index][1];
  output.textContent=(index+1)+' / '+imgs.length;
  cover.dataset.page=$('.caption',deck).dataset.page=String(index);
  all('.spread button',deck).forEach((btn,j)=>{
   let alt=(index+j+1)%imgs.length;btn.dataset.page=String(alt);$('img',btn).src=imgs[alt][0];$('img',btn).alt=imgs[alt][1];
  });
  play(image,[{opacity:.48,transform:'translateX('+(dir*12)+'px)'},{opacity:1,transform:'none'}]);
 }));
});
by('split').oninput=e=>{const v=e.target.value;$('.compare').style.setProperty('--cut',v+'%');e.target.setAttribute('aria-valuetext','改前原稿显示 '+v+'%')};
all('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{
 const k=b.dataset.copy;
 const text='请从 https://github.com/jigongxian900-dotcom/jee-'+k+'-skill 安装 jee-'+k+'，先核对许可和安装文档，检查是否已存在同名版本，如有冲突先问我；按仓库说明安装并验证，反馈版本与安装位置。';
 try{await navigator.clipboard.writeText(text);b.textContent='已复制';setTimeout(()=>b.textContent='复制安装请求',2200)}
 catch{
 const row=b.closest('.installrow'),t=$('textarea',row)||document.createElement('textarea');t.value=text;t.readOnly=true;t.setAttribute('aria-label','安装请求，请自行复制');row.append(t);t.select()
 }
}));

})();
/* All artwork is local. Generated SVG contains only paths, shapes and live text. */
(() => {
  const el = id => document.getElementById(id);
  const en = document.documentElement.lang === 'en';
  const tr = (zh, english) => en ? english : zh;
  const svg = (width, height, title, art) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${title}" font-family="Arial,Helvetica,sans-serif"><title>${title}</title>${art}</svg>`;
  const save = (name, markup) => {
    const url = URL.createObjectURL(new Blob([markup], {type:'image/svg+xml;charset=utf-8'}));
    const a = document.createElement('a');
    a.href = url;
    a.download = name + '.svg';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
  };

  // PLIIO and ZUZU. Adapted from Jee Brand studies.js. Moving the slider takes precedence over page scroll.
  const duration = 4200;
  const motion = el('motion-art'), play = el('motion-toggle'), seek = el('motion-seek');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0, last, frame;
  function drawFold() {
    const t = Number(seek.value) / 1000;
    const e = (1 - Math.cos(t * Math.PI)) / 2;
    const word = t < .33 ? 'Dawn' : t < .66 ? 'Noon' : 'Dusk';
    const fold = n => {
      const x = 1360 - 900*n + 300*n*n + 150*n**5;
      const y = 562 - (.23 + .77*e) * (585*n + 52*Math.sin(n*2*Math.PI) - 80*n*n);
      return [x.toFixed(1), y.toFixed(1)];
    };
    const leaves = Array.from({length:38}, (_,i) => {
      const a=fold(i/38), b=fold((i+.42)/38), c=fold((i+1)/38);
      const edge=(602-42*i/38).toFixed(1);
      const l=0.48+0.5*Math.sin(Math.PI*(i+2)/42);
      return `<g opacity="${l.toFixed(2)}">
        <path d="M${edge} 564L${a} L${b[0]-9} ${+b[1]+8}Z" fill="url(#shadow)" />
        <path d="M${edge} 564L${b[0]-9} ${+b[1]+8} L${c}Z" fill="url(#light)" />
        <path d="M${edge} 564L${a}" stroke="#ffdfa2" stroke-width="1.5"/></g>`;
    }).join('');
    frame = svg(1440,640, 'PLIIO / ' + word,`
      <defs>
        <radialGradient id="night" cx="53%" cy="90%" r="64%"><stop stop-color="#9c4422"/><stop offset=".58" stop-color="#421819"/><stop offset="1" stop-color="#270d14"/></radialGradient>
        <linearGradient id="light" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#fff5bc"/><stop offset=".56" stop-color="#f6cb79"/><stop offset="1" stop-color="#fce4ad"/></linearGradient>
        <linearGradient id="shadow" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#ffcd77"/><stop offset=".6" stop-color="#a54d24"/><stop offset="1" stop-color="#833f30"/></linearGradient>
      </defs>
      <rect width="1440" height="640" fill="url(#night)"/>
      <g color="#fceaca" transform="translate(66 66) scale(.78)"><path d="M0 180V0h42Q91 0 91 53T42 106H2 M110 0v180h73 M205 0v180 M236 0v180" fill="none" stroke="currentColor" stroke-width="7"/><ellipse cx="339" cy="90" rx="75" ry="92" fill="none" stroke="currentColor" stroke-width="7"/></g>
      <text x="66" y="455" font-size="20" fill="#eed3ac" letter-spacing="4">FOLD STUDIES</text>
      <text x="64" y="557" font-family="Georgia, serif" font-size="88" letter-spacing="-4" fill="#fceaca">${word}</text>
      <g id="folds">${leaves}</g>
      <path d="M557 565H1366" stroke="#ffcf91" stroke-width="2"/>
      <path d="M557 571H1366" stroke="#160c0a" stroke-width="9"/>`);
    motion.innerHTML=frame;
    el('motion-clock').textContent=(t*duration/1000).toFixed(1)+' / 4.2 s';
    seek.setAttribute('aria-valuetext', word+' · '+el('motion-clock').textContent);
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    play.textContent = reduced.matches ? tr('下一帧','Next pose') :
      (+seek.value===0 || +seek.value===1000 ? tr('播放一次','Play once') : tr('继续播放','Resume'));
  }
  function tick(time) {
    seek.value = Math.min(1000, (time - last) * 1000 / duration);
    drawFold();
    if (+seek.value >= 1000) stop();
    else raf=requestAnimationFrame(tick);
  }
  play.onclick = () => {
    if (raf) return stop();
    if (reduced.matches) {
      seek.value = +seek.value >= 1000 ? 0 : +seek.value<500 ? 500 : 1000;
      return drawFold();
    }
    if (+seek.value>=1000) seek.value=0;
    play.textContent=tr('暂停','Pause');
    last=performance.now()-Number(seek.value)*duration/1000;
    raf=requestAnimationFrame(tick);
  };
  seek.oninput=()=>{stop(); drawFold();};
  el('motion-save').onclick=()=>{stop(); save('pliio-'+seek.value,frame);};
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stop();});
  reduced.addEventListener('change',stop);
  stop();drawFold();

  // 02: The central silhouette stays the same across three different cuts.
  function cutFruit(n,ink,pulp,name) {
    const w=(248*Math.sin(Math.PI/n)).toFixed(1);
    const slices=Array.from({length:n},(_,i)=>`<path transform="rotate(${i*360/n})" d="M-9-170Q0-152 9-170L${w}-245Q${+w+8}-257 ${+w-1}-267Q0-296 -${+w-1}-267Q-${+w+8}-257 -${w}-245Z"/>`).join('');
    return `<circle r="318" fill="${ink}"/><circle r="303" fill="#fff2cf"/>
      <g fill="${pulp}">${slices}</g>
      <circle r="176" fill="#fff2cf"/><circle r="166" fill="${ink}"/>
      <g fill="#fff2cf" transform="translate(0 -15) scale(.91)"><path d="M-119-86 Q-116-103-92-103L-17-103 Q17-103 4-83L-55-34L-27-39Q7-44-4-19Q-8-5-25-5H-116Q-142-8-125-26L-66-73L-101-69Q-127-66-119-86ZM16-84Q20-104 39-104H51Q69-100 62-83L49-48Q42-33 58-35Q69-36 73-50L88-91Q95-107 116-103Q138-101 128-77L114-40Q99-5 50-5Q-10-5 4-46Z"/><g transform="translate(0 105)"><path d="M-119-86 Q-116-103-92-103L-17-103 Q17-103 4-83L-55-34L-27-39Q7-44-4-19Q-8-5-25-5H-116Q-142-8-125-26L-66-73L-101-69Q-127-66-119-86ZM16-84Q20-104 39-104H51Q69-100 62-83L49-48Q42-33 58-35Q69-36 73-50L88-91Q95-107 116-103Q138-101 128-77L114-40Q99-5 50-5Q-10-5 4-46Z"/></g></g>
      <text y="114" fill="#fff2cf" font-size="18" font-weight="bold" letter-spacing="1" text-anchor="middle">${name}</text>`;
  }
  let range;
  function drawFruit() {
    const mono=el('mono').checked;
    const fruit = [[8,'#cd211c','#f65118','BLOOD ORANGE'],[10,'#155439','#70a628','LIME'],[12,'#c11751','#f75278','PINK GRAPEFRUIT']];
    range=svg(2130,740,'ZUZU / Blood orange, lime and pink grapefruit',
      `<rect width="2130" height="740" fill="${mono?'#ede9df':'#88e3db'}"/>`+
      fruit.map(([n,ink,pulp,name],i)=>`<g id="fruit-${n}" transform="translate(${367+698*i} 370)">${cutFruit(n,mono?'#191917':ink,mono?'#191917':pulp,name)}</g>`).join(''));
    el('fruit-art').innerHTML=range;
  }
  el('mono').onchange=drawFruit;
  el('fruit-save').onclick=()=>save(el('mono').checked?'zuzu-ink':'zuzu-flavours',range);
  drawFruit();


  let manual=false, lastTick=-1;
  ['pointerdown','input','keydown'].forEach(evt=>[seek,play,el('motion-save')].forEach(b=>b.addEventListener(evt,()=>manual=true)));
  function track(){
    if(manual||reduced.matches||document.hidden) return;
    const box=motion.getBoundingClientRect();
    if(box.top>innerHeight||box.bottom<0)return;
    const v= Math.max(0,Math.min(1000, Math.round((.9-box.top/innerHeight)*1720/20)*20));
    if (lastTick!==v){seek.value=v;drawFold();lastTick=v}
  }
  let tickQueued=false;
  addEventListener('scroll',()=>{if(!tickQueued){tickQueued=true;requestAnimationFrame(()=>{track();tickQueued=false;});}},{passive:true});
  track();
})();
