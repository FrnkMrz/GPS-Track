const $=id=>document.getElementById(id);
const icons={
  back:'M19 12H5M11 6l-6 6 6 6',
  close:'M6 6l12 12M18 6L6 18',plus:'M5 12h14M12 5v14',minus:'M5 12h14',fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  locate:'M12 2v4m0 12v4M2 12h4m12 0h4M6 12a6 6 0 1 0 12 0 6 6 0 1 0-12 0',find:'M4 10.5a6.5 6.5 0 1 0 13 0 6.5 6.5 0 1 0-13 0M15.5 15.5 21 21',
  open:'M2 19V5h7l3 3h8v3|M2 19l3-8h17l-3 8Z',save:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  pen:'M3 21l5-1L21 7l-4-4L4 16ZM14 6l4 4',route:'M5 8a3 3 0 1 0 0-6 3 3 0 1 0 0 6Z|M5 8v1a3 3 0 0 0 3 3h8a3 3 0 0 1 3 3v1|M19 16a3 3 0 1 0 0 6 3 3 0 1 0 0-6',
  undo:'M9 5l-6 6 6 6M3 11h11q7 0 7 8',redo:'M15 5l6 6-6 6m6-6H10q-7 0-7 8'
};
for(const b of document.querySelectorAll('[data-icon]')){
  b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[b.dataset.icon].split('|').map(d=>'<path d="'+d+'"/>').join('')+'</svg>');
  b.title=b.ariaLabel||b.textContent;
}
// The two ways in move once when the mouse or the keyboard gets there. A class and not :hover, which would start again and again at the moving edge.
for(const b of [$('startOpen'),$('startNew')]){
  b.onpointerenter=e=>{if(e.pointerType==='mouse')b.classList.add('wiggle')};
  b.onfocus=()=>b.classList.toggle('wiggle',b.matches(':focus-visible'));
  b.onanimationend=e=>{if(e.target===b)b.classList.remove('wiggle')};
}

