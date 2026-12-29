// Elevation profile below the map. Opened on request only, and only then missing heights are looked up.
// Points for the profile: those of the track, and where heights are missing one at least every 50 m, or a hill in between would not show.
const PROFILE_STEP=50;
function profilePoints(points,along,breaks,measured){
  const out={points:[],along:[],breaks:new Set(),measured:[]};
  const push=(p,at,h)=>{out.points.push(p);out.along.push(at);out.measured.push(h)};
  points.forEach((p,i)=>{
    if(breaks.has(i))out.breaks.add(out.points.length);
    else if(i&&(measured[i]===null||measured[i-1]===null)){
      const a=points[i-1],length=along[i]-along[i-1],n=Math.ceil(length/PROFILE_STEP);
      for(let k=1;k<n;k++)push([0,1].map(c=>a[c]+(p[c]-a[c])*k/n),along[i-1]+length*k/n,null);
    }
    push(p,along[i],measured[i]);
  });
  return out;
}
// Lines of the drawing. A flat route shall look flat, so the scale never covers less than 40 m.
function profileShape({along,heights,breaks},width,height){
  // In a loop: a long recording has more points than a call may have arguments.
  let low=Infinity,high=-Infinity;
  for(const h of heights){low=Math.min(low,h);high=Math.max(high,h)}
  const room=Math.max(0,40-(high-low))/2,total=along.at(-1)||1;
  const bottom=low-room,span=high+room-bottom;
  const x=i=>along[i]/total*width,level=h=>height-(h-bottom)/span*height,y=i=>level(heights[i]);
  const starts=[0,...breaks],pieces=starts.map((from,k)=>[from,(starts[k+1]??along.length)-1]).filter(([a,b])=>b>a);
  const draw=([a,b])=>{let d='';for(let i=a;i<=b;i++)d+=(i>a?'L':'M')+x(i).toFixed(1)+' '+y(i).toFixed(1);return d};
  return {low,high,line:pieces.map(draw).join(''),area:pieces.map(p=>draw(p)+'L'+x(p[1]).toFixed(1)+' '+height+'L'+x(p[0]).toFixed(1)+' '+height+'Z').join(''),y,level,bottom,summit:bottom+span};
}
// Place and height at a distance from the start.
function profileAt({points,along,heights,breaks},distance){
  let b=along.findIndex(d=>d>=distance);
  if(b<0)b=along.length-1;
  const a=b&&!breaks.has(b)?b-1:b,t=along[b]>along[a]?Math.min(1,(distance-along[a])/(along[b]-along[a])):1,mix=(u,v)=>u+(v-u)*t;
  return {point:[mix(points[a][0],points[b][0]),mix(points[a][1],points[b][1])],height:mix(heights[a],heights[b])};
}
// Distances with a mark: every kilometre or mile, on long routes or small screens every second, fifth or tenth.
function milestones(total,unit,room){
  const step=[1,2,5,10,20,50,100].find(s=>total/unit/s<=Math.max(1,room))||200,out=[];
  for(let n=step;n*unit<total-unit*step*.02;n+=step)out.push(n);
  return out;
}
// Where the full kilometres or miles lie on the track. Open gaps and rests have no length. None right before the finish.
function stonePlaces(parts,unit,distance){
  const out=[];
  let done=0;
  for(const {line,gap} of parts)for(let i=1;!gap&&i<line.length;i++){
    const [a,b]=[line[i-1],line[i]],length=distance(a,b);
    for(let n=out.length+1;n*unit<=done+length&&length;n++)out.push([0,1].map(c=>a[c]+(b[c]-a[c])*(n*unit-done)/length));
    done+=length;
  }
  while(out.length&&done-out.length*unit<=unit*.02)out.pop();
  return out;
}
// A stone at every kilometre or mile. Only where they would cover each other some are left out, zoomed in they are all there.
// The handles keep clear of them.
let placedStones=[],placedFor=null;
function shownStones(){
  if(placedFor?.parts!==parts||placedFor.units!==units){
    // Measured like the length shown and the profile, or stone 100 would lie 100 m beside it.
    placedStones=stonePlaces(parts,perUnit(),map.distance.bind(map));
    placedFor={parts,units};
  }
  if(!placedStones.length)return [];
  const pixel=40075017*Math.cos(placedStones[0][0]*Math.PI/180)/2**(map.getZoom()+8),step=[1,2,5,10,20,50].find(s=>s*perUnit()/pixel>=28)||100;
  return placedStones.map((point,i)=>({point,number:i+1})).filter(s=>s.number%step===0);
}
// In a scope of its own: names like draw belong to app.js.
if(typeof document!=='undefined')(()=>{
  const spot=L.layerGroup().addTo(map),stones=L.layerGroup().addTo(map);
  let shown=null,fresh=false,used=false,profileRequest=0,known={parts:null,climb:null};
  const isOpen=()=>!$('profilePanel').hidden;
  const tall=h=>height(Math.round(h)),ascent=({up})=>'↑ '+height(up);
  // Without a look-up: only if the recording has all its heights.
  const own=()=>{
    if(known.parts===parts)return known.climb;
    const heights=[],breaks=new Set();
    known={parts,climb:null};
    for(const p of parts){
      if(p.gap){breaks.add(heights.length);continue}
      for(const q of p.line){const h=measuredHeight(q);if(h===null)return null;heights.push(h)}
    }
    return known.climb=heights.length>1?climb(heights,breaks):null;
  };
  const label=()=>{
    const {up}=(shown?.parts===parts&&shown.heights?shown.climb:own())||{};
    const text=up===undefined?say`Höhenprofil`:(shown?.parts===parts&&shown.calculated?say`ca.`+' ':'')+ascent({up});
    if($('profile').textContent!==text)$('profile').textContent=text;
    $('profile').ariaLabel=up===undefined?say`Höhenprofil`:say`Höhenprofil, ${text}`;
    $('profile').ariaExpanded=String(isOpen());
  };
  const message=text=>{$('profileNote').textContent=text;$('profileChart').hidden=true;$('profileFacts').hidden=true;$('profileSource').hidden=true;spot.clearLayers()};
  function close(){
    $('profilePanel').hidden=true;
    document.body.classList.remove('profiled');
    profileRequest++;shown=null;
    spot.clearLayers();
    label();
  }
  async function load(){
    const mine=++profileRequest,now=parts,{points,along,breaks}=collect();
    const profile={parts:now,...profilePoints(points,along,breaks,points.map(measuredHeight))};
    const needed=lacking(profile.measured),terrain=[];
    if(!shown?.heights)message(say`Höhen werden geladen …`);
    try{
      if(needed.length)(await terrainHeights(needed.map(i=>profile.points[i]))).forEach((h,k)=>{terrain[needed[k]]=h});
    }catch{
      if(mine!==profileRequest)return;
      shown={parts:now};
      message(say`Die Höhen konnten nicht geladen werden. Schließe das Profil und öffne es noch einmal.`);
      return label();
    }
    if(mine!==profileRequest)return;
    profile.heights=fillHeights(profile.along,profile.measured,terrain,profile.breaks);
    profile.climb=climb(profile.heights,profile.breaks);
    profile.calculated=profile.measured.includes(null);
    shown=profile;
    $('profileAt').max=Math.max(1,Math.round(profile.along.at(-1)));
    $('profileNote').textContent='';
    $('profileChart').hidden=$('profileFacts').hidden=false;
    $('profileSource').hidden=!profile.calculated;
    if(fresh){
      // The whole route above its profile.
      fresh=false;
      map.invalidateSize({pan:false});
      fit();
      // With strong magnification the page is higher than the screen.
      $('profilePanel').scrollIntoView({block:'nearest'});
    }
    draw();
    label();
  }
  function draw(){
    if(!shown?.heights||!isOpen())return;
    const {up,down}=shown.climb,about=shown.calculated?say`ca.`+' ':'',box=$('profileArea').getBoundingClientRect();
    const {low,high,line,area}=profileShape(shown,box.width||1,box.height||1);
    $('profileFacts').textContent=about+'↑ '+height(up)+'  ↓ '+height(down)+'  ·  '+tall(low).replace(/ \D+$/,'')+'\u2060–\u2060'+tall(high).replace(' ','\u00a0');
    $('profileFacts').ariaLabel=about+say`${height(up)} bergauf, ${height(down)} bergab, ${tall(low)} bis ${tall(high)} hoch`;
    $('profileArea').setAttribute('viewBox','0 0 '+(box.width||1)+' '+(box.height||1));
    $('profileFill').setAttribute('d',area);
    $('profileLine').setAttribute('d',line);
    $('profileEnd').textContent=far(shown.along.at(-1));
    // Every full kilometre has its line, as on the map. A number stands where there is room for it.
    // Only closer than 3 px the lines would become one grey area. That takes about 100 km on the smallest phone.
    const total=shown.along.at(-1),width=box.width||innerWidth,numbered=new Set(milestones(total,perUnit(),width/44));
    $('profileMarks').replaceChildren(...milestones(total,perUnit(),width/3).map(n=>{
      const at=n*perUnit(),tick=document.createElement('span');
      tick.textContent=n;
      tick.style.left=at/total*100+'%';
      // Beside the length at the end there is no room for another number.
      tick.className=!numbered.has(n)||(total-at)/total*box.width<70?'bare':'';
      return tick;
    }));
    $('profileCursor').hidden=!used;
    if(used)read(false);
  }
  // The place on the map that belongs to the chosen place in the profile.
  function read(move=true){
    used=true;$('profileCursor').hidden=false;
    const range=$('profileAt'),at=Math.min(+range.value,shown.along.at(-1)),{point,height:h}=profileAt(shown,at),text=far(at)+' · '+tall(h);
    range.ariaValueText=text;
    $('profileCursor').style.left=at/(shown.along.at(-1)||1)*100+'%';
    $('profileSpot').textContent=text;
    // The mark goes to the very edge, the text above it stays inside.
    const width=$('profileArea').clientWidth||$('profileChart').clientWidth,half=$('profileSpot').offsetWidth/2,x=at/(shown.along.at(-1)||1)*width;
    $('profileSpot').style.left=Math.max(half,Math.min(width-half,x))-x-$('profileCursor').clientLeft+'px';
    spot.clearLayers();
    L.marker(point,{interactive:false,keyboard:false,zIndexOffset:900,icon:L.divIcon({className:'profile-spot',iconSize:[22,22]})}).addTo(spot);
    if(move)map.panInside(point,{padding:[40,40],animate:false});
  }
  const pointed=e=>{
    if(!shown?.heights||e.pointerType!=='mouse'&&!e.buttons)return;
    const box=$('profileArea').getBoundingClientRect();
    $('profileAt').value=Math.max(0,Math.min(1,(e.clientX-box.left)/box.width))*shown.along.at(-1);
    read();
  };
  $('profileChart').addEventListener('pointerdown',e=>{$('profileChart').setPointerCapture(e.pointerId);pointed(e)});
  $('profileChart').addEventListener('pointermove',pointed);
  $('profileAt').onfocus=$('profileAt').oninput=()=>{if(shown?.heights)read()};
  $('profile').onclick=()=>{
    // Drawn anew, the points can be moved again.
    if(isOpen()){close();return render()}
    $('profilePanel').hidden=false;
    document.body.classList.add('profiled');
    fresh=true;used=false;
    render();
  };
  $('profileClose').onclick=()=>{close();render();$('profile').focus({preventScroll:true})};
  $('profilePanel').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();$('profileClose').click()}});
  addEventListener('resize',draw);
  // Turned round, the tools come or go. The points follow.
  matchMedia('(max-width:720px)').addEventListener('change',()=>{if(isOpen())render()});
  // The map gets lower or higher whenever the profile does.
  new ResizeObserver(()=>map.invalidateSize({pan:false})).observe($('map'));
  // Also without the profile.
  function showStones(){
    stones.clearLayers();
    for(const {point,number} of shownStones())L.marker(point,{interactive:false,keyboard:false,zIndexOffset:-200,icon:L.divIcon({className:'milestone',html:String(number),iconSize:[24,24]})}).addTo(stones);
  }
  map.on('zoomend',showStones);
  // Every change of the track arrives here.
  const changed=()=>{
    showStones();
    const some=parts.some(p=>p.line.length>1&&!p.gap);
    $('profile').hidden=!some;
    if(!some&&isOpen())close();
    else if(isOpen()&&(shown?.parts!==parts||shown.units!==units+language))load().then(()=>{if(shown)shown.units=units+language});
    // The hint speaks about drawing. On a phone the tools for that are covered now.
    if(isOpen()&&!$('tools').offsetWidth&&!cutting)$('hint').textContent='';
    label();
  };
  document.addEventListener('trackchange',changed);
  changed();
})();
