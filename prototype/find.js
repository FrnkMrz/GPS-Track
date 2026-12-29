// A18: to the own place or to a named one, as long as nothing is drawn. Both only move the map, after a tap on their button.
const PLACES='https://nominatim.openstreetmap.org/search';
let found=null,mark=null,locating=0,watch=null,searchEnd=0,lookups=0,running=null,ready=Promise.resolve();
const answers=new Map();
function showFind(){
  const free=!starting&&!parts.length;
  if(!free){
    found=null;stopLocating();
    if($('hint').dataset.stay!=='error')delete $('hint').dataset.stay;
    mark?.remove();
  }
  $('find').hidden=!free;
  // One of the two, so that the buttons fit in one row on every phone.
  $('here').hidden=!found;
  const left=document.activeElement===$('locate');
  $('locate').hidden=!free||!!found;
  // The button that had the focus is gone. What it led to takes over.
  if(left&&$('locate').hidden)$(found?'here':'map').focus({preventScroll:true});
}
document.addEventListener('trackchange',showFind);
function stopLocating(){
  locating++;
  clearTimeout(searchEnd);
  if(watch!==null)navigator.geolocation.clearWatch(watch);
  watch=null;
}
function goTo(point,zoom,message,start){
  map.setView(point,zoom,{animate:false});
  mark?.remove();
  mark=L.marker(point,{interactive:false,keyboard:false,icon:L.divIcon({className:'here-spot',iconSize:[24,24]})}).addTo(map);
  found=start?point:null;
  render(message);
}
// The first answer right after the permission is often rough or missing, above all on a computer without GPS.
// So the search goes on for a moment instead of asking for a second tap.
const SEARCH_ON=10000;
$('locate').onclick=()=>{
  stopLocating();
  const run=locating;
  let best=Infinity,shown=null,trouble=null;
  $('hint').dataset.stay='1';
  $('hint').textContent=say`Dein Standort wird gesucht …`;
  const failed=error=>{
    stopLocating();
    delete $('hint').dataset.stay;
    if(!waiting)render(error?.code===1?say`Dein Standort ist für diese Seite nicht erlaubt. Gib ihn im Browser frei oder wähle „Ort suchen“.`:say`Dein Standort ließ sich nicht bestimmen. Wähle „Ort suchen“ oder verschiebe die Karte.`);
  };
  if(!navigator.geolocation)return failed();
  const goOn=()=>{searchEnd||=setTimeout(()=>shown?stopLocating():failed(trouble),SEARCH_ON)};
  searchEnd=0;
  const id=navigator.geolocation.watchPosition(({coords})=>{
    // Whoever has set a point or looked for a place in the meantime stays there.
    if(run!==locating||waiting)return;
    // The same for a map moved by hand since the first, rough answer.
    if(shown&&(map.getZoom()!==shown.zoom||map.distance(map.getCenter(),shown.point)>50))return stopLocating();
    const point=[coords.latitude,coords.longitude],exact=coords.accuracy<=100;
    if(!exact){
      goOn();
      if(coords.accuracy>best/2)return;
    }
    best=coords.accuracy;
    delete $('hint').dataset.stay;
    if(exact)stopLocating();
    goTo(point,exact?16:14,exact?say`Dein Standort, auf etwa ${near(coords.accuracy)} genau. Tippe auf deinen Start.`:say`Dein Standort ist nur auf etwa ${far(coords.accuracy)} genau. Tippe auf deinen Start.`,exact);
    shown={point:map.getCenter(),zoom:map.getZoom()};
  },error=>{
    if(run!==locating)return;
    if(error.code===1)return failed(error);
    trouble=error;
    goOn();
  },{enableHighAccuracy:true,timeout:15000,maximumAge:60000});
  if(run===locating)watch=id;else navigator.geolocation.clearWatch(id);
};
$('here').onclick=()=>{
  const point=found;
  $('map').focus({preventScroll:true});
  place(point);
};
$('find').onclick=()=>{
  stopLocating();
  delete $('hint').dataset.stay;
  render();
  $('findText').setAttribute('aria-invalid','false');
  $('findNote').className='';
  $('findNote').textContent='';
  $('hits').replaceChildren();
  $('findDialog').returnValue='';
  $('findDialog').showModal();
  $('findText').select();
};
$('findCancel').onclick=()=>$('findDialog').close();
$('findDialog').addEventListener('close',()=>{lookups++;running?.abort();$($('findDialog').returnValue==='hit'?'map':'find').focus({preventScroll:true})});
$('findText').addEventListener('input',()=>{
  $('findText').setAttribute('aria-invalid','false');
  if($('findNote').classList.contains('error')){$('findNote').className='';$('findNote').textContent=''}
});
// Asked once per tap, never while typing, and nothing twice. The service allows one request a second for the whole website.
async function lookUp(text,signal){
  const url=new URL(PLACES),key=language+' '+text.toLowerCase();
  if(answers.has(key))return answers.get(key);
  for(const [name,value] of Object.entries({format:'jsonv2',limit:5,'accept-language':language,q:text}))url.searchParams.set(name,value);
  const response=await fetch(url,{credentials:'omit',signal});
  if(!response.ok)throw Error();
  const hits=(await response.json()).map(hit=>{
    const point=[+hit.lat,+hit.lon],[south,north,west,east]=(hit.boundingbox||[]).map(Number);
    const whole=String(hit.display_name||''),name=String(hit.name||whole.split(',')[0]);
    return {point,name,rest:whole.startsWith(name+', ')?whole.slice(name.length+2):whole,box:[south,north,west,east].every(Number.isFinite)?[[south,west],[north,east]]:null};
  }).filter(hit=>Math.abs(hit.point[0])<=90&&Math.abs(hit.point[1])<=180&&hit.name);
  answers.set(key,hits);
  return hits;
}
$('findForm').onsubmit=async e=>{
  e.preventDefault();
  const text=$('findText').value.trim(),note=$('findNote');
  $('hits').replaceChildren();
  // Only the last thing sent may show results, also if it is too short to be looked up.
  const run=++lookups;
  running?.abort();
  if(text.length<3){$('findText').setAttribute('aria-invalid','true');note.className='error';note.textContent=say`Gib mindestens drei Zeichen ein.`;$('findText').focus();return}
  $('findText').setAttribute('aria-invalid','false');note.className='';
  note.textContent=say`Suche läuft …`;
  await ready;
  if(run!==lookups)return;
  ready=new Promise(done=>setTimeout(done,1000));
  const stop=running=new AbortController(),timer=setTimeout(()=>stop.abort(),10000);
  let hits=null;
  try{hits=await lookUp(text,stop.signal)}catch{}
  clearTimeout(timer);
  if(run===lookups){
    note.className=hits?'':'error';
    note.textContent=!hits?say`Die Suche antwortet nicht. Versuche es später noch einmal oder verschiebe die Karte.`:!hits.length?say`Nichts gefunden. Prüfe die Schreibweise oder nimm den Ort dazu.`:hits.length===1?say`1 Treffer`:say`${hits.length} Treffer`;
    for(const hit of hits||[]){
      const button=document.createElement('button'),name=document.createElement('b'),rest=document.createElement('span');
      button.type='button';
      name.textContent=hit.name;
      rest.textContent=hit.rest;
      button.append(name,' ',rest);
      button.onclick=()=>choose(hit);
      const item=document.createElement('li');
      item.append(button);
      $('hits').append(item);
    }
  }
};
function choose(hit){
  const zoom=hit.box?map.getBoundsZoom(hit.box):16;
  $('findDialog').close('hit');
  // A whole country stays in view as one, a town comes close enough for its ways.
  goTo(hit.point,zoom<10?zoom:Math.min(16,Math.max(NEAR_ZOOM,zoom)),zoom<10?say`${hit.name} gefunden. Tippe auf deine Gegend, um sie zu vergrößern.`:say`${hit.name} gefunden. Tippe auf deinen Start.`,false);
}
showFind();
