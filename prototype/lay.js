// Lays a recording onto the ways it was walked on. Plain functions on top of routing.js, without page access.
const covered=line=>{const along=[0];line.slice(1).forEach((p,i)=>along.push(along[i]+distance(line[i],p)));return along};
const besideLine=(p,line)=>Math.min(...line.slice(1).map((b,i)=>{
  const a=line[i],k=scale(p[0]),x=(b[1]-a[1])*k,y=(b[0]-a[0])*METER,u=(p[1]-a[1])*k,v=(p[0]-a[0])*METER,t=Math.max(0,Math.min(1,(u*x+v*y)/(x*x+y*y||1)));
  return Math.hypot(u-t*x,v-t*y);
}));
const wayBetween=(a,b)=>a.edge===b.edge?[a.point,b.point]:route(a,b)||[a.point,b.point];
// moved(point, old): a measured point at its new place. corner(point, before, after, share): a bend of the way between two of them.
// Where no way fits, the measured points themselves stay in the line.
function layLine(line,moved,corner){
  // Points close together say more about the receiver than about the way.
  const picked=[0];
  for(let i=1;i<line.length-1;i++)if(distance(line[picked.at(-1)],line[i])>=10)picked.push(i);
  if(line.length>1)picked.push(line.length-1);
  const places=match(picked.map(i=>line[i])).map((place,n)=>({...place,at:picked[n]}));
  // A short trip into a side street and back, while the measured points went straight on: the receiver, not the runner.
  for(let n=1;n<places.length-1;){
    const [a,b,c]=places.slice(n-1,n+2);
    if(!a.free&&!b.free&&!c.free){
      const direct=wayBetween(a,c),extra=covered(wayBetween(a,b)).at(-1)+covered(wayBetween(b,c)).at(-1)-covered(direct).at(-1);
      if(extra>3&&besideLine(line[b.at],direct)<8){places.splice(n,1);n=Math.max(1,n-1);continue}
    }
    n++;
  }
  const along=covered(line),laid=[];
  const set=(place,i)=>{
    if(place.free)return line[i];
    const point=[...place.point];
    moved(point,line[i]);
    return point;
  };
  laid.push(set(places[0],0));
  for(let n=1;n<places.length;n++){
    const a=places[n-1],b=places[n],from=along[a.at],length=along[b.at]-from;
    if(a.free||b.free)laid.push(...line.slice(a.at+1,b.at));
    else{
      const way=wayBetween(a,b),far=covered(way),total=far.at(-1);
      // Every measured point keeps its share of the distance, so the pace stays as it was.
      const spot=i=>length?(along[i]-from)/length*total:0;
      let k=1;
      for(let i=a.at+1;i<=b.at;i++){
        const to=i===b.at?total:spot(i),before=spot(i-1);
        for(;k<way.length-1&&far[k]<to;k++)if(far[k]-before>.3&&to-far[k]>.3){
          const point=[...way[k]];
          corner(point,line[i-1],line[i],(far[k]-before)/(to-before));
          laid.push(point);
        }
        if(i===b.at)break;
        const s=k-1,t=far[k]>far[s]?(to-far[s])/(far[k]-far[s]):0;
        laid.push(set({point:[0,1].map(c=>way[s][c]+(way[k][c]-way[s][c])*t)},i));
      }
    }
    laid.push(set(b,b.at));
  }
  return laid;
}
