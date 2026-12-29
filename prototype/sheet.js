// A20: one page in A4 with map, key figures and elevation profile, as PDF or picture. Drawn on this device in print quality.
// Compared with OpenFireMapV2, src/js/export.js at ac6ce880 (MIT): the page there needs jsPDF and one picture per tile. Nothing was taken over
// but two ideas: a map of its own for the picture with preserveDrawingBuffer, and the way to find the largest canvas a phone allows (16.7 million pixels).
// Size in CSS pixels, A4 at 96 dpi. Drawn 2.5 times as fine that is 240 dpi and 5.6 million pixels.
const SHEET={width:794,height:1123,margin:40,scale:2.5};
// Place on the world map, 0 to 1 in both directions.
const worldAt=([lat,lon])=>[(lon+180)/360,(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2];
// The section of the map that shows all lines. size: pixels of the whole world, at: place on the picture.
function sheetView(lines,width,height,room){
  // In a loop: a long recording has more points than a call may have arguments.
  let [west,north,east,south]=[Infinity,Infinity,-Infinity,-Infinity];
  for(const line of lines)for(const p of line){
    const [x,y]=worldAt(p);
    west=Math.min(west,x);east=Math.max(east,x);north=Math.min(north,y);south=Math.max(south,y);
  }
  const x=(west+east)/2,y=(north+south)/2,lat=v=>Math.atan(Math.sinh(Math.PI*(1-2*v)))*180/Math.PI,lon=v=>v*360-180;
  const size=Math.min((width-2*room)/(east-west||1e-9),(height-2*room)/(south-north||1e-9),256*2**17);
  return {size,width,height,x,y,center:[lat(y),lon(x)],
    bounds:[[lat(y+height/2/size),lon(x-width/2/size)],[lat(y-height/2/size),lon(x+width/2/size)]],
    meters:40075017*Math.cos(lat(y)*Math.PI/180)/size,
    at:p=>{const [a,b]=worldAt(p);return [(a-x)*size+width/2,(b-y)*size+height/2]}};
}
// Greedy lines. A word wider than the page is cut.
function wrapText(text,width,measure){
  const lines=[''];
  for(const word of text.split(/\s+/).filter(Boolean)){
    const joined=lines.at(-1)?lines.at(-1)+' '+word:word;
    if(measure(joined)<=width){lines[lines.length-1]=joined;continue}
    if(lines.at(-1))lines.push('');
    for(const letter of word){
      if(lines.at(-1)&&measure(lines.at(-1)+letter)>width)lines.push('');
      lines[lines.length-1]+=letter;
    }
  }
  return lines;
}
// As large as two lines allow. Only what does not even fit in small letters gets an end mark.
function fitTitle(text,width,measure){
  for(const size of [33,29,25,22]){
    // Rather smaller letters than a word cut in two.
    if(size>22&&text.split(/\s+/).some(word=>measure(word,size)>width))continue;
    const lines=wrapText(text,width,t=>measure(t,size));
    if(lines.length<=2)return {size,lines};
    if(size>22)continue;
    let last=lines[1];
    while(measure(last+'…',size)>width)last=last.slice(0,-1);
    return {size,lines:[lines[0],last.trimEnd()+'…']};
  }
}
// The longest round distance that is not wider than the given room.
const roundStep=most=>{const ten=10**Math.floor(Math.log10(most));return [5,2,1].find(n=>n*ten<=most*(1+1e-9))*ten};
// Heights with a line: round, and at most five.
function levels(low,high){
  const step=[5,10,20,50,100,200,500,1000,2000].find(s=>Math.floor(high/s)-Math.ceil(low/s)<5)||5000,out=[];
  for(let h=Math.ceil(low/step)*step;h<=high;h+=step)out.push(h);
  return out;
}
// Stones that would cover something move aside. The first free place wins, without one they stay.
function spread(places,taken,size){
  const placed=[...taken];
  return places.map(at=>{
    const free=p=>placed.every(q=>Math.hypot(p[0]-q[0],p[1]-q[1])>=size);
    const around=[1,1.5].flatMap(far=>Array.from({length:8},(_,i)=>[at[0]+Math.sin(i*Math.PI/4)*size*far,at[1]-Math.cos(i*Math.PI/4)*size*far]));
    const to=[at,...around].find(free)||at;
    placed.push(to);
    return {at,to};
  });
}
// Smallest PDF that shows one JPEG on a whole A4 page. title and text are for the file's properties and for screen readers.
// link: an address and its place on the page, [left, top, width, height] in CSS pixels.
function toPdf(jpeg,width,height,{title,text,language,link=null}){
  const bytes=t=>Uint8Array.from(t,c=>c.charCodeAt(0));
  const literal=t=>String(t).replace(/[\\()]/g,'\\$&');
  const words=t=>'<FEFF'+Array.from({length:t.length},(_,i)=>t.charCodeAt(i).toString(16).padStart(4,'0')).join('')+'>';
  const content='/Figure <</MCID 0>> BDC q 595.28 0 0 841.89 0 0 cm /Page Do Q EMC';
  const [x,y,w,h]=link?.box.map(v=>v*595.28/SHEET.width)||[];
  const objects=[
    `<</Type/Catalog/Pages 2 0 R/Lang(${literal(language)})/MarkInfo<</Marked true>>/StructTreeRoot 7 0 R/ViewerPreferences<</DisplayDocTitle true>>>>`,
    '<</Type/Pages/Kids[3 0 R]/Count 1>>',
    '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</Page 4 0 R>>>>/Contents 5 0 R/StructParents 0/Tabs/S'+(link?'/Annots[9 0 R]':'')+'>>',
    [`<</Type/XObject/Subtype/Image/Width ${width}/Height ${height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpeg.length}>>\nstream\n`,jpeg,'\nendstream'],
    `<</Length ${content.length}>>\nstream\n${content}\nendstream`,
    `<</Title${words(title)}/Subject${words(text)}/Creator(MissingMile)>>`,
    `<</Type/StructTreeRoot/K[8 0 R${link?' 10 0 R':''}]/ParentTree<</Nums[0[8 0 R]${link?'1 10 0 R':''}]>>>>`,
    `<</Type/StructElem/S/Figure/P 7 0 R/Pg 3 0 R/K 0/Alt${words(title+'. '+text)}>>`,
    ...link?[
      `<</Type/Annot/Subtype/Link/Rect[${[x,841.89-y-h,x+w,841.89-y].map(v=>v.toFixed(2)).join(' ')}]/Border[0 0 0]/F 4/StructParent 1/Contents${words(link.label)}/A<</S/URI/URI(${literal(link.url)})>>>>`,
      `<</Type/StructElem/S/Link/P 7 0 R/Pg 3 0 R/K<</Type/OBJR/Obj 9 0 R>>/Alt${words(link.label)}>>`
    ]:[]
  ];
  const out=[],starts=[];
  let length=0;
  const add=part=>{const b=typeof part==='string'?bytes(part):part;out.push(b);length+=b.length};
  add('%PDF-1.7\n%\u00e2\u00e3\u00cf\u00d3\n');
  objects.forEach((o,i)=>{starts.push(length);add(i+1+' 0 obj\n');[o].flat().forEach(add);add('\nendobj\n')});
  const index=length;
  add(`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`+starts.map(s=>String(s).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size ${objects.length+1}/Root 1 0 R/Info 6 0 R>>\nstartxref\n${index}\n%%EOF\n`);
  return out;
}
// What stands on the page besides the map. times: one per point, or null for a route without times.
function sheetFacts(track,times){
  const {along,breaks}=track,open=track.parts.filter(p=>p.gap&&!p.rest).length,total=along.at(-1),locale=language!=='en'?language:units==='mi'?'en-US':'en-GB';
  const day=t=>new Intl.DateTimeFormat(locale,{dateStyle:times?'full':'long'}).format(t),time=t=>new Intl.DateTimeFormat(locale,{timeStyle:'short'}).format(t);
  const facts=[[say`Länge`,far(total)]],notes=[];
  let kind,when;
  if(times){
    // A place may have two times: its own, and the one when the way went on.
    const rest=track.timed?pauses():new Map(),start=times[0]+track.shift,end=times.at(-1)+track.shift;
    let still=[...rest.values()].reduce((sum,ms)=>sum+(ms||0),0);
    for(const i of breaks)still+=times[i]-times[i-1];
    const moving=end-start-still,sport=track.timed?originalText('type').toLowerCase():$('sport').value,walk=/hik|walk/.test(sport);
    kind=!track.timed?(walk?say`Wanderung`:say`Lauf`):walk?say`Aufgezeichnete Wanderung`:!sport||/run/.test(sport)?say`Aufgezeichneter Lauf`:say`Aufzeichnung`;
    when=day(start)===day(end)?say`${day(start)}, ${time(start)} bis ${time(end)} Uhr`:say`${day(start)}, ${time(start)} Uhr bis ${day(end)}, ${time(end)} Uhr`;
    if(moving>0&&total>0)facts.push([say`Dauer`,formatDuration(moving)+(moving<3600000?' min':' h')],[say`Tempo`,pace(moving,total)]);
    // Recorded and added must stay apart, also on paper.
    const added=!track.timed?0:track.parts.flatMap(strokes).filter(s=>s.kind==='added'||s.kind==='free').reduce((sum,{line})=>sum+line.reduce((m,p,i)=>i?m+map.distance(line[i-1],p):0,0),0);
    if(added>=1)notes.push(say`${far(added)} ergänzt`);
    if(still>=60000)notes.push(say`Dauer ohne ${formatDuration(still)+(still<3600000?' min':' h')} Unterbrechung`);
    if(!track.timed)notes.push(say`Zeiten von Hand eingetragen`);
  }else{
    kind=original?say`Strecke`:say`Geplante Strecke`;
    when=say`Erstellt am ${day(Date.now())}`;
  }
  if(open)notes.push(open===1?say`1 Lücke, gestrichelt`:say`${open} Lücken, gestrichelt`);
  return {kind,when,notes,facts};
}
// Heights as in the profile below the map. null if some are missing and were not asked for.
async function sheetProfile(track,calculate){
  const {points,along,breaks}=track,profile=profilePoints(points,along,breaks,points.map(measuredHeight)),needed=lacking(profile.measured),terrain=[];
  if(needed.length&&!calculate)return null;
  try{if(needed.length)(await terrainHeights(needed.map(i=>profile.points[i]))).forEach((h,k)=>{terrain[needed[k]]=h})}
  catch{return null}
  profile.heights=fillHeights(profile.along,profile.measured,terrain,profile.breaks);
  profile.climb=climb(profile.heights,profile.breaks);
  profile.calculated=!needed.length?'':profile.measured.every(h=>h===null)?'all':'some';
  return profile;
}
const blank=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
// Map images around the view, toned like on the screen (style.css). Returns null if there is nothing to see: none of them came, or they are all white, as the aerial images beyond their area.
async function sheetTiles(view,{address,least=0,most,finer,referrer,tone:[saturate,brighten,contrast]}){
  const k=SHEET.scale,z=Math.max(least,Math.min(most,Math.round(Math.log2(view.size/256)+finer))),n=2**z,edge=view.size/n;
  const left=view.x*view.size-view.width/2,top=view.y*view.size-view.height/2,jobs=[];
  for(let x=Math.floor(left/edge);x*edge<left+view.width;x++)for(let y=Math.max(0,Math.floor(top/edge));y<n&&y*edge<top+view.height;y++){
    jobs.push(new Promise(done=>{
      const image=new Image();
      image.crossOrigin='anonymous';image.referrerPolicy=referrer;
      image.onload=()=>done({image,x,y});image.onerror=()=>done(null);
      setTimeout(done,20000,null);
      image.src=address(z,(x%n+n)%n,y);
    }));
  }
  const tiles=(await Promise.all(jobs)).filter(Boolean);
  if(!tiles.length)return null;
  const canvas=blank(Math.round(view.width*k),Math.round(view.height*k)),c=canvas.getContext('2d',{willReadFrequently:true});
  // Edges on whole pixels, or fine lines would show between the images.
  const px=v=>Math.round(v*k);
  for(const {image,x,y} of tiles){
    const [a,b]=[px(x*edge-left),px(y*edge-top)];
    c.drawImage(image,a,b,px((x+1)*edge-left)-a,px((y+1)*edge-top)-b);
  }
  const data=c.getImageData(0,0,canvas.width,canvas.height),d=data.data;
  let seen=false;
  for(let i=0;i<d.length;i+=4){
    seen||=d[i+3]>0&&Math.min(d[i],d[i+1],d[i+2])<250;
    const grey=.213*d[i]+.715*d[i+1]+.072*d[i+2];
    for(let j=i;j<i+3;j++)d[j]=((grey+(d[j]-grey)*saturate)*brighten-127.5)*contrast+127.5;
  }
  if(!seen){freeCanvas(canvas);return null}
  c.putImageData(data,0,0);
  return {canvas,complete:tiles.length===jobs.length};
}
const OSM_TILES={address:(z,x,y)=>`https://tile.openstreetmap.org/${z}/${x}/${y}.png`,most:19,finer:.4,referrer:'strict-origin-when-cross-origin',tone:[.55,1.06,.85]};
const aerialTiles=area=>({address:(z,x,y)=>aerialTile(area,z,x,y),least:AERIALS[area].least,most:AERIALS[area].most||AERIAL_MOST,finer:1,referrer:'no-referrer',tone:[.45,1.12,.8]});
// The area in the middle of the way. None if the way is so long that the images would be far too many or show several areas.
async function sheetArea(view){
  try{await loadBorders()}catch{return null}
  const area=areaAt(aerialBorders,...view.center),zoom=Math.log2(view.size/256);
  return area&&zoom>=Math.max(AERIAL_FROM,(AERIALS[area].least||0)-1)-.5?area:null;
}
const freeCanvas=canvas=>{if(canvas)canvas.width=canvas.height=0};
// The whole page. Throws if there is no map to draw.
// code: what trackCode in share.js gives, or null. It never costs the map any room: beside the profile, or without one beside the name.
async function drawSheet({track,times,name,calculate,code=null,aerial=null,ownMap=true}){
  const {width:W,height:H,margin:M,scale:K}=SHEET,inner=W-2*M,INK='#20242f',SOFT='#5a6170',LINE='#d9d7d2',PINK='#d6006e';
  const {kind,when,notes,facts}=sheetFacts(track,times),profile=await sheetProfile(track,calculate);
  // Whole pixels for every cell, or a camera would see blurred edges.
  const cells=code?.cells,CODE=CODE_PIXELS/K,beside=inner-CODE-24,cell=cells&&Math.min(8,Math.floor(CODE_PIXELS/cells.length))/K;
  const head=cells&&!profile?beside:inner;
  let link=null;
  const sheet=blank(Math.round(W*K),Math.round(H*K)),c=sheet.getContext('2d');
  const font=(size,weight=400)=>{c.font=weight+' '+size+'px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif'};
  const write=(text,x,y,size,{weight=400,color=INK,align='left'}={})=>{font(size,weight);c.fillStyle=color;c.textAlign=align;c.fillText(text,x,y);return c.measureText(text).width};
  const measure=(text,size,weight=400)=>{font(size,weight);return c.measureText(text).width};
  const rule=(y,thick)=>{c.fillStyle=INK;c.fillRect(M,y,head,thick)};
  c.scale(K,K);
  c.fillStyle='white';c.fillRect(0,0,W,H);
  // Logo, name and address.
  const [bow,dot]=[...document.querySelectorAll('.brand path')].map(p=>new Path2D(p.getAttribute('d')));
  c.save();c.translate(M,M-4);c.scale(.36,.36);
  c.strokeStyle=INK;c.lineWidth=14.5;c.lineCap=c.lineJoin='round';c.stroke(bow);c.fillStyle=PINK;c.fill(dot);
  c.restore();
  write('MissingMile',M+44,M+22,19,{weight:700});
  write(location.host,W-M,M+21,13,{color:SOFT,align:'right'});
  // Name and what kind of track it is.
  const bold=(t,size)=>measure(t,size,700),whole=fitTitle(name,inner,bold),narrow=fitTitle(name,head,bold),tallness=t=>t.lines.length*t.size;
  // Beside the code a name gets smaller letters instead of one more line, which the map would have to pay for.
  const title=tallness(narrow)<=tallness(whole)?narrow:{lines:whole.lines,size:whole.size*head/inner};
  let y=M+52+Math.max(0,tallness(whole)-tallness(title))*1.12;
  for(const line of title.lines){y+=title.size*1.12;write(line,M,y,title.size,{weight:700})}
  y+=31;
  const label=measure(kind,14.5,600)+18;
  c.fillStyle='#ffd3e6';c.beginPath();c.roundRect(M,y-18,label,26,7);c.fill();
  write(kind,M+9,y,14.5,{weight:600});
  const size=Math.min(14.5,14.5*(head-label-10)/measure(when,14.5,600));
  write(when,M+label+10,y,size,{weight:600});
  for(const line of notes.length?wrapText(notes.join(' · '),head,t=>measure(t,13)):[]){y+=22;write(line,M,y,13,{color:SOFT})}
  // Key figures in one row, whatever the unit.
  if(profile){
    const about=profile.calculated?say`ca.`+' ':'',top=profile.heights.reduce((a,b)=>Math.max(a,b));
    facts.push([say`Bergauf`,about+height(profile.climb.up)],[say`Bergab`,about+height(profile.climb.down)],[say`Höchster Punkt`,about+height(Math.round(top))]);
  }
  y+=18;rule(y,2);
  const wide=big=>facts.map(([a,b])=>Math.max(measure(a,12),measure(b,big,700)));
  let big=20;
  while(big>12&&wide(big).reduce((a,b)=>a+b)+14*(facts.length-1)>head)big-=.5;
  const widths=wide(big),space=Math.min(60,(head-widths.reduce((a,b)=>a+b))/Math.max(1,facts.length-1));
  facts.reduce((x,[a,b],i)=>{write(a,x,y+22,12,{color:SOFT});write(b,x,y+46,big,{weight:700});return x+widths[i]+space},M);
  y+=60;rule(y,1);
  if(cells&&!profile)drawCode(M+37);
  // From below: credits, then the profile. The map gets all the rest.
  const lines=[track.parts.flatMap(p=>p.gap&&p.rest?[]:[p.line])].flat(),top=y+16;
  const credits=[say`Karte: © OpenStreetMap-Mitwirkende (openstreetmap.org/copyright)`],PROFILE=160;
  let low=H-M+6;
  const rough=sheetView(lines,inner,400,46),within=(a,b)=>a[0][0]>=b[0][0]&&a[0][1]>=b[0][1]&&a[1][0]<=b[1][0]&&a[1][1]<=b[1][1];
  const area=aerial&&await sheetArea(rough);
  if(!area)aerial=null;
  // A little more room than the final view, as its height is not known yet.
  const own=ownMap&&openFireMap&&within(sheetView(lines,inner,700,46).bounds,openFireMap.bounds)&&within(rough.bounds,openFireMap.bounds);
  if(own)credits[0]+=', OpenFireMap, © Protomaps';
  if(aerial)credits.push(area!=='BY'?say`Luftbild: ${aerialSource(area)}, Farben verändert`:say`Luftbild: © Datenquellen: Bayerische Vermessungsverwaltung, Europäische Union, enthält Copernicus Sentinel-2 Daten 2018, verarbeitet durch das Bundesamt für Kartographie und Geodäsie (BKG), CC BY 4.0, Farben verändert`);
  if(profile?.calculated)credits.push((profile.calculated==='all'?say`Höhen berechnet`:say`Höhen teilweise berechnet`)+': Mapzen Terrain Tiles (Copernicus EU-DEM, © offene Daten Österreichs DGM, USGS SRTM)');
  if(code&&!cells)credits.push(say`Ohne QR-Code: Die Strecke ist dafür zu lang.`);
  const rows=width=>credits.flatMap(t=>wrapText(t,width,s=>measure(s,10))),wideRows=rows(inner).length,small=rows(cells&&profile?beside:inner);
  small.toReversed().forEach((line,i)=>write(line,M,low-i*13.5,10,{color:SOFT}));
  low-=small.length*13.5+8;
  if(profile){
    // Beside the code the credits may need more lines. The profile gives them the room, not the map.
    const tall=PROFILE-(small.length-wideRows)*13.5,at=low-tall;
    drawProfile(at,cells?beside:inner,tall-55);
    if(cells)drawCode(at);
    low=at-12;
  }
  const view=sheetView(lines,inner,low-top,46);
  // The map itself.
  const land=aerial?1-aerial.strength/100:1;
  const photo=aerial&&await sheetTiles(view,aerialTiles(area));
  if(aerial&&!photo){freeCanvas(sheet);return drawSheet({track,times,name,calculate,code,ownMap})}
  let ground=null;
  try{if(own)ground=await (await module()).drawOpenFireMap({...view,land,ratio:K})}
  catch(e){
    // Once more with the replacement, as its credit differs.
    console.info('Blatt ohne OpenFireMap:',e.message);
    freeCanvas(sheet);freeCanvas(photo?.canvas);
    return drawSheet({track,times,name,calculate,code,aerial,ownMap:false});
  }
  if(!ground){
    const tiles=await sheetTiles(view,OSM_TILES);
    if(!tiles?.complete){freeCanvas(sheet);freeCanvas(photo?.canvas);throw Error('Karte fehlt')}
    ground=tiles.canvas;
  }
  c.save();
  c.beginPath();c.roundRect(M,top,inner,view.height,10);c.clip();
  c.fillStyle='#f3f0ea';c.fillRect(M,top,inner,view.height);
  if(photo)c.drawImage(photo.canvas,M,top,inner,view.height);
  c.globalAlpha=own?1:Math.max(.3,land);
  c.drawImage(ground,M,top,inner,view.height);
  c.globalAlpha=1;
  freeCanvas(ground);freeCanvas(photo?.canvas);
  c.translate(M,top);
  drawTrack(view);
  c.restore();
  c.strokeStyle='#c9c7c2';c.lineWidth=1;c.beginPath();c.roundRect(M,top,inner,view.height,10);c.stroke();
  return {canvas:sheet,link,map:view.height,text:[kind,when,...notes,...facts.map(f=>f.join(': ')),...link?[link.label]:[],...credits].join('. ')};

  // At the right edge. The white page around it is the quiet zone, four cells wide.
  function drawCode(top){
    const side=cells.length*cell,left=Math.round((W-M-CODE+(CODE-side)/2)*K)/K,y=Math.round(top*K)/K,label=say`Strecke am Handy öffnen`;
    c.fillStyle='black';
    cells.forEach((row,j)=>row.forEach((dark,i)=>{if(dark)c.fillRect(left+i*cell,y+j*cell,cell,cell)}));
    write(label,W-M-CODE/2,y+side+4*cell+9,11,{weight:600,align:'center'});
    link={url:code.url,label,box:[left,y,side,side]};
  }

  function drawTrack({at,meters,width,height}){
    const path=line=>{const p=new Path2D();line.forEach((q,i)=>p[i?'lineTo':'moveTo'](...at(q)));return p};
    const ways=[],gaps=[];
    for(const p of track.parts)if(!p.gap)ways.push(path(p.line));else if(!p.rest)gaps.push(path(p.line));
    const stroke=(list,color,thick,dash=[])=>{c.strokeStyle=color;c.lineWidth=thick;c.setLineDash(dash);list.forEach(p=>c.stroke(p));c.setLineDash([])};
    c.lineCap=c.lineJoin='round';
    // An open gap is no way: thin, grey and dotted, as on the screen.
    stroke(gaps,'white',6);stroke(gaps,SOFT,2.6,[2,8]);
    stroke(ways,'white',8);stroke(ways,PINK,4.6);
    const disc=([x,y],r,fill,ring,edge)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=fill;c.fill();c.strokeStyle=ring;c.lineWidth=edge;c.stroke()};
    // Where start and finish meet, both stay visible side by side.
    let from=at(track.points[0]),to=at(track.points.at(-1));
    if(Math.hypot(from[0]-to[0],from[1]-to[1])<24){const x=(from[0]+to[0])/2,y=(from[1]+to[1])/2;from=[x-12.5,y];to=[x+12.5,y]}
    const every=[1,2,5,10,20,50].find(s=>s*perUnit()/meters>=28)||100;
    const stones=stonePlaces(track.parts,perUnit(),map.distance.bind(map)).map((p,i)=>({p,n:i+1})).filter(({n})=>n%every===0);
    const laid=spread(stones.map(s=>at(s.p)),[from,to],23);
    c.strokeStyle=INK;c.lineWidth=1.5;
    for(const {at:a,to:b} of laid)if(a!==b){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
    laid.forEach(({to:[x,y]},i)=>{disc([x,y],10,'white',INK,1.8);write(String(stones[i].n),x,y+3.8,stones[i].n>99?9:11,{weight:700,align:'center'})});
    disc(from,11.5,'#1d6b4f','white',2.5);disc(to,11.5,'#b3261e','white',2.5);
    c.fillStyle='white';
    c.beginPath();c.moveTo(from[0]-3.5,from[1]-5);c.lineTo(from[0]+5.5,from[1]);c.lineTo(from[0]-3.5,from[1]+5);c.fill();
    c.fillRect(to[0]-4.2,to[1]-4.2,8.4,8.4);
    // North and scale. The room around the track keeps their corners free.
    const plate=(x,y,w,h)=>{c.fillStyle='#ffffffe0';c.beginPath();c.roundRect(x,y,w,h,6);c.fill()};
    plate(width-38,8,30,36);
    c.fillStyle=INK;c.beginPath();c.moveTo(width-23,12);c.lineTo(width-17,27);c.lineTo(width-23,23.5);c.lineTo(width-29,27);c.fill();
    write('N',width-23,40,12,{weight:700,align:'center'});
    const most=130*meters,mile=units==='mi',large=mile?most>=MILE*.5:most>=1000,unit=large?perUnit():mile?FOOT:1,step=roundStep(most/unit),long=step*unit/meters;
    plate(8,height-38,long+20,30);
    write(step.toLocaleString(language)+' '+(large?units:mile?'ft':'m'),18+long/2,height-21,11,{weight:600,align:'center'});
    c.strokeStyle=INK;c.lineWidth=1.8;c.lineCap='butt';c.lineJoin='miter';
    c.beginPath();c.moveTo(18,height-20);c.lineTo(18,height-14);c.lineTo(18+long,height-14);c.lineTo(18+long,height-20);c.stroke();
  }
  function drawProfile(top,room,tall){
    const head=write(say`Höhenprofil`,M,top+12,14,{weight:700}),mile=units==='mi',unit=mile?FOOT:1,left=M+36,width=room-36,base=top+30;
    write(mile?say`in Fuß über dem Meer, unten Meilen`:say`in Metern über dem Meer, unten Kilometer`,M+head+7,top+12,13,{color:SOFT});
    const {line,area,level,bottom,summit}=profileShape(profile,width,tall),total=profile.along.at(-1)||1;
    c.save();c.translate(left,base);
    c.fillStyle='#ffd3e6';c.fill(new Path2D(area));
    c.strokeStyle=LINE;c.lineWidth=1;
    for(const h of levels(bottom/unit,summit/unit)){
      const at=level(h*unit);
      c.beginPath();c.moveTo(0,at);c.lineTo(width,at);c.stroke();
      write(String(h),-7,at+4,11,{color:SOFT,align:'right'});
    }
    const numbered=new Set(milestones(total,perUnit(),width/36));
    c.strokeStyle='#5a617055';
    for(const n of milestones(total,perUnit(),width/3)){
      const x=n*perUnit()/total*width;
      c.beginPath();c.moveTo(x,0);c.lineTo(x,tall);c.stroke();
      if(numbered.has(n)&&width-x>52)write(String(n),x,tall+16,11,{color:SOFT,align:'center'});
    }
    write('0',0,tall+16,11,{color:SOFT,align:'center'});
    write(far(total),width,tall+16,11,{color:SOFT,align:'right'});
    c.strokeStyle=INK;c.lineWidth=1;c.beginPath();c.moveTo(0,tall);c.lineTo(width,tall);c.stroke();
    c.strokeStyle=PINK;c.lineWidth=2.2;c.lineJoin='round';c.stroke(new Path2D(line));
    c.restore();
  }
}
// The finished file. The canvas is given back at once, a phone has little memory.
async function sheetFile(kind,{canvas,text,link},title,filename){
  const picture=(type,quality)=>new Promise((done,fail)=>canvas.toBlob(b=>b?done(b):fail(Error('Kein Bild')),type,quality));
  const {width,height}=canvas;
  let content;
  if(kind==='png')content=[await picture('image/png')];
  else content=toPdf(new Uint8Array(await (await picture('image/jpeg',.92)).arrayBuffer()),width,height,{title,text,language,link});
  freeCanvas(canvas);
  return new File(content,filename,{type:FORMATS[kind].type});
}
