const $=id=>document.getElementById(id);
const icons={
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  open:'M2 19V5h7l3 3h8v3M2 19l3-8h17l-3 8Z',save:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2ZM9 3v15m6-12v15',
  pen:'M3 21l5-1L21 7l-4-4L4 16ZM14 6l4 4',route:'M5 8a3 3 0 1 0 0-6 3 3 0 1 0 0 6ZM5 8v1a3 3 0 0 0 3 3h8a3 3 0 0 1 3 3v1m0 0a3 3 0 1 0 0 6 3 3 0 1 0 0-6',
  undo:'M9 5l-6 6 6 6M3 11h11q7 0 7 8',redo:'M15 5l6 6-6 6m6-6H10q-7 0-7 8'
};
for(const b of document.querySelectorAll('[data-icon]')){
  b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[b.dataset.icon]+'"/></svg>');
  b.title=b.ariaLabel||b.textContent;
}

const map=L.map('map',{zoomControl:false,preferCanvas:true,doubleClickZoom:false,minZoom:5,maxZoom:18}).setView([49.549,11.32],16);
map.attributionControl.setPrefix(false).addAttribution('<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap-Mitwirkende</a>');
// Hidden until the terms of use are settled (decision of 26 December 2026). Tests may switch it on.
const showBavarianMaps=window.showBavarianMaps===true;
const bavaria={maxNativeZoom:18,attribution:'<a href="https://geodaten.bayern.de/opengeodata/">© Bayerische Vermessungsverwaltung</a>'};
// One hue, three sizes: path, side street, main road. Bigger roads are wider and darker.
const waySizes=[
  {width:0,map:'#747e8e',aerial:'#ffffff'},
  {width:1,map:'#636e80',aerial:'#d3d9e3'},
  {width:2.5,map:'#4a5568',aerial:'#a3aec0'}
].map((size,kind)=>{
  const lines=ways.filter((_,i)=>kinds[i]===kind).map(w=>w.map(([,lat,lon])=>[lat,lon]));
  return {...size,edge:L.polyline(lines,{interactive:false}),line:L.polyline(lines,{interactive:false})};
});
// Bottom to top: all edges, then paths, side streets and main roads.
const wayLayers=[...waySizes.map(s=>s.edge),...waySizes.map(s=>s.line)];
let aerialView=false;
// The demo only knows the ways inside this area. The dashed line shows where they end.
const area=L.latLngBounds([[49.54,11.30],[49.57,11.38]]);
L.rectangle(area,{interactive:false,fill:false,color:'#5a6170',weight:1.5,opacity:.7,dashArray:'3 7'}).addTo(map);
function showWays(){
  if(!$('overlay').checked){wayLayers.forEach(l=>l.remove());return}
  const zoom=map.getZoom(),scale=zoom<15?.6:zoom<16?.8:1;
  for(const s of waySizes){
    const weight=Math.max(2,Math.min(5,zoom-12))+s.width*scale;
    s.line.setStyle({color:aerialView?s.aerial:s.map,opacity:1,weight});
    s.edge.setStyle({color:aerialView?'#20242f':'#ffffff',opacity:aerialView?.75:.9,weight:weight+2.5});
  }
  wayLayers.slice().reverse().forEach(l=>l.addTo(map).bringToBack());
}
map.on('zoomend',showWays);
const drawing=L.layerGroup().addTo(map);
let base,parts=[],past=[],future=[],magnetic=true;
// The background is OpenFireMap. OSM tiles step in outside its area or if it cannot be loaded.
let openFireMap=null;
function show(next){
  if(base)base.remove();
  base=next.addTo(map);
}
function tiles(url,options){
  return L.tileLayer(url,options).on('tileerror',()=>{$('hint').textContent='Hintergrundkarte nicht verfügbar. Das lokale Wegenetz bleibt nutzbar.'});
}
function chooseBackground(){
  // OpenFireMap is transparent outside its area, so it has to cover the whole view.
  const own=!!openFireMap&&L.latLngBounds(openFireMap.bounds).contains(map.getBounds());
  if(base&&own===!(base instanceof L.TileLayer))return;
  // The tile policy requires a referrer.
  show(own?openFireMap.layer:tiles('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,className:'standard',referrerPolicy:'strict-origin-when-cross-origin'}));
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
function layer(aerial){
  show(tiles('https://wmtsod1.bayernwolke.de/wmts/'+(aerial?'by_dop':'by_webkarte')+'/smerc/{z}/{x}/{y}',{...bavaria,className:aerial?'aerial':''}));
  aerialView=aerial;showWays();
  $('run').ariaPressed=String(!aerial);
  $('sat').ariaPressed=String(aerial);
}
function fit(){
  const data=parts.flatMap(p=>p.line);
  if(data.length) map.fitBounds(data,{paddingTopLeft:[55,125],paddingBottomRight:[75,155],maxZoom:17,animate:false});
  else map.setView([49.549,11.32],16,{animate:false});
}
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
// The parts of a line as drawn: recorded, added along ways, or added freely.
function strokes(p){
  if(!p.source)return [{line:p.line,kind:p.free?'free':'added'}];
  // A moved end is no longer recorded, nor is the straight line leading to it.
  const last=p.line.length-1,from=same(p.line[0],p.measured[0])?0:1,to=same(p.line[last],p.measured[last])?last:last-1;
  return [
    from>0&&{line:p.line.slice(0,2),kind:'free'},
    to>from&&{line:p.line.slice(from,to+1),kind:'recorded'},
    to<last&&last>from&&{line:p.line.slice(-2),kind:'free'}
  ].filter(Boolean);
}
// Shape as well as colour: recorded is solid, added has a light core, free is dashed.
const colors={recorded:'#3a45d6',added:'#d6006e',free:'#d6006e'};
function draw({line,kind}){
  const stroke=(color,weight,dashArray=null)=>L.polyline(line,{interactive:false,color,weight,smoothFactor:0,dashArray,kind}).addTo(drawing);
  stroke('white',11);
  stroke(colors[kind],7,kind==='free'?'10 8':null);
  if(kind==='added')stroke('white',1.5);
}
const km=meters=>(meters/1000).toFixed(2).replace('.',',');
// Point halfway along a line, and the index of the node before it.
function middle(line){
  const steps=line.slice(1).map((p,i)=>distance(line[i],p));
  let rest=steps.reduce((a,b)=>a+b,0)/2,i=0;
  while(i<steps.length-1&&rest>steps[i])rest-=steps[i++];
  const f=steps[i]?rest/steps[i]:0,[a,b]=[line[i],line[i+1]];
  return {i,point:[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]};
}
// A handle in the middle of every added part inserts a point there. Recorded parts have none.
const handles=L.layerGroup().addTo(map);
function showHandles(){
  handles.clearLayers();
  parts.forEach((p,j)=>{
    if(!j||p.source)return;
    const box=L.latLngBounds(p.line.map(q=>map.latLngToContainerPoint(q)).map(q=>[q.y,q.x]));
    if(Math.hypot(box.getNorth()-box.getSouth(),box.getEast()-box.getWest())<110)return;
    const marker=L.marker(middle(p.line).point,{
      draggable:true, bubblingMouseEvents:false, autoPanOnFocus:false,
      title:'Punkt zwischen '+j+' und '+(j+1)+' einfügen',
      icon:L.divIcon({className:'handle',iconSize:[40,40]})
    }).addTo(handles);
    marker.on('click',e=>{L.DomEvent.stopPropagation(e.originalEvent);insertAnchor(j)});
    marker.on('dragend',()=>{
      const {lat,lng}=marker.getLatLng();
      insertAnchor(j,[lat,lng]);
    });
  });
}
map.on('zoomend',showHandles);
// Without a new position the line stays exactly as it is.
function insertAnchor(j,point){
  const part=parts[j],start=part.line[0],end=part.line.at(-1);
  let first,second;
  if(!point){
    const m=middle(part.line);
    first=[...part.line.slice(0,m.i+1),m.point];
    second=[m.point,...part.line.slice(m.i+1)];
  }else if(part.free){
    first=[start,point];second=[point,end];
  }else{
    const target=snap(point);
    if(target.offset>30)return render('Kein Weg in der Nähe. Strecke bleibt unverändert.');
    first=connect(start,target.point);second=connect(target.point,end);
    if(!first||!second)return render('Keine Verbindung. Strecke bleibt unverändert.');
  }
  if(distance(start,first.at(-1))<.5||distance(second[0],end)<.5)return render('Punkte liegen zu nah zusammen.');
  commitParts([...parts.slice(0,j),{...part,line:first},{...part,line:second},...parts.slice(j+1)],'Punkt eingefügt. Zum Ändern verschieben.');
}
// The recording itself cannot be removed point by point.
const removable=i=>!parts[i].source&&!parts[i+1]?.source;
function removeAnchor(i){
  const before=parts[i],after=parts[i+1];
  if(!after)return commitParts(parts.slice(0,-1),'Punkt entfernt.');
  if(!i)return commitParts([{line:[after.line.at(-1)],free:!!after.free},...parts.slice(2)],'Punkt entfernt.');
  const start=before.line[0],end=after.line.at(-1),free=!!(before.free||after.free);
  if(distance(start,end)<.5)return render('Dieser Punkt hält die Runde offen. Entferne zuerst das Ende.');
  const line=free?[start,end]:connect(start,end);
  if(!line)return render('Ohne diesen Punkt gibt es keine Verbindung.');
  commitParts([...parts.slice(0,i),{line,free},...parts.slice(i+2)],'Punkt entfernt.');
}
let selected=null;
// The end that the next point extends. Tapping the first or last point switches it.
let atStart=false;
const activeEnd=()=>atStart?{point:parts[0].line[0],part:parts[1]}:{point:parts.at(-1)?.line.at(-1),part:parts.at(-1)};
function render(message,pick=null){
  if(parts.length<2)atStart=false;
  selected=pick;
  drawing.clearLayers();
  let length=0,added=0;
  for(const p of parts){
    if(p.line.length<2)continue;
    for(const s of strokes(p)){
      let part=0;
      for(let i=1;i<s.line.length;i++) part+=map.distance(s.line[i-1],s.line[i]);
      length+=part;
      if(s.kind!=='recorded')added+=part;
      draw(s);
    }
  }
  parts.forEach((p,i)=>{
    const start=!i&&parts.length>1,end=i===parts.length-1,active=atStart?start:end;
    const measured=p.source||parts[i+1]?.source;
    const marker=L.marker(p.line.at(-1),{
      draggable:true, bubblingMouseEvents:false, autoPanOnFocus:false,
      title:(measured?'Messpunkt ':'Punkt ')+(i+1)+(start?' (Start) auswählen oder':end&&i?' (Ende) auswählen oder':'')+' verschieben',
      icon:L.divIcon({className:'anchor'+(p.source&&same(p.line.at(-1),p.measured.at(-1))||parts[i+1]?.source&&same(p.line.at(-1),parts[i+1].measured[0])?' recorded':'')+(active?' last':'')+(i===selected?' selected':''),iconSize:[40,40]})
    }).addTo(drawing);
    marker.on('click',e=>{
      L.DomEvent.stopPropagation(e.originalEvent);
      if(start||end&&i)atStart=start;
      render(start||end&&i?(start?'Start':'Ende')+' ausgewählt. Der nächste Punkt verlängert hier.':removable(i)?'Punkt '+(i+1)+' ausgewählt. Verschieben oder entfernen.':'Messpunkt der Aufzeichnung. Nur verschieben ist möglich.',i);
      if(removable(i))$('remove').focus({preventScroll:true});
    });
    marker.on('dragend',()=>{
      const {lat,lng}=marker.getLatLng();
      moveAnchor(i,[lat,lng]);
    });
  });
  showHandles();
  $('remove').hidden=selected===null||!removable(selected);
  $('km').textContent=km(length);
  $('added').hidden=!added||!parts.some(p=>p.source);
  $('added').textContent='davon ergänzt '+km(added)+' km';
  $('points').textContent=parts.length+(parts.length===1?' Punkt':' Punkte');
  $('undo').disabled=!past.length;
  $('loop').hidden=!canClose();
  $('redo').disabled=!future.length;
  $('save').disabled=!length;
  $('magnet').ariaPressed=String(magnetic);
  $('free').ariaPressed=String(!magnetic);
  $('hint').textContent=message||(!parts.length?'Setze deinen Startpunkt auf der Karte.':magnetic?(activeEnd().part.free&&snap(activeEnd().point).offset>0.01?'Tippe auf den Weg, an dem dein freier Abschnitt endet.':atStart?'Tippe auf einen Weg, um am Start zu verlängern.':canClose()?'Tippe auf einen Weg zum Verlängern oder zuerst auf das andere Ende.':'Tippe auf einen Weg, um die Strecke zu verlängern.'):'Frei zeichnen · Setze Punkte quer über die Wiese.');
}
// Keep old geometries by reference. Never mutate a saved part.
function commitParts(next,message){
  past.push(parts);
  future=[];
  parts=next;
  dirty=true;
  render(message);
}
// Route between two points and keep both exactly, even if they lie beside the path.
function connect(from,to){
  const a=snap(from),b=snap(to),line=route(a,b);
  if(!line)return null;
  if(a.offset>0.01)line.unshift(from);else line[0]=from;
  if(b.offset>0.01)line.push(to);else line[line.length-1]=to;
  return line;
}
function canClose(){
  return parts.length>1&&distance(parts[0].line[0],parts.at(-1).line.at(-1))>=0.5;
}
function closeLoop(){
  if(!canClose())return;
  const from=parts.at(-1).line.at(-1),to=parts[0].line[0];
  let line=[from,to];
  if(magnetic){
    if(snap(from).offset>30||snap(to).offset>30)return render('Start oder Ende liegt über 30 m neben dem Wegenetz. Wähle „Frei“, um direkt zu schließen.');
    line=connect(from,to);
    if(!line)return render('Keine Verbindung zum Start. Wähle „Frei“, um direkt zu schließen.');
  }
  atStart=false;
  commitParts([...parts,{line,free:!magnetic}],'Runde geschlossen.');
}
function moveAnchor(i,point){
  const next=parts.slice();
  const incoming=parts[i], outgoing=parts[i+1];
  const routed=p=>p&&!p.free&&!p.source;
  if((i>0&&routed(incoming))||routed(outgoing)||(parts.length===1&&!incoming.free)){
    const target=snap(point);
    if(target.offset>30)return render('Kein Weg in der Nähe. Punkt bleibt unverändert.');
    point=target.point;
  }
  if(distance(point,incoming.line.at(-1))<0.5)return render();
  if((incoming.source||outgoing?.source)&&!confirm('Gemessenen Punkt verschieben? Die Aufzeichnung wird an dieser Stelle verändert. Das Original bleibt erhalten.'))return render('Messpunkt bleibt unverändert.');
  if(i===0)next[0]={...incoming,line:[point]};
  for(const j of [i,i+1]){
    if(!j||!parts[j])continue;
    const part=parts[j];
    const start=j===i?part.line[0]:point;
    const end=j===i?point:part.line.at(-1);
    if(distance(start,end)<0.5&&!part.source)return render('Punkte liegen zu nah zusammen.');
    // Imported geometry keeps every interior measurement.
    const line=routed(part)?connect(start,end):[start,...part.line.slice(1,-1),end];
    if(!line)return render('Keine Verbindung. Punkt bleibt unverändert.');
    line[0]=start;
    line[line.length-1]=end;
    next[j]={...part,line};
  }
  commitParts(next);
}
// Adds a part running from the active end outwards. At the start it is stored in walking direction.
function extend(line,free,message){
  if(!atStart)return commitParts([...parts,{line,free}],message);
  const part={line:line.slice().reverse(),free};
  commitParts([{line:[part.line[0]],free},part,...parts.slice(1)],message);
}
function add(point){
  const {point:prev,part:edge}=activeEnd();
  let line=prev?[prev,point]:[point];
  if(magnetic){
    const target=snap(point);
    if(target.offset>30)return render(area.contains(point)?'Kein Weg in 30 m. Tippe näher am Weg oder wähle „Frei“.':'Hier endet das Wegenetz der Demo. „Frei“ funktioniert überall.');
    if(prev){
      const start=snap(prev);
      if(edge.free&&start.offset>0.01){
        return extend([prev,target.point],true,'Weg erreicht. Der nächste Abschnitt folgt wieder dem Wegenetz.');
      }
      if(start.offset>30)return render('Das Trackende liegt über 30 m neben dem Wegenetz. Wähle „Frei“, um direkt zu verbinden.');
      if(distance(prev,target.point)<.5)return;
      line=connect(prev,target.point);
      if(!line)return render('Keine Verbindung. Wähle einen anderen Weg oder „Frei“.');
      return extend(line,false,start.offset<1?undefined:'Track angeschlossen. '+(atStart?'Der Start':'Das Ende')+' lag '+Math.round(start.offset)+' m neben dem Weg.');
    }else line=[target.point];
  }
  if(prev&&distance(prev,line.at(-1))<.5)return;
  extend(line,!magnetic);
}
let dirty=false, imported=false;
function reset(next,steps=next.map((_,i)=>next.slice(0,i))){
  if(dirty&&!confirm('Ungespeicherte Strecke verwerfen?'))return false;
  dirty=false;imported=false;atStart=false;
  parts=next;past=steps;future=[];magnetic=true;render();fit();return true;
}
function example(){
  // Field tracks along the A 9 west of Schnaittach.
  const a=snap([49.542,11.318]),b=snap([49.5555,11.3224]);
  reset([{line:[a.point]},{line:route(a,b)}]);
}
$('map').setAttribute('aria-label','Karte von Schnaittach. Pfeiltasten verschieben die Karte, Eingabe setzt einen Punkt in der Mitte.');
$('map').addEventListener('keydown',e=>{
  if(e.target!==$('map')||e.repeat)return;
  if(e.key==='Enter'){
    e.preventDefault();
    const center=map.getCenter();
    add([center.lat,center.lng]);
  }else if(e.key.startsWith('Arrow')){
    $('hint').textContent='Mit Eingabe einen Punkt in der Kartenmitte setzen.';
  }
});
map.on('click',({latlng:p})=>add([p.lat,p.lng]));
$('overlay').onchange=showWays;
$('run').onclick=()=>layer(false);
$('sat').onclick=()=>layer(true);
$('fit').onclick=fit;
$('plus').onclick=()=>map.zoomIn();
$('minus').onclick=()=>map.zoomOut();
$('undo').onclick=()=>{if(past.length){dirty=true;future.push(parts);parts=past.pop();render()}};
$('redo').onclick=()=>{if(future.length){dirty=true;past.push(parts);parts=future.pop();render()}};
$('magnet').onclick=()=>{magnetic=true;render()};
$('free').onclick=()=>{magnetic=false;render()};
$('newTrack').onclick=()=>reset([]);
$('example').onclick=example;
$('loop').onclick=closeLoop;
$('remove').onclick=()=>{removeAnchor(selected);$('map').focus({preventScroll:true})};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}});
$('openFile').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const file=e.target.files[0];
  e.target.value='';
  if(!file)return;
  try{
    if(file.size>5000000)throw Error();
    const xml=await file.text();
    if(/<!DOCTYPE/i.test(xml))throw Error();
    const doc=new DOMParser().parseFromString(xml,'application/xml');
    if(doc.querySelector('parsererror')||doc.querySelectorAll('trkseg').length!==1)throw Error();
    const line=Array.from(doc.querySelectorAll('trkseg > trkpt'),p=>{
      const a=p.getAttribute('lat'),b=p.getAttribute('lon');
      if(!a?.trim()||!b?.trim()||!(Math.abs(+a)<=90&&Math.abs(+b)<=180))throw Error();
      return [+a,+b];
    });
    if(line.length<2||line.length>20000)throw Error();
    if(!reset([{line:[line[0]],source:true,measured:[line[0]]},{line,source:true,measured:line}],[]))return;
    imported=true;
    render('Nur Verlauf geladen. Das Wegenetz ist auf Schnaittach begrenzt.');
  }catch{render('Demo benötigt GPX mit einem Segment, 2–20.000 Punkten und höchstens 5 MB.')}
};
$('save').onclick=()=>{
  if(imported&&!confirm('Nur die Strecke speichern? Zeiten, Höhen und Sensorwerte werden weggelassen. Das Original bleibt erhalten.'))return;
  const points=parts.flatMap((p,i)=>i?p.line.slice(1):p.line).filter((p,i,a)=>!i||distance(p,a[i-1])>0);
  const xml='<gpx version="1.1" creator="MissingMile" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>MissingMile</name><trkseg>'+points.map(([lat,lon])=>'<trkpt lat="'+lat+'" lon="'+lon+'"/>').join('')+'</trkseg></trk></gpx>';
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([xml],{type:'application/gpx+xml'}));
  a.download='strecke.gpx';a.click();dirty=false;
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
$('maps').hidden=!showBavarianMaps;
if(showBavarianMaps)layer(true);
else{showWays();startBackground()}
example();
