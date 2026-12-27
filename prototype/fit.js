// Reads FIT, the format of Garmin and other watches, and ZIP archives holding one track. Written for this app from the public description of the format.
// Only what a repaired track can keep is taken over. The result is the same as from a GPX file.
const FIT_EPOCH=631065600000,CRC=[0,0xcc01,0xd801,0x1400,0xf001,0x3c00,0x2800,0xe401,0xa001,0x6c00,0x7800,0xb401,0x5000,0x9c01,0x8801,0x4400];
function fitCrc(bytes){
  let crc=0;
  for(const b of bytes)for(const n of [b&15,b>>4])crc=crc>>4^CRC[crc&15]^CRC[n];
  return crc;
}
// Number types: size, how to read them, and the value that means nothing was measured.
const FIT_TYPES={0:[1,'getUint8',0xff],1:[1,'getInt8',0x7f],2:[1,'getUint8',0xff],0x83:[2,'getInt16',0x7fff],0x84:[2,'getUint16',0xffff],0x85:[4,'getInt32',0x7fffffff],0x86:[4,'getUint32',0xffffffff],0x0a:[1,'getUint8',0],0x8b:[2,'getUint16',0],0x8c:[4,'getUint32',0]};
// Plain function without page access, checked by check.cjs. Throws if the file is damaged.
function readFit(bytes){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),result={course:false,sport:null,name:'',points:[]};
  // Several files may be joined to one.
  for(let start=0;start<bytes.length;){
    const head=bytes[start],end=start+head+view.getUint32(start+4,true);
    if(head<12||String.fromCharCode(...bytes.subarray(start+8,start+12))!=='.FIT'||end+2>bytes.length)throw Error('FIT unvollständig');
    if(fitCrc(bytes.subarray(start,end))!==view.getUint16(end,true))throw Error('FIT beschädigt');
    readMessages(view,start+head,end,result);
    start=end+2;
  }
  return result;
}
function readMessages(view,at,end,result){
  const kinds=[];
  let clock=0,stopped=false,resumed=false;
  while(at<end){
    const header=view.getUint8(at++);
    if(!(header&0x80)&&header&0x40){
      const little=!view.getUint8(at+1),kind={number:view.getUint16(at+2,little),little,fields:[],size:0};
      const count=view.getUint8(at+4);
      at+=5;
      for(let i=0;i<count;i++,at+=3){
        const size=view.getUint8(at+1);
        kind.fields.push({id:view.getUint8(at),at:kind.size,size,type:view.getUint8(at+2)});
        kind.size+=size;
      }
      // Fields of apps on the watch. Their values are skipped.
      if(header&0x20)for(let n=view.getUint8(at++);n>0;n--,at+=3)kind.size+=view.getUint8(at+1);
      kinds[header&15]=kind;
      continue;
    }
    const kind=kinds[header&0x80?header>>5&3:header&15];
    if(!kind||at+kind.size>end)throw Error('FIT beschädigt');
    const from=at,field=id=>kind.fields.find(f=>f.id===id);
    const value=id=>{
      const f=field(id),[size,read,none]=FIT_TYPES[f?.type]||[];
      if(!read||f.size!==size)return null;
      const v=view[read](from+f.at,kind.little);
      return v===none?null:v;
    };
    const text=id=>{
      const f=field(id);
      return f?.type===7?new TextDecoder().decode(new Uint8Array(view.buffer,view.byteOffset+from+f.at,f.size)).split('\0')[0].trim():'';
    };
    at+=kind.size;
    // A short header holds only the last five bits of the time.
    const time=header&0x80?clock+((header&31)-(clock&31)&31):value(253);
    if(time!==null)clock=time;
    if(kind.number===0)result.course||=value(0)===6;
    else if(kind.number===18)result.sport??=value(5);
    else if(kind.number===12){result.sport??=value(0);result.name||=text(3)}
    else if(kind.number===31)result.name=text(5)||result.name;
    else if(kind.number===21&&value(0)===0){
      const what=value(1);
      if([1,4,8,9].includes(what))stopped=true;
      else if(what===0&&stopped){resumed=true;stopped=false}
    }else if(kind.number===20){
      const lat=value(0),lon=value(1),turn=180/2**31;
      if(lat===null||lon===null||Math.abs(lat*turn)>90)continue;
      const height=value(78)??value(2),steps=value(4);
      // Times below this mark count from switching on the watch, not from a date.
      result.points.push({lat:lat*turn,lon:lon*turn,time:time===null||time<0x10000000?null:time*1000+FIT_EPOCH,resumed,
        height:height===null?null:height/5-500,temperature:value(13),pulse:value(3),steps,power:value(7)});
      resumed=false;
    }
  }
}
// What was changed into GPX when it was opened, and what it had besides.
const converted=new WeakMap();
const FIT_SPORTS={1:'running',2:'cycling',11:'walking',17:'hiking'};
function openFit(buffer){
  let fit;
  try{fit=readFit(new Uint8Array(buffer))}
  catch{throw new FileProblem('Die FIT-Datei ist beschädigt oder unvollständig. Deine Strecke bleibt unverändert.')}
  if(fit.points.length<2)throw new FileProblem('Diese FIT-Datei enthält keine Strecke, nur Werte ohne Ort.');
  const POINT='http://www.garmin.com/xmlschemas/TrackPointExtension/v1',POWER='http://www.garmin.com/xmlschemas/PowerExtension/v1';
  const doc=document.implementation.createDocument(GPX,'gpx'),root=doc.documentElement;
  const add=(parent,tag,text,ns=GPX)=>{const e=parent.appendChild(doc.createElementNS(ns,tag));if(text!==undefined)e.textContent=text;return e};
  root.setAttributeNS('http://www.w3.org/2000/xmlns/','xmlns:gpxtpx',POINT);
  const trk=add(root,'trk'),segments=[];
  if(fit.name)add(trk,'name',fit.name);
  if(FIT_SPORTS[fit.sport])add(trk,'type',FIT_SPORTS[fit.sport]);
  fit.points.forEach((p,i)=>{
    const before=fit.points[i-1];
    // Carried on somewhere else after a stop: a missing way. Every short rest would only cut the file into pieces.
    if(!before||p.resumed&&map.distance([before.lat,before.lon],[p.lat,p.lon])>=REST)segments.push(add(trk,'trkseg'));
    const point=add(segments.at(-1),'trkpt');
    point.setAttribute('lat',p.lat.toFixed(7));point.setAttribute('lon',p.lon.toFixed(7));
    if(p.height!==null)add(point,'ele',+p.height.toFixed(1));
    // The times of a planned course are only a suggestion of the program that made it.
    if(fit.course)return;
    if(p.time!==null)add(point,'time',new Date(p.time).toISOString().replace('.000Z','Z'));
    const values=[['atemp',p.temperature],['hr',p.pulse],['cad',p.steps]].filter(([,v])=>v!==null);
    if(!values.length&&p.power===null)return;
    const extensions=add(point,'extensions');
    if(values.length){
      const e=add(extensions,'gpxtpx:TrackPointExtension',undefined,POINT);
      for(const [tag,v] of values)add(e,'gpxtpx:'+tag,v,POINT);
    }
    if(p.power!==null)add(extensions,'pwr:PowerInWatts',p.power,POWER);
  });
  if(!fit.course)converted.set(root,'Aus der FIT-Datei kommen Weg, Zeiten, Höhen, Puls, Schrittfrequenz, Temperatur und Leistung mit. Runden und weitere Werte fallen weg.');
  return {root,segments};
}
// Garmin Connect hands out the original as a ZIP archive with one FIT file inside.
async function unzip(buffer){
  const view=new DataView(buffer),bytes=new Uint8Array(buffer),files=[],broken=()=>new FileProblem('Das ZIP-Archiv lässt sich nicht lesen. Entpacke es und öffne die Datei darin.');
  let packed,found;
  try{
    let last=bytes.length-22;
    while(view.getUint32(last,true)!==0x06054b50)last--;
    let at=view.getUint32(last+16,true);
    for(let n=view.getUint16(last+10,true);n>0;n--){
      if(view.getUint32(at,true)!==0x02014b50)throw Error();
      const [name,extra,comment]=[28,30,32].map(o=>view.getUint16(at+o,true)),title=new TextDecoder().decode(bytes.subarray(at+46,at+46+name));
      if(/\.(fit|gpx)$/i.test(title)&&!/(^|\/)(__MACOSX\/|\._)/.test(title))files.push({locked:view.getUint16(at+8,true)&1,method:view.getUint16(at+10,true),size:view.getUint32(at+20,true),at:view.getUint32(at+42,true)});
      at+=46+name+extra+comment;
    }
    if(files.length===1){
      found=files[0];
      const from=found.at+30+view.getUint16(found.at+26,true)+view.getUint16(found.at+28,true);
      if(from+found.size>bytes.length)throw Error();
      packed=bytes.subarray(from,from+found.size);
    }
  }catch{throw broken()}
  if(!files.length)throw new FileProblem('Im ZIP-Archiv ist keine FIT- oder GPX-Datei.');
  if(files.length>1)throw new FileProblem('Das ZIP-Archiv enthält mehrere Dateien. Entpacke es und öffne eine davon.');
  if(found.locked||![0,8].includes(found.method)||found.method&&!('DecompressionStream' in window))throw broken();
  if(!found.method)return packed.slice().buffer;
  // A small archive can hold a huge file. Reading stops at the limit.
  const parts=[],reader=new Blob([packed]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  let size=0;
  try{
    for(let part;!(part=await reader.read()).done;){
      parts.push(part.value);
      if((size+=part.value.length)>MAX_BYTES)break;
    }
  }catch{throw broken()}
  if(size>MAX_BYTES){reader.cancel().catch(()=>{});throw new FileProblem('Die Datei im ZIP-Archiv ist zu groß. Möglich sind höchstens 5 MB.')}
  return new Blob(parts).arrayBuffer();
}
// The name of a file can be wrong, so its content counts.
async function readTrack(buffer){
  const begin=b=>new TextDecoder('latin1').decode(new Uint8Array(b,0,Math.min(12,b.byteLength)));
  if(begin(buffer).startsWith('PK'))buffer=await unzip(buffer);
  return begin(buffer).slice(8)==='.FIT'?openFit(buffer):readGpx(buffer);
}
