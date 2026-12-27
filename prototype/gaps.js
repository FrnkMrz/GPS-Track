// Finds breaks in a recording. Plain functions without page access, checked by check.cjs.
// A break shorter than this is a rest at one place, not a missing way.
const REST=20;
// A watch that was paused and carried on leaves a jump inside one segment: far longer than the usual step between points.
// Files without times are planned routes. There, and in very coarse recordings, long steps are normal.
function findJumps(line,times,distance){
  const steps=line.slice(1).map((p,i)=>distance(line[i],p)),moving=steps.filter(d=>d>0).sort((a,b)=>a-b);
  if(moving.length<5||times.filter(t=>t!==null).length<2)return [];
  const usual=moving[Math.floor(moving.length/2)],jumps=steps.flatMap((d,i)=>d>=80&&d>=8*usual?[i+1]:[]);
  return jumps.length>20?[]:jumps;
}
// Parts of the track model from the segments of a file. Every part begins where the one before ends.
// Between two segments and at a jump inside one there is an open gap. Nobody ran the straight line across it, it may have been a train.
function buildParts(segments,timeOf,distance){
  const pieces=segments.flatMap(line=>{
    const cuts=[0,...findJumps(line,line.map(timeOf),distance),line.length];
    return cuts.slice(1).map((to,i)=>({line:line.slice(cuts[i],to),joined:i>0}));
  });
  const source=line=>({line,source:true,measured:line});
  return pieces.flatMap(({line,joined},i)=>{
    // A single point has no line of its own. The gaps on both sides meet in it.
    const part=line.length>1?[source(line)]:[];
    if(!i)return [source([line[0]]),...part];
    // joined: the file runs on here in the same segment.
    const gap={line:[pieces[i-1].line.at(-1),line[0]],gap:true,joined};
    gap.rest=distance(...gap.line)<REST;
    return [gap,...part];
  });
}
// Every point of the track once, in walking order: which part it is in, and where.
const cutSpots=parts=>parts.flatMap((p,j)=>p.line.flatMap((_,k)=>j&&!k?[]:[[j,k]]));
// Those of them that can be the new start or end. A single point beside an open gap cannot, the gap would hang on it.
// The uncut track is always on offer.
const cutEnds=(parts,atStart)=>cutSpots(parts).filter(([j,k],i,all)=>
  i===(atStart?0:all.length-1)||!(atStart?k===parts[j].line.length-1&&parts[j+1]?.gap:parts[j].gap));
// The track without everything after a point, or before it. The parts given stay untouched.
function cutParts(parts,atStart,[j,k]){
  const part=parts[j],last=part.line.length-1;
  const piece=(from,to)=>({...part,line:part.line.slice(from,to),...(part.measured&&{measured:part.measured.slice(from,to)})});
  if(!atStart)return j?[...parts.slice(0,j),piece(0,k+1)]:parts.slice(0,1);
  if(!j)return parts;
  const rest=k<last?[piece(k),...parts.slice(j+1)]:parts.slice(j+1),next=rest[0],point=part.line[k];
  const recorded=part.source||part.gap||next?.source||next?.gap;
  return [recorded?{line:[point],source:true,measured:[(part.source?part.measured[k]:next?.measured?.[0])??point]}:{line:[point],free:!!next?.free},...rest];
}
// Recorded points between which a piece can be taken out.
const rangeSpots=parts=>cutSpots(parts).filter(([j,k])=>parts[j].source||k===parts[j].line.length-1&&parts[j+1]?.source);
// The track with an open gap instead of everything between two points. Both points stay, and so does all outside.
// It is a missing way however close they are, and never a jump the file had before.
function takeOut(parts,a,b){
  const at=([j,k])=>parts[j].line[k];
  return [...cutParts(parts,false,a),{line:[at(a),at(b)],gap:true,joined:false,rest:false},...cutParts(parts,true,b).slice(1)];
}
