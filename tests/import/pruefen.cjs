// Reads the files for the import tests without any code of the page and compares way, times, heights and values.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const dir=path.join(__dirname,'dateien'),read=f=>fs.readFileSync(path.join(dir,f));
const one=(s,r)=>s.match(r)?.[1]??null,number=v=>v===null?null:+v;
const meters=(a,b)=>{
  const r=Math.PI/180,h=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lon-a.lon)*r/2)**2;
  return 2*6371008.8*Math.asin(Math.sqrt(h));
};
const length=lines=>lines.reduce((n,l)=>n+l.slice(1).reduce((k,p,i)=>k+meters(l[i],p),0),0);
const near=(a,b,by,what)=>assert(Math.abs(a-b)<=by,what+': '+a+' statt '+b);
function gpx(xml){
  return {name:one(xml,/<trk[^>]*>\s*<name>(.*?)</),lines:[...xml.matchAll(/<trkseg>([\s\S]*?)<\/trkseg>/g)].map(([,s])=>[...s.matchAll(/<trkpt ([^>]*)>([\s\S]*?)<\/trkpt>/g)].map(([,a,p])=>({
    lat:+one(a,/lat="(.*?)"/),lon:+one(a,/lon="(.*?)"/),height:number(one(p,/<ele>(.*?)</)),time:one(p,/<time>(.*?)</),pulse:number(one(p,/:hr>(.*?)</)),steps:number(one(p,/:cad>(.*?)</))})))};
}
function tcx(xml){
  return {name:one(xml,/<Notes>(.*?)[<\n]/),kind:/<Course>/.test(xml)?'course':'activity',metres:+one(xml,/<Lap[\s\S]*?<DistanceMeters>(.*?)</),seconds:+one(xml,/<TotalTimeSeconds>(.*?)</),
    lines:[...xml.matchAll(/<Track>([\s\S]*?)<\/Track>/g)].map(([,s])=>[...s.matchAll(/<Trackpoint>(.*?)<\/Trackpoint>/g)].map(([,p])=>({
      lat:+one(p,/<LatitudeDegrees>(.*?)</),lon:+one(p,/<LongitudeDegrees>(.*?)</),height:number(one(p,/<AltitudeMeters>(.*?)</)),time:one(p,/<Time>(.*?)</),pulse:number(one(p,/<Value>(.*?)</)),steps:number(one(p,/<RunCadence>(.*?)</))})))};
}
const kml=xml=>({name:one(xml,/<name>(.*?)</),lines:[...xml.matchAll(/<coordinates>(.*?)<\/coordinates>/g)].map(([,s])=>s.split(' ').map(c=>{const [lon,lat,height]=c.split(',').map(Number);return {lat,lon,height,time:null,pulse:null,steps:null}}))});
function kmz(bytes){
  // One file, its sizes stand in front of it.
  assert.equal(bytes.readUInt32LE(0),0x04034b50);
  const at=30+bytes.readUInt16LE(26)+bytes.readUInt16LE(28),data=bytes.subarray(at,at+bytes.readUInt32LE(18));
  assert.equal(bytes.subarray(30,30+bytes.readUInt16LE(26)).toString(),'doc.kml');
  return kml((bytes.readUInt16LE(8)?zlib.inflateRawSync(data):data).toString());
}
async function fit(bytes){
  const parser=new (await import('fit-file-parser')).default({force:false,lengthUnit:'m',speedUnit:'m/s',mode:'list'});
  const data=await new Promise((done,failed)=>parser.parse(bytes,(e,d)=>e?failed(Error(e)):done(d)));
  const kind=data.file_ids[0].type,sum=kind==='course'?data.laps[0]:data.sessions[0],lines=[];
  const starts=data.events.filter(e=>e.event_type==='start').map(e=>+new Date(e.timestamp));
  for(const r of data.records){
    if(+new Date(r.timestamp)>=starts[lines.length])lines.push([]);
    lines.at(-1).push({lat:r.position_lat,lon:r.position_long,height:r.enhanced_altitude??r.altitude,time:new Date(r.timestamp).toISOString(),pulse:r.heart_rate??null,steps:r.cadence??null});
  }
  return {name:data.course?.name??data.courses?.[0]?.name??null,kind,metres:sum.total_distance,seconds:sum.total_timer_time,lines};
}
(async()=>{
  const names=fs.readdirSync(dir).filter(f=>!f.startsWith('.')).sort();
  assert.deepEqual(names,['lauf-fit.fit','lauf-gpx.gpx','lauf-tcx.tcx','strecke-fit.fit','strecke-gpx.gpx','strecke-kml.kml','strecke-kmz.kmz','strecke-tcx.tcx']);
  const readers={gpx:b=>gpx(b.toString()),tcx:b=>tcx(b.toString()),kml:b=>kml(b.toString()),kmz,fit},all={};
  for(const f of names)all[f]=await readers[f.split('.')[1]](read(f));
  const days={gpx:8,fit:9,tcx:10};
  for(const [f,file] of Object.entries(all)){
    const [kind,format]=f.split(/[-.]/),run=kind==='lauf',first=all[kind+'-gpx.gpx'].lines.flat(),flat=file.lines.flat();
    assert.deepEqual(file.lines.map(l=>l.length),run?[85,145]:[361],f);
    near(length(file.lines),run?3166.67:5000,8,f);
    // The way ends before it is back at the start, as the guide says.
    if(!run)near(meters(flat[0],flat.at(-1)),342,2,f);
    // The FIT format has no name for an activity.
    if(!(run&&format==='fit'))assert.equal(file.name,(run?'MM Lauf ':'MM Strecke ')+format.toUpperCase()+' Prüfrunde',f);
    if(file.kind)assert.equal(file.kind,run?'activity':'course',f);
    if(file.metres){near(file.metres,length(file.lines),8,f);near(file.seconds,run?1140:1800,4,f)}
    flat.forEach((p,i)=>{
      const q=first[i];
      assert(meters(p,q)<.05,f+' Punkt '+i);near(p.height,q.height,.11,f+' Höhe '+i);
      assert.deepEqual([p.pulse,p.steps],run?[q.pulse,q.steps]:[null,null],f);
      if(run)assert.equal(Date.parse(p.time)-Date.UTC(2026,11,days[format],7),Date.parse(q.time)-Date.UTC(2026,11,8,7),f);
    });
    assert.equal(!!flat[0].time,run||format==='tcx'||format==='fit',f);
    if(flat[0].time)flat.forEach((p,i)=>assert(!i||Date.parse(p.time)>Date.parse(flat[i-1].time),f));
  }
  // What the protocol compares with.
  assert.deepEqual([all['lauf-gpx.gpx'].lines[0][0].time,all['lauf-gpx.gpx'].lines[1].at(-1).time].map(t=>+new Date(t)),[Date.UTC(2026,11,8,7,5),Date.UTC(2026,11,8,7,30)]);
  const beats=all['lauf-gpx.gpx'].lines.flat().map(p=>p.pulse);
  console.log('Import-Testdateien geprüft',names.length,'Puls',Math.min(...beats),Math.round(beats.reduce((a,b)=>a+b)/beats.length),Math.max(...beats));
})().catch(e=>{console.error(e);process.exitCode=1});
