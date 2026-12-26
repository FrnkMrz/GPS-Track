// Local footpath graph. Preserve node IDs so crossings at different levels stay separate.
const graph = new Map(), edges = [];
const xy = ([lat,lon]) => [(lon-11.35)*72200,(lat-49.55)*111200];
function distance(a,b) {
  const [x,y]=xy(a), [u,v]=xy(b);
  return Math.hypot(x-u,y-v);
}
for (const way of ways) {
  let prev;
  for (const [id,lat,lon] of way) {
    if (!graph.has(id)) graph.set(id,{point:[lat,lon],links:new Map()});
    const node=graph.get(id);
    if(prev && prev!==node) {
      const d=distance(prev.point,node.point);
      prev.links.set(node,d);
      node.links.set(prev,d);
      edges.push([prev,node]);
    }
    prev=node;
  }
}
function snap(point) {
  const [x,y]=xy(point);
  let nearest={offset:Infinity};
  for(const edge of edges) {
    const [a,b]=edge.map(n=>n.point);
    const [u,v]=xy(a), [i,j]=xy(b), dx=i-u,dy=j-v;
    const t=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)));
    const offset=Math.hypot(x-u-t*dx,y-v-t*dy);
    if(offset<nearest.offset) nearest={edge,offset,point:a.map((n,k)=>n+t*(b[k]-n))};
  }
  return nearest;
}
// Dijkstra from both ends of the starting edge to a virtual destination.
function route(start,end) {
  if(start.edge===end.edge) return [start.point,end.point];
  const cost=new Map(), parent=new Map(), queue=new Set();
  for(const n of start.edge) {
    cost.set(n,distance(start.point,n.point));
    queue.add(n);
  }
  while(queue.size) {
    let n;
    for(const entry of queue) if(!n || cost.get(entry)<cost.get(n)) n=entry;
    queue.delete(n);
    if(n===end) {
      const path=[];
      for(let p=n;p;p=parent.get(p)) path.push(p.point);
      return [start.point,...path.reverse()];
    }
    function visit(next,len) {
      const c=cost.get(n)+len;
      if(c<(cost.get(next)??Infinity)) {
        cost.set(next,c);
        parent.set(next,n);
        queue.add(next);
      }
    }
    if(end.edge.includes(n)) visit(end,distance(n.point,end.point));
    n.links.forEach((len,next)=>visit(next,len));
  }
  return null;
}