// Whoever asked the system for less motion gets none here.
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
// Until a place is known: as much of the own map as fits, without leaving it.
function home(){
  const land=L.latLngBounds([[45.8,5.7],[55.1,17.2]]);
  map.setView(land.getCenter(),map.getBoundsZoom(land,true),{animate:false});
}
// OpenFireMap is drawn from lines and stays sharp. Images are only enlarged beyond their own last level.
const MAX_ZOOM=20;
const map=L.map('map',{zoomAnimation:!calm,fadeAnimation:!calm,inertia:!calm,zoomControl:false,preferCanvas:true,doubleClickZoom:false,minZoom:5,maxZoom:MAX_ZOOM});
home();
// Language and units come first in the line, before the legal links: rarely needed, but always at the same place. Both choices are visible, the chosen one is bold and underlined.
const choice=(name,chosen,label,values)=>'<span class="choice" role="group" aria-label="'+label+'">'+values.map(([value,short,long])=>'<button type="button" data-'+name+'="'+value+'" aria-pressed="'+(value===chosen)+'" aria-label="'+short+', '+long+'" title="'+long+'"'+(name==='language'?' lang="'+value+'"':'')+'>'+short+'</button>').join('')+'</span>';
// On a phone the line folds up after a while and leaves its room to the map. The licence of the map stays, one tap brings the rest back.
let osmCredit=null,folded=false,openSince=Date.now(),lastTouch=0,foldAfter=8000;
function showCredit(){
  const control=map.attributionControl,page=language==='de'?'':'#'+language;
  if(osmCredit)control.removeAttribution(osmCredit);
  osmCredit='<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">'+say`© OpenStreetMap-Mitwirkende`+'</a>';
  control.setPrefix('<span class="legal">'+choice('language',language,say`Sprache`,[['de','DE','Deutsch'],['en','EN','English'],['fr','FR','Français'],['it','IT','Italiano']])+' '+choice('units',units,say`Einheiten`,[['km','km',say`Kilometer`],['mi','mi',say`Meilen`]])+' <a href="impressum/'+page+'" target="_blank" rel="noopener">'+say`Impressum`+'</a> <a href="datenschutz/'+page+'" target="_blank" rel="noopener">'+say`Datenschutz`+'</a><button type="button" id="fold" aria-label="'+say`Sprache, Einheiten, Impressum und Datenschutz zeigen`+'"></button></span>').addAttribution(osmCredit);
}
translatePage();
showCredit();
// Aerial view below the map, see aerial.js for the services. Requested once it is switched on. The credit is required on every screen.
map.createPane('aerial').style.zIndex=150;
let aerial=null,aerialArea=null,aerialGap='',aerialBorders=null,bordersAsked=null;
const loadBorders=()=>bordersAsked||=fetch('aerial.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(json=>aerialBorders=readBorders(json)).catch(e=>{bordersAsked=null;throw e});
// On a phone the source is shown, the rest of its credit after a tap. Wide screens show all of it.
let allSources=false;
function aerialCredit(area){
  const {sign='© ',before='',name,link,more='',licence}=AERIALS[area],rest=text=>'<span class="rest'+(allSources?' open':'')+'">'+text+'</span>';
  const source=sign+(before&&rest(before))+name;
  return (link?'<a href="'+link+'" target="_blank" rel="noopener noreferrer">'+source+'</a>':source)+rest(more+(licence?', <a href="'+licence[1]+'" target="_blank" rel="noopener noreferrer">'+licence[0]+'</a>':'')+', '+say`Farben verändert`)+' <button type="button" id="sources" aria-expanded="'+allSources+'" aria-label="'+(allSources?say`Weniger Quellenangaben`:say`Mehr Quellenangaben`)+'">'+(allSources?say`Weniger`:say`Mehr`)+'</button>';
}
function aerialLayer(area){
  const {most=AERIAL_MOST,least=0}=AERIALS[area],frame=AREA_FRAMES[area],rings=aerialBorders.find(([name])=>name===area)?.[1].flat(2).map(([y,x])=>[y/1e4,x/1e4]);
  const layer=L.tileLayer('',{
    pane:'aerial',className:'aerial',referrerPolicy:'no-referrer',minNativeZoom:least,maxNativeZoom:most,maxZoom:MAX_ZOOM,
    bounds:frame?[frame.slice(0,2),frame.slice(2)]:L.latLngBounds(rings).pad(.02),attribution:aerialCredit(area)
  });
  layer.getTileUrl=({x,y})=>aerialTile(area,layer._getZoomForUrl(),x,y);
  return layer.on('tileerror',()=>{const hint=$('hint');hint.textContent=say`Luftbild nicht vollständig verfügbar.`;hint.dataset.stay='error';persistentHint=hint.textContent});
}
// The area in the middle of the map, or why there is no image.
function aerialHere(){
  const {lat,lng}=map.getCenter(),zoom=map.getZoom(),area=areaAt(aerialBorders,lat,lng);
  // Far out the middle says little about what somebody wants to see.
  if(zoom<AERIAL_FROM||area&&zoom<(AERIALS[area].least||0)-1)return [null,say`Vergrößere die Karte, dann erscheint das Luftbild.`];
  return area?[area,'']:[null,say`Für diese Gegend gibt es kein Luftbild.`];
}
function showAerialCredit(){
  if(!aerial)return;
  map.attributionControl.removeAttribution(aerial.options.attribution);
  aerial.options.attribution=aerialCredit(aerialArea);
  map.attributionControl.addAttribution(aerial.options.attribution);
}
// The controls stay above the credit, however many lines it takes and however much space the home bar needs below it.
const credit=map.attributionControl.getContainer();
const narrow=matchMedia('(max-width:720px),(max-height:520px)');
function foldLine(on){
  const had=credit.contains(document.activeElement);
  folded=on;openSince=Date.now();
  document.body.classList.toggle('folded',on);
  // What has just been hidden cannot keep the focus.
  if(had)(on?$('fold'):credit.querySelector('.choice button')).focus({preventScroll:true});
}
const fingers=new Set();
addEventListener('pointerdown',e=>{fingers.add(e.pointerId);lastTouch=Date.now();if(credit.contains(e.target))openSince=lastTouch},true);
for(const name of ['pointerup','pointercancel'])addEventListener(name,e=>{fingers.delete(e.pointerId);lastTouch=Date.now()},true);
// Time counts from the first map on, not on the start page. Nothing moves under a finger, below the keyboard focus or behind a dialog.
setInterval(()=>{
  if(folded||!narrow.matches||document.body.classList.contains('starting'))openSince=Date.now();
  else if(Date.now()-openSince>=foldAfter&&!fingers.size&&Date.now()-lastTouch>=2000&&!credit.querySelector(':focus-visible')&&!document.querySelector('dialog[open]'))foldLine(true);
},1000);
new ResizeObserver(()=>document.body.style.setProperty('--credit',credit.offsetHeight+'px')).observe(credit,{box:'border-box'});
// The ways to follow come from the tiles of OpenFireMap, also while another background is shown.
// Only the tiles around the points in question are loaded. The dashed line shows where they end.
let area=null;
const module=()=>import('./dist/basemap.js'),tileKey=t=>t.join('/'),loading=new Map();
const groupsTiles=groups=>groups.flatMap(points=>tilesAround(points)||[]);
const missing=groups=>groupsTiles(groups).filter(t=>!loaded.has(tileKey(t)));
async function loadWays(groups){
  const {readWays,wayBounds}=await module();
  if(!area){
    area=L.latLngBounds(await wayBounds());
    L.rectangle(area,{interactive:false,fill:false,color:'#5a6170',weight:1.5,opacity:.7,dashArray:'3 7'}).addTo(map);
  }
  await Promise.all(missing(groups).map(t=>{
    const key=tileKey(t);
    if(!loading.has(key))loading.set(key,readWays(...t,AbortSignal.timeout(20000)).then(ways=>addTile(...t,ways)).finally(()=>loading.delete(key)));
    return loading.get(key);
  }));
}
// Runs an edit once its ways are there, at once if they already are. Edits keep the order of the taps.
// Undo, a new track or another file cancel what is still waiting.
// Questions are asked one after the other, in the page itself: browsers may switch off their own prompts for good.
// A question about a track is void if that track has changed in the meantime.
let asking=Promise.resolve();
function ask(text,yes,state){
  return asking=asking.then(()=>new Promise(done=>{
    if(state&&state!==parts)return done(false);
    let answer=false;
    $('askText').textContent=text;
    $('askYes').textContent=yes;
    $('askYes').onclick=()=>{answer=true;$('ask').close()};
    $('askNo').onclick=()=>$('ask').close();
    $('ask').onclose=()=>done(answer&&(!state||state===parts));
    $('ask').showModal();
  }));
}
let queue=Promise.resolve(),waiting=0,turn=0,release,released;
// Whoever waits for ways goes on at once. The answer is still used for later taps, but changes nothing here.
function cancelWaiting(){
  turn++;
  release?.();
  released=new Promise(done=>{release=done});
}
cancelWaiting();
// Stands for the track being edited. A new track or another file gets a new one.
let draft={};
function withWays(groups,edit){
  if(!waiting&&!missing(groups()).length)return edit();
  const mine=turn;
  waiting++;
  return queue=queue.then(async()=>{
    if(mine!==turn)return;
    if(missing(groups()).length){
      $('hint').textContent=say`Wege werden geladen …`;
      try{await Promise.race([loadWays(groups()),released])}
      catch(e){
        console.info('Wege nicht geladen:',e.message);
        if(mine===turn)render(say`Die Wege konnten nicht geladen werden. Tippe noch einmal oder wähle „Frei“.`,null,true);
        return;
      }
    }
    // An edit may ask something. The next one waits for the answer.
    if(mine===turn)await edit();
  }).finally(()=>{waiting--});
}
// Between tap and answer the track must not have changed.
function editWithWays(groups,edit){
  const before=parts;
  return withWays(()=>groups,()=>parts===before?edit():render(say`Die Strecke hat sich inzwischen geändert. Bitte noch einmal.`));
}
const drawing=L.layerGroup().addTo(map);
// True until the first choice between opening a file and drawing.
let starting=true;
let base,parts=[],past=[],future=[],magnetic=true;
// The background is OpenFireMap. OSM tiles step in outside its area or if it cannot be loaded.
let openFireMap=null;
function show(next){
  if(base)base.remove();
  base=next.addTo(map);
  showAerial();
}
// The land turns transparent, ways and names of OpenFireMap stay. OSM tiles are images and fade as a whole. Without an image nothing fades.
function showAerial(){
  const on=$('aerial').ariaPressed==='true';
  if(on&&!aerialBorders)loadBorders().then(showAerial,()=>{$('hint').textContent=say`Luftbild nicht vollständig verfügbar.`});
  const [area,gap]=on&&aerialBorders?aerialHere():[null,''],land=area?1-$('strength').value/100:1;
  if(area!==aerialArea){
    aerial?.remove();
    aerialArea=area;
    aerial=area&&aerialLayer(area).addTo(map);
  }
  // Named once per reason, and gone with it. Other hints stay.
  if(gap!==aerialGap&&(gap||$('hint').textContent===aerialGap))$('hint').textContent=gap||(parts.length?'':firstStep());
  aerialGap=gap;
  $('strength').hidden=!on;
  openFireMap?.setLand(land);
  if(base instanceof L.TileLayer)base.setOpacity(Math.max(.3,land));
}
map.on('moveend',()=>{
  if($('aerial').ariaPressed!=='true'||!aerialBorders)return;
  const [area,gap]=aerialHere();
  if(area!==aerialArea||gap!==aerialGap)showAerial();
});
function tiles(url,options){
  return L.tileLayer(url,options).on('tileerror',()=>{$('hint').textContent=say`Hintergrundkarte nicht verfügbar. Du kannst weiter zeichnen.`});
}
function chooseBackground(){
  // OpenFireMap is transparent outside its area, so it has to cover the whole view.
  const own=!!openFireMap&&L.latLngBounds(openFireMap.bounds).contains(map.getBounds());
  if(base&&own===!(base instanceof L.TileLayer))return;
  // The tile policy requires a referrer.
  show(own?openFireMap.layer:tiles('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxNativeZoom:19,maxZoom:MAX_ZOOM,className:'standard',referrerPolicy:'strict-origin-when-cross-origin'}));
}
// Stays on OSM tiles until the page is reloaded, so the background does not flicker between both.
function dropOpenFireMap(reason){
  if(!openFireMap)return;
  console.info('OpenFireMap ausgefallen, OSM-Karte aktiv:',reason);
  openFireMap=null;
  chooseBackground();
}
async function startBackground(){
  // On a slow connection OSM tiles bridge the wait. OpenFireMap still takes over once it is ready.
  const bridge=setTimeout(chooseBackground,8000);
  map.on('moveend',()=>{if(base)chooseBackground()});
  try{openFireMap=await import('./dist/basemap.js').then(m=>m.createOpenFireMap());openFireMap.layer.on('tileerror',e=>dropOpenFireMap(e.reason))}
  catch(e){console.info('OpenFireMap nicht verfügbar, OSM-Karte aktiv:',e.message)}
  clearTimeout(bridge);
  try{chooseBackground()}
  catch(e){base=null;dropOpenFireMap(e.message)}
}
function fit(){
  const data=parts.flatMap(p=>p.line);
  // On low screens the controls leave less room, see style.css.
  const low=matchMedia('(max-height:520px) and (min-width:500px)').matches;
  // On wide screens nothing lies on the map at the top, there the track stands in the header.
  const wide=matchMedia('(min-width:1240px) and (min-height:621px)').matches;
  // Below 721 px the profile takes the place of the tools, see style.css.
  const free=viewing();
  if(data.length) map.fitBounds(data,{paddingTopLeft:[55,low?25:wide?60:125],paddingBottomRight:[75,free?55:low?125:155],maxZoom:18,animate:false});
  else home();
}
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
// The parts of a line as drawn: recorded, added along ways, or added freely.
function strokes(p){
  if(p.gap)return p.rest?[]:[{line:p.line,kind:'gap'}];
  if(!p.source)return [{line:p.line,kind:p.free?'free':'added'}];
  // A moved end is no longer recorded, nor is the straight line leading to it.
  const last=p.line.length-1,from=same(p.line[0],p.measured[0])?0:1,to=same(p.line[last],p.measured[last])?last:last-1;
  return [
    from>0&&{line:p.line.slice(0,2),kind:'free'},
    to>from&&{line:p.line.slice(from,to+1),kind:'recorded'},
    to<last&&last>from&&{line:p.line.slice(-2),kind:'free'}
  ].filter(Boolean);
}
// Point halfway along a line or at another share of its length, and the index of the node before it.
function middle(line,share=.5){
  const steps=line.slice(1).map((p,i)=>distance(line[i],p));
  let rest=steps.reduce((a,b)=>a+b,0)*share,i=0;
  while(i<steps.length-1&&rest>steps[i])rest-=steps[i++];
  const f=steps[i]?rest/steps[i]:0,[a,b]=[line[i],line[i+1]];
  return {i,point:[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]};
}
// Click, tap, Enter and space do the same. Leaflet itself ignores the keyboard on markers.
// On a phone the profile covers the tools. A stray tap could not be undone there, so nothing on the map changes the track.
const viewing=()=>document.body.classList.contains('profiled')&&!$('tools').offsetWidth;
const onlyView=()=>{$('hint').textContent=say`Schließe das Höhenprofil, um weiterzuzeichnen.`};
function onPress(marker,action){
  const icon=marker.getElement();
  icon.setAttribute('role','button');
  icon.ariaLabel=marker.options.title;
  // Reached with the Tab key, a point outside the view or below the controls is brought into it.
  icon.addEventListener('focus',()=>{if(icon.matches(':focus-visible'))map.panInside(marker.getLatLng(),{paddingTopLeft:[60,100],paddingBottomRight:[80,150],animate:false})});
  marker.on('click keydown',({type,originalEvent:e})=>{
    if(type==='keydown'){
      if(e.repeat||e.key!=='Enter'&&e.key!==' ')return;
      e.preventDefault();
    }
    L.DomEvent.stopPropagation(e);
    if(viewing())onlyView();else action();
  });
}
// Markers are drawn anew after every change. The focus then goes to the map instead of getting lost.
function keepFocus(){
  const focused=document.activeElement;
  return ()=>{if(focused&&focused!==document.body&&(!focused.isConnected||focused.disabled||!focused.getClientRects().length))$('map').focus({preventScroll:true})};
}
// When a point was let go. Its marker is drawn anew then, and Firefox counts the release as a click on the map.
let letGo=-1000;
// A05: handles on every added part insert a point there: one in the middle, from a kilometre on at least one every 500 m. Recorded parts have none.
// In equal pieces. The first one is the one in the middle, it is always shown.
function handleShares(length){
  const n=length<1000?2:Math.ceil(length/500-.001),middle=n>>1;
  return [middle,...Array.from({length:n-1},(_,i)=>i+1).filter(i=>i!==middle)].map(i=>i/n);
}
const handles=L.layerGroup().addTo(map);
function showHandles(){
  const refocus=keepFocus();
  handles.clearLayers();
  if(cutting)return;
  const draggable=!viewing(),wanted=[];
  // A finger is less exact than a mouse.
  const small=matchMedia('(pointer:coarse)').matches?32:24;
  const pixel=p=>map.latLngToContainerPoint(p),near=(list,q,room)=>list.some(o=>Math.abs(o.x-q.x)<room&&o.distanceTo(q)<room);
  parts.forEach((p,j)=>{
    if(p.gap&&!p.rest)return showGap(p,j);
    if(!j||p.source||p.gap)return;
    const box=L.latLngBounds(p.line.map(q=>map.latLngToContainerPoint(q)).map(q=>[q.y,q.x]));
    if(Math.hypot(box.getNorth()-box.getSouth(),box.getEast()-box.getWest())<110)return;
    const length=lineLength(p.line);
    handleShares(length).forEach((share,k)=>wanted.push({p,j,share,length,extra:k>0}));
  });
  if(!wanted.length)return refocus();
  // The middle ones first. The others only where there is room, so that they take no taps meant for points and ways beside them.
  const stones=shownStones().map(s=>pixel(s.point)),points=parts.map(p=>pixel(p.line.at(-1))),placed=[];
  const meter=map.distance(...[[0,0],[0,100]].map(q=>map.containerPointToLatLng(q)))/100;
  for(const {p,j,share,length,extra} of wanted.sort((a,b)=>a.extra-b.extra)){
    // A kilometre stone stays readable: the handle moves on along the line.
    let at=share,point=middle(p.line,at).point;
    const clear=q=>Math.min(22,...stones.map(o=>o.distanceTo(pixel(q))));
    // The nearest free place. Between two stones close together there is none, then the one farthest from both.
    if(clear(point)<22)for(const step of [1,-1,2,-2,3,-3,4,-4,5,-5,6,-6]){
      const other=share+step*8*meter/length,q=middle(p.line,other).point;
      if(other>0&&other<1&&clear(q)>clear(point)){at=other;point=q}
      if(clear(point)>=22)break;
    }
    const q=pixel(point);
    if(extra&&(near(placed,q,44)||near(points,q,36)||near(stones,q,22)))continue;
    placed.push(q);
    const marker=L.marker(point,{
      // With the Tab key one handle for each part is enough, a long route would have dozens.
      keyboard:!extra, zIndexOffset:extra?-100:0,
      draggable, bubblingMouseEvents:false, autoPanOnFocus:false,
      title:say`Punkt zwischen ${j} und ${j+1} einfügen`,
      // Not larger: it would catch taps on the ways beside it. Close together the added ones take only taps on themselves.
      icon:L.divIcon({className:'handle',iconSize:extra&&500/meter<300?[small,small]:[40,40]})
    }).addTo(handles);
    onPress(marker,()=>insertAnchor(j,null,at));
    marker.on('dragend',()=>{
      letGo=performance.now();
      const {lat,lng}=marker.getLatLng();
      insertAnchor(j,[lat,lng]);
    });
  }
  refocus();
}
function showGap(p,j){
  const [a,b]=p.line,length=map.distance(a,b),text=say`Lücke ${length>=perUnit()/(units==='mi'?10:1)?far(length):near(units==='mi'?length:Math.round(length/10)*10)}`;
  // Above a short gap, clear of the points at both ends, so that they can be seen and reached.
  const [p1,p2]=[a,b].map(q=>map.latLngToContainerPoint(q)),short=p1.distanceTo(p2)<170,half=Math.abs(p1.y-p2.y)/2;
  // Below it if another point lies there and the place below is free.
  const middle=p1.add(p2).divideBy(2),ends=parts.flatMap(q=>[q.line[0],q.line.at(-1)]).map(q=>map.latLngToContainerPoint(q));
  const taken=top=>ends.some(q=>Math.abs(q.x-middle.x)<82&&q.y>middle.y-top-22&&q.y<middle.y-top+66&&q.distanceTo(p1)>1&&q.distanceTo(p2)>1);
  const above=half+58,below=-half-14;
  const marker=L.marker([(a[0]+b[0])/2,(a[1]+b[1])/2],{
    bubblingMouseEvents:false,autoPanOnFocus:false,title:say`${text} schließen`,zIndexOffset:500,
    icon:L.divIcon({className:'gap',html:'<span>'+text+'</span>',iconSize:[120,44],iconAnchor:[60,!short?22:taken(above)&&!taken(below)?below:above]})
  }).addTo(handles);
  onPress(marker,()=>closeGap(j));
}
// Fills a gap along the ways, or straight in free mode. The measured points on both sides stay.
function closeGap(j,straight=false){
  const [from,to]=parts[j].line,follow=magnetic&&!straight;
  const fill=(line,free,message)=>commitParts([...parts.slice(0,j),{line,free,closes:true},...parts.slice(j+1)],message);
  return editWithWays(follow?[[from],[to],[from,to]]:[],()=>{
    if(!follow)return fill([from,to],true,say`Lücke gerade verbunden. Ziehe den Griff in der Mitte, um Punkte einzufügen.`);
    if(abroad(from)||abroad(to))return fill([from,to],true,say`Lücke gerade verbunden, hier gibt es noch keine Wege zum Folgen. Ziehe den Griff in der Mitte, um Punkte einzufügen.`);
    // A part drawn freely off the ways returns in a straight line, as at the ends of the track.
    if([[parts[j-1],from],[parts[j+1],to]].some(([p,end])=>p?.free&&offWay(end)))return fill([from,to],true,say`Lücke gerade geschlossen.`);
    if(!tilesAround([from,to]))return render(say`Die Lücke ist zu groß für „Wegen folgen“. Wähle „Frei“ und tippe noch einmal darauf.`);
    // From here on „Verbinden“ is on offer as well.
    const refuse=message=>{inGap={other:to,back:false};return render(message+' '+say`„Verbinden“ schließt die Lücke gerade.`)};
    if(snap(from).offset>30||snap(to).offset>30)return refuse(say`Neben der Lücke liegt kein Weg in ${near(30)}.`);
    const line=connect(from,to);
    if(!line)return refuse(say`Keine Verbindung über Wege gefunden.`);
    const length=lineLength(line),detour=length>3*map.distance(from,to)&&length>300;
    return fill(line,false,say`Lücke geschlossen, ${far(length)}.`+' '+(detour?say`Das ist ein großer Umweg. Stimmt der Weg? Sonst Rückgängig, Punkt an der Lücke antippen und „Verbinden“.`:say`Anderer Weg? Ziehe den Griff in der Mitte.`));
  });
}
map.on('zoomend',showHandles);
map.on('moveend',redrawTrack);
// Without a new position the line stays exactly as it is.
function insertAnchor(j,point,share){
  const {line,free}=parts[j];
  return editWithWays(point&&!free?[[line[0],point],[point,line.at(-1)]]:[],()=>insertNow(j,point,share));
}
function insertNow(j,point,share){
  const part=parts[j],start=part.line[0],end=part.line.at(-1);
  let first,second;
  if(!point){
    const m=middle(part.line,share);
    first=[...part.line.slice(0,m.i+1),m.point];
    second=[m.point,...part.line.slice(m.i+1)];
  }else if(part.free){
    first=[start,point];second=[point,end];
  }else{
    const target=snap(point);
    if(target.offset>30)return render(say`Kein Weg in der Nähe. Strecke bleibt unverändert.`,null,true);
    first=connect(start,target.point);second=connect(target.point,end);
    if(!first||!second)return render(say`Keine Verbindung. Strecke bleibt unverändert.`,null,true);
  }
  if(distance(start,first.at(-1))<.5||distance(second[0],end)<.5)return render(say`Punkte liegen zu nah zusammen.`);
  return commitParts([...parts.slice(0,j),{...part,line:first},{...part,line:second},...parts.slice(j+1)],say`Punkt eingefügt. Zum Ändern verschieben.`);
}
// The recording itself cannot be removed point by point.
// The next points continue at this one: at the start, the end or beside an open gap. False for every other point.
function drawFrom(i){
  inGap=null;
  if(!i||i===parts.length-1){atStart=!i&&parts.length>1;extending=true;return true}
  for(const [j,back] of [[i,true],[i+1,false]])if(parts[j]?.gap&&!parts[j].rest)inGap={other:parts[j].line[back?0:1],back};
  return !!inGap;
}
const measuredAt=i=>!!(parts[i].source||parts[i+1]?.source||recorded.has(parts[i].line.at(-1)));
const removable=i=>!measuredAt(i);
function removeAnchor(i,sure){
  const before=parts[i],after=parts[i+1];
  return editWithWays(i&&after&&!(before.free&&after.free)&&(magnetic||!before.free&&!after.free)&&!before.gap&&!after.gap?[[before.line[0],after.line.at(-1)]]:[],()=>removeNow(i,sure));
}
function removeNow(i,sure){
  const before=parts[i],after=parts[i+1];
  // Beside an open gap the gap grows again.
  const gap=before.gap?before:after?.gap?after:null;
  if(gap)return commitParts([...parts.slice(0,i),gapBetween(gap,[before.line[0],after.line.at(-1)]),...parts.slice(i+2)],say`Punkt entfernt.`);
  if(!after)return commitParts(parts.slice(0,-1),say`Punkt entfernt.`);
  if(!i)return commitParts([{line:[after.line.at(-1)],free:!!after.free},...parts.slice(2)],say`Punkt entfernt.`);
  const start=before.line[0],end=after.line.at(-1),mixed=!before.free!==!after.free;
  if(distance(start,end)<.5)return render(say`Dieser Punkt hält die Runde offen. Entferne zuerst das Ende.`);
  // Between a way and a free part the way goes on if there is one. Nothing becomes a straight line unasked.
  const along=mixed&&magnetic&&snap(start).offset<=30&&snap(end).offset<=30?connect(start,end):null;
  if(mixed&&!along&&!sure)return ask(say`Ohne diesen Punkt wird auch das Stück entlang des Weges eine gerade Linie. Trotzdem entfernen?`,say`Entfernen`,parts)
    .then(yes=>yes?removeNow(i,true):render(say`Punkt bleibt, wo er ist.`,i));
  const free=!along&&!!(before.free||after.free);
  const line=along||(free?[start,end]:connect(start,end));
  if(!line)return render(say`Ohne diesen Punkt gibt es keine Verbindung.`);
  return commitParts([...parts.slice(0,i),{line,free,closes:before.closes},...parts.slice(i+2)],along?say`Punkt entfernt. Die Strecke folgt hier jetzt dem Weg.`:say`Punkt entfernt.`);
}
let selected=null;
// Set while the track is being shortened: which end, all its points, and the one chosen as the new end.
let cutting=null;
// Set while the next tap puts the selected point somewhere else.
let moving=false;
// The end that the next point extends. Tapping the first or last point switches it.
let atStart=false;
// True once an end was chosen or drawn on. Until then a tap on the recording itself is about that place, not about extending.
let extending=false;
// Or a point beside an open gap, from which the track is drawn into it. The gap is known by its other side.
let inGap=null;
const gapAt=spot=>spot?parts.findIndex(p=>p.gap&&!p.rest&&p.line[spot.back?0:1]===spot.other):-1;
function activeEnd(start=atStart,spot=inGap){
  const j=gapAt(spot);
  return j<0?outerEnd(start):{point:parts[j].line[spot.back?1:0],part:parts[spot.back?j+1:j-1]||{},gap:j};
}
// Back to where a tap on the recording means that place again. The keyboard has Escape for it, a phone needs something to tap.
function unpick(){
  inGap=null;extending=false;
  // On a recording the next tap is about the recording again. A planned way goes on where it did.
  if(replaceable())atStart=false;
  render(replaceable()?say`Tippe auf die Strecke zum Ersetzen, auf ein Ende zum Verlängern.`:say`Auswahl aufgehoben.`);
}
$('unpick').onclick=()=>{unpick();$('map').focus({preventScroll:true})};
const outerEnd=start=>start?{point:parts[0].line[0],part:parts[1]}:{point:parts.at(-1)?.line.at(-1),part:parts.at(-1)};
function render(message,pick=null,stay=false){
  const refocus=keepFocus();
  const loop=looped();
  if(parts.length<2||loop)atStart=false;
  const gap=gapAt(inGap);
  if(gap<0)inGap=null;
  selected=pick;
  moving=false;
  cutting=null;
  if(parts.length)starting=false;
  document.body.classList.toggle('starting',starting);
  // On an empty map there is nothing to begin anew. The same place leads back to the start page then.
  const empty=!starting&&!parts.length,left=document.activeElement===$(empty?'newTrack':'home');
  $('newTrack').hidden=empty;$('home').hidden=!empty;
  if(left)(empty?$('home'):starting?$('startNew'):$('map')).focus({preventScroll:true});
  $('cutPanel').hidden=true;
  $('tools').hidden=false;
  drawing.clearLayers();
  drawTrack(parts);
  let length=0,added=0;
  for(const p of parts){
    if(p.line.length<2)continue;
    for(const s of strokes(p)){
      const part=lineLength(s.line);
      if(s.kind!=='gap')length+=part;
      if(s.kind!=='recorded'&&s.kind!=='gap')added+=part;
    }
  }
  let shown=0;
  const markers=[];
  // A recording nobody works on has no marked end.
  const draggable=!viewing(),calm=!extending&&replaceable();
  parts.forEach((p,i)=>{
    // Start and finish of a closed round are drawn once, at the finish.
    if(loop&&!i)return;
    const start=!i&&parts.length>1,end=i===parts.length-1,active=inGap?i===(inGap.back?gap:gap-1):!calm&&(atStart?start:end);
    // The other side of the gap that is being drawn. A tap on it joins the recording again.
    const goal=!!inGap&&i===(inGap.back?gap-1:gap);
    // A rest needs no points to drag. Start, end and points beside an open gap stay reachable.
    const openGap=p.gap&&!p.rest||parts[i+1]?.gap&&!parts[i+1].rest;
    if(i&&i<parts.length-1&&!goal&&!active&&!openGap&&(p.rest||parts[i+1].rest))return;
    shown++;
    const measured=measuredAt(i),name=measured?say`Messpunkt ${i+1}`:say`Punkt ${i+1}`;
    const marker=L.marker(p.line.at(-1),{
      // Start and end lie above their neighbours, they are needed most.
      zIndexOffset:goal?600:start||end?400:0,
      draggable, bubblingMouseEvents:false, autoPanOnFocus:false,
      title:(loop&&end?say`Start und Ziel der Runde, auswählen oder verschieben`:start?closable(pick)?say`${name} (Start), hier die Runde schließen`:say`${name} (Start) auswählen oder verschieben`:end&&i?say`${name} (Ende) auswählen oder verschieben`:say`${name} verschieben`)+(active&&parts.length>1?say`, hier geht es weiter`:goal?say`, hier wieder anschließen`:''),
      icon:L.divIcon({className:'anchor'+(p.source&&same(p.line.at(-1),p.measured.at(-1))||parts[i+1]?.source&&same(p.line.at(-1),parts[i+1].measured[0])||recorded.get(p.line.at(-1))?.node?' recorded':'')+(!i?' start':end?' stop':'')+(loop&&end?' start loop':'')+(start&&closable(pick)?' closes':'')+(active?' last':'')+(goal?' goal':'')+(i===selected?' selected':''),iconSize:[44,44]})
    }).addTo(drawing);
    onPress(marker,()=>{
      if(goal)return closeGap(gap);
      if(moving&&meets(selected)===i)return joinEnds(selected);
      if(start&&closable(selected))return closeRound();
      if(i===selected)return unpick();
      drawFrom(i);
      render(inGap?say`Setze Punkte bis zum rosa Ring oder wähle „Verbinden“.`:loop&&end?fixedLoop()?say`Start und Ziel ausgewählt. Entfernen oder von hier weiterzeichnen.`:say`Start und Ziel ausgewählt. Verschieben, entfernen oder von hier weiterzeichnen.`:start||end&&i?(start?say`Start ausgewählt. Der nächste Punkt schließt hier an.`:ofRecording()&&closable(i)?say`Ende ausgewählt. Zeichne weiter oder tippe auf den Start, um die Runde zu schließen.`:say`Ende ausgewählt. Der nächste Punkt schließt hier an.`):removable(i)?say`Punkt ${i+1} ausgewählt. Verschieben oder entfernen.`:say`Messpunkt der Aufzeichnung. Nur versetzen ist möglich.`,i);
      $(removable(i)?'remove':'move').focus({preventScroll:true});
    });
    markers[i]=marker;
    marker.getElement().ariaPressed=String(i===selected);
    // Dropped on the other end, the track becomes a round. Where both ends lie close together, the nearer one counts.
    const other=meets(i),away=point=>map.latLngToContainerPoint(marker.getLatLng()).distanceTo(map.latLngToContainerPoint(point)),meeting=()=>other>=0&&away(parts[other].line.at(-1))<Math.min(22,away(p.line.at(-1)));
    if(other>=0)marker.on('drag',()=>markers[other].getElement().classList.toggle('near',meeting()));
    marker.on('dragend',()=>{
      letGo=performance.now();
      const {lat,lng}=marker.getLatLng();
      if(meeting())return joinEnds(i);
      // A recorded end stays where it was measured. Pulling at it draws on from there.
      if(parts.length>1&&measuredAt(i)&&drawFrom(i)){
        const pulled=map.latLngToContainerPoint(marker.getLatLng()),near=at=>pulled.distanceTo(map.latLngToContainerPoint(at))<22,beyond=inGap?.other;
        render(undefined,near(p.line.at(-1))?i:null);
        if(near(p.line.at(-1)))return;
        return beyond&&near(beyond)?closeGap(gapAt(inGap)):add([lat,lng]);
      }
      moveAnchor(i,[lat,lng]);
    });
  });
  showHandles();
  $('unpick').hidden=selected===null&&!inGap&&!(extending&&replaceable());
  $('move').hidden=selected===null||fixedLoop()&&selected===parts.length-1;
  $('move').ariaPressed='false';
  $('join').hidden=joinable()<0;
  $('cut').hidden=!cuttable(selected);
  $('replace').hidden=selected===null||!measuredAt(selected)||!replaceable();
  $('lay').hidden=selected===null||!measuredAt(selected)||!parts.some(p=>p.source&&p.line.length>1);
  $('remove').hidden=selected===null||!removable(selected);
  if($('km').textContent!==km(length))$('km').textContent=km(length);
  $('added').hidden=!added||!parts.some(p=>p.source);
  $('added').textContent=say`davon ergänzt ${far(added)}`;
  $('points').textContent=shown===1?say`1 Punkt`:say`${shown} Punkte`;
  $('undo').disabled=!past.length;
  $('redo').disabled=!future.length;
  $('save').disabled=!length;
  $('magnet').ariaPressed=String(magnetic);
  $('free').ariaPressed=String(!magnetic);
  const hint=$('hint');
  hint.textContent=message||(starting?'':!parts.length?firstStep():inGap?say`Setze Punkte bis zum rosa Ring oder wähle „Verbinden“.`:magnetic?(activeEnd().part.free&&offWay(activeEnd().point)?abroad(activeEnd().point)?noWays():say`Tippe auf den Weg, an dem dein freier Abschnitt endet.`:atStart?say`Tippe auf einen Weg, um am Start zu verlängern.`:closable(null)?say`Tippe auf einen Weg. Ein Tipp auf den Start schließt die Runde.`:parts.length>1&&distance(parts[0].line[0],activeEnd().point)>=.5?say`Tippe auf einen Weg oder zuerst auf das andere Ende.`:say`Tippe auf einen Weg, um die Strecke zu verlängern.`):say`Frei zeichnen · Setze Punkte quer über die Wiese.`);
  if(stay){hint.dataset.stay='error';persistentHint=hint.textContent}else{delete hint.dataset.stay;persistentHint=''}
  refocus();
  document.dispatchEvent(new Event('trackchange'));
}
// This is for runs and hikes, not for tours. Only what was drawn counts, a recording may have any length.
const ASK_KM=30,MAX_KM=100;
const limit=n=>Math.floor(n*1000/perUnit())+' '+units;
let longAllowed=false;
const lineLength=line=>line.reduce((sum,p,i)=>i?sum+map.distance(line[i-1],p):0,0);
const drawnLength=list=>list.flatMap(p=>p.line.length<2?[]:strokes(p)).reduce((sum,s)=>s.kind==='recorded'||s.kind==='gap'?sum:sum+lineLength(s.line),0);
// Keep old geometries by reference. Never mutate a saved part.
function commitParts(next,message){
  const length=drawnLength(next)/1000;
  if(length>ASK_KM&&length>drawnLength(parts)/1000){
    if(length>MAX_KM)return render(say`Mehr als ${limit(MAX_KM)} lassen sich hier nicht zeichnen. Die Strecke bleibt unverändert.`,null,true);
    if(!longAllowed)return ask(say`Damit hast du mehr als ${limit(ASK_KM)} gezeichnet. Möglich sind bis zu ${limit(MAX_KM)}. Weiter zeichnen?`,say`Weiter zeichnen`,parts).then(yes=>{
      if(!yes)return render(say`Die Strecke bleibt unverändert.`);
      longAllowed=true;
      return commitParts(next,message);
    });
  }
  past.push(parts);
  future=[];
  parts=next;
  dirty=true;
  render(message);
}
// Where the recording left the ways at one of its ends. The stretch before tells which of several ways it was.
function leave(point){
  const nearest=snap(point),part=recorded.has(point)&&parts.filter(p=>p.source&&(p.line[0]===point||p.line.at(-1)===point)).sort((a,b)=>b.line.length-a.line.length)[0];
  if(!part||part.line.length<3)return nearest;
  const line=part.line[0]===point?part.line:part.line.toReversed(),last=[point];
  for(let i=1,gone=0;i<line.length&&gone<150;i++){
    gone+=distance(line[i-1],line[i]);
    if(distance(last.at(-1),line[i])>=10)last.push(line[i]);
  }
  const place=match(last.reverse()).at(-1);
  return place.free?nearest:place;
}
// Route between two points and keep both exactly, even if they lie beside the path.
function connect(from,to){
  const a=leave(from),b=leave(to),line=route(a,b);
  if(!line)return null;
  // A step of less than half a metre would only be a kink.
  if(a.offset>.5)line.unshift(from);else line[0]=from;
  if(b.offset>.5)line.push(to);else line[line.length-1]=to;
  const eased=recorded.has(from)&&a.offset>.5?ease(line,a.offset):line;
  return recorded.has(to)&&b.offset>.5?ease(eased.toReversed(),b.offset).toReversed():eased;
}
// Time and original element of every recorded point, found by the point itself. The file it came from.
const recorded=new WeakMap();
let original=null;
// The name of the opened file stands beside the length, in place of the plain word there.
function nameFile(name){
  $('fileName').textContent=$('fileName').title=name;
  $('fileName').hidden=!name;
  showName();
}
// On a phone it is only seen for a moment after opening, and again after a tap on the box. Elsewhere it stays, see style.css.
const NAME_TIME=4000,summary=document.querySelector('.summary');
let nameTimer=0;
function showName(){
  clearTimeout(nameTimer);
  summary.classList.add('naming');
  nameTimer=setTimeout(()=>summary.classList.remove('naming'),NAME_TIME);
}
summary.addEventListener('pointerenter',showName);
summary.addEventListener('click',showName);
// A point set freely this close to a way was meant to be on it.
const ON_WAY=10;
const offWay=point=>snap(point).offset>ON_WAY;
const routed=p=>p&&!p.free&&!p.source&&!p.gap;
// With "closing" the point lands exactly on the other end.
function moveAnchor(i,point,closing){
  if(looped()&&i===parts.length-1)return fixedLoop()?render(say`Start und Ziel liegen auf einem Messpunkt und bleiben hier. „Punkt entfernen“ öffnet die Runde wieder.`,i):moveLoop(point);
  const incoming=parts[i],outgoing=parts[i+1],groups=[];
  if(i>0&&routed(incoming))groups.push([incoming.line[0],point]);
  if(routed(outgoing))groups.push([point,outgoing.line.at(-1)]);
  if(parts.length===1&&!incoming.free&&magnetic)groups.push([point]);
  return editWithWays(groups,()=>moveNow(i,point,false,closing));
}
const fixedLoop=()=>looped()&&!!(parts[1].source||parts.at(-1).source);
// Start and finish of a closed round move as one point, so the round stays closed.
function moveLoop(point){
  const first=parts[1],last=parts.at(-1),follows=routed(first)||routed(last);
  return editWithWays([routed(last)&&[last.line[0],point],routed(first)&&[point,first.line.at(-1)]].filter(Boolean),()=>{
    if(follows){
      const target=snap(point);
      if(target.offset>30)return render(magnetic?say`Kein Weg in der Nähe. Punkt bleibt unverändert.`:say`Das angrenzende Stück folgt einem Weg, hier ist keiner in ${near(30)}. Entferne den Punkt und zeichne frei weiter.`);
      point=target.point;
    }
    point=[...point];
    if(distance(point,last.line.at(-1))<.5)return render();
    if(Math.min(distance(point,first.line.at(-1)),distance(point,last.line[0]))<.5)return render(say`Punkte liegen zu nah zusammen.`);
    const out=routed(first)?connect(point,first.line.at(-1)):[point,first.line.at(-1)],back=routed(last)?connect(last.line[0],point):[last.line[0],point];
    if(!out||!back)return render(say`Keine Verbindung. Punkt bleibt unverändert.`);
    out[0]=point;back[back.length-1]=point;
    return commitParts([{...parts[0],line:[point]},{...first,line:out},...parts.slice(2,-1),{...last,line:back}],say`Start und Ziel verschoben.`);
  });
}
// Between two recorded points a short break is a rest, a longer one is a missing way.
const gapBetween=(gap,line)=>({...gap,line,rest:line.every(p=>recorded.has(p))&&map.distance(...line)<REST});
function moveNow(i,point,sure,closing){
  const next=parts.slice();
  const incoming=parts[i], outgoing=parts[i+1],alone=parts.length===1,beside=i>0&&routed(incoming)||routed(outgoing);
  if(beside||alone&&!incoming.free&&magnetic){
    const target=snap(point);
    if(target.offset>30)return render(beside&&!magnetic?say`Das angrenzende Stück folgt einem Weg, hier ist keiner in ${near(30)}. Entferne den Punkt und zeichne frei weiter.`:say`Kein Weg in der Nähe. Punkt bleibt unverändert.`);
    if(!closing)point=target.point;
  }
  if(distance(point,incoming.line.at(-1))<0.5)return render();
  if(measuredAt(i)&&!sure)return ask(say`Gemessenen Punkt verschieben? Die Aufzeichnung wird an dieser Stelle verändert. Das Original bleibt erhalten.`,say`Verschieben`,parts)
    .then(yes=>yes?moveNow(i,point,true):render(say`Messpunkt bleibt unverändert.`));
  point=[...point];
  // The time was measured and stays, as long as the pace allows it. Height and sensor values belong to the old place.
  const old=recorded.get(incoming.line.at(-1));
  if(old)recorded.set(point,{time:old.time,node:null,displaced:true});
  if(i===0)next[0]={...incoming,line:[point],...(alone&&!magnetic&&{free:true})};
  for(const j of [i,i+1]){
    if(!j||!parts[j])continue;
    const part=parts[j];
    const start=j===i?part.line[0]:point;
    const end=j===i?point:part.line.at(-1);
    if(distance(start,end)<0.5&&!part.source)return render(say`Punkte liegen zu nah zusammen.`);
    // Imported geometry keeps every interior measurement.
    const line=routed(part)?connect(start,end):[start,...part.line.slice(1,-1),end];
    if(!line)return render(say`Keine Verbindung. Punkt bleibt unverändert.`);
    line[0]=start;
    line[line.length-1]=end;
    next[j]=part.gap?gapBetween(part,line):{...part,line};
  }
  return commitParts(next,closing?say`Runde geschlossen.`:undefined);
}
// Adds a part running from the active end outwards. At the start it is stored in walking direction.
function extend(line,free,message){
  extending=true;
  const {gap:j}=activeEnd();
  if(j!==undefined){
    const gap=parts[j],{back,other}=inGap,end=line.at(-1),part={line:back?line.slice().reverse():line,free,closes:true};
    if(distance(end,other)<.5){
      part.line[back?0:part.line.length-1]=other;
      return commitParts([...parts.slice(0,j),part,...parts.slice(j+1)],say`Lücke geschlossen.`);
    }
    const rest={...gap,line:back?[other,end]:[end,other]};
    return commitParts([...parts.slice(0,j),...(back?[rest,part]:[part,rest]),...parts.slice(j+1)],message);
  }
  if(!atStart)return commitParts([...parts,{line,free}],message);
  const part={line:line.slice().reverse(),free};
  return commitParts([{line:[part.line[0]],free},part,...parts.slice(1)],message);
}
function add(point){
  const follow=magnetic,start=atStart,spot=inGap;
  return withWays(()=>{
    const {point:prev}=activeEnd(start,spot);
    return !follow?[]:prev?[[point],[prev],[prev,point]]:[[point]];
  },()=>{
    // The tap belongs to the end that was active then. A later choice stays for the next one.
    if(spot&&gapAt(spot)<0)return render(say`Die Lücke ist schon geschlossen. Der Punkt wurde nicht gesetzt.`);
    const chosen=[atStart,inGap];
    atStart=start;inGap=spot;
    const done=addNow(point,follow);
    if(chosen[0]!==start||chosen[1]!==spot){[atStart,inGap]=chosen;render($('hint').textContent)}
    return done;
  });
}
// Where the tiles end there are no ways to follow. Known once the first tile was asked for.
const abroad=point=>!!area&&!area.contains(point);
const noWays=()=>say`Hier gibt es noch keine Wege zum Folgen. Die Punkte werden gerade verbunden.`;
function addNow(point,follow){
  const {point:prev,part:edge}=activeEnd();
  let line=prev?[prev,point]:[point];
  if(follow&&abroad(point)){
    if(prev&&distance(prev,point)<.5)return;
    return extend(line,true,noWays());
  }
  if(follow){
    const target=snap(point);
    if(target.offset>30)return render(say`Kein Weg in ${near(30)}. Tippe näher am Weg oder wähle „Frei“.`);
    if(prev){
      const start=snap(prev);
      if(edge.free&&offWay(prev)){
        const straight=map.distance(prev,target.point);
        return extend([prev,target.point],true,(straight>300?say`Weg erreicht, ${far(straight)} gerade verbunden.`:say`Weg erreicht.`)+' '+say`Der nächste Abschnitt folgt wieder dem Wegenetz.`);
      }
      if(start.offset>30)return render(say`Das Trackende liegt über ${near(30)} neben dem Wegenetz. Wähle „Frei“, um direkt zu verbinden.`);
      if(distance(prev,target.point)<.5)return;
      if(!tilesAround([prev,target.point]))return render(say`Das Stück ist zu lang. Setze einen Punkt dazwischen oder wähle „Frei“.`);
      line=connect(prev,target.point);
      if(!line)return render(say`Keine Verbindung. Wähle einen anderen Weg oder „Frei“.`);
      return extend(line,false,start.offset<1?undefined:say`Track angeschlossen.`+' '+(inGap?say`Der Punkt lag ${near(start.offset)} neben dem Weg.`:atStart?say`Der Start lag ${near(start.offset)} neben dem Weg.`:say`Das Ende lag ${near(start.offset)} neben dem Weg.`));
    }else line=[target.point];
  }
  if(prev&&distance(prev,line.at(-1))<.5)return;
  return extend(line,!follow);
}
// A05: a tap on the start leads from the end back to it, in a planned way with three points or more, and in a recording while its end is chosen or once it was drawn on.
// Otherwise the tap chooses the start of a recording, to add or cut something there. So it is while a point in between is chosen.
const ofRecording=()=>parts.some(p=>p.source);
const roundable=()=>ofRecording()||parts.length>2&&!parts.some(p=>p.gap);
const joined=()=>distance(parts[0].line[0],parts.at(-1).line.at(-1))<.5;
// A recording that ends where it began keeps both ends, each can be cut or drawn on.
const looped=()=>roundable()&&joined()&&!(parts[1].source&&parts.at(-1).source);
const closable=pick=>(pick===null||pick===parts.length-1)&&!atStart&&!inGap&&roundable()&&!joined()&&(!ofRecording()||extending&&(pick!==null||!parts.at(-1).source)&&(!magnetic||tilesAround([parts.at(-1).line.at(-1),parts[0].line[0]])));
// The end that point i can be put on to close the round, or -1.
const meets=i=>!roundable()||joined()?-1:i===parts.length-1?0:i===0?parts.length-1:-1;
// A measured end stays where it is, a new piece leads from the finish to the start.
const joinEnds=i=>measuredAt(i)||measuredAt(parts.length-1)?closeRound():moveAnchor(i,parts[meets(i)].line.at(-1),true);
// This close the ends of a recording are the same place, only measured twice.
const SAME_PLACE=25,beside=(end,start)=>ofRecording()&&map.distance(end,start)<SAME_PLACE;
function closeRound(){
  const follow=magnetic,ends=()=>[parts.at(-1)?.line.at(-1),parts[0]?.line[0]];
  // Points still waiting for their ways come first, so the ends are looked up again.
  // Ends beside each other are joined straight and need no ways.
  return withWays(()=>follow&&parts.length&&!beside(...ends())?[ends()]:[],()=>{
    if(!parts.length||!roundable()||joined())return render();
    atStart=false;inGap=null;
    const [end,start]=ends(),none=follow&&(abroad(end)||abroad(start));
    // The finish is a point of its own: the time measured at the start does not belong to it.
    if(!follow||none||beside(end,start))return extend([end,[...start]],true,none?say`Runde geschlossen.`+' '+noWays():say`Runde geschlossen.`);
    if(!tilesAround([end,start]))return render(say`Das Stück ist zu lang. Setze einen Punkt dazwischen oder wähle „Frei“.`);
    const off=point=>snap(point).offset>(recorded.has(point)?30:ON_WAY),line=off(end)||off(start)?null:connect(end,start);
    if(!line)return render(say`Kein Weg zurück zum Start gefunden. Setze Punkte dazwischen oder wähle „Frei“.`);
    return extend([...line.slice(0,-1),[...start]],false,say`Runde geschlossen.`);
  });
}
let dirty=false;
// Gives false if the unsaved track is kept. At once, or after the answer.
function reset(next,steps=next.map((_,i)=>next.slice(0,i))){
  const begin=()=>{
    cancelWaiting();draft={};dirty=false;longAllowed=false;original=null;nameFile('');atStart=false;extending=false;inGap=null;starting=false;
    parts=next;past=steps;future=[];magnetic=true;render();
    // A new track begins where the map is.
    if(next.length)fit();
    return true;
  };
  return dirty?ask(say`Ungespeicherte Strecke verwerfen?`,say`Verwerfen`).then(yes=>yes&&begin()):begin();
}
$('map').addEventListener('keydown',e=>{
  if(e.target!==$('map')||e.repeat)return;
  if(e.key==='Enter'){
    e.preventDefault();
    const center=map.getCenter();
    place([center.lat,center.lng]);
  }else if(e.key.startsWith('Arrow')){
    // The same text is not set again, or a screen reader would repeat it with every step.
    const text=moving?say`Mit Eingabe den Punkt in die Kartenmitte setzen. Escape bricht ab.`:!parts.length&&map.getZoom()<NEAR_ZOOM?say`Mit Eingabe die Kartenmitte vergrößern.`:say`Mit Eingabe einen Punkt in der Kartenmitte setzen.`;
    if(!starting&&$('hint').textContent!==text)$('hint').textContent=text;
  }
});
// Far away nobody can hit a way. A tap comes closer until ways can be seen.
const NEAR_ZOOM=14,comeCloser=()=>say`Tippe auf deine Gegend, um sie zu vergrößern.`,setStart=()=>say`Setze deinen Startpunkt auf der Karte.`;
// A hint leaves the map again once there was time to read it. The next one shows itself, also if it says the same.
// It stays while something is loading or cut, or a point waits for its new place: then it says what is going on.
let hintRest=6000,hintTimer=0,persistentHint='';
const reading=text=>hintRest*(1+text.length/75);
new MutationObserver(()=>{
  const hint=$('hint');
  if(hint.dataset.stay==='error'&&hint.textContent!==persistentHint){delete hint.dataset.stay;persistentHint=''}
  clearTimeout(hintTimer);
  hint.classList.remove('read');
  const leave=()=>{
    if(cutting||moving||waiting||hint.dataset.stay)hintTimer=setTimeout(leave,1000);
    else hint.classList.add('read');
  };
  if(hint.textContent)hintTimer=setTimeout(leave,reading(hint.textContent));
}).observe($('hint'),{childList:true,characterData:true,subtree:true});
const firstStep=()=>map.getZoom()<NEAR_ZOOM?comeCloser():setStart();
map.on('zoomend',()=>{if([comeCloser(),setStart()].includes($('hint').textContent))$('hint').textContent=firstStep()});
map.on('click',({latlng:p,originalEvent:e})=>{if(!(Math.abs(e?.timeStamp-letGo)<50))place([p.lat,p.lng])});
// The same as dragging, for everyone who cannot drag.
function place(point){
  if(cutting)return pickCut(point);
  if(viewing())return onlyView();
  if(!parts.length&&!waiting&&map.getZoom()<NEAR_ZOOM){
    starting=false;
    render();
    return map.setView(point,Math.min(map.getZoom()+3,16));
  }
  if(!moving&&!extending&&!inGap&&onRecording(point)){startRange();return pickCut(point)}
  return moving?moveAnchor(selected,point):add(point);
}
$('move').onclick=e=>{
  if(moving)return render(say`Punkt bleibt, wo er ist.`,selected);
  moving=true;
  $('move').ariaPressed='true';
  // A keyboard press has no click count. It sets points in the middle of the map, so the way starts there.
  if(!e.detail)map.panTo(parts[selected].line.at(-1),{animate:false});
  $('hint').textContent=e.detail?say`Tippe auf die neue Stelle.`:say`Karte mit den Pfeiltasten verschieben, mit Eingabe den Punkt setzen. Escape bricht ab.`;
  $('map').focus({preventScroll:true});
};
// A07: a recording that began too early or ran on too long is cut at its start or end.
// Only where something can go and something stays.
function cuttable(i){
  if(i===null||parts.length<2||i&&i!==parts.length-1||!measuredAt(i))return false;
  const ends=cutEnds(parts,!i);
  return ends.length>2&&trackLength(cutParts(parts,!i,ends.at(i?-2:1)))>=1;
}
const trackLength=list=>list.flatMap(p=>p.line.length<2?[]:strokes(p)).reduce((sum,s)=>s.kind==='gap'?sum:sum+lineLength(s.line),0);
function openCutPanel(name,done){
  selected=null;
  for(const id of ['unpick','join','move','cut','replace','lay','remove','tools'])$(id).hidden=true;
  $('cutPanel').hidden=false;
  $('cutPanel').ariaLabel=name;
  $('cutDone').textContent=done;
  $('cutTo').hidden=!cutting.range;
  $('cutAt').hidden=!!cutting.lay;
}
$('cut').onclick=()=>{
  const start=!selected,spots=cutEnds(parts,start),range=$('cutAt');
  cutting={start,spots};
  openCutPanel(say`Kürzen`,say`Abschneiden`);
  range.ariaLabel=start?say`Neuer Start`:say`Neues Ende`;
  range.min=start?0:1;
  range.max=spots.length-(start?2:1);
  range.value=start?0:spots.length-1;
  showCut();
  $('hint').textContent=start?say`Tippe auf den ersten richtigen Punkt oder schiebe den Regler.`:say`Tippe auf den letzten richtigen Punkt oder schiebe den Regler.`;
  range.focus({preventScroll:true});
};
// A07: a wrong piece in the middle is taken out between two recorded points. What is left is a gap, closed like any other.
const replaceable=()=>rangeSpots(parts).length>2;
// Close enough to a recorded line that the tap means the line.
function onRecording(point){
  if(!replaceable())return false;
  const target=map.latLngToContainerPoint(point);
  return parts.some(p=>p.source&&p.line.some((q,k)=>{
    const a=map.latLngToContainerPoint(p.line[Math.max(k-1,0)]),b=map.latLngToContainerPoint(q);
    return L.LineUtil.pointToSegmentDistance(target,a,b)<=14;
  }));
}
// set: how many of the two places are chosen. Only with both of them something can be taken out.
function startRange(){
  const spots=rangeSpots(parts),last=spots.length-1;
  cutting={range:true,spots,set:0,placing:true};
  openCutPanel(say`Stück ersetzen`,say`Herausnehmen`);
  $('cutAt').ariaLabel=say`Erste Trennstelle`;
  placeFirst(Math.floor(last/2));
  showCut();
}
// Both sliders begin at the break: the left one leads back to the start, the right one on to the finish. So neither can pass the other.
function setRange(a,b,left=Math.floor((a+b)/2),right=left+1){
  Object.assign($('cutAt'),{min:0,max:left,value:a});
  Object.assign($('cutTo'),{min:right,max:cutting.spots.length-1,value:b});
}
// Until something else is chosen the left slider looks for the first place along the whole track, and the right one begins there.
const placeFirst=a=>setRange(a,a+1,cutting.spots.length-2,a+1);
// The gap beside the chosen point. A single recorded point can be the start or finish and lie at a gap as well.
const joinable=()=>inGap?gapAt(inGap):selected===null?-1:[selected,selected+1].find(j=>parts[j]?.gap&&!parts[j].rest)??-1;
$('join').onclick=()=>{closeGap(joinable(),true);$('map').focus({preventScroll:true})};
$('replace').onclick=()=>{
  startRange();
  $('hint').textContent=say`Tippe auf den Anfang des falschen Stücks.`;
  $('cutAt').focus({preventScroll:true});
};
// The whole recording on the ways it was walked on, as far as there are any. Shown first, changed only when it is confirmed.
$('lay').onclick=()=>{
  const lines=parts.filter(p=>p.source&&p.line.length>1).map(p=>p.line),spots=[];
  for(const line of lines)for(const p of line)if(!spots.length||distance(spots.at(-1),p)>=150||p===line.at(-1))spots.push(p);
  if(new Set(groupsTiles(spots.map(p=>[p])).map(tileKey)).size>MAX_TILES_ROUTE)return render(say`Die Aufzeichnung ist zu lang, um sie auf Wege zu legen.`);
  return editWithWays(spots.map(p=>[p]),()=>{
    const places=new Map(),before=trackLength(parts);
    const next=parts.map((p,j)=>{
      if(!p.source||p.line.length<2)return {...p};
      const line=layLine(p.line,(point,old)=>{
        // Time and sensor values were measured there and go along.
        recorded.set(point,{...recorded.get(old),moved:true});
        places.set(old,point);
      },(point,a,b,share)=>recorded.set(point,between(recorded.get(a),recorded.get(b),share)),drawnBeside(parts,j,-1),drawnBeside(parts,j,1));
      return {...p,line,measured:line};
    });
    if(!places.size)return render(say`Neben der Aufzeichnung liegen keine passenden Wege. Sie bleibt, wie sie ist.`);
    // Whatever is attached to a moved point follows it.
    next.forEach((p,j)=>{
      const line=p.line.map((q,k)=>k&&k<p.line.length-1?q:places.get(q)||q);
      if(line[0]===p.line[0]&&line.at(-1)===p.line.at(-1))return;
      // A rest stays a rest and a gap a gap, how far the ends moved does not matter.
      if(p.gap)next[j]={...p,line};
      else next[j]={...p,line:routed(p)&&connect(line[0],line.at(-1))||line,...(p.source&&{measured:line})};
    });
    const measured=lines.flat(),share=Math.round(100*new Set(measured.filter(p=>places.has(p))).size/new Set(measured).size);
    cutting={lay:true,next};
    openCutPanel(say`Auf Wege legen`,say`Übernehmen`);
    $('cutDone').disabled=false;
    $('save').disabled=true;
    drawing.clearLayers();
    handles.clearLayers();
    // The old line lies below and shows where the two differ.
    for(const line of lines)drawGone(line);
    drawTrack(next);
    symbol(next[0].line[0],'start');
    symbol(next.at(-1).line.at(-1),'stop');
    $('km').textContent=km(trackLength(next));
    $('added').hidden=true;
    $('hint').textContent=say`${share} % auf Wegen, ${far(trackLength(next))} statt ${far(before)}. Türkis ist die alte Linie.`;
    $('cutDone').focus({preventScroll:true});
  });
};
// A bend of the way between two measured points gets the time and height in between, but no pulse.
function between(a,b,share){
  const mix=(x,y)=>x==null||y==null?null:x+(y-x)*share;
  return {time:mix(a?.time,b?.time),height:mix(heightOf(a),heightOf(b)),node:null,moved:true,bend:true};
}
const timeAt=point=>{const time=recorded.get(point)?.time;return time==null?'':clock(time)};
function showRange(){
  const {spots,set}=cutting,[a,b]=[spots[+$('cutAt').value],spots[+$('cutTo').value]];
  const [from,to]=[a,b].map(([j,k])=>parts[j].line[k]),next=takeOut(parts,a,b);
  const length=trackLength(next),less=trackLength(parts)-length;
  const isNew=p=>p.gap&&p.line[0]===from&&p.line[1]===to;
  Object.assign(cutting,{next,less,isNew});
  drawing.clearLayers();
  handles.clearLayers();
  const all=cutSpots(parts),index=([j,k])=>all.findIndex(s=>s[0]===j&&s[1]===k);
  if(set)drawGone(all.slice(index(a),index(b)+1).map(([j,k])=>parts[j].line[k]));
  drawTrack(set?next.filter(p=>!isNew(p)):parts);
  symbol(parts[0].line[0],'start');
  symbol(parts.at(-1).line.at(-1),'stop');
  if(set)symbol(from,'recorded last');
  if(set>1)symbol(to,'recorded last');
  $('km').textContent=km(set>1?length:trackLength(parts));
  $('added').hidden=true;
  $('cutAt').ariaValueText=timeAt(from)||say`Punkt ${+$('cutAt').value+1}`;
  $('cutTo').ariaValueText=timeAt(to)||say`Punkt ${+$('cutTo').value+1}`;
  const times=[from,to].map(timeAt);
  $('hint').textContent=set<2?(times[0]?say`Trennstelle gesetzt um ${times[0]}.`:say`Trennstelle gesetzt.`)+' '+say`Tippe jetzt auf das andere Ende.`:(times[0]&&times[1]?say`Von ${times[0]} bis ${times[1]}, ${far(less)}.`:far(less)+'.')+' '+say`Tippen oder Regler ändern die Auswahl.`;
  $('cutDone').disabled=set<2||less<=0||length<1;
  $('save').disabled=true;
}
// Like a highlighter: broad, see-through and without dashes. Thin or dashed it would look like a path of the map (A16).
function drawGone(line){
  L.polyline(line,{interactive:false,color:'#00c4b8',weight:9,opacity:.6,smoothFactor:1,kind:'cut'}).addTo(drawing);
}
const symbol=(at,name)=>L.marker(at,{interactive:false,keyboard:false,icon:L.divIcon({className:'anchor '+name,iconSize:[44,44]})}).addTo(drawing);
// The part to be removed turns turquoise. Nothing is changed yet.
function showCut(){
  if(cutting.range)return showRange();
  const {start,spots}=cutting,at=+$('cutAt').value,[j,k]=spots[at],point=parts[j].line[k];
  const next=cutParts(parts,start,spots[at]),length=trackLength(next),less=trackLength(parts)-length;
  Object.assign(cutting,{next,less});
  drawing.clearLayers();
  handles.clearLayers();
  const all=cutSpots(parts),here=all.findIndex(([a,b])=>a===j&&b===k);
  const gone=(start?all.slice(0,here+1):all.slice(here)).map(([j,k])=>parts[j].line[k]);
  drawGone(gone);
  drawTrack(next);
  symbol(start?parts.at(-1).line.at(-1):parts[0].line[0],start?'stop':'start');
  symbol(point,(start?'start':'stop')+' last');
  const when=timeAt(point),name=start?when?say`Neuer Start um ${when}`:say`Neuer Start`:when?say`Neues Ende um ${when}`:say`Neues Ende`;
  $('km').textContent=km(length);
  $('added').hidden=true;
  $('cutAt').ariaValueText=name;
  $('hint').textContent=name+'. '+say`${far(less)} fallen weg.`;
  // Something must go and something must stay.
  $('cutDone').disabled=gone.length<2||length<1;
  $('save').disabled=true;
  return point;
}
const cutPadding={paddingTopLeft:[60,100],paddingBottomRight:[80,190],animate:false};
$('cutAt').oninput=$('cutTo').oninput=e=>{
  if(!cutting.range)return map.panInside(showCut(),cutPadding);
  const now=+e.target.value;
  if(cutting.placing&&e.target===$('cutAt')){cutting.set=1;placeFirst(now)}
  else{
    if(cutting.placing)setRange(+$('cutAt').value,now,+$('cutAt').value);
    cutting.placing=false;cutting.set=2;
  }
  showCut();
  const [j,k]=cutting.spots[now];
  map.panInside(parts[j].line[k],{...cutPadding,paddingBottomRight:[80,240]});
};
// The nearest point of the track. Where it passes twice, the pass closer to the current choice.
function pickCut(point){
  if(cutting.lay)return;
  const {spots}=cutting,range=$('cutAt'),target=map.latLngToContainerPoint(point);
  const near=spots.map(([j,k],i)=>({i,d:map.latLngToContainerPoint(parts[j].line[k]).distanceTo(target)})).slice(+range.min,cutting.range?undefined:+range.max+1);
  const best=near.reduce((a,b)=>b.d<a.d?b:a);
  // In a coarse recording the points lie far apart. A tap on the line between them counts as well.
  if(best.d>40&&!(cutting.range&&onRecording(point))){$('hint').textContent=say`Tippe näher an die Strecke oder schiebe den Regler.`;return}
  // Points in a row that are about as close belong to one pass. In each pass the nearest one counts.
  const passes=[],now=cutting.set===0?0:+range.value;
  let last=-2;
  for(const n of near){
    if(n.d>best.d+8)continue;
    if(n.i>last+1)passes.push(n);
    else if(n.d<passes.at(-1).d)passes[passes.length-1]=n;
    last=n.i;
  }
  if(cutting.range)return pickRange(passes.map(p=>p.i));
  range.value=passes.reduce((a,b)=>Math.abs(b.i-now)<Math.abs(a.i-now)?b:a).i;
  showCut();
}
// First tap, second tap. Later ones move the place that is nearer along the track.
function pickRange(passes){
  const last=cutting.spots.length-1,ends=[+$('cutAt').value,+$('cutTo').value];
  if(!cutting.set){
    // The very last point can only be the second place, so the first tap there leaves room before it.
    ends[0]=Math.min(passes[0],last-1);ends[1]=ends[0]+1;
    cutting.set=1;
  }else{
    const from=cutting.set===1?[ends[0]]:ends;
    const {i,e}=passes.flatMap(i=>from.map((end,e)=>({i,e,d:Math.abs(i-end)}))).reduce((a,b)=>b.d<a.d?b:a);
    const kept=cutting.set===1?ends[0]:ends[1-e];
    if(i===kept){$('hint').textContent=say`Dort ist schon eine Trennstelle. Tippe jetzt auf das andere Ende.`;return}
    ends.splice(0,2,Math.min(i,kept),Math.max(i,kept));
    cutting.set=2;
  }
  cutting.placing=false;
  setRange(...ends);
  showCut();
}
const nothingCut=()=>cutting.range||cutting.lay?say`Nichts geändert.`:say`Nichts abgeschnitten.`;
function dropCut(){
  const message=nothingCut();
  if(cutting.lay)extending=atStart=false;
  render(message);
}
$('cutCancel').onclick=dropCut;
$('cutDone').onclick=()=>{
  if(cutting.lay)extending=atStart=false;
  if(cutting.lay)return commitParts(cutting.next,say`Auf Wege gelegt. Rückgängig holt die Aufzeichnung zurück.`);
  if(!cutting.range)return commitCut();
  const {next,less,isNew}=cutting,gap=next.find(isNew);
  // The next taps draw into the gap, from its beginning.
  inGap={other:gap.line[1],back:false};
  commitParts(next,say`${far(less)} herausgenommen. Tippe auf die Lücke oder setze Punkte.`);
};
const commitCut=()=>commitParts(cutting.next,say`${far(cutting.less)} abgeschnitten. Rückgängig holt sie zurück.`);
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||document.querySelector('dialog[open]'))return;
  if(selected===null&&!cutting)return goHome();
  if(cutting)dropCut();else unpick();
  $('map').focus({preventScroll:true});
});
// Delete removes the chosen point without asking, because undo has a key too. In a dialog or a field the keys keep their usual meaning.
document.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||document.querySelector('dialog[open]')||e.target.matches('input,select,textarea'))return;
  const key=e.key.toLowerCase(),command=e.ctrlKey||e.metaKey;
  if(!command&&(key==='delete'||key==='backspace')&&selected!==null){
    e.preventDefault();
    if(viewing())return onlyView();
    if(!removable(selected)){$('hint').textContent=say`Messpunkte der Aufzeichnung lassen sich nicht einzeln entfernen.`;return}
    removeAnchor(selected,true);
    $('map').focus({preventScroll:true});
  }else if(command&&!cutting&&(key==='z'||key==='y')){
    e.preventDefault();
    if(viewing())return onlyView();
    $(key==='y'||e.shiftKey?'redo':'undo').click();
  }
});
$('aerial').onclick=()=>{$('aerial').ariaPressed=String($('aerial').ariaPressed!=='true');showAerial()};
$('strength').oninput=showAerial;
$('fit').onclick=fit;
$('plus').onclick=()=>map.zoomIn();
$('minus').onclick=()=>map.zoomOut();
$('undo').onclick=()=>{if(past.length){cancelWaiting();dirty=true;future.push(parts);parts=past.pop();render()}};
$('redo').onclick=()=>{if(future.length){cancelWaiting();dirty=true;past.push(parts);parts=future.pop();render()}};
// The chosen end of a recording stays chosen, so that a tap on the start still closes the round.
const keptEnd=()=>ofRecording()&&selected===parts.length-1?selected:null;
$('magnet').onclick=()=>{magnetic=true;render(undefined,keptEnd())};
// Whoever changes to free drawing does not want to wait for ways. What still waits for them is dropped, and said so.
$('free').onclick=()=>{
  const dropped=waiting&&magnetic;
  if(dropped)cancelWaiting();
  magnetic=false;
  render(dropped?say`Letzter Schritt entfällt, die Wege fehlten noch. Du zeichnest jetzt frei.`:undefined,keptEnd());
};
$('newTrack').onclick=$('startNew').onclick=()=>reset([]);
// The second click of a double click on New is not meant for the button that has just taken its place.
$('home').onclick=e=>{if(e.detail<2)goHome()};
async function goHome(){
  // Undone steps can still be brought back, so an unsaved track is asked for here too.
  if(starting||parts.length||!await reset([]))return;
  starting=true;
  render();
  $('startNew').focus({preventScroll:true});
}
$('remove').onclick=()=>{removeAnchor(selected);$('map').focus({preventScroll:true})};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}});
$('openFile').onclick=$('startOpen').onclick=()=>$('file').click();
$('file').onchange=e=>{
  const file=e.target.files[0];
  e.target.value='';
  if(file)openTrack(file);
};
async function openTrack(file){
  try{
    if(file.size>MAX_BYTES)throw new FileProblem(say`Die Datei ist zu groß. Möglich sind höchstens 5 MB.`);
    await takeTrack(await readTrack(await file.arrayBuffer()),say`Datei geladen.`,false,file.name);
  }catch(e){render(e instanceof FileProblem?e.message:say`Die Datei lässt sich nicht öffnen. Möglich sind Dateien mit einem Track, 2 bis 20.000 Punkten und höchstens 5 MB.`,null,true)}
}
// Puts a track that was read in place of the current one, after a question if that is unsaved.
// known: every break between the segments is an open gap, however short.
async function takeTrack({root,segments},message,known=false,name=''){
  const lines=segments.map(segment=>Array.from(segment.querySelectorAll('trkpt'),p=>{
    const a=p.getAttribute('lat'),b=p.getAttribute('lon');
    if(!a?.trim()||!b?.trim()||!(Math.abs(+a)<=90&&Math.abs(+b)<=180))throw Error();
    const point=[+a,+b],time=[...p.children].find(c=>c.localName==='time');
    recorded.set(point,{time:parseTime(time?.textContent),node:p});
    return point;
  }));
  const count=lines.flat().length;
  if(count>MAX_POINTS)throw new FileProblem(say`Der Track hat ${count.toLocaleString(language)} Punkte. Möglich sind höchstens 20.000.`);
  if(count<2)throw Error();
  const next=buildParts(lines,p=>recorded.get(p).time,map.distance.bind(map));
  if(known)for(const p of next)if(p.gap)p.rest=false;
  const open=next.filter(p=>p.gap&&!p.rest).length;
  if(!await reset(next,[]))return;
  original=root;
  nameFile(name);
  render(message+' '+(open===1?say`Eine Lücke gefunden. Tippe darauf, um sie zu schließen.`:open?say`${open} Lücken gefunden. Tippe darauf, um sie zu schließen.`:say`Tippe auf die Strecke zum Ersetzen, auf ein Ende zum Verlängern.`));
}
// A file dropped anywhere on the page. Without this the browser would leave the app and show the file.
for(const type of ['dragenter','dragover','dragleave','drop'])window.addEventListener(type,e=>{
  if(!e.dataTransfer?.types.includes('Files'))return;
  e.preventDefault();
  const busy=!!document.querySelector('dialog[open]');
  if(type==='dragover')e.dataTransfer.dropEffect=busy?'none':'copy';
  document.body.classList.toggle('dropping',!busy&&(type==='dragenter'||type==='dragover'));
  if(type!=='drop'||busy)return;
  if(e.dataTransfer.files.length>1)return render(say`Bitte nur eine Datei auf einmal öffnen.`,null,true);
  if(e.dataTransfer.files[0])openTrack(e.dataTransfer.files[0]);
});
// Chosen in the credit line, which is written anew with every change.
credit.addEventListener('click',e=>{
  if(e.target.id==='fold'){e.stopPropagation();foldLine(false)}
  if(e.target.closest('#sources')){
    // The line is written anew below. Without its old place in the page the tap would count as one on the map.
    e.stopPropagation();
    allSources=!allSources;
    showAerialCredit();
    $('sources').focus();
  }
  const pressed=e.target.closest('.choice button');
  if(!pressed)return;
  e.stopPropagation();
  const [name,value]=Object.entries(pressed.dataset)[0];
  if(name==='language')language=value;else units=value;
  keepView({language,units});
  translatePage();
  showCredit();
  showAerialCredit();
  render(cutting?nothingCut():undefined);
  credit.querySelector('[data-'+name+'='+value+']').focus();
});
render();
startBackground();
