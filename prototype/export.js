// A10: the formats besides GPX. All of them are written from the finished GPX, so times, gaps and pauses are the same everywhere.
// holds: what an activity keeps besides way and heights. Without times there is only a course.
const FORMATS={
  gpx:{label:'GPX',type:'application/gpx+xml',holds:['time','pulse','steps','power','temperature']},
  fit:{label:'FIT',type:'application/vnd.ant.fit',holds:['time','pulse','steps','power','temperature']},
  tcx:{label:'TCX',type:'application/vnd.garmin.tcx+xml',holds:['time','pulse','steps','power']},
  kml:{label:'KML',type:'application/vnd.google-earth.kml+xml',holds:[]},
  kmz:{label:'KMZ',type:'application/vnd.google-earth.kmz',holds:[]},
  geojson:{label:'GeoJSON',type:'application/geo+json',holds:['time']},
  // A20: a page to print and to show, nothing to open again.
  pdf:{label:'PDF',type:'application/pdf',holds:['time'],sheet:true},
  png:{label:'PNG',type:'image/png',holds:['time'],sheet:true},
  // A21: no file, the way itself stands in the link.
  link:{label:'Link',holds:[],link:true}
};
const SENSORS={pulse:['hr'],steps:['cad'],power:['PowerInWatts','power'],temperature:['atemp']};
const sensorsOf=()=>({pulse:say`Puls`,steps:say`Schrittfrequenz`,power:say`Leistung`,temperature:say`Temperatur`});
// One value of a recorded point, or null.
function sensor(point,kind){
  for(const e of childrenOf(point,'extensions'))for(const tag of SENSORS[kind]){
    const text=e.getElementsByTagNameNS('*',tag)[0]?.textContent.trim();
    if(text&&Number.isFinite(+text))return +text;
  }
  return null;
}
// Recordings write their times in several ways, with a zone or parts of a second. Here all look the same.
const utc=time=>time===null?null:new Date(time).toISOString().replace('.000Z','Z');
function readGpx(doc){
  const trk=childrenOf(doc.documentElement,'trk')[0],text=(node,tag)=>childrenOf(node,tag)[0]?.textContent.trim()||'';
  return {name:text(trk,'name'),sport:text(trk,'type'),remark:text(trk,'src'),lines:childrenOf(trk,'trkseg').map(s=>childrenOf(s,'trkpt').map(p=>{
    const point={lat:+p.getAttribute('lat'),lon:+p.getAttribute('lon'),height:text(p,'ele')===''?null:+text(p,'ele'),time:utc(parseTime(text(p,'time')))};
    for(const kind in SENSORS)point[kind]=sensor(p,kind);
    return point;
  })).filter(l=>l.length)};
}
const xmlText=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const XML='<?xml version="1.0" encoding="UTF-8"?>\n';
// 1e-7 degrees are about a centimetre. Never written as 1e-7.
const degrees=v=>String(+v.toFixed(7)).includes('e')?v.toFixed(7):String(+v.toFixed(7));
const tall=v=>String(+v.toFixed(2));
// TCX wants a time at every point, also for a course. An even pace says the least.
const COURSE_PACE=360;
// TCX knows two sports by name.
const tcxSport=sport=>({1:'Running',2:'Biking',21:'Biking'})[fitSport(sport)?.[0]]||'Other';
function toTcx({name,sport,remark,lines},activity,now=Date.now()){
  const whole=(v,min,max)=>v!==null&&Math.round(v)>=min&&Math.round(v)<=max?Math.round(v):null;
  const start=Math.floor(now/1000)*1000,kind=tcxSport(sport),cycling=kind==='Biking';
  let metres=0,seconds=0;
  const tracks=lines.map(line=>{
    const from=metres;
    const points=line.map((p,i)=>{
      if(i)metres+=map.distance([line[i-1].lat,line[i-1].lon],[p.lat,p.lon]);
      const time=activity?p.time:utc(Math.round(start+metres*COURSE_PACE));
      const pulse=whole(p.pulse,1,255),steps=whole(p.steps,0,254),power=whole(p.power,0,65535);
      const more=(steps!==null&&!cycling?'<RunCadence>'+steps+'</RunCadence>':'')+(power!==null?'<Watts>'+power+'</Watts>':'');
      return '<Trackpoint><Time>'+time+'</Time><Position><LatitudeDegrees>'+degrees(p.lat)+'</LatitudeDegrees><LongitudeDegrees>'+degrees(p.lon)+'</LongitudeDegrees></Position>'
        +(p.height!==null?'<AltitudeMeters>'+tall(p.height)+'</AltitudeMeters>':'')+'<DistanceMeters>'+tall(metres)+'</DistanceMeters>'
        +(pulse!==null?'<HeartRateBpm><Value>'+pulse+'</Value></HeartRateBpm>':'')+(steps!==null&&cycling?'<Cadence>'+steps+'</Cadence>':'')
        +(more?'<Extensions><TPX xmlns="http://www.garmin.com/xmlschemas/ActivityExtension/v2">'+more+'</TPX></Extensions>':'')+'</Trackpoint>';
    });
    seconds+=activity?(Date.parse(line.at(-1).time)-Date.parse(line[0].time))/1000:(metres-from)*COURSE_PACE/1000;
    return '<Track>\n'+points.join('\n')+'\n</Track>';
  }).join('\n');
  const totals='<TotalTimeSeconds>'+tall(seconds)+'</TotalTimeSeconds><DistanceMeters>'+tall(metres)+'</DistanceMeters>';
  // The schema allows 15 characters for the name of a course. The whole name stands in the notes.
  const notes='<Notes>'+xmlText([name,remark].filter(Boolean).join('\n'))+'</Notes>',begin=lines[0][0].time;
  const body=activity
    // Calories are mandatory. 0 means not measured.
    ?'<Activities><Activity Sport="'+kind+'"><Id>'+begin+'</Id><Lap StartTime="'+begin+'">'+totals+'<Calories>0</Calories><Intensity>Active</Intensity><TriggerMethod>Manual</TriggerMethod>\n'+tracks+'\n</Lap>'+notes+'</Activity></Activities>'
    :'<Courses><Course><Name>'+xmlText([...name].slice(0,15).join('').trim())+'</Name><Lap>'+totals+'<Intensity>Active</Intensity></Lap>\n'+tracks+'\n'+notes+'</Course></Courses>';
  return XML+'<TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2">'+body+'</TrainingCenterDatabase>\n';
}
// FIT as Garmin describes it: a course has its summary first, an activity last. Both need a time at every point, in whole seconds.
function toFit({name,sport,lines},activity,now=Date.now()){
  // 180 degrees east is the same line as 180 degrees west, and only that one has a number.
  const stamp=ms=>Math.round((ms-FIT_EPOCH)/1000),turn=v=>(v===180?-180:v)*2**31/180,all=lines.flat();
  const begin=stamp(activity?Date.parse(all[0].time):now),values=key=>all.map(p=>p[key]).filter(v=>v!==null);
  let metres=0,moving=0,time=begin;
  const has=Object.fromEntries(['height',...Object.keys(SENSORS)].map(k=>[k,values(k).length>0]));
  const timer=what=>[21,[[253,'uint32',time],[0,'enum',0],[1,'enum',what]]],steps=[];
  for(const line of lines){
    let from;
    line.forEach((p,i)=>{
      if(i)metres+=map.distance([line[i-1].lat,line[i-1].lon],[p.lat,p.lon]);
      // Points of a course are in order by their time, so no two share a second.
      if(activity)time=stamp(Date.parse(p.time));
      else if(steps.length)time=Math.max(time+(i?1:0),begin+Math.round(metres*COURSE_PACE/1000));
      if(!i){from=time;steps.push(timer(0))}
      steps.push([20,[[253,'uint32',time],[0,'sint32',turn(p.lat)],[1,'sint32',turn(p.lon)],[5,'uint32',metres*100],...(has.height?[[2,'uint16',p.height===null?null:(p.height+500)*5]]:[]),
        ...(has.pulse?[[3,'uint8',p.pulse||null]]:[]),...(has.steps?[[4,'uint8',p.steps]]:[]),...(has.power?[[7,'uint16',p.power]]:[]),...(has.temperature?[[13,'sint8',p.temperature]]:[])]]);
    });
    // The sums come from the exact times. Rounded ones would grow with every pause.
    moving+=activity?Date.parse(line.at(-1).time)-Date.parse(line[0].time):(time-from)*1000;
    // Stopped here. What is missing until the next line was not recorded.
    steps.push(timer(4));
  }
  const elapsed=activity?Date.parse(all.at(-1).time)-Date.parse(all[0].time):(time-begin)*1000;
  const first=all[0],last=all.at(-1),[kind,sub]=fitSport(sport)||[0,0],pulse=values('pulse').filter(v=>v>0);
  // The same summary for lap and session, each with its own numbers for the fields.
  const totals=[[253,'uint32',time],[2,'uint32',begin],[3,'sint32',turn(first.lat)],[4,'sint32',turn(first.lon)],[7,'uint32',elapsed],[8,'uint32',moving],[9,'uint32',metres*100]];
  const extra=(beat,most,up,down)=>{
    const fields=pulse.length?[[beat,'uint8',pulse.reduce((a,b)=>a+b,0)/pulse.length],[most,'uint8',pulse.reduce((a,b)=>Math.max(a,b))]]:[];
    if(all.some(p=>p.height===null))return fields;
    const starts=new Set();
    lines.reduce((n,l)=>{starts.add(n);return n+l.length},0);
    const rise=climb(all.map(p=>p.height),starts);
    return [...fields,[up,'uint16',rise.up],[down,'uint16',rise.down]];
  };
  const lap=[19,[...totals,[5,'sint32',turn(last.lat)],[6,'sint32',turn(last.lon)],...(activity?[[254,'uint16',0],[0,'enum',9],[1,'enum',1],[24,'enum',7],[25,'enum',kind],[39,'enum',sub]]:[]),...extra(15,16,21,22)]];
  // 255 stands for programs without a number of their own. Type, maker and serial number together must be unique on a watch.
  const id=[0,[[0,'enum',activity?4:6],[1,'uint16',255],[2,'uint16',0],[3,'uint32z',stamp(now)],[4,'uint32',begin],[8,'string','MissingMile']]];
  if(!activity)return writeFit([id,[31,[[5,'string',name],...(kind?[[4,'enum',kind],[7,'enum',sub]]:[])]],lap,...steps]);
  const session=[18,[...totals,[254,'uint16',0],[0,'enum',8],[1,'enum',1],[5,'enum',kind],[6,'enum',sub],[25,'uint16',0],[26,'uint16',1],[28,'enum',0],...extra(16,17,22,23)]];
  // The local time tells the time zone.
  const local=time-new Date(time*1000+FIT_EPOCH).getTimezoneOffset()*60;
  return writeFit([id,...steps,lap,session,[34,[[253,'uint32',time],[0,'uint32',moving],[1,'uint16',1],[2,'enum',0],[3,'enum',26],[4,'enum',1],[5,'uint32',local]]]]);
}
// A line needs two points. A single recorded one stands twice.
const drawable=line=>line.length>1?line:[line[0],line[0]];
// Without a height mode Google Earth lays the line on the ground, and the heights stay in the file.
function toKml({name,remark,lines}){
  const shapes=lines.map(l=>'<LineString><tessellate>1</tessellate><coordinates>'+drawable(l).map(p=>[degrees(p.lon),degrees(p.lat),...(p.height===null?[]:[tall(p.height)])].join()).join(' ')+'</coordinates></LineString>');
  return XML+'<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>'+xmlText(name)+'</name><Placemark><name>'+xmlText(name)+'</name>'+(remark?'<description>'+xmlText(remark)+'</description>':'')
    +'<Style><LineStyle><color>ff6d00d5</color><width>4</width></LineStyle></Style>'+(shapes.length>1?'<MultiGeometry>'+shapes.join('\n')+'</MultiGeometry>':shapes[0])+'</Placemark></Document></kml>\n';
}
function toGeoJson({name,sport,remark,lines},activity){
  const shapes=lines.map(drawable),only=l=>shapes.length>1?l:l[0],several=shapes.length>1;
  return JSON.stringify({type:'FeatureCollection',features:[{type:'Feature',
    properties:{name,...(sport&&{type:sport}),...(remark&&{desc:remark}),...(activity&&{coordTimes:only(shapes.map(l=>l.map(p=>p.time)))})},
    geometry:{type:several?'MultiLineString':'LineString',coordinates:only(shapes.map(l=>l.map(p=>[+degrees(p.lon),+degrees(p.lat),...(p.height===null?[]:[+tall(p.height)])])))}}]})+'\n';
}
// An archive with one file. Browsers without compression store it as it is.
async function toZip(title,text){
  const plain=new TextEncoder().encode(text),name=new TextEncoder().encode(title);
  let packed=plain,method=0;
  try{
    packed=new Uint8Array(await new Response(new Blob([plain]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
    method=8;
  }catch{packed=plain}
  // Both headers share these fields: version, names in UTF-8, method, 1 January 1980, checksum, sizes, length of the name.
  const shared=[[20,2],[0x800,2],[method,2],[0,2],[33,2],[zipCrc(plain),4],[packed.length,4],[plain.length,4],[name.length,2],[0,2]];
  const bytes=fields=>{
    const view=new DataView(new ArrayBuffer(fields.reduce((n,[,size])=>n+size,0)));
    let at=0;
    for(const [value,size] of fields){size===2?view.setUint16(at,value,true):view.setUint32(at,value,true);at+=size}
    return view.buffer;
  };
  const head=bytes([[0x04034b50,4],...shared]),index=bytes([[0x02014b50,4],[20,2],...shared,[0,2],[0,2],[0,2],[0,4],[0,4]]);
  const begin=head.byteLength+name.length+packed.length;
  return [head,name,packed,index,name,bytes([[0x06054b50,4],[0,2],[0,2],[1,2],[1,2],[index.byteLength+name.length,4],[begin,4],[0,2]])];
}
async function writeFile(format,doc,activity){
  if(format==='gpx')return new Blob([XML+new XMLSerializer().serializeToString(doc)],{type:FORMATS.gpx.type});
  const data=readGpx(doc);
  const content=format==='fit'?[toFit(data,activity)]:format==='tcx'?[toTcx(data,activity)]:format==='kml'?[toKml(data)]:format==='kmz'?await toZip('doc.kml',toKml(data)):[toGeoJson(data,activity)];
  return new Blob(content,{type:FORMATS[format].type});
}
