// Footpath graph built from the ways in the map tiles. It grows with every loaded tile.
const ZOOM=15,EXTENT=4096,WORLD=EXTENT*2**ZOOM;
// edges: by tile, so that a search looks only around the point.
const nodes=new Map(),edges=new Map(),loaded=new Set(),borders=new Map();
// Global grid of the tiles. One unit is about 20 cm.
const toGrid=([lat,lon])=>{const r=lat*Math.PI/180;return [(lon+180)/360*WORLD,(1-Math.asinh(Math.tan(r))/Math.PI)/2*WORLD]};
const toPoint=(x,y)=>[Math.atan(Math.sinh(Math.PI*(1-2*y/WORLD)))*180/Math.PI,x/WORLD*360-180];
const METER=111319.49;
const scale=lat=>METER*Math.cos(lat*Math.PI/180);
function distance(a,b){return Math.hypot((a[1]-b[1])*scale((a[0]+b[0])/2),(a[0]-b[0])*METER)}

// Ways open to walkers as far as the tiles tell. Motorways and trunk roads are missing on purpose.
const WALKABLE=new Set('path footway pedestrian track residential living_street service unclassified road steps cycleway bridleway sidewalk crossing corridor pier tertiary tertiary_link secondary secondary_link primary primary_link'.split(' '));
// Limits for farm, forest and delivery traffic are about vehicles. People on foot may pass.
const CLOSED=new Set(['private','no','customers','military']);
const walkable=p=>WALKABLE.has(p.kind_detail)&&!CLOSED.has(p.access);

