// Synthetic runs for the Garmin import test (#2). No recorded data. Same input, same files.
// The course is a computed curve at Tempelhofer Feld, Berlin. It follows no real path.
const fs=require('node:fs'),path=require('node:path');
const out=process.argv[2]||path.join(__dirname,'../fixtures');
const STEP=5,SPEED=1000/360; // one point every 5 s at 6:00 min/km
const M_LAT=111194.93,LAT0=52.4735,LON0=13.4015,M_LON=M_LAT*Math.cos(LAT0*Math.PI/180);
// Dense ellipse, then walk along it at constant speed.
const curve=Array.from({length:40001},(_,i)=>{
  const a=i/40000*2*Math.PI;
  return [1100*Math.cos(a),560*Math.sin(a)];
});
function positions(seconds){
  const points=[];
  let i=1,done=0;
  for(let t=0;t<=seconds;t+=STEP){
    const want=t*SPEED;
    let d;
    while(done+(d=Math.hypot(curve[i][0]-curve[i-1][0],curve[i][1]-curve[i-1][1]))<want){done+=d;i++}
    const f=(want-done)/d,x=curve[i-1][0]+f*(curve[i][0]-curve[i-1][0]),y=curve[i-1][1]+f*(curve[i][1]-curve[i-1][1]);
    points.push({t,m:want,lat:(LAT0+y/M_LAT).toFixed(7),lon:(LON0+x/M_LON).toFixed(7)});
  }
  return points;
}
const all=positions(1800); // full run 08:00 to 08:30 CET
// Measured points carry height and heart rate, estimated points do not.
const slice=(from,to,measured)=>all.filter(p=>p.t>=from&&p.t<=to).map(p=>({...p,measured:measured(p.t)}));
const min=60,yes=()=>true;
const cases={
  luecke:{
    original:[slice(5*min,12*min,yes),slice(18*min,25*min,yes)],
    korrigiert:[slice(5*min,25*min,t=>t<=12*min||t>=18*min)]},
  start:{
    original:[slice(5*min,25*min,yes)],
    korrigiert:[slice(0,25*min,t=>t>=5*min)]},
  ende:{
    original:[slice(5*min,25*min,yes)],
    korrigiert:[slice(5*min,30*min,t=>t<=25*min)]}
};
const ele=p=>(48+2*Math.sin(p.t/200)).toFixed(1),hr=p=>140+Math.round(8*Math.sin(p.t/150));
function gpx(name,base,segments,timed=true){
  const time=p=>new Date(base+p.t*1000).toISOString().replace('.000','');
  const pt=p=>`      <trkpt lat="${p.lat}" lon="${p.lon}">`+(timed?(p.measured?`<ele>${ele(p)}</ele>`:'')+`<time>${time(p)}</time>`+(p.measured?`<extensions><gpxtpx:TrackPointExtension><gpxtpx:hr>${hr(p)}</gpxtpx:hr></gpxtpx:TrackPointExtension></extensions>`:''):'')+'</trkpt>';
  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="GPS Track Test" xmlns="http://www.topografix.com/GPX/1/1" xmlns:gpxtpx="http://www.garmin.com/xmlschemas/TrackPointExtension/v1">
  <trk>
    <name>${name}</name>
${timed?'    <type>running</type>\n':''}${segments.map(s=>'    <trkseg>\n'+s.map(pt).join('\n')+'\n    </trkseg>').join('\n')}
  </trk>
</gpx>
`;
}
function tcx(name,base,segments){
  const time=p=>new Date(base+p.t*1000).toISOString().replace('.000','');
  const duration=s=>s.at(-1).t-s[0].t;
  let before=0;
  const tracks=segments.map(s=>{
    const xml=s.map(p=>`          <Trackpoint><Time>${time(p)}</Time><Position><LatitudeDegrees>${p.lat}</LatitudeDegrees><LongitudeDegrees>${p.lon}</LongitudeDegrees></Position>`+(p.measured?`<AltitudeMeters>${ele(p)}</AltitudeMeters>`:'')+`<DistanceMeters>${(before+p.m-s[0].m).toFixed(2)}</DistanceMeters>`+(p.measured?`<HeartRateBpm><Value>${hr(p)}</Value></HeartRateBpm>`:'')+'</Trackpoint>').join('\n');
    before+=s.at(-1).m-s[0].m;
    return '        <Track>\n'+xml+'\n        </Track>';
  }).join('\n');
  const start=time(segments[0][0]);
  // Calories is mandatory in the schema. 0 means not measured.
  return `<?xml version="1.0" encoding="UTF-8"?>
<TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2">
  <Activities>
    <Activity Sport="Running">
      <Id>${start}</Id>
      <Lap StartTime="${start}">
        <TotalTimeSeconds>${segments.reduce((n,s)=>n+duration(s),0)}</TotalTimeSeconds>
        <DistanceMeters>${before.toFixed(2)}</DistanceMeters>
        <Calories>0</Calories>
        <Intensity>Active</Intensity>
        <TriggerMethod>Manual</TriggerMethod>
${tracks}
      </Lap>
      <Notes>${name}</Notes>
    </Activity>
  </Activities>
</TrainingCenterDatabase>
`;
}
fs.mkdirSync(out,{recursive:true});
let day=1;
for(const [format,write] of [['gpx',gpx],['tcx',tcx]]){
  for(const [fall,versions] of Object.entries(cases)){
    // Every pair has its own day, so no pair can be a duplicate of another one.
    const base=Date.UTC(2026,11,day++,7);
    for(const [version,segments] of Object.entries(versions)){
      const name=`garmin-${format}-${fall}-${version}`;
      fs.writeFileSync(path.join(out,name+'.'+format),write(name,base,segments));
    }
  }
}
fs.writeFileSync(path.join(out,'garmin-strecke.gpx'),gpx('garmin-strecke',0,[slice(0,30*min,yes)],false));
