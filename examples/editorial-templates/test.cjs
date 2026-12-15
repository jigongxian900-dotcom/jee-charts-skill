'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawnSync}=require('node:child_process');
const {build}=require('./build.cjs');
const dir=path.resolve(__dirname,'../../docs/templates/editorial');
const root=path.resolve(process.env.JEE_REPO||path.join(__dirname,'../..'));
const {inspect}=require(path.join(root,'scripts/first-draft-entry.cjs'));
const lib=require(path.join(dir,'manifest.json'));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'jee-edit-check-'));
const probe={
 // sample metric page, original, replacement, mutation
 post:[0,'−8.92','−8.21',d=>d.rows[1][3]+=10],
 grove:[0,'+3,290','+3,302',d=>d.rows[0][3]+=1],
 tide:[0,'2','3',d=>d.rows[1][4]=61],
 midnight:[2,'76.9%','77.8%',d=>d.rows[0][2]+=10],
 loom:[2,'25%','0%',d=>d.limit=6],
 airtime:[0,'34.7%','33.6%',d=>{d.rows[0][1]+=10;d.rows[0][2]-=10}],
 lasttrain:[3,'89','69',d=>d.extra=80],
 press:[2,'换墨','对版',d=>d.rows[2][1]=60],
 kiln:[3,'常温','缓烧',d=>d.minimum=450],
 observatory:[0,'90','129',d=>d.rows[3][3]=100],
 reserve:[3,'21','16',d=>d.opening=40],
 bookshop:[2,'43.2','86.4',d=>d.lift=10]
};
assert.deepEqual(new Set(lib.map(t=>t.id)),new Set(Object.keys(probe)));
assert.equal(lib.length,12);
const masks=html=>[...html.matchAll(/<div class="measure"><strong[^>]*>([^<]+)<\/strong>/g)].map(a=>a[1]);
let errors=0;
try{
 for(const item of lib){
 const {id,type,preview,spec,thumbnail,fields}=item;
 for(const asset of [preview,spec,thumbnail])assert(fs.statSync(path.join(dir,asset)).size>500,asset);
 const original=JSON.parse(fs.readFileSync(path.join(dir,spec),'utf8'));
 assert.equal(original.delivery,type);assert.equal(original.template,id);assert.deepEqual(original.columns,fields);
 const route=inspect(original);assert.equal(route.status,'author');assert.equal(route.delivery,type);
 const text=build(original);
 assert.equal(text,fs.readFileSync(path.join(dir,preview),'utf8'));
 assert(!/https?:\/\/|file:\/\/|[A-Z]:\\|\/Users\/|\/tmp\//.test(text),'external path');
 assert.equal(masks(text).length,type==='deck'?4:3);
 for(const mark of text.matchAll(/left:([\d.]+)%;/g))assert(+mark[1]<=100.0001,id+': mark out of range');
 const [index,before,after,mutate]=probe[id],edit=structuredClone(original);
 mutate(edit.data);
 const file=path.join(tmp,id+'.json'),out=path.join(tmp,id+'.html');
 fs.writeFileSync(file,JSON.stringify(edit));
 const cli=()=>spawnSync(process.execPath,[path.resolve(__dirname,'build.cjs'),file,out],{encoding:'utf8'});
 const run=cli();assert.equal(run.status,0,run.stderr);
 const changed=fs.readFileSync(out,'utf8');
 assert.notEqual(cli().status,0,'output must not be overwritten');
 assert.equal(fs.readFileSync(out,'utf8'),changed);
 assert.notEqual(changed,text);
 const got=[masks(text)[index],masks(changed)[index]];
 if(JSON.stringify(got)!==JSON.stringify([before,after])){errors++;console.error(id,got,'expected:',before,after)}
 else console.log(id,before,'->',after);
 const bad=structuredClone(original);bad.data.rows[0][1]=-1;assert.throws(()=>build(bad),id+': reject negative values');
 const unsafe=structuredClone(original);unsafe.data.rows[0][0]='<img>';assert.throws(()=>build(unsafe));
 const scope=structuredClone(original);scope.source='<img src=x>';assert(!build(scope).includes('<img src=x>'));
 }
 assert.equal(errors,0);
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
