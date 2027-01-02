// Save dialog. A course has no times, an activity asks only for the times that are missing.
const two=n=>String(n).padStart(2,'0');
const clock=(time,seconds=true)=>{const d=new Date(time);return two(d.getHours())+':'+two(d.getMinutes())+(seconds?':'+two(d.getSeconds()):'')};
let track=null;
// Faster than any runner. A point set to another place by hand cannot have been reached at its old time then.
const TOO_FAST=8;
// A straight line this long would look like a pause of the watch when the file is opened again.
const LONG_STEP=75;
// Such times are dropped, together with those of the bends beside it. They get a share by distance like every drawn point.
function plausibleTimes(points,along,breaks){
  const entries=points.map(p=>recorded.get(p)),times=entries.map(e=>e?.time??null);
  const own=i=>times[i]!==null&&!entries[i].bend;
  entries.forEach((entry,i)=>{
    if(!entry?.displaced||times[i]===null)return;
    let a=i-1,b=i+1;
    while(a>=0&&!own(a))a--;
    while(b<points.length&&!own(b))b++;
    // The first and the last point have one neighbour. Without its time the point counts as added at that end.
    const left=a>=0,right=b<points.length;
    if(!left&&!right)return;
    for(let k=a+1;k<=Math.min(b,points.length-1);k++)if(breaks.has(k))return;
    const fast=(from,to)=>(along[to]-along[from])*1000>TOO_FAST*(times[to]-times[from]);
    if(!(left&&fast(a,i))&&!(right&&fast(i,b)))return;
    for(let k=a+1;k<b;k++)times[k]=null;
  });
  return times;
}
// Points in walking order. A stop at one place has several recorded points, all of them stay.
function collect(){
  // breaks: points that begin a new segment, also where the file had a straight line across a gap. filled: closed gaps.
  // joined: breaks the file did not have. A jump in the recording that nobody touched stays inside its segment.
  const points=[],breaks=new Set(),joined=new Set(),filled=[];
  const timedFile=parts.some(p=>p.line.some(q=>recorded.get(q)?.time!=null));
  const jump=p=>p.gap&&p.joined&&p.line.every(q=>recorded.has(q));
  parts.forEach((p,i)=>{
    const from=points.length-1;
    for(const q of i?p.line.slice(1):p.line){
      const before=points.at(-1);
      if(before&&(q===before||!recorded.has(q)&&distance(q,before)===0))continue;
      if(p.gap)breaks.add(points.length);
      if(jump(p))joined.add(points.length);
      const far=before&&!p.gap&&!p.source&&timedFile?distance(before,q):0;
      if(far>=LONG_STEP)for(let n=Math.ceil(far/50),k=1;k<n;k++)points.push([0,1].map(c=>before[c]+(q[c]-before[c])*k/n));
      points.push(q);
    }
    if(!p.closes)return;
    // Points set inside a gap split it into several parts.
    if(filled.at(-1)?.to===from&&!recorded.has(points[from]))filled.at(-1).to=points.length-1;
    else filled.push({from,to:points.length-1});
  });
  const along=[0];
  for(let i=1;i<points.length;i++)along.push(along[i-1]+(breaks.has(i)?0:map.distance(points[i-1],points[i])));
  const times=plausibleTimes(points,along,breaks);
  const guessed=points.filter((p,i)=>times[i]===null&&recorded.get(p)?.displaced&&recorded.get(p).time!=null).length;
  const first=times.findIndex(t=>t!==null),last=times.findLastIndex(t=>t!==null);
  // Even one measured time is fixed. It only says nothing about the pace.
  const timed=first>=0;
  const known=times.flatMap((t,i)=>t===null?[]:[i]),gaps=[];
  // Metres drawn into gaps that are still open. When these places were reached is unknown.
  let half=0;
  for(const {from,to} of filled){
    if(breaks.has(from)&&!recorded.has(points[from])||breaks.has(to+1)&&!recorded.has(points[to])){half+=along[to]-along[from];continue}
    const a=known.findLast(k=>k<=from),b=known.find(k=>k>=to);
    // a, b: the measured times around the gap. from: where it begins, that is where the pause was.
    if(a!==undefined&&b!==undefined)gaps.push({a,b,from,length:along[to]-along[from],span:along[b]-along[a],time:times[b]-times[a],pause:0});
  }
  // The pace of the recording itself, without gaps and rests between segments.
  let ownLength=0,ownTime=0;
  known.slice(1).forEach((b,i)=>{
    const a=known[i];
    if(gaps.some(g=>g.a===a))return;
    for(let k=a+1;k<=b;k++)if(breaks.has(k))return;
    ownLength+=along[b]-along[a];ownTime+=times[b]-times[a];
  });
  const open=parts.filter(p=>p.gap&&!p.rest&&!jump(p)).length,jumps=parts.filter(jump).length;
  return {draft,parts,points,along,times,first,last,timed,guessed,breaks,joined,gaps,half,open,jumps,ownLength,ownTime,
    conflict:timed&&!fillTimes(along,times),
    sensors:Object.keys(SENSORS).filter(k=>points.some(p=>recorded.get(p)?.node&&sensor(recorded.get(p).node,k)!==null)),
    heights:null,loading:false,late:{},kept:original?besides(original):'',lost:original?losses(original):[],
    // Milliseconds between the date in the file and the one chosen, null while none is chosen.
    shift:0,front:timed?along[first]:0,back:timed?along.at(-1)-along[last]:0,before:0,after:0};
}
const child=(node,tag)=>[...node?.children||[]].find(c=>c.localName===tag);
const measuredHeight=point=>heightOf(recorded.get(point));
function heightOf(entry){
  const text=child(entry?.node,'ele')?.textContent.trim();
  return text&&Number.isFinite(+text)?+text:entry?.height??null;
}
// A format without times has no activities. The choice itself stays for the other formats.
const format=()=>$('format').value,timeless=()=>!FORMATS[format()].holds.includes('time');
const onSheet=()=>!!FORMATS[format()].sheet,asLink=()=>!!FORMATS[format()].link;
const chosen=()=>timeless()?'course':new FormData($('saveForm')).get('kind');
// The kinds on offer, and with them the one of the file. The list stays short: this app is for running and hiking.
const sportNames=()=>({running:say`Laufen`,trail_running:say`Trailrunning`,walking:say`Gehen`,hiking:say`Wandern`});
const otherSports=()=>({cycling:say`Radfahren`,road_biking:say`Rennrad`,mountain_biking:say`Mountainbike`,gravel_cycling:say`Gravelbike`,cross_country_skiing:say`Langlauf`,snowshoeing:say`Schneeschuhwandern`,inline_skating:say`Inlineskaten`,swimming:say`Schwimmen`});
function offerSports(chosen){
  const own=sportKey(originalText('type')),names=sportNames(),list=Object.entries(names);
  // Nothing is made up: a recording that does not say what it was keeps saying nothing until somebody chooses.
  if(track.timed&&!own)list.unshift(['',say`Nicht angegeben`]);
  if(own&&!Object.hasOwn(names,own)){
    const others=otherSports(),word=own.replaceAll('_',' ').trim().slice(0,40)||own;
    list.unshift([own,Object.hasOwn(others,own)?others[own]:word[0].toUpperCase()+word.slice(1)]);
  }
  $('sport').replaceChildren(...list.map(([value,name])=>new Option(name,value)));
  $('sport').value=chosen??own;
  if($('sport').selectedIndex<0)$('sport').selectedIndex=0;
}
// What goes into the file. Untouched it is written exactly as it was. A drawn course has no sport, nobody was asked for one.
function sportFor(activity){
  const own=originalText('type'),value=$('sport').value;
  return !activity&&!track.timed&&!own?'':value===sportKey(own)?own:value;
}
// What this format cannot take along, in the words of the summary.
function dropped(activity){
  if(format()==='gpx'||onSheet()||asLink())return [];
  const {label,holds}=FORMATS[format()],names=sensorsOf(),list=activity?track.sensors.filter(k=>!holds.includes(k)).map(k=>names[k]):[];
  if(track.kept)list.push(track.kept);
  const sport=sportFor(activity),unknown=sport&&activity&&(format()==='tcx'?tcxSport(sport)==='Other':format()==='fit'&&!fitSport(sport));
  // Courses have a place for it in FIT and GeoJSON only.
  if(sport&&!activity&&format()!=='geojson'&&!(format()==='fit'&&fitSport(sport)))list.push(say`Sportart`);
  return [list.length&&say`${label} speichert nicht: ${list.join(', ')}.`,unknown&&say`${label} kennt diese Sportart nicht, dort steht dann „Andere“.`,original&&!converted.has(original)&&say`Beschreibungen und weitere Angaben deiner Datei bleiben nur als GPX erhalten.`].filter(Boolean);
}
// Start and end of a new activity in local time. An end before the start is on the next day.
function newRange(){
  const date=$('date').value,from=$('startTime').value,to=$('endTime').value;
  if(!date||!from||!to)return null;
  const [y,m,d]=date.split('-').map(Number),start=new Date(y,m-1,d,...from.split(':').map(Number)).getTime();
  const end=start+timeTo(start,to,1);
  return {start,end,overnight:new Date(end).getDate()!==new Date(start).getDate()};
}
const day=time=>{const d=new Date(time);return String(d.getFullYear()).padStart(4,'0')+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())};
// The same clock time on another day. Every time of the recording moves by as much, so all distances in time stay.
function dayShift(text){
  if(!text)return null;
  const [y,m,d]=text.split('-').map(Number),begin=track.times[track.first],date=new Date(begin);
  date.setFullYear(y,m-1,d);
  return date.getTime()-begin;
}
// Between summer and winter time the same distances lead to other times of day.
const clockMoves=()=>{
  const {times,first,last,before,after,shift}=track;
  return !!shift&&[times[first]-(before||0),...times.filter(t=>t!==null),times[last]+(after||0)].some(t=>clock(t)!==clock(t+shift));
};
$('recordedDate').oninput=()=>{track.shift=dayShift($('recordedDate').value)};
const pauses=()=>new Map(track.gaps.map(g=>[g.from,g.pause]));
// Several gaps can lie between the same two measured times. They share the time.
const sharing=g=>track.gaps.filter(o=>o.a===g.a);
const rested=g=>sharing(g).reduce((sum,o)=>sum+(o.pause||0),0);
function gapError(g){
  if(g.pause===null)return say`Trage die Pause als Minuten und Sekunden ein, zum Beispiel 2:00.`;
  if(g.length>0&&g.time<=0)return say`In einer Lücke ist keine Zeit vergangen. Speichern ist nur als Strecke möglich.`;
  if(!g.pause||rested(g)<g.time)return '';
  return sharing(g).length>1?say`Die Pausen dauern zusammen länger als die Zeit dazwischen (${formatDuration(g.time)}).`:say`Die Pause dauert länger als die Lücke (${formatDuration(g.time)}).`;
}
// Nobody covers a way in no time.
const noTime=()=>track.front>0&&track.before===0||track.back>0&&track.after===0;
// Slower than 30 min/km. Together with half a day it is a slip of the clock, not a walk past midnight.
const SLOW=1800,HALF_DAY=12*3600000;
const mistaken=range=>range.overnight&&range.end-range.start>HALF_DAY&&(range.end-range.start)/track.along.at(-1)>SLOW;
// The complete list of times, or null while something is missing.
function allTimes(){
  const {along,times,timed,conflict,before,after,gaps,half}=track;
  if(timed)return conflict||half||track.shift===null||clockMoves()||before===null||after===null||noTime()||gaps.some(gapError)?null:fillTimes(along,times,before,after,pauses());
  const range=newRange();
  if(!range||range.end<=range.start||mistaken(range))return null;
  return fillTimes(along,along.map((_,i)=>i?i===along.length-1?range.end:null:range.start));
}
const touched=new Set();
function update(){
  const {points,along,times,first,last,timed,conflict,front,back,heights,loading,gaps,half,open,jumps,late,kept,lost,ownLength,ownTime}=track,activity=chosen()==='activity';
  const facts=[];
  let note='',error='';
  if(!codeDecided)$('code').checked=planned();
  $('codeOption').hidden=$('codeInfo').hidden=!onSheet();
  $('heightOption').hidden=$('heightInfo').hidden=asLink();
  $('linkField').hidden=true;
  $('kinds').hidden=timeless();
  $('sportAndDay').hidden=!activity||conflict;
  $('newTimes').hidden=$('newDay').hidden=!activity||timed;
  $('recordedDay').hidden=!activity||!timed||conflict;
  $('gaps').hidden=!activity||conflict||!!half;
  $('before').hidden=!activity||conflict||!front;
  $('after').hidden=!activity||conflict||!back;
  if(!activity){
    facts.push([say`Länge`,far(along.at(-1))]);
    note=original&&!linked.has(original)?(heights?say`Vom Track werden Weg und Höhen gespeichert, ohne Zeiten und Sensorwerte.`:say`Vom Track wird nur der Weg gespeichert, ohne Zeiten, Höhen und Sensorwerte.`)+' '+say`Deine geöffnete Datei bleibt unverändert.`:say`Die Datei enthält keine Zeiten.`;
    if(['fit','tcx'].includes(format()))note=(original?note+' ':'')+say`${FORMATS[format()].label} verlangt Zeiten. Eingetragen wird ein gleichmäßiges Tempo von ${pace(COURSE_PACE*1000,1000)}.`;
  }else if(timed){
    const length=gaps.reduce((sum,g)=>sum-g.length,along[last]-along[first]-half);
    const end=(own,without,added,m)=>facts.push([own?without:added,far(m),own?'recorded':'added']);
    facts.push(first===last?[say`Gemessene Zeit`,clock(times[first]),'recorded']:[say`Aufgezeichnet`,far(length)+' · '+say`${clock(times[first],false)} bis ${clock(times[last],false)}`,'recorded']);
    if(front>0)end(recorded.has(points[0]),say`Vorn ohne Zeit`,say`Vorn ergänzt`,front);
    let fast=false;
    gaps.forEach((g,i)=>{
      const time=g.time-rested(g);
      if(g.length<1)return;
      fast||=time/g.span<150;
      facts.push([gaps.length>1?say`Lücke ${i+1}`:say`Lücke`,far(g.length)+(time>0?' · '+pace(time,g.span):''),'added']);
    });
    if(half)facts.push([say`In offener Lücke`,far(half),'added']);
    if(back>0)end(recorded.has(points.at(-1)),say`Hinten ohne Zeit`,say`Hinten ergänzt`,back);
    const slow=[[front,track.before],[back,track.after]].some(([m,time])=>m>0&&time>60000&&time/m>SLOW);
    const dated=track.shift&&say`Das Datum wird geändert, die Uhrzeiten bleiben. Deine geöffnete Datei behält ihr Datum.`;
    const replaced=track.guessed&&(track.guessed===1?say`Die Zeit eines versetzten Punkts wird neu geschätzt, alle anderen bleiben unverändert.`:say`Die Zeiten von ${track.guessed} versetzten Punkten werden neu geschätzt, alle anderen bleiben unverändert.`);
    const unchanged=[dated,replaced].filter(Boolean).join(' ')||say`Die aufgezeichneten Zeiten bleiben unverändert.`;
    if(conflict)error=say`Die Zeiten der Aufzeichnung laufen rückwärts. Speichern ist nur als Strecke möglich.`;
    else if(half)error=say`Eine Lücke ist erst zum Teil gezeichnet. Schließe sie oder speichere als Strecke.`;
    else if(front>0&&late.before)error=say`Der neue Start liegt nach dem Beginn der Aufzeichnung (${clock(times[first])}). Prüfe die Uhrzeit.`;
    else if(back>0&&late.after)error=say`Das neue Ende liegt vor dem Ende der Aufzeichnung (${clock(times[last])}). Prüfe die Uhrzeit.`;
    else if(track.before===null||track.after===null)error=say`Trage die Dauer als Minuten und Sekunden ein, zum Beispiel 5:09.`;
    else if(track.shift===null)error=say`Trage ein Datum ein.`;
    else if(clockMoves())error=say`An einem der beiden Tage wird die Uhr umgestellt, dadurch würden sich Uhrzeiten verschieben. Wähle ein anderes Datum.`;
    else if(noTime())error=say`Die ergänzte Strecke braucht eine Dauer über 0:00.`;
    else if(gaps.some(gapError))error=gaps.map(gapError).find(Boolean);
    else if(front>0||back>0||gaps.length)note=[fast&&say`In einer Lücke wärst du sehr schnell gewesen. Stimmt der Weg?`,slow&&say`Eine ergänzte Strecke wäre sehr langsam. Stimmt die Dauer?`,gaps.length&&say`In Lücken wird die Zeit gleichmäßig verteilt, nach der Pause.`,
      (front>0||back>0)&&ownTime>0&&ownLength>0&&say`Vorschlag nach deinem Tempo (${pace(ownTime,ownLength)}), du kannst ihn ändern.`,unchanged,heights?say`Ergänzte Punkte bekommen keinen Puls.`:say`Ergänzte Punkte bekommen weder Höhe noch Puls.`].filter(Boolean).join(' ');
    else note=unchanged;
  }else{
    const range=newRange();
    facts.push([say`Länge`,far(along.at(-1))]);
    if(!range)error=say`Trage Datum, Start und Ende ein.`;
    else if(range.end<=range.start)error=say`Start und Ende sind gleich.`;
    else if(mistaken(range))error=say`Das Ende liegt vor dem Start. Prüfe Datum und Uhrzeit.`;
    else{
      const time=range.end-range.start;
      facts.push([say`Dauer`,formatDuration(time)+(time<3600000?' min':' h')],[say`Tempo`,pace(time,along.at(-1))]);
      note=[range.overnight&&say`Das Ende liegt am nächsten Tag.`,time/along.at(-1)<150&&say`Das wäre sehr schnell. Stimmen die Zeiten?`,say`Die Zeiten werden gleichmäßig auf die Strecke verteilt.`].filter(Boolean).join(' ');
    }
  }
  if(heights&&!asLink()){
    const {up,down}=climb(heights,track.breaks);
    facts.push([say`Höhenmeter`,say`${height(up)} bergauf, ${height(down)} bergab`]);
  }
  if(onSheet()&&!error)note=(heights||!track.points.some(p=>measuredHeight(p)===null)?say`Ein Blatt in A4 mit Karte, Eckdaten und Höhenprofil.`:say`Ein Blatt in A4 mit Karte und Eckdaten. Mit „Höhen ergänzen“ kommt das Höhenprofil dazu.`)+' '+say`Zum Weiterbearbeiten zusätzlich als GPX speichern.`;
  if(asLink())note=say`Der Link enthält den Weg leicht vereinfacht, dazu Lücken und Namen. Zeiten, Puls und Höhen sind nicht dabei. Wer ihn bekommt, kennt den genauen Weg, oft auch deinen Wohnort.`;
  if(open&&!error)note=(open===1?say`Eine Lücke ist noch offen und bleibt in der Datei.`:say`${open} Lücken sind noch offen und bleiben in der Datei.`)+' '+note;
  if(jumps&&!error)note=(jumps===1?say`Ein GPS-Sprung bleibt wie in deiner Datei.`:say`${jumps} GPS-Sprünge bleiben wie in deiner Datei.`)+' '+note;
  if(kept&&format()==='gpx')facts.push([say`Bleibt erhalten`,kept]);
  // Reported since July 2026, also for files that Garmin Connect itself has written.
  if(!error&&format()==='fit'&&!activity)note=say`Für Garmin Connect lieber GPX oder TCX: Strecken aus FIT können dort laut Berichten Uhren abstürzen lassen.`+' '+note;
  if(!error&&!onSheet()&&!asLink())note+=[...dropped(activity),...lost].map(l=>' '+l).join('');
  if(loading)note=say`Höhen werden geladen …`;
  if(track.drawing)note=say`Blatt wird gezeichnet …`;
  $('download').textContent=asLink()?say`Link kopieren`:onSheet()&&canPass()?say`Blatt erstellen`:say`Datei herunterladen`;
  $('heightSource').hidden=!heights||asLink();
  $('facts').replaceChildren(...facts.map(([label,value,kind])=>{
    const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=label;dd.textContent=value;if(kind)dt.className=kind;
    row.append(dt,dd);return row;
  }));
  // Untouched fields are not an error yet, only something still to do.
  if($('saveNote').textContent!==(error||note))$('saveNote').textContent=error||note;
  $('saveNote').className=error&&(timed||$('startTime').value&&$('endTime').value)?'error':'';
  $('download').disabled=!!error||loading||!!track.drawing;
  // Marked as wrong only after somebody has been there.
  const mark=(bad,...ids)=>{for(const id of ids)$(id).ariaInvalid=String(!!bad&&ids.some(i=>touched.has(i)))};
  mark(timed&&(track.shift===null||clockMoves()),'recordedDate');
  mark(track.before===null||front>0&&track.before===0,'beforeTime','newStart');
  mark(track.after===null||back>0&&track.after===0,'afterTime','newEnd');
  const fresh=activity&&!timed,range=fresh?newRange():null;
  mark(fresh&&!$('date').value,'date');
  mark(fresh&&(range?range.end<=range.start||mistaken(range):!$('startTime').value||!$('endTime').value),'startTime','endTime');
  [...$('gaps').querySelectorAll('input')].forEach((input,i)=>{input.ariaInvalid=String(!!gapError(gaps[i]))});
}
function showEnds(except){
  const {times,first,last,before,after}=track,set=(id,value)=>{if(id!==except)$(id).value=value};
  set('beforeTime',before===null?'':formatDuration(before));
  set('afterTime',after===null?'':formatDuration(after));
  set('newStart',before===null?'':clock(times[first]-before));
  set('newEnd',after===null?'':clock(times[last]+after));
}
// One field for every closed gap: how long the rest was before going on.
function showGaps(){
  $('gaps').replaceChildren(...track.gaps.map((g,i)=>{
    const label=document.createElement('label'),input=document.createElement('input');
    label.className='field';
    input.id='gapPause'+i;
    label.htmlFor=input.id;
    label.textContent=sharing(g).length>1?say`Pause in der ${sharing(g).indexOf(g)+1}. Lücke ${clock(track.times[g.a],false)} bis ${clock(track.times[g.b],false)}`:say`Pause in der Lücke ${clock(track.times[g.a],false)} bis ${clock(track.times[g.b],false)}`;
    input.setAttribute('aria-describedby','saveNote');
    input.value=formatDuration(g.pause);input.placeholder='min:s';
    input.oninput=()=>{g.pause=parseDuration(input.value);update()};
    label.append(input);
    return label;
  }));
}
// Duration and clock time of an added end describe the same thing, so each follows the other.
function bindEnd(key,durationId,clockId,from){
  $(durationId).oninput=()=>{track.late[key]=false;track[key]=parseDuration($(durationId).value);showEnds(durationId);update()};
  $(clockId).oninput=()=>{
    const text=$(clockId).value;
    // The fields show whole seconds.
    track[key]=text?timeTo(Math.floor(from()/1000)*1000,text,key==='before'?-1:1):null;
    // The next such time would be almost a day away: it lies on the wrong side of the recording.
    track.late[key]=track[key]>HALF_DAY;
    if(track.late[key])track[key]=null;
    showEnds(clockId);update();
  };
}
bindEnd('before','beforeTime','newStart',()=>track.times[track.first]);
bindEnd('after','afterTime','newEnd',()=>track.times[track.last]);
// Recorded points keep their original element with height and sensor values. The rest gets position and time only.
function buildGpx(times,name){
  const doc=document.implementation.createDocument(GPX,'gpx'),root=doc.documentElement;
  const add=(parent,tag,text)=>{const e=doc.createElementNS(GPX,tag);if(text!==undefined)e.textContent=text;return parent.appendChild(e)};
  root.setAttribute('version','1.1');root.setAttribute('creator','MissingMile');
  if(original)for(const a of original.attributes)if(a.prefix==='xmlns'&&!active(a.value))root.setAttributeNS('http://www.w3.org/2000/xmlns/',a.name,a.value);
  const source=original?.querySelector('trkseg')?.parentNode,iso=t=>new Date(Math.round(t)+track.shift).toISOString().replace('.000Z','Z');
  const begun=source&&parseTime(childrenOf(source.querySelector('trkpt'),'time')[0]?.textContent);
  if(original)writeHead(root,original,{name,oldName:originalText('name'),first:times&&iso(times[0]),begun});
  const trk=add(root,'trk'),fixed={name,type:sportFor(!!times)};
  // The file says where calculated heights come from. GPX has no mark for single points.
  if(track.heights&&track.points.some(p=>measuredHeight(p)===null))fixed.src=[originalText('src'),say`Höhen teilweise berechnet: Mapzen Terrain Tiles`].filter(Boolean).join('; ');
  writeTrack(trk,source,fixed,!!times);
  let segment=add(trk,'trkseg');
  const rests=times&&track.timed?pauses():new Map();
  track.points.forEach((p,i)=>{
    if(track.breaks.has(i)&&!track.joined.has(i))segment=add(trk,'trkseg');
    writePoint(p,i);
    // The rest itself: a second point at the same place, when the way goes on.
    if(!rests.get(i))return;
    const again=add(segment,'trkpt');
    again.setAttribute('lat',p[0]);again.setAttribute('lon',p[1]);
    const height=track.heights?track.heights[i]:measuredHeight(p);
    if(height!==null)add(again,'ele',height);
    add(again,'time',iso(times[i]+rests.get(i)));
  });
  function writePoint(p,i){
    const at=times&&iso(times[i]),source=times&&recorded.get(p)?.node;
    if(source){
      const copy=segment.appendChild(adopt(source,doc,POINT_TAGS));
      if(recorded.get(p).moved){copy.setAttribute('lat',p[0]);copy.setAttribute('lon',p[1])}
      if(track.heights&&measuredHeight(p)===null){
        child(copy,'ele')?.remove();
        const ele=doc.createElementNS(GPX,'ele');
        ele.textContent=track.heights[i];
        copy.prepend(ele);
      }
      if(track.timed&&!track.shift&&track.times[i]!==null)return;
      child(copy,'time')?.remove();
      const time=doc.createElementNS(GPX,'time'),ele=child(copy,'ele');
      time.textContent=at;
      copy.insertBefore(time,ele?ele.nextSibling:copy.firstChild);
      return;
    }
    const point=add(segment,'trkpt');
    point.setAttribute('lat',p[0]);point.setAttribute('lon',p[1]);
    const height=track.heights?track.heights[i]:times?measuredHeight(p):null;
    if(height!==null)add(point,'ele',+height.toFixed(1));
    if(at)add(point,'time',at);
  }
  if(times)writeExtensions(root,original);
  return doc;
}
const originalText=tag=>childrenOf(original?.querySelector('trkseg')?.parentNode,tag)[0]?.textContent.trim()||'';
// Loads only after the box is ticked, and only if a height is missing.
let heightRequest=0;
$('heights').onchange=async()=>{
  const current=track,{points,along}=current,mine=++heightRequest;
  const outdated=()=>mine!==heightRequest||track!==current;
  $('heightError').textContent='';
  current.heights=null;
  current.loading=$('heights').checked;
  update();
  if(!current.loading)return;
  try{
    const measured=points.map(measuredHeight);
    const needed=lacking(measured),terrain=[];
    if(needed.length)(await terrainHeights(needed.map(i=>points[i]))).forEach((h,k)=>{terrain[needed[k]]=h});
    const heights=fillHeights(along,measured,terrain,current.breaks);
    if(outdated())return;
    current.heights=heights;
  }catch{
    if(outdated())return;
    $('heights').checked=false;
    $('heightError').textContent=say`Die Höhen konnten nicht geladen werden. Versuche es noch einmal oder speichere ohne sie.`;
  }
  current.loading=false;
  update();
};
$('save').onclick=async()=>{
  // A tap still waiting for its ways belongs into the file.
  const mine=draft;
  while(waiting)await queue;
  if(mine!==draft)return;
  if($('save').disabled||$('saveDialog').open)return;
  // Opened again for the same track, the entries stay. A new track starts with an empty form.
  const last=track?.draft===draft?track:null,same=last?.parts===parts;
  if(!last){
    $('saveForm').reset();
    codeDecided=false;
  }
  touched.clear();
  track=collect();
  // Written anew every time, the language may have changed.
  offerSports(last?$('sport').value:undefined);
  $('heights').checked=false;$('heightError').textContent='';
  const {timed,conflict,front,back,ownLength,ownTime}=track;
  const speed=ownLength>0?ownTime/ownLength:0;
  const guess=m=>!m?0:speed>0?Math.max(1000,Math.round(m*speed/1000)*1000):null;
  track.before=same&&last.before||guess(front);
  track.after=same&&last.after||guess(back);
  if(same)track.gaps.forEach((g,i)=>{g.pause=last.gaps[i].pause||0});
  if(timed){
    showEnds();
    // Opened again, the chosen date stays, also if the start was trimmed meanwhile.
    if(last?.timed&&last.shift)track.shift=last.shift;
    $('recordedDate').value=day(track.times[track.first]+track.shift);
  }
  showGaps();
  const today=new Date();
  $('date').value||=day(today);
  $('trackName').value=last&&$('trackName').value.trim()||originalText('name').slice(0,80)||say`Strecke`;
  if(conflict||!last||last.timed!==timed)$('saveForm').elements.kind.value=timed&&!conflict?'activity':'course';
  update();
  $('saveDialog').showModal();
  knownHeights();
};
$('saveForm').addEventListener('input',e=>touched.add(e.target.id),true);
$('saveForm').oninput=update;
// Heights already fetched for the profile below the map cost nothing more. Only then the page gets its profile unasked.
function knownHeights(){
  if(!onSheet()||$('heights').checked||track.loading)return;
  const {points,along,breaks}=track,profile=profilePoints(points,along,breaks,points.map(measuredHeight)),needed=lacking(profile.measured);
  if(!needed.length||needed.some(i=>cells(profile.points[i]).some(c=>!terrainTiles.has(c.key))))return;
  $('heights').checked=true;
  $('heights').onchange();
}
$('format').onchange=knownHeights;
// Phones offer to pass a file on. A computer has its folder of downloads.
function canPass(){
  try{return matchMedia('(pointer:coarse)').matches&&!!navigator.canShare?.({files:[new File([''],'a.png',{type:'image/png'})]})}
  catch{return false}
}
function deliver(file,name){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(file);a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
// A page is no copy of the track: unsaved changes stay unsaved.
async function saveSheet(kind,times,name,filename){
  const current=track,on=$('aerial').ariaPressed==='true',gone=()=>!$('saveDialog').open||track!==current;
  current.drawing=true;
  update();
  let file,preview;
  try{
    const code=$('code').checked?await trackCode(current,name):null;
    if(gone()){current.drawing=false;return}
    const page=await drawSheet({track:current,times,name,code,calculate:$('heights').checked,aerial:on?{strength:+$('strength').value}:null});
    if(!gone()&&canPass())preview=page.canvas.toDataURL('image/jpeg',.8);
    file=await sheetFile(kind,page,name,filename);
  }catch(e){
    console.info('Blatt nicht gezeichnet:',e.message);
    current.drawing=false;
    if(gone())return;
    update();
    $('saveNote').textContent=say`Das Blatt konnte nicht gezeichnet werden. Prüfe die Internetverbindung und versuche es noch einmal.`;
    $('saveNote').className='error';
    return;
  }
  current.drawing=false;
  if(gone())return;
  $('saveDialog').close();
  if(!preview){deliver(file,filename);$('hint').textContent=say`Blatt heruntergeladen. Du kannst weiter bearbeiten.`;return}
  // Passing on needs a fresh tap, the drawing took too long for the first one.
  $('sheetPreview').src=preview;
  $('sheetNote').textContent='';
  $('sheetDownload').onclick=()=>{deliver(file,filename);$('sheetDialog').close();$('hint').textContent=say`Blatt heruntergeladen. Du kannst weiter bearbeiten.`};
  $('sheetShare').onclick=async()=>{
    try{await navigator.share({files:[file]})}
    catch(e){if(e.name!=='AbortError')$('sheetNote').textContent=say`Teilen hat nicht geklappt. Lade das Blatt herunter.`}
  };
  $('sheetDialog').showModal();
}
$('sheetClose').onclick=()=>$('sheetDialog').close();
$('sheetDialog').onclose=()=>$('sheetPreview').removeAttribute('src');
$('cancelSave').onclick=()=>$('saveDialog').close();
$('saveForm').onsubmit=async e=>{
  e.preventDefault();
  if(track.loading||$('download').disabled)return;
  const activity=chosen()==='activity',times=activity?allTimes():null;
  if(activity&&!times)return update();
  // Control characters are not allowed in XML, slashes and the like not in file names.
  const name=$('trackName').value.replace(/[\u0000-\u001f\ufffe\uffff]/g,'').trim()||say`Strecke`;
  const kind=format(),current=track,filename=(name.replace(/[^\p{L}\p{N} _-]/gu,'').replace(/ +/g,' ').trim()||say`Strecke`.toLowerCase())+'.'+kind;
  if(asLink())return copyLink(name);
  if(onSheet())return saveSheet(kind,times,name,filename);
  $('download').disabled=true;
  const file=await writeFile(kind,buildGpx(times,name),activity);
  // Cancelled in the meantime: then no file comes.
  if(!$('saveDialog').open||track!==current)return;
  deliver(file,filename);
  // Something may have been added after this copy was taken.
  if(parts===track.parts)dirty=false;
  $('saveDialog').close();
  $('hint').textContent=file.size>MAX_BYTES?say`Heruntergeladen. Die Datei ist größer als 5 MB und lässt sich hier nicht wieder öffnen.`:activity?say`Aktivität heruntergeladen. Du kannst weiter bearbeiten.`:say`Strecke heruntergeladen. Du kannst weiter bearbeiten.`;
};
