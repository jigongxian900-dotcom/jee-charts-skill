'use strict';
// Offsets in any ONE common unit. Use instants on the same calendar, not HHMM.
function union(rows) {
  if (!Array.isArray(rows)) throw TypeError('array of intervals required');
  const pairs=rows.map(p=>{
    if (!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||p[0]>=p[1])
      throw RangeError('use increasing finite endpoints');
    return [...p];
  }).sort((a,b)=>a[0]-b[0]);
  const out=[];
  for(const [a,b] of pairs){
    const prior=out.at(-1);
    if(prior && a<=prior[1]) prior[1]=Math.max(prior[1],b);
    else out.push([a,b]);
  }
  return out;
}
function overlap(segments,limits) {
  const left=union(segments), right=union(limits), parts=[];
  for(let i=0,j=0;i<left.length&&j<right.length;){
    const [x,y]=left[i],[a,b]=right[j], lo=Math.max(x,a),hi=Math.min(y,b);
    if(lo<hi) parts.push([lo,hi]);
    if(y<=b)i++;
    if(y>=b)j++;
  }
  return {parts,total:parts.reduce((s,[a,b])=>s+(b-a),0)};
}
function windowStarts(windows,lead,work,tail){
  if(![lead,work,tail].every(Number.isFinite)||lead<0||work<=0||tail<0) throw RangeError('invalid lengths');
  if(!Array.isArray(windows)) throw TypeError('array of windows required');
  return windows.map(pair=>{
    const [[a,b]]=union([pair]), start=a+lead, end=b-work-tail;
    return {window:[a,b],starts:start<=end?[start,end]:null,shortfall:Math.max(0,start-end)};
  });
}
function checkScale(domain,range,points,tolerance=1) {
  if(![domain,range].every(a=>Array.isArray(a)&&a.length===2&&a.every(Number.isFinite)&&a[0]!==a[1])
    ||!Array.isArray(points)||points.length<2||!Number.isFinite(tolerance)||tolerance<0) throw TypeError('axis needs values and pixel positions');
  const deviations=points.map(p=>{
    if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)) throw TypeError('bad point');
    const [v,px]=p;
    return Math.abs(px-(range[0]+(v-domain[0])/(domain[1]-domain[0])*(range[1]-range[0])));
  });
  if(new Set(points.map(p=>p[0])).size<2)throw RangeError('need distinct values');
  return {ok:deviations.every(x=>x<=tolerance),deviations};
}
module.exports={union,overlap,windowStarts,checkScale};
