'use strict';
const fs=require('node:fs'),p=require('node:path');
const css=fs.readFileSync(p.join(__dirname,'../assets/c25.css'),'utf8');
const doc=s=>'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Jee Charts · C25</title><style>'+css+'</style><main>'+s+'</main>';
const single=r=>doc(r.html);
module.exports={doc,single};
