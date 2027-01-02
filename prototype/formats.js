// Opens FIT, TCX, KML, KMZ, GeoJSON and ZIP archives. All of them become GPX first, so the rest of the app knows only one format.
// What was changed into GPX when it was opened, and what it had besides.
const converted=new WeakMap();
// Kinds of sport as Garmin writes them into GPX, with the two numbers FIT has for them: sport and, more exactly, sub sport.
const SPORTS={running:[1,0],trail_running:[1,3],street_running:[1,2],track_running:[1,4],treadmill_running:[1,1],walking:[11,0],hiking:[17,0],mountaineering:[16,0],
  cycling:[2,0],road_biking:[2,7],mountain_biking:[2,8],gravel_cycling:[2,46],cyclocross:[2,11],e_bike_fitness:[2,28],e_bike_mountain:[2,47],e_biking:[21,0],
  cross_country_skiing:[12,0],skate_skiing:[12,42],alpine_skiing:[13,0],backcountry_skiing:[13,37],snowboarding:[14,0],snowshoeing:[35,0],ice_skating:[33,0],inline_skating:[30,0],
  swimming:[5,0],open_water_swimming:[5,18],rowing:[15,0],paddling:[19,0],kayaking:[41,0],stand_up_paddleboarding:[37,0],sailing:[32,0],horseback_riding:[27,0]};
