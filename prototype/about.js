// A01: what MissingMile is for, behind the logo. A track runs around the texts, with a gap that closes once it is seen (#114).
// It only decorates: screen readers and taps do not notice it, and it never lies on a text.
function drawAboutTrack(){
  const text=$('aboutText'),track=$('aboutTrack'),legs=[...text.querySelectorAll('.leg')].map(e=>({top:e.offsetTop,bottom:e.offsetTop+e.offsetHeight}));
  const edge=parseFloat(getComputedStyle(text).paddingLeft)+4,left=edge,right=text.clientWidth-edge;
  // Down beside one text, across below it, down on the other side of the next one.
  const across=legs.slice(1).map(({top})=>top-13),ground=legs.at(-1).bottom+66,goal=left+(right-left)*.2,begin=legs[0].top-16;
  const middle=(legs[1].top+legs[1].bottom)/2,again=left+(right-left)*.42;
  const before=[[goal,begin],[left,begin],[left,across[0]],[right,across[0]],[right,middle]];
  const missing=[[right,middle],[right,across[1]],[again,across[1]]];
  const after=[[again,across[1]],[left,across[1]]];
  across.slice(2).forEach((y,i)=>{const [from,to]=i%2?[right,left]:[left,right];after.push([from,y],[to,y])});
  after.push([left,ground],[goal,ground]);
  const line=(points,values)=>{
    let d='M'+points[0];
    points.slice(1,-1).forEach((p,i)=>{
      const towards=q=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),r=Math.min(15,l/2);return [p[0]+(q[0]-p[0])*r/l,p[1]+(q[1]-p[1])*r/l]};
      d+='L'+towards(points[i])+'Q'+p+' '+towards(points[i+2]);
    });
    return svgPart('path',{fill:'none','stroke-linecap':'round','stroke-linejoin':'round',d:d+'L'+points.at(-1),...values});
  };
  const group=(name,...parts)=>{const g=svgPart('g',{class:name});g.append(...parts);return g};
  const sign=([x,y],color,d)=>group('sign',svgPart('circle',{cx:x,cy:y,r:11,fill:color}),svgPart('path',{d,fill:'white',transform:`translate(${x} ${y})`}));
  const wide=right-left,feet=y=>y-5,rest=(right-goal-52)/3;
  track.setAttribute('height',ground+14);
  track.replaceChildren(
    // The ground beside the way, before the start and behind the finish.
    svgPart('path',{d:`M${goal+18} ${begin}H${goal+82}M${goal+18} ${ground}H${right}`,stroke:'#d5d6da','stroke-width':2.5,'stroke-linecap':'round'}),
    line(missing,{stroke:'#8b90a0','stroke-width':2.5,'stroke-dasharray':'.5 9'}),
    line(before,{stroke:'#3a45d6','stroke-width':5}),line(after,{stroke:'#3a45d6','stroke-width':5}),
    line(missing,{class:'mending',pathLength:1,stroke:'#d6006e','stroke-width':6}),line(missing,{class:'mending',pathLength:1,stroke:'white','stroke-width':1.6}),
    ...[missing[0],missing.at(-1)].map(([cx,cy])=>svgPart('circle',{class:'joint',cx,cy,r:6.5})),
    sign(before[0],'#1d6b4f','M-3.5-5 5.5 0-3.5 5Z'),sign(after.at(-1),'#b3261e','M-4-4H4V4H-4Z'),
    // Warming up beside the start, and off it goes.
    stickFigure('lunge',goal+52,begin-4,true),stickFigure('run',left+wide*.7,feet(across[0])),
    // The watch was stopped for a chat and a photo, and nobody started it again.
    group('first',stickFigure('chat',again+34,feet(across[1])),stickFigure('listen',again+72,feet(across[1]),true),
      svgPart('path',{d:'M9-53H27a5 5 0 0 1 5 5v2a5 5 0 0 1-5 5H18l-6 5 1-5H9a5 5 0 0 1-5-5v-2a5 5 0 0 1 5-5Z',fill:'white',stroke:'#20242f','stroke-width':1.8,'stroke-linejoin':'round',transform:`translate(${again+35} ${feet(across[1])})`}),
      ...[12,18,24].map(x=>svgPart('circle',{cx:again+35+x,cy:feet(across[1])-47,r:1.6,fill:'#20242f'})),
      stickFigure('photo',again+118,feet(across[1]),true)),
    group('then',stickFigure('cheer',again+34,feet(across[1])),stickFigure('run',again+100,feet(across[1]),true)),
    // Fast at first, one overtakes the other, and rather tired at the end.
    stickFigure('jog',left+wide*.72,feet(across[2])),stickFigure('sprint',left+wide*.4,feet(across[2])),
    stickFigure('walk',left+wide*.45,feet(across[5]),true),
    // Behind the finish. The one who sleeps lies at the very end.
    ...['spent','quad','toes','lie'].map((name,i)=>stickFigure(name,goal+34+rest*i,ground-4))
  );
}
{
  const dialog=$('aboutDialog'),text=$('aboutText');
  // The gap closes when somebody can see it, on a small screen that is after scrolling.
  const seen=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))dialog.classList.add('mended')},{root:text,threshold:.6});
  // Other widths and font sizes move the texts, and the track with them.
  new ResizeObserver(()=>{if(dialog.open)drawAboutTrack()}).observe(text);
  $('about').onclick=()=>{
    for(const name of ['impressum','datenschutz'])dialog.querySelector('a[href^='+name+']').href=name+'/'+(language==='de'?'':'#en');
    dialog.classList.toggle('mended',calm);
    dialog.showModal();
    text.scrollTop=0;
    drawAboutTrack();
    seen.observe(text.querySelectorAll('.leg')[1]);
  };
  // Safari does not focus a clicked button, so it would not find its way back.
  dialog.onclose=()=>{seen.disconnect();$('about').focus()};
}
