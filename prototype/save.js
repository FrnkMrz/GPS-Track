// Save dialog. A course has no times, an activity asks only for the times that are missing.
const GPX='http://www.topografix.com/GPX/1/1';
const two=n=>String(n).padStart(2,'0');
const clock=(time,seconds=true)=>{const d=new Date(time);return two(d.getHours())+':'+two(d.getMinutes())+(seconds?':'+two(d.getSeconds()):'')};
let track=null;
// Points in walking order. A stop at one place has several recorded points, all of them stay.
function collect(){
  const points=parts.flatMap((p,i)=>i?p.line.slice(1):p.line).filter((p,i,a)=>!i||recorded.has(p)||distance(p,a[i-1])>0);
  const along=[0];
  for(let i=1;i<points.length;i++)along.push(along[i-1]+map.distance(points[i-1],points[i]));
  const times=points.map(p=>recorded.get(p)?.time??null);
  const first=times.findIndex(t=>t!==null),last=times.findLastIndex(t=>t!==null);
  // Even one measured time is fixed. It only says nothing about the pace.
  const timed=first>=0;
  return {points,along,times,first,last,timed,
    conflict:timed&&!fillTimes(along,times),
    front:timed?along[first]:0,back:timed?along.at(-1)-along[last]:0,before:0,after:0};
}
const chosen=()=>new FormData($('saveForm')).get('kind');
// Start and end of a new activity in local time. An end before the start is on the next day.
function newRange(){
  const date=$('date').value,from=$('startTime').value,to=$('endTime').value;
  if(!date||!from||!to)return null;
  const [y,m,d]=date.split('-').map(Number),start=new Date(y,m-1,d,...from.split(':').map(Number)).getTime();
  const end=start+timeTo(start,to,1);
  return {start,end,overnight:new Date(end).getDate()!==new Date(start).getDate()};
}
// The complete list of times, or null while something is missing.
function allTimes(){
  const {along,times,timed,conflict,before,after}=track;
  if(timed)return conflict||before===null||after===null?null:fillTimes(along,times,before,after);
  const range=newRange();
  if(!range||range.end<=range.start)return null;
  return fillTimes(along,along.map((_,i)=>i?i===along.length-1?range.end:null:range.start));
}
function update(){
  const {points,along,times,first,last,timed,conflict,front,back}=track,activity=chosen()==='activity';
  const facts=[],pace=(ms,m)=>formatDuration(ms/m*1000)+' min/km';
  let note='',error='';
  $('newTimes').hidden=!activity||timed;
  $('before').hidden=!activity||conflict||front<1;
  $('after').hidden=!activity||conflict||back<1;
  if(!activity){
    facts.push(['Länge',km(along.at(-1))+' km']);
    note=original?'Gespeichert wird nur der Weg, ohne Zeiten, Höhen und Sensorwerte. Deine geöffnete Datei bleibt unverändert.':'Die Datei enthält keine Zeiten.';
  }else if(timed){
    const span=times[last]-times[first],length=along[last]-along[first];
    const end=(name,point,m)=>{const own=recorded.has(point);facts.push([name+(own?' ohne Zeit':' ergänzt'),km(m)+' km',own?'recorded':'added'])};
    facts.push(first===last?['Gemessene Zeit',clock(times[first]),'recorded']:['Aufgezeichnet',km(length)+' km · '+clock(times[first],false)+' bis '+clock(times[last],false),'recorded']);
    if(front>=1)end('Vorn',points[0],front);
    if(back>=1)end('Hinten',points.at(-1),back);
    if(conflict)error='Die Zeiten der Aufzeichnung laufen rückwärts. Speichern ist nur als Strecke möglich.';
    else if(track.before===null||track.after===null)error='Trage die Dauer als Minuten und Sekunden ein, zum Beispiel 5:09.';
    else if(front>=1||back>=1)note=(span>0&&length>0?'Vorschlag nach deinem Tempo ('+pace(span,length)+'), du kannst ihn ändern. ':'')+'Die aufgezeichneten Zeiten bleiben unverändert. Ergänzte Punkte bekommen weder Höhe noch Puls.';
    else note='Die aufgezeichneten Zeiten bleiben unverändert.';
  }else{
    const range=newRange();
    facts.push(['Länge',km(along.at(-1))+' km']);
    if(!range)error='Trage Datum, Start und Ende ein.';
    else if(range.end<=range.start)error='Start und Ende sind gleich.';
    else{
      const time=range.end-range.start;
      facts.push(['Dauer',formatDuration(time)+(time<3600000?' min':' h')],['Tempo',pace(time,along.at(-1))]);
      note=(range.overnight?'Das Ende liegt am nächsten Tag. ':'')+(time/along.at(-1)<150?'Das wäre sehr schnell. Stimmen die Zeiten? ':'')+'Die Zeiten werden gleichmäßig auf die Strecke verteilt.';
    }
  }
  $('facts').replaceChildren(...facts.map(([label,value,kind])=>{
    const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=label;dd.textContent=value;if(kind)dt.className=kind;
    row.append(dt,dd);return row;
  }));
  // Untouched fields are not an error yet, only something still to do.
  $('saveNote').textContent=error||note;
  $('saveNote').className=error&&(timed||$('startTime').value&&$('endTime').value)?'error':'';
  $('download').disabled=!!error;
}
function showEnds(except){
  const {times,first,last,before,after}=track,set=(id,value)=>{if(id!==except)$(id).value=value};
  set('beforeTime',before===null?'':formatDuration(before));
  set('afterTime',after===null?'':formatDuration(after));
  set('newStart',before===null?'':clock(times[first]-before));
  set('newEnd',after===null?'':clock(times[last]+after));
}
// Duration and clock time of an added end describe the same thing, so each follows the other.
function bindEnd(key,durationId,clockId,from){
  $(durationId).oninput=()=>{track[key]=parseDuration($(durationId).value);showEnds(durationId);update()};
  $(clockId).oninput=()=>{
    const text=$(clockId).value;
    // The fields show whole seconds.
    track[key]=text?timeTo(Math.floor(from()/1000)*1000,text,key==='before'?-1:1):null;
    showEnds(clockId);update();
  };
}
bindEnd('before','beforeTime','newStart',()=>track.times[track.first]);
bindEnd('after','afterTime','newEnd',()=>track.times[track.last]);
// GPX 1.0 has the same values under another namespace. What GPX 1.1 does not know, such as speed, moves to the extensions.
const POINT_TAGS='ele time magvar geoidheight name cmt desc src link sym type fix sat hdop vdop pdop ageofdgpsdata dgpsid'.split(' ');
function toGpx11(source,doc){
  const point=doc.createElementNS(GPX,'trkpt');
  for(const a of ['lat','lon'])point.setAttribute(a,source.getAttribute(a));
  const own=[...source.children].filter(c=>c.namespaceURI===source.namespaceURI);
  const known=c=>own.includes(c)&&POINT_TAGS.includes(c.localName)&&!c.children.length;
  for(const tag of POINT_TAGS)for(const c of own.filter(c=>c.localName===tag&&known(c))){
    const copy=doc.createElementNS(GPX,tag);
    copy.textContent=c.textContent;point.append(copy);
  }
  const rest=[...source.children].filter(c=>!known(c));
  if(rest.length){
    const extensions=point.appendChild(doc.createElementNS(GPX,'extensions'));
    for(const c of rest)extensions.append(doc.importNode(c,true));
  }
  return point;
}
// Recorded points keep their original element with height and sensor values. The rest gets position and time only.
function buildGpx(times,name){
  const doc=document.implementation.createDocument(GPX,'gpx'),root=doc.documentElement;
  const add=(parent,tag,text)=>{const e=doc.createElementNS(GPX,tag);if(text!==undefined)e.textContent=text;return parent.appendChild(e)};
  root.setAttribute('version','1.1');root.setAttribute('creator','MissingMile');
  if(times&&original)for(const a of original.attributes)if(a.prefix==='xmlns')root.setAttributeNS('http://www.w3.org/2000/xmlns/',a.name,a.value);
  const trk=add(root,'trk');
  add(trk,'name',name);
  const type=!times?null:track.timed?originalText('type'):$('sport').value;
  if(type)add(trk,'type',type);
  const segment=add(trk,'trkseg');
  track.points.forEach((p,i)=>{
    const iso=times&&new Date(Math.round(times[i])).toISOString().replace('.000Z','Z'),source=times&&recorded.get(p)?.node;
    if(source){
      const copy=segment.appendChild(source.namespaceURI===GPX?doc.importNode(source,true):toGpx11(source,doc));
      if(track.timed&&track.times[i]!==null)return;
      const own=tag=>[...copy.children].find(c=>c.localName===tag);
      own('time')?.remove();
      const time=doc.createElementNS(GPX,'time'),ele=own('ele');
      time.textContent=iso;
      copy.insertBefore(time,ele?ele.nextSibling:copy.firstChild);
      return;
    }
    const point=add(segment,'trkpt');
    point.setAttribute('lat',p[0]);point.setAttribute('lon',p[1]);
    if(iso)add(point,'time',iso);
  });
  return '<?xml version="1.0" encoding="UTF-8"?>\n'+new XMLSerializer().serializeToString(doc);
}
const originalText=tag=>[...(original?.getElementsByTagNameNS('*','trkseg')[0]?.parentNode.children||[])].find(c=>c.localName===tag)?.textContent.trim()||'';
$('save').onclick=()=>{
  track=collect();
  const {times,along,first,last,timed,conflict,front,back}=track,length=along[last]-along[first];
  const speed=timed&&length>0?(times[last]-times[first])/length:0;
  track.before=front<1?0:speed>0?Math.round(front*speed/1000)*1000:null;
  track.after=back<1?0:speed>0?Math.round(back*speed/1000)*1000:null;
  if(timed)showEnds();
  const today=new Date();
  $('date').value||=today.getFullYear()+'-'+two(today.getMonth()+1)+'-'+two(today.getDate());
  $('trackName').value=savedName?.root===original&&savedName.name||originalText('name').slice(0,80)||'Strecke';
  $('saveForm').elements.kind.value=timed&&!conflict?'activity':'course';
  update();
  $('saveDialog').showModal();
};
let savedName=null;
$('saveForm').oninput=update;
$('cancelSave').onclick=()=>$('saveDialog').close();
$('saveForm').onsubmit=e=>{
  e.preventDefault();
  const activity=chosen()==='activity',times=activity?allTimes():null;
  if(activity&&!times)return update();
  // Control characters are not allowed in XML, slashes and the like not in file names.
  const name=$('trackName').value.replace(/[\u0000-\u001f\ufffe\uffff]/g,'').trim()||'Strecke';
  savedName={root:original,name};
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([buildGpx(times,name)],{type:'application/gpx+xml'}));
  a.download=(name.replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'strecke')+'.gpx';
  a.click();dirty=false;
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  $('saveDialog').close();
  $('hint').textContent=(activity?'Aktivität':'Strecke')+' heruntergeladen. Du kannst weiter bearbeiten.';
};
