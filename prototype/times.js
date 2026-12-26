// Times for a track. Plain functions without page access, checked by check.cjs. Times and durations in milliseconds.

// GPX times are UTC. A time without a zone is read as UTC too, never as local time.
function parseTime(text){
  const value=text?.trim();
  if(!value)return null;
  const time=Date.parse(/(Z|[+-]\d\d:?\d\d)$/i.test(value)?value:value+'Z');
  return Number.isNaN(time)?null:time;
}
// "5:09" is minutes and seconds, "1:05:09" has hours, "5" is minutes.
function parseDuration(text){
  const match=/^\s*(?:(\d{1,2}):(?=\d{1,2}:))?(\d{1,3})(?::(\d{2}))?\s*$/.exec(text);
  if(!match||+(match[3]||0)>59||match[1]&&+match[2]>59)return null;
  return ((+(match[1]||0)*60+ +match[2])*60+ +(match[3]||0))*1000;
}
function formatDuration(ms){
  const s=Math.round(ms/1000),two=n=>String(n).padStart(2,'0');
  return s<3600?Math.floor(s/60)+':'+two(s%60):Math.floor(s/3600)+':'+two(Math.floor(s/60)%60)+':'+two(s%60);
}
// Time from a moment to the next (direction 1) or previous (-1) moment with this local clock time.
// Uses real dates, because a day with a clock change has 23 or 25 hours and one hour can occur twice.
function timeTo(moment,text,direction){
  const [h,m,s=0]=text.split(':').map(Number),base=new Date(moment),HOUR=3600000;
  const found=[-1,0,1,2].flatMap(day=>{
    const t=new Date(base.getFullYear(),base.getMonth(),base.getDate()+day*direction,h,m,s).getTime();
    return [t-HOUR,t,t+HOUR];
  }).filter(t=>{const d=new Date(t);return d.getHours()===h&&d.getMinutes()===m&&d.getSeconds()===s})
    .map(t=>(t-moment)*direction).filter(d=>d>=0);
  return Math.min(...found);
}
// Known times stay exactly as they are. Points before, between and after them get a share by distance.
// pauses: rest at a point (by index) before the way goes on. The point itself gets the time of arrival.
// along: distance from the start for every point. times: known time or null. before, after: time for the added ends.
function fillTimes(along,times,before=0,after=0,pauses=new Map()){
  const known=times.flatMap((t,i)=>t===null?[]:[i]);
  if(!known.length)return null;
  const first=known[0],last=known.at(-1),end=along.length-1;
  if(known.some((k,i)=>i&&times[k]<times[known[i-1]]))return null;
  const share=(from,to,i)=>along[to]>along[from]?(along[i]-along[from])/(along[to]-along[from]):1;
  let next=0;
  return times.map((t,i)=>{
    if(t!==null)return t;
    if(i<first)return times[first]-before*(1-(along[first]?along[i]/along[first]:1));
    if(i>last)return times[last]+after*share(last,end,i);
    while(known[next]<i)next++;
    const a=known[next-1],b=known[next];
    let rested=0,all=0;
    for(const [at,pause] of pauses)if(at>=a&&at<b){all+=pause||0;if(at<i)rested+=pause||0}
    return times[a]+rested+(times[b]-times[a]-all)*share(a,b,i);
  });
}