const SAME_SPORT={run:'running',trail_run:'trail_running',walk:'walking',hike:'hiking',ride:'cycling',biking:'cycling',bike:'cycling',road_cycling:'road_biking',mountain_bike_ride:'mountain_biking',gravel_biking:'gravel_cycling',gravel_ride:'gravel_cycling'};
// One way of writing for the same sport. What is not known here stays as it is.
function sportKey(text){
  const key=text.trim().toLowerCase().replace(/[\s-]+/g,'_'),known=Object.hasOwn(SAME_SPORT,key)?SAME_SPORT[key]:key;
  return Object.hasOwn(SPORTS,known)?known:text.trim();
}
// An unknown kind of running is still running.
function fitSport(text){
  const key=sportKey(text),word=key.toLowerCase();
  return Object.hasOwn(SPORTS,key)?SPORTS[key]:/running|_run\b/.test(word)?[1,0]:/biking|cycling/.test(word)?[2,0]:/walking/.test(word)?[11,0]:/hiking/.test(word)?[17,0]:null;
}
// Back from the numbers. An unknown sub sport leaves the sport itself.
const sportOf=(sport,sub)=>[sub,0].map(n=>Object.keys(SPORTS).find(k=>SPORTS[k][0]===sport&&SPORTS[k][1]===n)).find(Boolean)||'';
const isNumber=v=>typeof v==='number'&&Number.isFinite(v);
// lines: the parts of one track, each a list of points {lat, lon, time, height, temperature, pulse, steps, power}.
function toGpx({name='',sport,lines,lost}){
  const count=lines.reduce((n,line)=>n+line.length,0);
  if(count>MAX_POINTS)throw new FileProblem(say`Der Track hat ${count.toLocaleString(language)} Punkte. Möglich sind höchstens 20.000.`);
  lines=lines.filter(l=>l.length);
  if(lines.flat().length<2)throw new FileProblem(say`Diese Datei enthält keine Strecke.`);
  const POINT='http://www.garmin.com/xmlschemas/TrackPointExtension/v1',POWER='http://www.garmin.com/xmlschemas/PowerExtension/v1';
  const doc=document.implementation.createDocument(GPX,'gpx'),root=doc.documentElement;
  const add=(parent,tag,text,ns=GPX)=>{const e=parent.appendChild(doc.createElementNS(ns,tag));if(text!==undefined)e.textContent=text;return e};
  root.setAttributeNS('http://www.w3.org/2000/xmlns/','xmlns:gpxtpx',POINT);
  const trk=add(root,'trk');
  if(name)add(trk,'name',name);
  if(sport)add(trk,'type',sport);
  const segments=lines.map(line=>{
    const segment=add(trk,'trkseg');
    for(const p of line){
      const point=add(segment,'trkpt');
      // An invalid place stays invalid here and is refused when the points are read.
      for(const k of ['lat','lon'])point.setAttribute(k,isNumber(p[k])?p[k].toFixed(7):'');
      if(isNumber(p.height))add(point,'ele',+p.height.toFixed(2));
      if(isNumber(p.time))add(point,'time',new Date(p.time).toISOString().replace('.000Z','Z'));
      const values=[['atemp',p.temperature],['hr',p.pulse],['cad',p.steps]].filter(([,v])=>isNumber(v));
      if(!values.length&&!isNumber(p.power))continue;
      const extensions=add(point,'extensions');
      if(values.length){
        const e=add(extensions,'gpxtpx:TrackPointExtension',undefined,POINT);
        for(const [tag,v] of values)add(e,'gpxtpx:'+tag,v,POINT);
      }
      if(isNumber(p.power))add(extensions,'pwr:PowerInWatts',p.power,POWER);
    }
    return segment;
  });
  if(lost)converted.set(root,lost);
  return {root,segments};
}
// Carried on somewhere else after a stop: a missing way. Every short rest would only cut the file into pieces.
const elsewhere=(a,b)=>map.distance([a.lat,a.lon],[b.lat,b.lon])>=REST;
const several=()=>new FileProblem(say`Diese Datei enthält mehrere Strecken. Öffnen lassen sich Dateien mit genau einer.`);
function openFit(buffer){
  let fit;
  try{fit=readFit(new Uint8Array(buffer))}
  catch(e){if(e instanceof FitPointLimitError)throw new FileProblem(say`Der Track hat ${e.count.toLocaleString(language)} Punkte. Möglich sind höchstens 20.000.`);throw new FileProblem(say`Die FIT-Datei ist beschädigt oder unvollständig. Deine Strecke bleibt unverändert.`)}
  // Joined files are separate tracks. A line from one to the next was never recorded.
  if(fit.tracks>1)throw several();
  const lines=[];
  fit.points.forEach((p,i)=>{
    if(!i||p.resumed&&elsewhere(fit.points[i-1],p))lines.push([]);
    // The times of a planned course are only a suggestion of the program that made it.
    lines.at(-1).push(fit.course?{lat:p.lat,lon:p.lon,height:p.height}:p);
  });
  return toGpx({...fit,sport:sportOf(fit.sport,fit.sub),lines,lost:fit.course?null:()=>say`Aus der FIT-Datei kommen Weg, Zeiten, Höhen, Puls, Schrittfrequenz, Temperatur und Leistung mit. Runden und weitere Werte fallen weg.`});
}
const all=(node,tag)=>[...node.getElementsByTagNameNS('*',tag)];
const numberIn=(node,tag)=>{const text=node&&all(node,tag)[0]?.textContent.trim();return text?+text:null};
// The name of a course has 15 characters at most. Our own files carry the whole one in the first line of the notes.
function courseName(course){
  const text=tag=>childrenOf(course,tag)[0]?.textContent.trim()||'',name=text('Name'),whole=text('Notes').split('\n')[0].trim();
  return name&&whole.startsWith(name)&&whole.length<=80?whole:name;
}
// TCX, the older format of Garmin.
function openTcx(doc){
  const tracks=[...all(doc,'Activity'),...all(doc,'Course')].filter(a=>all(a,'Position').length);
  if(tracks.length>1)throw several();
  const [track]=tracks,course=track?.localName==='Course',lines=[],stops=[];
  for(const part of track?all(track,'Track'):[]){
    const points=all(part,'Trackpoint').flatMap(p=>{
      const at=all(p,'Position')[0];
      if(!at)return [];
      const height=numberIn(p,'AltitudeMeters'),place={lat:numberIn(at,'LatitudeDegrees'),lon:numberIn(at,'LongitudeDegrees'),height};
      return [course?place:{...place,time:parseTime(all(p,'Time')[0]?.textContent),pulse:numberIn(all(p,'HeartRateBpm')[0],'Value'),steps:numberIn(p,'Cadence')??numberIn(p,'RunCadence'),power:numberIn(p,'Watts')}];
    });
    if(!points.length)continue;
    // A second part inside a lap comes after a stop. A new lap usually goes on where the last one ended.
    lines.push(points);
    stops.push(part.previousElementSibling?.localName==='Track');
  }
  // Watches that save few points leave long steps, also from lap to lap. Only a much longer one is a missing way.
  const step=(a,b)=>map.distance([a.lat,a.lon],[b.lat,b.lon]),usual=lines.flatMap(l=>l.slice(1).map((p,i)=>step(l[i],p))).reduce((a,b)=>Math.max(a,b),0);
  for(let i=lines.length-1;i>0;i--){
    const [a,b]=[lines[i-1].at(-1),lines[i][0]];
    if(!elsewhere(a,b)||!stops[i]&&step(a,b)<=2*usual)lines.splice(i-1,2,lines[i-1].concat(lines[i]));
  }
  return toGpx({lines,sport:{Running:'running',Biking:'cycling'}[track?.getAttribute('Sport')],name:course?courseName(track):'',
    lost:course?null:()=>say`Aus der TCX-Datei kommen Weg, Zeiten, Höhen, Puls, Schrittfrequenz und Leistung mit. Runden und weitere Werte fallen weg.`});
}
// Programs without heights write zeros.
const withoutZeros=lines=>lines.flat().some(p=>p.height)?lines:lines.map(l=>l.map(p=>({...p,height:null})));
// KML of Google Earth and Google My Maps.
function openKml(doc){
  const places=all(doc,'Placemark').filter(p=>all(p,'LineString').length||all(p,'Track').length);
  if(places.length>1)throw several();
  if(!places.length)throw new FileProblem(say`Diese KML-Datei enthält keine Linie, nur Orte oder Verweise.`);
  const [place]=places,point=([lon,lat,height])=>({lat,lon,height});
  let ground=false;
  // Lines and tracks can be mixed. Their order in the file is the order of the way.
  const lines=all(place,'*').filter(e=>['LineString','Track'].includes(e.localName)).map(e=>{
    const times=all(e,'when').map(w=>parseTime(w.textContent));
    const line=e.localName==='Track'?all(e,'coord').map((c,i)=>({...point(c.textContent.trim().split(/\s+/).map(v=>v?+v:NaN)),time:times[i]}))
      :(all(e,'coordinates')[0]?.textContent.trim()||'').split(/\s+/).filter(Boolean).map(t=>point(t.split(',').map(v=>v?+v:NaN)));
    // Metres above the ground say nothing about the height above the sea, and a line clamped to the ground ignores its heights.
    if(!/^(relative|clamp)/.test(all(e,'altitudeMode')[0]?.textContent.trim()))return line;
    ground||=line.some(p=>p.height);
    return line.map(p=>({...p,height:null}));
  });
  return toGpx({lines:withoutZeros(lines),name:childrenOf(place,'name')[0]?.textContent.trim(),lost:()=>say`Aus der KML-Datei kommen Weg, Höhen und Zeiten mit. Einzelne Orte, Farben und Beschreibungen fallen weg.`+(ground?' '+say`Höhen, die nicht über dem Meer gelten, auch.`:'')});
}
// GeoJSON. Times stand in one of two customary places beside the line.
function openGeoJson(text){
  let data;
  try{data=JSON.parse(text)}catch{throw new FileProblem(say`Die Datei ist beschädigt oder hat ein unbekanntes Format. Deine Strecke bleibt unverändert.`)}
  const lines=f=>{
    const malformed=()=>new FileProblem(say`Die Datei ist beschädigt oder hat ein unbekanntes Format. Deine Strecke bleibt unverändert.`);
    const shapes=(g,depth=0)=>{
      if(depth>16)throw malformed();
      if(g?.type==='GeometryCollection'){
        if(!Array.isArray(g.geometries))throw malformed();
        return g.geometries.flatMap(shape=>shapes(shape,depth+1));
      }
      if(g?.type==='LineString'){
        if(!Array.isArray(g.coordinates)||!g.coordinates.every(Array.isArray))throw malformed();
        return [g.coordinates];
      }
      if(g?.type==='MultiLineString'){
        if(!Array.isArray(g.coordinates)||!g.coordinates.every(Array.isArray)||g.coordinates.some(line=>!line.every(Array.isArray)))throw malformed();
        return g.coordinates;
      }
      return [];
    };
    return shapes(f?.type==='Feature'?f.geometry:f);
  };
  const tracks=(data?.type==='FeatureCollection'&&Array.isArray(data.features)?data.features:[data]).filter(f=>lines(f).length);
  if(tracks.length>1)throw several();
  if(!tracks.length)throw new FileProblem(say`Diese Datei enthält keine Linie. Möglich ist GeoJSON mit genau einer.`);
  const [track]=tracks,about=track.properties||{},shapes=lines(track);
  let times=about.coordTimes??about.coordinateProperties?.times;
  if(Array.isArray(times)&&!Array.isArray(times[0]))times=[times];
  return toGpx({lines:withoutZeros(shapes.map((l,j)=>l.map((c,i)=>({lat:c?.[1],lon:c?.[0],height:c?.[2],time:parseTime(typeof times?.[j]?.[i]==='string'?times[j][i]:'')})))),
    name:typeof about.name==='string'?about.name.trim():'',sport:typeof about.type==='string'&&/^[\p{L}\d _-]{1,40}$/u.test(about.type.trim())?about.type.trim():'',lost:()=>say`Aus der GeoJSON-Datei kommen Weg, Höhen und Zeiten mit. Weitere Angaben fallen weg.`});
}
function zipCrc(bytes){
  let crc=-1;
  for(const b of bytes){
    crc^=b;
    for(let i=0;i<8;i++)crc=crc>>>1^(crc&1?0xedb88320:0);
  }
  return ~crc>>>0;
}
// Garmin Connect hands out the original as a ZIP archive with one FIT file inside.
async function unzip(buffer){
  const view=new DataView(buffer),bytes=new Uint8Array(buffer),files=[],broken=()=>new FileProblem(say`Das ZIP-Archiv lässt sich nicht lesen. Entpacke es und öffne die Datei darin.`);
  let packed,found;
  try{
    const first=Math.max(0,bytes.length-65557);
    let last=bytes.length-22;
    while(last>=first&&view.getUint32(last,true)!==0x06054b50)last--;
    if(last<first)throw Error();
    let at=view.getUint32(last+16,true);
    for(let n=view.getUint16(last+10,true);n>0;n--){
      if(view.getUint32(at,true)!==0x02014b50)throw Error();
      const [name,extra,comment]=[28,30,32].map(o=>view.getUint16(at+o,true)),title=new TextDecoder().decode(bytes.subarray(at+46,at+46+name));
      if(/\.(fit|gpx|tcx|kml|geojson|json)$/i.test(title)&&!/(^|\/)(__MACOSX\/|\._)/.test(title))files.push({title,locked:view.getUint16(at+8,true)&1,method:view.getUint16(at+10,true),crc:view.getUint32(at+16,true),size:view.getUint32(at+20,true),at:view.getUint32(at+42,true)});
      at+=46+name+extra+comment;
    }
    // In a KMZ file the map is called doc.kml.
    found=files.length>1?files.find(f=>f.title==='doc.kml'):files[0];
    if(found){
      if(view.getUint32(found.at,true)!==0x04034b50)throw Error();
      const from=found.at+30+view.getUint16(found.at+26,true)+view.getUint16(found.at+28,true);
      if(from+found.size>bytes.length)throw Error();
      packed=bytes.subarray(from,from+found.size);
    }
  }catch{throw broken()}
  if(!files.length)throw new FileProblem(say`Im ZIP-Archiv ist keine Datei, die sich öffnen lässt.`);
  if(!found)throw new FileProblem(say`Das ZIP-Archiv enthält mehrere Dateien. Entpacke es und öffne eine davon.`);
  if(found.locked||![0,8].includes(found.method)||found.method&&!('DecompressionStream' in window))throw broken();
  // A damaged archive could still hold a readable track, at another place.
  const whole=data=>{if(zipCrc(new Uint8Array(data))!==found.crc)throw broken();return data};
  if(!found.method)return whole(packed.slice().buffer);
  // A small archive can hold a huge file. Reading stops at the limit.
  const parts=[],reader=new Blob([packed]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  let size=0;
  try{
    for(let part;!(part=await reader.read()).done;){
      parts.push(part.value);
      if((size+=part.value.length)>MAX_BYTES)break;
    }
  }catch{throw broken()}
  if(size>MAX_BYTES){reader.cancel().catch(()=>{});throw new FileProblem(say`Die Datei im ZIP-Archiv ist zu groß. Möglich sind höchstens 5 MB.`)}
  return whole(await new Blob(parts).arrayBuffer());
}
// The name of a file can be wrong, so its content counts.
async function readTrack(buffer){
  const begin=b=>new TextDecoder('latin1').decode(new Uint8Array(b,0,Math.min(12,b.byteLength)));
  if(begin(buffer).startsWith('PK'))buffer=await unzip(buffer);
  if(begin(buffer).slice(8)==='.FIT')return openFit(buffer);
  const text=decode(buffer);
  if(/^\ufeff?\s*[{[]/.test(text))return openGeoJson(text.replace(/^\ufeff/,''));
  return readXml(text);
}
