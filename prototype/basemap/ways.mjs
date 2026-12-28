// Draws tracks and paths by what they are like underfoot (A23). The base map only knows "track" and "path".
// The details come from a second file of the same server, see basemap/README.md. Without it the base map's ways stay.
const MINE='ways';
const BASE=['paths-edge','paths','tracks-edge','tracks','tunnel-paths','tunnel-tracks','bridge-paths','bridge-tracks'];
// The base map draws these as paths too, but the second file does not have them. They stay.
const kept=['any',['==',['get','kind'],'other'],['in',['get','kind_detail'],['literal',['pedestrian','living_street','corridor','platform','pier']]]];
const isTrack=['==',['get','kind'],'track'],sealed=['==',['get','sealed'],true];
// An unknown grade looks like grade 3, the middle.
const LOOK=['case',
  ['all',isTrack,sealed],'road',
  isTrack,['concat','t',['to-string',['coalesce',['get','grade'],3]]],
  ['==',['get','kind'],'steps'],'steps',
  ['==',['get','visibility'],'bad'],'faint',
  ['==',['get','kind'],'sidewalk'],'side',
  sealed,'firm',
  ['any',['==',['get','kind'],'cycleway'],['==',['get','firm'],true]],'fine',
  'path'];
// Width at zoom 12, 14 and 17, then the dashes. The worse the way, the thinner and the more broken the line.
// A closed line means a closed surface. So a sealed track is missing here, it looks like a service road. Gravel stays broken, whatever its grade.
// The steps are even, as the grade often changes along one way.
const LOOKS={
  t1:[1.6,3.4,6.6,[6.5,1.2]],t2:[1.4,2.9,5.8,[4.8,1.2]],t3:[1.1,2.4,4.9,[3.4,1.3]],t4:[.9,1.8,3.8,[2.2,1.6]],t5:[.7,1.3,2.8,[1,2.2]],
  firm:[.6,1.3,2.8],fine:[.6,1.3,2.8,[5,1.3]],side:[.4,.8,1.8],path:[.6,1.3,2.8,[2.2,1.5]],faint:[.5,1.1,2.4,[.8,3]],steps:[1,2.6,6,[.35,.35]]
};
const dashed=Object.keys(LOOKS).filter(k=>LOOKS[k][3]),solid=Object.keys(LOOKS).filter(k=>!LOOKS[k][3]);
const pick=(value,other)=>['match',LOOK,...Object.keys(LOOKS).flatMap(k=>[k,value(k)]),other];
const width=extra=>['interpolate',['exponential',1.4],['zoom'],...[12,14,17].flatMap((z,i)=>[z,pick(k=>LOOKS[k][i]+extra,1)])];
const TRACK='#70511c',PATH='#5b4f66',FIRM='#7a6f86';
const dark=['case',isTrack,TRACK,['==',LOOK,'fine'],FIRM,PATH],only=list=>['in',LOOK,['literal',list]];

// Open ways lie below the roads. Bridges and underpasses are drawn above what they cross, at the place the base map uses.
const PLACES={'':'tracks',bridge:'bridge-paths',tunnel:'tunnel-paths'};
const is=what=>['==',['get',what],true];
const WHERE={'':['all',['!',is('bridge')],['!',is('tunnel')]],bridge:['all',is('bridge'),['!',is('tunnel')]],tunnel:is('tunnel')};
// Sealed tracks take over the service roads of the base map as they are, layer by layer. Both stay alike at every zoom.
const ROADS=[['','road'],['bridge','bridge'],['tunnel','tunnel']].flatMap(([place,name])=>['casing','fill'].map(part=>({place,from:name+'-'+part+'-service',id:MINE+'-'+name+'-'+part})));
// What the base map lays under every way on a bridge or in an underpass. Service roads have none of it, so sealed tracks must not either.
// The base map cannot tell which tracks are sealed. It keeps this for paths, for the other tracks it is drawn from the second file.
const UNDER=[['bridge','bridge-paths-casing'],['bridge','bridge-paths-fill'],['tunnel','tunnel-ways-walls']].map(([place,from])=>({place,from,id:MINE+'-'+from}));
const notTrack=['!=',['get','kind_detail'],'track'];
function layers(place){
  const id=name=>[MINE,place,name].filter(Boolean).join('-'),here=WHERE[place];
  // Paths appear two steps later than tracks, as in the base map.
  const layer=(name,list,cap,paint)=>({id:id(name),type:'line',source:MINE,'source-layer':'ways',minzoom:12,
    filter:['all',here,only(list),['step',['zoom'],isTrack,14,true]],
    layout:{'line-cap':cap,'line-join':'round'},
    paint:{'line-opacity':place==='tunnel'?.8:1,...paint}});
  return [
    ...place?[]:[layer('edge',Object.keys(LOOKS),'butt',{'line-color':'#ffffff','line-width':width(3),'line-opacity':0})],
    layer('dashed',dashed,'butt',{'line-color':dark,'line-width':width(0),'line-dasharray':pick(k=>['literal',LOOKS[k][3]??[1,0]],['literal',[1,0]])}),
    layer('solid',solid,'round',{'line-color':FIRM,'line-width':width(0)})
  ];
}

