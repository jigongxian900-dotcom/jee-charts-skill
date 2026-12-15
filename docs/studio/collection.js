"use strict";
// Each image comes from an existing public project. Pin the outside repositories
// so a later release cannot silently replace the work under its caption.
const account="jigongxian900-dotcom";
const repos=Object.fromEntries(["brand","ppt","charts"].map(k=>[k,"https://github.com/"+account+"/jee-"+k+"-skill"]));
const brand="https://raw.githubusercontent.com/"+account+"/jee-brand-skill/9b23e8eee7d913c337795d9e82b1f31c4aaf7c0f/media/jee-portfolio/";
const ppt="https://raw.githubusercontent.com/"+account+"/jee-ppt-skill/bb22eb3a2c31808b93a2e89275d48281d2aa5402/showcase/portfolio/";
const charts="../showcase/";
const collections={
  brand:{name:"Jee Brand",label:"品牌视觉",items:[
    {id:"after-rain",title:"雨后场",en:"After Rain",format:"香氛 · 包装设计",story:"雨停了，水面还留着一圈纹。把这圈纹从瓶身移到哑光纸盒，再压进试香纸，闻香的人也能把它带走。",frames:[["rain-launch","香氛主视觉，瓶身与水面"],["rain-pack","外盒与试香纸上的雨纹"]],action:"看包装与试香纸",href:"#02-雨后场-after-rain--香氛识别"},
    {id:"zhemai",title:"折麦",en:"Zhemai",format:"食品 · 零售陈列",story:"把燕麦脆片掰开，双层断面就是最醒目的产品说明。到货架前，海报里的两道斜线缩成价签旁的一对亮色标记。",frames:[["fold-poster","双层断面的食品海报"],["fold-retail","双斜线在货架上的应用"]],action:"看货架应用",href:"#01-折麦-zhemai--食品品牌与零售"},
    {id:"inlay",title:"嵌光",en:"Inlay",format:"美妆 · 电商摄影",story:"一束斜光先照亮罐身，再贴着膏体走。往下翻，读者能从取膏留下的弧线，看见卸妆膏推开的厚薄。",frames:[["inlay-launch","卸妆膏的产品主视觉"],["inlay-swatch","膏体推开的近景"]],action:"看膏体近景",href:"#03-嵌光-inlay--美妆电商"},
    {id:"reel",title:"三种质地",en:"Material Studies",format:"品牌短片 · 30 秒",story:"脆片的断口、水面的涟漪、膏体上的一道光。三段镜头里，产品的质地决定了画面如何衔接。",frames:[["jee-brand-reel-keyframes","三组品牌视觉的短片分镜"]],action:"下载短片",href:"/blob/main/CASEBOOK.md",film:true}
  ]},
  ppt:{name:"Jee PPT",label:"演示文稿",items:[
    {id:"street",title:"雨停以后",en:"After the Storm",format:"街区改造 · 9 页",story:"在一条 420 米长的街上，雨水往哪儿走，人从哪儿过？从街区地图切到路面剖面，检查 1.8 米干通道的设计目标。",folder:"rain-street",frames:[["frame-1","街区试点提案封面"],["frame-2","步行通道与排水剖面"]]},
    {id:"shoreline",title:"岸线鲜食",en:"Shoreline",format:"经营复盘 · 9 页",story:"存量门店和新店都带来增长，月底为什么还有缺口？拆开退出门店的影响，再沿六张原生图表追到晚档损耗与续租选择。",folder:"shoreline-ops",frames:[["frame-2","经营增量与退出缺口"],["frame-1","华东经营月会总览"]]},
    {id:"signal",title:"稀疏观测",en:"Sparse Signals",format:"研究汇报 · 8 页",story:"缺掉同样多的观测值，零散缺失和连续缺失，哪一种更难恢复？用 960 条合成记录，把三种重建方法放到一起比较。",folder:"signal-research",frames:[["frame-1","点阵中的信号与空缺"],["frame-2","从缺失比例转向缺失形态"]]},
    {id:"oat",title:"折麦提案",en:"Zhemai",format:"品牌提案 · 8 页",story:"双层断口先在封面上出现，接着变成包装的分界线。翻到上架计划，回看最初的识别元素在货架上还剩下多少。",folder:"fold-oat",frames:[["frame-1","食品品牌提案封面"],["frame-2","将产品细节转成视觉语言"]]}
  ]},
  charts:{name:"Jee Charts",label:"交互图表",items:[
    {id:"dispatch",title:"晚餐晚了",en:"Dinner Rush",format:"调度演示 · 19 页",story:"四个配送片区，只有一组支援人手。翻到第 13 页，改动补传订单数，看看支援应该留在北城，还是转去东岸。",src:"media/dispatch-1.jpg",caption:"四个片区的延迟走势",action:"进入调度演示",href:"dispatch-deck.html"},
    {id:"density",title:"工单密度",en:"Service Patterns",format:"交互分析 · 分布",story:"最密集的一簇工单，是否也最花钱？点击六边形网格，沿着支出层级查看工单数量与支出的关系。",src:"media/density.jpg",caption:"售后工单与支出的分布",action:"探索工单分布",href:"density.html"},
    {id:"river",title:"两处水尺",en:"Two Gauges",format:"水位观测 · 简报",story:"上游回到基准线时，下游还要等多久？沿着两条曲线找到各自回线的那一天，再对照逐日的水尺读数。",src:"media/brief.jpg",caption:"上下游回线相差一天",action:"打开单页简报",href:"brief.html",other:["读连续报告","report.html"]},
    {id:"rhythm",title:"城市节律",en:"Urban Rhythm",format:"时间序列 · 动效",story:"把一天卷成一只时钟，三种出行方式落在同一刻度。改变时刻，比较早晚高峰亮起来的扇区和累计读数。",src:"motion/rhythm-poster.png",caption:"二十四小时出行时钟",action:"拨动出行时钟",href:"motion/rhythm.html"}
  ]}
};
const $=id=>document.getElementById(id), num=n=>String(n).padStart(2,"0");
const groups=Object.keys(collections);
const all=groups.flatMap(kind=>collections[kind].items.map((item,i)=>({...item,kind,i})));
const dialog=$("viewer");
let current, frame=0;
function setText(id,value){$(id).textContent=value}
function src(item,n=0){
  if(item.kind==="charts")return charts+item.src;
  return (item.kind==="ppt"?ppt+item.folder+"/":brand)+item.frames[n][0]+".jpg";
}
function getWork(){
  const [kind,id]=location.hash.slice(1).split("/");
  return all.find(w=>w.kind===kind&&(!id||w.id===id))||all.find(w=>w.kind===kind)||all[0];
}
function setLink(id,url,txt){
  const a=$(id);
  if(txt)a.textContent=txt;
  a.href=url;
  if(url.startsWith("#")){a.removeAttribute("target");a.removeAttribute("rel")}
  else{a.target="_blank";a.rel="noopener noreferrer"}
}
function step(delta){
  const n=(all.indexOf(current)+delta+all.length)%all.length,w=all[n];
  location.hash=w.kind+"/"+w.id;
}
function imageState(){
  const w=current, caption=w.kind==="charts"?w.caption:w.frames[frame][1];
  const url=src(w,frame), hero=$("hero");
  $("fallback").hidden=true;hero.hidden=false;$("art").disabled=false;$("enlarge").disabled=false;
  hero.src=url;hero.alt=w.title+" · "+caption;
  setText("caption",caption);
  setText("plate","FIG. "+num(all.indexOf(w)+1)+(frame?"B":"A"));
  if(w.kind==="brand"&&!w.film){
    setText("action",frame?"返回主视觉":w.action);
    setLink("open","#"+w.kind+"/"+w.id);
    $("open").onclick=e=>{e.preventDefault();frame=1-frame;imageState()};
  }else if(w.kind==="ppt"){
    setLink("related","#"+w.kind+"/"+w.id,frame?"返回首图":"翻看另一页");
    $("related").onclick=e=>{e.preventDefault();frame=1-frame;imageState()};
  }
  if(dialog.open){
    $("large").src=url;$("large").alt=hero.alt;zoom(false);setText("vtitle",hero.alt);
  }
}
function draw(){
  const w=getWork(),group=collections[w.kind],start=all.findIndex(x=>x.kind===w.kind);
  const changed=!current||current.kind!==w.kind;
  current=w;frame=0;
  document.title=w.title+" · "+group.name+"｜Jee 作品选集";
  for(const a of $("categories").children)a.setAttribute("aria-current",String(a.hash==="#"+w.kind));
  setText("title",w.title);setText("en",w.en);setText("format",w.format);setText("story",w.story);
  setText("folio",num(all.indexOf(w)+1));setText("series",group.name.toUpperCase());
  $("open").onclick=$("related").onclick=null;
  setText("group",group.label+"　/　"+group.name);
  setLink("all",repos[w.kind],"查看 GitHub 仓库 ↗");
  if(w.kind==="brand"){
    if(w.film){setLink("open",brand+"jee-brand-showreel.mp4");setText("action",w.action)}
    setLink("related",repos.brand+w.href,w.film?"案例说明 ↗":"完整案例 ↗");
  }else if(w.kind==="ppt"){
    setLink("open",ppt+w.folder+"/"+w.folder+".pptx");setText("action","下载可编辑 PPTX");
  }else{
    setLink("open",charts+w.href);setText("action",w.action);
    setLink("related",charts+(w.other?w.other[1]:""),w.other?w.other[0]+" ↗":"更多图表 ↗");
  }
  for(const counter of document.querySelectorAll(".count"))counter.textContent=num(all.indexOf(w)+1)+" / "+num(all.length);
  imageState();
  if(changed){
    const row=$("thumbs");row.replaceChildren();
    group.items.forEach((item,index)=>{
      const a=document.createElement("a"),wrap=document.createElement("span"),img=document.createElement("img"),title=document.createElement("span"),n=document.createElement("span");
      a.className="thumb";a.href="#"+w.kind+"/"+item.id;
      wrap.className="preview";img.alt="";img.loading="lazy";img.src=item.film?brand+"brand-selected-cover.jpg":src({...item,kind:w.kind});if(item.film)a.setAttribute("data-reel","");
      wrap.append(img);title.className="caption";n.className="mono";n.textContent=num(start+index+1);
      title.append(n,item.title);a.append(wrap,title);row.append(a);
      a.onclick=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
        if(current.id===item.id){e.preventDefault();frame=0;imageState()}
        if($("art").getBoundingClientRect().top<0)document.querySelector("main").scrollIntoView({block:"start"});
      }};
    })
  }
  Array.from($("thumbs").children).forEach((a,i)=>a.setAttribute("aria-current",String(i===w.i)));
}
function zoom(on){$("large").classList.toggle("zoom",on);$("large").setAttribute("aria-pressed",String(on));$("large").parentElement.scrollTo(0,0)}
function enlarge(){
  if($("hero").hidden)return;
  dialog.showModal();
  imageState();$("exit").focus();
}
$("art").onclick=$("enlarge").onclick=enlarge;
$("exit").onclick=()=>dialog.close();
$("large").onclick=()=>zoom(!$("large").classList.contains("zoom"));
$("large").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();$("large").click()}};
$("hero").onerror=()=>{$("hero").hidden=true;$("fallback").hidden=false;$("art").disabled=true;$("enlarge").disabled=true};
for(const id of ["controls","vcontrols"]){
  const el=$(id);
  el.innerHTML='<button class="icon" aria-label="上一件"><svg aria-hidden="true" style="transform:rotate(180deg)"><use href="#arrow"/></svg></button><span class="count mono"></span><button class="icon" aria-label="下一件"><svg aria-hidden="true"><use href="#arrow"/></svg></button>';
  el.firstElementChild.onclick=()=>step(-1);el.lastElementChild.onclick=()=>step(1);
}
window.addEventListener("hashchange",draw);
window.addEventListener("keydown",e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.defaultPrevented||e.repeat)return;
  if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();step(e.key==="ArrowLeft"?-1:1)}
});
draw();
