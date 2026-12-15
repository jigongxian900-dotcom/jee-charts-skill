'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {render}=require('../../scripts/first-draft-entry.cjs');
const out=path.join(__dirname,'../../docs/portfolio');
const check=process.argv.includes('--check');
for(const id of ['seats','wind','flow','seeds','ferry','repair','rivers','edition','heat','returns']){
  const input=JSON.parse(fs.readFileSync(path.join(out,'data',id+'.json'),'utf8'));
  const authored=!input.delivery;
  const {route,html}=render(authored?{delivery:'figure',chart:input}:input);
  assert.equal(route.status,authored?'author':'ready',JSON.stringify(route));
  const result=authored?fs.readFileSync(path.join(__dirname,id+'.html'),'utf8')
    .replace('{{DATA}}',()=>JSON.stringify(input).replaceAll('<','\\u003c')):html.replace(/^[ \t]+$/gm,'');
  const file=path.join(out,id+'.html');
  assert.ok(result && !result.includes('{{DATA}}'),id);
  if(check)assert.equal(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')===result.replace(/\r\n/g,'\n'),true,id+' differs; rebuild with node examples/field-notes/build.cjs');
  else fs.writeFileSync(file,result);
  console.log(id,route.status,route.path,Buffer.byteLength(result));
}

const seats=fs.readFileSync(path.join(out,'seats.html'),'utf8');
const gallery=fs.readFileSync(path.join(__dirname,'gallery.html'),'utf8')
 .replace('{{BASE}}',()=>seats.match(/<style>([\s\S]+?)<\/style>/)[1])
 .replace('{{SEATS}}',()=>seats.match(/<section>[\s\S]+?<\/section>/)[0].replace('<section>','<section id="hall">').replace('<h1>','<div class="ticketline">01　/　剧场座席　·　模拟场次</div><h1>'))
 .replace('{{SEAT_SCRIPT}}',()=>seats.match(/<script id="source"[\s\S]+<\/script>/)[0])
 .replace(/{{LINKS:(\w+):([^}]+)}}/g,(_,id,label)=>'<div class="links"><a class="go" href="'+id+'.html">'+label+' ↗</a><a href="'+id+'.html" download>下载 HTML</a><a href="data/'+id+'.json" download>源数据</a></div>');
assert.ok(!gallery.includes('{{'));
const index=path.join(out,'index.html');
if(check)assert.ok(fs.readFileSync(index,'utf8').replace(/\r\n/g,'\n')===gallery.replace(/\r\n/g,'\n'),'gallery differs');
else fs.writeFileSync(index,gallery);
console.log('index',Buffer.byteLength(gallery));
