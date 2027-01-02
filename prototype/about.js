// A01: what MissingMile is for, behind the logo. The way forks at the start: repairing on the left, planning on the right, side by side also on a phone. Before the finish both meet again (#127).
// It only decorates: screen readers and taps do not notice it, and it never lies on a text.
let aboutFigures=[];
function drawAboutTrack(){
  const text=$('aboutText'),track=$('aboutTrack'),stops=[...text.querySelectorAll('.station')],width=text.clientWidth,wide=width>600;
  const size=wide?1.38:1.12,edge=wide?34:15,gap=wide?22:9,middle=width/2;
  // Every stop keeps the room for its figure free above its text. The way runs right below the figure.
  const ways=[0,1,2,3,8,10].map(i=>stops[i].offsetTop+parseFloat(getComputedStyle(stops[i]).paddingTop)-10),start=ways[0]-(wide?112:94),end=ways[5];
  const line=(points,values)=>{
    let d='M'+points[0];
    points.slice(1,-1).forEach((p,i)=>{
      const towards=q=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),r=Math.min(14,l/2);return [p[0]+(q[0]-p[0])*r/l,p[1]+(q[1]-p[1])*r/l]};
      d+='L'+towards(points[i])+'Q'+p+' '+towards(points[i+2]);
    });
    return svgPart('path',{fill:'none','stroke-linecap':'round','stroke-linejoin':'round',d:d+'L'+points.at(-1),...values});
  };
  const dot=([cx,cy],values)=>svgPart('circle',{cx,cy,r:5.5,fill:'white','stroke-width':3,...values});
  const sign=(y,color,d)=>{const g=svgPart('g',{class:'sign'});g.append(svgPart('circle',{cx:middle,cy:y,r:12,fill:color}),svgPart('path',{d,fill:'white',transform:`translate(${middle} ${y})`}));return g};
  // Outwards, down, inwards, down. The other side mirrors it.
  const side=s=>{const out=middle+s*(middle-edge),inner=middle+s*gap;return {out,inner,between:part=>inner+(out-inner)*part,
    points:[[middle,ways[0]],[out,ways[0]],[out,ways[1]],[inner,ways[1]],[inner,ways[2]],[out,ways[2]],[out,ways[3]],[middle,ways[3]]]}};
  const repair=side(-1),plan=side(1),half=(a,b)=>(ways[a]+ways[b])/2;
  const missing=[[repair.inner,half(1,2)],[repair.inner,ways[2]],[repair.between(.72),ways[2]]];
  const [a,b,...rest]=repair.points,before=[a,b,rest[0],rest[1],missing[0]],after=[missing[2],rest[3],rest[4],rest[5]];
  const ground=(from,to,y)=>line([[from,y],[to,y]],{stroke:'#d5d6da','stroke-width':2.5});
  const stand=(name,s,row,shift=0,left=false)=>stickFigure(name,(s<0?repair:plan).between(.5)+shift,ways[row]-(row===4||row===5?1.5:3),{left,size});
  const first=svgPart('g',{class:'first'}),then=svgPart('g',{class:'then'}),apart=wide?52:34;
  first.append(stand('watch',-1,2,0,true));then.append(stand('cheer',-1,2));
  track.setAttribute('height',end+14);
  track.replaceChildren(
    ground(middle+20,middle+(wide?98:82),start),ground(edge,width-edge,end),...[repair,plan].map(s=>ground(s.between(.5)-32,s.between(.5)+32,ways[4])),
    line([[middle,start],[middle,ways[0]]],{stroke:'#20242f','stroke-width':5}),line([[middle,ways[3]],[middle,end]],{stroke:'#20242f','stroke-width':5}),
    line(missing,{stroke:'#8b90a0','stroke-width':2.5,'stroke-dasharray':'.5 9'}),
    line(before,{stroke:'#3a45d6','stroke-width':5}),line(after,{stroke:'#3a45d6','stroke-width':5}),line(plan.points,{stroke:'#d6006e','stroke-width':5}),
    line(missing,{class:'mending',pathLength:1,stroke:'#d6006e','stroke-width':6}),line(missing,{class:'mending',pathLength:1,stroke:'white','stroke-width':1.6}),
    ...[missing[0],missing[2]].map(([cx,cy])=>svgPart('circle',{class:'joint',cx,cy,r:6.5})),
    // The planned way shows its points, beside the feet.
    ...[[plan.between(.86),ways[0]],[plan.out,half(0,1)],[plan.between(.14),ways[1]],[plan.inner,half(1,2)],[plan.between(.86),ways[2]],[plan.out,half(2,3)],[plan.between(.14),ways[3]]].map(p=>dot(p,{stroke:'#d6006e'})),
    ...[ways[0],ways[3]].map(y=>dot([middle,y],{r:7,stroke:'#20242f','stroke-width':3.5})),
    sign(start,'#1d6b4f','M-4-5.5 6 0-4 5.5Z'),sign(end,'#b3261e','M-4.5-4.5H4.5V4.5H-4.5Z'),
    // Warming up beside the start.
    stickFigure('lunge',middle+(wide?58:50),start-1.5,{left:true,size:size*.85}),
    stand('forgot',-1,0,0,true),stand('desk',-1,1),first,then,stand('sprint',-1,3),
    // Nobody runs while planning.
    stand('think',1,0),stand('draw',1,1,0,true),stand('heights',1,2),stand('load',1,3,0,true),
    stand('read',-1,4),stand('sleep',1,4),
    stand('flat',-1,5,-apart),stand('won',-1,5,apart),stand('jog',1,5,-apart),stand('run',1,5,apart)
  );
  aboutFigures=[...track.querySelectorAll('[data-figure]')].map(figure=>[figure,figure.transform.baseVal[0].matrix.f]);
}
{
  const dialog=$('aboutDialog'),text=$('aboutText');
  // The gap closes when somebody can see it, on a small screen that is after scrolling.
  const seen=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))dialog.classList.add('mended')},{root:text,threshold:.6});
  // Other widths and font sizes move the texts, and the track with them.
  new ResizeObserver(()=>{if(dialog.open)drawAboutTrack()}).observe(text);
  // Only figures in view move, about 30 times a second, and none for people who asked for less motion.
  let last=0;
  const go=t=>{
    if(!dialog.open)return;
    if(t-last>30){
      last=t;
      const top=text.scrollTop-10,bottom=text.scrollTop+text.clientHeight+90;
      for(const [figure,y] of aboutFigures)if(y>top&&y<bottom)figure.move(t);
    }
    requestAnimationFrame(go);
  };
  // The dialog hands the focus to the text. Safari marks it even after a click or a tap, which looks like two blue lines. The first key brings the mark back.
  dialog.addEventListener('keydown',()=>text.classList.remove('quiet'));
  // The logo in the header and the large one above the two ways in open the same dialog. Closing leads back to the one that was pressed.
  let opener=$('about');
  $('about').onclick=$('startAbout').onclick=e=>{
    opener=e.currentTarget;
    text.classList.toggle('quiet',e.detail>0);
    for(const name of ['impressum','datenschutz'])dialog.querySelector('a[href^='+name+']').href=name+'/'+(language==='de'?'':'#'+language);
    // The help page is written in German only so far.
    $('helpLink').hidden=language!=='de';
    dialog.classList.toggle('mended',calm);
    dialog.showModal();
    text.scrollTop=0;
    drawAboutTrack();
    seen.observe(text.querySelectorAll('.station')[2]);
    if(!calm)requestAnimationFrame(go);
  };
  // Safari does not focus a clicked button, so it would not find its way back.
  dialog.onclose=()=>{seen.disconnect();(opener.offsetWidth?opener:$('about')).focus()};
}
