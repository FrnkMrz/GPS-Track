// Writes small synthetic FIT files and ZIP archives for the tests. No personal data.
const zlib=require('node:zlib');
const EPOCH=Date.UTC(1989,11,31)/1000;
const crc=bytes=>{let c=0;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=c&1?c>>>1^0xa001:c>>>1}return c};
const put={enum:[0,1,(b,v)=>b.writeUInt8(v)],sint8:[1,1,(b,v)=>b.writeInt8(v)],uint8:[2,1,(b,v)=>b.writeUInt8(v)],uint16:[0x84,2,(b,v,big)=>big?b.writeUInt16BE(v):b.writeUInt16LE(v)],
  sint32:[0x85,4,(b,v,big)=>big?b.writeInt32BE(v):b.writeInt32LE(v)],uint32:[0x86,4,(b,v,big)=>big?b.writeUInt32BE(v):b.writeUInt32LE(v)]};
const none={enum:0xff,sint8:0x7f,uint8:0xff,uint16:0xffff,sint32:0x7fffffff,uint32:0xffffffff};
// messages: [number, {field: [type, value]}, {big, short, extra}]. short: time in the header. extra: a field of an app.
function fit(messages,{head=14}={}){
  const out=[];
  for(const [number,fields,{big=false,short=null,extra=false}={}] of messages){
    const list=Object.entries(fields),local=short===null?5:1;
    const size=([type,v])=>type==='string'?Buffer.byteLength(v)+3:put[type][1];
    const count=Buffer.alloc(2);big?count.writeUInt16BE(number):count.writeUInt16LE(number);
    out.push(Buffer.from([0x40|(extra?0x20:0)|local,0,big?1:0,...count,list.length,...list.flatMap(([id,f])=>[+id,size(f),f[0]==='string'?7:put[f[0]][0]]),...(extra?[1,0,3,0]:[])]));
    out.push(Buffer.from([short===null?local:0x80|local<<5|short&31]));
    for(const [,[type,v]] of list){
      const b=Buffer.alloc(size([type,v]));
      if(type==='string')b.write(v);else put[type][2](b,v===null?none[type]:v,big);
      out.push(b);
    }
    if(extra)out.push(Buffer.from([1,2,3]));
  }
  const data=Buffer.concat(out),header=Buffer.alloc(head);
  header[0]=head;header[1]=0x20;header.writeUInt16LE(2100,2);header.writeUInt32LE(data.length,4);header.write('.FIT',8);
  if(head===14)header.writeUInt16LE(crc(header.subarray(0,12)),12);
  const end=Buffer.alloc(2);end.writeUInt16LE(crc(Buffer.concat([header,data])));
  return Buffer.concat([header,data,end]);
}
const zipCrc=bytes=>{let c=-1;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=c>>>1^(c&1?0xedb88320:0)}return ~c>>>0};
const semi=degrees=>Math.round(degrees*2**31/180),stamp=ms=>ms/1000-EPOCH;
const point=([lat,lon],ms,{height=400.4,pulse=140,steps=84,temperature=-3,power=250}={},options)=>[20,{253:['uint32',stamp(ms)],0:['sint32',semi(lat)],1:['sint32',semi(lon)],78:['uint32',height===null?null:Math.round((height+500)*5)],3:['uint8',pulse],4:['uint8',steps],13:['sint8',temperature],7:['uint16',power]},options];
const timer=(ms,what)=>[21,{253:['uint32',stamp(ms)],0:['enum',0],1:['enum',what]}];
function zip(files,{store=false,locked=false,damaged=false}={}){
  const parts=[],list=[];let at=0;
  for(const [name,data] of files){
    const title=Buffer.from(name),packed=store?data:zlib.deflateRawSync(data),local=Buffer.alloc(30),entry=Buffer.alloc(46);
    local.writeUInt32LE(0x04034b50,0);local.writeUInt16LE(20,4);local.writeUInt16LE(store?0:8,8);local.writeUInt32LE(packed.length,18);local.writeUInt32LE(data.length,22);local.writeUInt16LE(title.length,26);
    entry.writeUInt32LE(0x02014b50,0);entry.writeUInt16LE(locked?1:0,8);entry.writeUInt16LE(store?0:8,10);entry.writeUInt32LE(packed.length,20);entry.writeUInt32LE(data.length,24);entry.writeUInt16LE(title.length,28);entry.writeUInt32LE(at,42);
    const sum=(zipCrc(data)^(damaged?1:0))>>>0;local.writeUInt32LE(sum,14);entry.writeUInt32LE(sum,16);
    parts.push(local,title,packed);list.push(entry,title);at+=30+title.length+packed.length;
  }
  const directory=Buffer.concat(list),end=Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(files.length,8);end.writeUInt16LE(files.length,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(at,16);
  return Buffer.concat([...parts,directory,end]);
}
module.exports={fit,zip,point,timer,semi,stamp};
