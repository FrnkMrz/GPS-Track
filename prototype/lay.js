// Lays a recording onto the ways it was walked on. Plain functions on top of routing.js, without page access.
const covered=line=>{const along=[0];line.slice(1).forEach((p,i)=>along.push(along[i]+distance(line[i],p)));return along};
const besideLine=(p,line)=>Math.min(...line.slice(1).map((b,i)=>{
  const a=line[i],k=scale(p[0]),x=(b[1]-a[1])*k,y=(b[0]-a[0])*METER,u=(p[1]-a[1])*k,v=(p[0]-a[0])*METER,t=Math.max(0,Math.min(1,(u*x+v*y)/(x*x+y*y||1)));
  return Math.hypot(u-t*x,v-t*y);
}));
// Up to 80 m of what was drawn beside a recorded part, from there outwards, with a point every 10 m at most.
function drawnBeside(parts,j,step){
  const out=[];
  let from=step<0?parts[j].line[0]:parts[j].line.at(-1),left=80;
  for(let i=j+step;left>0&&parts[i]&&!parts[i].source&&!parts[i].gap;i+=step)for(const p of step<0?parts[i].line.slice(0,-1).reverse():parts[i].line.slice(1)){
    const length=distance(from,p),n=Math.ceil(length/10);
    for(let k=1;k<=n&&left>0;k++,left-=length/n)out.push([0,1].map(c=>from[c]+(p[c]-from[c])*k/n));
    from=p;
  }
  return step<0?out.reverse():out;
}
const wayBetween=(a,b)=>a.edge===b.edge?[a.point,b.point]:route(a,b)||[a.point,b.point];
// moved(point, old): a measured point at its new place. corner(point, before, after, share): a bend of the way between two of them.
// Where no way fits, the measured points themselves stay in the line.
// before, after: what was drawn on either side. It shows which way is meant at the ends and is not laid itself.
function layLine(own,moved,corner,before=[],after=[]){
  const line=[...before,...own,...after],first=before.length,last=first+own.length-1;
  // Points close together say more about the receiver than about the way.
  const picked=[0];
  for(let i=1;i<line.length-1;i++)if(distance(line[picked.at(-1)],line[i])>=10)picked.push(i);
  if(line.length>1)picked.push(line.length-1);
  // What lies between two of them can still be a turn. The point farthest off the straight line is looked at as well.
  for(let n=1;n<picked.length;n++){
    const a=picked[n-1],b=picked[n],chord=[line[a],line[b]];
    let far=0,at=0;
    for(let i=a+1;i<b;i++){const d=besideLine(line[i],chord);if(d>far){far=d;at=i}}
    if(far>=5)picked.splice(n--,0,at);
  }
  const places=match(picked.map(i=>line[i])).map((place,n)=>({...place,at:picked[n]}));
  // A short trip into a side street and back, while the measured points went straight on: the receiver, not the runner.
  for(let n=1;n<places.length-1;){
    const [a,b,c]=places.slice(n-1,n+2);
    if(!a.free&&!b.free&&!c.free){
      const direct=wayBetween(a,c),extra=covered(wayBetween(a,b)).at(-1)+covered(wayBetween(b,c)).at(-1)-covered(direct).at(-1);
      const beside=besideLine(line[b.at],direct);
      // At a crossing the measured line cuts the corner. A few metres into the next way and back are no turn either.
      // Whoever really went there and back has measured that length too.
      const walked=distance(line[a.at],line[b.at])+distance(line[b.at],line[c.at]),short=walked<covered(direct).at(-1)+extra/2;
      if(extra>3&&short&&(beside<8||extra<25&&beside<15)){places.splice(n,1);n=Math.max(1,n-1);continue}
    }
    n++;
  }
  const along=covered(line),laid=[];
  const set=(i,point)=>{
    if(i<first||i>last)return;
    if(point)moved(point,line[i]);
    laid.push(point||line[i]);
  };
  for(let n=0;n<places.length;){
    const a=places[n];
    let m=n;
    if(!a.free)while(places[m+1]&&!places[m+1].free)m++;
    if(m===n&&(a.free||places.length>1))set(a.at);
    else layRun(line,along,places.slice(n,m+1),n>0,m<places.length-1,set,(point,i,share)=>{if(i>first&&i<=last){corner(point,line[i-1],line[i],share);laid.push(point)}});
    // Up to the next place there is no way on at least one side.
    if(places[m+1])for(let i=places[m].at+1;i<places[m+1].at;i++)set(i);
    n=m+1;
  }
  return laid;
}
const EVEN=40;
// Places in a row that all lie on ways. leaves, returns: there is open country before or behind them.
function layRun(line,along,places,leaves,returns,set,corner){
  const start=places[0].at,end=places.at(-1).at,path=[places[0].point],joint=[true],reached=[0];
  for(let n=1;n<places.length;n++){
    const a=places[n-1],b=places[n],way=wayBetween(a,b),total=covered(way).at(-1),from=along[a.at],length=along[b.at]-from,before=reached[a.at-start];
    // Every measured point keeps its share of the distance, so the pace stays as it was.
    for(let i=a.at+1;i<=b.at;i++)reached.push(before+(i===b.at?total:length?(along[i]-from)/length*total:0));
    way.slice(1).forEach((p,k)=>{path.push(p);joint.push(k===way.length-2)});
  }
  const far=covered(path),total=far.at(-1);
  // The way round a corner is longer than the measured shortcut. The points around share that, or it would look like a sprint.
  // Both ends of the window only move forward, so standing still for hours costs no more than walking.
  // Weighed by distance, not by the number of points: many points at one place count as one.
  const ahead=reached.map((r,i)=>r-along[start+i]),sums=[0];
  for(let i=1;i<ahead.length;i++)sums.push(sums[i-1]+(ahead[i-1]+ahead[i])/2*(along[start+i]-along[start+i-1]));
  const upTo=(i,at)=>{
    const from=along[start+i],length=along[start+i+1]-from,t=at-from;
    return i+1<ahead.length&&length>0?sums[i]+t*(ahead[i]+(ahead[i+1]-ahead[i])*t/length/2):sums[i];
  };
  let done=0,a=0,b=0;
  const even=reached.map((_,i)=>{
    const here=along[start+i],reach=Math.min(EVEN,here-along[start],along[end]-here);
    while(a+1<i&&along[start+a+1]<=here-reach)a++;
    b=Math.max(b,i);
    while(b+1<reached.length&&along[start+b+1]<=here+reach)b++;
    return done=Math.max(done,Math.min(total,reach>0?here+(upTo(b,here+reach)-upTo(a,here-reach))/2/reach:reached[i]));
  });
  even[0]=0;even[even.length-1]=total;
  // Towards open country the line leaves the way little by little, not with a jump to the side.
  const ramp=(place,i)=>{const d=4*distance(line[place.at],place.point);return d?Math.min(1,Math.abs(along[i]-along[place.at])/d):1};
  const share=i=>Math.min(leaves?ramp(places[0],i):1,returns?ramp(places.at(-1),i):1);
  // Where two stretches meet the line often runs straight on. Only a real bend is kept there, and only once.
  const turns=k=>{
    let n=k+1;
    while(n<path.length-1&&far[n]-far[k]<.01)n++;
    if(far[k]-far[k-1]<.01)return false;
    if(!joint[k])return true;
    const a=path[k-1],b=path[k],c=path[n],s=scale(b[0]),x=(b[1]-a[1])*s,y=(b[0]-a[0])*METER,u=(c[1]-b[1])*s,v=(c[0]-b[0])*METER;
    return x*u+y*v<.99*Math.hypot(x,y)*Math.hypot(u,v);
  };
  let k=1;
  for(let i=start;i<=end;i++){
    const to=even[i-start],past=i>start?even[i-start-1]:0;
    for(;k<path.length-1&&far[k]<to;k++)if(far[k]-past>.3&&to-far[k]>.3&&turns(k)&&share(i)===1&&share(i-1)===1)corner([...path[k]],i,(far[k]-past)/(to-past));
    const s=Math.max(0,Math.min(k,path.length-1)-1),t=far[s+1]>far[s]?Math.max(0,Math.min(1,(to-far[s])/(far[s+1]-far[s]))):0,w=share(i),next=path[s+1]||path[s];
    set(i,w>0?[0,1].map(c=>line[i][c]+((path[s][c]+(next[c]-path[s][c])*t)-line[i][c])*w):undefined);
  }
}