function node(key,x,y){
  let n=nodes.get(key);
  if(!n)nodes.set(key,n={point:toPoint(x,y),links:new Map()});
  return n;
}
function link(a,b,tile){
  if(a===b||a.links.has(b))return;
  const d=distance(a.point,b.point);
  a.links.set(b,d);b.links.set(a,d);
  if(d)edges.get(tile).push([a,b]);
}
// The tiles hold drawn lines without node IDs. Where ways meet, a corner may be missing in one of them.
// Lines on the ground are joined wherever they touch. Bridges and tunnels are joined at their ends only.
// The tiles also drop pieces shorter than about a metre. A loose end therefore reaches a little further.
const NEAR=2.5,LOOSE=8;
function addTile(tx,ty,features){
  const id=tx+'/'+ty;
  if(loaded.has(id))return;
  loaded.add(id);
  edges.set(id,[]);
  const segments=[],grid=new Map(),ends=new Map(),CELL=128;
  const at=(x,y)=>x+','+y;
  for(const f of features){
    if(!walkable(f))continue;
    const level=f.is_bridge?'b':f.is_tunnel?'t':'';
    for(const line of f.lines){
      line.forEach((p,i)=>{if(!i||i===line.length-1)ends.set(at(...p),(ends.get(at(...p))||0)+1)});
      for(let i=1;i<line.length;i++){
        const [a,b]=[line[i-1],line[i]];
        if(a[0]===b[0]&&a[1]===b[1])continue;
        // An inner corner of a bridge has its own key, so it never meets the way below.
        const s={kind:f.kind_detail,a,b,line,level,ka:at(...a)+(i>1?level:''),kb:at(...b)+(i<line.length-1?level:''),cuts:[]};
        segments.push(s);
        for(let x=Math.floor((Math.min(a[0],b[0])-LOOSE)/CELL);x<=Math.floor((Math.max(a[0],b[0])+LOOSE)/CELL);x++)
          for(let y=Math.floor((Math.min(a[1],b[1])-LOOSE)/CELL);y<=Math.floor((Math.max(a[1],b[1])+LOOSE)/CELL);y++){
            const k=at(x,y);
            if(!grid.has(k))grid.set(k,[]);
            grid.get(k).push(s);
          }
      }
    }
  }
  const joints=[];
  const nearest=(p,s)=>{
    const dx=s.b[0]-s.a[0],dy=s.b[1]-s.a[1],t=Math.max(0,Math.min(1,((p[0]-s.a[0])*dx+(p[1]-s.a[1])*dy)/(dx*dx+dy*dy)));
    return [s.a[0]+t*dx,s.a[1]+t*dy];
  };
  const cut=(s,t,p,key)=>s.cuts.push({t,p,key});
  // A corner close to another segment becomes a corner of that segment.
  const attach=(p,key,s)=>{
    if(key===s.ka||key===s.kb)return true;
    const dx=s.b[0]-s.a[0],dy=s.b[1]-s.a[1],t=((p[0]-s.a[0])*dx+(p[1]-s.a[1])*dy)/(dx*dx+dy*dy);
    const u=Math.max(0,Math.min(1,t));
    if(Math.hypot(p[0]-s.a[0]-u*dx,p[1]-s.a[1]-u*dy)>NEAR)return;
    if(t<=0||t>=1)joints.push([key,p,t<=0?s.ka:s.kb,t<=0?s.a:s.b]);
    else cut(s,t,p,key);
    return true;
  };
  for(const s of segments){
    for(const [p,key] of [[s.a,s.ka],[s.b,s.kb]]){
      const end=key===at(...p),loose=end&&ends.get(key)===1;
      let met=false,close=null,gap=LOOSE;
      for(const o of grid.get(at(Math.floor(p[0]/CELL),Math.floor(p[1]/CELL)))||[]){
        if(o===s)continue;
        if(o.level){
          // Stairs, or a ramp that is part of the bridge, may reach it halfway, at a corner at that very spot.
          // Any other way ending there may just as well lie below, the tiles do not tell. The end of a bridge is open to all.
          if(loose&&o.line!==s.line)for(const [c,k] of [[o.a,o.ka],[o.b,o.kb]])
            if((s.kind==='steps'||s.level===o.level||k===at(...c))&&Math.hypot(p[0]-c[0],p[1]-c[1])<=1){joints.push([key,p,k,c]);met=true}
          continue;
        }
        if(end||!s.level)met=attach(p,key,o)&&o.line!==s.line||met;
        if(!loose||o.line===s.line)continue;
        const near=nearest(p,o),away=Math.hypot(p[0]-near[0],p[1]-near[1]);
        if(away<gap){gap=away;close=[o,near]}
      }
      if(met||!close)continue;
      const [o,near]=close,spot=near.map(Math.round),t=Math.hypot(near[0]-o.a[0],near[1]-o.a[1])/Math.hypot(o.b[0]-o.a[0],o.b[1]-o.a[1]);
      if(t<=0||t>=1)joints.push([key,p,t<=0?o.ka:o.kb,t<=0?o.a:o.b]);
      else{cut(o,t,spot,at(...spot));joints.push([key,p,at(...spot),spot])}
    }
  }
  // Two ways on the ground that cross always meet there.
  const seen=new Set();
  for(const cell of grid.values())for(let i=0;i<cell.length;i++)for(let j=i+1;j<cell.length;j++){
    const s=cell[i],o=cell[j];
    if(s.level||o.level||s.ka===o.ka||s.ka===o.kb||s.kb===o.ka||s.kb===o.kb)continue;
    const [px,py]=s.a,[qx,qy]=o.a,rx=s.b[0]-px,ry=s.b[1]-py,ox=o.b[0]-qx,oy=o.b[1]-qy,det=rx*oy-ry*ox;
    if(!det)continue;
    const t=((qx-px)*oy-(qy-py)*ox)/det,u=((qx-px)*ry-(qy-py)*rx)/det;
    if(t<=0||t>=1||u<=0||u>=1)continue;
    const p=[Math.round(px+t*rx),Math.round(py+t*ry)],key=at(...p);
    cut(s,t,p,key);cut(o,u,p,key);
  }
  // Keys are local to the tile until here. Points inside or on the border get global ones.
  const X=tx*EXTENT,Y=ty*EXTENT;
  const inside=([x,y])=>x>=0&&y>=0&&x<=EXTENT&&y<=EXTENT;
  const make=(p,key)=>node(at(X+p[0],Y+p[1])+key.replace(/^[^a-z]*/,''),X+p[0],Y+p[1]);
  for(const s of segments){
    const chain=[{p:s.a,key:s.ka,t:0},...s.cuts.sort((a,b)=>a.t-b.t),{p:s.b,key:s.kb,t:1}];
    for(let i=1;i<chain.length;i++)piece(chain[i-1],chain[i],s.level);
  }
  for(const [ka,a,kb,b] of joints)if(inside(a)&&inside(b))link(make(a,ka),make(b,kb),id);
  // The part of a segment inside this tile. Tiles overlap a little, the rest belongs to the neighbour.
  function piece(a,b,level){
    const [x,y]=a.p,dx=b.p[0]-x,dy=b.p[1]-y;
    let from=0,to=1;
    for(const [d,low,high] of [[dx,-x,EXTENT-x],[dy,-y,EXTENT-y]]){
      if(!d){if(low>0||high<0)return;continue}
      const [n,f]=d>0?[low/d,high/d]:[high/d,low/d];
      from=Math.max(from,n);to=Math.min(to,f);
    }
    if(from>to||from===to&&a.p!==b.p&&!(inside(a.p)&&inside(b.p)))return;
    const border=t=>{
      const p=[x+t*dx,y+t*dy],n=node(at(X+p[0],Y+p[1])+level+'@'+id,X+p[0],Y+p[1]);
      stitch(p,n,level);
      return n;
    };
    const first=from>0?border(from):make(a.p,a.key),last=to<1?border(to):make(b.p,b.key);
    // A corner exactly on the border also has to find the neighbour's line.
    if(!from&&onBorder(a.p))stitch(a.p,first,level);
    if(to===1&&onBorder(b.p))stitch(b.p,last,level);
    link(first,last,id);
  }
  function onBorder([x,y]){return x===0||y===0||x===EXTENT||y===EXTENT}
  function stitch([x,y],n,level){
    const vertical=Math.min(Math.abs(x),Math.abs(x-EXTENT))<=Math.min(Math.abs(y),Math.abs(y-EXTENT));
    const place=vertical?'x'+Math.round((X+x)/EXTENT)+'/'+ty:'y'+Math.round((Y+y)/EXTENT)+'/'+tx;
    if(!borders.has(place))borders.set(place,[]);
    const list=borders.get(place),along=vertical?y:x;
    for(const other of list)if(other.id!==id&&other.level===level&&Math.abs(other.along-along)<=4)link(n,other.n,id);
    list.push({along,n,level,id});
  }
}

