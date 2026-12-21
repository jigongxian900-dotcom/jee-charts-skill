// A layout cue for render review. Never used as an aesthetic score.
module.exports = async function inspect(page, selector='[data-k]') {
  return page.locator(selector).evaluateAll(nodes=>{
    const points=nodes.flatMap(n=>{
      const b=n.getBoundingClientRect(),s=getComputedStyle(n);
      return b.width && b.height && s.visibility==='visible' && b.right>0 && b.bottom>0 && b.left<innerWidth && b.top<innerHeight ? [[b.x+b.width/2,b.y+b.height/2]] : [];
    });
    function bins(axis){
      const centers=[];
      return points.map(p=>{
        let idx=centers.findIndex(x=>Math.abs(x-p[axis])<=1);
        if(idx===-1)idx=centers.push(p[axis])-1;
        return idx;
      });
    }
    const x=bins(0),y=bins(1),cols=new Set(x).size,rows=new Set(y).size;
    const filled=new Set(x.map((c,i)=>c+','+y[i])).size;
    const density=filled?filled/(cols*rows):0;
    return {marks:points.length,cols,rows,filled,density,checkGrid:cols>=3&&rows>=3&&density>=.75};
  });
};
