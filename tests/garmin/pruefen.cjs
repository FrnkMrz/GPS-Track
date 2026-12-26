// Reads the files back without using the generator's geometry and compares each pair.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const dir=path.join(__dirname,'../fixtures');
const read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const names=fs.readdirSync(dir).filter(f=>f.startsWith('garmin-')).sort();
assert.equal(names.length,13);
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'gps-track-'));
try{
  execFileSync(process.execPath,[path.join(__dirname,'erzeugen.cjs'),tmp]);
  for(const f of names)assert.equal(read(f),fs.readFileSync(path.join(tmp,f),'utf8'),f+' ist veraltet');
}finally{fs.rmSync(tmp,{recursive:true})}
const one=(s,r)=>s.match(r)?.[1];
function parse(f){
  const xml=read(f),tcx=f.endsWith('.tcx');
  const segments=[...xml.matchAll(tcx?/<Track>([\s\S]*?)<\/Track>/g:/<trkseg>([\s\S]*?)<\/trkseg>/g)].map(([,s])=>
    [...s.matchAll(tcx?/<Trackpoint>.*<\/Trackpoint>/g:/<trkpt .*<\/trkpt>/g)].map(([p])=>({
      raw:p.replace(/<DistanceMeters>.*?<\/DistanceMeters>/,''),
      lat:+one(p,tcx?/<LatitudeDegrees>(.*?)</:/lat="(.*?)"/),lon:+one(p,tcx?/<LongitudeDegrees>(.*?)</:/lon="(.*?)"/),
      time:Date.parse(one(p,/<[Tt]ime>(.*?)</)),hr:one(p,tcx?/<Value>(.*?)</:/<gpxtpx:hr>(.*?)</),m:+one(p,/<DistanceMeters>(.*?)</)
    })));
  return {xml,segments,points:segments.flat()};
}
function meters(a,b){
  const r=Math.PI/180,h=Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lon-a.lon)*r/2)**2;
  return 2*6371008.8*Math.asin(Math.sqrt(h));
}
const length=segments=>segments.reduce((n,s)=>n+s.slice(1).reduce((k,p,i)=>k+meters(s[i],p),0),0);
const near=(a,b)=>assert(Math.abs(a-b)<=b*0.01,a+' statt '+b);
const want={luecke:[2333.33,3333.33,71],start:[3333.33,4166.67,60],ende:[3333.33,4166.67,60]};
const starts=new Set();
for(const format of ['gpx','tcx'])for(const [fall,[before,after,estimated]] of Object.entries(want)){
  const a=parse(`garmin-${format}-${fall}-original.${format}`),b=parse(`garmin-${format}-${fall}-korrigiert.${format}`);
  near(length(a.segments),before);near(length(b.segments),after);
  assert.equal(a.segments.length,fall==='luecke'?2:1);assert.equal(b.segments.length,1);
  for(const f of [a,b])f.points.forEach((p,i)=>assert(!i||p.time>f.points[i-1].time));
  // Every measured point survives unchanged, estimated points carry no sensor data.
  const kept=new Set(b.points.map(p=>p.raw));
  assert(a.points.every(p=>p.hr&&kept.has(p.raw)));
  assert.equal(b.points.filter(p=>p.hr).length,a.points.length);
  assert.equal(b.points.filter(p=>!p.hr).length,estimated);
  assert.equal(a.points[0].time===b.points[0].time,fall!=='start');
  assert(!starts.has(a.points[0].time));starts.add(a.points[0].time);
  if(format==='tcx')for(const f of [a,b]){
    near(+one(f.xml,/<Lap [\s\S]*?<DistanceMeters>(.*?)</),length(f.segments));
    assert.equal(+one(f.xml,/<TotalTimeSeconds>(.*?)</),f.segments.reduce((n,s)=>n+(s.at(-1).time-s[0].time)/1000,0));
  }
}
const course=parse('garmin-strecke.gpx');
near(length(course.segments),5000);
assert(!/<time>|<ele>|hr>/.test(course.xml));
console.log('Garmin-Testdateien geprüft',names.length);
