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
// A gap between two segments is open. A jump inside one was joined by a straight line in the file.
function buildParts(segments,timeOf,distance){
  const pieces=segments.flatMap(line=>{
    const jumps=findJumps(line,line.map(timeOf),distance),cuts=[0,...jumps,line.length];
    return cuts.slice(1).map((to,i)=>({line:line.slice(cuts[i],to),joined:i>0}));
  });
  const source=line=>({line,source:true,measured:line});
  return pieces.flatMap(({line,joined},i)=>{
    // A single point has no line of its own. The gaps on both sides meet in it.
    const part=line.length>1?[source(line)]:[];
    if(!i)return [source([line[0]]),...part];
    const gap={line:[pieces[i-1].line.at(-1),line[0]],gap:true,joined};
    gap.rest=distance(...gap.line)<REST;
    return [gap,...part];
  });
}
