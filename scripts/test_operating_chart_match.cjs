const a=require('node:assert/strict'),r=require('./operating-chart-match.cjs'),v=require('./pair-viz.cjs');
const make=(k,i='movement',w=600)=>({intent:i,plotWidth:w,rows:Array.from({length:k},(_,j)=>({label:'组'+j,before:100+10*j,after:170+10*j}))});
for(const n of [2,3,4]){a.equal(r.recommend(make(n,'absolute')).id,'paired-bar');a.equal(r.recommend(make(n,'movement')).id,'dumbbell');}
a.equal(r.recommend(make(6)).id,'dumbbell');a.equal(r.recommend(make(6,'movement',300)).id,'paired-bar');a.equal(r.recommend(make(6,'absolute')).id,'paired-bar');
const close=make(7);close.rows=close.rows.map(r=>({...r,after:r.before+1}));a.equal(r.recommend(close).id,'paired-bar');
const bad=make(2);bad.rows[0].after=null;a.equal(r.recommend(bad).id,'value-table');
a.equal(r.recommend({intent:'target',rows:[{label:'A',actual:8,target:null}]}).id,'value-table');
a.equal(r.recommend({intent:'target',rows:[{label:'A',actual:8,target:10}]}).id,'actual-plan');
a.equal(r.recommend({intent:'contribution',additive:true,sequential:true,totalDelta:3,rows:[{label:'增',delta:10},{label:'减',delta:-3}]}).id,'value-table');
a.equal(r.recommend({intent:'contribution',additive:true,sequential:true,totalDelta:7,rows:[{label:'增',delta:10},{label:'减',delta:-3}]}).id,'waterfall');
a.equal(r.recommend({intent:'contribution',additive:true,sequential:false,totalDelta:7,rows:[{label:'增',delta:10},{label:'减',delta:-3}]}).id,'signed-bar');
a.equal(r.recommend({intent:'trend',orderedTime:true,rows:[{label:'一月',actual:8},{label:'二月',actual:11},{label:'三月',actual:13}]}).id,'time-line');
const paired=v.draw(make(2,'absolute'));a.equal(paired.route.id,'paired-bar');a.equal((paired.html.match(/data-before=/g)||[]).length,2);a.equal((paired.html.match(/data-after=/g)||[]).length,2);a.match(v.draw(make(6)).html,/data-chart-template="dumbbell"/);
console.log('Chart chooser: 14 scenario checks plus rendering shape');
a.equal(r.recommend({intent:'target',targetFocus:'rate',rows:[{label:'达成',actual:12,target:10}]}).id,'progress-track');
a.match(v.draw({intent:'delta',rows:[{label:'净变',before:4,after:1,actual:99}]}).html,/data-value="-3"/);