// The nearest way in the tile of the point and the eight around it. That is at least 700 m, no edit needs more than 30.
function snap(point){
  let nearest={offset:Infinity};
  eachWay(point,found=>{if(found.offset<nearest.offset)nearest=found});
  return nearest;
}
function eachWay(point,use){
  const k=scale(point[0]),[tx,ty]=toGrid(point).map(v=>Math.floor(v/EXTENT));
  for(let x=tx-1;x<=tx+1;x++)for(let y=ty-1;y<=ty+1;y++)for(const edge of edges.get(x+'/'+y)||[]){
    const a=edge[0].point,b=edge[1].point;
    const u=(a[1]-point[1])*k,v=(a[0]-point[0])*METER,dx=(b[1]-a[1])*k,dy=(b[0]-a[0])*METER;
    const t=Math.max(0,Math.min(1,-(u*dx+v*dy)/(dx*dx+dy*dy||1)));
    use({edge,offset:Math.hypot(u+t*dx,v+t*dy),point:[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]});
  }
}
// The ways somebody walked while these points were measured, one place for each point. The nearest way alone is often
// the wrong one, at a crossing for instance. So every place has to be reachable from the one before in about the distance
// covered (map matching after Newson and Krumm, 2009). Where no way fits, the place is the point itself, marked free.
const MATCH=25;
function match(points){
  let before=null;
  for(let i=0;i<points.length;i++){
    const near=[];
    eachWay(points[i],found=>{if(found.offset<=MATCH)near.push({...found,cost:found.offset**2/72})});
    const here=[{free:true,offset:0,point:points[i],cost:9},...near.sort((a,b)=>a.offset-b.offset).slice(0,10)];
    if(before){
      const covered=distance(points[i-1],points[i]),best=here.map(()=>({cost:Infinity}));
      for(const from of before){
        const reach=from.free?null:around(from,covered*2+40);
        here.forEach((to,k)=>{
          let step=from.free&&to.free?0:6;
          if(!from.free&&!to.free){
            const way=from.edge===to.edge?distance(from.point,to.point):Math.min(...to.edge.map(n=>(reach.get(n)??Infinity)+distance(n.point,to.point)));
            step=Math.abs(way-covered)/4;
          }
          if(from.cost+step<best[k].cost)best[k]={cost:from.cost+step,from};
        });
      }
      here.forEach((to,k)=>{to.cost+=best[k].cost;to.from=best[k].from});
    }
    before=here;
  }
  const places=[];
  for(let place=before?.reduce((a,b)=>b.cost<a.cost?b:a);place;place=place.from)places.push(place);
  return places.reverse();
}
// Distance to every corner that can be reached from a place on a way within the limit.
function around(place,limit){
  const near=new Map(),open=new Map(place.edge.map(n=>[n,distance(place.point,n.point)]));
  while(open.size){
    let next,d=Infinity;
    for(const [n,away] of open)if(away<d){next=n;d=away}
    if(d>limit)break;
    open.delete(next);near.set(next,d);
    next.links.forEach((length,n)=>{if(!near.has(n)&&d+length<(open.get(n)??Infinity))open.set(n,d+length)});
  }
  return near;
}
// A measured point lies some metres beside the way. The line meets the way a little further on, not at a right angle.
function ease(line,offset){
  if(line.length<3)return line;
  const [from]=line,limit=Math.min(30,Math.max(10,3*offset),line.slice(2).reduce((sum,p,i)=>sum+distance(line[i+1],p),0)/2);
  const beside=(p,to)=>{
    const k=scale(from[0]),x=(to[1]-from[1])*k,y=(to[0]-from[0])*METER,u=(p[1]-from[1])*k,v=(p[0]-from[0])*METER;
    const t=Math.max(0,Math.min(1,(u*x+v*y)/(x*x+y*y||1)));
    return Math.hypot(u-t*x,v-t*y);
  };
  let best=line,gone=0;
  const passed=[line[1]];
  for(let i=2;i<line.length&&gone<limit;i++){
    const a=line[i-1],b=line[i],length=distance(a,b);
    for(let d=1;d<=length&&gone+d<=limit;d++){
      const to=[a[0]+(b[0]-a[0])*d/length,a[1]+(b[1]-a[1])*d/length];
      if(passed.every(p=>beside(p,to)<=offset+2))best=[from,to,...line.slice(i)];
    }
    gone+=length;passed.push(b);
  }
  return best;
}
// Shortest way from both ends of the starting edge to a virtual destination (A*).
function route(start,end){
  if(!start.edge||!end.edge)return null;
  if(start.edge===end.edge)return [start.point,end.point];
  const cost=new Map(),parent=new Map(),done=new Set(),heap=[];
  const push=entry=>{
    let i=heap.push(entry)-1;
    for(let p;i&&heap[p=(i-1)>>1][0]>entry[0];i=p)heap[i]=heap[p];
    heap[i]=entry;
  };
  const pop=()=>{
    const top=heap[0],entry=heap.pop();
    if(heap.length){
      let i=0;
      for(let c;(c=2*i+1)<heap.length;i=c){
        if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;
        if(heap[c][0]>=entry[0])break;
        heap[i]=heap[c];
      }
      heap[i]=entry;
    }
    return top[1];
  };
  const visit=(next,c,from)=>{
    if(c>=(cost.get(next)??Infinity))return;
    cost.set(next,c);parent.set(next,from);
    // Slightly less than the straight line, so rounding never hides the shortest way.
    push([c+distance(next.point,end.point)*.999,next]);
  };
  for(const n of start.edge)visit(n,distance(start.point,n.point));
  while(heap.length){
    const n=pop();
    if(n===end){
      const path=[];
      for(let p=n;p;p=parent.get(p))path.push(p.point);
      path.push(start.point);
      // Joints between tiles have no length and would repeat a point.
      const line=path.reverse().filter((p,i,all)=>!i||distance(p,all[i-1])>.05);
      if(line.length<2)return [start.point,end.point];
      line[line.length-1]=end.point;
      return line;
    }
    if(done.has(n))continue;
    done.add(n);
    const c=cost.get(n);
    if(end.edge.includes(n))visit(end,c+distance(n.point,end.point),n);
    n.links.forEach((d,next)=>{if(!done.has(next))visit(next,c+d,n)});
  }
  return null;
}
// Tiles around the given points, with room for detours. Null if they lie too far apart.
const MAX_TILES_ROUTE=150,MAX_SPAN=16;
function tilesAround(points,room=.6){
  const grid=points.map(p=>toGrid(p).map(v=>v/EXTENT));
  const range=k=>{
    const v=grid.map(g=>g[k]),low=Math.min(...v),high=Math.max(...v),extra=points.length>1?Math.max(room,(high-low)*.25):.06;
    return [Math.floor(low-extra),Math.floor(high+extra)];
  };
  const [x0,x1]=range(0),[y0,y1]=range(1);
  if(x1-x0>=MAX_SPAN||y1-y0>=MAX_SPAN||(x1-x0+1)*(y1-y0+1)>MAX_TILES_ROUTE)return null;
  const tiles=[];
  for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)tiles.push([x,y]);
  return tiles;
}
