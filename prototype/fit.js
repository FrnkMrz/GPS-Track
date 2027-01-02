// Reads FIT, the format of Garmin and other watches. Written for this app from the public description of the format.
// Only what a repaired track can keep is taken over. See formats.js for the way from here to the app.
const FIT_EPOCH=631065600000,CRC=[0,0xcc01,0xd801,0x1400,0xf001,0x3c00,0x2800,0xe401,0xa001,0x6c00,0x7800,0xb401,0x5000,0x9c01,0x8801,0x4400];
const MAX_FIT_POINTS=20000;
class FitPointLimitError extends Error{constructor(){super('FIT point limit exceeded');this.name='FitPointLimitError';this.count=MAX_FIT_POINTS+1}}
function fitCrc(bytes){
  let crc=0;
  for(const b of bytes)for(const n of [b&15,b>>4])crc=crc>>4^CRC[crc&15]^CRC[n];
  return crc;
}
// Number types: size, how to read them, and the value that means nothing was measured.
const FIT_TYPES={0:[1,'getUint8',0xff],1:[1,'getInt8',0x7f],2:[1,'getUint8',0xff],0x83:[2,'getInt16',0x7fff],0x84:[2,'getUint16',0xffff],0x85:[4,'getInt32',0x7fffffff],0x86:[4,'getUint32',0xffffffff],0x0a:[1,'getUint8',0],0x8b:[2,'getUint16',0],0x8c:[4,'getUint32',0]};
// Plain function without page access, checked by check.cjs. Throws if the file is damaged.
function readFit(bytes){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),result={course:false,sport:null,sub:null,name:'',tracks:0,points:[]};
  // Several files may be joined to one.
  for(let start=0;start<bytes.length;){
    const head=bytes[start],end=start+head+view.getUint32(start+4,true);
    if(head<12||String.fromCharCode(...bytes.subarray(start+8,start+12))!=='.FIT'||end+2>bytes.length)throw Error('FIT unvollständig');
    if(fitCrc(bytes.subarray(start,end))!==view.getUint16(end,true))throw Error('FIT beschädigt');
    const before=result.points.length;
    readMessages(view,start+head,end,result);
    if(result.points.length>before)result.tracks++;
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
    const sport=(id,sub)=>{if(result.sport===null){result.sport=value(id);result.sub=value(sub)}};
    if(kind.number===0)result.course||=value(0)===6;
    else if(kind.number===18)sport(5,6);
    else if(kind.number===12){sport(0,1);result.name||=text(3)}
    else if(kind.number===31){sport(4,7);result.name=text(5)||result.name}
    else if(kind.number===21&&value(0)===0){
      const what=value(1);
      if([1,4,8,9].includes(what))stopped=true;
      else if(what===0&&stopped){resumed=true;stopped=false}
    }else if(kind.number===20){
      const lat=value(0),lon=value(1),turn=180/2**31;
      if(lat===null||lon===null||Math.abs(lat*turn)>90)continue;
      if(result.points.length>=MAX_FIT_POINTS)throw new FitPointLimitError();
      const height=value(78)??value(2),steps=value(4);
      // Times below this mark count from switching on the watch, not from a date.
      result.points.push({lat:lat*turn,lon:lon*turn,time:time===null||time<0x10000000?null:time*1000+FIT_EPOCH,resumed,
        height:height===null?null:height/5-500,temperature:value(13),pulse:value(3),steps,power:value(7)});
      resumed=false;
    }
  }
}
// Writing. type: number of the type, size, how to write it, smallest and largest value, and the value that means nothing.
const FIT_WRITE={enum:[0,1,'setUint8',0,0xfe,0xff],sint8:[1,1,'setInt8',-0x7f,0x7e,0x7f],uint8:[2,1,'setUint8',0,0xfe,0xff],uint16:[0x84,2,'setUint16',0,0xfffe,0xffff],
  sint32:[0x85,4,'setInt32',-0x80000000,0x7ffffffe,0x7fffffff],uint32:[0x86,4,'setUint32',0,0xfffffffe,0xffffffff],uint32z:[0x8c,4,'setUint32',1,0xffffffff,0]};
// Text ends with a zero and must fit into one byte of length. No letter is cut in half.
function fitText(text){
  const letters=[...text],bytes=()=>new TextEncoder().encode(letters.join(''));
  while(bytes().length>253)letters.pop();
  return [...bytes(),0];
}
// messages: [number, [[field, type, value], ...]]. A value that is missing or out of range becomes "nothing".
function writeFit(messages){
  const parts=[],known=new Map();
  for(const [number,fields] of messages){
    const texts=fields.map(([,type,value])=>type==='string'?fitText(value):null);
    const sizes=fields.map(([,type],i)=>texts[i]?.length??FIT_WRITE[type][1]);
    const layout=[0,0,number&255,number>>8,fields.length,...fields.flatMap(([id,type],i)=>[id,sizes[i],texts[i]?7:FIT_WRITE[type][0]])],key=layout.join();
    if(!known.has(key)){
      if(known.size===16)throw Error('FIT: zu viele Arten');
      known.set(key,known.size);
      parts.push(Uint8Array.from([0x40|known.get(key),...layout]));
    }
    const data=new Uint8Array(1+sizes.reduce((a,b)=>a+b,0)),view=new DataView(data.buffer);
    data[0]=known.get(key);
    let at=1;
    fields.forEach(([,type,value],i)=>{
      if(texts[i])data.set(texts[i],at);
      else{
        const [,,write,min,max,none]=FIT_WRITE[type],v=value===null?NaN:Math.round(value);
        view[write](at,v>=min&&v<=max?v:none,true);
      }
      at+=sizes[i];
    });
    parts.push(data);
  }
  const size=parts.reduce((n,p)=>n+p.length,0),file=new Uint8Array(14+size+2),view=new DataView(file.buffer);
  // Protocol 1.0, profile 21.32, then the length of the content.
  file.set([14,0x10,2132&255,2132>>8]);
  view.setUint32(4,size,true);
  file.set([46,70,73,84],8);
  view.setUint16(12,fitCrc(file.subarray(0,12)),true);
  let at=14;
  for(const p of parts){file.set(p,at);at+=p.length}
  view.setUint16(at,fitCrc(file.subarray(0,at)),true);
  return file;
}