// Cuts a ring to a box [west, south, east, north], one side after the other.
export function clipRing(ring,box){
  for(const [axis,limit,sign] of [[0,box[0],1],[1,box[1],1],[0,box[2],-1],[1,box[3],-1]]){
    const inside=p=>(p[axis]-limit)*sign>=0,out=[];
    ring.forEach((p,i)=>{
      const q=ring[(i||ring.length)-1];
      if(inside(p)!==inside(q)){const t=(limit-q[axis])/(p[axis]-q[axis]);out.push(axis?[q[0]+(p[0]-q[0])*t,limit]:[limit,q[1]+(p[1]-q[1])*t])}
      if(inside(p))out.push(p);
    });
    ring=out;
  }
  return ring;
}
const area=ring=>Math.abs(ring.reduce((sum,p,i)=>{const q=ring[(i||ring.length)-1];return sum+q[0]*p[1]-p[0]*q[1]},0)/2);

// Which ways of the base map are still needed in this box: all, none, or those beyond the border.
export function baseFilter(coverage,box){
  const full=(box[2]-box[0])*(box[3]-box[1]);
  const parts=coverage.coordinates.map(([ring])=>clipRing(ring.slice(0,-1),box)).filter(ring=>ring.length>2&&area(ring)>full*1e-9);
  if(!parts.length)return true;
  if(parts.some(ring=>area(ring)>full*(1-1e-9)))return false;
  return ['!',['within',{type:'MultiPolygon',coordinates:parts.map(ring=>[[...ring,ring[0]]])}]];
}

// Adds the ways to a map whose style is loaded. Returns a function that takes them out again.
export function drawWays(gl,{url,coverage}){
  const all=gl.getStyle().layers,after=id=>all[all.findIndex(l=>l.id===id)+1]?.id;
  const filters=new Map(all.filter(l=>BASE.includes(l.id)||UNDER.some(u=>u.from===l.id)).map(l=>[l.id,l.filter]));
  gl.addSource(MINE,{type:'vector',url:'pmtiles://'+url});
  for(const [place,above] of Object.entries(PLACES))for(const layer of layers(place))gl.addLayer(layer,after(above));
  const copy=({place,from,id},filter,more)=>gl.addLayer({...all.find(l=>l.id===from),id,source:MINE,'source-layer':'ways',...more,filter:['all',WHERE[place],filter]},after(from));
  for(const road of ROADS)copy(road,only(['road']),{minzoom:12});
  for(const under of UNDER)copy(under,['all',isTrack,['!',sealed]]);
  let box=null;
  const look=()=>{
    // From afar there are no ways to draw, and the box would be far too large.
    if(gl.getZoom()<11)return;
    const b=gl.getBounds(),[west,south,east,north]=[b.getWest(),b.getSouth(),b.getEast(),b.getNorth()];
    if(box&&west>=box[0]&&south>=box[1]&&east<=box[2]&&north<=box[3])return;
    // Room on all sides, so that this is rarely needed again.
    box=[west-(east-west)-.2,south-(north-south)-.2,east+(east-west)+.2,north+(north-south)+.2];
    const filter=baseFilter(coverage,box);
    for(const [id,own] of filters){
      const stays=BASE.includes(id)?kept:notTrack;
      gl.setFilter(id,filter===true?own:['all',own,filter===false?stays:['any',stays,filter]]);
    }
  };
  look();
  gl.on('moveend',look);
  return ()=>{
    gl.off('moveend',look);
    for(const {id} of [...Object.keys(PLACES).flatMap(layers),...ROADS,...UNDER])gl.removeLayer(id);
    gl.removeSource(MINE);
    for(const [id,own] of filters)gl.setFilter(id,own);
  };
}
