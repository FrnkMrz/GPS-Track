// Stick figures in the style of the logo: dark round strokes, and a head like the dot in the logo. Used wherever MissingMile may smile (docs/styleguide.md).
// Every figure stands with its feet at 0,0, looks to the right and is about 42 units high.
// A pose names head, shoulder, hip, twice elbow and hand, twice knee and foot. The figure moves from one pose to the next, once around in `time` milliseconds.
// `extra` is what belongs to it: b, x, l, r, a lines, f filled, w with a white face. data-at follows that joint, data-pulse fades, data-spin turns, data-tail and data-bob bounce.
const FIGURES={
  forgot:{time:1100,extra:'<g data-at="4"><circle class="w" cx="1" r="4"/><path class="x" stroke-width="1.3" d="M1-2.200V0"/></g><path class="r" data-pulse="0" d="M20-46v-7M20-42h0M26-44v-7M26-40h0"/>',poses:[
    '4,-38 2,-30 0,-16 9,-23 11,-32 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5','5.5,-36 2,-29 0,-14 9,-22 11,-30 -5,-24 -2,-18 3,-7 1,0 1,-7 -6,-7','4,-38 2,-30 0,-16 9,-23 11,-33 -5,-24 -2,-18 -3,-8 -11,-5 7,-10 4,-1','5.5,-36 2,-29 0,-14 9,-23 11,-30 -5,-24 -2,-18 3,-8 -5,-8 3,-7 1,0']},
  desk:{time:350,extra:'<path class="x" d="M-13-9H-1M-11-9V0M-3-9V0M5-15H24M22-15V0"/><path class="w" d="M10-16 14-27H25L21-16Z"/>',poses:[
    '-3,-33 -5,-25 -7,-11 1,-19 7,-18 0,-17 7,-16 4,-11 4,0 3,-10 2,0','-3,-33 -5,-25 -7,-11 1,-19 7,-20 0,-17 7,-14 4,-11 4,0 3,-10 2,0']},
  watch:{time:900,extra:'<circle class="w" data-at="4" cx="1" cy="-1" r="3.4"/>',poses:['1,-36 0,-29 0,-15 6,-22 3,-29 -7,-22 -2,-17 -2,-8 -4,0 2,-8 4,0','2,-35 0,-29 0,-15 6,-22 3,-30 -7,-22 -2,-17 -2,-8 -4,0 3,-9 5,-2']},
  cheer:{time:650,extra:'<path class="a" d="M-6-1H6"/>',poses:['0,-41 0,-33 0,-20 -6,-37 -10,-43 6,-37 10,-43 -7,-14 -5,-6 7,-14 5,-6','0,-34 0,-26 0,-12 -7,-22 -11,-28 7,-22 11,-28 -6,-7 -4,0 6,-7 4,0']},
  bike:{time:900,extra:[-14,15].map(x=>`<circle class="x" stroke-width="2.6" cx="${x}" cy="-7.5" r="7.5"/><path class="x" stroke-width="1.1" data-spin="${x},-7.5,7.5" d="M-7 0H7M0-7V7"/>`).join('')+'<path class="x" stroke-width="2.6" d="M-14-7.500-5-19H9L15-7.500M-5-19 1-7.500H-14M1-7.500 9-19 11-26M-8-21H-2"/><path class="l" data-pulse="0" d="M15-32l3-3M17-27h4M12-34v-4"/>',poses:[
    '3,-44 1,-36 -5,-22 6,-28 11,-26 5,-29 11,-25 4.5,-17.8 5,-7.5 2.5,-17.8 -3,-7.5','3,-44 1,-36 -5,-22 6,-28 11,-26 5,-29 11,-25 2.5,-15.8 1,-3.5 2.5,-19.8 1,-11.5','3,-44 1,-36 -5,-22 6,-28 11,-26 5,-29 11,-25 2.5,-17.8 -3,-7.5 4.5,-17.8 5,-7.5','3,-44 1,-36 -5,-22 6,-28 11,-26 5,-29 11,-25 2.5,-19.8 1,-11.5 2.5,-15.8 1,-3.5']},
  think:{time:2200,extra:'<path class="x" d="M-17-11H9M-15-11V0M7-11V0M-15-11V-24M-17-24h4"/><circle class="w" stroke-width="1.5" cx="5" cy="-39" r="1.3"/><circle class="w" stroke-width="1.6" cx="9" cy="-42" r="2"/><rect class="w" x="7" y="-59" width="25" height="15" rx="6.5"/><path class="r" data-pulse="0" d="M12-49q3-6 7-3t7-3"/>',poses:[
    '-3,-35 -5,-27 -7,-13 2,-18 0,-29 -1,-18 5,-14 4,-13 4,0 6,-13 8,0','-1.8,-34.2 -5,-27 -7,-13 2,-18 0,-29 -1,-18 5,-14 4,-13 4,0 6,-13 8,0','-3,-35 -5,-27 -7,-13 2,-18 0,-29 -1,-18 5,-14 4,-13 4,0 6,-13 8,0','-4,-35.8 -5,-27 -7,-13 2,-18 0,-29 -1,-18 5,-14 4,-13 4,0 6,-13 8,0']},
  // The dog has fetched the lead already and waits.
  draw:{time:350,extra:'<path class="x" d="M-13-9H-1M-11-9V0M-3-9V0M5-15H24M22-15V0"/><path class="w" d="M10-16 14-27H25L21-16Z"/><rect class="w" x="6" y="-58" width="26" height="17" rx="3"/><path class="r" d="M10-45 15-52 21-48 28-54"/><circle cx="10" cy="-45" r="1.9" fill="#1d6b4f"/>'
    +[[15,-52,0],[21,-48,.2],[28,-54,.4]].map(([x,y,p])=>`<circle data-pulse="${p}" cx="${x}" cy="${y}" r="1.9" fill="#d6006e"/>`).join('')
    +'<path class="x" stroke-width="3" d="M-29-1Q-29-9-22-14M-22-14V0M-29-1H-25"/><path class="x" data-wag="-29,-1" d="M0 0Q-4-1-4-5"/><g data-bob="1"><circle class="f" cx="-21" cy="-17" r="3.4"/><path class="x" d="M-23-19-25-16M-19-16.500h3"/><path class="l" d="M-16.500-16q3 1 1 5t-3 1 1-5"/></g>',poses:[
    '-3,-33 -5,-25 -7,-11 1,-19 7,-18 0,-17 7,-16 4,-11 4,0 3,-10 2,0','-3,-33 -5,-25 -7,-11 1,-19 7,-20 0,-17 7,-14 4,-11 4,0 3,-10 2,0']},
  heights:{time:1800,extra:'<path class="x" d="M-17-11H9M-15-11V0M7-11V0M-15-11V-24M-17-24h4"/><rect class="w" x="6.5" y="-33" width="5" height="10" rx="1.2" transform="rotate(12 9 -27)"/><rect class="w" x="6" y="-59" width="26" height="17" rx="3"/><path d="M8.500-44.500V-48L13-53 17-49 23-56 29.500-47V-44.500Z" fill="#dfe2ea"/><path class="l" stroke-width="1.8" data-pulse="0" d="M8.500-48 13-53 17-49 23-56 29.500-47"/>',poses:[
    '-2,-35 -5,-27 -7,-13 0,-20 7,-25 -2,-18 6,-22 4,-13 4,0 6,-13 9,0','-1,-34 -5,-27 -7,-13 0,-20 7,-25 -2,-18 6,-22 4,-13 4,0 7,-14 14,-4']},
  load:{time:1100,extra:'<g data-at="4"><path class="b" stroke-width="3" d="M1-8.500V4.500"/><circle class="w" stroke-width="2.2" cx="1" cy="-2" r="4.6"/><path class="r" stroke-width="1.5" d="M-1.500-1 0-3.200 2-1 3.500-3"/></g><path class="w" d="M20-42h7l4 4v12H20Z"/><path class="r" stroke-width="1.6" d="M22.500-29 24.500-33.500 26.500-31 28.500-35"/><path class="l" data-pulse="0" d="M17-34l-3 3 3 3"/><path class="l" data-pulse=".2" d="M12.500-34l-3 3 3 3"/>',poses:[
    '-12,-37 -12,-29 -12,-15 -5,-23 1,-29 -18,-22 -16,-15 -14,-8 -16,0 -10,-8 -8,0','-11,-35.5 -12,-29 -12,-15 -5,-23.5 1,-30.5 -18,-22 -16,-15 -14,-8 -16,0 -10,-8 -8,0']},
  read:{time:1900,extra:'<path class="x" d="M-13-6H3M-11-6V0M1-6V0"/><path class="w" d="M6-24 12-22 18-25V-14L12-11 6-13ZM12-22V-11"/>',poses:['-1,-30 -4,-22 -5,-8 1,-16 7,-17 0,-15 6,-15 5,-12 9,0 4,-9 7,0','.2,-29 -4,-22 -5,-8 1,-16 7,-17 0,-15 6,-15 6,-13 13,-4 4,-9 7,0']},
  sleep:{time:2600,extra:'<path class="r" data-pulse="0" d="M-22-18h6l-6 7h6"/><path class="r" data-pulse=".2" d="M-13-30h7l-7 8h7"/>',poses:['-19,-6 -11,-3 5,-3 -5,-9 -12,-10 -3,-6 1,-2 11,-13 16,0 13,-2 20,-1','-19,-6 -11,-3 5,-3 -5,-10.5 -12,-10 -3,-7 1,-2 11,-13 16,0 13,-2 20,-1']},
  flat:{time:1500,extra:'<path stroke="#1d6b4f" stroke-width="1.8" stroke-linecap="round" d="M-29 1l-2-5M-28 1v-6M-27 1l2-5M25 1l-2-5M26 1v-6M27 1l2-5"/><path class="a" data-pulse="0" d="M-24-14q-3-3 0-6"/><path class="a" data-pulse=".3" d="M-20-16q-3-3 0-6"/>',poses:[
    '-20,-6 -13,-4 3,-3 -9,-10 -15,-14 -6,-3 0,-1 10,-6 18,-1 10,-2 19,0','-20,-6.3 -13,-5.5 3,-3.5 -9,-10.5 -15,-14 -6,-3 0,-1 10,-6 18,-1 10,-2 19,0']},
  won:{time:700,extra:'<path class="r" d="M-3-29 0-21 3-29"/><circle cx="0" cy="-19" r="3.2" fill="#d6006e"/><path class="f" data-at="4" d="M-5-11H6Q6-3 2-2V0H-1V-2Q-5-3-5-11Z"/>',poses:[
    '0,-37 0,-29 0,-15 6,-34 7,-44 -6,-23 -2,-16 -2,-8 -4,0 2,-8 4,0','0,-36.2 0,-29 0,-15 7,-30 7,-37 -6,-23 -2,-16 -2,-8 -4,0 2,-8 4,0']},
  jog:{time:700,extra:'<g data-at="0"><path class="b" stroke-width="1.9" data-tail="1" d="M-4.300-1.500Q-7.300-1.800-8.300 1.800"/></g>',poses:[
    '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5','4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7','4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1','4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0']},
  run:{time:600,extra:'<path class="a" d="M-18-25h-7M-20-18h-9"/>',poses:[
    '7,-37 4,-29 0,-16 10,-21 16,-26 -5,-26 -8,-18 9,-14 8,-4 -5,-8 -14,-10','7,-35 4,-27 0,-14 4,-19 10,-19 0,-20 4,-16 4,-7 0,0 4,-9 -6,-10','7,-37 4,-29 0,-16 -5,-26 -8,-18 10,-21 16,-26 -5,-8 -14,-10 9,-14 8,-4','7,-35 4,-27 0,-14 0,-20 4,-16 4,-19 10,-19 4,-9 -6,-10 4,-7 0,0']},
  lunge:{time:1500,poses:['3,-31 2,-23 0,-11 7,-18 12,-14 -2,-18 -6,-13 11,-10 11,0 -9,-6 -17,0','4,-28 3,-20 0,-8.5 8,-16 12,-13 -1,-15 -5,-11 12.5,-9 11,0 -9,-4.5 -17,0']}
};
const svgPart=(name,values)=>{
  const part=document.createElementNS('http://www.w3.org/2000/svg',name);
  for(const key in values)part.setAttribute(key,values[key]);
  return part;
};
// The looks of the letters above. A part may bring its own width.
const FIGURE_LOOK={b:['none','#20242f',3.6],x:['none','#20242f',2],l:['none','#3a45d6',2.2],r:['none','#d6006e',2.2],a:['none','#8b90a0',2],f:['#20242f','none',0],w:['white','#20242f',1.8]};
// Returns the figure at a place. Its move(t) shows the moment t, in milliseconds. Without a call it stands still in its first pose.
function stickFigure(name,x,y,{left=false,size=1}={}){
  const {time,poses,extra=''}=FIGURES[name],keys=poses.map(p=>p.split(' ').map(q=>q.split(',').map(Number)));
  const figure=svgPart('g',{'data-figure':name,transform:`translate(${x} ${y}) scale(${left?-size:size} ${size})`});
  const body=svgPart('path',{class:'b'}),head=svgPart('circle',{r:5,fill:'#d6006e'});
  // Only our own constants from above are read here.
  const parts=document.importNode(new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">'+extra+'</svg>','image/svg+xml').documentElement,true);
  figure.append(body,head,...parts.childNodes);
  for(const e of figure.querySelectorAll('[class]')){
    const [fill,stroke,width]=FIGURE_LOOK[e.getAttribute('class')];
    for(const [key,value] of Object.entries({fill,stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'}))if(!e.hasAttribute(key))e.setAttribute(key,value);
    e.removeAttribute('class');
  }
  const marked=key=>[...figure.querySelectorAll('[data-'+key+']')].map(e=>[e,...e.dataset[key].split(',').map(Number)]);
  const at=marked('at'),pulse=marked('pulse'),spin=marked('spin'),tail=marked('tail'),bob=marked('bob'),wag=marked('wag');
  const place=t=>{
    const n=keys.length,q=t%time/time*n,i=Math.floor(q),part=q-i,s=n>2?part:(1-Math.cos(part*Math.PI))/2;
    const joints=keys[i].map((p,k)=>p.map((v,d)=>+(v+(keys[(i+1)%n][k][d]-v)*s).toFixed(2))),[h,sh,hip,e1,h1,e2,h2,k1,f1,k2,f2]=joints;
    body.setAttribute('d',`M${sh}L${hip}L${k1}L${f1}M${hip}L${k2}L${f2}M${sh}L${e1}L${h1}M${sh}L${e2}L${h2}`);
    head.setAttribute('cx',h[0]);head.setAttribute('cy',h[1]);
    for(const [e,joint] of at)e.setAttribute('transform',`translate(${joints[joint].join(' ')})`);
  };
  figure.move=t=>{
    place(t);
    for(const [e,start] of pulse){const q=(t/1500-start+1)%1;e.style.opacity=q<.5?1-q*1.4:.15}
    for(const [e,cx,cy,r] of spin)e.setAttribute('transform',`translate(${cx} ${cy}) rotate(${(t*2.2/r%360).toFixed(1)})`);
    for(const [e] of tail)e.setAttribute('transform',`rotate(${(9*Math.sin(4*Math.PI*t/time)).toFixed(1)} -4 -1.5)`);
    for(const [e] of bob)e.setAttribute('transform',`translate(0 ${(-Math.abs(Math.sin(t/420))*1.3).toFixed(2)})`);
    for(const [e,cx,cy] of wag)e.setAttribute('transform',`translate(${cx} ${cy}) rotate(${(18*Math.sin(t/90)).toFixed(1)})`);
  };
  place(0);
  for(const [e,cx,cy] of [...spin,...wag])e.setAttribute('transform',`translate(${cx} ${cy})`);
  return figure;
}
