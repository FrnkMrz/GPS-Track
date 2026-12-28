// A24: the track with small arrow heads. Where it goes back on the same way, both directions lie side by side, each to the right of its walk.
// This is only the drawing. The points themselves, the length and the saved file stay as they are.
const STEP=3,ARROWS=110;
// Widths of a line on its own, and of each of two lines side by side. Together those are about as wide as one alone.
// Shape as well as colour: recorded is solid, added has a light core, free is dashed.
const PASSES={
  recorded:[['white',11,7],['#3a45d6',7,4.4]],
  added:[['white',11,7],['#d6006e',7,4.4],['white',1.5,1]],
  free:[['white',11,7],['#d6006e',7,4.4,'10 8']]
};
const ASIDE=2.9;
// The mean of up to r neighbours on both sides, within one stretch.
function eased(values,r){
  const sums=[0];
  for(const v of values)sums.push(sums.at(-1)+v);
  return values.map((_,i)=>{const a=Math.max(0,i-r),b=Math.min(values.length,i+r+1);return(sums[b]-sums[a])/(b-a)});
}
// The part of a straight piece that lies in the view, as shares of its length. A long one may only cross it.
function inside(a,b,view){
  let enter=0,leave=1;
  for(const k of ['x','y']){
    const way=b[k]-a[k],from=view.min[k]-a[k],to=view.max[k]-a[k];
    if(!way){if(from>0||to<0)return [1,0];continue}
    enter=Math.max(enter,Math.min(from/way,to/way));
    leave=Math.min(leave,Math.max(from/way,to/way));
  }
  return [enter,leave];
}
// Points every few pixels along the lines, as far as they are near the view, in stretches without a break.
function sampled(lines,view){
  const stretches=[],reach=lines.map(()=>[0]);
  let walked=0,next=0,open=null;
  lines.forEach((points,l)=>points.forEach((b,v)=>{
    if(!v){
      reach[l][0]=walked;
      const end=lines[l-1]?.at(-1);
      if(!end||Math.hypot(end.x-b.x,end.y-b.y)>1)open=null;
      return;
    }
    const a=points[v-1],length=Math.hypot(b.x-a.x,b.y-a.y);
    const [enter,leave]=inside(a,b,view),seen=enter<=leave,step=at=>Math.ceil(at/STEP)*STEP;
    if(seen){
      const first=step(walked+length*enter),end=walked+length*leave;
      if(first>next){open=null;next=first}
      for(;next<end;next+=STEP){
        const f=(next-walked)/length;
        if(!open)stretches.push(open=[]);
        open.push({x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,l,v,at:next});
      }
    }
    if(!seen||leave<1){open=null;next=Math.max(next,step(walked+length))}
    reach[l][v]=walked+=length;
  }));
  return {stretches,reach,length:walked};
}
// Marks every sample that has the way back beside it, and moves it to its own side.
function setAside(stretches){
  const cells=new Map(),key=(x,y)=>Math.floor(x/4)+' '+Math.floor(y/4);
  for(const s of stretches)s.forEach((p,i)=>{
    const a=s[Math.max(0,i-2)],b=s[Math.min(s.length-1,i+2)],d=Math.hypot(b.x-a.x,b.y-a.y)||1;
    p.tx=(b.x-a.x)/d;p.ty=(b.y-a.y)/d;
    const k=key(p.x,p.y);
    if(cells.has(k))cells.get(k).push(p);else cells.set(k,[p]);
  });
  const opposite=p=>{
    for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of cells.get(key(p.x+4*i,p.y+4*j))||[])
      if(Math.abs(p.at-q.at)>12&&Math.hypot(p.x-q.x,p.y-q.y)<3.2&&p.tx*q.tx+p.ty*q.ty<-.6)return 1;
    return 0;
  };
  for(const s of stretches){
    const pair=s.map(opposite);
    // Short breaks are bridged, and a mere crossing is no way back.
    for(const [value,few] of [[0,6],[1,12]])for(let i=0,j;i<pair.length;i=j){
      for(j=i;j<pair.length&&pair[j]===pair[i];)j++;
      if(pair[i]===value&&j-i<few&&(value||i&&j<pair.length))pair.fill(1-value,i,j);
    }
    const share=eased(eased(eased(pair,5),5),4),nx=eased(s.map(p=>-p.ty),3),ny=eased(s.map(p=>p.tx),3);
    s.forEach((p,i)=>{p.share=share[i]<.01?0:share[i];p.sx=p.x+nx[i]*p.share*ASIDE;p.sy=p.y+ny[i]*p.share*ASIDE});
  }
}
const shownTrack={list:[],layers:[],view:null,zoom:null};
const drawTrack=list=>drawLines(list.filter(p=>p.line.length>1).flatMap(strokes));
function drawLines(list){
  shownTrack.list=list;
  shownTrack.layers=[];
  const lines=shownTrack.list.filter(s=>s.kind!=='gap');
  const add=(line,options)=>shownTrack.layers.push(L.polyline(line,{interactive:false,smoothFactor:0,...options}).addTo(drawing));
  // An open gap is no way, only a hint where one is missing.
  for(const {line,kind} of shownTrack.list)if(kind==='gap'){add(line,{color:'white',weight:7,kind});add(line,{color:'#5a6170',weight:3,dashArray:'2 9',kind})}
  if(!lines.length)return;
  const zoom=shownTrack.zoom=map.getZoom(),view=shownTrack.view=map.getPixelBounds().pad(.6);
  const pixels=lines.map(({line})=>line.map(p=>map.project(p,zoom))),place=(x,y)=>map.unproject([x,y],zoom);
  const {stretches,reach,length}=sampled(pixels,view);
  setAside(stretches);
  // Per line the runs of equal width. Without company that is the line as it is.
  const samples=lines.map(()=>[]);
  for(const p of stretches.flat())samples[p.l].push(p);
  const runs=lines.map(({line},l)=>{
    const list=samples[l];
    if(!list.some(p=>p.share))return [{share:0,line}];
    const nodes=[];
    let i=0;
    line.forEach((point,v)=>{
      for(;i<list.length&&list[i].v<=v;i++)if(list[i].share)nodes.push({point:place(list[i].sx,list[i].sy),share:list[i].share});
      // Beside its company the original point is left out, the line passes at its side.
      if(![list[i-1],list[i]].some(p=>p?.share&&Math.abs(p.at-reach[l][v])<=STEP))nodes.push({point,share:0});
    });
    const out=[],step=n=>Math.round(n.share*8)/8;
    for(const n of nodes){
      const share=step(n);
      if(out.at(-1)?.share===share)out.at(-1).line.push(n.point);
      else{const before=out.at(-1)?.line.at(-1);out.push({share,line:before?[before,n.point]:[n.point]})}
    }
    return out.filter(r=>r.line.length>1);
  });
  // The map rounds to whole pixels. Without smoothing the many points of a moved line would make it tremble.
  for(const pass of [0,1,2])lines.forEach(({kind},l)=>{
    const [color,alone,beside,dashArray=null]=PASSES[kind][pass]||[];
    if(color)runs[l].forEach(({share,line},i)=>add(line,{color,weight:alone+(beside-alone)*share,dashArray,...(share&&{smoothFactor:1}),...(!i&&{kind})}));
  });
  const heads=[];
  for(const s of stretches)s.forEach((p,i)=>{
    const beside=p.share>.5;
    if(p.at<14||p.at>length-14||p.at%(beside?ARROWS/2:ARROWS)>=STEP)return;
    // Where the way turns back an arrow would point nowhere.
    const from=s[Math.max(0,i-4)],to=s[Math.min(s.length-1,i+4)];
    if(from.tx*to.tx+from.ty*to.ty<.3)return;
    const a=s[Math.max(0,i-2)],b=s[Math.min(s.length-1,i+2)],d=Math.hypot(b.sx-a.sx,b.sy-a.sy)||1,x=(b.sx-a.sx)/d,y=(b.sy-a.sy)/d,k=beside?.7:1;
    heads.push([[-2,-2.3],[2.4,0],[-2,2.3]].map(([u,w])=>place(p.sx+k*(u*x-w*y),p.sy+k*(u*y+w*x))));
  });
  if(heads.length)shownTrack.layers.push(L.polygon(heads.map(h=>[h]),{interactive:false,smoothFactor:0,stroke:false,fillColor:'white',fillOpacity:1,arrows:heads.length}).addTo(drawing));
}
// What lies side by side depends on the zoom level, and only what is near the view was looked at.
function redrawTrack(){
  if(!shownTrack.view||!shownTrack.layers.some(l=>drawing.hasLayer(l))||shownTrack.zoom===map.getZoom()&&shownTrack.view.contains(map.getPixelBounds()))return;
  const {layers,list}=shownTrack;
  for(const l of layers)drawing.removeLayer(l);
  drawLines(list);
}
