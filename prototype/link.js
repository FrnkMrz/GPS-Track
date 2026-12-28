// A21: a track as text, for the end of a link behind the #. Plain functions without page access, checked by check.cjs.
// t1- and the track in the characters 0-9 and a-z for a link to send: no sign in it that a messenger could cut off or take for its own.
// t1. and the track in digits alone for the QR code, which packs digits closest.
// Both hold the same bytes: a check sum, then a row of bits. Printed links stay for years, so version 1 must never change its meaning.
const LINK_VERSION=1,LINK_STEP=1e-5;
// How far the way may be off in metres, finest first. The coarse ones are for a marathon with poor reception (user, 28.12.2026).
const LINK_LEVELS=[5,7,10,14,20,28,40];
// A longer text is no link of ours.
const LINK_MOST=20000,LINK_POINTS=20000;
class LinkProblem extends Error{constructor(newer){super('Link');this.newer=newer}}
function checkSum(bytes){
  let sum=0xffff;
  for(const b of bytes){
    sum^=b<<8;
    for(let i=0;i<8;i++)sum=(sum&0x8000?sum<<1^0x1021:sum<<1)&0xffff;
  }
  return sum;
}
// The points of one line that are needed to stay within the given distance (Douglas-Peucker, without recursion).
function thinOut(line,most){
  const keep=new Set([0,line.length-1]),open=[[0,line.length-1]],kx=METER*Math.cos(line[0][0]*Math.PI/180);
  while(open.length){
    const [a,b]=open.pop(),dx=(line[b][1]-line[a][1])*kx,dy=(line[b][0]-line[a][0])*METER,long=dx*dx+dy*dy;
    let far=most*most,at=0;
    for(let i=a+1;i<b;i++){
      const x=(line[i][1]-line[a][1])*kx,y=(line[i][0]-line[a][0])*METER,t=long?Math.max(0,Math.min(1,(x*dx+y*dy)/long)):0;
      const off=(x-t*dx)**2+(y-t*dy)**2;
      if(off>far){far=off;at=i}
    }
    if(at){keep.add(at);open.push([a,at],[at,b])}
  }
  return line.filter((_,i)=>keep.has(i));
}
// Whole numbers as bits. Small ones take little room, k says what is small.
function bitWriter(){
  const bits=[],fixed=(value,count)=>{for(let i=count-1;i>=0;i--)bits.push(Math.floor(value/2**i)%2)};
  const count=(value,k)=>{const v=value+2**k,length=Math.floor(Math.log2(v))+1;fixed(0,length-k-1);fixed(v,length)};
  return {bits,fixed,count};
}
function bitReader(bytes){
  let at=0;
  const fixed=count=>{
    let value=0;
    for(;count>0;count--,at++){
      if(at>=bytes.length*8)throw new LinkProblem();
      value=value*2+(bytes[at>>3]>>7-at%8&1);
    }
    return value;
  };
  const count=k=>{let zeros=0;while(!fixed(1))if(++zeros>32)throw new LinkProblem();const length=zeros+k;return 2**length+fixed(length)-2**k};
  return {fixed,count};
}
const TURN=360/LINK_STEP;
const signed=v=>v<0?-2*v-1:2*v,unsigned=n=>n%2?-(n+1)/2:n/2;
// lines: the pieces between open gaps. Gives the bytes for one accuracy.
function packLines(lines,name,most){
  // Across the date line the way goes on beyond 180 degrees.
  let turn=0,before=null;
  const flat=lines.map(line=>line.map(([lat,lon])=>{
    if(before!==null&&Math.abs(lon-before)>180)turn+=lon<before?360:-360;
    before=lon;
    return [lat,lon+turn];
  }));
  let best=null;
  // A coarser grid needs fewer bits per point but more points. Half its diagonal counts as well.
  for(const unit of [1,2,3,4,6,8]){
    if(unit>most/2.5)break;
    const grid=v=>Math.round(v/LINK_STEP/unit),rows=flat.map(line=>{
      const row=thinOut(line,most-.79*unit).map(([lat,lon])=>[grid(lat+90),grid(lon+180)]);
      return row.filter((p,i)=>!i||i===row.length-1||p[0]!==row[i-1][0]||p[1]!==row[i-1][1]);
    });
    const points=rows.flat(),steps=points.slice(1).flatMap((p,i)=>[signed(p[0]-points[i][0]),signed(p[1]-points[i][1])]);
    const cost=k=>steps.reduce((sum,v)=>sum+2*Math.floor(Math.log2(v+2**k))-k+1,0);
    let k=0;
    for(let i=1;i<16;i++)if(cost(i)<cost(k))k=i;
    const {bits,fixed,count}=bitWriter(),letters=new TextEncoder().encode(name);
    fixed(most,6);fixed(unit-1,3);fixed(letters.length,8);
    for(const b of letters)fixed(b,8);
    fixed(k,4);count(rows.length,0);
    for(const row of rows)count(row.length,4);
    fixed(points[0][0],25);fixed(points[0][1],26);
    for(const v of steps)count(v,k);
    if(!best||bits.length<best.length)best=bits;
  }
  const bytes=new Uint8Array(Math.ceil(best.length/8));
  best.forEach((b,i)=>{bytes[i>>3]|=b<<7-i%8});
  const sum=checkSum(bytes);
  return Uint8Array.from([sum>>8,sum&255,...bytes]);
}
// A leading 1 keeps zeros at the beginning.
const bytesToText=(bytes,radix)=>BigInt('0x1'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')).toString(radix);
function textToBytes(text,radix){
  let value=0n;
  // Several characters at a time, or long texts would take a while.
  for(let i=0;i<text.length;i+=8){const part=text.slice(i,i+8);value=value*BigInt(radix)**BigInt(part.length)+BigInt(parseInt(part,radix))}
  const hex=value.toString(16);
  if(hex[0]!=='1'||hex.length%2===0)throw new LinkProblem();
  return Uint8Array.from(hex.slice(1).match(/../g)||[],h=>parseInt(h,16));
}
const linkEnd=(bytes,digits)=>'#t'+LINK_VERSION+(digits?'.':'-')+bytesToText(bytes,digits?10:36);
// The way behind the # of a link. Throws a LinkProblem for everything that is none.
function readLink(hash){
  let text;
  try{text=decodeURIComponent(hash).trim().toLowerCase()}catch{throw new LinkProblem()}
  const [,version,kind,rest]=/^#t(\d{1,3})([.-])([0-9a-z]+)$/.exec(text.slice(0,LINK_MOST+1))||[];
  if(!version||text.length>LINK_MOST)throw new LinkProblem();
  if(+version>LINK_VERSION)throw new LinkProblem(true);
  if(+version!==LINK_VERSION||kind==='.'&&/\D/.test(rest))throw new LinkProblem();
  const bytes=textToBytes(rest,kind==='.'?10:36);
  if(bytes.length<3||checkSum(bytes.subarray(2))!==bytes[0]*256+bytes[1])throw new LinkProblem();
  const {fixed,count}=bitReader(bytes.subarray(2)),off=fixed(6),unit=fixed(3)+1;
  let name;
  try{name=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from({length:fixed(8)},()=>fixed(8)))}catch{throw new LinkProblem()}
  const k=fixed(4),pieces=count(0);
  if(!pieces||pieces>LINK_POINTS)throw new LinkProblem();
  const lengths=Array.from({length:pieces},()=>count(4)),total=lengths.reduce((a,b)=>a+b,0);
  if(total<2||total>LINK_POINTS||lengths.includes(0))throw new LinkProblem();
  let lat=fixed(25),lon=fixed(26),first=true;
  const lines=lengths.map(length=>Array.from({length},()=>{
    if(!first){lat+=unsigned(count(k));lon+=unsigned(count(k))}
    first=false;
    const row=lat*unit,column=(lon*unit%TURN+TURN)%TURN;
    if(row<0||row>180/LINK_STEP)throw new LinkProblem();
    return [+(row*LINK_STEP-90).toFixed(5),+(column*LINK_STEP-180).toFixed(5)];
  }));
  return {name:name.replace(/[\u0000-\u001f\u007f\ufffe\uffff]/g,'').slice(0,80),lines,off};
}
