'use strict';
const fs=require('node:fs');
const path=require('node:path');
const here=file=>path.join(__dirname,file);
const out=here('../../docs/templates');
const read=file=>fs.readFileSync(file,'utf8');
const lib=require('./charts.js');
const input=process.argv.slice(2);
if(input.length===2){
 const spec=JSON.parse(read(input[0]).replace(/^\ufeff/,''));
 const {svg,summary}=lib.draw(spec,true);
 if(!input[1].endsWith('.svg'))throw Error('请指定 .svg 输出路径。');
 fs.writeFileSync(input[1],svg+'\n',{flag:'wx'});
 console.log(summary);
}else{
 if(input.length>1||input.length===1&&input[0]!=='--check')throw Error('用法：node build.cjs [--check] 或 node build.cjs 输入.json 输出.svg');
 const ed=JSON.parse(read(path.join(out,'editorial/manifest.json')));
 const used=new Set(lib.list.map(t=>t.id));
 for(const t of ed){
  if(!/^[a-z][a-z0-9-]*$/.test(t.id)||used.has(t.id)||!['report','deck'].includes(t.type))throw Error(t.id);
  used.add(t.id);
  for(const [k,ext] of [['thumbnail','png'],['spec','json'],['preview','html']]){
   if(t[k]!==t.id+'.'+ext||!fs.statSync(path.join(out,'editorial',t[k])).size)throw Error(t.id+' '+ext);
  }
 }
 const code=read(here('charts.js')).trimEnd();
 if(/<\/script/i.test(code))throw Error('Unexpected closing tag in SVG engine');
 const html=read(here('shell.html')).replace('/* works */',()=>JSON.stringify(ed).replaceAll('<','\\u003c')).replace('/* engine */',()=>code);
 const target=path.join(out,'index.html');
 const inventory=JSON.stringify({
  schemaVersion:1,
  charts:lib.list.map(t=>({
   id:t.id, name:t.name, task:t.job, question:t.ask, hint:t.hint, minRows:t.n, maxRows:t.m,
   fields:t.headers.map((name,i)=>({name,type:lib.kinds[t.sig[i]]})), route:'#chart/'+t.id,
   examples:[lib.sample(t.id),lib.sample(t.id,1)]
  })),
  editorial:ed.map(t=>({...t,route:'#'+t.type+'/'+t.id,preview:'editorial/'+t.preview,spec:'editorial/'+t.spec,thumbnail:'editorial/'+t.thumbnail}))
 },null,2)+'\n';
 const registry=path.join(out,'catalog.json');
 if(input.includes('--check')){
  if(read(target)!==html||read(registry)!==inventory)throw Error('请重新生成模板库。');
 }else{fs.writeFileSync(target,html);fs.writeFileSync(registry,inventory)}
 console.log('Charts: '+lib.list.length+', reports: '+ed.filter(t=>t.type==='report').length+', decks: '+ed.filter(t=>t.type==='deck').length+' · '+Buffer.byteLength(html)+' bytes');
}
