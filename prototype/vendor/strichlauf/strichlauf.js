/*! Strichlauf 0.3.0, https://github.com/FrnkMrz/strichlauf
 * Code: AGPL-3.0-only. Drawings: CC BY-NC 4.0, no commercial use, Strichlauf, Frank März and contributors. */
// Drawings, CC BY-NC 4.0. Single stick figures: dark round strokes and a pink dot as the head. stickFigure in stick.js puts them anywhere on a page.
// Every figure stands with its feet at 0,0, looks to the right and is about 42 units high.
// A pose names head, shoulder, hip, twice elbow and hand, twice knee and foot. The figure moves from one pose to the next, once around in `time` milliseconds.
// `extra` is what belongs to it: b, x, l, r, a lines, f filled, w with a white face. data-at follows that joint, data-pulse fades, data-tail and data-bob bounce.
const FIGURES={
  forgot:{time:1100,extra:'<g data-at="4"><circle class="w" cx="1" r="4"/><path class="x" stroke-width="1.3" d="M1-2.200V0"/></g><path class="r" data-pulse="0" d="M20-46v-7M20-42h0M26-44v-7M26-40h0"/>',poses:[
    '4,-38 2,-30 0,-16 9,-23 11,-32 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5','5.5,-36 2,-29 0,-14 9,-22 11,-30 -5,-24 -2,-18 3,-7 1,0 1,-7 -6,-7','4,-38 2,-30 0,-16 9,-23 11,-33 -5,-24 -2,-18 -3,-8 -11,-5 7,-10 4,-1','5.5,-36 2,-29 0,-14 9,-23 11,-30 -5,-24 -2,-18 3,-8 -5,-8 3,-7 1,0']},
  desk:{time:350,extra:'<path class="x" d="M-13-9H-1M-11-9V0M-3-9V0M5-15H24M22-15V0"/><path class="w" d="M10-16 14-27H25L21-16Z"/>',poses:[
    '-3,-33 -5,-25 -7,-11 1,-19 7,-18 0,-17 7,-16 4,-11 4,0 3,-10 2,0','-3,-33 -5,-25 -7,-11 1,-19 7,-20 0,-17 7,-14 4,-11 4,0 3,-10 2,0']},
  watch:{time:900,extra:'<circle class="w" data-at="4" cx="1" cy="-1" r="3.4"/>',poses:['1,-36 0,-29 0,-15 6,-22 3,-29 -7,-22 -2,-17 -2,-8 -4,0 2,-8 4,0','2,-35 0,-29 0,-15 6,-22 3,-30 -7,-22 -2,-17 -2,-8 -4,0 3,-9 5,-2']},
  cheer:{time:650,extra:'<path class="a" d="M-6-1H6"/>',poses:['0,-41 0,-33 0,-20 -6,-37 -10,-43 6,-37 10,-43 -7,-14 -5,-6 7,-14 5,-6','0,-34 0,-26 0,-12 -7,-22 -11,-28 7,-22 11,-28 -6,-7 -4,0 6,-7 4,0']},
  sprint:{time:420,extra:'<path class="a" d="M-16-28h-11M-21-21h-12M-24-9h-9"/>',poses:[
    '12,-34 8,-27 0,-15 15,-19 21,-24 -2,-26 -8,-19 12,-15 15,-5 -9,-10 -18,-14','12,-32 8,-25 0,-13 8,-17 14,-17 3,-18 6,-13 5,-7 -1,0 5,-10 -7,-11','12,-34 8,-27 0,-15 -2,-26 -8,-19 15,-19 21,-24 -9,-10 -18,-14 12,-15 15,-5','12,-32 8,-25 0,-13 3,-18 6,-13 8,-17 14,-17 5,-10 -7,-11 5,-7 -1,0']},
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
// Draws the figures from figures.js, and knows the looks of the letters.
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
  const at=marked('at'),pulse=marked('pulse'),tail=marked('tail'),bob=marked('bob'),wag=marked('wag');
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
    for(const [e] of tail)e.setAttribute('transform',`rotate(${(9*Math.sin(4*Math.PI*t/time)).toFixed(1)} -4 -1.5)`);
    for(const [e] of bob)e.setAttribute('transform',`translate(0 ${(-Math.abs(Math.sin(t/420))*1.3).toFixed(2)})`);
    for(const [e,cx,cy] of wag)e.setAttribute('transform',`translate(${cx} ${cy}) rotate(${(18*Math.sin(t/90)).toFixed(1)})`);
  };
  place(0);
  for(const [e,cx,cy] of wag)e.setAttribute('transform',`translate(${cx} ${cy})`);
  return figure;
}
// Every motif has a file of its own in src/motive and enters itself here: its title, its drawings and the rules for its part in the story.
// Drawings are CC BY-NC 4.0, everything else is AGPL-3.0. What the rules mean is explained in docs/szenen-bauen.md.
const STORY_FIGURES={},STORY_THINGS={},STORY_RULES={},STORY_MOTIFS=[];
function motif(title,{figures={},things={},rules={}}){
  for(const [all,own] of [[STORY_FIGURES,figures],[STORY_THINGS,things],[STORY_RULES,rules]])for(const [name,what] of Object.entries(own)){
    if(name in all)throw new Error(`Den Namen ${name} gibt es schon (${title}).`);
    all[name]=what;
  }
  STORY_MOTIFS.push({title,file:motif.file,figures:Object.keys(figures),things:Object.keys(things),rules:Object.keys(rules)});
}
motif("Seilspringen ohne Seil",{
  figures:{
    airRope:{time:680,poses:[
      "0,-36 0,-28 0,-14 7,-23 11,-19 -7,-23 -11,-19 2,-7 2,0 -2,-7 -2,0",
      "0,-41 0,-33 0,-19 7,-27 12,-24 -7,-27 -12,-24 2,-12 2,-5 -2,-12 -2,-5"
    ]}
  },
  rules:{
    airRope:{before:1,ms:2600}
  }
});
motif("Wecker ausschalten",{
  figures:{
    alarmClock:{"time":900,"poses":["-12,-14 -6,-13 6,-13 -1,-18 6,-22 -2,-15 4,-16 14,-13 22,-11 13,-11 21,-10","-12,-14 -6,-13 6,-13 -4,-22 -14,-18 -2,-15 4,-16 14,-13 22,-11 13,-11 21,-10"],"floor":"<path class=\"x\" d=\"M-22-9H26M-20-9V0M24-9V0M-22-9V-18M-32-12H-24M-28-12V0\"/>","air":"<circle cx=\"-28\" cy=\"-16\" r=\"4\" fill=\"#fff1c2\" stroke=\"#20242f\" stroke-width=\"1.4\"/><path d=\"M-31-20-29-22M-25-20-27-22M-28-16V-18M-28-16H-26\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.2\"/><path class=\"l\" data-do=\"pulse\" data-p=\"0\" d=\"M-34-19-36-21M-22-19-20-21\"/>"}
  },
  rules:{
    alarmClock:{"ms":2600}
  }
});
motif("Sprunggelenk kreisen",{
  figures:{
    ankleCircle:{time:1200,poses:[
      "0,-37 0,-29 0,-15 6,-22 8,-15 -6,-22 -8,-15 6,-11 12,-5 -1,-8 -1,0",
      "0,-37 0,-29 0,-15 6,-22 8,-15 -6,-22 -8,-15 6,-10 10,-2 -1,-8 -1,0",
      "0,-37 0,-29 0,-15 6,-22 8,-15 -6,-22 -8,-15 6,-10 8,-5 -1,-8 -1,0",
      "0,-37 0,-29 0,-15 6,-22 8,-15 -6,-22 -8,-15 6,-11 10,-8 -1,-8 -1,0"
    ]}
  },
  rules:{
    ankleCircle:{before:1,ms:2600}
  }
});
motif('Armkreisen',{
  figures:{
    arms:{time:1300,poses:[
      '0,-37 0,-29 0,-15 8,-29 15,-29 -8,-29 -15,-29 2,-8 4,0 -2,-8 -4,0',
      '0,-37 0,-29 0,-15 5.7,-23.3 10.6,-18.4 -5.7,-34.7 -10.6,-39.6 2,-8 4,0 -2,-8 -4,0',
      '0,-37 0,-29 0,-15 0,-21 0,-14 -0,-37 -0,-44 2,-8 4,0 -2,-8 -4,0',
      '0,-37 0,-29 0,-15 -5.7,-23.3 -10.6,-18.4 5.7,-34.7 10.6,-39.6 2,-8 4,0 -2,-8 -4,0',
      '0,-37 0,-29 0,-15 -8,-29 -15,-29 8,-29 15,-29 2,-8 4,0 -2,-8 -4,0',
      '0,-37 0,-29 0,-15 -5.7,-34.7 -10.6,-39.6 5.7,-23.3 10.6,-18.4 2,-8 4,0 -2,-8 -4,0',
      '0,-37 0,-29 0,-15 -0,-37 -0,-44 0,-21 0,-14 2,-8 4,0 -2,-8 -4,0',
      '0,-37 0,-29 0,-15 5.7,-34.7 10.6,-39.6 -5.7,-23.3 -10.6,-18.4 2,-8 4,0 -2,-8 -4,0'
    ]}
  },
  rules:{
    arms:{before:1,ms:2600}
  }
});
motif('Bäckerei',{
  things:{
    bakery:'<path class="w" stroke-width="3" d="M-24 1V-30H24V1Z"/><path class="b" stroke-width="3" d="M-8 0V-18H4V0"/><path class="w" stroke-width="2.5" d="M-28-42H28L24-30H-24Z"/><path class="r" d="M-14-41v10M0-41v10M14-41v10"/><path class="x" d="M9-19h10v9H9Z"/><path class="l" data-do="pulse" data-p="0" d="M10-48q-3-3 0-6"/><path class="l" data-do="pulse" data-p=".3" d="M16-48q-3-3 0-6"/>'
  },
  rules:{
    BAKERY:{place:74}
  }
});
motif('Heuballen',{
  figures:{
    bales:{time:820,poses:[
      '10,-49 6,-42 0,-30 13,-37 19,-33 -1,-41 -8,-38 12,-31 22,-29 -8,-27 -17,-29',
      '10,-47 6,-40 0,-28 13,-35 19,-31 -1,-39 -8,-36 12,-28 21,-23 -8,-25 -17,-26'
    ],
      floor:'<circle cx="0" cy="-9" r="10" fill="#f2c230" stroke="#20242f" stroke-width="1.8"/><path d="M0-9a3 3 0 1 1-3 3 6 6 0 1 1 9 3M-9 1H-13M9 1H14" fill="none" stroke="#20242f" stroke-width="1.4" stroke-linecap="round"/>'}
  },
  rules:{
    bales:{weather:['sun','rain','mixed'],over:[-46,16],jump:true,vault:true}
  }
});
// A temple gate cut in two, and between the halves there is only sky.
motif('Ziel am Tempeltor auf Bali',{
  things:{
    baliTor:'<path d="M-13 1L-13 -59L-17 -55L-17 -50L-22 -50L-22 -42L-27 -42L-27 -33L-33 -33L-33 -22L-39 -22L-39 -9L-46 -9L-46 1ZM13 1L13 -59L17 -55L17 -50L22 -50L22 -42L27 -42L27 -33L33 -33L33 -22L39 -22L39 -9L46 -9L46 1Z" fill="#a9adb8" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M-15 -46H-20M-15 -37H-25M-15 -27H-31M-15 -15H-37M-15 -4H-44M15 -46H20M15 -37H25M15 -27H31M15 -15H37M15 -4H44" stroke="#757b8a" stroke-width="2"/><path d="M-13-47H13M-13-38H13" stroke="#20242f" stroke-width="1"/><path d="M-12-47H12V-38H-12Z" fill="white"/><path d="M-12 -47h3v3h-3ZM-6 -47h3v3h-3ZM0 -47h3v3h-3ZM6 -47h3v3h-3ZM-9 -44h3v3h-3ZM-3 -44h3v3h-3ZM3 -44h3v3h-3ZM9 -44h3v3h-3ZM-12 -41h3v3h-3ZM-6 -41h3v3h-3ZM0 -41h3v3h-3ZM6 -41h3v3h-3Z" fill="#20242f"/>'
  }
});
// An arch full of air at the start and one at the finish.
motif('Aufblasbarer Start- und Zielbogen',{
  things:{
    startBalloon:'<path d="M-37 0V-28Q-37-52-14-52H14Q37-52 37-28V0" fill="none" stroke="#20242f" stroke-width="14.5"/><path d="M-37 0V-28Q-37-52-14-52H14Q37-52 37-28V0" fill="none" stroke="#f2c230" stroke-width="11.5"/><path d="M-42.5-14h11M31.5-14h11M-42-30l11 2M42-30l-11 2" fill="none" stroke="#20242f" stroke-width="1.6"/><text x="0" y="-48.6" text-anchor="middle" font-size="9.5" font-weight="800" letter-spacing="1.6" fill="#20242f">START</text>',
    finishBalloon:'<path d="M-37 0V-28Q-37-52-14-52H14Q37-52 37-28V0" fill="none" stroke="#20242f" stroke-width="14.5"/><path d="M-37 0V-28Q-37-52-14-52H14Q37-52 37-28V0" fill="none" stroke="#d6006e" stroke-width="11.5"/><path d="M-42.5-14h11M31.5-14h11M-42-30l11 2M42-30l-11 2" fill="none" stroke="white" stroke-width="1.6"/><path d="M-16.5 -56.5h33v9h-33Z" fill="white"/><path d="M-16.5 -56.5h3v3h-3ZM-10.5 -56.5h3v3h-3ZM-4.5 -56.5h3v3h-3ZM1.5 -56.5h3v3h-3ZM7.5 -56.5h3v3h-3ZM13.5 -56.5h3v3h-3ZM-13.5 -53.5h3v3h-3ZM-7.5 -53.5h3v3h-3ZM-1.5 -53.5h3v3h-3ZM4.5 -53.5h3v3h-3ZM10.5 -53.5h3v3h-3ZM-16.5 -50.5h3v3h-3ZM-10.5 -50.5h3v3h-3ZM-4.5 -50.5h3v3h-3ZM1.5 -50.5h3v3h-3ZM7.5 -50.5h3v3h-3ZM13.5 -50.5h3v3h-3Z" fill="#20242f"/>'
  }
});
motif('Absperrung',{
  figures:{
    barrier:{time:820,poses:[
      '10,-49 6,-42 0,-30 13,-37 19,-33 -1,-41 -8,-38 12,-31 22,-29 -8,-27 -17,-29',
      '10,-47 6,-40 0,-28 13,-35 19,-31 -1,-39 -8,-36 12,-28 21,-23 -8,-25 -17,-26'
    ],
      floor:'<path d="M-15 1V-15M15 1V-15M-20 1H-10M10 1H20" stroke="#20242f" stroke-width="2.4" stroke-linecap="round"/><path d="M-20-17H20V-9H-20Z" fill="white"/><path d="M-20-9l6-8h7l-6 8ZM-6-9l6-8h7l-6 8ZM8-9l6-8h6v1l-5 7Z" fill="#d21f2b"/><path d="M-20-17H20V-9H-20Z" fill="none" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><circle data-do="pulse" data-p="0" cx="-15" cy="-19.5" r="2.6" fill="#f2c230" stroke="#20242f" stroke-width="1"/><circle data-do="pulse" data-p=".5" cx="15" cy="-19.5" r="2.6" fill="#f2c230" stroke="#20242f" stroke-width="1"/>'}
  },
  things:{
    barrier:'<path class="x" stroke-width="2.4" d="M-46-16H46M-46-6H46M-42-16V1M-14-16V1M14-16V1M42-16V1"/>'
  },
  rules:{
    barrier:{over:[-50,16]}
  }
});
motif('Im Bett',{
  figures:{
    bed:{time:2600,poses:[
      '-19,-18 -11,-15 5,-15 -5,-21 -12,-22 -3,-18 1,-14 11,-25 16,-12 13,-14 20,-13',
      '-19,-18 -11,-15 5,-15 -5,-22.5 -12,-22 -3,-19 1,-14 11,-25 16,-12 13,-14 20,-13'
    ],
      floor:'<path class="b" d="M-29 0V-22M27 0V-15M-29-8H27" stroke-width="3"/><path class="w" d="M-27-14.5H-14V-9H-27Z"/><g transform="translate(0 -13)"><g class="r"><path d="M-22-18h6l-6 7h6"/><path d="M-13-30h7l-7 8h7"/></g></g>'}
  },
  rules:{
    bed:{ms:7000}
  }
});
motif('Hinter dem Busch',{
  figures:{
    behindBush:{time:3600,poses:[
      '0,-27 0,-19 -3,-7 5,-13 2,-9 -6,-13 -4,-8 5,-10 3,-4 3,-9 1,-4',
      '4,-27 0,-19 -3,-7 5,-13 2,-9 -6,-13 -4,-8 5,-10 3,-4 3,-9 1,-4',
      '4,-27 0,-19 -3,-7 5,-13 2,-9 -6,-13 -4,-8 5,-10 3,-4 3,-9 1,-4',
      '0,-21 0,-16 -3,-7 5,-13 2,-9 -6,-13 -4,-8 5,-10 3,-4 3,-9 1,-4',
      '-4,-27 0,-19 -3,-7 5,-13 2,-9 -6,-13 -4,-8 5,-10 3,-4 3,-9 1,-4',
      '-4,-27 0,-19 -3,-7 5,-13 2,-9 -6,-13 -4,-8 5,-10 3,-4 3,-9 1,-4',
      '0,-21 0,-16 -3,-7 5,-13 2,-9 -6,-13 -4,-8 5,-10 3,-4 3,-9 1,-4'
    ],
      air:'<g data-do="follow" data-j="0"><path class="b" d="M-4.3-1.5Q-7.3-1.8-8.3 1.8" stroke-width="1.9"/></g><ellipse cx="14" cy=".3" rx="9" ry="1.2" fill="#3a45d6" opacity=".45"/><g fill="#2f8a63"><path d="M-23 1Q-24-17 0-18Q24-17 23 1Z"/><circle cx="-21" cy="-3.5" r="4.4"/><circle cx="-20" cy="-7.8" r="4.4"/><circle cx="-17" cy="-11.7" r="4.4"/><circle cx="-12.3" cy="-14.8" r="4.4"/><circle cx="-6.5" cy="-16.8" r="4.4"/><circle cx="0" cy="-17.5" r="4.4"/><circle cx="6.5" cy="-16.8" r="4.4"/><circle cx="12.3" cy="-14.8" r="4.4"/><circle cx="17" cy="-11.7" r="4.4"/><circle cx="20" cy="-7.8" r="4.4"/><circle cx="21" cy="-3.5" r="4.4"/></g><g fill="#1d6b4f"><ellipse cx="-15" cy="-7" rx="2.3" ry="1.1" transform="rotate(-35 -15 -7)"/><ellipse cx="-8" cy="-12" rx="2.3" ry="1.1" transform="rotate(30 -8 -12)"/><ellipse cx="-4" cy="-5" rx="2.3" ry="1.1" transform="rotate(-30 -4 -5)"/><ellipse cx="3" cy="-12" rx="2.3" ry="1.1" transform="rotate(-35 3 -12)"/><ellipse cx="8" cy="-6" rx="2.3" ry="1.1" transform="rotate(30 8 -6)"/><ellipse cx="14" cy="-11" rx="2.3" ry="1.1" transform="rotate(-30 14 -11)"/><ellipse cx="17" cy="-4" rx="2.3" ry="1.1" transform="rotate(25 17 -4)"/></g>'}
  },
  rules:{
    behindBush:{people:1,halt:true}
  }
});
motif('Hinter dem Baum',{
  figures:{
    behindTree:{time:3200,poses:[
      '-11,-38 -11,-30 -9,-16 -3,-28 5,-31 -8,-22 -2,-17 -12,-8 -16,0 -5,-8 -5,0',
      '-12.5,-37 -11.5,-30 -9,-16 -3,-28 5,-31 -8,-22 -2,-17 -12,-8 -16,0 -5,-8 -5,0',
      '-12.5,-37 -11.5,-30 -9,-16 -3,-28 5,-31 -8,-22 -2,-17 -12,-8 -16,0 -5,-8 -5,0',
      '-10,-37.5 -11,-30 -9,-16 -3,-28 5,-31 -8,-22 -2,-17 -12,-8 -16,0 -5,-8 -5,0'
    ],
      floor:'<path class="b" d="M12-38 25-52M10-42 0-52" stroke-width="4"/><path class="f" d="M2.5 0Q6-6 6-14V-52H17V-14Q17-6 20.5 0Z"/><g fill="#2f8a63"><circle cx="12" cy="-62" r="15"/><circle cx="-1" cy="-57" r="9.5"/><circle cx="26" cy="-57" r="10.5"/><circle cx="3" cy="-68" r="9.5"/><circle cx="21" cy="-69" r="10"/><circle cx="12" cy="-53" r="10"/></g><path d="M2-62l3-3M12-70l3-3M20-61l3-3M9-56l3-3M27-54l3-3" stroke="#1d6b4f" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
      air:'<path class="l" data-do="pulse" data-p="0" d="M.5-16.5Q4-17.5 7-14" stroke-width="1.6"/><ellipse cx="15" cy=".3" rx="10" ry="1.4" fill="#3a45d6" opacity=".45"/>'}
  },
  rules:{
    behindTree:{halt:true,ms:4200}
  }
});
motif('Auf der Bank',{
  figures:{
    bench:{time:1900,poses:[
      '-3,-32 -4,-24 -4,-10 2,-19 7,-13 -10,-20 -14,-21 5,-10 6,0 4,-9 2,0',
      '-3,-30.8 -4,-23.4 -4,-10 2,-19 7,-13 -10,-20 -14,-21 6,-11 11,-4 4,-9 2,0'
    ],
      floor:'<path class="x" d="M-17-8H9M-15-8V0M7-8V0M-17-21H-8M-16-21V-8"/>'}
  },
  rules:{
    bench:{people:1,halt:true}
  }
});
motif('Rumpfbeuge',{
  figures:{
    bend:{time:2400,poses:[
      '8,-34 5,-27 0,-15 5,-36 13,-41 -2,-22 -4,-15 4,-8 7,0 -4,-8 -7,0',
      '-8,-34 -5,-27 0,-15 2,-22 4,-15 -5,-36 -13,-41 4,-8 7,0 -4,-8 -7,0'
    ]}
  },
  rules:{
    bend:{before:1,ms:2600}
  }
});
motif('Blase am Fuß',{
  figures:{
    blister:{time:900,poses:[
      '-6,-28 -8,-20 -11,-4 0,-16 6,-12 -1,-13 4,-9 0,-14 7,-8 4,-3 13,0',
      '-4,-26.5 -7,-19.5 -11,-4 0,-16 5,-13 -1,-13 5,-10 0,-14 7,-8 4,-3 13,0'
    ],
      air:'<circle data-do="pulse" data-p="0" cx="9" cy="-8" r="3" fill="#d6006e"/><path class="r" data-do="pulse" data-p=".1" d="M13-13l3-3M15-8h4"/><path class="f" d="M20 0v-6h4l2 3h5v3Z"/>'}
  },
  rules:{
    blister:{halt:true}
  }
});
motif('Blumenstrauß',{
  figures:{
    bouquet:{time:1500,poses:[
      '0,-34 0,-27 0,-13 6,-20 13,-21 -4,-20 -2,-14 -2,-6 -3,0 2,-6 3,0',
      '1,-33.5 0,-27 0,-13 6,-21 6,-31 -4,-20 -2,-14 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<g data-do="follow" data-j="4"><path d="M-2 5 3 5 6-5-5-5Z" fill="#9fb0f5" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><circle cx="-4" cy="-7" r="2.6" fill="#d6006e" stroke="#20242f" stroke-width=".8"/><circle cx="-4" cy="-7" r="1.0" fill="white"/><circle cx="5" cy="-7" r="2.6" fill="#f2c230" stroke="#20242f" stroke-width=".8"/><circle cx="5" cy="-7" r="1.0" fill="white"/><circle cx="0.5" cy="-9.5" r="2.6" fill="#ff9fc6" stroke="#20242f" stroke-width=".8"/><circle cx="0.5" cy="-9.5" r="1.0" fill="white"/></g>'}
  },
  rules:{
    bouquet:{beside:{FLORIST:48},halt:true}
  }
});
// The run begins at the gate and goes on through the city behind it.
motif('Start am Brandenburger Tor',{
  things:{
    brandenburg:'<path d="M-46.2-1V-34H-39.8V-1ZM-30.2-1V-34H-23.8V-1ZM-14.2-1V-34H-7.8V-1ZM7.8-1V-34H14.2V-1ZM23.8-1V-34H30.2V-1ZM39.8-1V-34H46.2V-1Z" fill="#ecd9b0" stroke="#20242f" stroke-width="1.3"/><path d="M-43-4V-31M-27-4V-31M-11-4V-31M11-4V-31M27-4V-31M43-4V-31" stroke="#d8bf8c" stroke-width="1.2"/><path d="M-50 1V-2H-6V1ZM6 1V-2H50V1Z" fill="#d8bf8c" stroke="#20242f" stroke-width="1"/><path d="M-49-34V-40H49V-34Z" fill="#ecd9b0" stroke="#20242f" stroke-width="1.4"/><path d="M-32-40V-46.5H32V-40Z" fill="#d8bf8c" stroke="#20242f" stroke-width="1.4"/><g fill="none" stroke="#4f8a70" stroke-linecap="round" stroke-linejoin="round"><path d="M-9-47V-54M-9-52-4-51M-13-47H-3" stroke-width="2.4"/><path d="M-12.5-47V-59" stroke-width="1"/><path d="M-1-51.5H5L9-56 11.5-54.5M7-51.5H12L16-56 18.5-54.5" stroke-width="2.6"/><path d="M-1-51-2-47M4.5-51 6-47M8-51 9-47M12.5-51 15-48" stroke-width="1.5"/></g><circle cx="-9" cy="-56.6" r="1.9" fill="#4f8a70"/><rect x="-20" y="-41" width="40" height="11" rx="1" fill="#3a45d6" stroke="#20242f" stroke-width="1.4"/><text x="0" y="-32.4" text-anchor="middle" font-size="8.4" font-weight="800" letter-spacing="1.4" fill="white">START</text>'
  }
});
motif('Brücke über den Fluss',{
  things:{
    river:'<path class="l" d="M-20 0q3.5-3 7 0t7 0 7 0 7 0 7 0 5 0"/><path class="l" d="M-13 4.5q3.5-3 7 0t7 0 7 0"/>'
  },
  rules:{
    river:{shown:'BRIDGE'}
  }
});
motif("Zähne putzen",{
  figures:{
    brushTeeth:{"time":380,"poses":["1,-36 0,-29 0,-15 7,-26 4,-34 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0","1,-36 0,-29 0,-15 8,-25 6,-34 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-3 0H4\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></g>"}
  },
  rules:{
    brushTeeth:{"ms":3000}
  }
});
// Two poles, pennants and a cloth: the village has put it up itself.
motif('Start und Ziel beim Dorflauf',{
  things:{
    startBunting:'<path class="x" d="M-32 1V-54M32 1V-54"/><path d="M-32-52Q0-40 32-52" fill="none" stroke="#20242f" stroke-width="1.1"/><path d="M-31.2 -52.0L-24.8 -49.4L-28.0 -43.7Z" fill="#d6006e"/><path d="M-23.2 -49.4L-16.8 -47.5L-20.0 -41.4Z" fill="#f2c230"/><path d="M-15.2 -47.5L-8.8 -46.4L-12.0 -39.9Z" fill="#3a45d6"/><path d="M-7.2 -46.4L-0.8 -46.0L-4.0 -39.2Z" fill="#e8602c"/><path d="M0.8 -46.0L7.2 -46.4L4.0 -39.2Z" fill="#d6006e"/><path d="M8.8 -46.4L15.2 -47.5L12.0 -39.9Z" fill="#f2c230"/><path d="M16.8 -47.5L23.2 -49.4L20.0 -41.4Z" fill="#3a45d6"/><path d="M24.8 -49.4L31.2 -52.0L28.0 -43.7Z" fill="#e8602c"/><path d="M-32-37H32M-32-24H32" fill="none" stroke="#20242f" stroke-width="1"/><rect x="-24" y="-37" width="48" height="13" fill="white" stroke="#20242f" stroke-width="1.6"/><text x="0" y="-27" text-anchor="middle" font-size="9.5" font-weight="800" letter-spacing="1.4" fill="#1d6b4f">START</text>',
    finishBunting:'<path class="x" d="M-32 1V-54M32 1V-54"/><path d="M-32-52Q0-40 32-52" fill="none" stroke="#20242f" stroke-width="1.1"/><path d="M-31.2 -52.0L-24.8 -49.4L-28.0 -43.7Z" fill="#d6006e"/><path d="M-23.2 -49.4L-16.8 -47.5L-20.0 -41.4Z" fill="#f2c230"/><path d="M-15.2 -47.5L-8.8 -46.4L-12.0 -39.9Z" fill="#3a45d6"/><path d="M-7.2 -46.4L-0.8 -46.0L-4.0 -39.2Z" fill="#e8602c"/><path d="M0.8 -46.0L7.2 -46.4L4.0 -39.2Z" fill="#d6006e"/><path d="M8.8 -46.4L15.2 -47.5L12.0 -39.9Z" fill="#f2c230"/><path d="M16.8 -47.5L23.2 -49.4L20.0 -41.4Z" fill="#3a45d6"/><path d="M24.8 -49.4L31.2 -52.0L28.0 -43.7Z" fill="#e8602c"/><path d="M-32-37H32M-32-24H32" fill="none" stroke="#20242f" stroke-width="1"/><rect x="-24" y="-37" width="48" height="13" fill="white" stroke="#20242f" stroke-width="1.6"/><path d="M-24 -36.5h4v4h-4ZM-16 -36.5h4v4h-4ZM-8 -36.5h4v4h-4ZM0 -36.5h4v4h-4ZM8 -36.5h4v4h-4ZM16 -36.5h4v4h-4ZM-20 -33h4v4h-4ZM-12 -33h4v4h-4ZM-4 -33h4v4h-4ZM4 -33h4v4h-4ZM12 -33h4v4h-4ZM20 -33h4v4h-4ZM-24 -29h4v4h-4ZM-16 -29h4v4h-4ZM-8 -29h4v4h-4ZM0 -29h4v4h-4ZM8 -29h4v4h-4ZM16 -29h4v4h-4Z" fill="#20242f"/>'
  }
});
motif('Burpee',{
  figures:{
    burpee:{time:2800,poses:[
      '0,-37 0,-29 0,-15 5,-22 4,-15 -5,-22 -4,-15 2,-8 2,0 -2,-8 -2,0',
      '13,-20 9,-14 -5,-10 11,-7 13,0 9,-7 11,0 4,-9 0,0 2,-9 -2,0',
      '19,-18 13,-15 -3,-10 13,-8 13,0 11,-8 11,0 -12,-5 -21,0 -13,-5 -22,0',
      '20,-8 14,-5 -3,-5 6,-9 13,0 5,-8 11,0 -12,-3 -21,0 -13,-3 -22,0',
      '19,-18 13,-15 -3,-10 13,-8 13,0 11,-8 11,0 -12,-5 -21,0 -13,-5 -22,0',
      '13,-20 9,-14 -5,-10 11,-7 13,0 9,-7 11,0 4,-9 0,0 2,-9 -2,0',
      '0,-46 0,-38 0,-24 5,-44 3,-51 -5,-44 -3,-51 2,-17 0,-9 -2,-17 -4,-9'
    ]}
  },
  rules:{
    burpee:{ms:5600}
  }
});
motif("Anfersen",{
  figures:{
    buttKicks:{time:720,poses:[
      "1,-37 0,-29 0,-15 6,-23 10,-25 -5,-23 -8,-18 1,-7 -6,-13 0,-8 1,0",
      "1,-39 0,-31 0,-17 -5,-24 -8,-21 6,-24 9,-20 1,-9 1,-1 1,-9 0,-1",
      "1,-37 0,-29 0,-15 -5,-23 -9,-25 6,-23 8,-18 0,-8 1,0 1,-7 -6,-13",
      "1,-39 0,-31 0,-17 5,-24 8,-21 -6,-24 -9,-20 1,-9 0,-1 1,-9 1,-1"
    ]}
  },
  rules:{
    buttKicks:{before:1,ms:2600}
  }
});
motif("Waden dehnen",{
  figures:{
    calfStretch:{time:1600,poses:[
      "6,-34 3,-26 -3,-14 10,-26 17,-27 8,-24 15,-25 4,-8 6,0 -9,-7 -15,0",
      "9,-33 5,-25 -1,-13 12,-25 18,-26 10,-23 16,-24 6,-8 6,0 -9,-6.5 -15,0"
    ]}
  },
  rules:{
    calfStretch:{before:1,ms:2600}
  }
});
motif('Radschlagen',{
  figures:{
    cartwheel:{time:1300,poses:[
      '0,-37 0,-29 0,-15 6,-35 10,-42 -6,-35 -10,-42 5,-8 9,0 -5,-8 -9,0',
      '11,-36.5 7,-29.6 0,-17.5 15.2,-31.8 22.2,-35.9 4.8,-37.8 4.8,-45.9 0.8,-8.9 0.3,0 -7.8,-13.9 -15.3,-9',
      '19.1,-26.3 12.1,-22.3 0,-15.3 20.3,-20.1 28.4,-20.1 14.3,-30.5 18.4,-37.5 -3.6,-7.5 -8.5,0 -8.6,-16.1 -17.5,-15.6',
      '22,-10 14,-10 0,-10 20,-4 27,0 20,-16 27,-20 -7,-5 -15,-1 -7,-15 -15,-19',
      '19.1,-11.2 12.1,-15.2 -0,-22.2 14.3,-7 18.4,0 20.3,-17.4 28.4,-17.3 -8.6,-21.3 -17.5,-21.9 -3.6,-30 -8.5,-37.5',
      '11,-9.3 7,-16.3 -0,-28.4 4.8,-8.1 4.8,0 15.2,-14.1 22.2,-10 -7.8,-31.9 -15.3,-36.9 0.8,-36.9 0.3,-45.9',
      '0,-5 0,-13 -0,-27 -6,-7 -10,0 6,-7 10,0 -5,-34 -9,-42 5,-34 9,-42',
      '-11,-9.3 -7,-16.3 0,-28.4 -15.2,-14.1 -22.2,-10 -4.8,-8.1 -4.8,0 -0.8,-36.9 -0.3,-45.9 7.8,-31.9 15.3,-36.9',
      '-19.1,-11.2 -12.1,-15.2 0,-22.2 -20.3,-17.4 -28.4,-17.3 -14.3,-7 -18.4,0 3.6,-30 8.5,-37.5 8.6,-21.3 17.5,-21.9',
      '-22,-10 -14,-10 0,-10 -20,-16 -27,-20 -20,-4 -27,0 7,-15 15,-19 7,-5 15,-1',
      '-19.1,-26.3 -12.1,-22.3 0,-15.3 -14.3,-30.5 -18.4,-37.5 -20.3,-20.1 -28.4,-20.1 8.6,-16.1 17.5,-15.6 3.6,-7.5 8.5,0',
      '-11,-36.5 -7,-29.6 0,-17.5 -4.8,-37.8 -4.8,-45.9 -15.2,-31.8 -22.2,-35.9 7.8,-13.9 15.3,-9 -0.8,-8.9 -0.3,0'
    ]}
  },
  rules:{
    cartwheel:{rush:1300,speed:70}
  }
});
motif("Katze-Kuh",{
  figures:{
    catCow:{time:1800,poses:[
      "15,-14 9,-16 -7,-16 9,-8 10,0 7,-8 8,0 -8,-8 -10,0 -10,-8 -12,0",
      "15,-19 9,-13 -7,-14 9,-7 10,0 7,-7 8,0 -8,-7 -10,0 -10,-7 -12,0"
    ]}
  },
  rules:{
    catCow:{ms:2600}
  }
});
motif("Mit Katze im Sessel",{
  figures:{
    catLap:{"time":1200,"poses":["-3,-30 -6,-22 -7,-10 1,-16 7,-14 -2,-16 3,-14 3,-10 9,0 1,-9 7,0","-3,-30 -6,-22 -7,-10 1,-17 5,-14 -2,-16 3,-14 3,-10 9,0 1,-9 7,0"],"floor":"<path class=\"x\" d=\"M-15-8H4M-15-8V-24M-13-8V0M2-8V0\"/>","air":"<ellipse cx=\"4\" cy=\"-12\" rx=\"5.5\" ry=\"3.2\" fill=\"#8a5a33\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle cx=\"9\" cy=\"-14\" r=\"2.5\" fill=\"#8a5a33\" stroke=\"#20242f\" stroke-width=\"1.1\"/><path d=\"M-1-12Q-5-16-3-20\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>"}
  },
  rules:{
    catLap:{"ms":5200}
  }
});
motif('Kleidung vom Stuhl',{
  things:{
    chair:'<path d="M-9 0V-19M9 0V-19M-9-19H9M9-19V-43M9-43H4M9-32H4" fill="none" stroke="#8a5a33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><g data-do="fetch" data-p="700" data-x="2" data-y="-25"><path d="M-3-5-8-2-6 2-4 1V7H4V1L6 2 8-2 3-5Q0-2-3-5Z" fill="#d6006e" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g><g data-do="fetch" data-p="1500" data-x="7" data-y="-38"><path d="M-5-5H5L6 6H1L0-1-1 6H-6Z" fill="#3640d6" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g><g data-do="fetch" data-p="2300" data-x="-4" data-y="-22"><path d="M-3-5H2V0L6 3Q7 6 3 6L-3 3Z" fill="#f2c230" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g>'
  },
  rules:{
    CHAIR:{wear:true}
  }
});
motif('Vom Hund verfolgt',{
  figures:{
    chased:{time:440,poses:[
      '26,-34 22,-27 14,-15 29,-19 35,-24 12,-26 6,-19 26,-15 29,-5 5,-10 -4,-14',
      '26,-32 22,-25 14,-13 22,-17 28,-17 17,-18 20,-13 19,-7 13,0 19,-10 7,-11',
      '26,-34 22,-27 14,-15 12,-26 6,-19 29,-19 35,-24 5,-10 -4,-14 26,-15 29,-5',
      '26,-32 22,-25 14,-13 17,-18 20,-13 22,-17 28,-17 19,-10 7,-11 19,-7 13,0'
    ],
      air:'<g data-do="bob"><path class="x" d="M-29-10H-18M-29-10-33-15M-18-10-14-15M-29-10-33-2M-28-10-25-2M-19-10-22-2M-18-10-13-3" stroke-width="3"/><circle class="f" cx="-13" cy="-15" r="3.2"/></g><path class="r" data-do="pulse" data-p="0" d="M-8-20l3-2M-7-15h4"/>'}
  },
  rules:{
    chased:{rush:3600,speed:130}
  }
});
motif('Jubeln',{
  figures:{
    cheer:{time:650,poses:[
      '0,-41 0,-33 0,-20 -6,-37 -10,-43 6,-37 10,-43 -7,-14 -5,-6 7,-14 5,-6',
      '0,-34 0,-26 0,-12 -7,-22 -11,-28 7,-22 11,-28 -6,-7 -4,0 6,-7 4,0'
    ],
      air:'<path class="a" d="M-6-1H6"/>'}
  },
  rules:{
    cheer:{faces:true}
  }
});
motif('Kirche',{
  things:{
    church:'<path class="w" stroke-width="3" stroke-linejoin="round" d="M-20 1V-34L-12-48-4-34V1ZM-4 1V-22H22V1Z"/><path class="x" d="M-12-48v-8M-15-53h6M4-14v6M13-14v6"/><path class="b" stroke-width="3" d="M-12 0V-9"/>'
  },
  rules:{
    CHURCH:{place:[60,true]}
  }
});
motif("Bergsteiger",{
  figures:{
    climbers:{time:760,poses:[
      "18,-16 12,-14 -4,-11 12,-7 13,0 10,-7 11,0 4,-11 0,-2 -13,-6 -21,0",
      "18,-16 12,-14 -4,-11 12,-7 13,0 10,-7 11,0 -13,-6 -21,0 4,-11 0,-2"
    ]}
  },
  rules:{
    climbers:{ms:4200}
  }
});
motif('Kaffeemaschine',{
  figures:{
    coffee:{time:1700,poses:[
      '0,-34 0,-27 0,-13 6,-20 13,-21 -4,-20 -2,-14 -2,-6 -3,0 2,-6 3,0',
      '1,-33.5 0,-27 0,-13 6,-21 6,-31 -4,-20 -2,-14 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<g data-do="follow" data-j="4"><path d="M-3-4H5V2Q5 5 1 5T-3 2Z" fill="white" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><path d="M5-2q4 0 3 3-1 2-3 1" fill="none" stroke="#20242f" stroke-width="1.3"/><path d="M-2-2.5H4" stroke="#8a5a33" stroke-width="1.6"/><path data-do="pulse" data-p="0" d="M-1-7q-2-2 0-4M3-7q-2-2 0-4" fill="none" stroke="#8b90a0" stroke-width="1.3" stroke-linecap="round"/></g>'}
  },
  things:{
    espresso:'<g transform="scale(.76)"><path class="b" stroke-width="3" d="M-17-14H17M-13-13V0M13-13V0"/><path d="M-12-16V-40H12V-34H2V-20H12V-16Z" fill="#d6006e" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M-9-36H-4" stroke="white" stroke-width="2" stroke-linecap="round"/><path class="x" stroke-width="2" d="M5-34V-31H9V-34"/><circle cx="-7" cy="-29" r="1.8" fill="#f2c230"/><path data-do="during" data-a="900" data-b="2500" d="M7-31V-20" stroke="#8a5a33" stroke-width="1.7"/><g data-do="during" data-a="-1" data-b="2700"><path d="M3.5-23H10.5L9.5-16.5H4.5Z" fill="white" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g></g>'
  },
  rules:{
    coffee:{shown:'COFFEE'}
  }
});
motif('Eis essen',{
  figures:{
    cone:{time:1500,poses:[
      '0,-34 0,-27 0,-13 6,-20 13,-21 -4,-20 -2,-14 -2,-6 -3,0 2,-6 3,0',
      '1,-33.5 0,-27 0,-13 6,-21 6,-31 -4,-20 -2,-14 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<g data-do="follow" data-j="4"><path d="M-1-3H6L2.5 6Z" fill="#e0a75e" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><circle cx=".5" cy="-5" r="3.2" fill="#ff9fc6" stroke="#20242f" stroke-width="1"/><circle cx="5" cy="-5" r="3.2" fill="#fff3cf" stroke="#20242f" stroke-width="1"/></g>'}
  },
  rules:{
    cone:{beside:{GELATO:46},halt:true}
  }
});
motif("Pasta kochen",{
  figures:{
    cookPan:{"time":700,"poses":["2,-36 0,-29 0,-15 7,-22 14,-21 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0","2,-36 0,-29 0,-15 7,-25 14,-27 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"],"floor":"<path class=\"x\" d=\"M14-16H30V0M16-16H28\"/>","air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M0 0H12L10 3H2Z\" fill=\"#20242f\"/><path d=\"M4-2Q6-6 4-10M9-2Q11-6 9-10\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.2\" stroke-linecap=\"round\"/></g>"}
  },
  rules:{
    cookPan:{"ms":4800}
  }
});
motif('Bahnübergang',{
  things:{
    crossing:'<path class="b" stroke-width="3" d="M0 0V-32"/><g transform="translate(0 -42) rotate(90)"><path d="M-13-8 13 8M13-8-13 8" stroke="#20242f" stroke-width="7.5" stroke-linecap="square"/><path d="M-13-8 13 8M13-8-13 8" stroke="white" stroke-width="4.2" stroke-linecap="square"/><path d="M-13-8-9-5.5M13-8 9-5.5M-13 8-9 5.5M13 8 9 5.5" stroke="#d6006e" stroke-width="4.2"/></g><path class="b" stroke-width="3" d="M16 0V-17"/><g data-arm="16,-17"><path d="M-6 0H44" stroke="#20242f" stroke-width="6" stroke-linecap="round"/><path d="M-6 0H44" stroke="white" stroke-width="3.2" stroke-linecap="round"/><path d="M4 0h8M20 0h8M36 0h7" stroke="#d6006e" stroke-width="3.2"/></g>'
  },
  rules:{
    CROSSING:{halt:true}
  }
});
motif('Becher im Laufen',{
  figures:{
    cup:{time:620,poses:[
      '3,-37 0,-29 -4,-16 6,-21 12,-26 -9,-26 -12,-18 5,-14 4,-4 -9,-8 -18,-10',
      '3,-35 0,-27 -4,-14 0,-19 6,-19 -4,-20 0,-16 0,-7 -4,0 0,-9 -10,-10',
      '3,-37 0,-29 -4,-16 -9,-26 -12,-18 6,-21 12,-26 -9,-8 -18,-10 5,-14 4,-4',
      '3,-35 0,-27 -4,-14 -4,-20 0,-16 0,-19 6,-19 0,-9 -10,-10 0,-7 -4,0'
    ],
      air:'<g data-do="follow" data-j="4"><g data-do="tilt" data-t="620"><path class="w" d="M-3-9H5L3.5 0H-1.5Z"/><path class="l" d="M-1.7-5H4.2" stroke-width="1.6"/><g data-do="spill" data-s="1"><path class="l" d="M6-12l2-3M8.5-9.5l3.5-1M8-6l3 1.5"/></g><g data-do="spill" data-s="-1"><path class="l" d="M-4-12l-2-3M-6.5-9.5l-3.5-1M-6-6l-3 1.5"/></g></g></g>'}
  },
  rules:{
    cup:{rush:3200,speed:95}
  }
});
motif('Tanzen',{
  figures:{
    dance:{time:900,poses:[
      '-2,-38 0,-30 1,-16 8,-34 13,-41 -8,-27 -13,-33 7,-10 4,0 -5,-9 -11,-5',
      '2,-38 0,-30 -1,-16 8,-27 13,-33 -8,-34 -13,-41 5,-9 11,-5 -7,-10 -4,0'
    ],
      air:'<path class="l" d="M16-22v-8l5-1v8"/><circle cx="14.5" cy="-21.5" r="2" fill="#3a45d6"/><circle cx="19.5" cy="-22.5" r="2" fill="#3a45d6"/>'}
  },
  rules:{
    dance:{beside:{BAND:58}}
  }
});
motif('Liegestuhl',{
  figures:{
    deckchair:{time:3400,poses:[
      '-13,-26 -9,-20 4,-10 -2,-15 4,-15 -12,-14 -8,-8 13,-13 21,-8 12,-10 20,-7',
      '-13,-25.5 -9,-19.5 4,-10 -2,-15 4,-15 -12,-14 -8,-8 13,-13 21,-8 13,-15 20,-7'
    ],
      floor:'<path class="x" stroke-width="2.4" d="M-20-22 4-6H20M-8 0 2-14M10-6 16 0M-14 0-6-13"/>',
      air:'<g data-do="follow" data-j="0"><path d="M0-2.5H6" stroke="#20242f" stroke-width="3" stroke-linecap="round"/></g><path class="l" data-do="pulse" data-p=".2" d="M22-30l3-3M25-24h4M17-33v-4"/>'}
  },
  rules:{
    deckchair:{people:1,weather:['sun','mixed'],day:true}
  }
});
motif('Am Schreibtisch planen',{
  figures:{
    desk:{time:350,poses:[
      '-3,-33 -5,-25 -7,-11 1,-19 7,-18 0,-17 7,-16 4,-11 4,0 3,-10 2,0',
      '-3,-33 -5,-25 -7,-11 1,-19 7,-20 0,-17 7,-14 4,-11 4,0 3,-10 2,0'
    ],
      floor:'<path class="x" d="M-13-9H-1M-11-9V0M-3-9V0M5-15H24M22-15V0"/><path class="w" d="M10-16 14-27H25L21-16Z"/>'}
  }
});
motif("Herabschauender Hund",{
  figures:{
    downDog:{time:1800,poses:[
      "6,-15 10,-16 0,-26 14,-8 18,0 12,-8 16,0 -7,-13 -14,0 -9,-13 -16,0",
      "5,-13 9,-14 -1,-28 14,-7 18,0 12,-7 16,0 -8,-14 -14,0 -10,-14 -16,0"
    ]}
  },
  rules:{
    downDog:{ms:2600}
  }
});
motif('Bergab',{
  figures:{
    downhill:{time:480,poses:[
      '-4,-47 -3,-39 0,-25 5,-43 11,-48 -10,-41 -16,-46 9,-20 13,-6 -4,-16 -13,-17',
      '-3,-45 -2,-37 0,-23 6,-39 13,-42 -9,-39 -15,-42 4,-16 1,-10 5,-18 -5,-16',
      '-4,-47 -3,-39 0,-25 -10,-41 -16,-46 5,-43 11,-48 -4,-16 -13,-17 9,-20 13,-6',
      '-3,-45 -2,-37 0,-23 -9,-39 -15,-42 6,-39 13,-42 5,-18 -5,-16 4,-16 1,-10'
    ],
      air:'<path d="M-30-19 30 2H-30Z" fill="#dfe2ea"/><path class="x" d="M-30-19 30 2" stroke-width="3"/><path class="a" d="M-21-36l-9-3M-20-28l-11-4"/>'}
  },
  rules:{
    downhill:{shown:'HILL'}
  }
});
motif('Strecke zeichnen',{
  figures:{
    draw:{time:350,poses:[
      '-3,-33 -5,-25 -7,-11 1,-19 7,-18 0,-17 7,-16 4,-11 4,0 3,-10 2,0',
      '-3,-33 -5,-25 -7,-11 1,-19 7,-20 0,-17 7,-14 4,-11 4,0 3,-10 2,0'
    ],
      floor:'<path class="x" d="M-13-9H-1M-11-9V0M-3-9V0M5-15H24M22-15V0"/><path class="w" d="M10-16 14-27H25L21-16Z"/>',
      air:'<rect class="w" x="6" y="-58" width="26" height="17" rx="3"/><path class="r" d="M10-45 15-52 21-48 28-54"/><circle cx="10" cy="-45" r="1.9" fill="#1d6b4f"/><circle data-do="pulse" data-p="0" cx="15" cy="-52" r="1.9" fill="#d6006e"/><circle data-do="pulse" data-p=".2" cx="21" cy="-48" r="1.9" fill="#d6006e"/><circle data-do="pulse" data-p=".4" cx="28" cy="-54" r="1.9" fill="#d6006e"/>'}
  },
  rules:{
    draw:{ms:4200}
  }
});
motif('Trinken',{
  figures:{
    drink:{time:1700,poses:[
      '-2,-37 0,-29 0,-15 7,-31 6,-39 -5,-22 -4,-14 -2,-8 -4,0 2,-8 4,0',
      '-0.5,-36.5 0,-29 0,-15 8,-27 9,-30 -5,-22 -4,-14 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<g data-do="follow" data-j="4" data-from="6,-39"><path class="l" d="M4-40 12-45 14-41 6-37Z"/></g>'}
  },
  rules:{
    drink:{beside:{WATER:36,SPAETI:46},halt:true}
  }
});
motif('Drohne',{
  figures:{
    drone:{time:640,poses:[
      '7,-37 4,-29 0,-16 10,-21 16,-26 -5,-26 -8,-18 9,-14 8,-4 -5,-8 -14,-10',
      '7,-35 4,-27 0,-14 4,-19 10,-19 0,-20 4,-16 4,-7 0,0 4,-9 -6,-10',
      '7,-37 4,-29 0,-16 -5,-26 -8,-18 10,-21 16,-26 -5,-8 -14,-10 9,-14 8,-4',
      '7,-35 4,-27 0,-14 0,-20 4,-16 4,-19 10,-19 4,-9 -6,-10 4,-7 0,0'
    ],
      air:'<g data-do="bob"><path d="M-37-49H-21M-34-47-31-44H-27L-24-47" fill="none" stroke="#20242f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-34-49.5H-24V-44H-34Z" fill="#3640d6" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><circle cx="-25" cy="-42.5" r="2.4" fill="white" stroke="#20242f" stroke-width="1.4"/><circle data-do="pulse" data-p="0" cx="-32" cy="-47" r="1.3" fill="#f2c230"/><path data-do="rotor" data-x="-37" d="M-43-52H-31" stroke="#20242f" stroke-width="1.6" stroke-linecap="round"/><path data-do="rotor" data-x="-21" d="M-27-52H-15" stroke="#20242f" stroke-width="1.6" stroke-linecap="round"/><path d="M-37-49V-52M-21-49V-52" stroke="#20242f" stroke-width="1.4"/><path data-do="pulse" data-p=".3" d="M-22-41-8-35M-23-39-12-30" stroke="#d6006e" stroke-width="1.3" stroke-linecap="round" stroke-dasharray="2 3"/></g>'}
  },
  rules:{
    drone:{rush:7000,speed:92,drone:true}
  }
});
motif('Drohne mit Getränk',{
  figures:{
    droneDrink:{time:800,poses:[
      '4,-38 2,-30 0,-16 -1,-37 -7,-42 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 -1,-35 -7,-40 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -1,-37 -7,-42 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 -1,-35 -7,-40 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="bob"><path d="M-37-49H-21M-34-47-31-44H-27L-24-47" fill="none" stroke="#20242f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-34-49.5H-24V-44H-34Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><path data-do="rotor" data-x="-37" d="M-43-52H-31" stroke="#20242f" stroke-width="1.6" stroke-linecap="round"/><path data-do="rotor" data-x="-21" d="M-27-52H-15" stroke="#20242f" stroke-width="1.6" stroke-linecap="round"/><path d="M-37-49V-52M-21-49V-52" fill="none" stroke="#20242f" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-29-44V-39" fill="none" stroke="#8b90a0" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-32.5-39H-25.5L-26.5-28H-31.5Z" fill="#9fd0f5" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/><path d="M-28-39-25-44" fill="none" stroke="#d6006e" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-31-34H-27" fill="none" stroke="white" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></g>'}
  },
  rules:{
    droneDrink:{rush:7000,speed:88,drone:true}
  }
});
motif('Drohne mit Paket',{
  figures:{
    droneParcel:{time:800,poses:[
      '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="bob"><path d="M-37-49H-21M-34-47-31-44H-27L-24-47" fill="none" stroke="#20242f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-34-49.5H-24V-44H-34Z" fill="#e8602c" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><path data-do="rotor" data-x="-37" d="M-43-52H-31" stroke="#20242f" stroke-width="1.6" stroke-linecap="round"/><path data-do="rotor" data-x="-21" d="M-27-52H-15" stroke="#20242f" stroke-width="1.6" stroke-linecap="round"/><path d="M-37-49V-52M-21-49V-52" fill="none" stroke="#20242f" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-32-44-34-38M-26-44-24-38" fill="none" stroke="#8b90a0" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-36-38H-22V-27H-36Z" fill="#c58a4a" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><path d="M-29-38V-27M-36-33H-22" fill="none" stroke="#d6006e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M-29-38q-4-4-5-1 1 2 5 1 4-4 5-1-1 2-5 1" fill="none" stroke="#d6006e" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></g>'}
  },
  rules:{
    droneParcel:{rush:7000,speed:88,drone:true}
  }
});
motif('Partydrohne',{
  figures:{
    droneParty:{time:800,poses:[
      '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="bob"><path d="M-37-49H-21M-34-47-31-44H-27L-24-47" fill="none" stroke="#20242f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-34-49.5H-24V-44H-34Z" fill="#d6006e" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><path data-do="rotor" data-x="-37" d="M-43-52H-31" stroke="#20242f" stroke-width="1.6" stroke-linecap="round"/><path data-do="rotor" data-x="-21" d="M-27-52H-15" stroke="#20242f" stroke-width="1.6" stroke-linecap="round"/><path d="M-37-49V-52M-21-49V-52" fill="none" stroke="#20242f" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-29-44V-41" fill="none" stroke="#8b90a0" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-29" cy="-36" r="5" fill="#c3c7d0" stroke="#20242f" stroke-width="1.3"/><path d="M-34-36H-24M-33-39H-25M-33-33H-25M-29-41V-31" fill="none" stroke="white" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/><path data-do="pulse" data-p="0" d="M-36-31-42-24" fill="none" stroke="#f2c230" stroke-width="1.8" stroke-linecap="round"/><path data-do="pulse" data-p="0.33" d="M-29-28V-20" fill="none" stroke="#3a45d6" stroke-width="1.8" stroke-linecap="round"/><path data-do="pulse" data-p="0.66" d="M-22-31-16-24" fill="none" stroke="#2f7d4f" stroke-width="1.8" stroke-linecap="round"/></g>'}
  },
  rules:{
    droneParty:{rush:7000,speed:88,drone:true}
  }
});
// Hero ducks low while running past flying balls, boomerangs, or low branches.
motif('Ducken im Lauf',{
  figures:{
    duckRun:{time:540,poses:[
      '9,-25 4,-22 -4,-14 10,-19 15,-16 -5,-19 -11,-17 5,-8 9,0 -6,-7 -12,-2',
      '10,-24 5,-21 -4,-13 4,-18 7,-14 0,-18 -3,-14 0,-7 -1,0 1,-8 -4,-3',
      '9,-25 4,-22 -4,-14 -5,-19 -11,-17 10,-19 15,-16 -6,-7 -12,-2 5,-8 9,0',
      '10,-24 5,-21 -4,-13 0,-18 -3,-14 4,-18 7,-14 1,-8 -4,-3 0,-7 -1,0'
    ]}
  },
  rules:{
    duckRun:{shown:'GOLFFORE'}
  }
});
motif('Am Esstisch',{
  figures:{
    eat:{time:4200,poses:[
      '-3,-33 -5,-25 -7,-11 3,-19 11,-19 6,-18 22,-16 4,-11 4,0 3,-10 2,0',
      '-2.5,-32 -5,-25 -7,-11 4,-21 3,-28 6,-18 22,-16 4,-11 4,0 3,-10 2,0',
      '-2.5,-31.4 -5,-25 -7,-11 4,-21 3,-28 6,-18 22,-16 4,-11 4,0 3,-10 2,0',
      '-3,-33 -5,-25 -7,-11 3,-19 11,-19 6,-18 22,-16 4,-11 4,0 3,-10 2,0',
      '-3,-34 -5,-25 -7,-11 3,-19 11,-19 5,-22 3,-31 4,-11 4,0 3,-10 2,0',
      '-3,-33 -5,-25 -7,-11 3,-19 11,-19 6,-18 22,-16 4,-11 4,0 3,-10 2,0'
    ],
      floor:'<path class="x" d="M-13-9H-1M-11-9V0M-3-9V0M-13-9V-23M4-15H27M25-15V0"/><path class="w" d="M9-17H20L18-15H11Z"/>',
      air:'<g data-do="follow" data-j="4"><path d="M-3-1Q-3-5.5 1-5.5T5-1Z" fill="#f2c230" stroke="#20242f" stroke-width="1.5"/><path class="r" stroke-width="1.8" d="M-3 .5H5"/></g><g data-do="follow" data-j="6"><path d="M-1-6H4L3 1H0Z" fill="#3a45d6" stroke="#20242f" stroke-width="1.5"/></g>'}
  },
  rules:{
    eat:{ms:7000}
  }
});
// An arch of red rock in the desert. The start hangs from it, and behind it there are canyons.
motif('Start am Felsbogen',{
  things:{
    felsbogen:'<path d="M-42 1Q-40-12-36-22-34-34-31-42-24-57-6-58 14-60 24-48 31-38 31-26 36-12 40 1H20Q21-12 19-24 18-37 6-41-10-45-17-32-22-18-20 1Z" fill="#d98a5b" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M-36-16Q-29-14-22-17M-33-29Q-26-26-19-30M-26-44Q-18-46-12-43M21-14Q28-12 34-15M20-28Q26-25 31-29M8-50Q15-48 20-43" fill="none" stroke="#b5673c" stroke-width="1.6" stroke-linecap="round"/><path d="M-16-37V-31M16-37V-31" stroke="#20242f" stroke-width="1"/><rect x="-19" y="-34" width="38" height="11" rx="1" fill="#3a45d6" stroke="#20242f" stroke-width="1.4"/><text x="0" y="-25.6" text-anchor="middle" font-size="8.2" font-weight="800" letter-spacing="1.2" fill="white">START</text>'
  }
});
motif("Trinkflasche füllen",{
  figures:{
    fillBottle:{"time":900,"poses":["2,-36 0,-29 0,-15 7,-22 14,-21 -5,-22 -3,-15 4,-8 5,0 -4,-8 -5,0","2,-36 0,-29 0,-15 7,-21 14,-20 -5,-22 -3,-15 4,-8 5,0 -4,-8 -5,0"],"floor":"<path class=\"x\" d=\"M12-16H28V0M24-16V-27Q24-31 19-31H17V-28\"/><path d=\"M17-28V-20\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"1.6\" stroke-dasharray=\"2 2\"/>","air":"<g data-do=\"follow\" data-j=\"4\"><rect x=\"-2\" y=\"-5\" width=\"6\" height=\"9\" rx=\"1.5\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.3\"/></g>"}
  },
  rules:{
    fillBottle:{"ms":2600}
  }
});
motif('Ziel',{
  things:{
    finish:'<path class="x" d="M0 1V-26"/><circle cy="-34" r="9" fill="#b3261e"/><path d="M-3.5-37.5h7v7h-7Z" fill="white"/>',
    finishBanner:'<path d="M-30 1V-52H-24V1ZM24 1V-52H30V1Z" fill="#dfe2ea" stroke="#20242f" stroke-width="1.8"/><rect x="-32" y="-56" width="64" height="14" rx="2.5" fill="#d6006e" stroke="#20242f" stroke-width="1.8"/><path d="M-28 -55h56v12h-56Z" fill="white"/><path d="M-28 -55h4v4h-4ZM-20 -55h4v4h-4ZM-12 -55h4v4h-4ZM-4 -55h4v4h-4ZM4 -55h4v4h-4ZM12 -55h4v4h-4ZM20 -55h4v4h-4ZM-24 -51h4v4h-4ZM-16 -51h4v4h-4ZM-8 -51h4v4h-4ZM0 -51h4v4h-4ZM8 -51h4v4h-4ZM16 -51h4v4h-4ZM24 -51h4v4h-4ZM-28 -47h4v4h-4ZM-20 -47h4v4h-4ZM-12 -47h4v4h-4ZM-4 -47h4v4h-4ZM4 -47h4v4h-4ZM12 -47h4v4h-4ZM20 -47h4v4h-4Z" fill="#20242f"/><path d="M-28-56V-60M28-56V-60" fill="none" stroke="#20242f" stroke-width="1.6"/>'
  }
});
motif("Sprungfoto im Ziel",{
  figures:{
    finishJump:{"time":650,"poses":["0,-36 0,-29 0,-15 8,-25 12,-33 -8,-25 -12,-33 5,-8 7,0 -5,-8 -7,0","0,-48 0,-41 0,-27 11,-39 17,-47 -11,-39 -17,-47 9,-20 13,-12 -9,-20 -13,-12"]}
  },
  rules:{
    finishJump:{"ms":2800}
  }
});
motif('Flach auf dem Boden',{
  figures:{
    flat:{time:1500,poses:[
      '-20,-6 -13,-4 3,-3 -9,-10 -15,-14 -6,-3 0,-1 10,-6 18,-1 10,-2 19,0',
      '-20,-6.3 -13,-5.5 3,-3.5 -9,-10.5 -15,-14 -6,-3 0,-1 10,-6 18,-1 10,-2 19,0'
    ],
      floor:'<g fill="none" stroke="#1d6b4f" stroke-width="1.8" stroke-linecap="round"><path d="M-29 1l-2-5M-28 1v-6M-27 1l2-5M25 1l-2-5M26 1v-6M27 1l2-5M-3 2l-1-3M4 2l1-3"/></g>',
      air:'<path class="a" data-do="pulse" data-p="0" d="M-24-14q-3-3 0-6"/><path class="a" data-do="pulse" data-p=".3" d="M-20-16q-3-3 0-6"/>'}
  }
});
motif('Blumenstand',{
  things:{
    florist:'<path class="x" stroke-width="2.6" d="M-29 0V-44M29 0V-44"/><path d="M-33-44H33L29-52H-29Z" fill="white" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M-22-52H-13L-15-44H-26ZM-4-52H4L4.5-44H-4.5ZM13-52H22L26-44H15Z" fill="#d6006e"/><path d="M-33-44q4 5 8.2 0 4 5 8.2 0 4 5 8.2 0 4 5 8.2 0 4 5 8.2 0 4 5 8.2 0 4 5 8.2 0 4 5 8.6 0" fill="white" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path class="b" stroke-width="2.8" d="M-27-13H27M-24-13V0M24-13V0"/><path d="M-18-21V-28M-20-21 -23-27M-16-21 -13-27" stroke="#2f7d4f" stroke-width="1.5" stroke-linecap="round"/><circle cx="-23.5" cy="-28" r="2.6" fill="#d6006e" stroke="#20242f" stroke-width=".8"/><circle cx="-23.5" cy="-28" r="1.0" fill="white"/><circle cx="-12.5" cy="-28" r="2.6" fill="#d6006e" stroke="#20242f" stroke-width=".8"/><circle cx="-12.5" cy="-28" r="1.0" fill="white"/><circle cx="-18" cy="-31" r="2.6" fill="#ff9fc6" stroke="#20242f" stroke-width=".8"/><circle cx="-18" cy="-31" r="1.0" fill="white"/><path d="M-24-22H-12L-13.5-14H-22.5Z" fill="#9fb0f5" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><path d="M0-21V-28M-2-21 -5-27M2-21 5-27" stroke="#2f7d4f" stroke-width="1.5" stroke-linecap="round"/><circle cx="-5.5" cy="-28" r="2.6" fill="#f2c230" stroke="#20242f" stroke-width=".8"/><circle cx="-5.5" cy="-28" r="1.0" fill="white"/><circle cx="5.5" cy="-28" r="2.6" fill="#f2c230" stroke="#20242f" stroke-width=".8"/><circle cx="5.5" cy="-28" r="1.0" fill="white"/><circle cx="0" cy="-31" r="2.6" fill="#ff9fc6" stroke="#20242f" stroke-width=".8"/><circle cx="0" cy="-31" r="1.0" fill="white"/><path d="M-6-22H6L4.5-14H-4.5Z" fill="#9fb0f5" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><path d="M18-21V-28M16-21 13-27M20-21 23-27" stroke="#2f7d4f" stroke-width="1.5" stroke-linecap="round"/><circle cx="12.5" cy="-28" r="2.6" fill="#6f7bf0" stroke="#20242f" stroke-width=".8"/><circle cx="12.5" cy="-28" r="1.0" fill="white"/><circle cx="23.5" cy="-28" r="2.6" fill="#6f7bf0" stroke="#20242f" stroke-width=".8"/><circle cx="23.5" cy="-28" r="1.0" fill="white"/><circle cx="18" cy="-31" r="2.6" fill="#ff9fc6" stroke="#20242f" stroke-width=".8"/><circle cx="18" cy="-31" r="1.0" fill="white"/><path d="M12-22H24L22.5-14H13.5Z" fill="#9fb0f5" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><path d="M-9-7H9V0H-9Z" fill="#c58a4a" stroke="#20242f" stroke-width="1.3"/><path d="M-5-7V-10M0-7V-11M5-7V-10" stroke="#2f7d4f" stroke-width="1.4"/><circle cx="-5" cy="-10.5" r="2" fill="#f2c230" stroke="#20242f" stroke-width=".8"/><circle cx="-5" cy="-10.5" r="0.8" fill="white"/><circle cx="5" cy="-10.5" r="2" fill="#d6006e" stroke="#20242f" stroke-width=".8"/><circle cx="5" cy="-10.5" r="0.8" fill="white"/>'
  },
  rules:{
    FLORIST:{weather:['sun','rain','mixed'],place:84}
  }
});
motif('Blumen',{
  things:{
    flowers:'<path class="x" d="M-12 0V-14M-12 -5.6q4-1 5-5"/><g fill="#d6006e"><circle cx="-14.6" cy="-15" r="2.6"/><circle cx="-9.4" cy="-15" r="2.6"/><circle cx="-12" cy="-18" r="2.6"/><circle cx="-12" cy="-12.4" r="2.6"/></g><circle cx="-12" cy="-15" r="1.5" fill="white"/><path class="x" d="M0 0V-20M0 -8.0q4-1 5-5"/><g fill="#3a45d6"><circle cx="-2.6" cy="-21" r="2.6"/><circle cx="2.6" cy="-21" r="2.6"/><circle cx="0" cy="-24" r="2.6"/><circle cx="0" cy="-18.4" r="2.6"/></g><circle cx="0" cy="-21" r="1.5" fill="white"/><path class="x" d="M12 0V-12M12 -4.8q4-1 5-5"/><g fill="#d6006e"><circle cx="9.4" cy="-13" r="2.6"/><circle cx="14.6" cy="-13" r="2.6"/><circle cx="12" cy="-16" r="2.6"/><circle cx="12" cy="-10.4" r="2.6"/></g><circle cx="12" cy="-13" r="1.5" fill="white"/>'
  },
  rules:{
    FLOWERS:{weather:['sun','mixed'],place:66}
  }
});
motif('Start vergessen',{
  figures:{
    forgotStart:{time:1100,poses:[
      '4,-38 2,-30 0,-16 9,-23 11,-32 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '5.5,-36 2,-29 0,-14 9,-22 11,-30 -5,-24 -2,-18 3,-7 1,0 1,-7 -6,-7',
      '4,-38 2,-30 0,-16 9,-23 11,-33 -5,-24 -2,-18 -3,-8 -11,-5 7,-10 4,-1',
      '5.5,-36 2,-29 0,-14 9,-23 11,-30 -5,-24 -2,-18 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="4" data-from="11,-32"><circle class="w" cx="12" cy="-32" r="4"/><path class="x" d="M12-34.2V-32" stroke-width="1.3"/></g><path class="r" data-do="pulse" data-p="0" d="M20-46v-7M20-42h0M26-44v-7M26-40h0"/>'}
  },
  rules:{
    forgotStart:{notice:true}
  }
});
motif('Stopp vergessen',{
  figures:{
    forgotStop:{time:800,poses:[
      '-1,-36 0,-29 0,-15 8,-30 3,-38 -5,-22 -9,-17 -2,-8 -4,0 2,-8 4,0',
      '-2.5,-35.5 0,-29 0,-15 12,-29 11,-36 -5,-22 -9,-17 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<g data-do="follow" data-j="6" data-from="-9,-17"><circle class="w" cx="-10" cy="-16" r="3.2"/></g><path class="r" data-do="pulse" data-p="0" d="M-12-50v-7M-12-46h0M12-50v-7M12-46h0"/>'}
  }
});
motif('Ausrasten',{
  figures:{
    freakOut:{time:420,poses:[
      '0,-43 0,-35 0,-21 9,-38 8,-47 -9,-38 -8,-47 -5,-14 -7,-6 5,-14 7,-6',
      '0,-34.5 0,-27.5 0,-14 10,-28 12,-37 -10,-28 -12,-37 -4,-7.5 -5,0 4,-7.5 5,0'
    ],
      air:'<path class="r" data-do="pulse" data-p="0" d="M17-50v-7M17-46h0M23-49v-7M23-45h0"/><path class="r" data-do="pulse" data-p=".4" d="M-17-50v-7M-17-46h0"/>'}
  },
  rules:{
    freakOut:{notice:true}
  }
});
motif('Frieren',{
  figures:{
    freeze:{time:160,poses:[
      '0,-35 0,-28 0,-15 6,-22 -4,-21 -6,-22 4,-19 -1,-8 -2,0 1,-8 2,0',
      '1,-35 1,-28 0,-15 7,-22 -3,-21 -5,-22 5,-19 1,-8 -2,0 -1,-8 2,0'
    ],
      air:'<path class="r" d="M-10-33q-3 3 0 6t0 6M10-33q3 3 0 6t0 6"/><path class="l" data-do="fall" data-slow="1" data-p="0.15" d="M-27-60.2v6.4M-29.8-58.6l5.6 3.2M-24.2-58.6l-5.6 3.2" stroke-width="1.6"/><path class="l" data-do="fall" data-slow="1" data-p="0.6" d="M-18-59.4v4.8M-20.1-58.2l4.2 2.4M-15.9-58.2l-4.2 2.4" stroke-width="1.4"/><path class="l" data-do="fall" data-slow="1" data-p="0.9" d="M-9-59.2v4.4M-10.9-58.1l3.8 2.2M-7.1-58.1l-3.8 2.2" stroke-width="1.4"/><path class="l" data-do="fall" data-slow="1" data-p="0.35" d="M9-59.4v4.8M6.9-58.2l4.2 2.4M11.1-58.2l-4.2 2.4" stroke-width="1.4"/><path class="l" data-do="fall" data-slow="1" data-p="0.8" d="M18-60.2v6.4M15.2-58.6l5.6 3.2M20.8-58.6l-5.6 3.2" stroke-width="1.6"/><path class="l" data-do="fall" data-slow="1" data-p="0.5" d="M27-59.4v4.8M24.9-58.2l4.2 2.4M29.1-58.2l-4.2 2.4" stroke-width="1.4"/><path class="a" d="M-24 1q5-4 10 0M12 1q6-4 12 0"/>'}
  },
  rules:{
    freeze:{weather:['rain','winter','mixed'],halt:true}
  }
});
// Trusses with a wide banner, as at the big city marathons.
motif('Start und Ziel beim großen Marathon',{
  things:{
    startGantry:'<path d="M-45 1V-44M-38 1V-44M38 1V-44M45 1V-44" fill="none" stroke="#20242f" stroke-width="1.6"/><path d="M-45 1l7-6-7-6M-45 -11l7-6-7-6M-45 -23l7-6-7-6M38 1l7-6-7-6M38 -11l7-6-7-6M38 -23l7-6-7-6" fill="none" stroke="#8b90a0" stroke-width="1.2"/><rect x="-49" y="-58" width="98" height="16" rx="1.5" fill="#3a45d6" stroke="#20242f" stroke-width="1.8"/><text x="0" y="-46.2" text-anchor="middle" font-size="11.5" font-weight="800" letter-spacing="3" fill="white">START</text>',
    finishGantry:'<path d="M-45 1V-44M-38 1V-44M38 1V-44M45 1V-44" fill="none" stroke="#20242f" stroke-width="1.6"/><path d="M-45 1l7-6-7-6M-45 -11l7-6-7-6M-45 -23l7-6-7-6M38 1l7-6-7-6M38 -11l7-6-7-6M38 -23l7-6-7-6" fill="none" stroke="#8b90a0" stroke-width="1.2"/><rect x="-49" y="-58" width="98" height="16" rx="1.5" fill="#d6006e" stroke="#20242f" stroke-width="1.8"/><path d="M-44 -56h88v12h-88Z" fill="white"/><path d="M-44 -56h4v4h-4ZM-36 -56h4v4h-4ZM-28 -56h4v4h-4ZM-20 -56h4v4h-4ZM-12 -56h4v4h-4ZM-4 -56h4v4h-4ZM4 -56h4v4h-4ZM12 -56h4v4h-4ZM20 -56h4v4h-4ZM28 -56h4v4h-4ZM36 -56h4v4h-4ZM-40 -52h4v4h-4ZM-32 -52h4v4h-4ZM-24 -52h4v4h-4ZM-16 -52h4v4h-4ZM-8 -52h4v4h-4ZM0 -52h4v4h-4ZM8 -52h4v4h-4ZM16 -52h4v4h-4ZM24 -52h4v4h-4ZM32 -52h4v4h-4ZM40 -52h4v4h-4ZM-44 -48h4v4h-4ZM-36 -48h4v4h-4ZM-28 -48h4v4h-4ZM-20 -48h4v4h-4ZM-12 -48h4v4h-4ZM-4 -48h4v4h-4ZM4 -48h4v4h-4ZM12 -48h4v4h-4ZM20 -48h4v4h-4ZM28 -48h4v4h-4ZM36 -48h4v4h-4Z" fill="#20242f"/>'
  }
});
// A picture frame as high as a house, and the run ends in the middle of the picture.
motif('Ziel am goldenen Rahmen in Dubai',{
  things:{
    goldrahmen:'<path d="M-34 1V-59H34V1H25V-47H-25V1Z" fill="#e3b44a" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M-29.5-2V-45M29.5-2V-45" stroke="#b98524" stroke-width="3" stroke-dasharray="2.4 2.4"/><path d="M-30-53H30" stroke="#b98524" stroke-width="3" stroke-dasharray="2.4 2.4"/><path d="M-25-47V1M25-47V1" stroke="#20242f" stroke-width="1.2"/><rect x="-16.55" y="-47" width="33.1" height="12.1" rx="1" fill="white" stroke="#20242f" stroke-width="1.4"/><path d="M-15.75 -46.2h3.5v3.5h-3.5ZM-8.75 -46.2h3.5v3.5h-3.5ZM-1.75 -46.2h3.5v3.5h-3.5ZM5.25 -46.2h3.5v3.5h-3.5ZM12.25 -46.2h3.5v3.5h-3.5ZM-12.25 -42.7h3.5v3.5h-3.5ZM-5.25 -42.7h3.5v3.5h-3.5ZM1.75 -42.7h3.5v3.5h-3.5ZM8.75 -42.7h3.5v3.5h-3.5ZM-15.75 -39.2h3.5v3.5h-3.5ZM-8.75 -39.2h3.5v3.5h-3.5ZM-1.75 -39.2h3.5v3.5h-3.5ZM5.25 -39.2h3.5v3.5h-3.5ZM12.25 -39.2h3.5v3.5h-3.5Z" fill="#20242f"/>'
  }
});
motif("Schlüssel schnappen",{
  figures:{
    grabKeys:{"time":800,"poses":["2,-36 0,-29 0,-15 8,-24 15,-27 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0","1,-36 0,-29 0,-15 6,-22 9,-18 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"],"floor":"<path class=\"x\" d=\"M16-32V-24M14-28H18\"/>","air":"<g data-do=\"follow\" data-j=\"4\"><circle cx=\"2\" cy=\"0\" r=\"2\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"1.4\"/><path d=\"M4 0H8\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"1.4\"/></g>"}
  },
  rules:{
    grabKeys:{"ms":2200}
  }
});
motif("Gruppen-Umarmung",{
  figures:{
    groupHug:{"time":850,"poses":["0,-36 0,-29 0,-15 9,-26 14,-25 -9,-26 -14,-25 4,-8 5,0 -4,-8 -5,0","0,-38 0,-31 0,-17 10,-28 15,-27 -10,-28 -15,-27 4,-10 5,-2 -4,-10 -5,-2"],"floor":"<g transform=\"translate(-14 0)\"><circle cx=\"0\" cy=\"-35\" r=\"3.5\" fill=\"#d6006e\"/><path d=\"M0-31V-15M0-24 10-25M0-15 4 0M0-15-4 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g><g transform=\"translate(14 0)\"><circle cx=\"0\" cy=\"-35\" r=\"3.5\" fill=\"#d6006e\"/><path d=\"M0-31V-15M0-24-10-25M0-15 4 0M0-15-4 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g>"}
  },
  rules:{
    groupHug:{"ms":3000}
  }
});
// Hero stops briefly to join a roadside park workout group for a few reps.
motif('Gymnastik mitmachen',{
  things:{
    gymMat:'<path d="M-38 1L-33-4H33L38 1Z" fill="#2aa198" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M-28-1.5H28" fill="none" stroke="white" stroke-width="1.2" opacity=".7"/>'
  },
  rules:{
    GYMJOIN:{halt:true,weather:['sun','mixed']}
  }
});
motif('Auf die Uhr hämmern',{
  figures:{
    hammerWatch:{time:260,poses:[
      '3,-35 0,-28.5 0,-15 6,-19 12,-24 6,-30 11,-38 -2,-8 -4,0 2,-8 4,0',
      '4.5,-33.5 1,-28 0,-14.5 6,-18 12,-23 7,-24 12,-27 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<g data-do="follow" data-j="4" data-from="12,-24"><circle class="w" cx="12" cy="-24" r="3.8"/></g><path class="r" data-do="pulse" data-p="0" d="M19-31l4-4M21-26h5M18-19l4 3"/>'}
  },
  rules:{
    hammerWatch:{notice:true}
  }
});
motif("In der Hängematte",{
  figures:{
    hammock:{"time":1600,"poses":["-14,-18 -8,-15 4,-14 -4,-20 -10,-22 0,-18 6,-18 12,-15 20,-18 11,-14 19,-16","-14,-16 -8,-13 4,-12 -4,-18 -10,-20 0,-16 6,-16 12,-13 20,-16 11,-12 19,-14"],"floor":"<path class=\"x\" d=\"M-28 0V-30M28 0V-30\"/><path d=\"M-28-24Q0-4 28-24\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>"}
  },
  rules:{
    hammock:{"ms":5200}
  }
});
motif('Kleidung aus dem Wäschekorb',{
  things:{
    hamper:'<g data-do="fetch" data-p="700" data-x="-5" data-y="-20"><path d="M-3-5-8-2-6 2-4 1V7H4V1L6 2 8-2 3-5Q0-2-3-5Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g><g data-do="fetch" data-p="1500" data-x="5" data-y="-19"><path d="M-5-5H5L6 6H1L0-1-1 6H-6Z" fill="#20242f" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g><g data-do="fetch" data-p="2300" data-x="0" data-y="-22"><path d="M-3-5H2V0L6 3Q7 6 3 6L-3 3Z" fill="#e8602c" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g><g transform="translate(9 -17)"><path d="M-3-5-8-2-6 2-4 1V7H4V1L6 2 8-2 3-5Q0-2-3-5Z" fill="#9fb0f5" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g><path d="M-17-17H17L13 0H-13Z" fill="#c58a4a" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M-15-12H15M-14-6.5H14M-7-16-6-1M0-16V-1M7-16 6-1" fill="none" stroke="#7a5230" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-17-17H17" fill="none" stroke="#7a5230" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  rules:{
    HAMPER:{wear:true}
  }
});
motif('Handstand',{
  figures:{
    handstand:{time:1700,poses:[
      '0,-10 0,-16 0,-30 -4,-8 -4,0 4,-8 4,0 -2,-37 -5,-44 3,-37 6,-43',
      '.5,-10 0,-16 1,-30 -4,-8 -4,0 4,-8 4,0 -5,-36 -11,-41 6,-36 12,-40'
    ],
      air:''}
  },
  rules:{
    handstand:{people:1}
  }
});
// A ghost instead of the dog.
motif('Vom Gespenst verfolgt',{
  figures:{
    haunted:{time:440,poses:[
      '26,-34 22,-27 14,-15 29,-19 35,-24 12,-26 6,-19 26,-15 29,-5 5,-10 -4,-14',
      '26,-32 22,-25 14,-13 22,-17 28,-17 17,-18 20,-13 19,-7 13,0 19,-10 7,-11',
      '26,-34 22,-27 14,-15 12,-26 6,-19 29,-19 35,-24 5,-10 -4,-14 26,-15 29,-5',
      '26,-32 22,-25 14,-13 17,-18 20,-13 22,-17 28,-17 19,-10 7,-11 19,-7 13,0'
    ],
      air:'<g data-do="bob"><g transform="translate(-26 -4)"><path d="M-9-5V-26a9 9 0 0 1 18 0V-5l-3-3.5-3 3.5-3-3.5-3 3.5-3-3.5Z" fill="#f4f5ff" stroke="#8a93d8" stroke-width="1.4" stroke-linejoin="round"/><circle cx="-3.4" cy="-26" r="1.7" fill="#11152b"/><circle cx="3.4" cy="-26" r="1.7" fill="#11152b"/><ellipse cx="0" cy="-19.5" rx="2" ry="2.8" fill="#11152b"/><path d="M8-19q6-2 7-8M8-15q7 0 10-4" fill="none" stroke="#f4f5ff" stroke-width="4" stroke-linecap="round"/></g></g>'}
  },
  rules:{
    haunted:{rush:4200,speed:126}
  }
});
motif('Höhenprofil planen',{
  figures:{
    heights:{time:1800,poses:[
      '-2,-35 -5,-27 -7,-13 0,-20 7,-25 -2,-18 6,-22 4,-13 4,0 6,-13 9,0',
      '-1,-34 -5,-27 -7,-13 0,-20 7,-25 -2,-18 6,-22 4,-13 4,0 7,-14 14,-4'
    ],
      floor:'<path class="x" d="M-17-11H9M-15-11V0M7-11V0M-15-11V-24M-17-24h4"/>',
      air:'<g transform="rotate(12 9 -27)"><rect class="w" x="6.5" y="-33" width="5" height="10" rx="1.2" stroke-width="1.8"/></g><rect class="w" x="6" y="-59" width="26" height="17" rx="3"/><path d="M8.5-44.5V-48L13-53 17-49 23-56 29.5-47V-44.5Z" fill="#dfe2ea"/><path class="l" data-do="pulse" data-p="0" d="M8.5-48 13-53 17-49 23-56 29.5-47" stroke-width="1.8"/>'}
  }
});
// Hero slaps a high five with roadside spectators while jogging past.
motif('High Five im Lauf',{
  figures:{
    highFive:{time:540,poses:[
      '3,-37 1,-29 0,-15 9,-35 14,-44 -6,-23 -10,-17 6,-8 10,0 -6,-8 -11,-2',
      '4,-36 2,-28 0,-14 10,-36 15,-45 -4,-22 -7,-16 0,-7 -1,0 1,-8 -4,-3',
      '3,-37 1,-29 0,-15 9,-35 14,-44 -6,-23 -10,-17 -6,-8 -11,-2 6,-8 10,0',
      '4,-36 2,-28 0,-14 10,-36 15,-45 -4,-22 -7,-16 1,-8 -4,-3 0,-7 -1,0'
    ],
      air:'<g data-do="pulse" data-p="0"><path d="M16-48L19-51M18-44L22-45M16-40L19-38" fill="none" stroke="#f2b824" stroke-width="1.8" stroke-linecap="round"/></g>'}
  },
  rules:{
    highFive:{shown:'HIGHFIVE'},
    HIGHFIVE:{weather:['sun','mixed','rain','winter']}
  }
});
motif('Hochsprung',{
  figures:{
    highJump:{time:1000,once:true,poses:[
      '5,-37 3,-29 0,-15 9,-22 14,-26 -4,-24 -9,-18 8,-10 5,0 -5,-9 -13,-7',
      '3,-41 1,-33 0,-19 7,-39 9,-46 -6,-37 -8,-44 9,-22 6,-13 -2,-10 -5,0',
      '4,-52 1,-45 -2,-31 9,-47 14,-51 -5,-47 -10,-52 5,-33 2,-24 -4,-22 -7,-13',
      '14,-45 7,-46 -5,-47 12,-40 18,-38 8,-40 12,-34 -13,-42 -17,-33 -12,-41 -18,-32',
      '15,-32 9,-37 -1,-45 15,-36 21,-33 11,-31 16,-26 -10,-49 -17,-44 -9,-47 -17,-42',
      '14,-19 8,-21 -4,-26 13,-15 20,-13 9,-15 14,-12 -9,-36 -15,-44 -8,-34 -16,-41',
      '9,-24 5,-18 -5,-14 10,-16 15,-13 0,-14 -5,-12 2,-22 9,-14 1,-20 7,-13',
      '6,-42 4,-34 0,-20 10,-28 15,-31 -4,-28 -9,-24 7,-16 8,-8 -4,-14 -9,-9',
      '4,-37 2,-29 0,-15 7,-21 12,-25 -4,-23 -7,-17 7,-9 4,0 -4,-8 -11,-5'
    ]}
  },
  things:{
    highbar:'<path d="M10 1V-10H58V1Z" fill="#6f7bf0" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M10-5.5H58" fill="none" stroke="white" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M-6 1V-40M6-3V-44" fill="none" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-7-34 7-38" fill="none" stroke="#d21f2b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  rules:{
    HIGHJUMP:{ten:true},
    highJump:{over:[-36,62]}
  }
});
motif("Hüftkreisen",{
  figures:{
    hipCircle:{time:1300,poses:[
      "0,-37 0,-29 4,-15 8,-22 5,-15 -6,-22 -2,-15 4,-8 5,0 -3,-8 -5,0",
      "0,-37 0,-29 0,-14 7,-22 3,-14 -7,-22 -3,-14 4,-8 5,0 -4,-8 -5,0",
      "0,-37 0,-29 -4,-15 6,-22 2,-15 -8,-22 -5,-15 3,-8 5,0 -4,-8 -5,0",
      "0,-37 0,-29 0,-16 7,-23 3,-16 -7,-23 -3,-16 4,-8 5,0 -4,-8 -5,0"
    ]}
  },
  rules:{
    hipCircle:{before:1,ms:2600}
  }
});
// Two round towers of brick with pointed roofs and a stepped gable between them. Behind it lies the north with its dykes.
motif('Start am Holstentor',{
  things:{
    holstentor:'<path d="M-17 1V-33H-14V-38H-9V-43H-4V-47H4V-43H9V-38H14V-33H17V1Z" fill="#b5523b" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/><path d="M-46 1V-34H-17V1ZM17 1V-34H46V1Z" fill="#b5523b" stroke="#20242f" stroke-width="1.4"/><path d="M-49-34-31.5-59-14-34ZM14-34 31.5-59 49-34Z" fill="#5d6675" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><path d="M-45-24H-18M-45-12H-18M18-24H45M18-12H45" stroke="#8f3c2a" stroke-width="1.6"/><path d="M-41-26V-31M-34-26V-31M-28-26V-31M-22-26V-31M22-26V-31M28-26V-31M34-26V-31M41-26V-31M-38-14V-19M-31.5-14V-19M-25-14V-19M25-14V-19M31.5-14V-19M38-14V-19M-6-36V-40M0-36V-42M6-36V-40" stroke="#20242f" stroke-width="2" stroke-linecap="round"/><path d="M-10 1V-10Q-10-20 0-20 10-20 10-10V1Z" fill="white" stroke="#20242f" stroke-width="1.4"/><rect x="-20" y="-33" width="40" height="11" rx="1" fill="#3a45d6" stroke="#20242f" stroke-width="1.4"/><text x="0" y="-24.6" text-anchor="middle" font-size="8.4" font-weight="800" letter-spacing="1.4" fill="white">START</text>'
  }
});
motif('Zu Hause',{
  figures:{
    house:{time:1100,poses:[
      '1,-37 0,-29 0,-15 4,-23 8,-18 -4,-23 -6,-17 4,-8 7,0 -2,-7 -7,0',
      '1,-36 0,-28 0,-14 0,-21 3,-16 0,-21 2,-16 1,-7 0,0 1,-8 -3,-3',
      '1,-37 0,-29 0,-15 -4,-23 -6,-17 4,-23 8,-18 -2,-7 -7,0 4,-8 7,0',
      '1,-36 0,-28 0,-14 0,-21 2,-16 0,-21 3,-16 1,-8 -3,-3 1,-7 0,0'
    ],
      floor:'<path class="w" d="M-19 1V-27L4-46 27-27V1Z" stroke-width="2.6"/><path class="b" d="M-24-23 4-46 32-23" stroke-width="3.6"/><path class="l" d="M-11-20H-2V-11H-11ZM-6.5-20V-11"/><path d="M8 1V-19H20V1Z" fill="#d6006e"/>'}
  },
  rules:{
    house:{ms:1500}
  }
});
motif('Hürdenlauf',{
  things:{
    hurdle:'<path d="M-5 1H8M4 1V-18" fill="none" stroke="#20242f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-1-23 9-21V-16L-1-18Z" fill="white" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M1-20.5 7-19.3" fill="none" stroke="#d21f2b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  rules:{
    HURDLES:{ten:true}
  }
});
motif('Hampelmann',{
  figures:{
    jack:{time:1000,poses:[
      '0,-37 0,-29 0,-15 5,-23 7,-16 -5,-23 -7,-16 1,-8 2,0 -1,-8 -2,0',
      '0,-42 0,-34 0,-20 8,-35 14,-39 -8,-35 -14,-39 4,-13 6,-6 -4,-13 -6,-6',
      '0,-36 0,-28 0,-14 7,-34 3,-43 -7,-34 -3,-43 5,-8 9,0 -5,-8 -9,0',
      '0,-42 0,-34 0,-20 8,-35 14,-39 -8,-35 -14,-39 4,-13 6,-6 -4,-13 -6,-6'
    ]}
  },
  rules:{
    jack:{before:1,ms:2600}
  }
});
motif('Laufen',{
  figures:{
    jog:{time:800,poses:[
      '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<path class="a" d="M-15-24h-5"/>'}
  },
  rules:{
    jog:{foot:true,shown:'RUN'}
  }
});
motif('Orangensaft-Presse',{
  things:{
    juicer:'<g transform="scale(.78)"><path class="b" stroke-width="3" d="M-17-14H17M-13-13V0M13-13V0"/><path d="M-11-15H2V-24H-11Z" fill="white" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><path d="M-9-24Q-4.5-33 0-24Z" fill="#e8602c" stroke="#20242f" stroke-width="1.5"/><path d="M2-22H9" fill="none" stroke="#20242f" stroke-width="1.8" stroke-linecap="round"/><path data-do="during" data-a="900" data-b="2500" d="M8-22V-17" fill="none" stroke="#f2c230" stroke-width="1.8"/><g data-do="during" data-a="-1" data-b="2700"><path d="M5-21H11L10-15.5H6Z" fill="#f2c230" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g></g>'
  },
  rules:{
    juicer:{shown:'COFFEE'}
  }
});
motif('Döner essen',{
  figures:{
    kebab:{time:1500,poses:[
      '0,-34 0,-27 0,-13 6,-20 13,-21 -4,-20 -2,-14 -2,-6 -3,0 2,-6 3,0',
      '1,-33.5 0,-27 0,-13 6,-21 6,-31 -4,-20 -2,-14 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<g data-do="follow" data-j="4"><path d="M-3-4Q4-10 10-4" fill="none" stroke="#c4622d" stroke-width="4" stroke-linecap="round"/><path d="M-3-6 0-8M4-9 6-6" stroke="#2f7d4f" stroke-width="2" stroke-linecap="round"/><path d="M-5-4H12Q10 5 3 5T-5-4Z" fill="#ecc88e" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g>'}
  },
  rules:{
    kebab:{beside:{DONER:46},halt:true}
  }
});
// Hero kicks a stray soccer ball back to roadside jugglers while jogging past.
motif('Fußball mitkicken',{
  figures:{
    kickBall:{time:560,poses:[
      '2,-37 0,-29 -1,-15 7,-23 11,-17 -7,-22 -12,-17 12,-9 20,-11 -5,-8 -8,0',
      '3,-36 1,-28 -1,-14 8,-24 13,-19 -6,-21 -11,-16 14,-11 22,-15 -3,-8 -4,0',
      '2,-37 0,-29 -1,-15 6,-22 9,-16 -6,-22 -10,-17 5,-8 8,0 -5,-8 -10,-2',
      '2,-36 1,-28 -1,-14 7,-23 11,-18 -5,-22 -9,-17 0,-7 -1,0 1,-8 -4,-3'
    ]}
  },
  things:{
    ballPass:'<g data-do="kickArc"><circle cx="0" cy="-3.8" r="3.6" fill="white" stroke="#20242f" stroke-width="1.4"/><circle cx="0" cy="-3.8" r="1.2" fill="#20242f"/></g>'
  },
  rules:{
    kickBall:{shown:'SOCCERKICK'},
    SOCCERKICK:{weather:['sun','mixed']}
  }
});
motif("Schuhe ausziehen",{
  figures:{
    kickShoes:{"time":900,"poses":["-1,-32 -4,-24 -5,-10 4,-16 9,-10 -2,-16 3,-11 6,-8 12,-4 2,-8 2,0","-1,-32 -4,-24 -5,-10 4,-17 8,-14 -2,-16 3,-14 8,-10 16,-8 2,-8 2,0"],"floor":"<path class=\"x\" d=\"M-13-8H3M-11-8V0M1-8V0\"/><rect x=\"18\" y=\"-3\" width=\"6\" height=\"3\" rx=\"1\" fill=\"#d6006e\"/>"}
  },
  rules:{
    kickShoes:{"ms":4200}
  }
});
motif('Begrüßungskuss',{
  figures:{
    kiss:{time:2400,poses:[
      '3,-34 0,-27 0,-13 7,-23 14,-24 6,-20 13,-18 -2,-6 -3,0 2,-6 3,0',
      '6,-34 2,-27 0,-13 9,-23 16,-24 8,-20 15,-18 -2,-6 -3,0 2,-6 3,0',
      '6,-34 2,-27 0,-13 9,-23 16,-24 8,-20 15,-18 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<g data-do="bob"><path d="M12-45l-5-5a2.8 2.8 0 0 1 5-3 2.8 2.8 0 0 1 5 3Z" fill="#d6006e"/></g><path data-do="pulse" data-p=".2" d="M22-50l-3-3a1.7 1.7 0 0 1 3-2 1.7 1.7 0 0 1 3 2Z" fill="#d6006e"/>'},
    wife:{time:2400,poses:[
      '3,-34 0,-27 0,-13 7,-22 13,-23 6,-19 12,-17 -2,-6 -3,0 2,-6 3,0',
      '5,-34.5 2,-27 0,-13 8,-22 14,-23 7,-19 13,-17 -2,-6 -3,0 3,-6 1,-3',
      '5,-34.5 2,-27 0,-13 8,-22 14,-23 7,-19 13,-17 -2,-6 -3,0 3,-6 1,-3'
    ],
      air:'<g data-do="follow" data-j="0"><path class="b" stroke-width="2.6" d="M-3-3q-6 0-6 6"/></g><path d="M-1-20 5 -7H-7Z" fill="#3a45d6"/>'}
  }
});
motif('Kniehebelauf',{
  figures:{
    knees:{time:900,poses:[
      '1,-38 0,-30 0,-16 -5,-23 -1,-18 6,-24 10,-30 8,-18 8,-9 0,-8 0,0',
      '1,-37 0,-29 0,-15 2,-22 6,-17 0,-22 4,-17 3,-8 2,0 0,-8 -1,0',
      '1,-38 0,-30 0,-16 6,-24 10,-30 -5,-23 -1,-18 0,-8 0,0 8,-18 8,-9',
      '1,-37 0,-29 0,-15 0,-22 4,-17 2,-22 6,-17 0,-8 -1,0 3,-8 2,0'
    ]}
  },
  rules:{
    knees:{before:1,ms:2600}
  }
});
motif('Schuh binden',{
  figures:{
    lace:{time:480,poses:[
      '4,-23 1,-16 -8,-9 7,-12 10,-3 5,-9 9,-2 7,-11 10,0 -9,0 -17,0',
      '4,-22.2 1,-16 -8,-9 7,-12 11.5,-5 5,-9 7.5,-3.5 7,-11 10,0 -9,0 -17,0'
    ],
      air:'<path class="l" d="M9-4q4-5 6-1M10-3q5-2 6 2"/>'}
  },
  rules:{
    lace:{people:1,halt:true}
  }
});
motif("Strecke am Laptop",{
  figures:{
    laptopRoute:{"time":1000,"poses":["-2,-32 -5,-24 -6,-10 2,-18 9,-17 1,-17 8,-16 4,-10 4,0 2,-9 2,0","-1,-31 -5,-24 -6,-10 2,-19 10,-18 1,-17 8,-16 4,-10 4,0 2,-9 2,0"],"floor":"<path class=\"x\" d=\"M-13-9H-1M-11-9V0M-3-9V0M4-15H26M24-15V0\"/><path d=\"M10-15H22L25-25H13Z\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M14-20Q17-23 20-19T23-21\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"1.3\"/>"}
  },
  rules:{
    laptopRoute:{"ms":5000}
  }
});
motif('Waschmaschine',{
  things:{
    washer:'<g transform="scale(.78)"><path d="M-17-37H17V0H-17Z" fill="white" stroke="#20242f" stroke-width="2.4" stroke-linejoin="round"/><path d="M-17-30H17" stroke="#20242f" stroke-width="1.6"/><path d="M-13-33.5H-5" stroke="#8b90a0" stroke-width="2.4" stroke-linecap="round"/><circle cx="11" cy="-33.5" r="1.8" fill="#d6006e"/><circle cx="0" cy="-15" r="11" fill="#e3e9fb" stroke="#20242f" stroke-width="2.4"/><g data-do="tumble"><g transform="translate(-3.5 -3) scale(.62)"><path d="M-3-5-8-2-6 2-4 1V7H4V1L6 2 8-2 3-5Q0-2-3-5Z" fill="#d6006e" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g><g transform="translate(4 1) scale(.62)"><path d="M-3-5H2V0L6 3Q7 6 3 6L-3 3Z" fill="#f2c230" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/><path d="M-3-3H2" stroke="white" stroke-width="1.3"/></g><g transform="translate(-2 4.5) scale(.55)"><path d="M-5-5H5L6 6H1L0-1-1 6H-6Z" fill="#3640d6" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g></g><path d="M-6-21Q-3-24 1-24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round"/><g data-do="stuff" data-p="250"><path d="M-3-5-8-2-6 2-4 1V7H4V1L6 2 8-2 3-5Q0-2-3-5Z" fill="#d6006e" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g><g data-do="stuff" data-p="900"><path d="M-3-5H2V0L6 3Q7 6 3 6L-3 3Z" fill="#f2c230" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/><path d="M-3-3H2" stroke="white" stroke-width="1.3"/></g><g data-do="stuff" data-p="1550"><path d="M-5-5H5L6 6H1L0-1-1 6H-6Z" fill="#3640d6" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g><g data-do="fling" data-x="39" data-p="5500"><path d="M-5-5H5L6 6H1L0-1-1 6H-6Z" fill="#3640d6" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g><g data-do="fling" data-x="49" data-p="6050"><path d="M-3-5H2V0L6 3Q7 6 3 6L-3 3Z" fill="#f2c230" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/><path d="M-3-3H2" stroke="white" stroke-width="1.3"/></g><g data-do="fling" data-x="44" data-p="6600"><path d="M-3-5-8-2-6 2-4 1V7H4V1L6 2 8-2 3-5Q0-2-3-5Z" fill="#d6006e" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g></g>',
    basket:'<g transform="translate(-44 0)"><path d="M32-10H57L54 0H35Z" fill="#c58a4a" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><path d="M35-5H54M40-9 41-1M44.5-9V-1M49-9 48-1" stroke="#7a5230" stroke-width="1.2"/></g>'
  },
  rules:{
    washer:{shown:'LAUNDRY'}
  }
});
// Over a kilometre stone or whoever sits on the way: hands on top and legs apart, head over heels in the air, or as in the ballet. `once` goes along with the way instead of the time.
motif('Bocksprung',{
  figures:{
    leapfrog:{time:900,once:true,poses:[
      '4,-33 1,-26 -2,-13 9,-22 16,-22 5,-20 12,-18 5,-9 0,0 -6,-6 -10,0',
      '12,-36 7,-30 0,-18 14,-27 22,-23 12,-24 20,-20 0,-9 -8,-1 -6,-10 -14,-5',
      '14,-42 9,-36 -2,-27 15,-30 18,-19.5 12,-28 16,-19.5 5,-20 -4,-15 -9,-19 -17,-15',
      '10,-49 7,-42 -1,-34 11,-31 9,-19.5 9,-31 7,-19.5 11,-30 19,-24 -10,-30 -18,-24',
      '4,-51 3,-43 0,-34 2,-31 1,-19.5 0,-31 -1,-19.5 12,-31 21,-26 -11,-31 -20,-26',
      '1,-49 0,-41 1,-32 -5,-31 -8,-19.5 -6,-30 -10,-19.5 12,-29 19,-20 -7,-27 -15,-19',
      '1,-45 0,-37 2,-26 -7,-31 -13,-24 6,-33 13,-36 11,-20 13,-11 2,-17 -3,-10',
      '3,-39 1,-31 1,-18 -7,-26 -12,-22 8,-28 14,-31 7,-10 7,0 0,-9 -6,-5',
      '3,-35 1,-28 0,-14 -6,-22 -9,-16 7,-21 13,-22 6,-8 4,0 -4,-7 -9,-2'
    ]}
  },
  rules:{
    leapfrog:{over:[-38,38],vault:true}
  }
});
motif('Beinschwingen',{
  figures:{
    legSwing:{time:1500,poses:[
      '-2,-37 -1,-29 0,-15 -8,-26 -14,-24 7,-27 13,-29 7,-11 14,-8 0,-8 0,0',
      '3,-36 2,-28 0,-15 9,-27 15,-28 -5,-24 -11,-21 -6,-10 -13,-7 0,-8 0,0'
    ]}
  },
  rules:{
    legSwing:{before:1,ms:2600}
  }
});
motif('Ampel',{
  things:{
    light:'<path class="b" stroke-width="3" d="M0 0V-22"/><rect class="f" x="-7.5" y="-59" width="15" height="39" rx="4"/><circle data-light="red" cx="0" cy="-52" r="4.4" fill="#ff4d61"/><circle data-light="amber" cx="0" cy="-39.5" r="4.4" fill="#f2c230"/><circle data-light="green" cx="0" cy="-27" r="4.4" fill="#3fc47c"/>'
  },
  rules:{
    light:{shown:'LIGHT'}
  }
});
motif('Humpeln',{
  figures:{
    limp:{time:1150,poses:[
      '3,-37 1,-29 0,-15 6,-22 11,-20 -4,-22 -5,-15 5,-8 7,0 -3,-8 -7,0',
      '6,-34 3,-26.5 -1,-13 8,-19 9,-11 2,-19 5,-12 1,-7 0,0 3,-8 -3,-4',
      '7,-32 4,-25 -1,-12.5 7,-18 8,-11 5,-18 7,-11 -2,-6 -5,0 4,-6 6,0',
      '3,-37 1,-29 0,-15 7,-23 13,-24 -5,-23 -9,-18 2,-8 3,-2 0,-8 0,0'
    ],
      air:'<g data-do="follow" data-j="9"><path class="r" data-do="pulse" data-p="0" d="M5-3l4-3M6 1h5"/></g>'}
  },
  rules:{
    limp:{rush:5200,speed:34}
  }
});
motif('Kleidung von der Leine',{
  things:{
    line:'<path d="M-26 1V-42M30 1V-42M-31-42H-21M25-42H35" fill="none" stroke="#8a5a33" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-26-41Q2-35 30-41" fill="none" stroke="#8b90a0" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><g data-do="fetch" data-p="700" data-x="-14" data-y="-32"><path d="M-3-5-8-2-6 2-4 1V7H4V1L6 2 8-2 3-5Q0-2-3-5Z" fill="#d6006e" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g><g data-do="fetch" data-p="1500" data-x="1" data-y="-31"><path d="M-5-5H5L6 6H1L0-1-1 6H-6Z" fill="#3640d6" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g><g data-do="fetch" data-p="2300" data-x="14" data-y="-32"><path d="M-3-5H2V0L6 3Q7 6 3 6L-3 3Z" fill="#f2c230" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g><g transform="translate(24 -32)"><path d="M-3-5H2V0L6 3Q7 6 3 6L-3 3Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g>'
  },
  rules:{
    LINE:{weather:['sun','mixed'],wear:true}
  }
});
motif('Strecke auf die Uhr laden',{
  figures:{
    load:{time:1100,poses:[
      '-12,-37 -12,-29 -12,-15 -5,-23 1,-29 -18,-22 -16,-15 -14,-8 -16,0 -10,-8 -8,0',
      '-11,-35.5 -12,-29 -12,-15 -5,-23.5 1,-30.5 -18,-22 -16,-15 -14,-8 -16,0 -10,-8 -8,0'
    ],
      air:'<g data-do="follow" data-j="4"><path class="b" d="M1-8.5V4.5" stroke-width="3"/><circle class="w" cx="1" cy="-2" r="4.6" stroke-width="2.2"/><path class="r" d="M-1.5-1 0-3.2 2-1 3.5-3" stroke-width="1.5"/></g><path class="w" d="M20-42h7l4 4v12H20Z"/><path class="r" d="M22.5-29 24.5-33.5 26.5-31 28.5-35" stroke-width="1.6"/><path class="l" data-do="pulse" data-p="0" d="M17-34l-3 3 3 3"/><path class="l" data-do="pulse" data-p=".2" d="M12.5-34l-3 3 3 3"/>'}
  },
  rules:{
    load:{ms:4200}
  }
});
motif('Baumstamm',{
  figures:{
    log:{time:760,poses:[
      '7,-48 4,-40 0,-27 11,-42 16,-47 -4,-43 -10,-44 11,-27 19,-22 -9,-24 -16,-28',
      '7,-42 4,-34 0,-21 11,-36 16,-41 -4,-37 -10,-38 10,-21 17,-13 -9,-19 -16,-22'
    ],
      floor:'<path d="M-15-10H13Q17-10 17-4.5T13 1H-15Z" fill="#c58a4a" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><ellipse cx="-15" cy="-4.5" rx="4" ry="5.5" fill="#f3dcb8" stroke="#20242f" stroke-width="1.8"/><ellipse cx="-15" cy="-4.5" rx="1.6" ry="2.4" fill="none" stroke="#20242f" stroke-width="1"/><path d="M-7-6.5H1M-4-2.5H6M8-5.5H12" stroke="#20242f" stroke-width="1.1" stroke-linecap="round"/><path d="M5-10 8-15" stroke="#20242f" stroke-width="3" stroke-linecap="round"/>'}
  },
  rules:{
    log:{over:[-40,13]}
  }
});
// Into the sand, over the bar with the back first, and over the bar with a pole.
motif('Weitsprung',{
  figures:{
    longJump:{time:680,once:true,poses:[
      '5,-36 3,-28 0,-15 9,-20 14,-25 -4,-25 -9,-19 8,-10 6,0 -4,-9 -13,-7',
      '6,-45 4,-37 0,-23 10,-40 15,-47 -4,-32 -10,-28 11,-22 13,-13 -5,-15 -9,-6',
      '3,-51 2,-43 0,-29 9,-48 16,-51 -5,-45 -9,-50 8,-22 13,-14 -4,-22 -10,-16',
      '5,-40 4,-32 -2,-20 13,-30 20,-25 11,-27 18,-22 10,-22 20,-15 8,-19 18,-12',
      '6,-29 3,-22 -5,-10 11,-19 18,-18 9,-17 15,-14 6,-11 12,0 3,-9 8,0',
      '9,-28 5,-22 -2,-11 12,-19 17,-22 10,-16 15,-17 6,-11 7,0 2,-9 2,0',
      '5,-36 3,-28 0,-15 7,-21 12,-24 -4,-23 -7,-17 7,-9 5,0 -5,-9 -9,-3'
    ]}
  },
  things:{
    sandpit:'<path d="M-4 1V-1.5H6V1Z" fill="white" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/><path d="M10 2Q14-5 24-4 40-7 56-4 74-6 82 2Z" fill="#ecc88e"/><path d="M22-1.5H26M38-2.5H43M56-1.5H61" fill="none" stroke="#c58a4a" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M90 1V-13M94 1V-17" fill="none" stroke="#8a5a33" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  rules:{
    LONGJUMP:{ten:true},
    longJump:{over:[-26,34]}
  }
});
motif('Blick zurück',{
  figures:{
    lookBack:{time:1000,poses:[
      '-3,-36 0,-29 0,-15 -8,-32 -6,-39 6,-23 5,-15 -2,-8 -4,0 2,-8 4,0',
      '-4.5,-35 -.5,-28.5 0,-15 -9,-31 -8,-38 6,-23 5,-15 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<path class="r" data-do="pulse" data-p="0" d="M-19-52q0-5 4.5-5t4.5 4.5q0 3-4.5 4.5v2M-14.5-41.5h0"/>'}
  },
  rules:{
    lookBack:{notice:true}
  }
});
// Hero glances excitedly up into the sky while jogging past jets, rockets, or airships.
motif('Staunend hochschauen',{
  figures:{
    lookUpRun:{time:580,poses:[
      '-2,-38 0,-30 -1,-15 8,-28 13,-37 -7,-23 -11,-18 6,-8 10,0 -6,-8 -11,-2',
      '-2,-37 0,-29 -1,-14 7,-27 12,-36 -4,-22 -7,-16 0,-7 -1,0 1,-8 -4,-3',
      '-2,-38 0,-30 -1,-15 8,-28 13,-37 -6,-23 -9,-17 -6,-8 -11,-2 6,-8 10,0',
      '-2,-37 0,-29 -1,-14 7,-27 12,-36 -4,-22 -7,-16 1,-8 -4,-3 0,-7 -1,0'
    ]}
  },
  rules:{
    lookUpRun:{shown:'jet'}
  }
});
motif('Ausfallschritt',{
  figures:{
    lunge:{time:1500,poses:[
      '3,-31 2,-23 0,-11 7,-18 12,-14 -2,-18 -6,-13 11,-10 11,0 -9,-6 -17,0',
      '4,-28 3,-20 0,-8.5 8,-16 12,-13 -1,-15 -5,-11 12.5,-9 11,0 -9,-4.5 -17,0'
    ]}
  },
  rules:{
    lunge:{before:1,ms:2600}
  }
});
motif("Ausfallschritt mit Drehung",{
  figures:{
    lungeTwist:{time:1600,poses:[
      "3,-30 2,-22 0,-10 9,-22 16,-21 -7,-22 -14,-21 11,-9 11,0 -9,-5 -16,0",
      "3,-30 2,-22 0,-10 4,-22 8,-25 -4,-22 -8,-18 11,-9 11,0 -9,-5 -16,0",
      "3,-30 2,-22 0,-10 -7,-22 -14,-21 9,-22 16,-21 11,-9 11,0 -9,-5 -16,0",
      "3,-30 2,-22 0,-10 4,-22 8,-18 -4,-22 -8,-25 11,-9 11,0 -9,-5 -16,0"
    ]}
  },
  rules:{
    lungeTwist:{before:1,ms:2600}
  }
});
motif('Karte lesen',{
  figures:{
    map:{time:1700,poses:[
      '0,-37 0,-29 0,-15 5,-21 9,-24 -4,-20 6,-20 -2,-8 -4,0 2,-8 4,0',
      '2.5,-36 0,-29 0,-15 5,-21 9,-24 -4,-20 6,-20 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 5,-21 9,-24 -4,-20 6,-20 -2,-8 -4,0 2,-8 4,0',
      '-2.5,-37.5 0,-29 0,-15 5,-21 9,-24 -4,-20 6,-20 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<path class="w" d="M5-31 11-28 17-31 23-28V-16L17-19 11-16 5-19ZM11-28V-16M17-31V-19"/><path class="r" data-do="pulse" data-p="0" d="M-9-47q0-4 4-4t4 4q0 3-4 4v2M-5-37h0"/>'}
  },
  rules:{
    map:{faces:true,beside:{SIGNPOST:24},halt:true}
  }
});
motif('Massage',{
  figures:{
    massage:{time:1800,poses:[
      '-23,-20.5 -17,-19 -3,-19.5 -11,-17 -4,-16.5 -12,-17.5 -5,-17 6,-18.5 15,-18.5 6,-18 15,-17.5',
      '-23,-20.5 -17,-19.6 -3,-20.2 -11,-17 -4,-16.5 -12,-17.5 -5,-17 6,-18.5 15,-18.5 6,-18 15,-17.5'
    ],
      floor:'<path class="w" d="M-29-15.5H27V-11.5H-29Z"/><path class="x" d="M-23-11-26 0M21-11 24 0" stroke-width="2.6"/>',
      air:'<path class="a" data-do="pulse" data-p="0" d="M-27-29q-3-3 0-6"/><path class="a" data-do="pulse" data-p=".3" d="M-22-31q-3-3 0-6"/>'},
    masseurWaits:{time:900,poses:[
      '8,-50 8,-42 8,-25 1,-36 -4,-43 13,-34 10,-27 6,-12 5,0 10,-12 11,0',
      '8,-50 8,-42 8,-25 1,-36 2,-45 13,-34 10,-27 6,-12 5,0 10,-12 11,0'
    ]},
    masseur:{time:1000,poses:[
      '5,-49 3,-41 8,-25 -4,-34 -7,-23 7,-32 3,-23 6,-12 5,0 10,-12 11,0',
      '3.5,-47.5 2,-40 8,-25 -7,-33 -11,-22 10,-35 9,-26 6,-12 5,0 10,-12 11,0',
      '5,-49 3,-41 8,-25 -4,-34 -7,-23 7,-32 3,-23 6,-12 5,0 10,-12 11,0',
      '6,-49 4,-41 8,-25 -2,-37 -4,-26 9,-31 6,-22 6,-12 5,0 10,-12 11,0',
      '5,-49 3,-41 8,-25 -4,-34 -7,-23 7,-32 3,-23 6,-12 5,0 10,-12 11,0'
    ]},
    tableSit:{time:2000,poses:[
      '-12,-39 -12,-31 -12,-17 -7,-24 -6,-17 -17,-24 -18,-17 -5,-15 -4,-6 -8,-14 -9,-5',
      '-12,-38.5 -12,-30.5 -12,-17 -7,-24 -6,-17 -17,-24 -18,-17 -5,-15 -3,-6 -8,-14 -10,-5'
    ]},
    tableTurn:{time:2000,poses:[
      '-18,-36 -14,-29 -6,-17.5 -10,-23 -4,-19 -19,-23 -20,-16.5 3,-24 10,-18 5,-22 13,-17.5',
      '-18,-36 -14,-29 -6,-17.5 -10,-23 -4,-19 -19,-23 -20,-16.5 3,-24 10,-18 5,-22 13,-17.5'
    ]}
  }
});
motif("Medaille hochhalten",{
  figures:{
    medalJoy:{"time":750,"poses":["0,-36 0,-29 0,-15 7,-26 11,-38 -7,-25 -12,-33 4,-8 6,0 -4,-8 -6,0","0,-40 0,-33 0,-19 8,-30 12,-43 -8,-29 -13,-37 5,-12 7,-3 -5,-12 -7,-3"],"air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-2 0 0 6 2 0\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"1.4\"/><circle cx=\"0\" cy=\"8\" r=\"3.5\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g>"}
  },
  rules:{
    medalJoy:{"ms":3000}
  }
});
motif('Laufen mit Musik',{
  figures:{
    music:{time:500,poses:[
      '1,-36 0,-29 0,-15 6,-23 4,-15 -6,-23 -4,-15 -1,-8 -4,0 4,-8 5,0',
      '-1,-35 -1,-28 0,-15 5,-22 4,-14 -7,-22 -4,-14 -2,-8 -4,0 3,-8 5,0'
    ],
      air:'<g data-do="follow" data-j="0"><path class="x" d="M-6-1a6 6 0 0 1 12 0"/><path class="f" d="M-7-3h3v6h-3ZM4-3h3v6h-3Z"/></g><path class="l" d="M15-37v-9l6-1v9"/><circle cx="13.5" cy="-36.5" r="2" fill="#3a45d6"/><circle cx="19.5" cy="-37.5" r="2" fill="#3a45d6"/>'}
  },
  rules:{
    music:{rush:4600}
  }
});
motif("Nacken dehnen",{
  figures:{
    neckStretch:{time:2000,poses:[
      "0,-37 0,-29 0,-15 5,-22 6,-14 -5,-22 -6,-14 2,-8 3,0 -2,-8 -3,0",
      "4,-35 0,-29 0,-15 7,-31 3,-38 -5,-22 -6,-14 2,-8 3,0 -2,-8 -3,0",
      "0,-37 0,-29 0,-15 5,-22 6,-14 -5,-22 -6,-14 2,-8 3,0 -2,-8 -3,0",
      "-4,-35 0,-29 0,-15 5,-22 6,-14 -7,-31 -3,-38 2,-8 3,0 -2,-8 -3,0"
    ]}
  },
  rules:{
    neckStretch:{before:1,ms:2600}
  }
});
// Two of them carry a pane of glass across the way. Whoever is quick rolls through below it, whoever is not, does not.
// Whole until somebody runs through. Then the pieces fly and stay where they fall.
motif('Durch die Glasscheibe',{
  figures:{
    glazier:{time:900,poses:[
      '0,-37 0,-29 -2,-15 7,-30 13,-32 7,-19 13,-15 -4,-8 -7,0 3,-8 4,0',
      '0,-37.6 0,-29.6 -2,-15.6 7,-30.6 13,-32.6 7,-19.6 13,-15.6 -4,-8 -7,0 3,-8 4,0'
    ],
      air:'<g data-do="follow" data-j="0"><path d="M-5.4-1.2Q-5.6-7 0-7T5.4-1.2H9.5V.2H-5.4Z" fill="#3a45d6" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g>'},
    glazierGone:{time:520,poses:[
      '-1,-37 0,-29 0,-15 8,-24 13,-31 -8,-24 -13,-31 -3,-8 -5,0 3,-8 5,0',
      '1,-36 0,-28.4 0,-15 8,-25 14,-29 -8,-25 -14,-29 -3,-8 -5,0 3,-8 5,0'
    ],
      air:'<g data-do="follow" data-j="0"><path d="M-5.4-1.2Q-5.6-7 0-7T5.4-1.2H9.5V.2H-5.4Z" fill="#3a45d6" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g>'},
    burst:{time:600,poses:[
      '7,-37 4,-29 0,-16 12,-30 13,-39 10,-27 15,-35 9,-14 8,-4 -5,-8 -14,-10',
      '7,-35 4,-27 0,-14 12,-28 13,-37 10,-25 15,-33 4,-7 0,0 4,-9 -6,-10',
      '7,-37 4,-29 0,-16 12,-30 13,-39 10,-27 15,-35 -5,-8 -14,-10 9,-14 8,-4',
      '7,-35 4,-27 0,-14 12,-28 13,-37 10,-25 15,-33 4,-9 -6,-10 4,-7 0,0'
    ]}
  },
  things:{
    pane:'<g data-do="during" data-a="-1" data-b="1"><path d="M-9-44 9-40V1L-9-3Z" fill="#cfe4fb" fill-opacity=".72" stroke="#6f86dd" stroke-width="1.6" stroke-linejoin="round"/><path d="M-5-31 2-38M-5-24 5-34" fill="none" stroke="white" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></g><path data-do="shard" data-x="38" data-y="-36" data-r="300" d="M-4-3 4-4 1 4Z" fill="#cfe4fb" stroke="#6f86dd" stroke-width="1" stroke-linejoin="round"/><path data-do="shard" data-x="27" data-y="-27" data-r="-240" d="M-3-4 4 0-3 4Z" fill="#cfe4fb" stroke="#6f86dd" stroke-width="1" stroke-linejoin="round"/><path data-do="shard" data-x="48" data-y="-24" data-r="420" d="M-3-2 3-3 2 3Z" fill="#cfe4fb" stroke="#6f86dd" stroke-width="1" stroke-linejoin="round"/><path data-do="shard" data-x="20" data-y="-40" data-r="200" d="M-4 0 2-4 4 3Z" fill="#cfe4fb" stroke="#6f86dd" stroke-width="1" stroke-linejoin="round"/><path data-do="shard" data-x="-14" data-y="-34" data-r="-260" d="M-3-3 4-1-1 4Z" fill="#cfe4fb" stroke="#6f86dd" stroke-width="1" stroke-linejoin="round"/><path data-do="shard" data-x="33" data-y="-14" data-r="350" d="M-3-2 3-1 0 3Z" fill="#cfe4fb" stroke="#6f86dd" stroke-width="1" stroke-linejoin="round"/><path data-do="shard" data-x="-8" data-y="-20" data-r="180" d="M-2-3 3 0-2 3Z" fill="#cfe4fb" stroke="#6f86dd" stroke-width="1" stroke-linejoin="round"/><path data-do="shard" data-x="56" data-y="-33" data-r="-380" d="M-2-3 3-1 0 3Z" fill="#cfe4fb" stroke="#6f86dd" stroke-width="1" stroke-linejoin="round"/>'
  },
  rules:{
    pane:{shown:'PANE'}
  }
});
motif('Unter der Glasscheibe durch',{
  figures:{
    glazierHigh:{time:900,poses:[
      '0,-36 0,-28 -2,-14 7,-32 14,-37 7,-28 13,-29 -4,-8 -7,0 3,-8 4,0',
      '0,-36.6 0,-28.6 -2,-14.6 7,-32.6 14,-37.6 7,-28.6 13,-29.6 -4,-8 -7,0 3,-8 4,0'
    ],
      air:'<g data-do="follow" data-j="0"><path d="M-5.4-1.2Q-5.6-7 0-7T5.4-1.2H9.5V.2H-5.4Z" fill="#3a45d6" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g>'}
  },
  things:{
    paneHigh:'<path d="M-9-59 9-56V-26L-9-29Z" fill="#cfe4fb" fill-opacity=".72" stroke="#6f86dd" stroke-width="1.6" stroke-linejoin="round"/><path d="M-5-46 2-53M-5-40 5-49" fill="none" stroke="white" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  rules:{
    paneHigh:{shown:'PANEROLL'}
  }
});
motif("Banane schälen",{
  figures:{
    peelBanana:{"time":850,"poses":["1,-36 0,-29 0,-15 6,-23 9,-27 -5,-23 2,-26 4,-8 5,0 -4,-8 -5,0","1,-35 0,-29 0,-15 6,-24 8,-31 -5,-23 2,-25 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-2-4Q3-7 5 2\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"2.8\" stroke-linecap=\"round\"/></g>"}
  },
  rules:{
    peelBanana:{"ms":2600}
  }
});
motif('Aufs Handy schauen',{
  figures:{
    phone:{time:900,poses:[
      '0,-37 0,-29 0,-15 8,-27 5,-36 -6,-22 -2,-15 -2,-8 -4,0 2,-8 4,0',
      '1,-36.5 0,-29 0,-15 9,-26.5 6,-35.5 -9,-25 -9,-24 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<g data-do="follow" data-j="4" data-from="5,-36"><path class="f" d="M4-42h3.5v9H4Z"/></g>'}
  },
  rules:{
    phone:{people:1,halt:true}
  }
});
motif('Telefonieren',{
  figures:{
    phoneCall:{time:900,poses:[
      '1,-36 0,-29 0,-15 8,-24 14,-28 8,-28 4,-33 -2,-8 -4,0 2,-8 4,0',
      '2,-35.5 0,-29 0,-15 8,-23 15,-21 8,-28 5,-32.5 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<g data-do="follow" data-j="6" data-from="3,-34"><path transform="translate(3 -34) rotate(-12)" class="w" stroke-width="1.7" stroke-linejoin="round" d="M-2.5-9H3V0H-2.5Z"/></g><path class="r" data-do="pulse" data-p="0" d="M12-45h8M12-41h5"/>'}
  },
  rules:{
    phoneCall:{people:1,halt:true}
  }
});
motif('Ins Handy vertieft',{
  figures:{
    phoneDeep:{time:1800,poses:[
      '6,-32 1,-28 0,-15 4,-19 10,-19 5,-20 10,-18 -2,-8 -4,0 2,-8 4,0',
      '6.8,-31 1.5,-27.5 0,-15 4,-18.5 10,-18 5,-19.5 10,-17 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<g data-do="follow" data-j="4" data-from="10,-19"><path transform="translate(10 -19) rotate(35)" class="w" stroke-width="1.7" stroke-linejoin="round" d="M-2.5-9H3V0H-2.5Z"/></g><path class="l" data-do="pulse" data-p="0" d="M15-30l3-3M17-25h4"/>'}
  },
  rules:{
    phoneDeep:{people:1,halt:true}
  }
});
motif('Handyempfang suchen',{
  figures:{
    phoneSearch:{time:1500,poses:[
      '-1,-37 0,-29 0,-15 6,-38 8,-46 -6,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '2,-38 1,-30 0,-15.5 9,-38 14,-46 -6,-23 -7,-16 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<g data-do="follow" data-j="4" data-from="8,-46"><path transform="translate(8 -46) rotate(0)" class="w" stroke-width="1.7" stroke-linejoin="round" d="M-2.5-9H3V0H-2.5Z"/></g><path class="r" data-do="pulse" data-p="0" d="M15-55q3 3 0 6M18-58q5 6 0 12"/>'}
  },
  rules:{
    phoneSearch:{people:1,halt:true}
  }
});
motif('Foto machen',{
  figures:{
    photo:{time:1700,poses:[
      '-1,-37 0,-29 0,-15 6,-23 10,-31 4,-20 11,-28 -2,-8 -5,0 3,-8 5,0',
      '-1,-35 0,-27 -1,-13.5 6,-21 10,-29 4,-18 11,-26 -3,-8 -5,0 4,-8 5,0'
    ],
      air:'<g data-do="follow" data-j="4" data-from="10,-31"><g transform="rotate(8 13 -35)"><rect class="w" x="9.5" y="-42" width="7.5" height="13.5" rx="1.6" stroke-width="2"/><path class="x" d="M12.3-30.6h2" stroke-width="1.2"/></g></g><path class="l" data-do="pulse" data-p="0" d="M22-41l4-3M23-35h5M22-29l4 3"/>'}
  },
  rules:{
    photo:{people:1,after:1,faces:true,beside:{WEDDING:-42,FLOWERS:-29},halt:true}
  }
});
motif("Unterarmstütz",{
  figures:{
    plank:{time:900,poses:[
      "18,-11 11,-10 -5,-8 12,-4 18,-2 10,-4 16,-2 -13,-4 -22,0 -14,-4 -23,0",
      "18,-12 11,-11 -5,-9 12,-4 18,-2 10,-4 16,-2 -13,-4.5 -22,0 -14,-4.5 -23,0"
    ]}
  },
  rules:{
    plank:{ms:4200}
  }
});
motif('Stabhochsprung',{
  figures:{
    poleVault:{time:1700,once:true,poses:[
      '5,-37 3,-29 0,-15 -3,-22 0,-19 8,-24 11,-22 8,-10 5,0 -5,-9 -13,-7',
      '5,-37 3,-29 0,-15 9,-36 9,-44 12,-29 15,-36.5 8,-10 6,-1 -5,-9 -12,-6',
      '3,-44 1,-37 -3,-23 8,-43 9,-51 8,-37 12,-43 5,-22 2,-13 -7,-14 -13,-7',
      '-2,-39 -2,-32 3,-21 2,-41 5,-49 1,-33 6,-41 9,-29 12,-39 11,-26 17,-34',
      '-13,-40 -8,-44 3,-46 -8,-36 -7,-29 -2,-51 5,-54 12,-42 19,-35 10,-40 16,-32',
      '-1,-52 0,-44 2,-31 8,-48 14,-53 -8,-49 -14,-54 6,-23 8,-14 0,-22 1,-13',
      '2,-34 0,-26 -3,-13 7,-24 14,-26 -7,-24 -13,-27 7,-17 13,-12 6,-14 11,-11',
      '5,-43 3,-35 0,-21 10,-29 15,-33 -4,-29 -9,-25 7,-17 7,-9 -4,-15 -8,-10',
      '4,-37 2,-29 0,-15 7,-21 12,-25 -4,-23 -7,-17 7,-9 4,0 -4,-8 -11,-5'
    ],
      air:'<path data-do="pole" stroke="#f2c230" stroke-width="2.4" stroke-linecap="round" d="M0 0V1"/>'}
  },
  things:{
    vaultbar:'<path d="M10 1V-10H58V1Z" fill="#6f7bf0" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M10-5.5H58" fill="none" stroke="white" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M-6 1V-43M6-3V-47" fill="none" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-7-37 7-41" fill="none" stroke="#d21f2b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M-11 1-6-2V1Z" fill="#8b90a0" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/>'
  },
  rules:{
    POLEVAULT:{ten:true},
    poleVault:{over:[-62,64]}
  }
});
motif('Überlegen',{
  figures:{
    ponder:{time:1400,poses:[
      '1,-37 0,-29 0,-15 7,-21 3,-32 -6,-22 3,-21 -2,-8 -4,0 2,-8 4,0',
      '-1.5,-37 0,-29 0,-15 6.5,-21 1,-32 -6,-22 3,-21 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<path data-do="pulse" data-p="0" d="M9-47Q9-52 13-51 17-49 12-46V-44" fill="none" stroke="#3a45d6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle data-do="pulse" data-p="0" cx="12" cy="-41" r="1.2" fill="#3a45d6"/>'}
  },
  rules:{
    ponder:{shown:'SHOES'}
  }
});
motif('Kinderwagen',{
  figures:{
    pram:{time:760,poses:[
      '-13,-38 -15,-30 -17,-16 -7,-21 2,-23 -8,-20 1,-22 -10,-10 -13,-1 -20,-8 -28,-5',
      '-13,-36 -15,-28 -17,-14 -7,-21 2,-23 -8,-20 1,-22 -14,-7 -16,0 -14,-8 -22,-7',
      '-13,-38 -15,-30 -17,-16 -7,-21 2,-23 -8,-20 1,-22 -20,-8 -28,-5 -10,-10 -13,-1',
      '-13,-36 -15,-28 -17,-14 -7,-21 2,-23 -8,-20 1,-22 -14,-8 -22,-7 -14,-7 -16,0'
    ],
      air:'<path class="x" d="M1-24 9-20 12-8M9-20 29-4" stroke-width="2.6"/><circle cx="19" cy="-22" r="3.8" fill="#d6006e"/><path fill="#3a45d6" d="M9-21 27-19Q28-11 20-10Q12-11 9-21Z"/><path fill="none" stroke="#20242f" stroke-width="2.4" stroke-linecap="round" d="M9-21Q9-33 20-32"/><circle class="w" cx="12" cy="-7.8" r="7.8" stroke-width="2.4"/><g data-do="spin" data-x="12" data-r="7.8" data-y="-7.8"><path class="x" d="M-7.8-0H7.8M0-7.8V7.8" stroke-width="1.2"/></g><circle class="w" cx="29" cy="-3.8" r="3.8" stroke-width="2.4"/><g data-do="spin" data-x="29" data-r="3.8" data-y="-3.8"><path class="x" d="M-3.8-0H3.8M0-3.8V3.8" stroke-width="1.2"/></g><path class="a" d="M-31-24h-3M-30-17h-4"/>'}
  },
  rules:{
    pram:{people:1,walk:14,rush:6000,speed:58,pram:true}
  }
});
motif('Hund im Kinderwagen',{
  figures:{
    pramDog:{time:860,poses:[
      '-13,-38 -15,-30 -17,-16 -7,-21 2,-23 -8,-20 1,-22 -10,-10 -13,-1 -20,-8 -28,-5',
      '-13,-36 -15,-28 -17,-14 -7,-21 2,-23 -8,-20 1,-22 -14,-7 -16,0 -14,-8 -22,-7',
      '-13,-38 -15,-30 -17,-16 -7,-21 2,-23 -8,-20 1,-22 -20,-8 -28,-5 -10,-10 -13,-1',
      '-13,-36 -15,-28 -17,-14 -7,-21 2,-23 -8,-20 1,-22 -14,-8 -22,-7 -14,-7 -16,0'
    ],
      air:'<path d="M1-24 9-20 12-8M9-20 29-4" fill="none" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g data-do="bob"><path d="M12-20Q11-30 17-32 14-38 18-38 20-37 21-34 28-35 29-31 29-28 24-27L25-20Z" fill="#c58a4a" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><path d="M19-37Q14-36 15-30" fill="none" stroke="#7a4f2a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M20-32H27" fill="none" stroke="#20242f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="29" cy="-31" r="1.4" fill="#20242f"/></g><path d="M8-21 28-19Q28-11 20-10 11-11 8-21Z" fill="#6f7bf0" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><circle class="w" cx="12" cy="-7.5" r="7.5" stroke-width="2.2"/><g data-do="spin" data-x="12" data-r="7.5" data-y="-7.5"><path class="x" d="M-7.5-0H7.5M0-7.5V7.5" stroke-width="1.1"/></g><circle class="w" cx="29" cy="-3.8" r="3.8" stroke-width="2.2"/><g data-do="spin" data-x="29" data-r="3.8" data-y="-3.8"><path class="x" d="M-3.8-0H3.8M0-3.8V3.8" stroke-width="1.1"/></g>'}
  },
  rules:{
    pramDog:{people:1,once:true,walk:12,rush:6000,speed:58,pram:true}
  }
});
motif('Zwillingswagen',{
  figures:{
    pramTwin:{time:800,poses:[
      '-13,-38 -15,-30 -17,-16 -7,-21 2,-23 -8,-20 1,-22 -10,-10 -13,-1 -20,-8 -28,-5',
      '-13,-36 -15,-28 -17,-14 -7,-21 2,-23 -8,-20 1,-22 -14,-7 -16,0 -14,-8 -22,-7',
      '-13,-38 -15,-30 -17,-16 -7,-21 2,-23 -8,-20 1,-22 -20,-8 -28,-5 -10,-10 -13,-1',
      '-13,-36 -15,-28 -17,-14 -7,-21 2,-23 -8,-20 1,-22 -14,-8 -22,-7 -14,-7 -16,0'
    ],
      air:'<path d="M1-24 9-20 13-8M9-20 45-6" fill="none" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="-22" r="3.6" fill="#d6006e"/><path d="M8-21 25-19Q26-11 18-10 10-11 8-21Z" fill="#3a45d6" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><path d="M8-21Q8-32 18-31" fill="none" stroke="#3a45d6" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="35" cy="-22" r="3.6" fill="#d6006e"/><path d="M27-21 44-19Q45-11 37-10 29-11 27-21Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><path d="M27-21Q27-32 37-31" fill="none" stroke="#2f7d4f" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle class="w" cx="13" cy="-6.5" r="6.5" stroke-width="2.2"/><g data-do="spin" data-x="13" data-r="6.5" data-y="-6.5"><path class="x" d="M-6.5-0H6.5M0-6.5V6.5" stroke-width="1.1"/></g><circle class="w" cx="41" cy="-4.5" r="4.5" stroke-width="2.2"/><g data-do="spin" data-x="41" data-r="4.5" data-y="-4.5"><path class="x" d="M-4.5-0H4.5M0-4.5V4.5" stroke-width="1.1"/></g>'}
  },
  rules:{
    pramTwin:{people:1,once:true,walk:14,rush:6000,speed:56,pram:true}
  }
});
motif('Uhr drücken',{
  figures:{
    press:{time:900,poses:[
      '2,-36 0,-29 0,-15 7,-20 13,-26 5,-26 13,-33 -2,-8 -4,0 2,-8 4,0',
      '2.8,-35 0,-29 0,-15 7,-20 13,-26 5.5,-25 14.5,-30 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<circle class="w" cx="15" cy="-25" r="5"/><path class="x" d="M15-30v-2M15-25v-3"/><path class="l" data-do="pulse" data-p="0" d="M22-33l3-3M24-27h4"/>'}
  },
  rules:{
    press:{before:1}
  }
});
motif('Uhr im Laufen drücken',{
  figures:{
    pressRunning:{time:800,poses:[
      '4,-38 2,-30 0,-16 7,-23 13,-27 6,-26 12,-31 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 7,-21 13,-25 6,-24 12,-29 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 7,-23 13,-27 6,-26 12,-31 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 7,-21 13,-25 6,-24 12,-29 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="4" data-from="15,-27"><circle class="w" cx="15" cy="-27" r="3.8"/></g><path class="l" data-do="pulse" data-p="0" d="M23-34l3-3M25-28h4"/>'}
  },
  rules:{
    pressRunning:{rush:2600,notice:true}
  }
});
motif('Pfütze',{
  figures:{
    puddle:{time:800,poses:[
      '6,-46 3,-38 0,-25 10,-41 15,-46 -5,-41 -11,-42 11,-24 17,-17 -9,-22 -16,-27',
      '6,-40 3,-32 0,-19 10,-35 15,-40 -5,-35 -11,-36 11,-18 17,-8 -9,-16 -16,-18'
    ],
      floor:'<path d="M-16 0Q-14-4.5-6-3.8Q2-5.2 10-3.2Q17-2.5 16 0Q10 2.4-2 2.2Q-13 2.4-16 0Z" fill="#cfe4fb" stroke="#3a45d6" stroke-width="1.3"/><path d="M-8-1.4Q0-2.6 8-1.2" fill="none" stroke="white" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="2" cy="-0.6" rx="5.5" ry="1.1" fill="none" stroke="#3a45d6" stroke-width=".9" opacity=".55"/>'}
  },
  rules:{
    puddle:{weather:['sun','rain','mixed'],over:[-32,16]}
  }
});
motif('Liegestütze',{
  figures:{
    pushup:{time:1400,poses:[
      '19,-18 13,-15 -3,-10 13,-8 13,0 11,-8 11,0 -12,-5 -21,0 -13,-5 -22,0',
      '20,-8 14,-5 -3,-5 6,-9 13,0 5,-8 11,0 -12,-3 -21,0 -13,-3 -22,0'
    ]}
  },
  rules:{
    pushup:{ms:4200}
  }
});
motif("Kopfhörer aufsetzen",{
  figures:{
    putHeadphones:{"time":850,"poses":["0,-36 0,-29 0,-15 8,-27 5,-36 -8,-27 -5,-36 4,-8 5,0 -4,-8 -5,0","1,-35 0,-29 0,-15 8,-26 5,-35 -8,-26 -5,-35 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"0\"><path d=\"M-5 0Q-5-7 0-7Q5-7 5 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.8\"/><circle cx=\"-5\" cy=\"0\" r=\"2\" fill=\"#d6006e\"/><circle cx=\"5\" cy=\"0\" r=\"2\" fill=\"#d6006e\"/></g>"}
  },
  rules:{
    putHeadphones:{"ms":2400}
  }
});
motif('Regenschauer',{
  figures:{
    rain:{time:800,poses:[
      '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<path class="l" data-do="fall" data-p="0.1" d="M-24-52l-2 6"/><path class="l" data-do="fall" data-p="0.55" d="M-15-54l-2 6"/><path class="l" data-do="fall" data-p="0.85" d="M-6-54l-2 6"/><path class="l" data-do="fall" data-p="0.3" d="M3-54l-2 6"/><path class="l" data-do="fall" data-p="0.7" d="M12-54l-2 6"/><path class="l" data-do="fall" data-p="0.05" d="M21-54l-2 6"/><path class="l" data-do="fall" data-p="0.45" d="M27-54l-2 6"/><path class="l" d="M-9 0l-4-4M9 0l4-4"/>'}
  },
  rules:{
    rain:{weather:['rain','mixed'],rush:4200}
  }
});
motif('Zugreifen',{
  figures:{
    reach:{time:800,poses:[
      '1,-37 0,-29 0,-15 7,-26 14,-29 -5,-22 -3,-15 -2,-8 -4,0 2,-8 4,0',
      '3,-36.5 1,-29 0,-15 8,-27 16,-27 6,-23 13,-22 -2,-8 -4,0 2,-8 4,0'
    ]}
  },
  rules:{
    reach:{shown:'CHAIR'}
  }
});
motif('Lesen',{
  figures:{
    read:{time:1900,poses:[
      '-1,-30 -4,-22 -5,-8 1,-16 7,-17 0,-15 6,-15 5,-12 9,0 4,-9 7,0',
      '0.2,-29 -4,-22 -5,-8 1,-16 7,-17 0,-15 6,-15 6,-13 13,-4 4,-9 7,0'
    ],
      floor:'<path class="x" d="M-13-6H3M-11-6V0M1-6V0"/>',
      air:'<path class="w" d="M6-24 12-22 18-25V-14L12-11 6-13ZM12-22V-11"/>'}
  },
  rules:{
    read:{people:1,day:true,ms:4200}
  }
});
motif('Schnelles Laufen',{
  figures:{
    run:{time:600,poses:[
      '7,-37 4,-29 0,-16 10,-21 16,-26 -5,-26 -8,-18 9,-14 8,-4 -5,-8 -14,-10',
      '7,-35 4,-27 0,-14 4,-19 10,-19 0,-20 4,-16 4,-7 0,0 4,-9 -6,-10',
      '7,-37 4,-29 0,-16 -5,-26 -8,-18 10,-21 16,-26 -5,-8 -14,-10 9,-14 8,-4',
      '7,-35 4,-27 0,-14 0,-20 4,-16 4,-19 10,-19 4,-9 -6,-10 4,-7 0,0'
    ],
      air:'<path class="a" d="M-18-25h-7M-20-18h-9"/>'}
  },
  rules:{
    run:{foot:true,shown:'RUN'}
  }
});
motif('Salto',{
  figures:{
    salto:{time:900,once:true,poses:[
      '4,-33 1,-26 -2,-12 -4,-20 -10,-18 -5,-19 -11,-15 5,-8 0,0 3,-7 -4,0',
      '5,-26 -1,-26 -6,-15 5,-21 8,-15 4,-20 7,-14 4,-18 1,-9 3,-17 -1,-9',
      '9.9,-26.9 5.7,-31.1 -5.7,-26.9 6.4,-23.4 4.2,-17 4.9,-23.4 2.8,-17 3.5,-21.9 -4.9,-17.7 2.1,-21.9 -6.4,-19.1',
      '9,-27.5 9,-33.5 -2,-38.5 4,-27.5 -2,-24.5 3,-28.5 -3,-25.5 1,-28.5 -8,-31.5 0,-29.5 -8,-33.5',
      '2.8,-31.5 7.1,-35.7 2.8,-47.1 -0.7,-35 -7.1,-37.2 -0.7,-36.4 -7.1,-38.6 -2.1,-37.9 -6.4,-46.3 -2.1,-39.3 -4.9,-47.8',
      '-5,-32.5 1,-32.5 6,-43.5 -5,-37.5 -8,-43.5 -4,-38.5 -7,-44.5 -4,-40.5 -1,-49.5 -3,-41.5 1,-49.5',
      '-9.9,-31.2 -5.7,-27 5.7,-31.2 -6.4,-34.8 -4.2,-41.1 -4.9,-34.8 -2.8,-41.1 -3.5,-36.2 4.9,-40.4 -2.1,-36.2 6.4,-39',
      '-9,-32 -9,-26 2,-21 -4,-32 2,-35 -3,-31 3,-34 -1,-31 8,-28 0,-30 8,-26',
      '-2.8,-28.3 -7.1,-24 -2.8,-12.7 0.7,-24.7 7.1,-22.6 0.7,-23.3 7.1,-21.2 2.1,-21.9 6.4,-13.4 2.1,-20.5 4.9,-12',
      '3,-32 1,-25 -1,-11 9,-25 17,-27 7,-23 15,-22 6,-8 3,0 4,-7 -2,0'
    ]}
  },
  rules:{
    salto:{over:[-38,38],jump:true,vault:true}
  }
});
motif('Satelliten suchen',{
  figures:{
    satellite:{time:3200,poses:[
      '-17,-37 -20,-29 -20,-15 -14,-36 -8,-42 -25,-22 -24,-14 -22,-8 -24,0 -18,-8 -15,0',
      '-16,-37 -20,-29 -20,-15 -12,-34 -5,-38 -25,-22 -25,-14 -22,-8 -24,0 -18,-8 -15,0',
      '-17,-37 -20,-29 -20,-15 -14,-36 -8,-42 -25,-22 -24,-14 -22,-8 -24,0 -18,-8 -15,0',
      '-18,-37 -20,-29 -20,-15 -17,-38 -14,-46 -25,-22 -23,-14 -22,-8 -24,0 -18,-8 -15,0'
    ],
      air:'<g data-do="drift"><g transform="translate(20 -50) rotate(-28) scale(.44)"><rect class="w" x="-7" y="-7" width="14" height="14" rx="2" stroke-width="3"/><path class="b" d="M-7 0H-11M7 0H11" stroke-width="3"/><path d="M-27-6H-11V6H-27ZM11-6H27V6H11Z" fill="#3a45d6"/></g></g><g data-do="follow" data-j="4"><circle class="w" r="4.2" stroke-width="2.2"/><path class="x" d="M0-2.3V0L1.7 1" stroke-width="1.3"/></g>'}
  },
  rules:{
    satellite:{before:1}
  }
});
motif('Bratwurst essen',{
  figures:{
    sausage:{time:1500,poses:[
      '0,-34 0,-27 0,-13 6,-20 13,-21 -4,-20 -2,-14 -2,-6 -3,0 2,-6 3,0',
      '1,-33.5 0,-27 0,-13 6,-21 6,-31 -4,-20 -2,-14 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<g data-do="follow" data-j="4"><path d="M-3-1Q3 1.5 9-2" fill="none" stroke="#c4622d" stroke-width="4.2" stroke-linecap="round"/><path d="M-1-1.5q2-1.5 3 0t3-.5" fill="none" stroke="#f2c230" stroke-width="1.2" stroke-linecap="round"/></g>'}
  },
  rules:{
    sausage:{beside:{SNACK:46},halt:true}
  }
});
motif('Selfie',{
  figures:{
    selfie:{time:1100,poses:[
      '-4,-37 -5,-29 -5,-15 4,-25 13,-31 -12,-34 -15,-42 -7,-8 -9,0 -3,-8 -1,0',
      '-2.5,-36.5 -5,-29 -5,-15 4,-25 13,-31 -13,-33 -20,-39 -7,-8 -9,0 -3,-8 -1,0'
    ],
      floor:'<path class="x" d="M25 0V-50"/><path class="w" d="M25-50H11V-41H25Z"/><path class="f" d="M25-50h-3.5v3H25ZM18-50h-3.5v3H18ZM21.5-47H18v3h3.5ZM14.5-47H11v3h3.5ZM25-44h-3.5v3H25ZM18-44h-3.5v3H18Z"/>',
      air:'<path class="r" d="M-8-29-5-22-2-29"/><circle cx="-5" cy="-20" r="2.8" fill="#d6006e"/><g data-do="follow" data-j="4"><rect class="f" x="-1" y="-6" width="4" height="8" rx="1"/><path class="l" data-do="pulse" data-p="0" d="M-4-8l-3-3M-5-3h-3"/></g>'}
  }
});
// An underpass where the path dips down below the crossing road and climbs back up.
motif('Unterführung (Abtauchen)',{
  things:{
    senke:'<path d="M-86 1L-54 1V-14H54V1H86" fill="none" stroke="#8b90a0" stroke-width="2" stroke-linecap="round"/><rect x="-54" y="-14" width="108" height="15" fill="#d5d9e4" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M-54-14H54M-52-20H52M-46-20V-14M-24-20V-14M0-20V-14M24-20V-14M46-20V-14" fill="none" stroke="#20242f" stroke-width="1.6" stroke-linecap="round"/><g data-do="cross" data-w="44"><path d="M-9-15V-18.5L-5-19-3-22.5H4L6-19 9-18V-15Z" fill="#d6006e" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><circle cx="-5" cy="-15" r="1.8" fill="#20242f"/><circle cx="5" cy="-15" r="1.8" fill="#20242f"/></g>'
  },
  rules:{
    senke:{shown:'DIP'}
  }
});
motif("Schattenboxen",{
  figures:{
    shadowBox:{time:1100,poses:[
      "2,-36 0,-28 -1,-15 6,-27 9,-31 -4,-25 2,-29 5,-8 7,0 -4,-8 -7,0",
      "4,-35 2,-27 0,-15 10,-27 18,-28 -4,-25 2,-29 6,-8 8,0 -4,-8 -7,0",
      "2,-36 0,-28 -1,-15 6,-27 9,-31 -4,-25 2,-29 5,-8 7,0 -4,-8 -7,0",
      "4,-35 2,-27 0,-15 5,-26 8,-30 9,-27 17,-30 6,-8 8,0 -4,-8 -7,0"
    ]}
  },
  rules:{
    shadowBox:{before:1,ms:2600}
  }
});
// So many shoes. Two pairs go back onto the shelf.
motif('Schuhregal',{
  things:{
    shoes:'<path d="M-27-48H27V1H-27Z" fill="#f3dcb8" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M-27 -35.5H27" fill="none" stroke="#8a5a33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-27 -24.5H27" fill="none" stroke="#8a5a33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-27 -13.5H27" fill="none" stroke="#8a5a33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-27 -2.5H27" fill="none" stroke="#8a5a33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-27-48H27V1H-27Z" fill="none" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(-18 -39)"><path d="M-4-3H0L4 0V2.5H-4Z" fill="#d6006e" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><path d="M-4 2.6H4" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(-6 -39)"><path d="M-4-3H0L4 0V2.5H-4Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><path d="M-4 2.6H4" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(6 -39)"><path d="M-4-3H0L4 0V2.5H-4Z" fill="#ff9fc6" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><path d="M-4 2.6H4" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(18 -39)"><path d="M-4-3H0L4 0V2.5H-4Z" fill="#3a45d6" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><path d="M-4 2.6H4" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(-18 -28)"><path d="M-4-3H0L4 0V2.5H-4Z" fill="#9fb0f5" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><path d="M-4 2.6H4" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g><g data-do="fetch" data-p="2100" data-x="-6" data-y="-28" data-low="1" data-back="1"><path d="M-4-3H0L4 0V2.5H-4Z" fill="#d6006e" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><path d="M-4 2.6H4" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(6 -28)"><path d="M-4-3H0L4 0V2.5H-4Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><path d="M-4 2.6H4" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(18 -28)"><path d="M-4-3H0L4 0V2.5H-4Z" fill="#ff9fc6" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><path d="M-4 2.6H4" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g><g data-do="fetch" data-p="700" data-x="-18" data-y="-17" data-low="1" data-back="1"><path d="M-4-3H0L4 0V2.5H-4Z" fill="#f2c230" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><path d="M-4 2.6H4" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(-6 -17)"><path d="M-4-3H0L4 0V2.5H-4Z" fill="#9fb0f5" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><path d="M-4 2.6H4" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(6 -17)"><path d="M-4-3H0L4 0V2.5H-4Z" fill="#d6006e" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><path d="M-4 2.6H4" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(18 -17)"><path d="M-4-3H0L4 0V2.5H-4Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><path d="M-4 2.6H4" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g><g data-do="fetch" data-p="3500" data-x="-18" data-y="-6" data-low="1"><path d="M-4-3H0L4 0V2.5H-4Z" fill="#20242f" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><path d="M-4 2.6H4" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(-6 -6)"><path d="M-4-3H0L4 0V2.5H-4Z" fill="#f2c230" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><path d="M-4 2.6H4" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(6 -6)"><path d="M-4-3H0L4 0V2.5H-4Z" fill="#9fb0f5" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><path d="M-4 2.6H4" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="translate(18 -6)"><path d="M-4-3H0L4 0V2.5H-4Z" fill="#d6006e" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><path d="M-4 2.6H4" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g>'
  },
  rules:{
    shoes:{shown:'SHOES'}
  }
});
motif("Schulterkreisen",{
  figures:{
    shoulderRoll:{time:1200,poses:[
      "0,-37 0,-29 0,-15 6,-24 7,-17 -6,-24 -7,-17 2,-8 3,0 -2,-8 -3,0",
      "0,-37 0,-31 0,-15 7,-29 6,-22 -7,-29 -6,-22 2,-8 3,0 -2,-8 -3,0",
      "0,-37 0,-30 0,-15 8,-26 10,-19 -8,-26 -10,-19 2,-8 3,0 -2,-8 -3,0",
      "0,-37 0,-28 0,-15 5,-22 6,-15 -5,-22 -6,-15 2,-8 3,0 -2,-8 -3,0"
    ]}
  },
  rules:{
    shoulderRoll:{before:1,ms:2600}
  }
});
motif('Dusche',{
  figures:{
    shower:{time:760,poses:[
      '1,-36 0,-29 0,-15 10,-32 5,-40 -9,-31 -3,-40 -2,-8 -4,0 2,-8 4,0',
      '-1,-35.5 0,-29 0,-15 9,-31 3,-40 -10,-32 -5,-40 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<path data-do="pulse" data-p="0" d="M0-48-2-44M4-48V-43M8-48 10-44" stroke="#3640d6" stroke-width="1.6" stroke-linecap="round"/><path data-do="pulse" data-p=".5" d="M-3-42-5-37M11-42 13-37" stroke="#3640d6" stroke-width="1.6" stroke-linecap="round"/><path class="r" data-do="pulse" data-p=".2" d="M28-40V-49L34-51V-42"/><circle data-do="pulse" data-p=".2" cx="26.5" cy="-40" r="2" fill="#d6006e"/><circle data-do="pulse" data-p=".2" cx="32.5" cy="-42" r="2" fill="#d6006e"/>'}
  },
  things:{
    curtain:'<path d="M-20-56H4V-53" fill="none" stroke="#20242f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-2-53H10L8-50H0Z" fill="#20242f"/><path d="M-20-1V-56M20-1V-56" stroke="#20242f" stroke-width="2.2" stroke-linecap="round"/><path d="M-20-29H20V-3Q15-1 10-3T0-3 -10-3 -20-3Z" fill="#d9e2ff" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M-12-28V-4M-4-28V-4M4-28V-4M12-28V-4" stroke="#aab9f3" stroke-width="1.6"/><path d="M-23 1V-1.5H23V1Z" fill="white" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M-21-29H21" stroke="#20242f" stroke-width="2"/>'
  }
});
// Sunny outdoor garden shower with a wooden solar shower pole, greenery, and sparkling spray.
motif('Gartendusche',{
  figures:{
    showerGarden:{time:760,poses:[
      '1,-36 0,-29 0,-15 11,-33 6,-41 -8,-30 -12,-24 -2,-8 -4,0 2,-8 4,0',
      '-1,-35.5 0,-29 0,-15 8,-30 12,-24 -11,-33 -6,-41 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<path data-do="pulse" data-p="0" d="M-4-47-6-41M1-47V-40M6-47 8-41M-5-31-7-24M5-31 7-24" stroke="#3640d6" stroke-width="1.5" stroke-linecap="round"/><path data-do="pulse" data-p=".5" d="M-2-41-3-34M4-41 5-34M-3-18-4-11M3-18 4-11" stroke="#3640d6" stroke-width="1.5" stroke-linecap="round"/>'}
  },
  things:{
    gardenShower:'<path d="M-28 1Q-24-12-16-10Q-12-18-4-12Q4-16 10-8Q18-12 24 1Z" fill="#a8d5a2" opacity=".75"/><path d="M-16 1V-54H2V-50" fill="none" stroke="#8a5a33" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M-3-50H7L5-47H-1Z" fill="#20242f"/><path d="M-14 1H14" stroke="#8a5a33" stroke-width="3" stroke-linecap="round"/><path d="M-16-30H-12" stroke="#20242f" stroke-width="1.8" stroke-linecap="round"/>'
  }
});
// Open walk-in rain shower without a curtain: the runner happily rinses off in full view.
motif('Offene Dusche',{
  figures:{
    showerOpen:{time:760,poses:[
      '1,-36 0,-29 0,-15 10,-32 5,-40 -9,-31 -3,-40 -2,-8 -4,0 2,-8 4,0',
      '-1,-35.5 0,-29 0,-15 9,-31 3,-40 -10,-32 -5,-40 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<path data-do="pulse" data-p="0" d="M-5-48-7-42M0-48V-41M5-48 7-42M-6-32-7-25M6-32 7-25" stroke="#3640d6" stroke-width="1.5" stroke-linecap="round"/><path data-do="pulse" data-p=".5" d="M-3-42-4-35M3-42 4-35M-4-19-5-12M4-19 5-12" stroke="#3640d6" stroke-width="1.5" stroke-linecap="round"/>'}
  },
  things:{
    showerWalkin:'<path d="M-20-56H3V-52" fill="none" stroke="#20242f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-5-52H11L9-49H-3Z" fill="#20242f"/><path d="M-20 0V-56" stroke="#20242f" stroke-width="2.4" stroke-linecap="round"/><path d="M18 0V-52" stroke="#8abef0" stroke-width="2" opacity=".75" stroke-linecap="round"/><path d="M-23 1V-1.5H23V1Z" fill="white" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/>'
  }
});
motif('Seitlicher Ausfallschritt',{
  figures:{
    sideLunge:{time:2600,poses:[
      '0,-37 0,-29 0,-15 6,-23 3,-16 -6,-23 -3,-16 5,-8 10,0 -5,-8 -10,0',
      '9,-31 8,-23 6,-10 14,-19 20,-21 13,-17 19,-17 13,-8 11,0 -3,-5 -12,0',
      '0,-37 0,-29 0,-15 6,-23 3,-16 -6,-23 -3,-16 5,-8 10,0 -5,-8 -10,0',
      '-9,-31 -8,-23 -6,-10 -13,-17 -19,-17 -14,-19 -20,-21 3,-5 12,0 -13,-8 -11,0'
    ]}
  },
  rules:{
    sideLunge:{before:1,ms:2600}
  }
});
motif("Seitstütz",{
  figures:{
    sidePlank:{time:1600,poses:[
      "16,-23 11,-19 -4,-11 11,-10 11,0 12,-28 13,-37 -12,-6 -21,0 -13,-5 -20,0",
      "16,-25 11,-21 -4,-13 11,-11 11,0 12,-31 13,-40 -12,-7 -21,0 -13,-6 -20,0"
    ]}
  },
  rules:{
    sidePlank:{ms:4200}
  }
});
motif('Wegweiser',{
  things:{
    signpost:'<path class="b" stroke-width="3" d="M0 0V-54"/><path class="w" stroke-width="2.4" d="M-3-51H18L24-45 18-39H-3ZM3-34H-18L-24-28-18-22H3Z"/><path class="x" d="M3-45H14M-14-28H-3"/>'
  },
  rules:{
    SIGNPOST:{place:56}
  }
});
motif("Skater-Sprünge",{
  figures:{
    skaterHops:{time:1100,poses:[
      "8,-31 6,-23 3,-12 12,-21 15,-27 -2,-20 -7,-15 8,-7 9,0 -4,-6 -10,-3",
      "0,-40 0,-32 0,-18 7,-26 11,-24 -7,-26 -11,-24 4,-11 6,-4 -4,-11 -6,-4",
      "-8,-31 -6,-23 -3,-12 2,-20 7,-15 -12,-21 -15,-27 4,-6 10,-3 -8,-7 -9,0",
      "0,-40 0,-32 0,-18 7,-26 11,-24 -7,-26 -11,-24 4,-11 6,-4 -4,-11 -6,-4"
    ]}
  },
  rules:{
    skaterHops:{before:1,ms:2600}
  }
});
motif('Skifahrer',{
  figures:{
    ski:{time:1300,poses:[
      '9,-33 5,-27 -2,-14 11,-23 17,-22 -3,-22 -10,-19 5,-8 5,-1 -8,-8 -13,-2',
      '6,-34.5 3,-28 -2,-14.5 6,-20 9,-16 4,-20 6,-16 2,-7 0,-1 -4,-7 -5,-1',
      '9,-33 5,-27 -2,-14 -3,-22 -10,-19 11,-23 17,-22 -8,-8 -13,-2 5,-8 5,-1',
      '6,-34.5 3,-28 -2,-14.5 4,-20 6,-16 6,-20 9,-16 -4,-7 -5,-1 2,-7 0,-1'
    ],
      air:'<g data-do="follow" data-j="8"><path class="l" stroke-width="2.4" d="M-13 1.5H13q3 0 5-3"/></g><g data-do="follow" data-j="10"><path class="l" stroke-width="2.4" d="M-13 1.5H13q3 0 5-3"/></g><g data-do="follow" data-j="4"><path class="a" d="M2-2-12 18"/></g><g data-do="follow" data-j="6"><path class="a" d="M2-2-12 18"/></g>'}
  },
  rules:{
    SKIER:{weather:['winter']}
  }
});
motif('Hand an die Stirn',{
  figures:{
    slapHead:{time:620,poses:[
      '3,-36 0,-29 0,-15 9,-30 6,-37 -5,-22 -2,-16 -2,-8 -4,0 2,-8 4,0',
      '4.5,-34.5 0.5,-29 0,-15 12,-29 14,-38 -5,-22 -2,-16 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<path class="r" data-do="pulse" data-p="0" d="M14-50v-7M14-46h0M20-49v-7M20-45h0"/>'}
  },
  rules:{
    slapHead:{notice:true}
  }
});
motif('Pizza essen',{
  figures:{
    slice:{time:1500,poses:[
      '0,-34 0,-27 0,-13 6,-20 13,-21 -4,-20 -2,-14 -2,-6 -3,0 2,-6 3,0',
      '1,-33.5 0,-27 0,-13 6,-21 6,-31 -4,-20 -2,-14 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<g data-do="follow" data-j="4"><path d="M-3-4 11-2-1 5Z" fill="#f2c230" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-3-4-1 5" stroke="#c58a4a" stroke-width="3" stroke-linecap="round"/><circle cx="2.5" cy="-.8" r="1.5" fill="#d6006e"/></g>'}
  },
  rules:{
    slice:{beside:{PIZZA:46},halt:true}
  }
});
motif("Power-Nap auf dem Sofa",{
  figures:{
    sofaNap:{"time":1800,"poses":["-12,-14 -6,-13 6,-13 -1,-16 5,-14 -2,-12 4,-12 14,-13 22,-11 13,-11 21,-10","-12,-15 -6,-14 6,-13 -1,-17 5,-15 -2,-13 4,-13 14,-13 22,-11 13,-11 21,-10"],"floor":"<path class=\"x\" d=\"M-22-9H26M-22-9V-20M26-9V-20M-20-9V0M24-9V0\"/>","air":"<path class=\"l\" data-do=\"pulse\" data-p=\"0\" d=\"M-12-24H-8L-12-20H-8M-5-30H0L-5-25H0\"/>"}
  },
  rules:{
    sofaNap:{"ms":5200}
  }
});
motif('Purzelbaum',{
  figures:{
    somersault:{time:900,poses:[
      '5,-17 -1,-17 -6,-6 5,-12 8,-6 4,-11 7,-5 4,-9 1,0 3,-8 -1,0',
      '9.9,-9.9 5.7,-14.1 -5.7,-9.9 6.4,-6.4 4.2,0 4.9,-6.4 2.8,0 3.5,-4.9 -4.9,-0.7 2.1,-4.9 -6.4,-2.1',
      '9,-3.5 9,-9.5 -2,-14.5 4,-3.5 -2,-0.5 3,-4.5 -3,-1.5 1,-4.5 -8,-7.5 0,-5.5 -8,-9.5',
      '2.8,-3.5 7.1,-7.7 2.8,-19.1 -0.7,-7 -7.1,-9.2 -0.7,-8.4 -7.1,-10.6 -2.1,-9.9 -6.4,-18.3 -2.1,-11.3 -4.9,-19.8',
      '-5,-3.5 1,-3.5 6,-14.5 -5,-8.5 -8,-14.5 -4,-9.5 -7,-15.5 -4,-11.5 -1,-20.5 -3,-12.5 1,-20.5',
      '-9.9,-4.2 -5.7,0 5.7,-4.2 -6.4,-7.8 -4.2,-14.1 -4.9,-7.8 -2.8,-14.1 -3.5,-9.2 4.9,-13.4 -2.1,-9.2 6.4,-12',
      '-9,-11 -9,-5 2,0 -4,-11 2,-14 -3,-10 3,-13 -1,-10 8,-7 -0,-9 8,-5',
      '-2.8,-16.3 -7.1,-12 -2.8,-0.7 0.7,-12.7 7.1,-10.6 0.7,-11.3 7.1,-9.2 2.1,-9.9 6.4,-1.4 2.1,-8.5 4.9,0'
    ]}
  },
  rules:{
    somersault:{rush:900,speed:44}
  }
});
motif('Außer Atem',{
  figures:{
    spent:{time:600,poses:[
      '13,-23 7,-26 -7,-18 4,-17 1,-9 5,-17 3,-9 -3,-9 -6,0 1,-9 -1,0',
      '13,-21 7,-24 -7,-18 4,-16 1,-9 5,-16 3,-9 -3,-9 -6,0 1,-9 -1,0'
    ],
      air:'<path class="l" d="M21-29l3-4M23-22h5M20-14l3 4"/>'}
  },
  rules:{
    spent:{halt:true}
  }
});
motif('Spagatsprung',{
  figures:{
    splitLeap:{time:900,once:true,poses:[
      '5,-35 2,-28 0,-14 8,-22 14,-24 -5,-23 -9,-17 7,-9 4,0 -5,-8 -13,-7',
      '6,-45 3,-37 0,-24 8,-41 14,-48 -4,-41 -11,-46 12,-23 19,-17 -9,-20 -17,-16',
      '4,-54 2,-46 0,-32 9,-50 15,-56 -7,-50 -13,-56 12,-33 24,-34 -12,-32 -24,-35',
      '4,-54 2,-46 0,-32 9,-50 16,-55 -7,-50 -14,-55 12,-32 24,-31 -12,-33 -24,-37',
      '5,-45 3,-37 0,-24 11,-39 18,-41 -8,-39 -16,-41 11,-19 17,-9 -10,-24 -20,-25',
      '5,-37 3,-29 0,-15 9,-24 15,-24 -6,-25 -11,-20 7,-9 5,0 -7,-13 -15,-14'
    ]}
  },
  rules:{
    splitLeap:{over:[-38,38],jump:true,vault:true}
  }
});
motif('Sprint',{
  figures:{
    sprint:{time:420,poses:[
      '12,-34 8,-27 0,-15 15,-19 21,-24 -2,-26 -8,-19 12,-15 15,-5 -9,-10 -18,-14',
      '12,-32 8,-25 0,-13 8,-17 14,-17 3,-18 6,-13 5,-7 -1,0 5,-10 -7,-11',
      '12,-34 8,-27 0,-15 -2,-26 -8,-19 15,-19 21,-24 -9,-10 -18,-14 12,-15 15,-5',
      '12,-32 8,-25 0,-13 3,-18 6,-13 8,-17 14,-17 5,-10 -7,-11 5,-7 -1,0'
    ],
      air:'<path class="a" d="M-16-28h-11M-21-21h-12M-24-9h-9"/>'}
  },
  rules:{
    sprint:{foot:true,rush:2600,speed:130}
  }
});
motif('Kniebeuge',{
  figures:{
    squat:{time:1700,poses:[
      '0,-37 0,-29 0,-15 6,-24 12,-22 5,-23 11,-20 2,-8 1,0 -1,-8 -3,0',
      '6,-27 3,-20 -7,-9.5 10,-21 17,-22 9,-20 16,-20 3,-9 1,0 1,-9 -3,0'
    ]}
  },
  rules:{
    squat:{before:1,ms:4200}
  }
});
motif('Start',{
  things:{
    start:'<path class="x" d="M0 1V-26"/><circle cy="-34" r="9" fill="#1d6b4f"/><path d="M-3-38.5 5-34-3-29.5Z" fill="white"/>'
  },
  rules:{
    start:{shown:'RUN'}
  }
});
// On top of the stone, on one leg.
motif('Auf dem Kilometerstein',{
  figures:{
    statue:{time:1500,poses:[
      '0,-54 0,-46 0,-32 8,-49 16,-51 -8,-49 -16,-51 1,-26 0,-19.5 9,-28 3,-23',
      '2,-53 1,-46 0,-32 9,-46 17,-45 -7,-51 -15,-56 1,-26 0,-19.5 9,-28 3,-23',
      '0,-54 0,-46 0,-32 8,-49 16,-51 -8,-49 -16,-51 1,-26 0,-19.5 9,-28 3,-23',
      '-2,-53 -1,-46 0,-32 7,-51 15,-56 -9,-46 -17,-45 1,-26 0,-19.5 9,-28 3,-23'
    ]}
  },
  rules:{
    statue:{vault:true}
  }
});
motif('Seitenstechen',{
  figures:{
    stitch:{time:1000,poses:[
      '5,-35 2,-28 -1,-15 9,-23 3,-19 -6,-23 -1,-17 4,-8 6,0 -4,-8 -8,0',
      '6.5,-32 3,-26.5 -1,-15 10,-22 3,-19 -6,-22 -1,-17 4,-8 6,0 -4,-8 -8,0'
    ],
      air:'<path class="r" data-do="pulse" data-p="0" d="M9-15l4-4 0 4 5-4M9-10l5 1"/>'}
  },
  rules:{
    stitch:{halt:true}
  }
});
motif('Kilometerstein',{
  things:{
    stone:'<path class="w" d="M-7 1V-12a7 7 0 0 1 14 0V1Z"/>'
  },
  rules:{
    stone:{shown:'RUN'}
  }
});
motif('Limonade trinken',{
  figures:{
    straw:{time:1500,poses:[
      '0,-34 0,-27 0,-13 6,-20 13,-21 -4,-20 -2,-14 -2,-6 -3,0 2,-6 3,0',
      '1,-33.5 0,-27 0,-13 6,-21 6,-31 -4,-20 -2,-14 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<g data-do="follow" data-j="4"><path d="M-3-5H5L4 5H-2Z" fill="#fff3cf" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-2.6-1.5H4.6L4 5H-2Z" fill="#f2c230" stroke="#20242f" stroke-width="0.9" stroke-linejoin="round"/><path d="M2 2 4-10" fill="none" stroke="#d6006e" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g>'}
  },
  rules:{
    straw:{beside:{LEMONADE:46},halt:true}
  }
});
motif("Strecken & Gähnen",{
  figures:{
    stretchBed:{"time":1100,"poses":["0,-36 0,-29 0,-15 8,-28 11,-40 -8,-28 -11,-40 4,-8 5,0 -4,-8 -5,0","0,-38 0,-31 0,-17 10,-32 14,-44 -10,-32 -14,-44 4,-8 5,0 -4,-8 -5,0"]}
  },
  rules:{
    stretchBed:{"ms":2400}
  }
});
motif('Plaudern',{
  figures:{
    talk:{time:700,poses:[
      '0,-37 0,-29 0,-15 7,-22 13,-27 -5,-22 -3,-14 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 8,-25 11,-33 -5,-22 -3,-14 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<path class="w" d="M8-52H25a4 4 0 0 1 4 4v3a4 4 0 0 1-4 4H14l-5 4 1-4a4 4 0 0 1-4-4v-3a4 4 0 0 1 2-4Z"/><path class="x" d="M12-46.5h.1M17-46.5h.1M22-46.5h.1"/>'}
  }
});
motif('Teekanne',{
  things:{
    teapot:'<g transform="scale(.78)"><path class="b" stroke-width="3" d="M-17-14H17M-13-13V0M13-13V0"/><ellipse cx="-3" cy="-24" rx="8.5" ry="7" fill="#3a45d6" stroke="#20242f" stroke-width="1.8"/><path d="M-11.5-24Q-16-24-15-20Q-14-17-10-19M5-25 11-28" fill="none" stroke="#20242f" stroke-width="1.8" stroke-linecap="round"/><circle cx="-3" cy="-32" r="2" fill="#f2c230" stroke="#20242f" stroke-width="1.2"/><path data-do="during" data-a="900" data-b="2500" d="M10-27Q12-23 11-18" fill="none" stroke="#c58a4a" stroke-width="1.6"/><g data-do="during" data-a="-1" data-b="2700"><path d="M7-21H14L13-15.5H8Z" fill="white" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g></g>'
  },
  rules:{
    teapot:{shown:'COFFEE'}
  }
});
motif('Oberschenkel dehnen',{
  figures:{
    thigh:{time:1500,poses:[
      '0,-37 0,-29 0,-15 7,-30 13,-32 -6,-22 -8,-10 0,-8 0,0 3,-6 -8,-9',
      '1,-37 0.5,-29 0,-15 7.5,-31 14,-36 -6,-22 -8,-12 0,-8 0,0 3,-7 -8,-11'
    ]}
  },
  rules:{
    thigh:{before:1,ms:2600}
  }
});
motif('Nachdenken',{
  figures:{
    think:{time:2200,poses:[
      '-3,-35 -5,-27 -7,-13 2,-18 0,-29 -1,-18 5,-14 4,-13 4,0 6,-13 8,0',
      '-1.8,-34.2 -5,-27 -7,-13 2,-18 0,-29 -1,-18 5,-14 4,-13 4,0 6,-13 8,0',
      '-3,-35 -5,-27 -7,-13 2,-18 0,-29 -1,-18 5,-14 4,-13 4,0 6,-13 8,0',
      '-4,-35.8 -5,-27 -7,-13 2,-18 0,-29 -1,-18 5,-14 4,-13 4,0 6,-13 8,0'
    ],
      floor:'<path class="x" d="M-17-11H9M-15-11V0M7-11V0M-15-11V-24M-17-24h4"/>',
      air:'<circle class="w" cx="5" cy="-39" r="1.3" stroke-width="1.5"/><circle class="w" cx="9" cy="-42" r="2" stroke-width="1.6"/><rect class="w" x="7" y="-59" width="25" height="15" rx="6.5"/><path class="r" data-do="pulse" data-p="0" d="M12-49q3-6 7-3t7-3"/><circle data-do="pulse" data-p=".15" cx="12" cy="-49" r="1.8" fill="#d6006e"/><circle data-do="pulse" data-p=".3" cx="26.5" cy="-55" r="1.8" fill="#d6006e"/>'}
  },
  rules:{
    think:{ms:4200}
  }
});
motif("Anstoßen im Ziel",{
  figures:{
    toastGlass:{"time":900,"poses":["1,-36 0,-29 0,-15 7,-24 12,-30 -6,-22 -8,-16 4,-8 5,0 -4,-8 -5,0","2,-37 0,-29 0,-15 9,-27 15,-35 -6,-22 -8,-16 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-2-8H3L2 1H-1Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.2\"/><path d=\"M-2-8Q.5-11 3-8Z\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1\"/></g><path class=\"l\" data-do=\"pulse\" data-p=\"0\" d=\"M18-40 21-43M20-36H24\"/>"}
  },
  rules:{
    toastGlass:{"ms":3000}
  }
});
motif('Zehen berühren',{
  figures:{
    toes:{time:1300,poses:[
      '15,-11 11,-18 0,-21 12,-11 9,-2 9,-11 7,-3 -2,-10 -4,0 2,-10 3,0',
      '17,-16 12,-21 0,-21 13,-15 10,-8 10,-15 8,-9 -2,-10 -4,0 2,-10 3,0'
    ]}
  },
  rules:{
    toes:{before:1,ms:2600}
  }
});
motif('Toilettenhäuschen',{
  things:{
    toilet:'<path class="w" stroke-width="3" d="M-16 1V-36H16V1Z"/><path class="b" stroke-width="3" d="M-22-34 0-46 22-34"/><path class="x" d="M-9 0V-29H9V0M5-13v3M-13-30V-4M13-30V-4"/><path fill="#d6006e" d="M0-16.5-4.6-21.5a2.7 2.7 0 0 1 4.6-2.8a2.7 2.7 0 0 1 4.6 2.8Z"/><rect x="-9" y="-58" width="18" height="11" rx="2.5" fill="#3a45d6"/><path d="M-6-55.5 -4.7-50.5-3.5-54-2.3-50.5-1-55.5M6.3-54.3a2.3 2.6 0 1 0 0 2.8" fill="none" stroke="white" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  rules:{
    TOILET:{halt:true}
  }
});
// The last metres lead through a red gate as in Kyoto.
motif('Ziel am Torii von Kyoto',{
  things:{
    torii:'<path d="M-33 1-29-46H-23L-26 1ZM33 1 29-46H23L26 1Z" fill="#d21f2b" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M-35 1V-5H-24.5V1ZM35 1V-5H24.5V1Z" fill="#20242f"/><path d="M-41-37H41V-31.5H-41Z" fill="#d21f2b" stroke="#20242f" stroke-width="1.5"/><path d="M-46-52Q0-44 46-52L43-44.5Q0-39-43-44.5Z" fill="#d21f2b" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M-50-58Q0-48 50-58L47-51Q0-44-47-51Z" fill="#20242f" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><rect x="-13.5" y="-31.5" width="27" height="9" fill="white" stroke="#20242f" stroke-width="1.3"/><path d="M-13.5 -31.5h3v3h-3ZM-7.5 -31.5h3v3h-3ZM-1.5 -31.5h3v3h-3ZM4.5 -31.5h3v3h-3ZM10.5 -31.5h3v3h-3ZM-10.5 -28.5h3v3h-3ZM-4.5 -28.5h3v3h-3ZM1.5 -28.5h3v3h-3ZM7.5 -28.5h3v3h-3ZM-13.5 -25.5h3v3h-3ZM-7.5 -25.5h3v3h-3ZM-1.5 -25.5h3v3h-3ZM4.5 -25.5h3v3h-3ZM10.5 -25.5h3v3h-3Z" fill="#20242f"/>'
  }
});
motif('Werfen',{
  figures:{
    toss:{time:650,poses:[
      '1,-36 0,-28 -2,-14 -5,-20 -7,-13 -3,-20 -4,-13 3,-8 4,0 -5,-7 -6,0',
      '4,-36 2,-28 -1,-14 9,-27 15,-23 8,-25 14,-20 4,-8 4,0 -4,-7 -6,0'
    ]}
  },
  rules:{
    toss:{shown:'RECYCLING'}
  }
});
motif('Zug',{
  things:{
    train:'<path class="w" stroke-width="2.6" d="M-15-3V-40Q-15-50 0-50T15-40V-3Z"/><path d="M-10-38Q-10-44 0-44T10-38V-29H-10Z" fill="#3a45d6"/><path class="r" stroke-width="2.6" d="M-14-22H14"/><circle cx="-8.5" cy="-14" r="2.8" fill="#f2c230"/><circle cx="8.5" cy="-14" r="2.8" fill="#f2c230"/><path class="x" d="M-12-1H12M-9-7H9"/>'
  },
  rules:{
    train:{shown:'CROSSING'}
  }
});
motif('Stolpern',{
  figures:{
    trip:{time:420,poses:[
      '15,-25 9,-21 -4,-14 17,-15 23,-18 14,-12 19,-7 2,-7 -3,0 -13,-16 -20,-11',
      '16,-24 9,-20 -4,-14 17,-20 21,-28 15,-9 21,-2 2,-7 -3,0 -13,-17 -18,-16'
    ],
      floor:'<path class="f" d="M2 0q1-6 6-5t5 5Z"/>',
      air:'<path class="a" d="M-12-26q5-7 13-7M-18-21l-4-3"/>'}
  },
  rules:{
    trip:{over:[-6,26]}
  }
});
// Triple jump: hop, step, and soaring jump into the sandpit.
motif('Dreisprung',{
  figures:{
    tripleJump:{time:920,once:true,poses:[
      '5,-36 3,-28 0,-15 9,-20 14,-25 -4,-25 -9,-19 8,-10 6,0 -4,-9 -13,-7',
      '6,-44 4,-36 0,-22 10,-34 15,-39 -4,-29 -10,-25 10,-16 8,-7 -5,-14 -11,-8',
      '5,-34 3,-27 0,-14 8,-22 13,-27 -5,-22 -10,-17 6,-9 4,0 -4,-8 -10,-5',
      '6,-46 4,-38 0,-24 11,-38 17,-44 -5,-32 -11,-28 11,-18 14,-9 -6,-16 -12,-9',
      '5,-34 3,-27 0,-14 9,-21 14,-26 -4,-23 -9,-18 -4,-9 -6,0 7,-9 11,-4',
      '4,-52 3,-44 0,-30 10,-49 17,-52 -5,-45 -10,-50 9,-22 14,-14 -5,-22 -11,-16',
      '5,-39 4,-31 -2,-19 13,-29 20,-24 11,-26 18,-21 10,-21 20,-14 8,-18 18,-11',
      '6,-29 3,-22 -5,-10 11,-19 18,-18 9,-17 15,-14 6,-11 12,0 3,-9 8,0',
      '5,-36 3,-28 0,-15 7,-21 12,-24 -4,-23 -7,-17 7,-9 5,0 -5,-9 -9,-3'
    ]}
  },
  rules:{
    TRIPLEJUMP:{ten:true},
    tripleJump:{over:[-32,36]}
  }
});
// The last metres go up the avenue to the great arch of Paris.
motif('Ziel am Triumphbogen in Paris',{
  things:{
    triumphbogen:'<path d="M-42 1V-49H42V1H13V-22Q13-35 0-35-13-35-13-22V1Z" fill="#e6dcc6" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M-45-49V-52.5H45V-49Z" fill="#cbbd9d" stroke="#20242f" stroke-width="1.2"/><path d="M-41-52.5V-59H41V-52.5Z" fill="#e6dcc6" stroke="#20242f" stroke-width="1.3"/><path d="M-34-56H-30M-24-56H-20M-14-56H-10M-4-56H0M6-56H10M16-56H20M26-56H30" stroke="#cbbd9d" stroke-width="2.6"/><path d="M-42-39H-14M14-39H42" stroke="#cbbd9d" stroke-width="1.8"/><path d="M-35-8V-28H-20V-8ZM20-8V-28H35V-8Z" fill="#cbbd9d"/><path d="M-30-9V-18L-27.5-24-25-18V-9M25-9V-18L27.5-24 30-18V-9" fill="#e6dcc6"/><path d="M-43 1V-3H-13V1ZM13 1V-3H43V1Z" fill="#cbbd9d" stroke="#20242f" stroke-width="1"/><rect x="-16.55" y="-47" width="33.1" height="12.1" rx="1" fill="white" stroke="#20242f" stroke-width="1.4"/><path d="M-15.75 -46.2h3.5v3.5h-3.5ZM-8.75 -46.2h3.5v3.5h-3.5ZM-1.75 -46.2h3.5v3.5h-3.5ZM5.25 -46.2h3.5v3.5h-3.5ZM12.25 -46.2h3.5v3.5h-3.5ZM-12.25 -42.7h3.5v3.5h-3.5ZM-5.25 -42.7h3.5v3.5h-3.5ZM1.75 -42.7h3.5v3.5h-3.5ZM8.75 -42.7h3.5v3.5h-3.5ZM-15.75 -39.2h3.5v3.5h-3.5ZM-8.75 -39.2h3.5v3.5h-3.5ZM-1.75 -39.2h3.5v3.5h-3.5ZM5.25 -39.2h3.5v3.5h-3.5ZM12.25 -39.2h3.5v3.5h-3.5Z" fill="#20242f"/>'
  }
});
motif("Strecksprung",{
  figures:{
    tuckJump:{time:1100,poses:[
      "2,-30 1,-22 -2,-10 5,-16 9,-12 -5,-16 -8,-11 4,-7 3,0 1,-7 -2,0",
      "0,-45 0,-37 0,-23 6,-39 10,-46 -6,-39 -10,-46 6,-18 2,-11 4,-18 0,-11",
      "0,-46 0,-38 0,-24 6,-32 10,-26 -6,-32 -10,-26 8,-20 2,-13 6,-20 0,-13",
      "1,-36 0,-28 0,-15 5,-22 7,-16 -5,-22 -7,-16 2,-8 2,0 -1,-8 -2,0"
    ]}
  },
  rules:{
    tuckJump:{before:1,ms:4200}
  }
});
motif('Tunnel',{
  things:{
    mouth:'<path d="M-96 2V-24a22 22 0 0 1 44 0V2ZM52 2V-24a22 22 0 0 1 44 0V2Z" fill="#3b4154"/><path d="M-98 2V-24a24 24 0 0 1 24-24M98 2V-24a24 24 0 0 0-24-24" fill="none" stroke="#20242f" stroke-width="3.4" stroke-linecap="round"/>',
    hill:'<path d="M-74 .6V-47Q-46-59 0-59T74-47V.6Z" fill="#dfe2ea"/><path d="M-74-47Q-46-59 0-59T74-47" fill="none" stroke="#8b90a0" stroke-width="2.6" stroke-linecap="round"/><path d="M-52-34l3-5 3 5M-20-20l3-5 3 5M12-38l3-5 3 5M44-22l3-5 3 5M-40-10l3-5 3 5M26-8l3-5 3 5" fill="none" stroke="white" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  rules:{
    mouth:{shown:'TUNNEL'}
  }
});
// A jump with two and a half turns, as on the ice.
motif('Schraube',{
  figures:{
    twirl:{time:1250,once:true,poses:[
      '0,-39 0,-31 0,-16 15,-30 18,-36 -15,-30 -18,-36 4.8,-8 6.2,0 -3.8,-8 -6,-1.5',
      '0,-40.9 0,-32.9 0,-17.9 8.1,-30.5 10.2,-35.5 -8.1,-30.5 -7.4,-34.8 3.2,-11.2 4.2,-3.9 -2.6,-11.2 -4,-5.4',
      '0,-42.8 0,-34.8 0,-19.8 0,-31 2,-34.9 -0,-31 2,-33.5 0.9,-14.3 1.2,-7.7 -0.6,-14.3 -1.2,-9.2',
      '0,-44.7 0,-36.7 0,-21.7 -3.5,-31.7 0,-34.7 3.5,-31.7 2.8,-32.7 -1.3,-17.2 -1.6,-11.2 1.3,-17.2 1.4,-12.7',
      '0,-47.1 0,-39.1 0,-24.1 -5,-34.1 -2,-37.1 5,-34.1 2,-35.1 -1.8,-19.6 -2.2,-13.6 1.8,-19.6 2,-15.1',
      '0,-49.2 0,-41.2 0,-26.2 -3.5,-36.2 -2.8,-39.2 3.5,-36.2 0,-37.2 -1.3,-21.7 -1.6,-15.7 1.3,-21.7 1.4,-17.2',
      '0,-51.1 0,-43.1 0,-28.1 -0,-38.1 -2,-41.1 0,-38.1 -2,-39.1 -0,-23.6 -0,-17.6 0,-23.6 0,-19.1',
      '0,-52.5 0,-44.5 0,-29.5 3.5,-39.5 -0,-42.5 -3.5,-39.5 -2.8,-40.5 1.3,-25 1.6,-19 -1.3,-25 -1.4,-20.5',
      '0,-53.6 0,-45.6 0,-30.6 5,-40.6 2,-43.6 -5,-40.6 -2,-41.6 1.8,-26.1 2.2,-20.1 -1.8,-26.1 -2,-21.6',
      '0,-54.3 0,-46.3 0,-31.3 3.5,-41.3 2.8,-44.3 -3.5,-41.3 -0,-42.3 1.3,-26.8 1.6,-20.8 -1.3,-26.8 -1.4,-22.3',
      '0,-54.5 0,-46.5 0,-31.5 0,-41.5 2,-44.5 -0,-41.5 2,-42.5 0,-27 0,-21 -0,-27 -0,-22.5',
      '0,-54.3 0,-46.3 0,-31.3 -3.5,-41.3 -0,-44.3 3.5,-41.3 2.8,-42.3 -1.3,-26.8 -1.6,-20.8 1.3,-26.8 1.4,-22.3',
      '0,-53.6 0,-45.6 0,-30.6 -5,-40.6 -2,-43.6 5,-40.6 2,-41.6 -1.8,-26.1 -2.2,-20.1 1.8,-26.1 2,-21.6',
      '0,-52.5 0,-44.5 0,-29.5 -3.5,-39.5 -2.8,-42.5 3.5,-39.5 -0,-40.5 -1.3,-25 -1.6,-19 1.3,-25 1.4,-20.5',
      '0,-51.1 0,-43.1 0,-28.1 -0,-38.1 -2,-41.1 0,-38.1 -2,-39.1 -0,-23.6 -0,-17.6 0,-23.6 0,-19.1',
      '0,-49.2 0,-41.2 0,-26.2 3.5,-36.2 -0,-39.2 -3.5,-36.2 -2.8,-37.2 1.3,-21.7 1.6,-15.7 -1.3,-21.7 -1.4,-17.2',
      '0,-47.1 0,-39.1 0,-24.1 5,-34.1 2,-37.1 -5,-34.1 -2,-35.1 1.8,-19.6 2.2,-13.6 -1.8,-19.6 -2,-15.1',
      '0,-44.7 0,-36.7 0,-21.7 3.5,-31.7 2.8,-34.7 -3.5,-31.7 -0,-32.7 1.3,-17.2 1.6,-11.2 -1.3,-17.2 -1.4,-12.7',
      '0,-42.8 0,-34.8 0,-19.8 0,-31 2,-34.9 -0,-31 2,-33.5 0.9,-14.3 1.2,-7.7 -0.6,-14.3 -1.2,-9.2',
      '0,-40.9 0,-32.9 0,-17.9 -8.1,-30.5 -7.4,-35.5 8.1,-30.5 10.2,-34.8 0.7,-11.2 1,-3.9 -0,-11.2 -1.2,-5.4',
      '0,-39 0,-31 0,-16 -15,-30 -18,-36 15,-30 18,-36 1.2,-8 1.8,-0 -0.2,-8 -2,-1.5'
    ],
      air:'<path class="a" data-do="pulse" data-p="0" d="M-15-22q15 7 30 0"/><path class="a" data-do="pulse" data-p="0.5" d="M-13-10q13 6 26 0"/>'}
  },
  rules:{
    twirl:{rush:1250,over:[-38,38],speed:66,vault:true}
  }
});
// An old bridge with a road on top. The way goes through below.
motif('Alte Brücke',{
  things:{
    underpass:'<path d="M-74 2V-50H74V2H46V-18Q46-45 0-45T-46-18V2Z" fill="#d5d9e4" stroke="#20242f" stroke-width="2.2" stroke-linejoin="round"/><path d="M-46-18Q-46-45 0-45T46-18" fill="none" stroke="#8b90a0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-70-38H-58M-64-28H-52M-70-18H-56M-64-8H-52M58-38H70M52-28H64M56-18H70M52-8H64" fill="none" stroke="#aeb3c1" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><g data-do="cross" data-w="62"><path d="M-9-51V-54.5L-5-55-3-58.5H4L6-55 9-54V-51Z" fill="#d6006e" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><circle cx="-5" cy="-51" r="1.8" fill="#20242f"/><circle cx="5" cy="-51" r="1.8" fill="#20242f"/></g><path d="M-74-50H74" fill="none" stroke="#20242f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  rules:{
    underpass:{shown:'UNDERPASS'}
  }
});
motif('Bergauf',{
  figures:{
    uphill:{time:1300,poses:[
      '9,-45 5,-38 -1,-25 11,-34 15,-40 -4,-33 -3,-26 8,-25 9,-13 -4,-16 -12,-6',
      '9,-43 5,-36 0,-23 9,-30 13,-34 0,-31 4,-26 3,-16 0,-10 7,-20 -2,-16',
      '9,-45 5,-38 -1,-25 -4,-33 -3,-26 11,-34 15,-40 -4,-16 -12,-6 8,-25 9,-13',
      '9,-43 5,-36 0,-23 0,-31 4,-26 9,-30 13,-34 7,-20 -2,-16 3,-16 0,-10'
    ],
      air:'<path d="M-30 2 30-19V2Z" fill="#dfe2ea"/><path class="x" d="M-30 2 30-19" stroke-width="3"/><path class="l" d="M17-50l3-3M19-44h5M3-52l-1-4"/>'}
  },
  rules:{
    uphill:{shown:'HILL'}
  }
});
motif('Es drückt',{
  figures:{
    urgent:{time:360,poses:[
      '1,-36 0,-28 0,-15 7,-21 1,-12 -7,-21 -1,-12 4,-9 -4,0 -4,-9 4,0',
      '2,-38 0.5,-30 0,-16.5 8,-22.5 1,-13 -8,-22.5 -1,-13 5,-10 -4,-3 -4,-9 4,0',
      '1,-36 0,-28 0,-15 7,-21 1,-12 -7,-21 -1,-12 4,-9 -4,0 -4,-9 4,0',
      '-1,-38 -0.5,-30 0,-16.5 8,-22.5 1,-13 -8,-22.5 -1,-13 4,-9 -4,0 -5,-10 4,-3'
    ],
      air:'<path class="l" d="M9-44l3-3M11-38h5M-7-44l-3-3M-9-38h-5"/>'}
  }
});
motif("Schallplatte hören",{
  figures:{
    vinylMusic:{"time":900,"poses":["-3,-30 -6,-22 -7,-10 2,-16 7,-18 -2,-16 3,-18 3,-10 9,0 1,-9 7,0","-2,-31 -6,-22 -7,-10 3,-18 9,-22 -2,-18 4,-22 3,-10 9,0 1,-9 7,0"],"floor":"<path class=\"x\" d=\"M-15-8H4M-15-8V-24M-13-8V0M2-8V0M14-14H28V0\"/><ellipse cx=\"21\" cy=\"-16\" rx=\"6\" ry=\"2\" fill=\"#20242f\"/>","air":"<path class=\"l\" data-do=\"pulse\" data-p=\"0\" d=\"M22-24V-32L27-30\"/>"}
  },
  rules:{
    vinylMusic:{"ms":5000}
  }
});
motif('Gehen',{
  figures:{
    walk:{time:1100,poses:[
      '1,-37 0,-29 0,-15 4,-23 8,-18 -4,-23 -6,-17 4,-8 7,0 -2,-7 -7,0',
      '1,-36 0,-28 0,-14 0,-21 3,-16 0,-21 2,-16 1,-7 0,0 1,-8 -3,-3',
      '1,-37 0,-29 0,-15 -4,-23 -6,-17 4,-23 8,-18 -2,-7 -7,0 4,-8 7,0',
      '1,-36 0,-28 0,-14 0,-21 2,-16 0,-21 3,-16 1,-8 -3,-3 1,-7 0,0'
    ]}
  },
  rules:{
    walk:{shown:'RUN'}
  }
});
motif('Kleiderschrank',{
  things:{
    wardrobe:'<path d="M-19-2V2M19-2V2" stroke="#20242f" stroke-width="4" stroke-linecap="round"/><path d="M-22-46H22V-1H-22Z" fill="#c58a4a" stroke="#20242f" stroke-width="2.2" stroke-linejoin="round"/><path d="M-24-49H24V-45H-24Z" fill="#c58a4a" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M0-45V-1M-17-40H-5V-7H-17ZM5-40H17V-7H5Z" fill="none" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><circle cx="-2.8" cy="-23" r="1.5" fill="#20242f"/><circle cx="2.8" cy="-23" r="1.5" fill="#20242f"/><g data-do="fling" data-x="-42" data-p="900"><path d="M-3-5-8-2-6 2-4 1V7H4V1L6 2 8-2 3-5Q0-2-3-5Z" fill="#d6006e" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g><g data-do="fling" data-x="36" data-p="1500"><path d="M-3-5H2V0L6 3Q7 6 3 6L-3 3Z" fill="#f2c230" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/><path d="M-3-3H2" stroke="white" stroke-width="1.3"/></g><g data-do="fling" data-x="48" data-p="2100"><path d="M-5-5H5L6 6H1L0-1-1 6H-6Z" fill="#3640d6" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g><g data-do="fling" data-x="-32" data-p="2700"><path d="M-3-5H2V0L6 3Q7 6 3 6L-3 3Z" fill="#f2c230" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/><path d="M-3-3H2" stroke="white" stroke-width="1.3"/></g>'
  },
  rules:{
    WARDROBE:{wear:true}
  }
});
motif('Warnschild',{
  things:{
    warning:'<path class="b" stroke-width="3" d="M0 0V-28"/><path class="w" stroke-width="3" stroke-linejoin="round" d="M0-56 17-28H-17Z"/><path class="r" stroke-width="3" d="M0-46v8M0-33h0"/>'
  },
  rules:{
    WARNING:{place:40}
  }
});
motif('Auf die Uhr schauen',{
  figures:{
    watch:{time:620,poses:[
      '2,-36 0,-29 0,-15 7,-22 5,-29 -5,-22 -2,-16 -2,-8 -4,0 2,-8 4,0',
      '3,-34.8 0,-29 0,-15 7,-22 5,-30 -5,-22 -2,-16 -2,-8 -4,0 2.5,-9 5,-2.5'
    ],
      air:'<g data-do="follow" data-j="4" data-from="5,-29"><circle class="w" cx="6" cy="-28" r="3.2"/></g>'}
  },
  rules:{
    watch:{beside:{CHURCH:0},halt:true}
  }
});
motif("Uhr vom Ladegerät",{
  figures:{
    watchCharge:{"time":950,"poses":["2,-36 0,-29 0,-15 7,-21 13,-17 -5,-22 -2,-17 4,-8 5,0 -4,-8 -5,0","1,-36 0,-29 0,-15 6,-24 4,-29 -4,-24 2,-28 4,-8 5,0 -4,-8 -5,0"],"floor":"<path class=\"x\" d=\"M10-15H24V0\"/><path d=\"M14-15Q18-12 20-15\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/>","air":"<g data-do=\"follow\" data-j=\"4\"><rect x=\"-2\" y=\"-3\" width=\"4\" height=\"4\" rx=\"1\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1\"/></g>"}
  },
  rules:{
    watchCharge:{"ms":2400}
  }
});
motif("Fernsehen auf dem Sofa",{
  figures:{
    watchTV:{"time":1400,"poses":["-5,-29 -8,-21 -9,-9 -1,-16 7,-17 -3,-15 2,-13 2,-10 10,-2 0,-8 8,0","-5,-29 -8,-21 -9,-9 0,-17 9,-19 -3,-15 2,-13 2,-10 10,-2 0,-8 8,0"],"floor":"<path class=\"x\" d=\"M-16-8H2M-16-8V-22M-14-8V0M0-8V0M18-10H32V0\"/><rect x=\"20\" y=\"-26\" width=\"14\" height=\"14\" rx=\"1.5\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.8\"/><path d=\"M27-12V-10\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\"/>","air":"<g data-do=\"follow\" data-j=\"4\"><rect x=\"0\" y=\"-2\" width=\"5\" height=\"2\" rx=\".8\" fill=\"#20242f\"/></g><path class=\"l\" data-do=\"pulse\" data-p=\"0\" d=\"M16-20 19-20M17-17 19-18\"/>"}
  },
  rules:{
    watchTV:{"ms":5500}
  }
});
motif('Wasserstelle',{
  things:{
    water:'<path class="b" stroke-width="3" d="M-24-18H24M-19-18V0M19-18V0"/><path class="w" d="M-17-28h8l-1.5 10h-5ZM-4-28h8l-1.5 10h-5ZM9-28h8l-1.5 10h-5Z"/><path d="M-16.3-24h6.6l-1 6h-4.6ZM-3.3-24h6.6l-1 6h-4.6ZM9.7-24h6.6l-1 6h-4.6Z" fill="#3a45d6"/>'
  },
  rules:{
    water:{litter:true},
    WATER:{place:70}
  }
});
motif("Blumen gießen daheim",{
  figures:{
    waterPlants:{"time":950,"poses":["2,-36 0,-29 0,-15 8,-23 14,-21 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0","3,-35 0,-29 0,-15 8,-22 15,-19 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"],"floor":"<path class=\"x\" d=\"M18-14H30V0\"/><path d=\"M21-14H27L26-20H22Z\" fill=\"#e8602c\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle cx=\"24\" cy=\"-24\" r=\"3\" fill=\"#2d9a59\"/>","air":"<g data-do=\"follow\" data-j=\"4\"><rect x=\"-3\" y=\"-3\" width=\"6\" height=\"5\" rx=\"1\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.1\"/></g>"}
  },
  rules:{
    waterPlants:{"ms":4200}
  }
});
motif('Winken',{
  figures:{
    wave:{time:500,poses:[
      '0,-37 0,-29 0,-15 7,-33 11,-42 -5,-22 -5,-14 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 7,-33 3,-43 -5,-22 -5,-14 -2,-8 -4,0 2,-8 4,0'
    ]}
  },
  rules:{
    wave:{people:1,before:1,after:1,faces:true,halt:true}
  }
});
// Hero waves cheerfully while jogging past friendly roadside sights and characters.
motif('Winken im Lauf',{
  figures:{
    waveRun:{time:540,poses:[
      '2,-37 0,-29 -1,-15 8,-34 12,-43 -6,-23 -10,-17 6,-8 10,0 -6,-8 -11,-2',
      '2,-36 1,-28 -1,-14 7,-34 5,-43 -4,-22 -7,-16 0,-7 -1,0 1,-8 -4,-3',
      '2,-37 0,-29 -1,-15 8,-34 12,-43 -6,-23 -10,-17 -6,-8 -11,-2 6,-8 10,0',
      '2,-36 1,-28 -1,-14 7,-34 5,-43 -4,-22 -7,-16 1,-8 -4,-3 0,-7 -1,0'
    ]}
  },
  rules:{
    waveRun:{shown:'roboter'}
  }
});
motif("Windmühle (Dehnen)",{
  figures:{
    windmillStretch:{time:1800,poses:[
      "0,-36 0,-28 0,-15 8,-28 16,-28 -8,-28 -16,-28 6,-8 11,0 -6,-8 -11,0",
      "-7,-24 -4,-18 0,-15 -6,-9 -10,-1 -2,-27 2,-36 6,-8 11,0 -6,-8 -11,0",
      "0,-36 0,-28 0,-15 8,-28 16,-28 -8,-28 -16,-28 6,-8 11,0 -6,-8 -11,0",
      "7,-24 4,-18 0,-15 2,-27 -2,-36 6,-9 10,-1 6,-8 11,0 -6,-8 -11,0"
    ]}
  },
  rules:{
    windmillStretch:{before:1,ms:2600}
  }
});
motif("Wetter checken",{
  figures:{
    windowCheck:{"time":1200,"poses":["2,-36 0,-29 0,-15 7,-25 13,-28 -5,-22 -4,-15 4,-8 5,0 -4,-8 -5,0","3,-37 1,-29 0,-15 8,-26 14,-31 -5,-22 -4,-15 4,-8 5,0 -4,-8 -5,0"],"floor":"<rect x=\"14\" y=\"-42\" width=\"16\" height=\"20\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.8\"/><path d=\"M22-42V-22M14-32H30\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.3\"/><circle cx=\"26\" cy=\"-37\" r=\"2.5\" fill=\"#f2c230\"/>"}
  },
  rules:{
    windowCheck:{"ms":2400}
  }
});
motif('Hund läuft mit',{
  figures:{
    withDog:{time:800,poses:[
      '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="bob"><path class="b" stroke-width="3" d="M17-10H29M17-10 13-2M18-10 21-1M28-10 25-1M29-10 34-3M17-10 13-16M29-10 33-15"/><circle class="f" cx="34" cy="-16" r="3.2"/><path class="r" d="M37-15l2 2"/></g>'}
  },
  rules:{
    withDog:{rush:6500,speed:78}
  }
});
motif('Gewonnen',{
  figures:{
    won:{time:700,poses:[
      '0,-37 0,-29 0,-15 6,-34 7,-44 -6,-23 -2,-16 -2,-8 -4,0 2,-8 4,0',
      '0,-36.2 0,-29 0,-15 7,-30 7,-37 -6,-23 -2,-16 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<path class="r" d="M-3-29 0-21 3-29"/><circle cx="0" cy="-19" r="3.2" fill="#d6006e"/><g data-do="follow" data-j="4" data-from="7,-44"><path class="f" d="M2-55H13Q13-47 9-46V-44H6V-46Q2-47 2-55Z"/></g>'}
  }
});
motif('Yoga',{
  figures:{
    yoga:{time:2600,poses:[
      '0,-34 0,-27 0,-14 -7,-34 0,-44 7,-34 0,-44 0,-7 0,0 9,-11 1,-7',
      '1.5,-34 1,-27 0,-14 -5.5,-34 2.5,-43.5 8.5,-34 2.5,-43.5 0,-7 0,0 9,-11 1,-7',
      '0,-34 0,-27 0,-14 -7,-34 0,-44 7,-34 0,-44 0,-7 0,0 9,-11 1,-7',
      '-1.5,-34 -1,-27 0,-14 -8.5,-34 -2.5,-43.5 5.5,-34 -2.5,-43.5 0,-7 0,0 9,-11 1,-7'
    ]}
  },
  rules:{
    yoga:{before:1,ms:2600}
  }
});
// The southern gate of old Peking: a wall of grey bricks, on it a red hall with two roofs. The run goes on through the city.
motif('Start am Yongdingmen in Peking',{
  things:{
    yongdingmen:'<path d="M-50 1-47-23H47L50 1Z" fill="#b9bdc7" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M-49-23V-27H-44V-25H-39V-27H-34V-25H-29V-27H-24V-25H-19V-27H-14V-25H-9V-27H-4V-25H4V-27H9V-25H14V-27H19V-25H24V-27H29V-25H34V-27H39V-25H44V-27H49V-23Z" fill="#b9bdc7" stroke="#20242f" stroke-width="1"/><path d="M-12 1V-10Q-12-20 0-20 12-20 12-10V1Z" fill="white" stroke="#20242f" stroke-width="1.4"/><path d="M-32-27V-36H32V-27Z" fill="#d21f2b" stroke="#20242f" stroke-width="1.2"/><path d="M-22-27V-36M-12-27V-36M-4-27V-36M4-27V-36M12-27V-36M22-27V-36" stroke="#f2c230" stroke-width="1.3"/><path d="M-45-37Q-36-38-32-43H32Q36-38 45-37L43-34.5H-43Z" fill="#5d6675" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-25-43V-48H25V-43Z" fill="#d21f2b" stroke="#20242f" stroke-width="1.1"/><path d="M-38-49Q-28-50-23-58H23Q28-50 38-49L36-46.5H-36Z" fill="#5d6675" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-24-58V-60M24-58V-60" stroke="#20242f" stroke-width="1.6" stroke-linecap="round"/><rect x="-20" y="-33" width="40" height="11" rx="1" fill="#3a45d6" stroke="#20242f" stroke-width="1.4"/><text x="0" y="-24.4" text-anchor="middle" font-size="8.4" font-weight="800" letter-spacing="1.4" fill="white">START</text>'
  }
});
motif('Zebrastreifen',{
  things:{
    zebra:'<path d="M-34 1-26-9H26L34 1Z" fill="#dfe2ea"/><path class="f" d="M-29 0-23-8H-16L-20 0ZM-13 0-10-8H-3L-5 0ZM3 0 2-8H9L11 0ZM19 0 15-8H22L28 0Z"/>'
  },
  rules:{
    zebra:{shown:'LIGHT'}
  }
});
// A glider that flies level and turns occasional wide-spaced loops.
motif('Kunstflug',{
  things:{
    aerobat:'<g data-do="along" data-t="11500" data-path="0 -26 -32 0|2800 0 -32 0|3150 5.5 -33.5 -30|3500 9.5 -37.5 -60|3850 11 -43 -90|4200 9.5 -48.5 -120|4550 5.5 -52.5 -150|4900 0 -54 -180|5250 -5.5 -52.5 -210|5600 -9.5 -48.5 -240|5950 -11 -43 -270|6300 -9.5 -37.5 -300|6650 -5.5 -33.5 -330|7000 0 -32 -360|9800 22 -32 -360|11500 -26 -32 -360"><path d="M-15 1Q-4-2 8-1.5 12-1 12 0 8 1.5-2 1.5L-15 1Z" fill="#8b90a0"/><path d="M2-.5-9 6H-5L6 0Z" fill="#c3c7d0"/><path d="M2-1-7-6H-4L6-1Z" fill="#c3c7d0"/><path d="M-15 1-17-4H-14L-11 .5Z" fill="#8b90a0"/></g>'
  },
  rules:{
    aerobat:{sky:30}
  }
});
// An aerobatic plane flying level with wide-spaced barrel rolls.
motif('Kunstflug mit Schrauben',{
  things:{
    aerobatRoll:'<g data-do="roll" data-t="9000"><path d="M-14 0Q-4-2 8-1.5 12-1 12 0 8 1.5-2 1.5L-14 0Z" fill="#8b90a0"/><path d="M2-.5-8 8H-4L6 0Z" fill="#c3c7d0"/><path d="M2-.5-7-8H-3L6-.5Z" fill="#c3c7d0"/><path d="M-14 0-16-5H-13L-10 0Z" fill="#8b90a0"/></g>'
  },
  rules:{
    aerobatRoll:{sky:38}
  }
});
// An aerobatic show plane: straight flight, loop, straight flight, barrel roll, straight flight.
motif('Kunstflug-Show (Looping & Schraube)',{
  things:{
    aerobatShow:'<g data-do="acroShow" data-t="15000"><path d="M-15 1Q-4-2 8-1.5 12-1 12 0 8 1.5-2 1.5L-15 1Z" fill="#d6006e"/><path d="M2-.5-9 6H-5L6 0Z" fill="#f2c230"/><path d="M2-1-7-6H-4L6-1Z" fill="#f2c230"/><path d="M-15 1-17-4H-14L-11 .5Z" fill="#d6006e"/></g>'
  },
  rules:{
    aerobatShow:{sky:32}
  }
});
// European Ariane 6 heavy-lift rocket with two solid side boosters that jettison mid-ascent while the core climbs completely out of the sky.
motif('Ariane 6',{
  things:{
    ariane6:'<path d="M12 1V-36H17V1M12-28 17-22M17-28 12-22M12-14 17-8M17-14 12-8M12-30H5" fill="none" stroke="#c3c7d0" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-12 1H20" stroke="#c3c7d0" stroke-width="3" stroke-linecap="round"/><g data-do="smoke" fill="#dfe2ea"><circle cx="-15" cy="-4" r="7"/><circle cx="-4" cy="-6" r="8.5"/><circle cx="8" cy="-5" r="8"/><circle cx="19" cy="-3" r="6"/></g><g data-do="along" data-t="10000000" data-path="0 0 0 0|1200 0 0 0|1800 0 -2 0|2600 0 -8 0|3500 0 -19 2|4500 4 -34 6|5600 14 -56 14|6800 32 -88 24|8200 62 -140 34|9600 105 -208 40|10600 145 -268 44"><path d="M-2.2-1V-24L0-31 2.2-24V-1Z" fill="#f2f4f8" stroke="#8b90a0" stroke-width="1" stroke-linejoin="round"/><path d="M-2.2-20H2.2V-17H-2.2Z" fill="#3a45d6"/><path d="M-2.2-10H2.2V-8.5H-2.2Z" fill="#f2c230"/><g data-do="phase" data-t="10000000" data-a="950" data-b="10600"><path d="M-2.2 0H2.2L0 14Z" fill="#f7c948"/></g></g><g data-do="along" data-t="10000000" data-path="0 0 0 0|1200 0 0 0|1800 0 -2 0|2600 0 -8 0|3500 0 -19 2|4200 2.5 -29 5|5000 -6 -30 -28|5900 -16 -19 -72|6900 -24 -2 -125"><path d="M-5.2-1V-14L-3.8-17 -2.4-14V-1Z" fill="#dfe2ea" stroke="#8b90a0" stroke-width=".9" stroke-linejoin="round"/><g data-do="phase" data-t="10000000" data-a="950" data-b="4200"><path d="M-5.2 0H-2.4L-3.8 11Z" fill="#f2a03d"/></g></g><g data-do="along" data-t="10000000" data-path="0 0 0 0|1200 0 0 0|1800 0 -2 0|2600 0 -8 0|3500 0 -19 2|4200 2.5 -29 5|5000 12 -30 34|5900 22 -18 82|6900 30 -1 135"><path d="M2.4-1V-14L3.8-17 5.2-14V-1Z" fill="#dfe2ea" stroke="#8b90a0" stroke-width=".9" stroke-linejoin="round"/><g data-do="phase" data-t="10000000" data-a="950" data-b="4200"><path d="M2.4 0H5.2L3.8 11Z" fill="#f2a03d"/></g></g>'
  }
});
motif('Landung der Raumkapsel',{
  things:{
    capsule:'<g data-do="along" data-t="10000000" data-path="0 -26 -66 -9|700 -23.4 -59.9 8.54086|1400 -20.8 -53.8 5.38625|2100 -18.2 -47.7 -5.14405|2800 -15.6 -41.6 -8.63032|3500 -13 -35.5 -0.298613|4200 -10.4 -29.4 8.442|4900 -7.8 -23.3 5.62252|5600 -5.2 -17.2 -4.89619|6300 -2.6 -11.1 -8.71027|7000 0 -4 4|7300 0 -1 -5|8200 0 -3.5 4|9200 0 -2.5 -4|10300 0 -3.5 4|11500 0 -2.5 -3|13000 0 -3.5 3|1e+07 0 -3 0"><g data-do="phase" data-t="10000000" data-a="0" data-b="7050"><path d="M-18 -24Q-18 -34 -10 -34T-2 -24Q-6 -26 -10 -24T-18 -24Z" fill="#f6cf9a" stroke="#8b90a0" stroke-width="1" stroke-linejoin="round"/><path d="M-18 -24L0-9 -2 -24M-10 -24L0-9" fill="none" stroke="#8b90a0" stroke-width=".7"/><path d="M2 -24Q2 -34 10 -34T18 -24Q14 -26 10 -24T2 -24Z" fill="#dfe2ea" stroke="#8b90a0" stroke-width="1" stroke-linejoin="round"/><path d="M2 -24L0-9 18 -24M10 -24L0-9" fill="none" stroke="#8b90a0" stroke-width=".7"/><path d="M-8 -28Q-8 -38 0 -38T8 -28Q4 -30 0 -28T-8 -28Z" fill="#f6cf9a" stroke="#8b90a0" stroke-width="1" stroke-linejoin="round"/><path d="M-8 -28L0-9 8 -28M0 -28L0-9" fill="none" stroke="#8b90a0" stroke-width=".7"/></g><path d="M-6 0-3.5-8Q0-10 3.5-8L6 0Q0 2.5-6 0Z" fill="#c3c7d0" stroke="#8b90a0" stroke-width="1.2" stroke-linejoin="round"/><circle cx="-1.5" cy="-5" r="1" fill="white"/><circle cx="1.8" cy="-5" r="1" fill="white"/></g><g data-do="phase" data-t="10000000" data-a="7000" data-b="7900"><path d="M-8-4Q-14-14-18-6" fill="none" stroke="#9fb0f5" stroke-width="2" stroke-linecap="round"/><path d="M8-4Q14-14 18-6" fill="none" stroke="#9fb0f5" stroke-width="2" stroke-linecap="round"/><path d="M-5-6Q-8-18-10-14" fill="none" stroke="#9fb0f5" stroke-width="2" stroke-linecap="round"/><path d="M5-6Q8-18 10-14" fill="none" stroke="#9fb0f5" stroke-width="2" stroke-linecap="round"/></g><path d="M-84 1V-1Q-77-4-70-1T-56-1-42-1-28-1-14-1 0-1 14-1 28-1 42-1 56-1 70-1 84-1V1Z" fill="#cfd8f7"/><g transform="translate(52 0)"><g data-do="drift"><path d="M-14-7H14L9 0H-10ZM-6-13H4V-7H-6Z" fill="#c3c7d0"/><path d="M0-13V-20" fill="none" stroke="#c3c7d0" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></g></g>'
  }
});
motif('Fangturm',{
  things:{
    catcher:'<path d="M13 1V-40H18V1M13-32 18-26M18-32 13-26M13-18 18-12M18-18 13-12M13-40 15.5-45 18-40" fill="none" stroke="#c3c7d0" stroke-width="1.6"/><path d="M-10 1H20" stroke="#c3c7d0" stroke-width="3"/><g data-do="return"><path d="M-3-1V-9Q-2.5-14 0-16 2.5-14 3-9V-1Z" fill="#c3c7d0" stroke="#8b90a0" stroke-width="1.1" stroke-linejoin="round"/><path d="M-3-4-6-1H-3ZM3-4 6-1H3Z" fill="#8b90a0"/><path data-do="relight" d="M-2 0H2L0 10Z" fill="#f2a03d"/></g><path data-do="arms" data-part="ship" d="M0-32.5H-18M0-30H-18" fill="none" stroke="#8b90a0" stroke-width="1.7"/>'
  }
});
motif('Doppeldecker mit Banner',{
  things:{
    doppeldecker:'<path d="M-2-44L14-46H26Q30-46 30-42Q30-39 26-39H12L-2-42Z" fill="#d21f2b" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M-2-44-5-50H0L3-44Z" fill="#d21f2b" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/><circle cx="14" cy="-47.5" r="2.2" fill="#d6006e"/><path d="M9-52H26M11-38H25M13-52V-38M22-52V-38" fill="none" stroke="#20242f" stroke-width="1.8" stroke-linecap="round"/><path d="M18-39L16-34M22-39L20-34" fill="none" stroke="#20242f" stroke-width="1.3"/><circle cx="18" cy="-34" r="2" fill="#20242f"/><g data-do="spin" data-x="31.5" data-y="-42.5" data-r="5"><path d="M0-6V6" fill="none" stroke="#20242f" stroke-width="1.8" stroke-linecap="round"/></g><path d="M-2-43H-11" fill="none" stroke="#20242f" stroke-width="1.2"/><path d="M-49-49H-11V-37H-49L-45-43Z" fill="#fff1c2" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><path d="M-41-43H-17" fill="none" stroke="#d6006e" stroke-width="2.4" stroke-dasharray="5 3"/>'
  },
  rules:{
    doppeldecker:{sky:52}
  }
});
// Sleek black carbon-composite orbital rocket whose spent first stage separates, tumbles down, and smashes into a dust puff on the ground.
motif('Schwarze Orbitalrakete',{
  things:{
    electron:'<path d="M7 1V-29H10.5V1M7-22 10.5-17M10.5-22 7-17M7-10 10.5-5M7-25H3" fill="none" stroke="#c3c7d0" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-9 1H14" stroke="#c3c7d0" stroke-width="2.8" stroke-linecap="round"/><g data-do="smoke" fill="#dfe2ea"><circle cx="-11" cy="-3" r="5.5"/><circle cx="-2" cy="-5" r="7"/><circle cx="7" cy="-4" r="6.5"/><circle cx="15" cy="-2.5" r="4.5"/></g><g data-do="along" data-t="10000000" data-path="0 0 0 0|1100 0 0 0|1650 0 -2.5 0|2400 0 -10 1|3300 1.5 -23 4|4300 7 -41 10|5400 19 -68 18|6600 42 -112 28|8000 78 -176 38|9500 128 -258 44"><path d="M-1.5-13V-21L0-27 1.5-21V-13Z" fill="#20242f" stroke="#5a6070" stroke-width=".9" stroke-linejoin="round"/><path d="M-1.5-19H1.5V-17.2H-1.5Z" fill="#d21f2b"/><g data-do="phase" data-t="10000000" data-a="4350" data-b="9500"><path d="M-1.4-13H1.4L0-4Z" fill="#f2a03d"/></g></g><g data-do="along" data-t="10000000" data-path="0 0 0 0|1100 0 0 0|1650 0 -2.5 0|2400 0 -10 1|3300 1.5 -23 4|4300 7 -41 10|5000 -2 -44 -48|5800 -12 -36 -135|6700 -21 -19 -240|7550 -26 -1 -345"><path d="M-1.5-1V-13H1.5V-1Z" fill="#20242f" stroke="#5a6070" stroke-width=".9" stroke-linejoin="round"/><path d="M-1.5-4H1.5V-2.5H-1.5Z" fill="#d21f2b"/><g data-do="phase" data-t="10000000" data-a="900" data-b="4300"><path d="M-1.8 0H1.8L0 13Z" fill="#f2a03d"/><path d="M-1 0H1L0 8Z" fill="#fff1a8"/></g></g><g data-do="phase" data-t="10000000" data-a="7550" data-b="9200"><circle cx="-32" cy="-3" r="4.5" fill="#dfe2ea"/><circle cx="-26" cy="-5" r="6" fill="#dfe2ea"/><circle cx="-20" cy="-3" r="4.5" fill="#dfe2ea"/><path d="M-33-2L-30-6M-26-4L-24-9M-20-2L-17-6" stroke="#20242f" stroke-width="1.3" stroke-linecap="round"/><path d="M-29-1H-23" stroke="#d21f2b" stroke-width="1.4" stroke-linecap="round"/></g>'
  }
});
// Falcon 9: launches, flies high away after stage separation, and returns later to land on its concrete land pad (LZ-1).
motif('Rakete mit landender Stufe',{
  things:{
    falcon:'<path d="M10 1V-36H14V1M10-28 14-22M14-28 10-22M10-14 14-8M14-14 10-8M10-30H4M10-20H4" fill="none" stroke="#c3c7d0" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8 1H18M-50 1H-26" fill="none" stroke="#c3c7d0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><g data-do="smoke" fill="#dfe2ea"><circle cx="-14" cy="-4" r="7"/><circle cx="-3" cy="-5" r="8"/><circle cx="9" cy="-4" r="8"/><circle cx="20" cy="-3" r="6"/></g><g data-do="along" data-t="10000000" data-path="0 0 0 0|1200 0 0 0|1800 0 -1.8 0|2400 0 -5.2 0|3000 0 -10.2 0|3600 0 -16.5 0|4200 0 -23.5 0|4800 0 -31 0|5400 -1.5 -39 -12|6000 -4 -47 -24|6800 -9 -56 -38|7600 -16 -62 -52|8400 -24 -64 -58|9600 -31 -58 -48|10800 -35 -46 -32|11800 -37 -34 -18|12800 -38 -22 -6|13600 -38 -13 0|14400 -38 -6.5 0|15000 -38 -2.6 0|15500 -38 -0.6 0|15800 -38 0 0|1e+07 -38 0 0"><path d="M-1.9-1V-18H1.9V-1Z" fill="#dfe2ea" stroke="#8b90a0" stroke-width="1" stroke-linejoin="round"/><path d="M-1.9-18H1.9V-15.5H-1.9Z" fill="#8b90a0"/><path d="M-4-16.5H4" stroke="#8b90a0" stroke-width="1.2"/><g data-do="phase" data-t="10000000" data-a="1000" data-b="4800"><path d="M-2-1H2L0 11Z" fill="#f2a03d"/></g><g data-do="phase" data-t="10000000" data-a="13400" data-b="15850"><path d="M-1.6-1H1.6L0 10Z" fill="#f2a03d"/></g><g data-do="phase" data-t="10000000" data-a="14600" data-b="10000001"><path d="M-1.8-4-6 0M1.8-4 6 0" stroke="#8b90a0" stroke-width="1.4" stroke-linecap="round"/></g></g><g data-do="along" data-t="10000000" data-path="0 0 0 0|1200 0 0 0|1800 0 -1.8 0|2400 0 -5.2 0|3000 0 -10.2 0|3600 0 -16.5 0|4200 0 -23.5 0|4800 0 -31 0|5400 2 -38 10|6000 7 -45 20|6800 18 -53 32|7600 34 -60 42|8400 56 -66 50"><path d="M-1.9-18V-25L-1.2-26 0-30 1.2-26 1.9-25V-18Z" fill="#c3c7d0" stroke="#8b90a0" stroke-width="1" stroke-linejoin="round"/><g data-do="phase" data-t="10000000" data-a="4900" data-b="10000000"><path d="M-1.4-18H1.4L0-10Z" fill="#f2a03d"/></g></g><g data-do="phase" data-t="10000000" data-a="15500" data-b="16900"><circle cx="-50" cy="-2" r="4" fill="#dfe2ea"/><circle cx="-43" cy="-2" r="5" fill="#dfe2ea"/><circle cx="-33" cy="-2" r="5" fill="#dfe2ea"/><circle cx="-26" cy="-2" r="4" fill="#dfe2ea"/></g>'
  }
});
// Falcon 9 drone-ship landing: launches, flies high away after separation, then returns to land on an autonomous drone ship at sea.
motif('Rakete mit Drohnenschiff-Landung',{
  things:{
    falconShip:'<path d="M10 1V-36H14V1M10-28 14-22M14-28 10-22M10-14 14-8M14-14 10-8M10-30H4M10-20H4" fill="none" stroke="#c3c7d0" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8 1H18" fill="none" stroke="#c3c7d0" stroke-width="3" stroke-linecap="round"/><path d="M-64 1Q-56-2-48 1Q-40-2-32 1Q-24-2-16 1" fill="none" stroke="#9ec5e8" stroke-width="2.6" stroke-linecap="round"/><path d="M-54 0L-51-3.5H-25L-22 0Z" fill="#8b90a0" stroke="#5f6678" stroke-width="1" stroke-linejoin="round"/><path d="M-43-3.5H-33" stroke="#f2c230" stroke-width="1.4"/><g data-do="smoke" fill="#dfe2ea"><circle cx="-14" cy="-4" r="7"/><circle cx="-3" cy="-5" r="8"/><circle cx="9" cy="-4" r="8"/><circle cx="20" cy="-3" r="6"/></g><g data-do="along" data-t="10000000" data-path="0 0 0 0|1200 0 0 0|1800 0 -1.8 0|2400 0 -5.2 0|3000 0 -10.2 0|3600 0 -16.5 0|4200 0 -23.5 0|4800 0 -31 0|5400 -1.5 -39 -12|6000 -4 -47 -24|6800 -9 -56 -38|7600 -16 -62 -52|8400 -24 -64 -58|9600 -31 -58 -48|10800 -35 -46 -32|11800 -37 -34 -18|12800 -38 -23 -6|13600 -38 -15 0|14400 -38 -9 0|15000 -38 -5.5 0|15500 -38 -3.9 0|15800 -38 -3.5 0|1e+07 -38 -3.5 0"><path d="M-1.9-1V-18H1.9V-1Z" fill="#dfe2ea" stroke="#8b90a0" stroke-width="1" stroke-linejoin="round"/><path d="M-1.9-18H1.9V-15.5H-1.9Z" fill="#8b90a0"/><path d="M-4-16.5H4" stroke="#8b90a0" stroke-width="1.2"/><g data-do="phase" data-t="10000000" data-a="1000" data-b="4800"><path d="M-2-1H2L0 11Z" fill="#f2a03d"/></g><g data-do="phase" data-t="10000000" data-a="13400" data-b="15850"><path d="M-1.6-1H1.6L0 10Z" fill="#f2a03d"/></g><g data-do="phase" data-t="10000000" data-a="14600" data-b="10000001"><path d="M-1.8-4-6 0M1.8-4 6 0" stroke="#8b90a0" stroke-width="1.4" stroke-linecap="round"/></g></g><g data-do="along" data-t="10000000" data-path="0 0 0 0|1200 0 0 0|1800 0 -1.8 0|2400 0 -5.2 0|3000 0 -10.2 0|3600 0 -16.5 0|4200 0 -23.5 0|4800 0 -31 0|5400 2 -38 10|6000 7 -45 20|6800 18 -53 32|7600 34 -60 42|8400 56 -66 50"><path d="M-1.9-18V-25L-1.2-26 0-30 1.2-26 1.9-25V-18Z" fill="#c3c7d0" stroke="#8b90a0" stroke-width="1" stroke-linejoin="round"/><g data-do="phase" data-t="10000000" data-a="4900" data-b="10000000"><path d="M-1.4-18H1.4L0-10Z" fill="#f2a03d"/></g></g><g data-do="phase" data-t="10000000" data-a="15500" data-b="16900"><circle cx="-51" cy="-5" r="4" fill="#dfe2ea"/><circle cx="-43" cy="-5" r="5" fill="#dfe2ea"/><circle cx="-33" cy="-5" r="5" fill="#dfe2ea"/><circle cx="-25" cy="-5" r="4" fill="#dfe2ea"/></g>'
  }
});
motif("Fallschirmspringer",{
  things:{
    fallschirmspringer:"<g><g data-chute=\"1\"><path d=\"M-16-30Q0-44 16-30Z\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/><path d=\"M-6-30Q0-42 6-30Z\" fill=\"#f2c230\"/><path d=\"M-14-30 0-14 14-30M-6-30 0-14 6-30\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1\"/></g><path d=\"M0-8V-14M0-12-5-17M0-12 5-17M0-8-3 0M0-8 3 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-16\" r=\"3\" fill=\"#d6006e\"/></g>"
  },
  rules:{
    fallschirmspringer:{sky:8,day:true,drop:'chute'}
  }
});
motif("Fliegender Teppich",{
  things:{
    fliegenderTeppich:"<g transform=\"translate(0 -24) scale(.78)\"><g data-do=\"bob\"><path d=\"M-24-13Q-10-18 2-14T24-16L20-10Q8-8-4-11T-26-9Z\" fill=\"#d6006e\" stroke=\"#f2c230\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M-14-12-4-13 4-11-6-10Z\" fill=\"#f2c230\"/><path d=\"M-24-13-30-14M-25-11-31-11M-26-9-31-8M24-16 29-18M22-13 28-14M20-10 26-10\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"1.4\" stroke-linecap=\"round\"/><circle cx=\"2\" cy=\"-29\" r=\"3.4\" fill=\"#d6006e\"/><path d=\"M2-25 0-15M1-22 10-19M1-22-7-20M0-15 8-14M0-15-8-13\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g></g>"
  },
  rules:{
    fliegenderTeppich:{sky:28}
  }
});
motif('Segelflugzeug',{
  things:{
    glider:'<g data-do="drift"><path d="M-30-46Q-10-50 14-48.5 20-47.5 21-46 18-44 12-43.8 -8-43.5-30-46Z" fill="#c3c7d0"/><path d="M6-48.4Q12-52 16-48Z" fill="white" stroke="#c3c7d0" stroke-width="1.2"/><path d="M8-46.5-24-37H-17L14-45.5Z" fill="#dfe2ea" stroke="#c3c7d0" stroke-width="1"/><path d="M4-47.5-12-54H-7L10-48Z" fill="#dfe2ea" stroke="#c3c7d0" stroke-width="1"/><path d="M-30-46-35-53H-30L-24-46.5Z" fill="#c3c7d0"/></g>'
  },
  rules:{
    glider:{sky:26,day:true}
  }
});
motif("Hängegleiter",{
  things:{
    hangGlider:"<g transform=\"scale(.85)\"><g data-wing=\"1\"><path d=\"M-20-16 22-24 2-10Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M-2-15 4-6M6-17 4-6\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle cx=\"8\" cy=\"-5\" r=\"2.8\" fill=\"#d6006e\"/><path d=\"M5-5-8-4M4-6 2 0M6-6 9 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g></g>"
  },
  rules:{
    hangGlider:{sky:34,day:true,drop:'glider'}
  }
});
motif('Hubschrauber',{
  things:{
    heli:'<g data-do="bob"><path d="M-6-44Q-6-51 4-51 16-51 17-42 17-37 10-37H0Q-6-38-6-44Z" fill="#c3c7d0"/><path d="M7-49Q14-48 14.5-42H7Z" fill="white"/><path d="M-5-46-29-48V-45L-4-40Z" fill="#c3c7d0"/><path d="M-3-33H16M1-37V-33M11-37V-33" stroke="#c3c7d0" stroke-width="1.8" stroke-linecap="round"/><path d="M5-51V-54" stroke="#c3c7d0" stroke-width="2"/><path data-do="rotor" d="M-17-54.5H27" stroke="#c3c7d0" stroke-width="2" stroke-linecap="round"/><circle cx="-29" cy="-47" r="4.5" fill="none" stroke="#c3c7d0" stroke-width="1.3"/></g>'
  },
  rules:{
    heli:{sky:62}
  }
});
// International Space Station (ISS) gliding calmly high across the sky with its four pairs of golden solar arrays.
motif('Internationale Raumstation (ISS)',{
  things:{
    iss:'<g data-do="drift" data-p="0.4"><path d="M-21-48H21" stroke="#8b90a0" stroke-width="1.5" stroke-linecap="round"/><path d="M-18-56H-14V-49.5H-18ZM-18-46.5H-14V-40H-18ZM-12-56H-8V-49.5H-12ZM-12-46.5H-8V-40H-12ZM8-56H12V-49.5H8ZM8-46.5H12V-40H8ZM14-56H18V-49.5H14ZM14-46.5H18V-40H14Z" fill="#d9a12b" stroke="#6b5218" stroke-width=".75" stroke-linejoin="round"/><path d="M-5-49.5H5V-46.5H-5ZM-2-52.5H2V-43.5H-2Z" fill="#f2f4f8" stroke="#8b90a0" stroke-width=".9" stroke-linejoin="round"/><circle cx="0" cy="-48" r="1.2" fill="#3a45d6"/></g>'
  },
  rules:{
    iss:{sky:22}
  }
});
motif('Düsenflugzeug',{
  things:{
    jet:'<path d="M-84-44H-28M-78-47H-26" stroke="#dfe2ea" stroke-width="2" stroke-linecap="round" stroke-dasharray="14 4"/><path d="M-26-44H-16L-22-46Z" fill="#f6cf9a"/><path d="M26-44-22-58M26-44-22-30" fill="none" stroke="#dfe2ea" stroke-width="1.6" stroke-linecap="round"/><path d="M18-44-16-55M18-44-16-33" fill="none" stroke="#c3c7d0" stroke-width="1.2" stroke-linecap="round"/><ellipse data-do="pulse" data-p="0" cx="6" cy="-44" rx="2.6" ry="9" fill="none" stroke="#c3c7d0" stroke-width="1.4"/><path d="M-20-45.5H14L26-44 14-42.5H-20L-24-44Z" fill="#8b90a0"/><path d="M-20-45.5-27-53H-21L-13-45.5Z" fill="#c3c7d0"/><path d="M4-43.5-10-35H-4L11-43.5Z" fill="#c3c7d0"/><path d="M4-44.5-8-52H-3L10-44.5Z" fill="#dfe2ea"/><path d="M12-45.2H18L20-44H12Z" fill="white"/>'
  },
  rules:{
    jet:{sky:340}
  }
});
// Chinese Long March 5 heavy-lift rocket with side boosters that jettison mid-ascent while the core climbs completely out of the sky.
motif('Langer Marsch 5',{
  things:{
    longMarch:'<path d="M13 1V-37H18V1M13-29 18-23M18-29 13-23M13-15 18-9M18-15 13-9" fill="none" stroke="#c3c7d0" stroke-width="1.5" stroke-linecap="round"/><path d="M13-31H6M13-21H6" stroke="#d21f2b" stroke-width="1.3" stroke-linecap="round"/><path d="M-13 1H21" stroke="#c3c7d0" stroke-width="3" stroke-linecap="round"/><g data-do="smoke" fill="#dfe2ea"><circle cx="-16" cy="-4" r="7.5"/><circle cx="-4" cy="-6" r="9"/><circle cx="9" cy="-5" r="8.5"/><circle cx="20" cy="-3" r="6.5"/></g><g data-do="along" data-t="10000000" data-path="0 0 0 0|1200 0 0 0|1800 0 -1.8 0|2600 0 -7.5 0|3600 0 -19 2|4700 4 -35 7|5900 15 -58 15|7200 36 -92 25|8600 68 -148 35|10000 115 -216 41|11000 155 -272 45"><path d="M-2.6-1V-24L0-31.5 2.6-24V-1Z" fill="#f2f4f8" stroke="#8b90a0" stroke-width="1" stroke-linejoin="round"/><path d="M-2.6-23H2.6V-20.5H-2.6ZM-2.6-9H2.6V-7.2H-2.6Z" fill="#d21f2b"/><path d="M-2.6-19.5H2.6V-18.3H-2.6Z" fill="#f2c230"/><g data-do="phase" data-t="10000000" data-a="950" data-b="11000"><path d="M-2.6 0H2.6L0 15Z" fill="#f7c948"/></g></g><g data-do="along" data-t="10000000" data-path="0 0 0 0|1200 0 0 0|1800 0 -1.8 0|2600 0 -7.5 0|3600 0 -19 2|4400 2.5 -30 5|5200 -7 -31 -26|6100 -18 -19 -70|7100 -27 -1 -125"><path d="M-6-1V-13.5L-4.5-16.5 -3-13.5V-1Z" fill="#f2f4f8" stroke="#8b90a0" stroke-width=".9" stroke-linejoin="round"/><path d="M-6-11H-3V-9.5H-6Z" fill="#d21f2b"/><g data-do="phase" data-t="10000000" data-a="950" data-b="4400"><path d="M-6 0H-3L-4.5 11Z" fill="#f2a03d"/></g></g><g data-do="along" data-t="10000000" data-path="0 0 0 0|1200 0 0 0|1800 0 -1.8 0|2600 0 -7.5 0|3600 0 -19 2|4400 2.5 -30 5|5200 13 -31 32|6100 24 -18 78|7100 32 -1 132"><path d="M3-1V-13.5L4.5-16.5 6-13.5V-1Z" fill="#f2f4f8" stroke="#8b90a0" stroke-width=".9" stroke-linejoin="round"/><path d="M3-11H6V-9.5H3Z" fill="#d21f2b"/><g data-do="phase" data-t="10000000" data-a="950" data-b="4400"><path d="M3 0H6L4.5 11Z" fill="#f2a03d"/></g></g>'
  }
});
motif('Modellflugzeug',{
  things:{
    modellflugzeug:'<g data-do="bob"><path d="M-12-40H10L15-38 10-36H-12Z" fill="#f2c230" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><path d="M-12-40-16-46H-11L-8-40ZM2-38-4-32H0L6-38Z" fill="#d6006e" stroke="#20242f" stroke-width="1.1" stroke-linejoin="round"/></g>'
  },
  rules:{
    modellflugzeug:{sky:68,day:true}
  }
});
motif("Gleitschirm",{
  things:{
    paraglider:"<g transform=\"scale(.82)\"><g data-chute=\"1\"><path d=\"M-18-28Q0-40 18-28Q0-32-18-28Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.5\"/><path d=\"M-14-29-2-12M14-29 2-12M-6-31-1-12M6-31 1-12\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1\"/></g><circle cx=\"0\" cy=\"-14\" r=\"3\" fill=\"#d6006e\"/><path d=\"M0-11V-4L4 0M0-4-4 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    paraglider:{sky:18,day:true,drop:'glide'}
  }
});
motif('Starship',{
  things:{
    starship:'<path d="M13 1V-40H18V1M13-32 18-26M18-32 13-26M13-18 18-12M18-18 13-12M13-40 15.5-45 18-40" fill="none" stroke="#c3c7d0" stroke-width="1.6"/><path d="M-10 1H20" stroke="#c3c7d0" stroke-width="3"/><g data-do="smoke" fill="#dfe2ea"><circle cx="-16" cy="-4" r="8"/><circle cx="-4" cy="-6" r="9"/><circle cx="9" cy="-5" r="9"/><circle cx="22" cy="-4" r="8"/><circle cx="-27" cy="-2" r="5"/><circle cx="32" cy="-2" r="5"/></g><g data-do="stack" data-part="booster"><path d="M-3-1V-17H3V-1Z" fill="#c3c7d0" stroke="#8b90a0" stroke-width="1.1" stroke-linejoin="round"/><path d="M-3-15H-5.5V-13H-3M3-15H5.5V-13H3" fill="#8b90a0"/><path data-do="flame" data-part="booster" d="M-3 0H3L0 13Z" fill="#f2a03d"/></g><g data-do="stack" data-part="ship"><path d="M-3-17V-25Q-2.5-30 0-32 2.5-30 3-25V-17Z" fill="#c3c7d0" stroke="#8b90a0" stroke-width="1.1" stroke-linejoin="round"/><path d="M-3-20-6-17H-3ZM3-20 6-17H3Z" fill="#8b90a0"/><path data-do="flame" data-part="ship" d="M-2-16H2L0-8Z" fill="#f2a03d"/></g><path data-do="arms" data-part="booster" d="M0-22.5H-18M0-20H-18" fill="none" stroke="#8b90a0" stroke-width="1.7"/>'
  }
});
motif("Wasserflugzeug",{
  things:{
    wasserflugzeug:'<g><path d="M-24-44-28-54H-21L-16-44Z" fill="#d21f2b" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/><path d="M-24-44L-6-45L5-50H17Q24-49 24-43Q24-39 18-39H-24Z" fill="#f5c531" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M-22-42H21" fill="none" stroke="#d21f2b" stroke-width="2"/><path d="M6-49H15L18-44H6Z" fill="#a9d6ff" stroke="#20242f" stroke-width="1.1" stroke-linejoin="round"/><path d="M-3-47H3V-44H-3Z" fill="#a9d6ff" stroke="#20242f" stroke-width="1"/><path d="M-3-51H15" fill="none" stroke="#d21f2b" stroke-width="2.4" stroke-linecap="round"/><path d="M2-50L6-40M-1-39L-5-32M11-39L13-32" fill="none" stroke="#20242f" stroke-width="1.4" stroke-linecap="round"/><path d="M-14-31Q-14-34-9-34H16Q22-34 24-31Q20-29 14-29H-10Q-14-29-14-31Z" fill="#eef2f8" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><path d="M16-34Q21-34 23-31Q20-30 16-30Z" fill="#d21f2b"/><g data-do="spin" data-x="25.5" data-y="-43" data-r="5"><path d="M0-6V6" fill="none" stroke="#20242f" stroke-width="1.8" stroke-linecap="round"/></g></g>'
  },
  rules:{
    wasserflugzeug:{sky:56}
  }
});
motif("Zeppelin",{
  things:{
    zeppelin:"<g data-do=\"drift\"><ellipse cx=\"0\" cy=\"-48\" rx=\"16\" ry=\"5.5\" fill=\"#dfe2ea\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/><path d=\"M-14-51.5-19-54.5V-49.5ZM-14-44.5-19-41.5V-46.5Z\" fill=\"#d6006e\" stroke=\"#8b90a0\" stroke-width=\"1\"/><rect x=\"-4\" y=\"-42.5\" width=\"8\" height=\"3\" rx=\"1\" fill=\"#8b90a0\"/><path d=\"M-13-48H13\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"1.4\"/></g>"
  },
  rules:{
    zeppelin:{sky:16}
  }
});
motif("Almabtrieb",{
  things:{
    almabtrieb:"<path d=\"M-90 1-56-34-26-20 8-42 46-18 90 1Z\" fill=\"#dfe2ea\"/><g transform=\"translate(-38 -8)\"><path d=\"M-12-4V2M-8-4V2M6-4V2M10-4V2\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><path d=\"M-14-14H12V-4H-14Z\" fill=\"#c3c7d0\"/><path d=\"M12-12 18-16 20-12 14-8Z\" fill=\"#8b90a0\"/><path d=\"M15-16 14-23 18-21 19-16Z\" fill=\"#8b90a0\"/></g><g transform=\"translate(14 -4)\"><path d=\"M-12-4V2M-8-4V2M6-4V2M10-4V2\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><path d=\"M-14-14H12V-4H-14Z\" fill=\"#c3c7d0\"/><path d=\"M12-12 18-16 20-12 14-8Z\" fill=\"#8b90a0\"/><path d=\"M15-16 14-23 18-21 19-16Z\" fill=\"#8b90a0\"/></g><path d=\"M56 1V-14M52-10 56-14 60-10\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\" stroke-linecap=\"round\"/><circle cx=\"56\" cy=\"-18\" r=\"2.6\" fill=\"#8b90a0\"/>"
  },
  rules:{
    almabtrieb:{half:92}
  }
});
motif("Alm-Kapelle",{
  things:{
    almkapelle:"<path d=\"M-84 1Q-36-22 0-20Q36-22 84 1Z\" fill=\"#e3eee9\"/><path d=\"M-24-18V-38H24V-18Z\" fill=\"white\" stroke=\"#c3c7d0\" stroke-width=\"1.2\"/><path d=\"M-28-38 0-50 28-38Z\" fill=\"#c3c7d0\"/><path d=\"M0-50V-58M-3-55H3\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\"/>"
  },
  rules:{
    almkapelle:{half:88}
  }
});
motif("Alpakafarm",{
  things:{
    alpakafarm:"<path d=\"M-84-10H84M-80 1V-16M-40 1V-16M0 1V-16M40 1V-16M80 1V-16\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.8\"/><g transform=\"translate(-48 0)\"><path d=\"M-6-10V1M6-10V1\" fill=\"none\" stroke=\"#dfe2ea\" stroke-width=\"2.4\"/><ellipse cx=\"0\" cy=\"-16\" rx=\"9\" ry=\"6\" fill=\"#dfe2ea\"/><path d=\"M6-18V-34\" fill=\"none\" stroke=\"#dfe2ea\" stroke-width=\"4.2\" stroke-linecap=\"round\"/><circle cx=\"7\" cy=\"-35\" r=\"3.5\" fill=\"#dfe2ea\"/></g><g transform=\"translate(4 0)\"><path d=\"M-6-10V1M6-10V1\" fill=\"none\" stroke=\"#f0dcc8\" stroke-width=\"2.4\"/><ellipse cx=\"0\" cy=\"-16\" rx=\"9\" ry=\"6\" fill=\"#f0dcc8\"/><path d=\"M-6-18V-34\" fill=\"none\" stroke=\"#f0dcc8\" stroke-width=\"4.2\" stroke-linecap=\"round\"/><circle cx=\"-7\" cy=\"-35\" r=\"3.5\" fill=\"#f0dcc8\"/></g><g transform=\"translate(52 0)\"><path d=\"M-5-9V1M5-9V1\" fill=\"none\" stroke=\"#dfe2ea\" stroke-width=\"2.2\"/><ellipse cx=\"0\" cy=\"-14\" rx=\"8\" ry=\"5.5\" fill=\"#dfe2ea\"/><path d=\"M5-16V-30\" fill=\"none\" stroke=\"#dfe2ea\" stroke-width=\"3.8\" stroke-linecap=\"round\"/><circle cx=\"6\" cy=\"-31\" r=\"3.2\" fill=\"#dfe2ea\"/></g>"
  },
  rules:{
    alpakafarm:{half:88}
  }
});
motif('Alpen',{
  things:{
    alps:'<path d="M-92 1-62-34-50-24-24-55-6-32 8-42 34-52 52-28 64-36 92 1Z" fill="#dfe2ea"/><path d="M-24-55-14-42-20-39-25-43-30-38-35-42ZM34-52 43-40 37-38 32-42 27-38 22-47ZM-62-34-56-29-61-25-68-27ZM64-36 71-26 65-25 60-29 58-32Z" fill="white"/><path d="M-92 1-62-34-50-24-24-55-6-32 8-42 34-52 52-28 64-36 92 1" fill="none" stroke="#c3c7d0" stroke-width="1.5" stroke-linejoin="round"/><path d="M-6-32-14-14M52-28 44-12M-50-24-56-10" stroke="#c3c7d0" stroke-width="1.5" stroke-linecap="round"/>'
  },
  rules:{
    alps:{half:92}
  }
});
motif("Antikes Amphitheater",{
  things:{
    amphitheater:"<path d=\"M-90 1V-42H90V1Z\" fill=\"#f0dcc8\"/><path d=\"M-82-32H82M-82-20H82M-82-8H82\" fill=\"none\" stroke=\"white\" stroke-width=\"2\"/><path d=\"M-74 1V-12Q-66-18-58-12V1ZM-42 1V-12Q-34-18-26-12V1ZM-10 1V-12Q-2-18 6-12V1ZM22 1V-12Q30-18 38-12V1ZM54 1V-12Q62-18 70-12V1Z\" fill=\"white\"/>"
  },
  rules:{
    amphitheater:{half:96}
  }
});
motif("Anhängerverleih",{
  things:{
    anhaengerverleih:"<path d=\"M-84 1V-24H-54V1Z\" fill=\"#dfe2ea\"/><path d=\"M-86-24H-52V-28H-86Z\" fill=\"#c3c7d0\"/><path d=\"M-78-18h18v8h-18Z\" fill=\"white\"/><g transform=\"translate(-22 0)\"><path d=\"M-16-4V-16H14V-4ZM14-6H22\" fill=\"#c3c7d0\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><circle cx=\"-2\" cy=\"-3\" r=\"3.5\" fill=\"#8b90a0\"/></g><g transform=\"translate(22 0)\"><path d=\"M-16-4V-18H14V-4ZM14-6H22\" fill=\"#dfe2ea\" stroke=\"#c3c7d0\" stroke-width=\"1.4\"/><circle cx=\"-2\" cy=\"-3\" r=\"3.5\" fill=\"#8b90a0\"/></g><g transform=\"translate(66 0)\"><path d=\"M-16-4V-14H14V-4ZM14-6H22\" fill=\"#c3c7d0\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><circle cx=\"-2\" cy=\"-3\" r=\"3.5\" fill=\"#8b90a0\"/></g>"
  },
  rules:{
    anhaengerverleih:{half:90}
  }
});
motif("Apotheke",{
  things:{
    apotheke:"<path d=\"M-68 1V-34H68V1Z\" fill=\"#dfe2ea\"/><rect x=\"-52\" y=\"-22\" width=\"32\" height=\"14\" fill=\"white\"/><rect x=\"20\" y=\"-22\" width=\"32\" height=\"14\" fill=\"white\"/><path d=\"M-4-50H4V-42H12V-34H4V-26H-4V-34H-12V-42H-4Z\" fill=\"#a9cdb8\"/>"
  },
  rules:{
    apotheke:{half:78}
  }
});
motif('Apfelbaum',{
  things:{
    apple:'<path d="M0 1V-18M0-12 8-20" fill="none" stroke="#c3c7d0" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="-32" r="17" fill="#dfe2ea"/><circle cx="-12" cy="-25" r="9" fill="#dfe2ea"/><circle cx="13" cy="-26" r="9" fill="#dfe2ea"/><path d="M-9-34h0M3-42h0M9-31h0M-2-26h0M-15-24h0M15-22h0" stroke="#c3c7d0" stroke-width="5" stroke-linecap="round"/><path d="M14-1h0M-11-1h0" stroke="#c3c7d0" stroke-width="4.5" stroke-linecap="round"/>'
  }
});
motif("Römisches Aquädukt",{
  things:{
    aquaedukt:"<path d=\"M-96-46H96V-38H-96Z\" fill=\"#c3c7d0\"/><path d=\"M-94 1V-40H94V1H74V-22Q62-34 50-22V1H28V-22Q16-34 4-22V1H-18V-22Q-30-34-42-22V1H-64V-22Q-76-34-88-22V1Z\" fill=\"#dfe2ea\"/><path d=\"M-96-24H96\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/>"
  },
  rules:{
    aquaedukt:{half:98}
  }
});
motif("Aquarium",{
  things:{
    aquariumHaus:"<path d=\"M-84 1V-24Q-42-38 0-24Q42-10 84-24V1Z\" fill=\"#cfd8f7\"/><path d=\"M-72-14H72\" fill=\"none\" stroke=\"white\" stroke-width=\"2.4\" stroke-dasharray=\"14 8\"/><path d=\"M-8-26Q-4-42 6-46Q14-48 18-42Q10-40 6-26Z\" fill=\"#8b90a0\"/><path d=\"M-16-44Q-8-48-2-42Q-6-36-8-26\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"3\" stroke-linecap=\"round\"/>"
  },
  rules:{
    aquariumHaus:{half:92}
  }
});
motif("Autohaus",{
  things:{
    autohaus:"<path d=\"M-86 1V-36H44V1Z\" fill=\"#dfe2ea\"/><path d=\"M-88-36H46V-42H-88Z\" fill=\"#8b90a0\"/><path d=\"M-78-30H36V-4H-78Z\" fill=\"white\"/><g transform=\"translate(-48 -4) scale(0.8)\"><path d=\"M-18-3V-10L-10-16H6L14-10 18-8V-3Z\" fill=\"#c3c7d0\"/><circle cx=\"-10\" cy=\"-2\" r=\"3\" fill=\"#8b90a0\"/><circle cx=\"10\" cy=\"-2\" r=\"3\" fill=\"#8b90a0\"/></g><g transform=\"translate(4 -4) scale(0.8)\"><path d=\"M-18-3V-10L-10-16H6L14-10 18-8V-3Z\" fill=\"#c3c7d0\"/><circle cx=\"-10\" cy=\"-2\" r=\"3\" fill=\"#8b90a0\"/><circle cx=\"10\" cy=\"-2\" r=\"3\" fill=\"#8b90a0\"/></g><path d=\"M44-34Q66-26 86-34M86 1V-36\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.6\"/>"
  },
  rules:{
    autohaus:{half:92}
  }
});
motif("Autokino",{
  things:{
    autokino:"<path d=\"M-48-14V1M48-14V1\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"3\"/><rect x=\"-66\" y=\"-52\" width=\"132\" height=\"38\" rx=\"2\" fill=\"white\" stroke=\"#8b90a0\" stroke-width=\"2\"/><path d=\"M-44-34Q-10-46 24-30T54-36\" fill=\"none\" stroke=\"#cfd8f7\" stroke-width=\"4\"/><path d=\"M-84 1V-7H-60V1ZM-40 1V-7H-16V1ZM16 1V-7H40V1ZM60 1V-7H84V1Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    autokino:{half:92}
  }
});
motif('Herbstbaum',{
  things:{
    autumn:'<path d="M0 1V-30M0-16-12-32M0-20 11-36M-7-25-15-26M6-29 14-28M0-30-4-46M0-30 5-48" fill="none" stroke="#c3c7d0" stroke-width="2.8" stroke-linecap="round"/><g fill="#dfe2ea"><circle cx="-13" cy="-36" r="5"/><circle cx="12" cy="-40" r="5"/><circle cx="-4" cy="-49" r="5"/><circle cx="16" cy="-29" r="4"/><circle cx="-17" cy="-27" r="4"/><circle cx="6" cy="-52" r="4"/></g><g data-do="fall" data-p=".2" data-slow="1"><path d="M6-46l3 2" stroke="#c3c7d0" stroke-width="2.4" stroke-linecap="round"/></g><g data-do="fall" data-p=".7" data-slow="1"><path d="M16-42l3 2" stroke="#c3c7d0" stroke-width="2.4" stroke-linecap="round"/></g>'
  }
});
motif('Wiesenbach mit Weide',{
  things:{
    bachWiese:'<path d="M-88 1Q-40-10 20-8T88 1Z" fill="#e2efe0"/><path d="M-80 1Q-20-12 10-4T84 1Z" fill="#cfd8f7"/><path d="M-52-24V1M-52-24Q-64-18-66-6M-52-24Q-56-14-56-4M-52-24Q-42-16-40-6" fill="none" stroke="#c9dac6" stroke-width="2.2" stroke-linecap="round"/><circle cx="-52" cy="-30" r="13" fill="#d6e6d3"/>'
  },
  rules:{
    bachWiese:{half:92}
  }
});
motif('Kleiner Regionalbahnhof',{
  things:{
    bahnhofDorf:'<path d="M-88 1H88" stroke="#c3c7d0" stroke-width="3"/><rect x="-74" y="-18" width="54" height="4" fill="#d5dce8"/><path d="M-64 1V-14M-30 1V-14" stroke="#c3c7d0" stroke-width="2.4"/><path d="M-6 1V-30L22-44L50-30V1Z" fill="#ece6de"/><path d="M-10-29L22-46L54-29" fill="none" stroke="#d6b6a8" stroke-width="3"/><circle cx="22" cy="-34" r="3.5" fill="#ffffff" stroke="#c3c7d0" stroke-width="1.2"/><rect x="8" y="-18" width="28" height="10" fill="#d5e2f2"/>'
  },
  rules:{
    bahnhofDorf:{half:92}
  }
});
motif("Bahnhofshalle",{
  things:{
    bahnhofshalle:"<path d=\"M-90 1V-20Q-90-50 0-50Q90-50 90-20V1Z\" fill=\"#cfd8f7\" stroke=\"#8b90a0\" stroke-width=\"1.6\"/><path d=\"M-64 1V-36M-32 1V-46M0 1V-50M32 1V-46M64 1V-36M-86-22H86\" fill=\"none\" stroke=\"white\" stroke-width=\"1.4\"/><circle cx=\"0\" cy=\"-34\" r=\"6.5\" fill=\"white\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/>"
  },
  rules:{
    bahnhofshalle:{half:96}
  }
});
motif("Bambuswald",{
  things:{
    bambuswald:"<path d=\"M-72 1V-54M-54 1V-58M-34 1V-52M-14 1V-58M6 1V-54M26 1V-58M46 1V-52M66 1V-56\" fill=\"none\" stroke=\"#a9cdb8\" stroke-width=\"3.6\"/><path d=\"M-74-14H-70M-74-28H-70M-74-42H-70M-56-18H-52M-56-34H-52M-56-48H-52M-36-16H-32M-36-32H-32M-16-14H-12M-16-30H-12M-16-46H-12M4-18H8M4-34H8M24-16H28M24-32H28M24-48H28M44-14H48M44-30H48M64-18H68M64-36H68\" fill=\"none\" stroke=\"white\" stroke-width=\"1.4\"/><path d=\"M-54-46-44-50M-14-40-4-44M26-44 36-48M66-38 76-42M-34-38-44-42M6-38-4-42\" fill=\"none\" stroke=\"#e3eee9\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>"
  },
  rules:{
    bambuswald:{half:82}
  }
});
motif('Scheune',{
  things:{
    barn:'<path d="M-30 1V-24L-22-38H22L30-24V1Z" fill="#dfe2ea"/><path d="M-9 1V-18H9V1ZM-5-27H5V-33H-5Z" fill="white"/><path d="M-9 1 9-18M9 1-9-18" stroke="#dfe2ea" stroke-width="2"/>'
  }
});
motif("Basaltsäulen-Küste",{
  things:{
    basaltsaeulen:"<path d=\"M-92 1H92V-7H-92Z\" fill=\"#cfd8f7\"/><path d=\"M-82-7V-34H-68V-7ZM-66-7V-46H-52V-7ZM-50-7V-52H-36V-7ZM-34-7V-40H-20V-7ZM-18-7V-30H-4V-7ZM-2-7V-44H12V-7ZM14-7V-50H28V-7ZM30-7V-38H44V-7ZM46-7V-28H60V-7Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    basaltsaeulen:{half:94}
  }
});
motif("Basketballplatz",{
  things:{
    basketballFeld:"<path d=\"M-84 1H84\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><path d=\"M-74 1V-36M-74-30H-64M-64-36V-26\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><path d=\"M74 1V-36M74-30H64M64-36V-26M58-28H64\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><path d=\"M-18 1V-16M-18-14-8-26M-18-14-24-10\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"-18\" cy=\"-21\" r=\"3\" fill=\"#c3c7d0\"/><path d=\"M30 1V-16M30-14 40-26M30-14 24-10\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"30\" cy=\"-21\" r=\"3\" fill=\"#c3c7d0\"/><g data-do=\"along\" data-t=\"2200\" data-path=\"0 40 -27 0|450 48 -46 0|900 58 -42 0|1200 61 -28 0|1450 61 -18 0|1850 61 -2 0\"><circle r=\"2.8\" fill=\"#e8cfb8\"/></g>"
  },
  rules:{
    basketballFeld:{half:88}
  }
});
motif("Sandsteinfelsen mit Brücke",{
  things:{
    basteibruecke:"<path d=\"M-96 1-84-48H-54L-44 1ZM-28 1-22-52H8L16 1ZM40 1 48-46H78L94 1Z\" fill=\"#f0dcc8\"/><path d=\"M-64-32H62M-56-32Q-38-20-20-32M4-32Q26-20 48-32\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.4\"/>"
  },
  rules:{
    basteibruecke:{half:98}
  }
});
motif("Baumarkt",{
  things:{
    baumarkt:"<path d=\"M-88 1V-34H28V1Z\" fill=\"#dfe2ea\"/><path d=\"M-90-34H30V-42H-90Z\" fill=\"#c3c7d0\"/><path d=\"M-78-16h24v17h-24ZM-44-26h28v10h-28ZM-6-26h24v10H-6Z\" fill=\"white\"/><path d=\"M28 1V-24H86V1Z\" fill=\"#e3eee9\"/><path d=\"M28-24H86M46-24V1M66-24V1\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.6\"/><path d=\"M-80-42V-54M-64-42V-54\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.5\"/><path d=\"M-80-54-72-51-80-48ZM-64-54-56-51-64-48Z\" fill=\"#8b90a0\"/>"
  },
  rules:{
    baumarkt:{half:92}
  }
});
motif("Baumwipfelpfad",{
  things:{
    baumwipfelpfad:"<path d=\"M-78 1-64-24-50 1ZM-54 1-38-28-22 1ZM36 1 52-28 68 1ZM60 1 74-24 88 1Z\" fill=\"#a9cdb8\"/><path d=\"M-20 1L-12-52H18L26 1Z\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2.4\"/><path d=\"M-18-10H24M-16-22H22M-14-34H20M-13-46H19M-20 1-14-34M26 1 20-34\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\"/><path d=\"M-16-52H22\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.4\"/>"
  },
  rules:{
    baumwipfelpfad:{half:88}
  }
});
motif('Strand',{
  things:{
    beach:'<path d="M-86 1Q-60-7-20-6T86 1Z" fill="#dfe2ea"/><path d="M-6-9H86V-6Q40-9-6-6Z" fill="#c3c7d0" fill-opacity=".6"/><path d="M-46-5-40-30" stroke="#c3c7d0" stroke-width="2"/><path d="M-62-25Q-56-40-40-37-24-34-22-19Z" fill="#c3c7d0"/><path d="M-49-27Q-47-37-40-37-34-34-35-23Z" fill="white"/><path d="M-34-4H-14L-8-12M-30-4V0M-18-4V0" fill="none" stroke="#c3c7d0" stroke-width="2" stroke-linecap="round"/><path d="M34-9H62L57-4H39ZM48-10V-36L62-13H48M46-13V-31L35-13Z" fill="#c3c7d0"/><circle cx="8" cy="-4" r="4" fill="#c3c7d0"/><path d="M4-4H12" stroke="white" stroke-width="1.2"/>'
  },
  rules:{
    beach:{half:86}
  }
});
motif("Berghütte",{
  things:{
    berghuette:"<path d=\"M-86 1-52-46-24-28 6-54 38-24 86 1Z\" fill=\"#dfe2ea\"/><path d=\"M6-54 16-42 8-43 2-38-4-43Z\" fill=\"white\"/><path d=\"M-26 1V-20H26V1Z\" fill=\"#c3c7d0\"/><path d=\"M-34-20 0-34 34-20Z\" fill=\"#8b90a0\"/><path d=\"M12-30V-40H18V-27Z\" fill=\"#8b90a0\"/><circle data-do=\"pulse\" data-p=\"0\" cx=\"17\" cy=\"-44\" r=\"3\" fill=\"#dfe2ea\"/><circle data-do=\"pulse\" data-p=\"0.4\" cx=\"22\" cy=\"-49\" r=\"3.8\" fill=\"#dfe2ea\"/><path d=\"M-16-14h7v6h-7ZM2-14h7v6H2Z\" fill=\"#fbe6b8\"/>"
  },
  rules:{
    berghuette:{half:88}
  }
});
motif("Bergsee mit Spiegelung",{
  things:{
    bergsee:"<path d=\"M-94 1H94V-10H-94Z\" fill=\"#cfd8f7\"/><path d=\"M-86-10-46-48-12-22 24-54 68-10Z\" fill=\"#dfe2ea\"/><path d=\"M-46-48-34-36-46-32-58-36Z M24-54 36-40 24-36 12-40Z\" fill=\"white\"/><path d=\"M-54-5H54\" fill=\"none\" stroke=\"white\" stroke-width=\"1.6\" stroke-dasharray=\"12 8\"/>"
  },
  rules:{
    bergsee:{half:96}
  }
});
motif("Bergweide",{
  things:{
    bergweide:"<path d=\"M-90 1Q-52-32-10-26 36-20 90 1Z\" fill=\"#dfe2ea\"/><path d=\"M-76 1V-10M-46-8V-18M-14-14V-24M20-12V-22M54-4V-14M-78-7-46-15-14-21 20-19 54-11\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.6\"/><path d=\"M-40-18H-20V-10H-40ZM-20-16-14-19-12-16-18-13Z\" fill=\"#8b90a0\"/><path d=\"M8-20H28V-12H8ZM28-18 34-21 36-18 30-15Z\" fill=\"#c3c7d0\"/><path d=\"M-72-18-68-30-64-18ZM66-8 70-20 74-8Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    bergweide:{half:92}
  }
});
motif('Biathlon',{
  things:{
    biathlon:'<g transform="translate(-68 0) scale(0.75)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g><g transform="translate(66 0) scale(0.8)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g><path d="M8-14H56V-28H8ZM12-14V1M52-14V1" fill="none" stroke="#c3c7d0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M8-28H56V-14H8Z" fill="#dfe2ea"/><circle cx="15.0" cy="-21" r="3.4" fill="#8b90a0"/><circle data-do="phase" data-t="6000" data-a="900" data-b="5900" cx="15.0" cy="-21" r="3.4" fill="white"/><circle cx="23.5" cy="-21" r="3.4" fill="#8b90a0"/><circle data-do="phase" data-t="6000" data-a="1700" data-b="5900" cx="23.5" cy="-21" r="3.4" fill="white"/><circle cx="32.0" cy="-21" r="3.4" fill="#8b90a0"/><circle data-do="phase" data-t="6000" data-a="2500" data-b="5900" cx="32.0" cy="-21" r="3.4" fill="white"/><circle cx="40.5" cy="-21" r="3.4" fill="#8b90a0"/><circle data-do="phase" data-t="6000" data-a="3300" data-b="5900" cx="40.5" cy="-21" r="3.4" fill="white"/><circle cx="49.0" cy="-21" r="3.4" fill="#8b90a0"/><circle data-do="phase" data-t="6000" data-a="4100" data-b="5900" cx="49.0" cy="-21" r="3.4" fill="white"/><path d="M-54 0-40-2-30-5M-54 0-46 2M-30-5-24 0M-30-5-19-6" fill="none" stroke="#c3c7d0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-27" cy="-9" r="2.8" fill="#c3c7d0"/><path d="M-27-6H-8M-20-6V-1" fill="none" stroke="#8b90a0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle data-do="phase" data-t="6000" data-a="850" data-b="1000" cx="-5" cy="-6" r="2" fill="#f6cf9a"/><circle data-do="phase" data-t="6000" data-a="1650" data-b="1800" cx="-5" cy="-6" r="2" fill="#f6cf9a"/><circle data-do="phase" data-t="6000" data-a="2450" data-b="2600" cx="-5" cy="-6" r="2" fill="#f6cf9a"/><circle data-do="phase" data-t="6000" data-a="3250" data-b="3400" cx="-5" cy="-6" r="2" fill="#f6cf9a"/><circle data-do="phase" data-t="6000" data-a="4050" data-b="4200" cx="-5" cy="-6" r="2" fill="#f6cf9a"/><path d="M-60 2H62" fill="none" stroke="#c3c7d0" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  rules:{
    biathlon:{half:80}
  }
});
motif("Biergarten mit Lichterkette",{
  things:{
    biergarten:"<path d=\"M-66 1V-26M66 1V-26\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"3.4\"/><circle cx=\"-66\" cy=\"-36\" r=\"16\" fill=\"#a9cdb8\"/><circle cx=\"66\" cy=\"-36\" r=\"16\" fill=\"#a9cdb8\"/><path d=\"M-50-34Q0-20 50-34\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/><circle cx=\"-30\" cy=\"-29\" r=\"2.6\" fill=\"#fbe6b8\"/><circle cx=\"-10\" cy=\"-26\" r=\"2.6\" fill=\"#fbe6b8\"/><circle cx=\"10\" cy=\"-26\" r=\"2.6\" fill=\"#fbe6b8\"/><circle cx=\"30\" cy=\"-29\" r=\"2.6\" fill=\"#fbe6b8\"/><path d=\"M-40-10H-10M-34-10V1M-16-10V1M10-10H40M16-10V1M34-10V1\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2.2\"/>"
  },
  rules:{
    biergarten:{half:92}
  }
});
motif('Werbeplakat',{
  things:{
    billboard:'<path d="M-16 1V-17M16 1V-17" stroke="#c3c7d0" stroke-width="2.4"/><path d="M-24-47H24V-17H-24Z" fill="white" stroke="#c3c7d0" stroke-width="2" stroke-linejoin="round"/>'
  },
  rules:{
    billboard:{half:32}
  }
});
motif('Birken',{
  things:{
    birches:'<g transform="scale(1 0.94)"><g transform="translate(-15 0) scale(0.85)"><path d="M-2 1-1-48H1L2 1Z" fill="white" stroke="#c3c7d0" stroke-width="1.6"/><path d="M-2-6h2M0-13h2M-2-21h2M0-28h2" stroke="#c3c7d0" stroke-width="2"/><path d="M0-60Q11-49 8-38 11-31 4-29 0-33-4-26-11-29-8-38-11-49 0-60Z" fill="#dfe2ea" fill-opacity=".9"/></g><g transform="translate(2 0) scale(1)"><path d="M-2 1-1-48H1L2 1Z" fill="white" stroke="#c3c7d0" stroke-width="1.6"/><path d="M-2-6h2M0-13h2M-2-21h2M0-28h2" stroke="#c3c7d0" stroke-width="2"/><path d="M0-60Q11-49 8-38 11-31 4-29 0-33-4-26-11-29-8-38-11-49 0-60Z" fill="#dfe2ea" fill-opacity=".9"/></g><g transform="translate(17 0) scale(0.75)"><path d="M-2 1-1-48H1L2 1Z" fill="white" stroke="#c3c7d0" stroke-width="1.6"/><path d="M-2-6h2M0-13h2M-2-21h2M0-28h2" stroke="#c3c7d0" stroke-width="2"/><path d="M0-60Q11-49 8-38 11-31 4-29 0-33-4-26-11-29-8-38-11-49 0-60Z" fill="#dfe2ea" fill-opacity=".9"/></g></g>'
  }
});
motif('Sonnwendfeuer',{
  things:{
    bonfire:'<path d="M-70 1Q-30-6 0-5T70 1Z" fill="#dfe2ea"/><path d="M-13-3 5-22M13-3-5-22M-7-3 1-24M7-3-1-24M-15-4H15" fill="none" stroke="#c3c7d0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path data-do="blaze" data-x="0" data-y="-8" d="M-10-8Q-15-19-7-27-6-21-3-23-6-34 2-43 1-34 7-30 9-27 8-22 14-16 9-8Z" fill="#f6cf9a"/><path data-do="blaze" data-x="0" data-y="-8" data-p="1.7" d="M-5-8Q-8-15-3-20-1-24 1-27 1-21 4-18 7-13 4-8Z" fill="#fbe6b8"/><circle data-do="pulse" data-p="0" cx="-9" cy="-42" r="1.3" fill="#f6cf9a"/><circle data-do="pulse" data-p="0.4" cx="9" cy="-46" r="1.3" fill="#f6cf9a"/><circle data-do="pulse" data-p="0.7" cx="1" cy="-52" r="1.3" fill="#f6cf9a"/><g transform="translate(-64 -1)"><path d="M-2 0 0-5 2 0M0-5V-9.0M-3.5-13 0-9 3.5-13" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-11.0" r="2.2" fill="#c3c7d0"/></g><g transform="translate(-56 -2)"><path d="M-2 0 0-5 2 0M0-5V-10.5M-3-6 0-9 3-6" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-12.5" r="2.2" fill="#c3c7d0"/></g><g transform="translate(-47 -1)"><path d="M-2 0 0-5 2 0M0-5V-12.0M-3-6 0-9 3-6" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-14.0" r="2.2" fill="#c3c7d0"/></g><g transform="translate(-39 -2)"><path d="M-2 0 0-5 2 0M0-5V-9.0M-3.5-13 0-9 3.5-13" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-11.0" r="2.2" fill="#c3c7d0"/></g><g transform="translate(-30 -1)"><path d="M-2 0 0-5 2 0M0-5V-10.5M-3-6 0-9 3-6" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-12.5" r="2.2" fill="#c3c7d0"/></g><g transform="translate(-22 -2)"><path d="M-2 0 0-5 2 0M0-5V-12.0M-3-6 0-9 3-6" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-14.0" r="2.2" fill="#c3c7d0"/></g><g transform="translate(22 -1)"><path d="M-2 0 0-5 2 0M0-5V-9.0M-3.5-13 0-9 3.5-13" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-11.0" r="2.2" fill="#c3c7d0"/></g><g transform="translate(31 -2)"><path d="M-2 0 0-5 2 0M0-5V-10.5M-3-6 0-9 3-6" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-12.5" r="2.2" fill="#c3c7d0"/></g><g transform="translate(39 -1)"><path d="M-2 0 0-5 2 0M0-5V-12.0M-3-6 0-9 3-6" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-14.0" r="2.2" fill="#c3c7d0"/></g><g transform="translate(48 -2)"><path d="M-2 0 0-5 2 0M0-5V-9.0M-3.5-13 0-9 3.5-13" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-11.0" r="2.2" fill="#c3c7d0"/></g><g transform="translate(57 -1)"><path d="M-2 0 0-5 2 0M0-5V-10.5M-3-6 0-9 3-6" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-12.5" r="2.2" fill="#c3c7d0"/></g><g transform="translate(65 -2)"><path d="M-2 0 0-5 2 0M0-5V-12.0M-3-6 0-9 3-6" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-14.0" r="2.2" fill="#c3c7d0"/></g>'
  },
  rules:{
    bonfire:{half:72}
  }
});
motif("Botanischer Garten",{
  things:{
    botanischerGarten:"<path d=\"M-86 1V-20Q-86-34-66-34H-36V1Z\" fill=\"#cfd8f7\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><path d=\"M36 1V-34H66Q86-34 86-20V1Z\" fill=\"#cfd8f7\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><path d=\"M-38 1V-24Q-38-54 0-54Q38-54 38-24V1Z\" fill=\"#e3eee9\" stroke=\"#8b90a0\" stroke-width=\"1.6\"/><path d=\"M-38-24H38M0-54V1M-20-48V1M20-48V1\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/><path d=\"M-14 1V-18M14 1V-20\" fill=\"none\" stroke=\"#a9cdb8\" stroke-width=\"2.2\"/>"
  },
  rules:{
    botanischerGarten:{half:94}
  }
});
motif('Brauerei',{
  things:{
    brewery:'<path d="M-60 1V-26H-14V1ZM-14 1V-40H26V1Z" fill="#dfe2ea"/><path d="M-64-26-37-38-10-26ZM-18-40 6-52 30-40Z" fill="#c3c7d0"/><path d="M34 1V-50H42V1Z" fill="#c3c7d0"/><circle data-do="pulse" data-p="0" cx="40" cy="-54" r="3" fill="#dfe2ea"/><circle data-do="pulse" data-p="0.4" cx="46" cy="-57" r="4" fill="#dfe2ea"/><path d="M-8-6V-18Q-8-26 0-26T8-18V-6Z" fill="#e8cfb8"/><path d="M0-26V-33H14V-10" fill="none" stroke="#e8cfb8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-52-20H-44V-10H-52ZM-36-20H-28V-10H-36Z" fill="white"/><path d="M48-3H64V1H48ZM50-13H62V-3H50Z" fill="#c3c7d0"/><path d="M-33-34H-27V-27H-33Z" fill="white"/><path d="M50-13H62M50-8H62" fill="none" stroke="white" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12-24H22V-12H12Z" fill="#fbe6b8"/><path d="M11-27H23V-23H11Z" fill="white"/><path d="M22-21H26V-15H22" fill="none" stroke="#fbe6b8" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  rules:{
    brewery:{half:68}
  }
});
motif('Ginster',{
  things:{
    broom:'<path d="M-3 1Q-14-12-20-20M0 1Q-5-16-7-27M2 1Q4-16 6-29M4 1Q14-12 20-21M-2 1Q-20-5-26-9M4 1Q20-5 27-10" fill="none" stroke="#dfe2ea" stroke-width="4" stroke-linecap="round"/><circle cx="-20" cy="-21" r="2.6" fill="#c3c7d0"/><circle cx="-7" cy="-28" r="2.6" fill="#c3c7d0"/><circle cx="6" cy="-30" r="2.6" fill="#c3c7d0"/><circle cx="20" cy="-22" r="2.6" fill="#c3c7d0"/><circle cx="-26" cy="-10" r="2.6" fill="#c3c7d0"/><circle cx="27" cy="-11" r="2.6" fill="#c3c7d0"/>'
  }
});
motif("Buchhandlung",{
  things:{
    buchhandlung:"<path d=\"M-68 1V-36H68V1Z\" fill=\"#dfe2ea\"/><path d=\"M-72-36H72V-42H-72Z\" fill=\"#c3c7d0\"/><rect x=\"-54\" y=\"-24\" width=\"44\" height=\"18\" fill=\"white\"/><rect x=\"10\" y=\"-24\" width=\"44\" height=\"18\" fill=\"white\"/><path d=\"M-48-10V-20M-42-10V-22M-36-10V-19M-30-10V-21M-24-10V-20M16-10V-21M22-10V-19M28-10V-22M34-10V-20\" fill=\"none\" stroke=\"#cfd8f7\" stroke-width=\"3.2\"/><path d=\"M-10-42 0-46 10-42V-36L0-39-10-36Z\" fill=\"#fbe6b8\"/>"
  },
  rules:{
    buchhandlung:{half:78}
  }
});
motif('Busch',{
  things:{
    bush:'<path d="M-20 2q-3-13 8-14 3-9 13-6 9-3 11 6 10 2 7 14Z" fill="#dfe2ea"/>'
  }
});
motif('Kakteen',{
  things:{
    cactus:'<path d="M-46 1Q-20-5 4-3T48 1Z" fill="#dfe2ea" fill-opacity=".7"/><path d="M-6-4V-40M-6-15H-19V-28M-6-21H8V-35" fill="none" stroke="#dfe2ea" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8-4V-39M-4-4V-39M-19-19V-28M8-26V-35" stroke="white" stroke-width="1.3" stroke-linecap="round" stroke-dasharray="3 3"/><circle cx="-6" cy="-46.5" r="2.6" fill="#c3c7d0"/><ellipse cx="29" cy="-7" rx="10" ry="9" fill="#dfe2ea"/><path d="M23-13Q20-7 23-1M29-15V0M35-13Q38-7 35-1" fill="none" stroke="white" stroke-width="1.3" stroke-linecap="round"/><circle cx="26.5" cy="-17.5" r="2.2" fill="#c3c7d0"/><circle cx="31.5" cy="-17.5" r="2.2" fill="#c3c7d0"/><circle cx="29" cy="-19.5" r="2.2" fill="#c3c7d0"/>'
  },
  rules:{
    cactus:{half:48}
  }
});
motif('Zeltplatz',{
  things:{
    campsite:'<path d="M-78 1-62-22-46 1ZM-34 1-22-17-10 1ZM40 1 54-20 68 1Z" fill="#dfe2ea"/><path d="M-66 1-62-11-58 1ZM-25 1-22-8-19 1ZM50 1 54-10 58 1Z" fill="white"/><path d="M-4-4V-20Q-4-24 0-24H26Q32-24 33-18V-4Z" fill="#dfe2ea"/><path d="M2-19H11V-12H2ZM17-19H25V-4H17Z" fill="white"/><circle cx="13" cy="-3" r="4" fill="#c3c7d0"/><path d="M33-4H39M-42 1V-40" stroke="#c3c7d0" stroke-width="1.8"/><path d="M-42-40-28-36-42-31Z" fill="#c3c7d0"/><path d="M74 1V-14" stroke="#c3c7d0" stroke-width="2.4"/><circle cx="74" cy="-22" r="9" fill="#dfe2ea"/>'
  },
  rules:{
    campsite:{half:80}
  }
});
motif("Universität mit Uhrturm",{
  things:{
    campusUhrturm:"<path d=\"M-90 1V-26H90V1Z\" fill=\"#dfe2ea\"/><path d=\"M-16 1V-52H16V1ZM-20-52 0-60 20-52Z\" fill=\"#c3c7d0\"/><circle cx=\"0\" cy=\"-38\" r=\"6\" fill=\"white\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/><path d=\"M0-38V-42M0-38 3-36\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/><rect x=\"-76\" y=\"-18\" width=\"12\" height=\"10\" fill=\"white\"/><rect x=\"-54\" y=\"-18\" width=\"12\" height=\"10\" fill=\"white\"/><rect x=\"42\" y=\"-18\" width=\"12\" height=\"10\" fill=\"white\"/><rect x=\"64\" y=\"-18\" width=\"12\" height=\"10\" fill=\"white\"/>"
  },
  rules:{
    campusUhrturm:{half:96}
  }
});
motif("Canyon-Stufen",{
  things:{
    canyonStufen:"<path d=\"M-96 1-82-46H-38L-26-26H26L38-48H82L96 1Z\" fill=\"#f0dcc8\"/><path d=\"M-88-16H88M-84-30H-30M30-30H84\" fill=\"none\" stroke=\"#efd2d9\" stroke-width=\"3.2\"/>"
  },
  rules:{
    canyonStufen:{half:98}
  }
});
motif('Friedhof',{
  things:{
    cemetery:'<path d="M22 1V-22L35-33 48-22V1Z" fill="#dfe2ea"/><path d="M31-30V-44L35-52 39-44V-30Z" fill="#dfe2ea"/><path d="M35-52V-58M33-56H37" fill="none" stroke="#c3c7d0" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 1V-10a3 3 0 0 1 6 0V1Z" fill="white"/><path d="M-62 1Q-61-34-56-44-51-34-50 1ZM56 1Q57-30 61-38 65-30 66 1Z" fill="#dfe2ea"/><path d="M-46 1V-7a4 4 0 0 1 8 0V1Z" fill="#c3c7d0"/><path d="M-29 1V-14M-33-9H-25" fill="none" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M-21 1V-10a4 4 0 0 1 8 0V1Z" fill="#c3c7d0"/><path d="M-8 1 -7-16 -5-20 -3-16 -2 1Z" fill="#c3c7d0"/><path d="M8 1V-12M4-7H12" fill="none" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 1V-5a4 4 0 0 1 8 0V1Z" fill="#c3c7d0"/><path d="M-66 0H68" fill="none" stroke="#c3c7d0" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  rules:{
    cemetery:{half:68}
  }
});
// Where electric cars have a coffee.
motif('Ladepark',{
  things:{
    chargers:'<path d="M-76-41 72-47V-43L-76-37Z" fill="#c3c7d0"/><path d="M-62-38V0M58-43V0" fill="none" stroke="#c3c7d0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-58-42-54-38M-40-43-36-39M-22-44-18-40M-4-44 0-40M14-45 18-41M32-46 36-42M50-46 54-42" fill="none" stroke="white" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-49 1V-22H-43V1Z" fill="#c3c7d0"/><path d="M-45.2-20 -48-15H-46L-47-11 -43.6-16.5H-45.6Z" fill="white"/><circle data-do="pulse" data-p="0" cx="-46" cy="-25" r="1.8" fill="#8fcfa6"/><path d="M-11 1V-22H-5V1Z" fill="#c3c7d0"/><path d="M-7.2-20 -10-15H-8L-9-11 -5.6-16.5H-7.6Z" fill="white"/><circle data-do="pulse" data-p="0.35" cx="-8" cy="-25" r="1.8" fill="#8fcfa6"/><path d="M27 1V-22H33V1Z" fill="#c3c7d0"/><path d="M30.8-20 28-15H30L29-11 32.4-16.5H30.4Z" fill="white"/><circle data-do="pulse" data-p="0.7" cx="30" cy="-25" r="1.8" fill="#8fcfa6"/><path d="M-43-14Q-39-3-37-8M-5-14Q-1-3 1-8" fill="none" stroke="#c3c7d0" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(-23 0)"><path d="M-15-3V-9Q-15-11-12-11L-8-17H5L10-11 14-10Q16-9 16-6V-3Z" fill="#c3c7d0"/><path d="M-6-11-4-15H3L6-11Z" fill="white"/><circle cx="-8" cy="-2.5" r="3" fill="#8b90a0"/><circle cx="9" cy="-2.5" r="3" fill="#8b90a0"/></g><g transform="translate(15 0)"><path d="M-15-3V-9Q-15-11-12-11L-8-17H5L10-11 14-10Q16-9 16-6V-3Z" fill="#dfe2ea"/><path d="M-6-11-4-15H3L6-11Z" fill="white"/><circle cx="-8" cy="-2.5" r="3" fill="#8b90a0"/><circle cx="9" cy="-2.5" r="3" fill="#8b90a0"/></g><path d="M-74 1H72" fill="none" stroke="#c3c7d0" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  rules:{
    chargers:{half:80}
  }
});
motif('Wolke',{
  things:{
    cloud:'<path d="M-24-38a7 7 0 0 1 1-14 10 10 0 0 1 18-3 9 9 0 0 1 16 3 7 7 0 0 1 3 14Z" fill="#dfe2ea" fill-opacity=".8"/>'
  }
});
motif("Containerhafen",{
  things:{
    containerhafen:"<rect x=\"-86\" y=\"-12\" width=\"24\" height=\"13\" fill=\"#cfd8f7\"/><rect x=\"-60\" y=\"-12\" width=\"24\" height=\"13\" fill=\"#efd2d9\"/><rect x=\"-74\" y=\"-25\" width=\"24\" height=\"13\" fill=\"#fbe6b8\"/><path d=\"M-24 1V-46H-6V1M-36-38H22M-24-46 18-38\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><path d=\"M36 1V-46H54V1M24-38H82M36-46 78-38\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><path d=\"M58-12H92L86 1H62Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    containerhafen:{half:98}
  }
});
motif('Häuschen',{
  things:{
    cottage:'<path d="M-20 1V-20H-24L0-40 24-20H20V1ZM9-37V-45H15V-32Z" fill="#dfe2ea"/><path d="M-13-15H-4V-6H-13ZM5 1V-14H13V1Z" fill="white"/>'
  }
});
motif('Baukran',{
  things:{
    crane:'<g transform="scale(1 0.92)"><path d="M-56 1V-30H-30V1ZM-6 1V-22H-2V-30H2V-22H12V-30H16V-22H26V-30H30V1ZM34 1V-42H56V1Z" fill="#dfe2ea"/><path d="M-52 -27h3v4h-3ZM-45 -27h3v4h-3ZM-38 -27h3v4h-3ZM-52 -19h3v4h-3ZM-45 -19h3v4h-3ZM-38 -19h3v4h-3ZM-52 -11h3v4h-3ZM-45 -11h3v4h-3ZM-38 -11h3v4h-3ZM0 -17h5v5h-5ZM8 -17h5v5h-5ZM16 -17h5v5h-5ZM0 -8h5v5h-5ZM8 -8h5v5h-5ZM16 -8h5v5h-5ZM38 -39h3v4h-3ZM44 -39h3v4h-3ZM50 -39h3v4h-3ZM38 -32h3v4h-3ZM44 -32h3v4h-3ZM50 -32h3v4h-3ZM38 -25h3v4h-3ZM44 -25h3v4h-3ZM50 -25h3v4h-3ZM38 -18h3v4h-3ZM44 -18h3v4h-3ZM50 -18h3v4h-3ZM38 -11h3v4h-3ZM44 -11h3v4h-3ZM50 -11h3v4h-3Z" fill="white"/><path d="M-20 1V-60M-28-54H26M-20-60 14-54M-20-60-28-54M-23 1V-54M-23-44-20-36-23-28-20-20-23-12M18-54V-40" fill="none" stroke="#dfe2ea" stroke-width="2.2"/><path d="M14-40H22V-35H14Z" fill="#c3c7d0"/></g>'
  }
});
motif("Dachdecker",{
  things:{
    dachdecker:"<path d=\"M-54 1V-28H46V1Z\" fill=\"#dfe2ea\"/><path d=\"M-60-28-4-50 52-28Z\" fill=\"#c3c7d0\"/><path d=\"M-40-20h10v8h-10ZM-10-20h10v8h-10ZM20-20h10v8H20Z\" fill=\"white\"/><path d=\"M56 1 40-34M64 1 48-34M54-6H62M50-14H58M46-22H54\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\"/><circle cx=\"14\" cy=\"-49\" r=\"3\" fill=\"#8b90a0\"/><path d=\"M14-46V-38M14-43 22-40M14-38 10-34M14-38 18-34\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\" stroke-linecap=\"round\"/>"
  },
  rules:{
    dachdecker:{half:84}
  }
});
motif("Datencenter",{
  things:{
    datencenter:"<path d=\"M-86 1V-36H86V1Z\" fill=\"#dfe2ea\"/><path d=\"M-86-36H86V-40H-86Z\" fill=\"#8b90a0\"/><path d=\"M-74-40V-48H-56V-40ZM-42-40V-48H-24V-40ZM24-40V-48H42V-40ZM56-40V-48H74V-40Z\" fill=\"#c3c7d0\"/><path d=\"M-72-28H-30V-6H-72ZM-20-28H22V-6H-20ZM32-28H74V-6H32Z\" fill=\"#c3c7d0\"/><circle data-do=\"pulse\" data-p=\"0\" cx=\"-64\" cy=\"-22\" r=\"1.8\" fill=\"#8fcfa6\"/><circle data-do=\"pulse\" data-p=\"0.3\" cx=\"-12\" cy=\"-22\" r=\"1.8\" fill=\"#8fcfa6\"/><circle data-do=\"pulse\" data-p=\"0.6\" cx=\"40\" cy=\"-22\" r=\"1.8\" fill=\"#8fcfa6\"/>"
  },
  rules:{
    datencenter:{half:90}
  }
});
motif("Deich am Meer",{
  things:{
    deich:"<path d=\"M-90 1V-6H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-90 1-56-24H40L76 1Z\" fill=\"#dfe2ea\"/><path d=\"M-56-24H40\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><ellipse cx=\"-30\" cy=\"-27\" rx=\"5.5\" ry=\"3.5\" fill=\"white\" stroke=\"#c3c7d0\" stroke-width=\"1.2\"/><ellipse cx=\"-12\" cy=\"-27\" rx=\"5.5\" ry=\"3.5\" fill=\"white\" stroke=\"#c3c7d0\" stroke-width=\"1.2\"/><ellipse cx=\"10\" cy=\"-27\" rx=\"5.5\" ry=\"3.5\" fill=\"white\" stroke=\"#c3c7d0\" stroke-width=\"1.2\"/><path d=\"M62-6 66-46H74L78-6Z\" fill=\"#c3c7d0\"/><path d=\"M65-46H75V-52H65ZM64-52 70-57 76-52Z\" fill=\"#8b90a0\"/>"
  },
  rules:{
    deich:{half:92}
  }
});
motif("Delfine mit Tricks",{
  things:{
    delfine:"<path d=\"M-88 1V-6Q-66-10-44-6T0-6 44-6 88-6V1Z\" fill=\"#cfd8f7\"/><circle cx=\"0\" cy=\"-30\" r=\"10\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><g data-do=\"bob\"><path d=\"M-48-10Q-34-34-14-14-24-22-36-16-42-12-48-10Z\" fill=\"#8b90a0\"/><path d=\"M-14-22Q0-40 16-24 6-30-6-26Z\" fill=\"#8b90a0\"/><path d=\"M24-12Q40-34 58-12 46-22 34-16Z\" fill=\"#c3c7d0\"/></g>"
  },
  rules:{
    delfine:{half:90}
  }
});
motif("Dolomiten",{
  things:{
    dolomiten:"<path d=\"M-96 1-74-38-60-24-42-56-24-30-6-58 14-26 34-54 52-28 70-46 96 1Z\" fill=\"#dfe2ea\"/><path d=\"M-42-56-32-32-24-30Z M-6-58 4-30 14-26Z M34-54 44-30 52-28Z\" fill=\"#c3c7d0\"/><path d=\"M-74-38-66-26-60-24Z M70-46 78-22 96 1Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    dolomiten:{half:98}
  }
});
motif('Kuppelbau',{
  things:{
    dome:'<g transform="scale(1 0.93)"><path d="M-56 1V-22H-28V1ZM-26 1V-26H26V1ZM-18-27Q-18-46 0-47 18-46 18-27ZM28 1V-46L34-60 40-46V1ZM42 1V-30H56V1Z" fill="#dfe2ea"/><path d="M-52 -19h3v4h-3ZM-45 -19h3v4h-3ZM-38 -19h3v4h-3ZM-52 -11h3v4h-3ZM-45 -11h3v4h-3ZM-38 -11h3v4h-3ZM-20 1V-14Q-16-19-12-14V1ZM-4 1V-16Q0-22 4-16V1ZM12 1V-14Q16-19 20-14V1ZM45 -27h3v4h-3ZM51 -27h3v4h-3ZM45 -19h3v4h-3ZM51 -19h3v4h-3ZM45 -11h3v4h-3ZM51 -11h3v4h-3ZM32-40h4v6h-4Z" fill="white"/><path d="M0-47V-55M-3-52H3" stroke="#dfe2ea" stroke-width="2.2"/></g>'
  }
});
motif('Dorfanger mit Linde',{
  things:{
    dorfAnger:'<path d="M-84 1Q0-10 84 1Z" fill="#e2efe0"/><circle cx="0" cy="-32" r="18" fill="#cfe2ca"/><circle cx="-12" cy="-26" r="11" fill="#d8e8d4"/><circle cx="12" cy="-26" r="11" fill="#d8e8d4"/><path d="M0-14V1" stroke="#c3c7d0" stroke-width="3.6"/><path d="M-76 1V-18L-58-30L-40-18V1Z" fill="#ece8e0"/><path d="M40 1V-18L58-30L76-18V1Z" fill="#ece8e0"/>'
  },
  rules:{
    dorfAnger:{half:88}
  }
});
motif('Fränkische Fachwerkzeile',{
  things:{
    dorfFachwerk:'<path d="M-84 1V-28L-62-44L-40-28V1Z" fill="#f3ece2"/><path d="M-40 1V-32L-14-48L12-32V1Z" fill="#efe5d8"/><path d="M12 1V-26L36-40L60-26V1Z" fill="#f3ece2"/><path d="M60 1V-22L74-32L88-22V1Z" fill="#ebe3d7"/><path d="M-84-16H-40M-62-28V1M-40-18H12M-14-32V1M12-14H60M36-26V1" stroke="#d0bfa9" stroke-width="1.6"/><path d="M-86-27L-62-46L-38-27M-42-31L-14-50L14-31M10-25L36-42L62-25" fill="none" stroke="#d9b2a4" stroke-width="3"/>'
  },
  rules:{
    dorfFachwerk:{half:92}
  }
});
motif('Dorfkirche im Grünen',{
  things:{
    dorfKirchturm:'<path d="M-86 1Q-20-12 40-10T86 1Z" fill="#e1ede0"/><rect x="-44" y="-22" width="44" height="23" fill="#edf0f5"/><path d="M-46-22L-22-34L2-22Z" fill="#dab9ae"/><rect x="0" y="-42" width="16" height="43" fill="#e4e8f0"/><path d="M-2-42L8-56L18-42Z" fill="#c9d7ce"/><circle cx="8" cy="-32" r="3" fill="#ffffff"/><circle cx="-66" cy="-18" r="11" fill="#d3e3ce"/><circle cx="42" cy="-20" r="12" fill="#d3e3ce"/><circle cx="64" cy="-16" r="10" fill="#d3e3ce"/>'
  },
  rules:{
    dorfKirchturm:{half:90}
  }
});
motif('Grundschule mit Pausenhof',{
  things:{
    dorfSchule:'<rect x="-78" y="-30" width="96" height="31" fill="#eef0f6"/><path d="M-82-30L-30-44L22-30Z" fill="#ddb9ad"/><rect x="-68" y="-22" width="12" height="10" fill="#d4e2f4"/><rect x="-48" y="-22" width="12" height="10" fill="#d4e2f4"/><rect x="-28" y="-22" width="12" height="10" fill="#d4e2f4"/><rect x="-8" y="-22" width="12" height="10" fill="#d4e2f4"/><path d="M44 1V-24M44-24H58M58-24V-18" fill="none" stroke="#c3c7d0" stroke-width="2"/><circle cx="72" cy="-16" r="10" fill="#d3e3ce"/>'
  },
  rules:{
    dorfSchule:{half:92}
  }
});
motif("Dorfbäckerei",{
  things:{
    dorfbaeckerei:"<path d=\"M-70 1V-28H70V1Z\" fill=\"#dfe2ea\"/><path d=\"M-74-28 0-48 74-28Z\" fill=\"#f0dcc8\"/><rect x=\"-54\" y=\"-18\" width=\"28\" height=\"12\" fill=\"white\"/><rect x=\"26\" y=\"-18\" width=\"28\" height=\"12\" fill=\"white\"/><rect x=\"-10\" y=\"-20\" width=\"20\" height=\"21\" fill=\"#c3c7d0\"/><path d=\"M-10-34Q0-44 10-34Q5-28 0-32Q-5-28-10-34Z\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>"
  },
  rules:{
    dorfbaeckerei:{half:78}
  }
});
motif("Drei Flaggen",{
  things:{
    dreiFlaggen:"<path d=\"M-40 1V-52M0 1V-56M40 1V-52\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\" stroke-linecap=\"round\"/><g data-do=\"bob\"><path d=\"M-40-52Q-28-55-18-50V-40Q-28-45-40-42Z\" fill=\"#c3c7d0\"/><path d=\"M0-56Q12-59 22-54V-44Q12-49 0-46Z\" fill=\"#8b90a0\"/><path d=\"M40-52Q52-55 62-50V-40Q52-45 40-42Z\" fill=\"#dfe2ea\" stroke=\"#c3c7d0\" stroke-width=\"1\"/></g>"
  },
  rules:{
    dreiFlaggen:{half:64}
  }
});
motif("Eisdiele mit Markise",{
  things:{
    eisdieleHaus:"<path d=\"M-70 1V-32H70V1Z\" fill=\"#dfe2ea\"/><path d=\"M-72-24H72L66-16H-66Z\" fill=\"#efd2d9\"/><path d=\"M-52-24V-16M-28-24V-16M-4-24V-16M20-24V-16M44-24V-16\" fill=\"none\" stroke=\"white\" stroke-width=\"4\"/><rect x=\"-52\" y=\"-14\" width=\"32\" height=\"10\" fill=\"white\"/><rect x=\"20\" y=\"-14\" width=\"32\" height=\"10\" fill=\"white\"/><path d=\"M-6-32 0-46 6-32Z\" fill=\"#f0dcc8\"/><circle cx=\"0\" cy=\"-48\" r=\"5.5\" fill=\"#efd2d9\"/>"
  },
  rules:{
    eisdieleHaus:{half:78}
  }
});
motif("Eisenbahn-Viadukt",{
  things:{
    eisenbahnViadukt:"<path d=\"M-96 1V-36H96V1H76V-18Q64-30 52-18V1H30V-18Q18-30 6-18V1H-16V-18Q-28-30-40-18V1H-62V-18Q-74-30-86-18V1Z\" fill=\"#dfe2ea\"/><path d=\"M-96-36H96\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><rect x=\"-46\" y=\"-44\" width=\"22\" height=\"7\" rx=\"1.5\" fill=\"#c3c7d0\"/><rect x=\"-20\" y=\"-44\" width=\"22\" height=\"7\" rx=\"1.5\" fill=\"#c3c7d0\"/><rect x=\"6\" y=\"-44\" width=\"22\" height=\"7\" rx=\"1.5\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    eisenbahnViadukt:{half:98}
  }
});
motif("Erdbeerfeld",{
  things:{
    erdbeerfeld:"<path d=\"M-90 1H90V-8H-90Z\" fill=\"#e3eee9\"/><circle cx=\"-74\" cy=\"-5\" r=\"3\" fill=\"#efd2d9\"/><circle cx=\"-54\" cy=\"-6\" r=\"3\" fill=\"#efd2d9\"/><circle cx=\"-34\" cy=\"-4\" r=\"3\" fill=\"#efd2d9\"/><circle cx=\"-14\" cy=\"-6\" r=\"3\" fill=\"#efd2d9\"/><circle cx=\"6\" cy=\"-5\" r=\"3\" fill=\"#efd2d9\"/><circle cx=\"26\" cy=\"-6\" r=\"3\" fill=\"#efd2d9\"/><path d=\"M48 1V-24H82V1Z\" fill=\"#dfe2ea\"/><path d=\"M44-24 65-38 86-24Z\" fill=\"#efd2d9\"/><rect x=\"58\" y=\"-16\" width=\"14\" height=\"10\" fill=\"white\"/>"
  },
  rules:{
    erdbeerfeld:{half:92}
  }
});
motif("Esel-Gnadenhof",{
  things:{
    eselhof:"<path d=\"M-84-10H84M-78 1V-16M-26 1V-16M26 1V-16M78 1V-16\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.8\"/><g transform=\"translate(-44 0)\"><path d=\"M-6-10V1M6-10V1\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.2\"/><rect x=\"-8\" y=\"-18\" width=\"16\" height=\"8\" rx=\"2\" fill=\"#c3c7d0\"/><path d=\"M7-16 12-24M10-24 9-31M13-24 15-31\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></g><g transform=\"translate(24 0)\"><path d=\"M-6-10V1M6-10V1\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.2\"/><rect x=\"-8\" y=\"-18\" width=\"16\" height=\"8\" rx=\"2\" fill=\"#c3c7d0\"/><path d=\"M-7-16-12-24M-10-24-9-31M-13-24-15-31\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    eselhof:{half:90}
  }
});
motif("Fachwerk-Altstadt",{
  things:{
    fachwerkStadt:"<path d=\"M-88 1V-28L-68-46-48-28V1Z\" fill=\"#dfe2ea\"/><path d=\"M-46 1V-32L-22-52 2-32V1Z\" fill=\"#f0dcc8\"/><path d=\"M4 1V-28L26-48 48-28V1Z\" fill=\"#dfe2ea\"/><path d=\"M50 1V-30L70-46 90-30V1Z\" fill=\"#fbe6b8\"/><path d=\"M-88-28H-48M-88-14H-48M-68-46V1M-46-32H2M-46-16H2M-22-52V1M-46-32-22-16M2-32-22-16M4-28H48M4-14H48M26-48V1M50-30H90M50-15H90M70-46V1\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/>"
  },
  rules:{
    fachwerkStadt:{half:94}
  }
});
motif('Fabrik',{
  things:{
    factory:'<path d="M-66 1V-20L-50-30V-20L-34-30V-20L-18-30V-20L-2-30V1ZM4 1V-18H62V1ZM12-18V-46H20V-18ZM30-18V-40H38V-18Z" fill="#dfe2ea"/><path d="M12-42H20M30-36H38" stroke="#c3c7d0" stroke-width="2.6"/><path d="M-58-13H-48V-6H-58ZM-42-13H-32V-6H-42ZM-26-13H-16V-6H-26ZM12-11H20V-5H12ZM27-11H35V-5H27ZM42-11H54V1H42Z" fill="white"/><g data-do="drift" fill="#dfe2ea" fill-opacity=".7"><circle cx="19" cy="-50" r="4.5"/><circle cx="27" cy="-54" r="5.5"/><circle cx="37" cy="-44" r="4.5"/><circle cx="45" cy="-48" r="5.5"/></g>'
  },
  rules:{
    factory:{half:70}
  }
});
motif("Fahrradladen",{
  things:{
    fahrradladen:"<path d=\"M-74 1V-28H74V1Z\" fill=\"#dfe2ea\"/><rect x=\"-58\" y=\"-20\" width=\"50\" height=\"14\" fill=\"white\"/><rect x=\"8\" y=\"-20\" width=\"50\" height=\"14\" fill=\"white\"/><circle cx=\"-18\" cy=\"-38\" r=\"8\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><circle cx=\"18\" cy=\"-38\" r=\"8\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><path d=\"M-18-38-4-48H12L18-38M-4-48 2-38H-18\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/>"
  },
  rules:{
    fahrradladen:{half:82}
  }
});
// Four of them, from close by to far away.
motif('Fallschirmspringen-Gruppe',{
  things:{
    fallschirmGruppe:'<g data-do="bob"><g transform="translate(-54 -26) scale(1.15)"><path d="M-14-18Q0-34 14-18Z" fill="#c3c7d0" stroke="#8b90a0" stroke-width="1"/><path d="M-14-18 0 0 14-18M-5-18 0 0 5-18" fill="none" stroke="#8b90a0" stroke-width="1"/><circle cy="2" r="2.4" fill="#8b90a0"/><path d="M0 4V9L-2 14M0 9 2 14" fill="none" stroke="#8b90a0" stroke-width="1.8" stroke-linecap="round"/></g><g transform="translate(-14 -42) scale(0.5)"><path d="M-14-18Q0-34 14-18Z" fill="#dfe2ea" stroke="#c3c7d0" stroke-width="1"/><path d="M-14-18 0 0 14-18M-5-18 0 0 5-18" fill="none" stroke="#8b90a0" stroke-width="1"/><circle cy="2" r="2.4" fill="#8b90a0"/><path d="M0 4V9L-2 14M0 9 2 14" fill="none" stroke="#8b90a0" stroke-width="1.8" stroke-linecap="round"/></g><g transform="translate(22 -32) scale(0.8)"><path d="M-14-18Q0-34 14-18Z" fill="#c3c7d0" stroke="#8b90a0" stroke-width="1"/><path d="M-14-18 0 0 14-18M-5-18 0 0 5-18" fill="none" stroke="#8b90a0" stroke-width="1"/><circle cy="2" r="2.4" fill="#8b90a0"/><path d="M0 4V9L-2 14M0 9 2 14" fill="none" stroke="#8b90a0" stroke-width="1.8" stroke-linecap="round"/></g><g transform="translate(56 -45) scale(0.38)"><path d="M-14-18Q0-34 14-18Z" fill="#dfe2ea" stroke="#c3c7d0" stroke-width="1"/><path d="M-14-18 0 0 14-18M-5-18 0 0 5-18" fill="none" stroke="#8b90a0" stroke-width="1"/><circle cy="2" r="2.4" fill="#8b90a0"/><path d="M0 4V9L-2 14M0 9 2 14" fill="none" stroke="#8b90a0" stroke-width="1.8" stroke-linecap="round"/></g></g>'
  },
  rules:{
    fallschirmGruppe:{half:88}
  }
});
motif('Gepflügter Acker',{
  things:{
    feldGepfluegt:'<path d="M-86 1Q-42-14 0-12T86-8V1Z" fill="#eadfd4"/><path d="M-82-3Q-40-9 0-7T82-3M-76-7Q-36-13 4-11T76-7M-68-11Q-30-15 8-13T68-10" fill="none" stroke="#d3c4b5" stroke-width="1.8" stroke-linecap="round"/><circle cx="-62" cy="-22" r="9" fill="#d8e6d4"/><path d="M-62-13V-9" stroke="#c3c7d0" stroke-width="2"/>'
  },
  rules:{
    feldGepfluegt:{half:90}
  }
});
motif('Maisfeld am Hang',{
  things:{
    feldMais:'<path d="M-86 1Q-40-26 10-18T86-8V1Z" fill="#e2ebd8"/><path d="M-82 1V-22M-70 1V-24M-58 1V-25M-46 1V-26M-34 1V-25M-22 1V-24M-10 1V-23M2 1V-22M14 1V-21M26 1V-20M38 1V-19M50 1V-18M62 1V-17M74 1V-16" stroke="#c8d9bd" stroke-width="2.2" stroke-linecap="round"/><path d="M-70-15L-64-19M-46-17L-40-21M-22-16L-16-20M2-14L8-18M26-13L32-17M50-12L56-16" stroke="#e9dc9c" stroke-width="2" stroke-linecap="round"/>'
  },
  rules:{
    feldMais:{half:90}
  }
});
motif('Blühendes Rapsfeld',{
  things:{
    feldRaps:'<path d="M-88 1Q-36-22 20-16T88-10V1Z" fill="#dce8d6"/><path d="M-88 1V-14Q-30-20 24-14T88-12V1Z" fill="#f7eb9c" fill-opacity=".75"/><path d="M-78-9H-54M-42-12H-12M6-10H38M52-9H80" stroke="#ebd86e" stroke-width="2" stroke-linecap="round"/><circle cx="58" cy="-26" r="10" fill="#d6e3d2"/><path d="M58-16V-10" stroke="#c3c7d0" stroke-width="2"/>'
  },
  rules:{
    feldRaps:{half:92}
  }
});
motif('Weizenfeld mit Waldsaum',{
  things:{
    feldWeizen:'<path d="M-88 1Q-44-16 0-12T88-8V1Z" fill="#d8e6d4"/><path d="M-86 1V-14Q-42-18 0-14T86-14V1Z" fill="#f5e6bc"/><path d="M-76 1V-18M-62 1V-20M-48 1V-18M-34 1V-20M-20 1V-18M-6 1V-20M8 1V-18M22 1V-20M36 1V-18M50 1V-20M64 1V-18M76 1V-20" stroke="#e2cf98" stroke-width="1.4" stroke-linecap="round"/><circle cx="-64" cy="-26" r="10" fill="#d8e6d4"/><circle cx="-48" cy="-28" r="12" fill="#cddfc8"/><circle cx="-32" cy="-25" r="9" fill="#d8e6d4"/>'
  },
  rules:{
    feldWeizen:{half:92}
  }
});
motif("Fernsehturm auf Berg",{
  things:{
    fernsehturmBerg:"<path d=\"M-86 1Q0-30 86 1Z\" fill=\"#e3eee9\"/><path d=\"M-4-14L-1.5-58H1.5L4-14Z\" fill=\"#c3c7d0\"/><circle cx=\"0\" cy=\"-42\" r=\"6\" fill=\"#dfe2ea\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/>"
  },
  rules:{
    fernsehturmBerg:{half:90}
  }
});
motif('Musikfestival',{
  things:{
    festival:'<path d="M-18 1V-9H36V1Z" fill="#c3c7d0"/><path d="M-20 0V-46H38V0M-20-40H38M-14-46-8-40-2-46 4-40 10-46 16-40 22-46 28-40 34-46" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M-16-38H34V-10H-16Z" fill="#dfe2ea"/><path d="M-28 1V-26H-20V1ZM38 1V-26H46V1Z" fill="#c3c7d0"/><circle cx="-24" cy="-20" r="2.5" fill="white"/><circle cx="-24" cy="-12" r="2.5" fill="white"/><circle cx="42" cy="-20" r="2.5" fill="white"/><circle cx="42" cy="-12" r="2.5" fill="white"/><path data-do="pulse" data-p="0" d="M-6-39 -12-11H0Z" fill="#cfd8f7" fill-opacity=".7"/><path data-do="pulse" data-p="0.33" d="M9-39 3-11H15Z" fill="#f7d3e4" fill-opacity=".7"/><path data-do="pulse" data-p="0.66" d="M24-39 18-11H30Z" fill="#fbe6b8" fill-opacity=".7"/><g transform="translate(0 -9)"><path d="M-2 0 0-5 2 0M0-5V-12M-4-7 0-9 5-8" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-14" r="2.2" fill="#c3c7d0"/></g><g transform="translate(10 -9)"><path d="M-2 0 0-5 2 0M0-5V-13M-3.5-13 0-9 3.5-13" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-15" r="2.2" fill="#c3c7d0"/></g><g transform="translate(21 -9)"><path d="M-2 0 0-5 2 0M0-5V-12M-4-7 0-9 5-8" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-14" r="2.2" fill="#c3c7d0"/></g><path d="M-6-15 6-18M16-16 27-19" fill="none" stroke="#c3c7d0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(-82 1)"><path d="M-2 0 0-5 2 0M0-5V-9M-3.5-13 0-9 3.5-13" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-11" r="2.2" fill="#c3c7d0"/></g><g data-do="bob"><g transform="translate(-74 1)"><path d="M-2 0 0-5 2 0M0-5V-9M-3.5-13 0-9 3.5-13" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-11" r="2.2" fill="#c3c7d0"/></g></g><g data-do="bob"><g transform="translate(-66 1)"><path d="M-2 0 0-5 2 0M0-5V-10M-3-11 0-9 3.5-14" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-12" r="2.2" fill="#c3c7d0"/></g></g><g transform="translate(-58 1)"><path d="M-2 0 0-5 2 0M0-5V-9M-3.5-13 0-9 3.5-13" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-11" r="2.2" fill="#c3c7d0"/></g><g data-do="bob"><g transform="translate(-50 1)"><path d="M-2 0 0-5 2 0M0-5V-9M-3-11 0-9 3.5-14" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-11" r="2.2" fill="#c3c7d0"/></g></g><g data-do="bob"><g transform="translate(-42 1)"><path d="M-2 0 0-5 2 0M0-5V-10M-3.5-13 0-9 3.5-13" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-12" r="2.2" fill="#c3c7d0"/></g></g><g transform="translate(-34 1)"><path d="M-2 0 0-5 2 0M0-5V-9M-3.5-13 0-9 3.5-13" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-11" r="2.2" fill="#c3c7d0"/></g><g data-do="bob"><g transform="translate(-26 1)"><path d="M-2 0 0-5 2 0M0-5V-9M-3.5-13 0-9 3.5-13" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-11" r="2.2" fill="#c3c7d0"/></g></g><g transform="translate(44 1)"><path d="M-2 0 0-5 2 0M0-5V-8M-3.5-13 0-9 3.5-13" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-10" r="2.2" fill="#c3c7d0"/></g><g transform="translate(52 1)"><path d="M-2 0 0-5 2 0M0-5V-9M-3.5-13 0-9 3.5-13" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-11" r="2.2" fill="#c3c7d0"/></g><g transform="translate(60 1)"><path d="M-2 0 0-5 2 0M0-5V-10M-3.5-13 0-9 3.5-13" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-12" r="2.2" fill="#c3c7d0"/></g><g transform="translate(68 1)"><path d="M-2 0 0-5 2 0M0-5V-8M-3.5-13 0-9 3.5-13" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-10" r="2.2" fill="#c3c7d0"/></g><g transform="translate(76 1)"><path d="M-2 0 0-5 2 0M0-5V-9M-3.5-13 0-9 3.5-13" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-11" r="2.2" fill="#c3c7d0"/></g><g transform="translate(84 1)"><path d="M-2 0 0-5 2 0M0-5V-10M-3.5-13 0-9 3.5-13" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-12" r="2.2" fill="#c3c7d0"/></g>'
  },
  rules:{
    festival:{half:90}
  }
});
motif("Feuerwehrhaus mit Schlauchturm",{
  things:{
    feuerwehrhaus:"<path d=\"M-84 1V-28H40V1Z\" fill=\"#dfe2ea\"/><path d=\"M-74 1V-18H-46V1ZM-38 1V-18H-10V1ZM-2 1V-18H26V1Z\" fill=\"#efd2d9\"/><path d=\"M40 1V-54H68V1Z\" fill=\"#c3c7d0\"/><path d=\"M36-54 54-60 72-54Z\" fill=\"#8b90a0\"/><rect x=\"49\" y=\"-44\" width=\"10\" height=\"10\" fill=\"white\"/><rect x=\"49\" y=\"-28\" width=\"10\" height=\"10\" fill=\"white\"/>"
  },
  rules:{
    feuerwehrhaus:{half:92}
  }
});
motif('Felder',{
  things:{
    fields:'<path d="M-70 1Q-40-24-4-15T72 1Z" fill="#dfe2ea" fill-opacity=".7"/><path d="M-44-9Q-24-6-14 0M-20-15Q4-8 16 0M8-14Q30-7 44 0" fill="none" stroke="white" stroke-width="2"/>'
  },
  rules:{
    fields:{half:72}
  }
});
motif("Fitnesscenter",{
  things:{
    fitnesscenter:"<path d=\"M-82 1V-38H82V1Z\" fill=\"#dfe2ea\"/><path d=\"M-84-38H84V-44H-84Z\" fill=\"#8b90a0\"/><path d=\"M-74-32H74V-4H-74Z\" fill=\"white\"/><path d=\"M-56-8H-34M-36-8-32-20M-18-8H4M2-8 6-20\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M32-22H60M36-26V-18M56-26V-18\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><text x=\"0\" y=\"-46\" text-anchor=\"middle\" font-size=\"7.5\" font-weight=\"800\" fill=\"#8b90a0\">GYM</text>"
  },
  rules:{
    fitnesscenter:{half:88}
  }
});
motif("Fjord mit Wasserfall",{
  things:{
    fjordWasserfall:"<path d=\"M-94 1H94V-8H-94Z\" fill=\"#cfd8f7\"/><path d=\"M-94-8V-50L-46-44-26-8Z\" fill=\"#dfe2ea\"/><path d=\"M94-8V-54L36-46 16-8Z\" fill=\"#c3c7d0\"/><path d=\"M36-46H46L34-8H26Z\" fill=\"white\"/><path d=\"M24-8Q30-13 36-8\" fill=\"none\" stroke=\"white\" stroke-width=\"2.4\"/>"
  },
  rules:{
    fjordWasserfall:{half:96}
  }
});
motif("Flamingos in der Lagune",{
  things:{
    flamingos:"<ellipse cx=\"0\" cy=\"-3\" rx=\"84\" ry=\"6\" fill=\"#cfd8f7\"/><g transform=\"translate(-48 0)\"><path d=\"M0-4V-20\" fill=\"none\" stroke=\"#efd2d9\" stroke-width=\"1.6\"/><ellipse cx=\"0\" cy=\"-22\" rx=\"7\" ry=\"4.5\" fill=\"#efd2d9\"/><path d=\"M5-24Q10-34 4-36\" fill=\"none\" stroke=\"#efd2d9\" stroke-width=\"2\" stroke-linecap=\"round\"/></g><g transform=\"translate(-14 0)\"><path d=\"M0-4V-22\" fill=\"none\" stroke=\"#efd2d9\" stroke-width=\"1.6\"/><ellipse cx=\"0\" cy=\"-24\" rx=\"7.5\" ry=\"4.8\" fill=\"#efd2d9\"/><path d=\"M5-26Q11-36 5-38\" fill=\"none\" stroke=\"#efd2d9\" stroke-width=\"2\" stroke-linecap=\"round\"/></g><g transform=\"translate(22 0)\"><path d=\"M0-4V-19\" fill=\"none\" stroke=\"#efd2d9\" stroke-width=\"1.6\"/><ellipse cx=\"0\" cy=\"-21\" rx=\"7\" ry=\"4.5\" fill=\"#efd2d9\"/><path d=\"M-5-23Q-10-33-4-35\" fill=\"none\" stroke=\"#efd2d9\" stroke-width=\"2\" stroke-linecap=\"round\"/></g><g transform=\"translate(54 0)\"><path d=\"M0-4V-20\" fill=\"none\" stroke=\"#efd2d9\" stroke-width=\"1.6\"/><ellipse cx=\"0\" cy=\"-22\" rx=\"7\" ry=\"4.5\" fill=\"#efd2d9\"/><path d=\"M5-24Q10-33 4-35\" fill=\"none\" stroke=\"#efd2d9\" stroke-width=\"2\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    flamingos:{half:88}
  }
});
motif("Flughafen-Tower",{
  things:{
    flughafenTower:"<path d=\"M-86 1V-20H-10V1Z\" fill=\"#dfe2ea\"/><path d=\"M-76-12H-20\" fill=\"none\" stroke=\"white\" stroke-width=\"4\" stroke-dasharray=\"10 6\"/><path d=\"M12 1 18-36H34L40 1Z\" fill=\"#c3c7d0\"/><path d=\"M6-36 10-48H42L46-36Z\" fill=\"#cfd8f7\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><path d=\"M26-48V-56\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\"/><path d=\"M58-42 86-52 80-46 86-42 74-44Z\" fill=\"#8b90a0\"/>"
  },
  rules:{
    flughafenTower:{half:94}
  }
});
motif("Fähre am großen Fluss",{
  things:{
    flussfaehre:"<path d=\"M-90 1V-8H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-90-8Q-44-16 0-12 44-8 90-14V-8Z\" fill=\"#dfe2ea\"/><g data-do=\"drift\"><path d=\"M-40-8 40-8 32-1H-32Z\" fill=\"#8b90a0\"/><path d=\"M-24-8V-18H24V-8ZM-8-18V-28H8V-18Z\" fill=\"#c3c7d0\"/><path d=\"M-18-15h8v5h-8ZM10-15h8v5H10ZM-4-25h8v4h-8Z\" fill=\"white\"/></g>"
  },
  rules:{
    flussfaehre:{half:92}
  }
});
motif("Flussschleife",{
  things:{
    flussschleife:"<path d=\"M-96 1Q-44-34 0-28Q44-34 96 1Z\" fill=\"#a9cdb8\"/><path d=\"M-82 1Q-20-26 42-10Q70-2 30 1\" fill=\"none\" stroke=\"#cfd8f7\" stroke-width=\"9\" stroke-linecap=\"round\"/>"
  },
  rules:{
    flussschleife:{half:98}
  }
});
motif('Wald',{
  things:{
    forest:'<g transform="translate(-132 0) scale(0.62)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g><g transform="translate(-112 0) scale(0.85)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g><g transform="translate(-88 0) scale(0.98)"><path d="M0 1V-22" stroke="#c3c7d0" stroke-width="3" stroke-linecap="round"/><path d="M0-52q11 0 12 11 7 3 5 11-2 8-12 7H-6q-10 0-11-8 0-7 6-9 1-12 11-12Z" fill="#dfe2ea"/></g><g transform="translate(-66 0) scale(0.75)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g><g transform="translate(-46 0) scale(1)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g><g transform="translate(-24 0) scale(0.8)"><path d="M0 1V-22" stroke="#c3c7d0" stroke-width="3" stroke-linecap="round"/><path d="M0-52q11 0 12 11 7 3 5 11-2 8-12 7H-6q-10 0-11-8 0-7 6-9 1-12 11-12Z" fill="#dfe2ea"/></g><g transform="translate(-4 0) scale(0.95)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g><g transform="translate(18 0) scale(0.72)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g><g transform="translate(38 0) scale(1)"><path d="M0 1V-22" stroke="#c3c7d0" stroke-width="3" stroke-linecap="round"/><path d="M0-52q11 0 12 11 7 3 5 11-2 8-12 7H-6q-10 0-11-8 0-7 6-9 1-12 11-12Z" fill="#dfe2ea"/></g><g transform="translate(62 0) scale(0.9)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g><g transform="translate(82 0) scale(0.7)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g><g transform="translate(100 0) scale(0.96)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g><g transform="translate(124 0) scale(0.75)"><path d="M0 1V-22" stroke="#c3c7d0" stroke-width="3" stroke-linecap="round"/><path d="M0-52q11 0 12 11 7 3 5 11-2 8-12 7H-6q-10 0-11-8 0-7 6-9 1-12 11-12Z" fill="#dfe2ea"/></g><g transform="translate(140 0) scale(0.55)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g><path d="M-150 1Q-130-7-110-3T-70-4-30-3 10-4 50-3 90-4 130-3L150 1Z" fill="#c3c7d0"/>'
  },
  rules:{
    forest:{half:150}
  }
});
motif("Freibad mit Sprungturm",{
  things:{
    freibadTurm:"<path d=\"M-86 1H86V-7H-86Z\" fill=\"#cfd8f7\"/><path d=\"M-54-7V-52H-44V-7ZM-54-52H-26M-54-36H-32M-54-22H-36\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.6\"/><path d=\"M24-7 48-34Q56-40 62-34L74-7\" fill=\"none\" stroke=\"#efd2d9\" stroke-width=\"3.6\" stroke-linecap=\"round\"/>"
  },
  rules:{
    freibadTurm:{half:92}
  }
});
motif("Musikmuschel im Park",{
  things:{
    freilichttheater:"<path d=\"M-44 1V-10H44V1Z\" fill=\"#c3c7d0\"/><path d=\"M-38-10Q-38-46 0-46Q38-46 38-10Z\" fill=\"#dfe2ea\"/><path d=\"M-26-10Q-26-34 0-34Q26-34 26-10Z\" fill=\"white\"/><circle cx=\"-68\" cy=\"-24\" r=\"14\" fill=\"#a9cdb8\"/><circle cx=\"68\" cy=\"-24\" r=\"14\" fill=\"#a9cdb8\"/>"
  },
  rules:{
    freilichttheater:{half:90}
  }
});
motif("Freizeitpark",{
  things:{
    freizeitpark:"<path d=\"M-90 1Q-64-48-34-10-16-36 0-10Q14-26 28 1\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2.4\"/><circle cx=\"-48\" cy=\"-24\" r=\"12\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><path d=\"M-76 1V-20M-60 1V-28M-34 1V-10M-16 1V-24M0 1V-10\" fill=\"none\" stroke=\"#dfe2ea\" stroke-width=\"1.4\"/><circle cx=\"54\" cy=\"-28\" r=\"20\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><path d=\"M54-28V1M44 1 54-28 64 1M34-28H74M54-48V-8M40-42 68-14M40-14 68-42\" fill=\"none\" stroke=\"#dfe2ea\" stroke-width=\"1.2\"/>"
  },
  rules:{
    freizeitpark:{half:94}
  }
});
motif("Friseursalon",{
  things:{
    friseur:"<path d=\"M-68 1V-32H68V1Z\" fill=\"#dfe2ea\"/><rect x=\"-46\" y=\"-22\" width=\"42\" height=\"16\" fill=\"white\"/><rect x=\"6\" y=\"-22\" width=\"42\" height=\"16\" fill=\"white\"/><rect x=\"-60\" y=\"-26\" width=\"8\" height=\"20\" rx=\"4\" fill=\"white\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/><path d=\"M-60-22-52-18M-60-16-52-12M-60-10-52-6\" fill=\"none\" stroke=\"#efd2d9\" stroke-width=\"2.2\"/>"
  },
  rules:{
    friseur:{half:78}
  }
});
motif("Mount Fuji",{
  things:{
    fuji:"<path d=\"M-96 1Q-44-14-14-52H14Q44-14 96 1Z\" fill=\"#cfd8f7\"/><path d=\"M-14-52H14L26-34 14-38 4-32-6-38-18-33-26-35Z\" fill=\"white\"/><path d=\"M-88-14Q-64-26-44-22\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.8\"/><circle cx=\"-78\" cy=\"-22\" r=\"5\" fill=\"#efd2d9\"/><circle cx=\"-64\" cy=\"-26\" r=\"6\" fill=\"#efd2d9\"/><circle cx=\"-50\" cy=\"-23\" r=\"5\" fill=\"#efd2d9\"/>"
  },
  rules:{
    fuji:{half:98}
  }
});
motif('Giebelhäuser',{
  things:{
    gables:'<path d="M-56 1V-24L-43-37-30-24V1ZM-29 1V-32H-25V-37H-20V-42H-10V-37H-5V-32H-1V1ZM0 1V-26L13-41 26-26V1ZM27 1V-30Q28-38 35-39 41-47 47-39 55-38 56-30V1Z" fill="#dfe2ea"/><path d="M-51 -21h3v4h-3ZM-44 -21h3v4h-3ZM-37 -21h3v4h-3ZM-51 -12h3v4h-3ZM-44 -12h3v4h-3ZM-37 -12h3v4h-3ZM-24 -29h3v4h-3ZM-17 -29h3v4h-3ZM-10 -29h3v4h-3ZM-24 -20h3v4h-3ZM-17 -20h3v4h-3ZM-10 -20h3v4h-3ZM-24 -11h3v4h-3ZM-17 -11h3v4h-3ZM-10 -11h3v4h-3ZM5 -23h3v4h-3ZM12 -23h3v4h-3ZM19 -23h3v4h-3ZM5 -14h3v4h-3ZM12 -14h3v4h-3ZM19 -14h3v4h-3ZM32 -27h3v4h-3ZM39 -27h3v4h-3ZM46 -27h3v4h-3ZM32 -18h3v4h-3ZM39 -18h3v4h-3ZM46 -18h3v4h-3ZM-45-31h4v4h-4ZM11-34h4v4h-4Z" fill="white"/>'
  }
});
motif("Gärtnerei",{
  things:{
    gaertnerei:"<path d=\"M-80 1V-22L-48-38-16-22V1Z\" fill=\"#e3eee9\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/><path d=\"M-16 1V-22L16-38 48-22V1Z\" fill=\"#cfd8f7\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/><path d=\"M48 1V-22L68-32 84-22V1Z\" fill=\"#dfe2ea\"/><circle cx=\"-58\" cy=\"-10\" r=\"5\" fill=\"#efd2d9\"/><circle cx=\"-38\" cy=\"-10\" r=\"5\" fill=\"#fbe6b8\"/><circle cx=\"6\" cy=\"-10\" r=\"5\" fill=\"#a9cdb8\"/><circle cx=\"26\" cy=\"-10\" r=\"5\" fill=\"#efd2d9\"/>"
  },
  rules:{
    gaertnerei:{half:88}
  }
});
motif("Gebirge",{
  things:{
    gebirge:"<path d=\"M-92 1-64-38-44-24-18-56 8-28 32-52 56-26 74-40 92 1Z\" fill=\"#dfe2ea\"/><path d=\"M-64-38-55-28-62-29-68-25-72-30ZM-18-56-6-42-14-43-20-38-26-44ZM32-52 42-39 34-40 28-35 22-41Z\" fill=\"white\"/><path d=\"M-92 1-74-18-48-8-20-26 12-10 44-24 72-10 92 1Z\" fill=\"#c3c7d0\" fill-opacity=\".5\"/>"
  },
  rules:{
    gebirge:{half:94}
  }
});
motif("Getreidefeld",{
  things:{
    getreidefeld:"<path d=\"M-88 1V-18Q-44-22 0-18T88-18V1Z\" fill=\"#fbe6b8\" fill-opacity=\".7\"/><path d=\"M-80 1V-22M-68 1V-24M-56 1V-22M-44 1V-24M-32 1V-22M-20 1V-24M-8 1V-22M4 1V-24M16 1V-22M28 1V-24M40 1V-22M52 1V-24M64 1V-22M76 1V-24\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.4\"/><path d=\"M36-10H68V-26H44L36-18Z\" fill=\"#c3c7d0\"/><path d=\"M68-14H82V-8H68Z\" fill=\"#8b90a0\"/><circle cx=\"44\" cy=\"-8\" r=\"5\" fill=\"#8b90a0\"/><circle cx=\"62\" cy=\"-7\" r=\"4\" fill=\"#8b90a0\"/>"
  },
  rules:{
    getreidefeld:{half:90}
  }
});
motif("Getreidesilo-Türme",{
  things:{
    getreidesilos:"<rect x=\"-74\" y=\"-44\" width=\"24\" height=\"45\" rx=\"6\" fill=\"#dfe2ea\"/><rect x=\"-46\" y=\"-48\" width=\"24\" height=\"49\" rx=\"6\" fill=\"#c3c7d0\"/><rect x=\"-18\" y=\"-44\" width=\"24\" height=\"45\" rx=\"6\" fill=\"#dfe2ea\"/><rect x=\"10\" y=\"-48\" width=\"24\" height=\"49\" rx=\"6\" fill=\"#c3c7d0\"/><path d=\"M34-36 74-20V1H34Z\" fill=\"#dfe2ea\"/><path d=\"M-66-46H26\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.4\"/>"
  },
  rules:{
    getreidesilos:{half:90}
  }
});
motif('Kleines Gewerbegebiet',{
  things:{
    gewerbeHalle:'<rect x="-86" y="-26" width="76" height="27" fill="#e5e8f0"/><path d="M-86-26L-68-36V-26L-50-36V-26L-32-36V-26L-10-36V-26Z" fill="#d7dce8"/><rect x="-76" y="-14" width="20" height="15" fill="#cfd5e2"/><rect x="4" y="-32" width="78" height="33" fill="#edf0f6"/><rect x="14" y="-24" width="24" height="8" fill="#d2e0f2"/><rect x="46" y="-24" width="24" height="8" fill="#d2e0f2"/>'
  },
  rules:{
    gewerbeHalle:{half:94}
  }
});
motif("Geysir-Feld",{
  things:{
    geysirfeld:"<ellipse cx=\"-48\" cy=\"-3\" rx=\"28\" ry=\"5\" fill=\"#cfd8f7\"/><ellipse cx=\"26\" cy=\"-3\" rx=\"34\" ry=\"5.5\" fill=\"#cfd8f7\"/><path d=\"M22-6Q18-34 26-56Q34-34 30-6Z\" fill=\"white\" stroke=\"#dfe2ea\" stroke-width=\"1.2\"/><circle cx=\"20\" cy=\"-54\" r=\"5\" fill=\"#dfe2ea\"/><circle cx=\"31\" cy=\"-55\" r=\"5\" fill=\"#dfe2ea\"/><path d=\"M-50-7Q-54-22-48-34Q-42-22-46-7Z\" fill=\"white\" stroke=\"#dfe2ea\" stroke-width=\"1.2\"/><path d=\"M-84 1Q-74-10-64 1M64 1Q76-12 88 1\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    geysirfeld:{half:90}
  }
});
motif("Gletscher & Eisberge",{
  things:{
    gletscher:"<path d=\"M-96 1H96V-6H-96Z\" fill=\"#cfd8f7\"/><path d=\"M-92-6-62-44-34-22-10-54 22-26 48-48 84-6Z\" fill=\"white\" stroke=\"#cfd8f7\" stroke-width=\"1.6\"/><path d=\"M-62-44-48-6-34-22Z M-10-54 6-6 22-26Z M48-48 64-6 84-6Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    gletscher:{half:98}
  }
});
motif("Golfplatz",{
  things:{
    golfplatz:"<path d=\"M-90 1Q-50-16-10-10 34-4 90-14V1Z\" fill=\"#dfe2ea\"/><ellipse cx=\"14\" cy=\"-6\" rx=\"14\" ry=\"3.5\" fill=\"white\"/><path d=\"M62-12V-40\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\"/><path d=\"M62-40 74-36 62-32Z\" fill=\"#c3c7d0\"/><path d=\"M-54-12V-26M-54-24-44-16M-44-16-36-10\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\" stroke-linecap=\"round\"/><circle cx=\"-54\" cy=\"-30\" r=\"3\" fill=\"#8b90a0\"/>"
  },
  rules:{
    golfplatz:{half:92}
  }
});
motif('Gewächshaus',{
  things:{
    greenhouse:'<path d="M-52 1V-20L-26-34 0-20V1ZM0 1V-20L26-34 52-20V1Z" fill="#e3eee9"/><path d="M-52 1V-20L-26-34 0-20 26-34 52-20V1M0-20V1M-52-20H52M-39-27V0M-26-34V0M-13-27V0M13-27V0M26-34V0M39-27V0" fill="none" stroke="#c3c7d0" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-46 0V-9M-46 -3 -49-8M-46 -3 -43-8" fill="none" stroke="#a9cdb8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-46" cy="-11" r="2.2" fill="#a9cdb8"/><path d="M-36 0V-9M-36 -3 -39-8M-36 -3 -33-8" fill="none" stroke="#a9cdb8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-36" cy="-11" r="2.2" fill="#efb9ae"/><path d="M-26 0V-9M-26 -3 -29-8M-26 -3 -23-8" fill="none" stroke="#a9cdb8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-26" cy="-11" r="2.2" fill="#a9cdb8"/><path d="M-16 0V-9M-16 -3 -19-8M-16 -3 -13-8" fill="none" stroke="#a9cdb8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-16" cy="-11" r="2.2" fill="#efb9ae"/><path d="M-6 0V-9M-6 -3 -9-8M-6 -3 -3-8" fill="none" stroke="#a9cdb8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-6" cy="-11" r="2.2" fill="#a9cdb8"/><path d="M4 0V-9M4 -3 1-8M4 -3 7-8" fill="none" stroke="#a9cdb8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="4" cy="-11" r="2.2" fill="#efb9ae"/><path d="M14 0V-9M14 -3 11-8M14 -3 17-8" fill="none" stroke="#a9cdb8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14" cy="-11" r="2.2" fill="#a9cdb8"/><path d="M24 0V-9M24 -3 21-8M24 -3 27-8" fill="none" stroke="#a9cdb8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="-11" r="2.2" fill="#efb9ae"/><path d="M34 0V-9M34 -3 31-8M34 -3 37-8" fill="none" stroke="#a9cdb8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="34" cy="-11" r="2.2" fill="#a9cdb8"/><path d="M44 0V-9M44 -3 41-8M44 -3 47-8" fill="none" stroke="#a9cdb8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="44" cy="-11" r="2.2" fill="#efb9ae"/>'
  },
  rules:{
    greenhouse:{half:56}
  }
});
motif("Große Hängebrücke",{
  things:{
    haengebrueckeGross:"<path d=\"M-96-14H96\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.6\"/><path d=\"M-52 1V-54M52 1V-54\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"4\"/><path d=\"M-96-14Q-74-36-52-52Q0-16 52-52Q74-36 96-14\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\"/><path d=\"M-32-39V-14M-12-30V-14M12-30V-14M32-39V-14\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.1\"/>"
  },
  rules:{
    haengebrueckeGross:{half:98}
  }
});
motif("Hängebrücke über Schlucht",{
  things:{
    haengebrueckeTal:"<path d=\"M-96 1V-42L-58-34-42 1Z\" fill=\"#dfe2ea\"/><path d=\"M96 1V-42L58-34 42 1Z\" fill=\"#dfe2ea\"/><path d=\"M-64-34V-54M64-34V-54\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"3\"/><path d=\"M-64-52Q0-26 64-52\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><path d=\"M-64-34Q0-24 64-34\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2.4\"/><path d=\"M-44-44V-31M-22-37V-29M0-39V-29M22-37V-29M44-44V-31\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.2\"/>"
  },
  rules:{
    haengebrueckeTal:{half:98}
  }
});
motif('Hafen',{
  things:{
    harbour:'<path d="M-84-3Q-76-7-68-3T-52-3-36-3-20-3-4-3 12-3 28-3V1H-84Z" fill="#dfe2ea"/><path d="M-78-13H10L2-3H-68Z" fill="#c3c7d0"/><path d="M-60-25H-46V-14H-60ZM-44-25H-30V-14H-44ZM-52-37H-38V-26H-52ZM-28-20H-14V-14H-28ZM-8-30H4V-14H-8Z" fill="#dfe2ea"/><path d="M-5-26H1" stroke="white" stroke-width="2.4"/><path d="M28 1V-8H84V1Z" fill="#dfe2ea"/><path d="M42-8V-44M58-8V-44M42-24H58M20-44H78M50-54 24-44M50-54 74-44M50-54V-44M28-44V-32" fill="none" stroke="#c3c7d0" stroke-width="2.2"/><path d="M23-32H33V-26H23Z" fill="#c3c7d0"/>'
  },
  rules:{
    harbour:{half:84}
  }
});
motif("Hausboote am Kanal",{
  things:{
    hausboote:"<path d=\"M-94 1H94V-6H-94Z\" fill=\"#cfd8f7\"/><path d=\"M-86-6H-36L-40-12H-82Z M-78-12V-26H-44V-12Z\" fill=\"#dfe2ea\"/><path d=\"M-24-6H26L22-12H-20Z M-16-12V-28H18V-12Z\" fill=\"#efd2d9\"/><path d=\"M38-6H88L84-12H42Z M46-12V-26H80V-12Z\" fill=\"#fbe6b8\"/><rect x=\"-70\" y=\"-22\" width=\"18\" height=\"7\" fill=\"white\"/><rect x=\"-8\" y=\"-23\" width=\"18\" height=\"7\" fill=\"white\"/><rect x=\"54\" y=\"-22\" width=\"18\" height=\"7\" fill=\"white\"/>"
  },
  rules:{
    hausboote:{half:96}
  }
});
motif('Knicks und Heckenreihe',{
  things:{
    heckenReihe:'<path d="M-86 1V-10Q-74-22-60-12Q-46-24-30-12Q-16-22 0-12Q16-26 34-12Q50-22 66-12Q78-20 86-10V1Z" fill="#d2e2ce"/><path d="M-56-18V-34M16-18V-38M64-16V-30" stroke="#c3c7d0" stroke-width="2"/><circle cx="-56" cy="-36" r="8" fill="#c7d8c3"/><circle cx="16" cy="-40" r="9" fill="#c7d8c3"/><circle cx="64" cy="-32" r="7" fill="#c7d8c3"/>'
  },
  rules:{
    heckenReihe:{half:90}
  }
});
motif('Hecke',{
  things:{
    hedge:'<path d="M-48 1V-13Q-48-17-44-17H44Q48-17 48-13V1Z" fill="#dfe2ea"/><circle cx="-34" cy="-22" r="7.5" fill="#dfe2ea"/><circle cx="34" cy="-22" r="7.5" fill="#dfe2ea"/><path d="M-40-8h8M-22-11h8M-6-6h8M10-11h8M26-7h8" stroke="white" stroke-width="1.8" stroke-linecap="round"/>'
  },
  rules:{
    hedge:{half:48}
  }
});
motif("Heidelandschaft",{
  things:{
    heidelandschaft:"<path d=\"M-94 1Q-46-22 0-16Q46-26 94 1Z\" fill=\"#d6cfe8\"/><path d=\"M-66-12C-69-24-66-32-63-34C-60-32-57-24-60-12Z\" fill=\"#a9cdb8\"/><path d=\"M-24-14C-27-24-24-30-21-32C-18-30-15-24-18-14Z\" fill=\"#a9cdb8\"/><path d=\"M36-16C33-28 36-36 39-38C42-36 45-28 42-16Z\" fill=\"#a9cdb8\"/><path d=\"M68-10C65-20 68-26 71-28C74-26 77-20 74-10Z\" fill=\"#a9cdb8\"/>"
  },
  rules:{
    heidelandschaft:{half:96}
  }
});
motif("Farm mit Heuballen",{
  things:{
    heuballenFarm:"<path d=\"M-84 1V-24H-44V1ZM-88-24-64-38-40-24Z\" fill=\"#dfe2ea\"/><path d=\"M-38 1V-42Q-30-48-22-42V1Z\" fill=\"#c3c7d0\"/><circle cx=\"6\" cy=\"-7\" r=\"8\" fill=\"#c3c7d0\"/><circle cx=\"6\" cy=\"-7\" r=\"4\" fill=\"none\" stroke=\"white\" stroke-width=\"1.2\"/><circle cx=\"28\" cy=\"-7\" r=\"8\" fill=\"#dfe2ea\" stroke=\"#c3c7d0\" stroke-width=\"1.2\"/><circle cx=\"28\" cy=\"-7\" r=\"4\" fill=\"none\" stroke=\"white\" stroke-width=\"1.2\"/><circle cx=\"17\" cy=\"-20\" r=\"8\" fill=\"#c3c7d0\"/><circle cx=\"17\" cy=\"-20\" r=\"4\" fill=\"none\" stroke=\"white\" stroke-width=\"1.2\"/><circle cx=\"56\" cy=\"-7\" r=\"8\" fill=\"#dfe2ea\" stroke=\"#c3c7d0\" stroke-width=\"1.2\"/><circle cx=\"76\" cy=\"-7\" r=\"8\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    heuballenFarm:{half:92}
  }
});
motif("Felsenhöhle",{
  things:{
    hoehleneingang:"<path d=\"M-90 1-64-42-18-52 28-46 72-36 90 1Z\" fill=\"#dfe2ea\"/><path d=\"M-26 1V-24Q0-40 26-24V1Z\" fill=\"#8b90a0\"/><path d=\"M-16-24-12-16-8-24M6-26 10-18 14-26\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/>"
  },
  rules:{
    hoehleneingang:{half:92}
  }
});
motif("Hopfenfeld",{
  things:{
    hopfenfeld:"<path d=\"M-82-46H82M-82 1V-46M-54 1V-46M-26 1V-46M2 1V-46M30 1V-46M58 1V-46M82 1V-46\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.6\"/><path d=\"M-76 1Q-72-22-68-46M-64 1Q-60-22-56-46M-48 1Q-44-22-40-46M-36 1Q-32-22-28-46M-20 1Q-16-22-12-46M-8 1Q-4-22 0-46M8 1Q12-22 16-46M20 1Q24-22 28-46M36 1Q40-22 44-46M48 1Q52-22 56-46M64 1Q68-22 72-46\" fill=\"none\" stroke=\"#a9cdb8\" stroke-width=\"3.2\" stroke-linecap=\"round\"/>"
  },
  rules:{
    hopfenfeld:{half:90}
  }
});
motif('Hotel',{
  things:{
    hotel:'<path d="M-34 1V-46H34V1Z" fill="#dfe2ea"/><path d="M-38-46H38V-50H-38Z" fill="#c3c7d0"/><path d="M-12 1V-9H12V1Z" fill="#c3c7d0"/><path d="M-15-11H15V-8H-15Z" fill="#8b90a0"/><path d="M-29-42h7v7h-7Z" fill="white"/><path d="M-29-31h7v7h-7Z" fill="white"/><path d="M-29-20h7v7h-7Z" fill="#fbe6b8"/><path d="M-17-42h7v7h-7Z" fill="white"/><path d="M-17-31h7v7h-7Z" fill="white"/><path d="M-17-20h7v7h-7Z" fill="#fbe6b8"/><path d="M-5-42h7v7h-7Z" fill="white"/><path d="M-5-31h7v7h-7Z" fill="white"/><path d="M-5-20h7v7h-7Z" fill="#fbe6b8"/><path d="M8-42h7v7h-7Z" fill="white"/><path d="M8-31h7v7h-7Z" fill="#fbe6b8"/><path d="M8-20h7v7h-7Z" fill="white"/><path d="M20-42h7v7h-7Z" fill="white"/><path d="M20-31h7v7h-7Z" fill="#fbe6b8"/><path d="M20-20h7v7h-7Z" fill="white"/><text x="0" y="-52" text-anchor="middle" font-size="8.5" font-weight="800" fill="#8b90a0">HOTEL</text><path d="M-46 1V-7H-44.5V1Z" fill="#c3c7d0"/><circle cx="-45.3" cy="-10" r="5" fill="#dfe2ea"/><path d="M46 1V-7H47.5V1Z" fill="#c3c7d0"/><circle cx="46.7" cy="-10" r="5" fill="#dfe2ea"/>'
  },
  rules:{
    hotel:{half:52}
  }
});
motif("Japanischer Garten",{
  things:{
    japanGarten:"<ellipse cx=\"0\" cy=\"-2\" rx=\"74\" ry=\"5\" fill=\"#cfd8f7\"/><path d=\"M-40-2Q0-28 40-2\" fill=\"none\" stroke=\"#efd2d9\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M-34-6Q0-30 34-6\" fill=\"none\" stroke=\"#efd2d9\" stroke-width=\"1.8\"/><path d=\"M-24-12V-4M0-20V-12M24-12V-4\" fill=\"none\" stroke=\"#efd2d9\" stroke-width=\"1.6\"/><path d=\"M62 1V-22H70V1ZM58-22 66-30 74-22Z\" fill=\"#c3c7d0\"/><path d=\"M-72 1V-24\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2.6\"/><circle cx=\"-72\" cy=\"-32\" r=\"12\" fill=\"#efd2d9\"/>"
  },
  rules:{
    japanGarten:{half:90}
  }
});
motif("Alpkäserei",{
  things:{
    kaeserei:"<path d=\"M-72 1V-26H72V1Z\" fill=\"#f0dcc8\"/><path d=\"M-80-26 0-44 80-26Z\" fill=\"#c3c7d0\"/><rect x=\"-52\" y=\"-18\" width=\"22\" height=\"12\" fill=\"white\"/><rect x=\"30\" y=\"-18\" width=\"22\" height=\"12\" fill=\"white\"/><path d=\"M-14-30 14-30 14-42-14-36Z\" fill=\"#fbe6b8\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/><circle cx=\"-2\" cy=\"-34\" r=\"2\" fill=\"white\"/><circle cx=\"6\" cy=\"-36\" r=\"1.8\" fill=\"white\"/>"
  },
  rules:{
    kaeserei:{half:82}
  }
});
motif("Kaffeeplantage",{
  things:{
    kaffeeplantage:"<path d=\"M-94 1Q-44-36 0-30Q48-42 94 1Z\" fill=\"#e3eee9\"/><path d=\"M-82-10Q-40-26 0-20Q44-32 82-10M-70-2Q-34-16 0-12Q38-22 70-2\" fill=\"none\" stroke=\"#a9cdb8\" stroke-width=\"3.2\" stroke-dasharray=\"10 6\"/>"
  },
  rules:{
    kaffeeplantage:{half:96}
  }
});
motif("Kalksinter-Terrassen",{
  things:{
    kalksinter:"<path d=\"M-94 1Q-44-42 0-46Q44-42 94 1Z\" fill=\"white\" stroke=\"#dfe2ea\" stroke-width=\"1.4\"/><ellipse cx=\"-42\" cy=\"-14\" rx=\"22\" ry=\"4\" fill=\"#cfd8f7\"/><ellipse cx=\"14\" cy=\"-22\" rx=\"26\" ry=\"4.5\" fill=\"#cfd8f7\"/><ellipse cx=\"52\" cy=\"-10\" rx=\"20\" ry=\"3.8\" fill=\"#cfd8f7\"/><ellipse cx=\"-10\" cy=\"-36\" rx=\"18\" ry=\"3.5\" fill=\"#cfd8f7\"/>"
  },
  rules:{
    kalksinter:{half:96}
  }
});
motif("Kanalschleuse",{
  things:{
    kanalschleuse:"<path d=\"M-92 1H0V-14H-92Z\" fill=\"#cfd8f7\"/><path d=\"M0 1H92V-6H0Z\" fill=\"#cfd8f7\"/><path d=\"M-6 1V-28H6V1Z\" fill=\"#8b90a0\"/><path d=\"M-74-14H-24L-28-22H-70Z\" fill=\"#c3c7d0\"/><rect x=\"-62\" y=\"-28\" width=\"18\" height=\"6\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    kanalschleuse:{half:94}
  }
});
motif("Kartbahn-Kurve",{
  things:{
    kartbahn:"<path d=\"M-92 1Q-40-26 20-16Q68-8 92 1\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"10\" stroke-linecap=\"round\"/><path d=\"M-92 1Q-40-26 20-16Q68-8 92 1\" fill=\"none\" stroke=\"white\" stroke-width=\"1.6\" stroke-dasharray=\"8 8\"/><circle cx=\"-44\" cy=\"-24\" r=\"4\" fill=\"#8b90a0\"/><circle cx=\"-34\" cy=\"-25\" r=\"4\" fill=\"#efd2d9\"/><circle cx=\"-24\" cy=\"-24\" r=\"4\" fill=\"#8b90a0\"/><circle cx=\"34\" cy=\"-20\" r=\"4\" fill=\"#efd2d9\"/><circle cx=\"44\" cy=\"-18\" r=\"4\" fill=\"#8b90a0\"/>"
  },
  rules:{
    kartbahn:{half:96}
  }
});
motif("Kindergarten",{
  things:{
    kindergartenHaus:"<path d=\"M-82 1V-24H36V1Z\" fill=\"#fbe6b8\"/><path d=\"M-86-24-56-38-26-24ZM-26-24 4-38 34-24Z\" fill=\"#efd2d9\"/><rect x=\"-68\" y=\"-16\" width=\"16\" height=\"10\" fill=\"white\"/><rect x=\"-12\" y=\"-16\" width=\"16\" height=\"10\" fill=\"white\"/><path d=\"M50 1 60-24 70 1M78 1 68-24M58-24H70M64-24V-8\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\"/>"
  },
  rules:{
    kindergartenHaus:{half:90}
  }
});
motif("Kirschblüten-Allee",{
  things:{
    kirschblueten:"<path d=\"M-70 1V-20M-34 1V-24M4 1V-22M40 1V-24M74 1V-20\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"3\"/><circle cx=\"-70\" cy=\"-30\" r=\"14\" fill=\"#efd2d9\"/><circle cx=\"-34\" cy=\"-34\" r=\"16\" fill=\"#efd2d9\"/><circle cx=\"4\" cy=\"-32\" r=\"15\" fill=\"#efd2d9\"/><circle cx=\"40\" cy=\"-34\" r=\"16\" fill=\"#efd2d9\"/><circle cx=\"74\" cy=\"-30\" r=\"14\" fill=\"#efd2d9\"/><circle cx=\"-58\" cy=\"-24\" r=\"8\" fill=\"#dfe2ea\" opacity=\".5\"/><circle cx=\"22\" cy=\"-26\" r=\"9\" fill=\"#dfe2ea\" opacity=\".5\"/><circle cx=\"-50\" cy=\"-14\" r=\"1.5\" fill=\"#efd2d9\"/><circle cx=\"-14\" cy=\"-16\" r=\"1.5\" fill=\"#efd2d9\"/><circle cx=\"22\" cy=\"-12\" r=\"1.5\" fill=\"#efd2d9\"/><circle cx=\"56\" cy=\"-15\" r=\"1.5\" fill=\"#efd2d9\"/>"
  },
  rules:{
    kirschblueten:{half:92}
  }
});
motif("Klärwerk",{
  things:{
    klaerwerk:"<path d=\"M-86 1V-12H-34V1Z\" fill=\"#c3c7d0\"/><ellipse cx=\"-60\" cy=\"-12\" rx=\"26\" ry=\"5\" fill=\"#cfd8f7\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/><path d=\"M-24 1V-12H28V1Z\" fill=\"#c3c7d0\"/><ellipse cx=\"2\" cy=\"-12\" rx=\"26\" ry=\"5\" fill=\"#cfd8f7\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/><path d=\"M46 1Q36-22 48-44 60-54 72-44 84-22 74 1Z\" fill=\"#dfe2ea\" stroke=\"#c3c7d0\" stroke-width=\"1.4\"/><path d=\"M-34-8H42\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/>"
  },
  rules:{
    klaerwerk:{half:92}
  }
});
motif('Kleingarten-Anlage',{
  things:{
    kleingarten:'<path d="M-86 1H86" stroke="#d4e3cf" stroke-width="4"/><path d="M-76 1V-16L-60-26L-44-16V1Z" fill="#e6dcd0"/><path d="M-78-15L-60-28L-42-15" fill="none" stroke="#c8b39e" stroke-width="2.4"/><path d="M-16 1V-16L0-26L16-16V1Z" fill="#e2e8dd"/><path d="M-18-15L0-28L18-15" fill="none" stroke="#b9cab4" stroke-width="2.4"/><path d="M44 1V-16L60-26L76-16V1Z" fill="#e8ded2"/><path d="M42-15L60-28L78-15" fill="none" stroke="#cfb6a4" stroke-width="2.4"/><circle cx="-30" cy="-14" r="8" fill="#d2e3cd"/><circle cx="30" cy="-14" r="8" fill="#d2e3cd"/>'
  },
  rules:{
    kleingarten:{half:90}
  }
});
motif("Kletterwald",{
  things:{
    kletterwald:"<path d=\"M-64 1V-36M0 1V-40M64 1V-36\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"3.6\"/><circle cx=\"-64\" cy=\"-42\" r=\"14\" fill=\"#a9cdb8\"/><circle cx=\"0\" cy=\"-46\" r=\"14\" fill=\"#a9cdb8\"/><circle cx=\"64\" cy=\"-42\" r=\"14\" fill=\"#a9cdb8\"/><path d=\"M-74-24H-54M-10-28H10M54-24H74\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"3\"/><path d=\"M-54-24Q-32-18-10-28M10-28Q32-18 54-24\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.4\" stroke-dasharray=\"4 3\"/>"
  },
  rules:{
    kletterwald:{half:94}
  }
});
motif("Kloster auf dem Berg",{
  things:{
    klosterBerg:"<path d=\"M-92 1Q-44-22 0-20Q44-22 92 1Z\" fill=\"#e3eee9\"/><path d=\"M-54-18V-36H54V-18Z\" fill=\"#dfe2ea\"/><path d=\"M-36-36V-50H-24V-36ZM24-36V-50H36V-36Z\" fill=\"#c3c7d0\"/><circle cx=\"-30\" cy=\"-53\" r=\"5\" fill=\"#8b90a0\"/><circle cx=\"30\" cy=\"-53\" r=\"5\" fill=\"#8b90a0\"/><rect x=\"-12\" y=\"-30\" width=\"24\" height=\"12\" fill=\"white\"/>"
  },
  rules:{
    klosterBerg:{half:94}
  }
});
motif("Korallen-Lagune",{
  things:{
    korallenLagune:"<ellipse cx=\"0\" cy=\"-3\" rx=\"90\" ry=\"6\" fill=\"#cfd8f7\"/><path d=\"M-30-4Q0-18 30-4Z\" fill=\"#f0dcc8\"/><path d=\"M-4-12Q-12-28-20-38M4-12Q12-26 18-34\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2.6\"/><path d=\"M-34-38Q-20-46-6-36M-20-38Q-24-48-12-44M4-34Q18-42 32-32\" fill=\"none\" stroke=\"#a9cdb8\" stroke-width=\"3\" stroke-linecap=\"round\"/>"
  },
  rules:{
    korallenLagune:{half:94}
  }
});
motif("Krankenhaus mit Landeplatz",{
  things:{
    krankenhaus:"<path d=\"M-84 1V-42H84V1Z\" fill=\"#dfe2ea\"/><rect x=\"-70\" y=\"-32\" width=\"14\" height=\"10\" fill=\"white\"/><rect x=\"-46\" y=\"-32\" width=\"14\" height=\"10\" fill=\"white\"/><rect x=\"32\" y=\"-32\" width=\"14\" height=\"10\" fill=\"white\"/><rect x=\"56\" y=\"-32\" width=\"14\" height=\"10\" fill=\"white\"/><path d=\"M-4-34H4V-28H10V-20H4V-14H-4V-20H-10V-28H-4Z\" fill=\"#efd2d9\"/><path d=\"M-24-44H24\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"3\"/><path d=\"M-4-52V-46M4-52V-46M-4-49H4\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\"/>"
  },
  rules:{
    krankenhaus:{half:94}
  }
});
motif("Kreidefelsen",{
  things:{
    kreidefelsen:"<path d=\"M-94 1H94V-8H-94Z\" fill=\"#cfd8f7\"/><path d=\"M-92-8-82-46H-30L-18-32L-4-50H46L62-36L78-44H90V-8Z\" fill=\"white\" stroke=\"#dfe2ea\" stroke-width=\"1.4\"/><path d=\"M-82-46H-30L-18-32-4-50H46L62-36 78-44H90\" fill=\"none\" stroke=\"#a9cdb8\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M-62-44V-12M-44-44V-10M12-48V-10M32-48V-12M72-40V-10\" fill=\"none\" stroke=\"#dfe2ea\" stroke-width=\"1.6\"/>"
  },
  rules:{
    kreidefelsen:{half:96}
  }
});
motif("Kürbisfeld",{
  things:{
    kuerbisfeld:"<path d=\"M-86 1Q-40-10 0-8Q40-6 86 1Z\" fill=\"#e3eee9\"/><path d=\"M-80-8H80M-76-14V-2M-44-14V-2M-12-14V-2M20-14V-2M52-14V-2M76-14V-2\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.6\"/><ellipse cx=\"-62\" cy=\"-5\" rx=\"8\" ry=\"6\" fill=\"#f5d8b8\"/><ellipse cx=\"-30\" cy=\"-6\" rx=\"9\" ry=\"6.5\" fill=\"#f5d8b8\"/><ellipse cx=\"4\" cy=\"-5\" rx=\"7.5\" ry=\"5.5\" fill=\"#f5d8b8\"/><ellipse cx=\"36\" cy=\"-6\" rx=\"9\" ry=\"6.5\" fill=\"#f5d8b8\"/><ellipse cx=\"64\" cy=\"-5\" rx=\"7.5\" ry=\"5.5\" fill=\"#f5d8b8\"/><path d=\"M-62-11V-14M-30-12.5V-15.5M4-10.5V-13.5M36-12.5V-15.5M64-10.5V-13.5\" fill=\"none\" stroke=\"#a9cdb8\" stroke-width=\"1.8\" stroke-linecap=\"round\"/>"
  },
  rules:{
    kuerbisfeld:{half:88}
  }
});
motif("Küstendorf am Hang",{
  things:{
    kuestendorfBunt:"<path d=\"M-92 1-50-38 22-46 92 1Z\" fill=\"#dfe2ea\"/><rect x=\"-70\" y=\"-26\" width=\"22\" height=\"27\" fill=\"#efd2d9\"/><rect x=\"-46\" y=\"-36\" width=\"24\" height=\"37\" fill=\"#fbe6b8\"/><rect x=\"-20\" y=\"-44\" width=\"24\" height=\"45\" fill=\"#cfd8f7\"/><rect x=\"6\" y=\"-38\" width=\"24\" height=\"39\" fill=\"#f0dcc8\"/><rect x=\"32\" y=\"-28\" width=\"22\" height=\"29\" fill=\"#e3eee9\"/><rect x=\"56\" y=\"-18\" width=\"22\" height=\"19\" fill=\"#efd2d9\"/>"
  },
  rules:{
    kuestendorfBunt:{half:94}
  }
});
motif("Laufschuh-Laden",{
  things:{
    laufschuhLaden:"<path d=\"M-74 1V-28H74V1Z\" fill=\"#dfe2ea\"/><rect x=\"-58\" y=\"-20\" width=\"116\" height=\"14\" fill=\"white\"/><path d=\"M-24-30H24Q28-30 24-36L8-39 0-48H-16L-24-36Z\" fill=\"#efd2d9\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><path d=\"M-24-30H24\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.6\"/>"
  },
  rules:{
    laufschuhLaden:{half:82}
  }
});
motif("Lavendelfeld",{
  things:{
    lavendelfeld:"<path d=\"M-90 1Q-45-18 0-12Q45-6 90 1Z\" fill=\"#e3eee9\"/><path d=\"M-84 1Q-42-14 0-9Q42-4 84 1M-74 1Q-36-10 0-6Q36-2 74 1M-62 1Q-30-6 0-3Q30 0 62 1\" fill=\"none\" stroke=\"#d6cfe8\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><path d=\"M36-9V-26H62V-9Z\" fill=\"#dfe2ea\"/><path d=\"M33-26 49-36 65-26Z\" fill=\"#c3c7d0\"/><rect x=\"44\" y=\"-20\" width=\"5\" height=\"6\" fill=\"white\"/><rect x=\"53\" y=\"-20\" width=\"5\" height=\"6\" fill=\"white\"/><path d=\"M-66-10V-32M-56-12V-30\" fill=\"none\" stroke=\"#a9cdb8\" stroke-width=\"4\" stroke-linecap=\"round\"/>"
  },
  rules:{
    lavendelfeld:{half:92}
  }
});
motif("LKW-Parkplatz",{
  things:{
    lkwParkplatz:"<g transform=\"translate(-52 0)\"><path d=\"M-32-5V-28H12V-5ZM12-5V-22H24L28-14V-5Z\" fill=\"#dfe2ea\" stroke=\"#c3c7d0\" stroke-width=\"1.2\"/><circle cx=\"-20\" cy=\"-4\" r=\"4\" fill=\"#8b90a0\"/><circle cx=\"2\" cy=\"-4\" r=\"4\" fill=\"#8b90a0\"/><circle cx=\"20\" cy=\"-4\" r=\"4\" fill=\"#8b90a0\"/></g><g transform=\"translate(28 0)\"><path d=\"M-32-5V-28H12V-5ZM12-5V-22H24L28-14V-5Z\" fill=\"#c3c7d0\"/><circle cx=\"-20\" cy=\"-4\" r=\"4\" fill=\"#8b90a0\"/><circle cx=\"2\" cy=\"-4\" r=\"4\" fill=\"#8b90a0\"/><circle cx=\"20\" cy=\"-4\" r=\"4\" fill=\"#8b90a0\"/></g><path d=\"M74 1V-36\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\"/><path d=\"M68-36H80V-24H68Z\" fill=\"#c3c7d0\"/><text x=\"74\" y=\"-27\" text-anchor=\"middle\" font-size=\"8\" font-weight=\"800\" fill=\"white\">P</text>"
  },
  rules:{
    lkwParkplatz:{half:92}
  }
});
motif("Logistikhalle",{
  things:{
    logistikHalle:"<path d=\"M-90 1V-32H90V1Z\" fill=\"#dfe2ea\"/><path d=\"M-92-32H92V-37H-92Z\" fill=\"#cfd8f7\"/><rect x=\"-74\" y=\"-16\" width=\"22\" height=\"17\" fill=\"#c3c7d0\"/><rect x=\"-42\" y=\"-16\" width=\"22\" height=\"17\" fill=\"#c3c7d0\"/><rect x=\"-10\" y=\"-16\" width=\"22\" height=\"17\" fill=\"#c3c7d0\"/><rect x=\"22\" y=\"-16\" width=\"22\" height=\"17\" fill=\"#c3c7d0\"/><rect x=\"54\" y=\"-16\" width=\"22\" height=\"17\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    logistikHalle:{half:96}
  }
});
motif('Hügelland',{
  things:{
    lowlands:'<path d="M-92 1Q-66-30-36-20-12-40 18-22 46-34 92 1Z" fill="#dfe2ea" fill-opacity=".65"/><path d="M-92 1Q-50-20-14-8 22-22 54-10 74-12 92 1Z" fill="#dfe2ea"/><path d="M-52-10V-15M-46-11V-17M-40-11V-16M24-13V-19M30-14V-21M36-13V-18" stroke="#c3c7d0" stroke-width="3.6" stroke-linecap="round"/>'
  },
  rules:{
    lowlands:{half:92}
  }
});
motif('Holzfäller',{
  things:{
    lumberjack:'<g transform="translate(-46 0) scale(0.95)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g><g transform="translate(-28 0) scale(0.7)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g><g transform="translate(48 0) scale(0.85)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g><path d="M13 1V-7H23V1Z" fill="#c3c7d0"/><path d="M13-7H23" fill="none" stroke="#dfe2ea" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-9 1H4L3-9Q2-30 3-44H-5Q-4-28-7-9Z" fill="#c3c7d0"/><path d="M4-11-2-8 4-5Z" fill="white"/><path d="M27-2H42M29-6H40M31-10H38" fill="none" stroke="#c3c7d0" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 0 17-8 20 0M17-8 16-18" fill="none" stroke="#c3c7d0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="-21.5" r="2.8" fill="#c3c7d0"/><g transform="translate(16 -16)"><g data-do="chop"><path d="M0 0-9-5-13-7" fill="none" stroke="#c3c7d0" stroke-width="1.9" stroke-linecap="round"/><path d="M-11-9-15-10-16-4-12-4Z" fill="#8b90a0"/></g></g>'
  },
  rules:{
    lumberjack:{half:66}
  }
});
motif("Märchenschloss",{
  things:{
    maerchenschloss:"<path d=\"M-92 1Q-44-18 0-16Q44-18 92 1Z\" fill=\"#e3eee9\"/><path d=\"M-50-14V-36H48V-14Z\" fill=\"#dfe2ea\"/><path d=\"M-56-14V-44H-42V-14ZM-20-14V-48H-6V-14ZM18-14V-50H32V-14ZM44-14V-42H56V-14Z\" fill=\"#c3c7d0\"/><path d=\"M-58-44-49-56-40-44ZM-22-48-13-59-4-48ZM16-50 25-60 34-50ZM42-42 50-53 58-42Z\" fill=\"#cfd8f7\"/><rect x=\"-34\" y=\"-30\" width=\"5\" height=\"8\" fill=\"white\"/><rect x=\"0\" y=\"-30\" width=\"5\" height=\"8\" fill=\"white\"/>"
  },
  rules:{
    maerchenschloss:{half:94}
  }
});
motif("Maisfeld",{
  things:{
    maisfeld:"<path d=\"M-84 1V-30M-70 1V-34M-56 1V-28M-42 1V-34M-28 1V-30M-14 1V-34M0 1V-30M14 1V-34M28 1V-28M42 1V-34M56 1V-30M70 1V-34M84 1V-28\" fill=\"none\" stroke=\"#a9cdb8\" stroke-width=\"2.6\"/><path d=\"M-70-20-62-24M-42-22-34-26M-14-18-6-22M14-22 22-26M42-20 50-24M70-22 78-26\" fill=\"none\" stroke=\"#fbe6b8\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>"
  },
  rules:{
    maisfeld:{half:90}
  }
});
motif('Hauptbahnhof-Bogenhalle',{
  things:{
    metroBahnhofHalle:'<path d="M-88 1V-18Q-88-46-44-46T0-18Q0-46 44-46T88-18V1Z" fill="#e2eaf5"/><path d="M-88-18Q-88-46-44-46T0-18Q0-46 44-46T88-18" fill="none" stroke="#c3c7d0" stroke-width="2.6"/><path d="M-66-42V1M-44-46V1M-22-42V1M22-42V1M44-46V1M66-42V1" stroke="#ffffff" stroke-width="1.8"/>'
  },
  rules:{
    metroBahnhofHalle:{half:96}
  }
});
motif('Schrägseilbrücke der Metropole',{
  things:{
    metroBrueckeSeil:'<path d="M-92-14H92" stroke="#c3c7d0" stroke-width="3.4"/><path d="M-36 1V-54M36 1V-54" stroke="#c3c7d0" stroke-width="3.6" stroke-linecap="round"/><path d="M-36-50L-84-14M-36-42L-64-14M-36-50L-6-14M36-50L6-14M36-42L64-14M36-50L84-14" stroke="#d5dae6" stroke-width="1.4"/>'
  },
  rules:{
    metroBrueckeSeil:{half:96}
  }
});
motif('Moderner Büropark',{
  things:{
    metroBueropark:'<rect x="-86" y="-36" width="52" height="37" rx="3" fill="#e1ebf5"/><rect x="-26" y="-46" width="56" height="47" rx="3" fill="#d7e4f2"/><rect x="38" y="-38" width="48" height="39" rx="3" fill="#e3ecf6"/><path d="M-86-24H-34M-86-12H-34M-26-34H30M-26-22H30M-26-10H30M38-26H86M38-14H86" stroke="#ffffff" stroke-width="2"/><circle cx="-30" cy="-10" r="8" fill="#d3e3ce"/><circle cx="34" cy="-10" r="8" fill="#d3e3ce"/>'
  },
  rules:{
    metroBueropark:{half:94}
  }
});
motif('Fernsehturm-Viertel',{
  things:{
    metroFernsehturm:'<rect x="-78" y="-32" width="28" height="33" fill="#e5e9f2"/><rect x="-46" y="-42" width="26" height="43" fill="#dde2ee"/><path d="M0 1V-58" stroke="#c3c7d0" stroke-width="3.2" stroke-linecap="round"/><circle cx="0" cy="-42" r="7" fill="#dce4f2" stroke="#c3c7d0" stroke-width="1.6"/><rect x="20" y="-38" width="30" height="39" fill="#e1e6f0"/><rect x="54" y="-28" width="28" height="29" fill="#eaeef5"/>'
  },
  rules:{
    metroFernsehturm:{half:92}
  }
});
motif('Glaspaläste im Bankenviertel',{
  things:{
    metroGlasTurm:'<path d="M-84 1V-44L-62-56V1Z" fill="#d8e7f6"/><path d="M-52 1V-56L-26-46V1Z" fill="#cfe0f2"/><rect x="-18" y="-54" width="36" height="55" fill="#dceaf8"/><path d="M26 1V-48L54-58V1Z" fill="#d0e1f4"/><rect x="60" y="-42" width="24" height="43" fill="#e1ecf7"/><path d="M-84-26H-62M-52-32H-26M-18-34H18M-18-18H18M26-28H54" stroke="#ffffff" stroke-width="1.6"/>'
  },
  rules:{
    metroGlasTurm:{half:94}
  }
});
motif('Containerhafen mit Kränen',{
  things:{
    metroHafenKran:'<rect x="-82" y="-14" width="26" height="15" fill="#e9d2d8"/><rect x="-54" y="-14" width="26" height="15" fill="#d2e0f2"/><rect x="-68" y="-28" width="26" height="14" fill="#d9e7d4"/><path d="M-4 1V-48H34M12 1V-48M-16-48H48M12-48L44-34" fill="none" stroke="#c3c7d0" stroke-width="2.6"/><path d="M52 1V-44H86M66 1V-44M42-44H90" fill="none" stroke="#cdd2de" stroke-width="2.2"/>'
  },
  rules:{
    metroHafenKran:{half:96}
  }
});
motif('Hochhaus-Gruppe',{
  things:{
    metroHochhaus:'<rect x="-84" y="-44" width="28" height="45" fill="#e2e6f0"/><rect x="-52" y="-56" width="32" height="57" fill="#d7dce8"/><rect x="-16" y="-48" width="30" height="49" fill="#e5e9f2"/><rect x="18" y="-54" width="34" height="55" fill="#dce1ec"/><rect x="56" y="-40" width="28" height="41" fill="#e6eaf2"/><path d="M-44-48V-8M-32-48V-8M26-46V-8M38-46V-8" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="4 4"/>'
  },
  rules:{
    metroHochhaus:{half:94}
  }
});
motif('Großstadt-Kuppelbau',{
  things:{
    metroKuppel:'<rect x="-78" y="-26" width="156" height="27" fill="#eceef5"/><path d="M-34-26Q-34-54 0-54T34-26Z" fill="#d8e3ee"/><path d="M0-54V-58" stroke="#c3c7d0" stroke-width="2"/><path d="M-64-26V1M-48-26V1M48-26V1M64-26V1" stroke="#ffffff" stroke-width="2.6"/>'
  },
  rules:{
    metroKuppel:{half:92}
  }
});
motif('Messe- und Kongresshalle',{
  things:{
    metroMesse:'<path d="M-90 1V-22Q-45-42 0-22Q45-42 90-22V1Z" fill="#e4eaf5"/><path d="M-90-22Q-45-42 0-22Q45-42 90-22" fill="none" stroke="#c3c7d0" stroke-width="2.6"/><path d="M-60-28V1M-30-30V1M0-22V1M30-30V1M60-28V1" stroke="#ffffff" stroke-width="2"/>'
  },
  rules:{
    metroMesse:{half:96}
  }
});
motif('Fiktive Metropol-Skyline',{
  things:{
    metroSkylineMix:'<rect x="-90" y="-34" width="18" height="35" fill="#e4e8f2"/><rect x="-70" y="-48" width="22" height="49" fill="#d7dfed"/><rect x="-46" y="-38" width="18" height="39" fill="#e6eaf2"/><path d="M-24 1V-54L-12-58L0-54V1Z" fill="#cfd9eb"/><rect x="4" y="-44" width="22" height="45" fill="#dfe5f2"/><rect x="30" y="-52" width="24" height="53" fill="#d5deed"/><rect x="58" y="-36" width="16" height="37" fill="#e6eaf2"/><rect x="76" y="-42" width="16" height="43" fill="#dce3f0"/>'
  },
  rules:{
    metroSkylineMix:{half:96}
  }
});
motif('Hochbahn-Viadukt',{
  things:{
    metroViadukt:'<path d="M-92-22H92" stroke="#c8cdd9" stroke-width="5"/><path d="M-74 1V-22M-38 1V-22M0 1V-22M38 1V-22M74 1V-22" stroke="#d5dae6" stroke-width="5"/><rect x="-32" y="-31" width="68" height="9" rx="3" fill="#dce4f4"/><path d="M-24-27H-12M-4-27H8M16-27H28" stroke="#ffffff" stroke-width="2"/>'
  },
  rules:{
    metroViadukt:{half:96}
  }
});
motif('Großstadt-Wohntürme',{
  things:{
    metroWohnblock:'<rect x="-86" y="-50" width="34" height="51" fill="#e8ebf2"/><rect x="-42" y="-56" width="38" height="57" fill="#dfe4ef"/><rect x="6" y="-46" width="36" height="47" fill="#eaeef5"/><rect x="50" y="-52" width="36" height="53" fill="#e1e6f0"/><path d="M-80-42H-58M-80-32H-58M-80-22H-58M-36-48H-10M-36-38H-10M-36-28H-10M-36-18H-10M12-38H36M12-28H36M12-18H36M56-44H80M56-34H80M56-24H80" stroke="#ffffff" stroke-width="2.4"/>'
  },
  rules:{
    metroWohnblock:{half:94}
  }
});
motif('Mobilfunkmast',{
  things:{
    mobile:'<path d="M-7 1-2.5-46H2.5L7 1M-6-8 4.5-20M6-8-4.5-20M-4.5-22 3.5-33M4.5-22-3.5-33M-6-44H6" fill="none" stroke="#dfe2ea" stroke-width="1.8" stroke-linejoin="round"/><path d="M-8.5-54h4v13h-4ZM4.5-54h4v13h-4ZM-2-56h4v13h-4Z" fill="#dfe2ea"/><circle cx="4.5" cy="-35" r="3.2" fill="#dfe2ea"/>'
  },
  rules:{
    mobile:{half:26}
  }
});
motif("Mohnblumenfeld",{
  things:{
    mohnfeld:"<path d=\"M-90 1Q-40-16 0-12Q44-18 90 1Z\" fill=\"#e3eee9\"/><circle cx=\"-72\" cy=\"-6\" r=\"3.5\" fill=\"#efd2d9\"/><circle cx=\"-54\" cy=\"-11\" r=\"4\" fill=\"#efd2d9\"/><circle cx=\"-34\" cy=\"-7\" r=\"3.5\" fill=\"#efd2d9\"/><circle cx=\"-14\" cy=\"-10\" r=\"4\" fill=\"#efd2d9\"/><circle cx=\"8\" cy=\"-6\" r=\"3.5\" fill=\"#efd2d9\"/><circle cx=\"28\" cy=\"-11\" r=\"4\" fill=\"#efd2d9\"/><circle cx=\"48\" cy=\"-8\" r=\"3.5\" fill=\"#efd2d9\"/><circle cx=\"68\" cy=\"-10\" r=\"4\" fill=\"#efd2d9\"/>"
  },
  rules:{
    mohnfeld:{half:92}
  }
});
motif("Molkerei",{
  things:{
    molkerei:"<path d=\"M-84 1V-32H22V1Z\" fill=\"white\" stroke=\"#dfe2ea\" stroke-width=\"1.6\"/><path d=\"M-88-32-31-46 26-32Z\" fill=\"#cfd8f7\"/><rect x=\"26\" y=\"-44\" width=\"22\" height=\"45\" rx=\"6\" fill=\"#dfe2ea\"/><rect x=\"52\" y=\"-44\" width=\"22\" height=\"45\" rx=\"6\" fill=\"#c3c7d0\"/><rect x=\"-66\" y=\"-22\" width=\"18\" height=\"10\" fill=\"#cfd8f7\"/><rect x=\"-36\" y=\"-22\" width=\"18\" height=\"10\" fill=\"#cfd8f7\"/>"
  },
  rules:{
    molkerei:{half:92}
  }
});
motif("Moorlandschaft mit Steg",{
  things:{
    moorsteg:"<path d=\"M-92 1H92V-6H-92Z\" fill=\"#e3eee9\"/><path d=\"M-76-4 76-4M-66-4V1M-34-4V1M0-4V1M34-4V1M66-4V1\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2.4\"/><path d=\"M-80-6V-26M-72-6V-22M64-6V-28M72-6V-24M80-6V-20\" fill=\"none\" stroke=\"#a9cdb8\" stroke-width=\"2\"/><ellipse cx=\"-80\" cy=\"-22\" rx=\"2\" ry=\"5\" fill=\"#8b90a0\"/><ellipse cx=\"64\" cy=\"-24\" rx=\"2\" ry=\"5\" fill=\"#8b90a0\"/>"
  },
  rules:{
    moorsteg:{half:94}
  }
});
motif('Mittelgebirge',{
  things:{
    mountains:'<path d="M-92 1-52-40-34-22-4-56 26-20 44-36 86 1Z" fill="#dfe2ea" fill-opacity=".6"/><path d="M-4-56 8-41 1-43-5-37-10-43-15-44Z" fill="white"/>'
  },
  rules:{
    mountains:{half:92}
  }
});
motif("Museum mit Säulenportal",{
  things:{
    museumSaeulen:"<path d=\"M-84 1H84V-6H-84Z\" fill=\"#c3c7d0\"/><path d=\"M-72-36 0-54 72-36Z\" fill=\"#c3c7d0\"/><path d=\"M-64-6V-36M-40-6V-36M-16-6V-36M16-6V-36M40-6V-36M64-6V-36\" fill=\"none\" stroke=\"#dfe2ea\" stroke-width=\"6\"/>"
  },
  rules:{
    museumSaeulen:{half:92}
  }
});
motif("Natursteinbogen",{
  things:{
    naturbogen:"<path d=\"M-86 1-72-36Q-36-58 0-56Q36-58 72-36L86 1H48L42-22Q24-42 0-42Q-24-42-42-22L-48 1Z\" fill=\"#f0dcc8\"/><path d=\"M-72-36-58-22-48 1M72-36 58-22 48 1\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.6\"/>"
  },
  rules:{
    naturbogen:{half:88}
  }
});
motif('Eiche',{
  things:{
    oak:'<path d="M0 1V-22M0-14-9-24M0-17 9-27" fill="none" stroke="#c3c7d0" stroke-width="5" stroke-linecap="round"/><path d="M-22-22Q-31-25-27-34-28-44-17-45-13-56 0-55 13-57 17-46 29-45 27-34 31-24 21-21 12-15 3-20-10-14-22-22Z" fill="#dfe2ea"/><path d="M-15-34q4-5 9-2M3-44q5-4 9 0M8-29q5-4 9 0" fill="none" stroke="white" stroke-width="2" stroke-linecap="round"/>'
  }
});
motif('Alte Obstwiese',{
  things:{
    obstwieseAlt:'<path d="M-86 1Q-20-12 40-8T86 1Z" fill="#e3efe0"/><g fill="#d5e5d1"><circle cx="-58" cy="-28" r="13"/><circle cx="-12" cy="-32" r="14"/><circle cx="38" cy="-29" r="13"/><circle cx="70" cy="-24" r="10"/></g><path d="M-58-15V1M-12-18V1M38-16V1M70-14V1" stroke="#c3c7d0" stroke-width="2.4"/><g fill="#f0c8c8"><circle cx="-62" cy="-28" r="2"/><circle cx="-52" cy="-24" r="2"/><circle cx="-16" cy="-34" r="2"/><circle cx="-6" cy="-28" r="2"/><circle cx="34" cy="-30" r="2"/><circle cx="44" cy="-26" r="2"/></g>'
  },
  rules:{
    obstwieseAlt:{half:90}
  }
});
motif('Ölplattform',{
  things:{
    oilrig:'<path d="M-62-3Q-54-7-46-3T-30-3-14-3 2-3 18-3 34-3 50-3 62-3V1H-62Z" fill="#dfe2ea"/><path d="M-26-2V-22M26-2V-22M-26-4 26-20M26-4-26-20" stroke="#c3c7d0" stroke-width="2.6"/><path d="M-36-28H36V-21H-36Z" fill="#c3c7d0"/><path d="M-32-38H-14V-28H-32Z" fill="#dfe2ea"/><path d="M-6-28 2-56H6L14-28M-3.5-37H11.5M-1-46H9" fill="none" stroke="#c3c7d0" stroke-width="2"/><path d="M36-26 50-36" stroke="#c3c7d0" stroke-width="2"/><path data-do="flicker" d="M50-36q-5-6 1-13 6 6 3 13Z" fill="#c3c7d0"/><path d="M20-28V-42H30" fill="none" stroke="#c3c7d0" stroke-width="2"/>'
  },
  rules:{
    oilrig:{half:62}
  }
});
motif("Opernhaus",{
  things:{
    opernhaus:"<path d=\"M-88 1H88V-10H-88Z\" fill=\"#c3c7d0\"/><path d=\"M-74-10Q-50-48-20-10ZM-36-10Q0-56 36-10ZM20-10Q50-44 74-10Z\" fill=\"#dfe2ea\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/>"
  },
  rules:{
    opernhaus:{half:94}
  }
});
motif("Paketstation",{
  things:{
    packstation:"<rect x=\"-74\" y=\"-30\" width=\"148\" height=\"31\" rx=\"2\" fill=\"#fbe6b8\" stroke=\"#c3c7d0\" stroke-width=\"1.4\"/><path d=\"M-50-30V1M-26-30V1M-2-30V1M22-30V1M46-30V1M-74-20H74M-74-10H74\" fill=\"none\" stroke=\"white\" stroke-width=\"1.4\"/><rect x=\"-18\" y=\"-26\" width=\"12\" height=\"10\" fill=\"#cfd8f7\"/>"
  },
  rules:{
    packstation:{half:84}
  }
});
motif('Padelplatz',{
  things:{
    padel:'<path d="M-74-40H-30V1H-74ZM30-40H74V1H30Z" fill="#eef1fb" stroke="#dfe2ea" stroke-width="2.2"/><path d="M-52-40V1M52-40V1M-30-28H30M-30-21H30M-30-14H30M-30-7H30M-20-28V1M-10-28V1M10-28V1M20-28V1" stroke="#dfe2ea" stroke-width="1"/><path d="M-68-34-58-22M-64-35-57-27M36-34 46-22M40-35 47-27" stroke="white" stroke-width="2" stroke-linecap="round"/><path d="M-80 1V-50H-72M80 1V-50H72" fill="none" stroke="#dfe2ea" stroke-width="2.4"/><path d="M-1.5 1V-12H1.5V1Z" fill="#c3c7d0"/><path d="M-84 1-76-4H76L84 1Z" fill="#dfe2ea" fill-opacity=".7"/><g transform="translate(-60 0)"><path d="M0-20V-11M0-20 6-20 10-22M0-20-5-15M0-11-4-5-6 0M0-11 4-5 6 0" fill="none" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-26" r="3.4" fill="#c3c7d0"/><ellipse cx="13.5" cy="-24.5" rx="3.2" ry="4" transform="rotate(40 13.5 -24.5)" fill="#c3c7d0"/></g><g transform="translate(-28 0)"><path d="M0-20V-11M0-20 6-20 10-22M0-20-5-15M0-11-4-5-6 0M0-11 4-5 6 0" fill="none" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-26" r="3.4" fill="#c3c7d0"/><ellipse cx="13.5" cy="-24.5" rx="3.2" ry="4" transform="rotate(40 13.5 -24.5)" fill="#c3c7d0"/></g><g transform="translate(28 0) scale(-1 1)"><path d="M0-20V-11M0-20 6-20 10-22M0-20-5-15M0-11-4-5-6 0M0-11 4-5 6 0" fill="none" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-26" r="3.4" fill="#c3c7d0"/><ellipse cx="13.5" cy="-24.5" rx="3.2" ry="4" transform="rotate(40 13.5 -24.5)" fill="#c3c7d0"/></g><g transform="translate(60 0) scale(-1 1)"><path d="M0-20V-11M0-20 6-20 10-22M0-20-5-15M0-11-4-5-6 0M0-11 4-5 6 0" fill="none" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-26" r="3.4" fill="#c3c7d0"/><ellipse cx="13.5" cy="-24.5" rx="3.2" ry="4" transform="rotate(40 13.5 -24.5)" fill="#c3c7d0"/></g><g data-do="toss" data-w="34" data-h="14"><circle cx="-17" cy="-24" r="2" fill="#c3c7d0"/></g>'
  },
  rules:{
    padel:{half:84}
  }
});
motif("Japanische Pagode",{
  things:{
    pagode:"<path d=\"M-68 1V-28M-42 1V-28M-74-28Q-55-32-36-28M-70-22H-40\" fill=\"none\" stroke=\"#efd2d9\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><path d=\"M10 1V-50H34V1Z\" fill=\"#dfe2ea\"/><path d=\"M-2-10H46L38-16H6ZM2-22H42L36-28H8ZM6-34H38L33-40H11ZM10-46H34L22-56Z\" fill=\"#c3c7d0\"/><path d=\"M22-56V-60\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\"/>"
  },
  rules:{
    pagode:{half:88}
  }
});
motif('Palme',{
  things:{
    palm:'<path d="M-24 1Q-8-5 10-4T28 1Z" fill="#dfe2ea" fill-opacity=".7"/><path d="M-4.6 1Q-0.95 -20.9 3.7 -38H6.3Q3.1 -19 0.8 1Z" fill="#c3c7d0"/><g fill="#dfe2ea"><path d="M5 -38Q16 -51 25 -35Q12.7 -45 5 -38Z"/><path d="M5 -38Q-6 -51 -15 -35Q-2.7 -45 5 -38Z"/><path d="M5 -38Q18 -43 21 -26Q14.1 -37 5 -38Z"/><path d="M5 -38Q-8 -43 -11 -26Q-4.1 -37 5 -38Z"/><path d="M5 -38Q11 -55 18 -48Q9.2 -49 5 -38Z"/><path d="M5 -38Q-1 -55 -8 -48Q0.8 -49 5 -38Z"/></g><circle cx="3" cy="-35.5" r="2" fill="#c3c7d0"/><circle cx="7.4" cy="-35.2" r="2" fill="#c3c7d0"/>'
  }
});
motif('Palmengruppe',{
  things:{
    palms:'<path d="M-52 1Q-30-6 0-4T54 1Z" fill="#dfe2ea" fill-opacity=".7"/><path d="M-29.6 1Q-27.9 -22.55 -34.3 -41H-31.7Q-25.8 -20.5 -24.2 1Z" fill="#c3c7d0"/><g fill="#dfe2ea"><path d="M-33 -41Q-22 -54 -13 -38Q-25.3 -48 -33 -41Z"/><path d="M-33 -41Q-44 -54 -53 -38Q-40.7 -48 -33 -41Z"/><path d="M-33 -41Q-20 -46 -17 -29Q-23.9 -40 -33 -41Z"/><path d="M-33 -41Q-46 -46 -49 -29Q-42.1 -40 -33 -41Z"/><path d="M-33 -41Q-27 -58 -20 -51Q-28.8 -52 -33 -41Z"/><path d="M-33 -41Q-39 -58 -46 -51Q-37.2 -52 -33 -41Z"/></g><circle cx="-35" cy="-38.5" r="2" fill="#c3c7d0"/><circle cx="-30.6" cy="-38.2" r="2" fill="#c3c7d0"/><path d="M24.4 1Q28.05 -19.8 32.7 -36H35.3Q32.1 -18 29.8 1Z" fill="#c3c7d0"/><g fill="#dfe2ea"><path d="M34 -36Q45 -49 54 -33Q41.7 -43 34 -36Z"/><path d="M34 -36Q23 -49 14 -33Q26.3 -43 34 -36Z"/><path d="M34 -36Q47 -41 50 -24Q43.1 -35 34 -36Z"/><path d="M34 -36Q21 -41 18 -24Q24.9 -35 34 -36Z"/><path d="M34 -36Q40 -53 47 -46Q38.2 -47 34 -36Z"/><path d="M34 -36Q28 -53 21 -46Q29.8 -47 34 -36Z"/></g><circle cx="32" cy="-33.5" r="2" fill="#c3c7d0"/><circle cx="36.4" cy="-33.2" r="2" fill="#c3c7d0"/><path d="M-29-19Q0 1 30-18Q0-5-29-19Z" fill="#c3c7d0"/><circle cx="-13" cy="-13" r="3" fill="#c3c7d0"/><path d="M-10-11 6-9 15-12" fill="none" stroke="#c3c7d0" stroke-width="3" stroke-linecap="round"/>'
  },
  rules:{
    palms:{half:54}
  }
});
motif('Kuhweide',{
  things:{
    pasture:'<path d="M-96 1Q-40-7 10-4T96 1Z" fill="#dfe2ea" fill-opacity=".6"/><g transform="translate(-56 0) scale(1 1)"><path d="M-13-8V1M-8-8V1M8-8V1M13-8V1" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round"/><path d="M-16-19Q-16-21-13-21H13Q17-21 17-16V-10Q17-7 13-7H-12Q-16-7-16-11Z" fill="#c3c7d0"/><path d="M-16-19Q-21-17-20-9" fill="none" stroke="#c3c7d0" stroke-width="1.5" stroke-linecap="round"/><path d="M-5-7Q-5-3-2-3T1-7Z" fill="#c3c7d0"/><path d="M-11-21Q-12-14-7-14T-3-21ZM3-12Q4-17 9-16T12-10 5-9 3-12Z" fill="white"/><g data-do="bob"><path d="M14-15 21-8" stroke="#c3c7d0" stroke-width="5" stroke-linecap="round"/><path d="M18-10 25-4 22-1 16-6Z" fill="#c3c7d0" stroke="#c3c7d0" stroke-width="1.5" stroke-linejoin="round"/><path d="M18-11 15-13M20-11 21-14" stroke="#c3c7d0" stroke-width="1.6" stroke-linecap="round"/></g></g><g transform="translate(-2 0) scale(-0.82 0.82)"><path d="M-13-8V1M-8-8V1M8-8V1M13-8V1" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round"/><path d="M-16-19Q-16-21-13-21H13Q17-21 17-16V-10Q17-7 13-7H-12Q-16-7-16-11Z" fill="#c3c7d0"/><path d="M-16-19Q-21-17-20-9" fill="none" stroke="#c3c7d0" stroke-width="1.5" stroke-linecap="round"/><path d="M-5-7Q-5-3-2-3T1-7Z" fill="#c3c7d0"/><path d="M-11-21Q-12-14-7-14T-3-21ZM3-12Q4-17 9-16T12-10 5-9 3-12Z" fill="white"/><g data-do="bob"><path d="M14-17 20-22" stroke="#c3c7d0" stroke-width="5" stroke-linecap="round"/><path d="M17-25H23L28-20 26-17H19Z" fill="#c3c7d0" stroke="#c3c7d0" stroke-width="1.5" stroke-linejoin="round"/><path d="M17-25 14-26M20-26 21-29" stroke="#c3c7d0" stroke-width="1.6" stroke-linecap="round"/></g></g><g transform="translate(48 0) scale(-1 1)"><path d="M-13-8V1M-8-8V1M8-8V1M13-8V1" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round"/><path d="M-16-19Q-16-21-13-21H13Q17-21 17-16V-10Q17-7 13-7H-12Q-16-7-16-11Z" fill="#c3c7d0"/><path d="M-16-19Q-21-17-20-9" fill="none" stroke="#c3c7d0" stroke-width="1.5" stroke-linecap="round"/><path d="M-5-7Q-5-3-2-3T1-7Z" fill="#c3c7d0"/><path d="M-11-21Q-12-14-7-14T-3-21ZM3-12Q4-17 9-16T12-10 5-9 3-12Z" fill="white"/><g data-do="bob"><path d="M14-15 21-8" stroke="#c3c7d0" stroke-width="5" stroke-linecap="round"/><path d="M18-10 25-4 22-1 16-6Z" fill="#c3c7d0" stroke="#c3c7d0" stroke-width="1.5" stroke-linejoin="round"/><path d="M18-11 15-13M20-11 21-14" stroke="#c3c7d0" stroke-width="1.6" stroke-linecap="round"/></g></g><path d="M-90 1V-12M-60 1V-12M-30 1V-12M0 1V-12M30 1V-12M60 1V-12M90 1V-12M-94-9H94M-94-4H94" stroke="#dfe2ea" stroke-width="2" stroke-linecap="round"/>'
  },
  rules:{
    pasture:{half:98}
  }
});
motif("Pferderennbahn",{
  things:{
    pferderennbahn:"<path d=\"M-94-8H94M-84 1V-12M-42 1V-12M0 1V-12M42 1V-12M84 1V-12\" fill=\"none\" stroke=\"white\" stroke-width=\"2\"/><path d=\"M-74-12V-34H74V-12Z\" fill=\"#dfe2ea\"/><path d=\"M-82-34 0-46 82-34Z\" fill=\"#c3c7d0\"/><path d=\"M-74-12H74\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\"/>"
  },
  rules:{
    pferderennbahn:{half:96}
  }
});
motif("Pferdeweide",{
  things:{
    pferdeweide:"<path d=\"M-92 1Q-44-6 4-4T92 1Z\" fill=\"#dfe2ea\" fill-opacity=\".6\"/><g transform=\"translate(-52 0)\"><path d=\"M-10-10V1M-6-10V1M6-10V1M10-10V1\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><path d=\"M-12-18H10V-10H-12Z\" fill=\"#c3c7d0\"/><path d=\"M8-17 15-28 21-25 18-22 14-24 11-14Z\" fill=\"#c3c7d0\"/><path d=\"M-12-17Q-18-12-16-4\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\"/></g><g transform=\"translate(4 0) scale(-0.9 0.9)\"><path d=\"M-10-10V1M-6-10V1M6-10V1M10-10V1\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><path d=\"M-12-18H10V-10H-12Z\" fill=\"#8b90a0\"/><path d=\"M8-17 16-10 21-8 18-6 12-12Z\" fill=\"#8b90a0\"/><path d=\"M-12-17Q-18-12-16-4\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.8\"/></g><g transform=\"translate(54 0)\"><path d=\"M-10-10V1M-6-10V1M6-10V1M10-10V1\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><path d=\"M-12-18H10V-10H-12Z\" fill=\"#c3c7d0\"/><path d=\"M8-17 15-28 21-25 18-22 14-24 11-14Z\" fill=\"#c3c7d0\"/></g><path d=\"M-88 1V-13M-44 1V-13M0 1V-13M44 1V-13M88 1V-13M-90-10H90M-90-5H90\" fill=\"none\" stroke=\"#dfe2ea\" stroke-width=\"1.8\"/>"
  },
  rules:{
    pferdeweide:{half:94}
  }
});
motif('Tanne',{
  things:{
    pine:'<path d="M0 1V-10" stroke="#c3c7d0" stroke-width="3" stroke-linecap="round"/><path d="M0-56 9-38H5L13-22H7L16-8H-16L-7-22H-13L-5-38H-9Z" fill="#dfe2ea"/>'
  }
});
motif('Tischtennis',{
  things:{
    pingpong:'<path d="M-26-13H26" stroke="#c3c7d0" stroke-width="3.4" stroke-linecap="round"/><path d="M0-14V-20" stroke="#c3c7d0" stroke-width="1.8"/><path d="M-19-12-22 1M19-12 22 1M-19-3H19" fill="none" stroke="#dfe2ea" stroke-width="2.2"/><path d="M-62 1H62" stroke="#dfe2ea" stroke-width="2.4" stroke-linecap="round"/><g transform="translate(-42 0)"><path d="M0-20V-11M0-20 6-20 10-22M0-20-5-15M0-11-4-5-6 0M0-11 4-5 6 0" fill="none" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-26" r="3.4" fill="#c3c7d0"/><circle cx="12.5" cy="-23.5" r="3" fill="#c3c7d0"/></g><g transform="translate(42 0) scale(-1 1)"><path d="M0-20V-11M0-20 6-20 10-22M0-20-5-15M0-11-4-5-6 0M0-11 4-5 6 0" fill="none" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-26" r="3.4" fill="#c3c7d0"/><circle cx="12.5" cy="-23.5" r="3" fill="#c3c7d0"/></g><g data-do="rally"><circle r="1.9" fill="#9aa0ae"/></g>'
  },
  rules:{
    pingpong:{half:62}
  }
});
motif("Planetarium",{
  things:{
    planetarium:"<path d=\"M-78 1V-12H78V1Z\" fill=\"#dfe2ea\"/><path d=\"M-56-12Q-56-52 0-52Q56-52 56-12Z\" fill=\"#cfd8f7\"/><ellipse cx=\"0\" cy=\"-32\" rx=\"68\" ry=\"8\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\" transform=\"rotate(-12 0 -32)\"/>"
  },
  rules:{
    planetarium:{half:88}
  }
});
motif("Polizeiwache",{
  things:{
    polizeiwache:"<path d=\"M-80 1V-38H80V1Z\" fill=\"#dfe2ea\"/><path d=\"M-80-28H80\" fill=\"none\" stroke=\"#cfd8f7\" stroke-width=\"6\"/><rect x=\"-64\" y=\"-20\" width=\"16\" height=\"10\" fill=\"white\"/><rect x=\"-36\" y=\"-20\" width=\"16\" height=\"10\" fill=\"white\"/><rect x=\"20\" y=\"-20\" width=\"16\" height=\"10\" fill=\"white\"/><rect x=\"48\" y=\"-20\" width=\"16\" height=\"10\" fill=\"white\"/><circle cx=\"0\" cy=\"-44\" r=\"6\" fill=\"#cfd8f7\"/>"
  },
  rules:{
    polizeiwache:{half:90}
  }
});
motif('Teich',{
  things:{
    pond:'<path d="M-30 1Q-24-7 0-7T30 1Z" fill="#dfe2ea"/><path d="M-22-4V-20M-26-4V-14M20-4V-17" stroke="#dfe2ea" stroke-width="2.4" stroke-linecap="round"/><path d="M-22-20v-6M20-17v-6" stroke="#dfe2ea" stroke-width="5" stroke-linecap="round"/>'
  }
});
motif('Schwimmbad',{
  things:{
    pool:'<path d="M-50 1V-34M-38 1V-34M-50-8H-38M-50-16H-38M-50-24H-38" stroke="#dfe2ea" stroke-width="2.6"/><path d="M-54-29H-20" stroke="#dfe2ea" stroke-width="4" stroke-linecap="round"/><g data-do="dive" data-w="34" data-h="42"><g transform="translate(-24 -31)"><path d="M0-17V-9M0-17 4-23M0-17-4-23M0-9-2 0M0-9 2 0" fill="none" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-22.5" r="3.4" fill="#c3c7d0"/></g></g><path d="M-22 1V-7H72V1Z" fill="#cfd8f7"/><path d="M-26 1V-9H-21V1ZM71 1V-9H76V1Z" fill="#dfe2ea"/><circle data-do="drop" data-x="-24" data-h="20" r="1.7" fill="#aab9f3"/><circle data-do="drop" data-x="-17" data-h="33" r="2" fill="#aab9f3"/><circle data-do="drop" data-x="-10" data-h="24" r="1.6" fill="#aab9f3"/><circle data-do="drop" data-x="-5" data-h="42" r="2.2" fill="#aab9f3"/><circle data-do="drop" data-x="1" data-h="30" r="1.7" fill="#aab9f3"/><circle data-do="drop" data-x="6" data-h="44" r="2" fill="#aab9f3"/><circle data-do="drop" data-x="11" data-h="26" r="1.8" fill="#aab9f3"/><circle data-do="drop" data-x="18" data-h="34" r="2" fill="#aab9f3"/><circle data-do="drop" data-x="26" data-h="21" r="1.6" fill="#aab9f3"/><path data-do="splash" d="M-4-8Q-7-15-12-17M9-8V-19M22-8Q25-15 30-17" fill="none" stroke="#aab9f3" stroke-width="2.6" stroke-linecap="round"/><g data-do="drift"><circle cx="50" cy="-9" r="3.4" fill="#c3c7d0"/><path d="M46-6 40-12 35-7" fill="none" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>'
  },
  rules:{
    pool:{half:76}
  }
});
motif('Pappeln',{
  things:{
    poplars:'<path d="M-24 1V-8M0 1V-8M24 1V-8" stroke="#dfe2ea" stroke-width="3"/><path d="M-24-50q9 22 6 38-6 7-12 0-3-16 6-38ZM0-57q10 26 6 45-6 7-12 0-4-19 6-45ZM24-46q8 20 6 34-6 7-12 0-2-14 6-34Z" fill="#dfe2ea"/>'
  }
});
motif('Kraftwerk',{
  things:{
    powerplant:'<path d="M-46 1Q-36-20-43-39H-17Q-24-20-14 1ZM-10 1Q0-20-7-39H19Q12-20 22 1Z" fill="#dfe2ea"/><path d="M-43-39H-17M-7-39H19" stroke="#c3c7d0" stroke-width="2"/><path d="M27 1V-14H60V1ZM40-14V-44H46V-14Z" fill="#dfe2ea"/><path d="M40-40H46M40-34H46" stroke="#c3c7d0" stroke-width="2"/><g data-do="drift" fill="#dfe2ea" fill-opacity=".7"><circle cx="-33" cy="-45" r="6"/><circle cx="-25" cy="-50" r="7"/><circle cx="-14" cy="-54" r="6"/><circle cx="3" cy="-45" r="6"/><circle cx="11" cy="-50" r="7"/><circle cx="22" cy="-54" r="6"/></g>'
  },
  rules:{
    powerplant:{half:64}
  }
});
motif("Pumpspeicherwerk",{
  things:{
    pumpspeicher:"<path d=\"M-94 1-24-48H46L94 1Z\" fill=\"#dfe2ea\"/><path d=\"M-20-48H42V-42H-20Z\" fill=\"#cfd8f7\"/><path d=\"M-16-44-68 1M-6-44-56 1\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"3\"/><rect x=\"-82\" y=\"-14\" width=\"28\" height=\"15\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    pumpspeicher:{half:96}
  }
});
motif('Strommast',{
  things:{
    pylon:'<path d="M-8 1 0-54 8 1M-6-14H6M-4-28H4M-14-40H14M-10-48H10M-6-14 4-28M6-14-4-28" fill="none" stroke="#dfe2ea" stroke-width="2.2" stroke-linejoin="round"/>'
  }
});
motif("Pyramiden & Sphinx",{
  things:{
    pyramiden:"<path d=\"M-96 1-58-48-20 1Z\" fill=\"#f0dcc8\"/><path d=\"M-58-48-44 1-20 1Z\" fill=\"#dfe2ea\"/><path d=\"M-40 1 6-58 52 1Z\" fill=\"#f0dcc8\"/><path d=\"M6-58 24 1 52 1Z\" fill=\"#dfe2ea\"/><path d=\"M32 1 62-36 92 1Z\" fill=\"#f0dcc8\"/><path d=\"M56 1V-14H86V-6H94V1Z\" fill=\"#c3c7d0\"/><circle cx=\"84\" cy=\"-18\" r=\"5\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    pyramiden:{half:98}
  }
});
motif("Radioteleskop",{
  things:{
    radioteleskop:"<path d=\"M-28 1-14-24H14L28 1ZM-14-24 14-6M14-24-14-6\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><path d=\"M-46-38Q0-16 46-52\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"4.5\" stroke-linecap=\"round\"/><path d=\"M-42-38 2-56 42-52M0-28 2-56\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><circle cx=\"2\" cy=\"-56\" r=\"2.5\" fill=\"#8b90a0\"/>"
  },
  rules:{
    radioteleskop:{half:82}
  }
});
motif('Bahnstrecke',{
  things:{
    railway:'<linearGradient id="far-off"><stop offset="0" stop-color="black"/><stop offset=".2" stop-color="white"/><stop offset=".8" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><mask id="railway" maskUnits="userSpaceOnUse" x="-345" y="-70" width="690" height="80"><path d="M-345-70H345V10H-345Z" fill="url(#far-off)"/></mask><g mask="url(#railway)"><path d="M-290-2V-38M-290-35H-281M10-2V-38M10-35H19M310-2V-38M310-35H319M-581-33Q-431-27-281-33Q-131-27 19-33Q169-27 319-33Q469-27 619-33" fill="none" stroke="#dfe2ea" stroke-width="1.6"/><g data-do="ride" data-w="860"><g transform="translate(-500 0)"><path d="M0-7V-22Q0-24 2-24H44Q46-24 46-22V-7Z" fill="#c3c7d0"/><path d="M5-20h7v6h-7ZM15-20h7v6h-7ZM25-20h7v6h-7ZM35-20h7v6h-7Z" fill="white"/><circle cx="9" cy="-5" r="2.6" fill="#c3c7d0"/><circle cx="15" cy="-5" r="2.6" fill="#c3c7d0"/><circle cx="31" cy="-5" r="2.6" fill="#c3c7d0"/><circle cx="37" cy="-5" r="2.6" fill="#c3c7d0"/><path d="M48-7V-22Q48-24 50-24H92Q94-24 94-22V-7Z" fill="#c3c7d0"/><path d="M53-20h7v6h-7ZM63-20h7v6h-7ZM73-20h7v6h-7ZM83-20h7v6h-7Z" fill="white"/><circle cx="57" cy="-5" r="2.6" fill="#c3c7d0"/><circle cx="63" cy="-5" r="2.6" fill="#c3c7d0"/><circle cx="79" cy="-5" r="2.6" fill="#c3c7d0"/><circle cx="85" cy="-5" r="2.6" fill="#c3c7d0"/><path d="M96-7V-24H126Q138-22 143-10L142-7Z" fill="#c3c7d0"/><path d="M122-21H129Q134-19 137-14H122ZM100-20h7v6h-7ZM110-20h7v6h-7Z" fill="white"/><circle cx="105" cy="-5" r="2.6" fill="#c3c7d0"/><circle cx="111" cy="-5" r="2.6" fill="#c3c7d0"/><circle cx="128" cy="-5" r="2.6" fill="#c3c7d0"/><circle cx="134" cy="-5" r="2.6" fill="#c3c7d0"/></g></g><path d="M-345 1V-2.5H345V1Z" fill="#dfe2ea"/></g>'
  },
  rules:{
    railway:{half:345}
  }
});
motif("Rapsfeld",{
  things:{
    rapsfeld:"<path d=\"M-94 1Q-44-22 0-16Q48-24 94 1Z\" fill=\"#fbe6b8\"/><path d=\"M-84 1Q-36-10 10-8Q54-12 88 1Z\" fill=\"#e3eee9\"/><circle cx=\"-64\" cy=\"-18\" r=\"7\" fill=\"#a9cdb8\"/><circle cx=\"-54\" cy=\"-16\" r=\"6\" fill=\"#a9cdb8\"/><circle cx=\"62\" cy=\"-16\" r=\"8\" fill=\"#a9cdb8\"/>"
  },
  rules:{
    rapsfeld:{half:96}
  }
});
motif("Reihenhaussiedlung",{
  things:{
    reihenhaus:"<path d=\"M-84 1V-24L-70-36-56-24V1ZM-56 1V-24L-42-36-28-24V1ZM-28 1V-24L-14-36 0-24V1ZM0 1V-24L14-36 28-24V1ZM28 1V-24L42-36 56-24V1ZM56 1V-24L70-36 84-24V1Z\" fill=\"#dfe2ea\"/><path d=\"M-84-24-70-36-56-24-42-36-28-24-14-36 0-24 14-36 28-24 42-36 56-24 70-36 84-24\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><path d=\"M-76-18h8v6h-8ZM-48-18h8v6h-8ZM-20-18h8v6h-8ZM8-18h8v6H8ZM36-18h8v6H36ZM64-18h8v6H64Z\" fill=\"white\"/>"
  },
  rules:{
    reihenhaus:{half:92}
  }
});
motif("Reisterrassen",{
  things:{
    reisterrassen:"<path d=\"M-94 1Q-48-44 0-48Q48-44 94 1Z\" fill=\"#e3eee9\"/><path d=\"M-84-8Q-40-20 0-22Q40-20 84-8\" fill=\"none\" stroke=\"#a9cdb8\" stroke-width=\"2.6\"/><path d=\"M-72-18Q-34-30 0-31Q34-30 72-18\" fill=\"none\" stroke=\"#a9cdb8\" stroke-width=\"2.4\"/><path d=\"M-56-28Q-26-39 0-40Q26-39 56-28\" fill=\"none\" stroke=\"#a9cdb8\" stroke-width=\"2.2\"/><path d=\"M-36-38Q-16-46 0-47Q16-46 36-38\" fill=\"none\" stroke=\"#cfd8f7\" stroke-width=\"2\"/><path d=\"M-12-48V-55H12V-48Z\" fill=\"#c3c7d0\"/><path d=\"M-16-55 0-60 16-55Z\" fill=\"#8b90a0\"/>"
  },
  rules:{
    reisterrassen:{half:96}
  }
});
motif("Mittelalterliche Burg",{
  things:{
    ritterburg:"<path d=\"M-82 1V-28H-68V-22H-54V-28H-40V-22H40V-28H54V-22H68V-28H82V1Z\" fill=\"#dfe2ea\"/><path d=\"M-24 1V-52H-14V-46H-4V-52H6V-46H16V-52H24V1Z\" fill=\"#c3c7d0\"/><path d=\"M-12 1V-16Q0-24 12-16V1Z\" fill=\"#8b90a0\"/><path d=\"M-10-12 10-2M-10-2 10-12\" fill=\"none\" stroke=\"white\" stroke-width=\"1.2\"/>"
  },
  rules:{
    ritterburg:{half:92}
  }
});
motif("Ruderclub-Bootshaus",{
  things:{
    ruderclub:"<path d=\"M-90 1H90V-7H-90Z\" fill=\"#cfd8f7\"/><path d=\"M-64-7V-14M-24-7V-14M24-7V-14M64-7V-14\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.4\"/><path d=\"M-74-14V-36H74V-14Z\" fill=\"#dfe2ea\"/><path d=\"M-78-36 0-50 78-36Z\" fill=\"#c3c7d0\"/><rect x=\"-54\" y=\"-28\" width=\"22\" height=\"10\" fill=\"white\"/><rect x=\"32\" y=\"-28\" width=\"22\" height=\"10\" fill=\"white\"/>"
  },
  rules:{
    ruderclub:{half:92}
  }
});
motif('Burgruine',{
  things:{
    ruin:'<path d="M-62 1Q-34-24-10-25H14Q38-22 62 1Z" fill="#dfe2ea"/><path d="M-18-24V-46H-14V-42H-10V-46H-6V-42H-2V-46H2V-24ZM2-24V-34H12L16-30H22L26-24Z" fill="#c3c7d0"/><path d="M-10-36V-32M8-29V-25" stroke="white" stroke-width="2.6" stroke-linecap="round"/><path d="M-8-46V-55" stroke="#c3c7d0" stroke-width="1.4"/><path d="M-8-55 1-52-8-49Z" fill="#c3c7d0"/>'
  },
  rules:{
    ruin:{half:62}
  }
});
motif("Sanddünen mit Strandkörben",{
  things:{
    sandduenen:"<path d=\"M-94 1Q-44-24 0-12Q46-26 94 1Z\" fill=\"#f0dcc8\"/><path d=\"M-54-12V-24Q-46-28-38-24V-12Z\" fill=\"#cfd8f7\"/><path d=\"M22-14V-26Q30-30 38-26V-14Z\" fill=\"#efd2d9\"/><path d=\"M-76-14-72-24M-70-14-68-22M64-12 68-22M70-12 72-20\" fill=\"none\" stroke=\"#a9cdb8\" stroke-width=\"1.6\"/>"
  },
  rules:{
    sandduenen:{half:96}
  }
});
motif("Griechisches Küstendorf",{
  things:{
    santorin:"<path d=\"M-92 1-54-28 18-40 92 1Z\" fill=\"#dfe2ea\"/><rect x=\"-74\" y=\"-24\" width=\"24\" height=\"25\" fill=\"white\" stroke=\"#dfe2ea\"/><rect x=\"-46\" y=\"-34\" width=\"28\" height=\"35\" fill=\"white\" stroke=\"#dfe2ea\"/><path d=\"M-44-34Q-32-48-20-34Z\" fill=\"#cfd8f7\"/><rect x=\"-12\" y=\"-38\" width=\"32\" height=\"39\" fill=\"white\" stroke=\"#dfe2ea\"/><path d=\"M-10-38Q4-54 18-38Z\" fill=\"#cfd8f7\"/><rect x=\"26\" y=\"-30\" width=\"26\" height=\"31\" fill=\"white\" stroke=\"#dfe2ea\"/><path d=\"M28-30Q39-42 50-30Z\" fill=\"#cfd8f7\"/><rect x=\"56\" y=\"-20\" width=\"22\" height=\"21\" fill=\"white\" stroke=\"#dfe2ea\"/>"
  },
  rules:{
    santorin:{half:94}
  }
});
motif("Savanne mit Giraffen",{
  things:{
    savanne:"<path d=\"M-74 1V-34M-74-24-86-32M-74-24-62-32\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2.4\"/><path d=\"M-92-34Q-74-42-56-34Z\" fill=\"#a9cdb8\"/><path d=\"M62 1V-30M62-22 52-28M62-22 72-28\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2.2\"/><path d=\"M46-30Q62-38 78-30Z\" fill=\"#a9cdb8\"/><g transform=\"translate(-14 0)\"><path d=\"M-6-14V1M6-14V1\" fill=\"none\" stroke=\"#f0dcc8\" stroke-width=\"2\"/><path d=\"M-8-22H8V-14H-8Z\" fill=\"#f0dcc8\"/><path d=\"M5-20 12-46 18-45 16-41 12-41 7-16Z\" fill=\"#f0dcc8\"/></g><g transform=\"translate(22 0)\"><path d=\"M-5-11V1M5-11V1\" fill=\"none\" stroke=\"#f0dcc8\" stroke-width=\"1.8\"/><path d=\"M-6-17H6V-11H-6Z\" fill=\"#f0dcc8\"/><path d=\"M4-16 9-36 14-35 12-32 9-32 5-13Z\" fill=\"#f0dcc8\"/></g>"
  },
  rules:{
    savanne:{half:94}
  }
});
motif('Sägewerk',{
  things:{
    sawmill:'<path d="M-66 1V-24H-4V1Z" fill="#dfe2ea"/><path d="M-70-24-35-40 0-24Z" fill="#c3c7d0"/><path d="M-56-16H-14V1H-56Z" fill="white"/><g data-do="spin" data-x="-32" data-y="-9" data-r="9"><path d="M9.0 0.0L6.6 1.8L7.8 4.5L4.8 4.8L4.5 7.8L1.8 6.6L0.0 9.0L-1.8 6.6L-4.5 7.8L-4.8 4.8L-7.8 4.5L-6.6 1.8L-9.0 0.0L-6.6 -1.8L-7.8 -4.5L-4.8 -4.8L-4.5 -7.8L-1.8 -6.6L-0.0 -9.0L1.8 -6.6L4.5 -7.8L4.8 -4.8L7.8 -4.5L6.6 -1.8Z" fill="#8b90a0"/><circle cx="0" cy="0" r="1.8" fill="white"/></g><path d="M-62-6H12V1H-62Z" fill="#c3c7d0"/><circle cx="24" cy="-4" r="4.6" fill="#c3c7d0"/><circle cx="24" cy="-4" r="2.2" fill="#dfe2ea"/><circle cx="34" cy="-4" r="4.6" fill="#c3c7d0"/><circle cx="34" cy="-4" r="2.2" fill="#dfe2ea"/><circle cx="44" cy="-4" r="4.6" fill="#c3c7d0"/><circle cx="44" cy="-4" r="2.2" fill="#dfe2ea"/><circle cx="54" cy="-4" r="4.6" fill="#c3c7d0"/><circle cx="54" cy="-4" r="2.2" fill="#dfe2ea"/><circle cx="29" cy="-12" r="4.6" fill="#c3c7d0"/><circle cx="29" cy="-12" r="2.2" fill="#dfe2ea"/><circle cx="39" cy="-12" r="4.6" fill="#c3c7d0"/><circle cx="39" cy="-12" r="2.2" fill="#dfe2ea"/><circle cx="49" cy="-12" r="4.6" fill="#c3c7d0"/><circle cx="49" cy="-12" r="2.2" fill="#dfe2ea"/><circle cx="34" cy="-20" r="4.6" fill="#c3c7d0"/><circle cx="34" cy="-20" r="2.2" fill="#dfe2ea"/><circle cx="44" cy="-20" r="4.6" fill="#c3c7d0"/><circle cx="44" cy="-20" r="2.2" fill="#dfe2ea"/><path d="M10 1V-46M10-46 34-38M34-38V-28" fill="none" stroke="#c3c7d0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  rules:{
    sawmill:{half:72}
  }
});
motif("Schafweide",{
  things:{
    schafweide:"<path d=\"M-90 1Q-44-6 0-4T90 1Z\" fill=\"#dfe2ea\" fill-opacity=\".6\"/><g transform=\"translate(-52 0)\"><path d=\"M-6-4V1M6-4V1\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\"/><ellipse cx=\"0\" cy=\"-9\" rx=\"10\" ry=\"6.5\" fill=\"white\" stroke=\"#c3c7d0\" stroke-width=\"1.5\"/><circle cx=\"11\" cy=\"-10\" r=\"3.5\" fill=\"#8b90a0\"/></g><g transform=\"translate(-10 0)\"><path d=\"M-6-4V1M6-4V1\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\"/><ellipse cx=\"0\" cy=\"-9\" rx=\"10\" ry=\"6.5\" fill=\"white\" stroke=\"#c3c7d0\" stroke-width=\"1.5\"/><circle cx=\"-11\" cy=\"-10\" r=\"3.5\" fill=\"#8b90a0\"/></g><g transform=\"translate(34 0)\"><path d=\"M-6-4V1M6-4V1\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\"/><ellipse cx=\"0\" cy=\"-9\" rx=\"10\" ry=\"6.5\" fill=\"white\" stroke=\"#c3c7d0\" stroke-width=\"1.5\"/><circle cx=\"11\" cy=\"-8\" r=\"3.5\" fill=\"#8b90a0\"/></g><g transform=\"translate(68 0) scale(0.8)\"><path d=\"M-6-4V1M6-4V1\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\"/><ellipse cx=\"0\" cy=\"-9\" rx=\"10\" ry=\"6.5\" fill=\"white\" stroke=\"#c3c7d0\" stroke-width=\"1.5\"/><circle cx=\"-11\" cy=\"-10\" r=\"3.5\" fill=\"#8b90a0\"/></g><path d=\"M-86 1V-11M-42 1V-11M0 1V-11M42 1V-11M86 1V-11M-88-8H88\" fill=\"none\" stroke=\"#dfe2ea\" stroke-width=\"1.6\"/>"
  },
  rules:{
    schafweide:{half:92}
  }
});
motif('Feldscheune mit Strohballen',{
  things:{
    scheuneFeld:'<path d="M-86 1Q-20-10 40-8T86 1Z" fill="#efe6cf"/><path d="M-62 1V-26L-30-42L2-26V1Z" fill="#e5d7c8"/><path d="M-66-24L-30-44L6-24" fill="none" stroke="#d0b7a4" stroke-width="3" stroke-linecap="round"/><rect x="-40" y="-16" width="20" height="17" fill="#d3c4b5"/><circle cx="34" cy="-8" r="9" fill="#f3e2b2"/><circle cx="54" cy="-8" r="9" fill="#f3e2b2"/><circle cx="44" cy="-21" r="8" fill="#ebd69d"/>'
  },
  rules:{
    scheuneFeld:{half:90}
  }
});
motif("Schiffshebewerk",{
  things:{
    schiffshebewerk:"<path d=\"M-86 1V-50H-64V1M64 1V-50H86V1M-86-50H86M-64-28H64\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.4\"/><rect x=\"-56\" y=\"-32\" width=\"112\" height=\"12\" fill=\"#cfd8f7\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><path d=\"M-36-32H36L30-38H-30Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    schiffshebewerk:{half:94}
  }
});
motif("Beobachtungsturm im Schilf",{
  things:{
    schilfturm:"<path d=\"M-84 1V-20M-74 1V-24M-64 1V-18M56 1V-22M66 1V-26M76 1V-18\" fill=\"none\" stroke=\"#a9cdb8\" stroke-width=\"2.2\"/><path d=\"M-16 1-10-32H10L16 1M-12-16H12\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.2\"/><rect x=\"-14\" y=\"-44\" width=\"28\" height=\"12\" fill=\"#dfe2ea\"/><path d=\"M-18-44 0-52 18-44Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    schilfturm:{half:90}
  }
});
motif("Schmetterlingshaus",{
  things:{
    schmetterlingshaus:"<path d=\"M-72 1Q-72-46 0-46Q72-46 72 1Z\" fill=\"#cfd8f7\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><ellipse cx=\"-24\" cy=\"-24\" rx=\"5\" ry=\"3.5\" fill=\"#efd2d9\"/><ellipse cx=\"-18\" cy=\"-24\" rx=\"5\" ry=\"3.5\" fill=\"#efd2d9\"/><ellipse cx=\"20\" cy=\"-28\" rx=\"5\" ry=\"3.5\" fill=\"#fbe6b8\"/><ellipse cx=\"26\" cy=\"-28\" rx=\"5\" ry=\"3.5\" fill=\"#fbe6b8\"/>"
  },
  rules:{
    schmetterlingshaus:{half:90}
  }
});
motif("Dorfschmiede",{
  things:{
    schmiede:"<path d=\"M-72 1V-28H72V1Z\" fill=\"#c3c7d0\"/><path d=\"M-76-28 0-44 76-28Z\" fill=\"#8b90a0\"/><path d=\"M40-36V-52H50V-36Z\" fill=\"#8b90a0\"/><circle cx=\"48\" cy=\"-56\" r=\"3.5\" fill=\"#dfe2ea\"/><path d=\"M-24 1V-18Q0-26 24-18V1Z\" fill=\"#dfe2ea\"/><path d=\"M-12-8H12L8-2H-8Z\" fill=\"#8b90a0\"/>"
  },
  rules:{
    schmiede:{half:82}
  }
});
motif("Schokoladenfabrik",{
  things:{
    schokoladenfabrik:"<path d=\"M-84 1V-30L-58-40V-30L-32-40V-30L-6-40V1Z\" fill=\"#f0dcc8\"/><path d=\"M-6 1V-26H62V1Z\" fill=\"#dfe2ea\"/><path d=\"M40-26V-48H52V-26Z\" fill=\"#c3c7d0\"/><circle cx=\"48\" cy=\"-52\" r=\"3.5\" fill=\"#efd2d9\"/><circle cx=\"57\" cy=\"-54\" r=\"4\" fill=\"#efd2d9\"/><circle cx=\"66\" cy=\"-52\" r=\"3.5\" fill=\"#efd2d9\"/><rect x=\"-72\" y=\"-22\" width=\"12\" height=\"10\" fill=\"white\"/><rect x=\"-46\" y=\"-22\" width=\"12\" height=\"10\" fill=\"white\"/><rect x=\"8\" y=\"-18\" width=\"18\" height=\"10\" fill=\"white\"/>"
  },
  rules:{
    schokoladenfabrik:{half:92}
  }
});
motif("Schrebergarten-Kolonie",{
  things:{
    schrebergarten:"<path d=\"M-84 1V-16H-46V1ZM-88-16-65-26-42-16Z\" fill=\"#e3eee9\"/><path d=\"M-20 1V-16H18V1ZM-24-16-1-26 22-16Z\" fill=\"#f0dcc8\"/><path d=\"M44 1V-16H82V1ZM40-16 63-26 86-16Z\" fill=\"#dfe2ea\"/><path d=\"M-92-4H92\" fill=\"none\" stroke=\"#a9cdb8\" stroke-width=\"5\" stroke-dasharray=\"18 14\"/>"
  },
  rules:{
    schrebergarten:{half:94}
  }
});
motif("Schule mit Pausenhof",{
  things:{
    schuleHof:"<path d=\"M-86 1V-36H44V1Z\" fill=\"#dfe2ea\"/><path d=\"M-90-36-21-50 48-36Z\" fill=\"#c3c7d0\"/><rect x=\"-72\" y=\"-26\" width=\"16\" height=\"10\" fill=\"white\"/><rect x=\"-46\" y=\"-26\" width=\"16\" height=\"10\" fill=\"white\"/><rect x=\"-20\" y=\"-26\" width=\"16\" height=\"10\" fill=\"white\"/><rect x=\"10\" y=\"-26\" width=\"16\" height=\"10\" fill=\"white\"/><path d=\"M68 1V-30M62-30H74M62-24H68\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/>"
  },
  rules:{
    schuleHof:{half:94}
  }
});
motif("Holzhäuser am See",{
  things:{
    schwedenHaeuser:"<path d=\"M-92 1H92V-6H-92Z\" fill=\"#cfd8f7\"/><path d=\"M-78-6V-26H-38V-6ZM-82-26-58-40-34-26Z\" fill=\"#efd2d9\"/><path d=\"M-20-6V-28H24V-6ZM-24-28 2-42 28-28Z\" fill=\"#efd2d9\"/><path d=\"M40-6V-24H78V-6ZM36-24 59-36 82-24Z\" fill=\"#efd2d9\"/><rect x=\"-66\" y=\"-20\" width=\"10\" height=\"8\" fill=\"white\"/><rect x=\"-6\" y=\"-22\" width=\"12\" height=\"8\" fill=\"white\"/><rect x=\"52\" y=\"-18\" width=\"10\" height=\"7\" fill=\"white\"/>"
  },
  rules:{
    schwedenHaeuser:{half:94}
  }
});
motif("Schweineweide",{
  things:{
    schweineweide:"<path d=\"M-84 1V-18L-64-24-44-18V1Z\" fill=\"#dfe2ea\"/><path d=\"M-86-18-64-26-42-18Z\" fill=\"#c3c7d0\"/><g transform=\"translate(-14 0)\"><path d=\"M-6-4V1M6-4V1\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"-8\" rx=\"11\" ry=\"6.5\" fill=\"#efd2d9\" stroke=\"#c3c7d0\" stroke-width=\"1.3\"/><circle cx=\"11\" cy=\"-9\" r=\"3.5\" fill=\"#efd2d9\" stroke=\"#c3c7d0\" stroke-width=\"1.2\"/><path d=\"M-11-9Q-15-11-13-7\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.3\"/></g><g transform=\"translate(30 0) scale(-0.9 0.9)\"><path d=\"M-6-4V1M6-4V1\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"-8\" rx=\"11\" ry=\"6.5\" fill=\"#efd2d9\" stroke=\"#c3c7d0\" stroke-width=\"1.3\"/><circle cx=\"11\" cy=\"-9\" r=\"3.5\" fill=\"#efd2d9\" stroke=\"#c3c7d0\" stroke-width=\"1.2\"/></g><g transform=\"translate(66 0) scale(0.75)\"><path d=\"M-6-4V1M6-4V1\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"-8\" rx=\"11\" ry=\"6.5\" fill=\"#efd2d9\" stroke=\"#c3c7d0\" stroke-width=\"1.3\"/><circle cx=\"11\" cy=\"-9\" r=\"3.5\" fill=\"#efd2d9\" stroke=\"#c3c7d0\" stroke-width=\"1.2\"/></g>"
  },
  rules:{
    schweineweide:{half:90}
  }
});
motif("Seehundbank am Meer",{
  things:{
    seehundbank:"<path d=\"M-92 1H92V-7H-92Z\" fill=\"#cfd8f7\"/><path d=\"M-66-7Q0-18 66-7Z\" fill=\"#f0dcc8\"/><ellipse cx=\"-32\" cy=\"-14\" rx=\"10\" ry=\"4\" fill=\"#8b90a0\"/><ellipse cx=\"4\" cy=\"-16\" rx=\"11\" ry=\"4.5\" fill=\"#c3c7d0\"/><ellipse cx=\"38\" cy=\"-13\" rx=\"9\" ry=\"3.8\" fill=\"#8b90a0\"/>"
  },
  rules:{
    seehundbank:{half:94}
  }
});
motif("Seenplatte mit Segelbooten",{
  things:{
    seenplatte:"<path d=\"M-94 1H94V-7H-94Z\" fill=\"#cfd8f7\"/><path d=\"M-60-7-50-32-44-7ZM-10-7 2-38 10-7ZM46-7 56-30 62-7Z\" fill=\"white\" stroke=\"#c3c7d0\" stroke-width=\"1.2\"/><path d=\"M-64-7H-40M-14-7H14M42-7H66\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/>"
  },
  rules:{
    seenplatte:{half:96}
  }
});
motif("Seerosenteich",{
  things:{
    seerosenteich:"<ellipse cx=\"0\" cy=\"-3\" rx=\"88\" ry=\"6\" fill=\"#cfd8f7\"/><ellipse cx=\"-54\" cy=\"-4\" rx=\"8\" ry=\"2.2\" fill=\"#a9cdb8\"/><circle cx=\"-54\" cy=\"-6\" r=\"2.2\" fill=\"#efd2d9\"/><ellipse cx=\"52\" cy=\"-3\" rx=\"8\" ry=\"2.2\" fill=\"#a9cdb8\"/><circle cx=\"52\" cy=\"-5\" r=\"2.2\" fill=\"#efd2d9\"/><path d=\"M-34-4Q0-26 34-4\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"3.6\" stroke-linecap=\"round\"/><path d=\"M-28-8Q0-28 28-8\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.6\"/>"
  },
  rules:{
    seerosenteich:{half:92}
  }
});
motif("Segel-Marina",{
  things:{
    segelMarina:"<path d=\"M-94 1H94V-6H-94Z\" fill=\"#cfd8f7\"/><path d=\"M-74-6V-44M-52-6V-50M-30-6V-40M-8-6V-52M14-6V-44M36-6V-48M58-6V-42M78-6V-46\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\"/><path d=\"M-80-6H-66M-58-6H-44M-36-6H-22M-14-6H0M8-6H22M30-6H44M52-6H66M72-6H86\" fill=\"none\" stroke=\"white\" stroke-width=\"3.4\"/>"
  },
  rules:{
    segelMarina:{half:96}
  }
});
motif("Seilbahn am Berg",{
  things:{
    seilbahnBerg:"<path d=\"M-94 1 30-54 94 1Z\" fill=\"#dfe2ea\"/><path d=\"M18-50H42V-38H18Z\" fill=\"#c3c7d0\"/><path d=\"M-86-14 30-48\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\"/><path d=\"M-54-23V-15M-60-15H-48V-7H-60Z\" fill=\"#cfd8f7\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/><path d=\"M-8-37V-29M-14-29H-2V-21H-14Z\" fill=\"#efd2d9\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/><path d=\"M-86 1V-14\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.6\"/>"
  },
  rules:{
    seilbahnBerg:{half:96}
  }
});
motif("Sessellift",{
  things:{
    sessellift:"<path d=\"M-94 1 40-44 94 1Z\" fill=\"#dfe2ea\"/><path d=\"M-80-12 60-48\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.5\"/><path d=\"M-56 1V-18M2 1V-33M56 1V-47\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.4\"/><path d=\"M-30-25V-15H-22M24-39V-29H32\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\"/>"
  },
  rules:{
    sessellift:{half:96}
  }
});
motif('Läden',{
  things:{
    shops:'<path d="M-56 1V-30H-22V1ZM-20 1V-38H14V1ZM16 1V-26H56V1ZM16-26Q36-42 56-26Z" fill="#dfe2ea"/><path d="M-52 -27h4v4h-4ZM-44 -27h4v4h-4ZM-36 -27h4v4h-4ZM-52 -19h4v4h-4ZM-44 -19h4v4h-4ZM-36 -19h4v4h-4ZM-16 -35h4v4h-4ZM-8 -35h4v4h-4ZM0 -35h4v4h-4ZM-16 -27h4v4h-4ZM-8 -27h4v4h-4ZM0 -27h4v4h-4ZM-16 -19h4v4h-4ZM-8 -19h4v4h-4ZM0 -19h4v4h-4ZM21 -22h4v5h-4ZM29 -22h4v5h-4ZM37 -22h4v5h-4ZM45 -22h4v5h-4ZM-52 1V-8H-40V1ZM-36 1V-8H-26V1ZM-16 1V-8H-4V1ZM0 1V-8H10V1ZM22 1V-8H34V1ZM38 1V-8H50V1Z" fill="white"/><path d="M-54-10H-24L-22-6H-56ZM-18-10H12L14-6H-20ZM18-10H54L56-6H16Z" fill="#c3c7d0"/>'
  }
});
motif('Sträucher',{
  things:{
    shrubs:'<path d="M-43 1Q-46 -8.25 -36.25 -10.2Q-32.5 -16.8 -25.75 -14.1Q-19 -15.3 -17.2 -8.7Q-9 -6 -13 1Z" fill="#dfe2ea"/><path d="M2 1Q-1 -11.55 11 -14.28Q16 -23.52 25 -19.74Q34 -21.42 36.4 -12.18Q46 -8.4 42 1Z" fill="#dfe2ea"/><path d="M-20 1Q-23 -6.6 -12.35 -8.16Q-8.1 -13.44 -0.45 -11.28Q7.2 -12.24 9.24 -6.96Q18 -4.8 14 1Z" fill="#d3d7e1"/><circle cx="16" cy="-12" r="1.5" fill="white"/><circle cx="25" cy="-15" r="1.5" fill="white"/><circle cx="30" cy="-8" r="1.5" fill="white"/><circle cx="-32" cy="-8" r="1.5" fill="white"/><circle cx="-24" cy="-10" r="1.5" fill="white"/>'
  },
  rules:{
    shrubs:{half:44}
  }
});
motif('Bauernhof mit Futtersilo',{
  things:{
    siloHof:'<path d="M-76 1V-24L-44-38L-12-24V1Z" fill="#e8e2dc"/><path d="M-80-22L-44-40L-8-22" fill="none" stroke="#d4b8a8" stroke-width="3"/><rect x="4" y="-44" width="22" height="45" rx="3" fill="#dfe2ea"/><path d="M4-44Q15-54 26-44Z" fill="#cfd4e0"/><rect x="34" y="-22" width="44" height="23" fill="#e4e7ef"/><path d="M32-22L56-34L80-22Z" fill="#d5dce8"/>'
  },
  rules:{
    siloHof:{half:92}
  }
});
motif('Skatepark',{
  things:{
    skatepark:'<path d="M-68 1V-23.3H-38.8A44 44 0 0 0 38.8 -23.3H68V1Z" fill="#dfe2ea"/><g transform="translate(58 -23.3) scale(-1 1)"><path d="M0-20V-11M0-20 5-13M0-20-6-24-7-29M0-11-3 0M0-11 3 0" fill="none" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-26" r="3.4" fill="#c3c7d0"/></g><g data-do="pipe" data-r="44"><g transform="translate(0 0)"><path d="M1-19-2-11M1-19 9-20M1-19-8-20M-2-11 5-8 4-3M-2-11-6-7-5-3" fill="none" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="3" cy="-24" r="3.4" fill="#c3c7d0"/><path d="M-10-3.5H10" stroke="#c3c7d0" stroke-width="2.4" stroke-linecap="round"/></g></g>'
  },
  rules:{
    skatepark:{half:68}
  }
});
motif('Skispringen',{
  things:{
    skiJump:'<path d="M-86-52Q-62-50-48-29-42-22-32-24" fill="none" stroke="#c3c7d0" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-84-51V1M-70-47V1M-56-39V1M-44-25V1M-84-34-70-22M-70-34-84-22M-70-24-56-12M-56-24-70-12M-86-52V-58H-76V-50" fill="none" stroke="#c3c7d0" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-36 1V-15Q0-16 30-5 54 0 92 1Z" fill="#dfe2ea"/><g data-do="along" data-t="5600" data-path="0 -84 -53 10|900 -60 -45 42|1500 -34 -25 -5|2100 -14 -33 -16|2700 8 -31 -4|3300 28 -20 10|3700 40 -4 14|4900 90 0 2"><path d="M-9 1 9-3" fill="none" stroke="#8b90a0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-5 0 1-6 6-9M1-6-4-6" fill="none" stroke="#c3c7d0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="8.5" cy="-10.5" r="2.4" fill="#c3c7d0"/></g><path d="M52 1V-7M66 1V-5" fill="none" stroke="#c3c7d0" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M50-7H54M64-5H68" fill="none" stroke="#c3c7d0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  rules:{
    skiJump:{half:96}
  }
});
motif('Snowboard',{
  things:{
    snowboard:'<path d="M-86 1V-36H-72Q-68-5-20-4H20Q68-5 72-36H86V1Z" fill="#dfe2ea"/><path d="M-72-36Q-68-5-20-4H20Q68-5 72-36" fill="none" stroke="#c3c7d0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g data-do="along" data-t="5600" data-path="0 -70 -34 70|700 -50 -12 38|1200 -20 -5 5|1700 20 -5 -5|2200 54 -14 -42|2550 70 -36 -80|2900 74 -55 -180|3250 70 -36 -280|3700 48 -12 -322|4200 18 -5 -355|4700 -20 -5 -365|5200 -54 -15 -322|5550 -70 -34 -290"><path d="M-7 0H7" fill="none" stroke="#8b90a0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-3-1-1-5 3-1M-1-5 0-9M0-9-6-9M0-9 6-11" fill="none" stroke="#c3c7d0" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="1" cy="-12" r="2.4" fill="#c3c7d0"/></g>'
  },
  rules:{
    snowboard:{half:92}
  }
});
motif('Fußballplatz',{
  things:{
    soccer:'<path d="M-84 1-74-6H74L84 1Z" fill="#dfe2ea" fill-opacity=".7"/><g transform="translate(-66 0) scale(-1 1)"><path d="M0 1V-27H13L18 1" fill="none" stroke="#dfe2ea" stroke-width="3" stroke-linejoin="round"/><path d="M5-26V1M10-26 11 1M0-18H15M0-9H16" stroke="#dfe2ea" stroke-width="1.2"/></g><g transform="translate(66 0) scale(1 1)"><path d="M0 1V-27H13L18 1" fill="none" stroke="#dfe2ea" stroke-width="3" stroke-linejoin="round"/><path d="M5-26V1M10-26 11 1M0-18H15M0-9H16" stroke="#dfe2ea" stroke-width="1.2"/></g><g transform="translate(-30 0)"><path d="M1-20 0-11M1-20 6-16M1-20-5-17M0-11-3-6-4 0M0-11 5-7 9-4" fill="none" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="2" cy="-26" r="3.4" fill="#c3c7d0"/></g><g transform="translate(30 0) scale(-1 1)"><path d="M1-20 0-11M1-20 6-16M1-20-5-17M0-11-3-6-4 0M0-11 5-7 9-4" fill="none" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="2" cy="-26" r="3.4" fill="#c3c7d0"/></g><g transform="translate(62 0) scale(-1 1)"><path d="M0-19V-11M0-19 6-23 9-28M0-19-6-23-9-28M0-11-5-5-5 0M0-11 5-5 5 0" fill="none" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-25" r="3.4" fill="#c3c7d0"/></g><g transform="translate(-4 -3)"><path d="M0-20V-11M0-20 5-14M0-20-5-14M0-11-3 0M0-11 3 0" fill="none" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-26" r="3.4" fill="#c3c7d0"/></g><g data-do="toss" data-w="42" data-h="5"><circle cx="-21" cy="-3" r="2.6" fill="white" stroke="#c3c7d0" stroke-width="1.6"/></g>'
  },
  rules:{
    soccer:{half:84}
  }
});
motif("E-Ladepark mit Solar",{
  things:{
    solarCarport:"<path d=\"M-76 1V-22M-36 1V-26M4 1V-22M44 1V-26M78 1V-22\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.2\"/><path d=\"M-84-20-28-32M-4-20 52-32M40-20 88-30\" fill=\"none\" stroke=\"#cfd8f7\" stroke-width=\"5\" stroke-linecap=\"round\"/><rect x=\"-60\" y=\"-12\" width=\"10\" height=\"13\" rx=\"1.5\" fill=\"#a9cdb8\"/><rect x=\"20\" y=\"-12\" width=\"10\" height=\"13\" rx=\"1.5\" fill=\"#a9cdb8\"/>"
  },
  rules:{
    solarCarport:{half:92}
  }
});
motif('Solarpark',{
  things:{
    solarfarm:'<path d="M-84 1H84V-1H-84Z" fill="#dfe2ea"/><circle cx="60" cy="-43" r="6" fill="#dfe2ea"/><path d="M60-53v-3M60-33v3M50-43h-3M70-43h3M53-50l-2-2M67-50l2-2M53-36l-2 2M67-36l2 2" stroke="#dfe2ea" stroke-width="2" stroke-linecap="round"/><path d="M-76 -17H-46L-52 -4H-82Z" fill="#c3c7d0"/><path d="M-68.5 -17L-74.5 -4M-61 -17L-67 -4M-53.5 -17L-59.5 -4M-79 -10.5H-49" stroke="white" stroke-width="1.1" fill="none"/><path d="M-76 -4V1M-58 -4V1" stroke="#c3c7d0" stroke-width="1.8"/><path d="M-36 -17H-6L-12 -4H-42Z" fill="#c3c7d0"/><path d="M-28.5 -17L-34.5 -4M-21 -17L-27 -4M-13.5 -17L-19.5 -4M-39 -10.5H-9" stroke="white" stroke-width="1.1" fill="none"/><path d="M-36 -4V1M-18 -4V1" stroke="#c3c7d0" stroke-width="1.8"/><path d="M4 -17H34L28 -4H-2Z" fill="#c3c7d0"/><path d="M11.5 -17L5.5 -4M19 -17L13 -4M26.5 -17L20.5 -4M1 -10.5H31" stroke="white" stroke-width="1.1" fill="none"/><path d="M4 -4V1M22 -4V1" stroke="#c3c7d0" stroke-width="1.8"/><path d="M44 -17H74L68 -4H38Z" fill="#c3c7d0"/><path d="M51.5 -17L45.5 -4M59 -17L53 -4M66.5 -17L60.5 -4M41 -10.5H71" stroke="white" stroke-width="1.1" fill="none"/><path d="M44 -4V1M62 -4V1" stroke="#c3c7d0" stroke-width="1.8"/>'
  },
  rules:{
    solarfarm:{half:86}
  }
});
motif("Sommerrodelbahn",{
  things:{
    sommerrodelbahn:"<path d=\"M-94 1 36-48 94 1Z\" fill=\"#e3eee9\"/><path d=\"M-84-2Q-30-6-4-20Q22-34 52-36Q24-22-8-14Q-42-6-84-2\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.6\"/>"
  },
  rules:{
    sommerrodelbahn:{half:96}
  }
});
motif("Sonnenblumenfeld",{
  things:{
    sonnenblumenfeld:"<path d=\"M-76 1V-26M-56 1V-32M-36 1V-28M-16 1V-34M4 1V-28M24 1V-32M44 1V-26M64 1V-32M80 1V-26\" fill=\"none\" stroke=\"#a9cdb8\" stroke-width=\"2.2\"/><circle cx=\"-76\" cy=\"-28\" r=\"6\" fill=\"#fbe6b8\"/><circle cx=\"-76\" cy=\"-28\" r=\"2.6\" fill=\"#c3c7d0\"/><circle cx=\"-56\" cy=\"-34\" r=\"6.5\" fill=\"#fbe6b8\"/><circle cx=\"-56\" cy=\"-34\" r=\"2.8\" fill=\"#c3c7d0\"/><circle cx=\"-36\" cy=\"-30\" r=\"6\" fill=\"#fbe6b8\"/><circle cx=\"-36\" cy=\"-30\" r=\"2.6\" fill=\"#c3c7d0\"/><circle cx=\"-16\" cy=\"-36\" r=\"6.5\" fill=\"#fbe6b8\"/><circle cx=\"-16\" cy=\"-36\" r=\"2.8\" fill=\"#c3c7d0\"/><circle cx=\"4\" cy=\"-30\" r=\"6\" fill=\"#fbe6b8\"/><circle cx=\"4\" cy=\"-30\" r=\"2.6\" fill=\"#c3c7d0\"/><circle cx=\"24\" cy=\"-34\" r=\"6.5\" fill=\"#fbe6b8\"/><circle cx=\"24\" cy=\"-34\" r=\"2.8\" fill=\"#c3c7d0\"/><circle cx=\"44\" cy=\"-28\" r=\"6\" fill=\"#fbe6b8\"/><circle cx=\"44\" cy=\"-28\" r=\"2.6\" fill=\"#c3c7d0\"/><circle cx=\"64\" cy=\"-34\" r=\"6.5\" fill=\"#fbe6b8\"/><circle cx=\"64\" cy=\"-34\" r=\"2.8\" fill=\"#c3c7d0\"/><circle cx=\"80\" cy=\"-28\" r=\"6\" fill=\"#fbe6b8\"/><circle cx=\"80\" cy=\"-28\" r=\"2.6\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    sonnenblumenfeld:{half:90}
  }
});
motif("Spargelfeld",{
  things:{
    spargelfeld:"<path d=\"M-92 1-74-14-56 1-38-14-20 1-2-14 16 1 34-14 52 1 70-14 92 1Z\" fill=\"#f0dcc8\"/><path d=\"M-86 1-74-10-62 1M-50 1-38-10-26 1M-14 1-2-10 10 1M22 1 34-10 46 1M58 1 70-10 82 1\" fill=\"none\" stroke=\"white\" stroke-width=\"2\"/>"
  },
  rules:{
    spargelfeld:{half:94}
  }
});
motif('Vorstadt-Spielplatz',{
  things:{
    spielplatzVorstadt:'<path d="M-84 1Q0-8 84 1Z" fill="#e3efe0"/><path d="M-64 1L-54-26L-44 1M-58-16H-50" fill="none" stroke="#c3c7d0" stroke-width="2.2"/><path d="M-16 1V-22H2V1M2-20L24 1" fill="none" stroke="#d5c6b4" stroke-width="2.6" stroke-linecap="round"/><circle cx="56" cy="-18" r="11" fill="#d3e3ce"/><path d="M56-7V1" stroke="#c3c7d0" stroke-width="2"/>'
  },
  rules:{
    spielplatzVorstadt:{half:88}
  }
});
motif('Dorfsportplatz mit Flutlicht',{
  things:{
    sportplatzDorf:'<path d="M-88 1V-8H88V1Z" fill="#d7e8d2"/><path d="M-72 1V-48M72 1V-48M-78-48H-66M66-48H78" stroke="#c3c7d0" stroke-width="2.4" stroke-linecap="round"/><rect x="-36" y="-14" width="24" height="15" fill="none" stroke="#eef0f5" stroke-width="2"/><rect x="12" y="-14" width="24" height="15" fill="none" stroke="#eef0f5" stroke-width="2"/><path d="M-56-8H56V-20H-56Z" fill="#e6e9f2"/>'
  },
  rules:{
    sportplatzDorf:{half:94}
  }
});
motif("Springreitturnier",{
  things:{
    springreiten:"<path d=\"M-86 1V-24H-24V1ZM-86-16H-24M-86-8H-24\" fill=\"#dfe2ea\" stroke=\"#c3c7d0\" stroke-width=\"1.2\"/><path d=\"M22 1V-16M42 1V-16M20-12H44M20-6H44\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><g transform=\"translate(30 -24) rotate(-14)\"><path d=\"M-12-4H10V4H-12ZM10-4 18-12 22-8 14 0Z\" fill=\"#c3c7d0\"/><path d=\"M-10 4-16 12M8 4 16 10\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2.2\"/><path d=\"M0-4 4-14M4-12 10-8\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.2\"/><circle cx=\"5\" cy=\"-18\" r=\"2.8\" fill=\"#8b90a0\"/></g>"
  },
  rules:{
    springreiten:{half:92}
  }
});
motif('Stadion',{
  things:{
    stadium:'<path d="M-62 1V-16Q0-34 62-16V1Z" fill="#dfe2ea"/><path d="M-62-16Q0-34 62-16" fill="none" stroke="#c3c7d0" stroke-width="3"/><path d="M-50 1V-10M-34 1V-13M-17 1V-16M0 1V-17M17 1V-16M34 1V-13M50 1V-10" stroke="white" stroke-width="3"/><path d="M-54-17V-46M54-17V-46" stroke="#c3c7d0" stroke-width="2"/><path d="M-62-53H-46V-45H-62ZM46-53H62V-45H46Z" fill="#c3c7d0"/>'
  },
  rules:{
    stadium:{half:70}
  }
});
motif('Altstadt-Giebelzeile',{
  things:{
    stadtAltstadt:'<path d="M-88 1V-32L-70-48L-52-32V1Z" fill="#f3e9de"/><path d="M-52 1V-38L-30-54L-8-38V1Z" fill="#ece4ea"/><path d="M-8 1V-30L14-46L36-30V1Z" fill="#eef0f6"/><path d="M36 1V-36L60-52L84-36V1Z" fill="#f4e6dc"/><g fill="#d5e2f2"><rect x="-76" y="-24" width="12" height="10"/><rect x="-38" y="-30" width="16" height="10"/><rect x="6" y="-22" width="16" height="10"/><rect x="52" y="-28" width="16" height="10"/></g>'
  },
  rules:{
    stadtAltstadt:{half:94}
  }
});
motif('Moderne Stadtbibliothek',{
  things:{
    stadtBibliothek:'<rect x="-78" y="-38" width="156" height="39" rx="4" fill="#e5edf7"/><path d="M-78-26H78M-78-14H78M-46-38V1M-14-38V1M18-38V1M50-38V1" stroke="#ffffff" stroke-width="2.4"/><path d="M-82-38H82" stroke="#c3c7d0" stroke-width="3"/>'
  },
  rules:{
    stadtBibliothek:{half:92}
  }
});
motif('Städtische Flussbrücke',{
  things:{
    stadtBruecke:'<path d="M-92 1H92V-6H-92Z" fill="#cfd8f7"/><path d="M-90-18H90" stroke="#c3c7d0" stroke-width="3.6"/><path d="M-84-6Q-62-28-40-6M-40-6Q-18-28 4-6M4-6Q26-28 48-6M48-6Q70-28 90-6" fill="none" stroke="#d5dae6" stroke-width="4"/><path d="M-62-18V-30M-18-18V-30M26-18V-30M70-18V-30" stroke="#c3c7d0" stroke-width="1.6"/>'
  },
  rules:{
    stadtBruecke:{half:96}
  }
});
motif('Einkaufsstraße mit Markisen',{
  things:{
    stadtEinkauf:'<rect x="-88" y="-38" width="54" height="39" fill="#eef0f6"/><rect x="-32" y="-42" width="64" height="43" fill="#f4eee6"/><rect x="34" y="-36" width="54" height="37" fill="#eaeef5"/><path d="M-86-16H-36L-40-10H-82Z" fill="#f2ccd6"/><path d="M-28-16H28L24-10H-24Z" fill="#cde0f5"/><path d="M38-16H84L80-10H42Z" fill="#d3e6cf"/><rect x="-78" y="-32" width="34" height="10" fill="#d6e2f2"/><rect x="-20" y="-34" width="40" height="10" fill="#d6e2f2"/><rect x="44" y="-30" width="34" height="10" fill="#d6e2f2"/>'
  },
  rules:{
    stadtEinkauf:{half:94}
  }
});
motif('Gründerzeit-Fassaden',{
  things:{
    stadtGruenderzeit:'<rect x="-88" y="-44" width="56" height="45" fill="#f0eae2"/><rect x="-30" y="-48" width="60" height="49" fill="#e8ecf4"/><rect x="32" y="-42" width="56" height="43" fill="#f1e8e4"/><path d="M-88-34H-32M-30-36H30M32-32H88M-88-20H-32M-30-20H30M32-20H88" stroke="#d4d9e4" stroke-width="1.6"/><g fill="#d3e0f2"><rect x="-80" y="-30" width="8" height="8"/><rect x="-64" y="-30" width="8" height="8"/><rect x="-48" y="-30" width="8" height="8"/><rect x="-20" y="-32" width="10" height="9"/><rect x="-4" y="-32" width="10" height="9"/><rect x="12" y="-32" width="10" height="9"/><rect x="42" y="-28" width="8" height="8"/><rect x="58" y="-28" width="8" height="8"/><rect x="72" y="-28" width="8" height="8"/></g>'
  },
  rules:{
    stadtGruenderzeit:{half:94}
  }
});
motif('Klinik-Komplex',{
  things:{
    stadtKrankenhaus:'<rect x="-86" y="-34" width="172" height="35" fill="#edf1f7"/><rect x="-32" y="-48" width="64" height="49" fill="#e3e8f2"/><path d="M-6-40H6M0-46V-34" stroke="#e9b8c4" stroke-width="4" stroke-linecap="round"/><g fill="#d2e1f4"><rect x="-76" y="-26" width="14" height="7"/><rect x="-54" y="-26" width="14" height="7"/><rect x="40" y="-26" width="14" height="7"/><rect x="62" y="-26" width="14" height="7"/><rect x="-76" y="-14" width="14" height="7"/><rect x="-54" y="-14" width="14" height="7"/><rect x="40" y="-14" width="14" height="7"/><rect x="62" y="-14" width="14" height="7"/></g>'
  },
  rules:{
    stadtKrankenhaus:{half:94}
  }
});
motif('Marktplatz-Kulisse',{
  things:{
    stadtMarktplatz:'<path d="M-88 1V-30L-68-44L-48-30V1Z" fill="#f2e8dc"/><path d="M48 1V-30L68-44L88-30V1Z" fill="#eef0f6"/><rect x="-36" y="-38" width="72" height="39" fill="#eceef5"/><path d="M-10-38L0-54L10-38Z" fill="#cfd8e4"/><path d="M-22 1V-8H22V1Z" fill="#d8e2f0"/><path d="M0-8V-18M-6-14Q0-20 6-14" fill="none" stroke="#c7d8f2" stroke-width="1.8"/>'
  },
  rules:{
    stadtMarktplatz:{half:94}
  }
});
motif('Stadtpark mit Allee',{
  things:{
    stadtParkAllee:'<path d="M-90 1Q0-8 90 1Z" fill="#e2efe0"/><g fill="#cfe2cc"><circle cx="-70" cy="-32" r="14"/><circle cx="-35" cy="-36" r="15"/><circle cx="0" cy="-34" r="14"/><circle cx="35" cy="-36" r="15"/><circle cx="70" cy="-32" r="14"/></g><path d="M-70-18V1M-35-21V1M0-20V1M35-21V1M70-18V1" stroke="#c3c7d0" stroke-width="2.4"/><path d="M-52 1V-18M52 1V-18" stroke="#c3c7d0" stroke-width="1.8"/><circle cx="-52" cy="-20" r="2.6" fill="#f8e6a2"/><circle cx="52" cy="-20" r="2.6" fill="#f8e6a2"/>'
  },
  rules:{
    stadtParkAllee:{half:94}
  }
});
motif('Historisches Rathaus',{
  things:{
    stadtRathaus:'<rect x="-76" y="-34" width="152" height="35" fill="#eee9e2"/><path d="M-80-34L-54-46H54L80-34Z" fill="#d8beb4"/><rect x="-12" y="-50" width="24" height="16" fill="#e5e0d8"/><path d="M-14-50L0-58L14-50Z" fill="#c7d5ce"/><circle cx="0" cy="-42" r="4" fill="#ffffff"/><g fill="#d5e1f0"><rect x="-64" y="-24" width="12" height="12"/><rect x="-42" y="-24" width="12" height="12"/><rect x="30" y="-24" width="12" height="12"/><rect x="52" y="-24" width="12" height="12"/></g><path d="M-12 1V-18Q0-26 12-18V1Z" fill="#d0c8be"/>'
  },
  rules:{
    stadtRathaus:{half:92}
  }
});
motif('Stadtstadion-Silhouette',{
  things:{
    stadtStadion:'<path d="M-90 1L-78-28Q0-40 78-28L90 1Z" fill="#e4e8f2"/><path d="M-78-28Q0-40 78-28" fill="none" stroke="#c3c7d0" stroke-width="3"/><path d="M-64-26L-74-52M64-26L74-52" stroke="#c3c7d0" stroke-width="2.4"/><rect x="-82" y="-54" width="16" height="5" rx="2" fill="#f7e8a4"/><rect x="66" y="-54" width="16" height="5" rx="2" fill="#f7e8a4"/>'
  },
  rules:{
    stadtStadion:{half:96}
  }
});
motif('Stadtboulevard mit Oberleitung',{
  things:{
    stadtStrassenbahn:'<rect x="-86" y="-36" width="44" height="37" fill="#edf0f6"/><rect x="-36" y="-42" width="48" height="43" fill="#e5e9f2"/><rect x="18" y="-34" width="68" height="35" fill="#eef0f6"/><path d="M-88-46H88M-64 1V-46M0 1V-46M64 1V-46" stroke="#c3c7d0" stroke-width="1.5"/>'
  },
  rules:{
    stadtStrassenbahn:{half:94}
  }
});
motif('Universitäts-Campus',{
  things:{
    stadtUni:'<rect x="-84" y="-34" width="168" height="35" fill="#eceef5"/><path d="M-38-34L0-48L38-34Z" fill="#d8dde9"/><path d="M-28-34V1M-14-34V1M0-34V1M14-34V1M28-34V1" stroke="#ffffff" stroke-width="3"/><circle cx="-68" cy="-16" r="10" fill="#d3e3ce"/><circle cx="68" cy="-16" r="10" fill="#d3e3ce"/>'
  },
  rules:{
    stadtUni:{half:94}
  }
});
motif("Stadtmauer mit Turm",{
  things:{
    stadtmauer:"<path d=\"M-88 1V-22H-78V-18H-68V-22H-58V-18H-48V-22H-38V-18H-28V-22H-18V1ZM18 1V-22H28V-18H38V-22H48V-18H58V-22H68V-18H78V-22H88V1Z\" fill=\"#dfe2ea\"/><path d=\"M-18 1V-42H18V1ZM-22-42 0-56 22-42Z\" fill=\"#c3c7d0\"/><path d=\"M-8 1V-16Q0-24 8-16V1Z\" fill=\"white\"/><path d=\"M-4-34h8v7h-8Z\" fill=\"white\"/>"
  },
  rules:{
    stadtmauer:{half:92}
  }
});
motif("Staudamm",{
  things:{
    staudamm:"<path d=\"M-94 1V-46L-44-34-34 1Z\" fill=\"#c3c7d0\"/><path d=\"M94 1V-46L44-34 34 1Z\" fill=\"#c3c7d0\"/><path d=\"M-46-34H46L36 1H-36Z\" fill=\"#dfe2ea\"/><path d=\"M-46-34H46\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.4\"/><path d=\"M-14-34H14L18 1H-18Z\" fill=\"#cfd8f7\"/><path d=\"M-24 1Q0-8 24 1\" fill=\"white\"/>"
  },
  rules:{
    staudamm:{half:96}
  }
});
motif("Sternwarte",{
  things:{
    sternwarte:"<path d=\"M-86 1Q-40-18 0-16Q40-18 86 1Z\" fill=\"#e3eee9\"/><path d=\"M-36-14V-32H36V-14Z\" fill=\"#dfe2ea\"/><path d=\"M-30-32Q-30-56 0-56Q30-56 30-32Z\" fill=\"#c3c7d0\"/><path d=\"M-6-55L4-32\" fill=\"none\" stroke=\"white\" stroke-width=\"3.2\"/><path d=\"M0-46 16-58\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"3\" stroke-linecap=\"round\"/>"
  },
  rules:{
    sternwarte:{half:88}
  }
});
motif("Stonehenge",{
  things:{
    stonehenge:"<path d=\"M-86 1Q0-10 86 1Z\" fill=\"#e3eee9\"/><path d=\"M-74 1V-28H-62V1ZM-48 1V-32H-36V1ZM-76-28H-34V-36H-76Z\" fill=\"#c3c7d0\"/><path d=\"M-24 1V-42H-10V1ZM8 1V-42H22V1ZM-28-42H26V-50H-28Z\" fill=\"#8b90a0\"/><path d=\"M36 1V-32H48V1ZM62 1V-28H74V1ZM34-32H76V-40H34Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    stonehenge:{half:92}
  }
});
motif("Storchenwiese",{
  things:{
    storchenwiese:"<path d=\"M-86 1H86V-5H-86Z\" fill=\"#e3eee9\"/><path d=\"M-54 1V-40M50 1V-36\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"3\"/><ellipse cx=\"-54\" cy=\"-42\" rx=\"12\" ry=\"4\" fill=\"#c3c7d0\"/><ellipse cx=\"50\" cy=\"-38\" rx=\"11\" ry=\"3.8\" fill=\"#c3c7d0\"/><path d=\"M-54-46V-54M-57-54H-48L-42-55\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><circle cx=\"-55\" cy=\"-54\" r=\"3\" fill=\"white\" stroke=\"#8b90a0\" stroke-width=\"1\"/><path d=\"M50-42V-50M47-50H56L62-51\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><circle cx=\"49\" cy=\"-50\" r=\"3\" fill=\"white\" stroke=\"#8b90a0\" stroke-width=\"1\"/><path d=\"M-8-5V-16M-4-5V-16M-10-16H2L8-18\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\"/>"
  },
  rules:{
    storchenwiese:{half:88}
  }
});
motif("Strandpromenade",{
  things:{
    strandpromenade:"<path d=\"M-94 1H94V-6H-94Z\" fill=\"#f0dcc8\"/><path d=\"M-34-6V-28H34V-6Z\" fill=\"white\" stroke=\"#c3c7d0\" stroke-width=\"1.4\"/><path d=\"M-40-28Q0-48 40-28Z\" fill=\"#cfd8f7\"/><path d=\"M-74-6V-28M74-6V-28\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2.6\"/><path d=\"M-88-28Q-74-36-60-28M60-28Q74-36 88-28\" fill=\"none\" stroke=\"#a9cdb8\" stroke-width=\"3.2\" stroke-linecap=\"round\"/>"
  },
  rules:{
    strandpromenade:{half:96}
  }
});
motif("Straßencafé",{
  things:{
    strassencafe:"<path d=\"M-78 1V-34H78V1Z\" fill=\"#dfe2ea\"/><path d=\"M-60-24H60\" fill=\"none\" stroke=\"white\" stroke-width=\"6\" stroke-dasharray=\"16 10\"/><path d=\"M-44 1V-16M0 1V-16M44 1V-16\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\"/><path d=\"M-60-16Q-44-26-28-16ZM-16-16Q0-26 16-16ZM28-16Q44-26 60-16Z\" fill=\"#fbe6b8\"/>"
  },
  rules:{
    strassencafe:{half:86}
  }
});
motif("Streichelzoo",{
  things:{
    streichelzoo:"<path d=\"M-84 1V-26H-22V1ZM-88-26-53-42-18-26Z\" fill=\"#f0dcc8\"/><rect x=\"-64\" y=\"-16\" width=\"22\" height=\"17\" fill=\"#c3c7d0\"/><path d=\"M-12-10H84M-8 1V-14M38 1V-14M80 1V-14\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.8\"/><ellipse cx=\"16\" cy=\"-8\" rx=\"7\" ry=\"4.5\" fill=\"white\" stroke=\"#c3c7d0\"/><ellipse cx=\"58\" cy=\"-8\" rx=\"7\" ry=\"4.5\" fill=\"white\" stroke=\"#c3c7d0\"/>"
  },
  rules:{
    streichelzoo:{half:92}
  }
});
motif("Streuobstwiese",{
  things:{
    streuobstwiese:"<path d=\"M-92 1Q0-12 92 1Z\" fill=\"#e3eee9\"/><path d=\"M-62 1V-20M-14 1V-24M38 1V-22M74 1V-18\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"3\"/><circle cx=\"-62\" cy=\"-30\" r=\"14\" fill=\"#a9cdb8\"/><circle cx=\"-14\" cy=\"-34\" r=\"16\" fill=\"#a9cdb8\"/><circle cx=\"38\" cy=\"-32\" r=\"15\" fill=\"#a9cdb8\"/><circle cx=\"74\" cy=\"-26\" r=\"12\" fill=\"#a9cdb8\"/><circle cx=\"-66\" cy=\"-32\" r=\"2.2\" fill=\"#efd2d9\"/><circle cx=\"-56\" cy=\"-28\" r=\"2.2\" fill=\"#efd2d9\"/><circle cx=\"-18\" cy=\"-36\" r=\"2.2\" fill=\"#efd2d9\"/><circle cx=\"-8\" cy=\"-32\" r=\"2.2\" fill=\"#efd2d9\"/><circle cx=\"34\" cy=\"-34\" r=\"2.2\" fill=\"#efd2d9\"/><circle cx=\"44\" cy=\"-29\" r=\"2.2\" fill=\"#efd2d9\"/>"
  },
  rules:{
    streuobstwiese:{half:94}
  }
});
motif("Supermarkt",{
  things:{
    supermarkt:"<path d=\"M-84 1V-32H44V1Z\" fill=\"#dfe2ea\"/><path d=\"M-86-32H46V-38H-86Z\" fill=\"#c3c7d0\"/><path d=\"M-66-22H-30V-4H-66ZM-18-22H28V-4H-18Z\" fill=\"white\"/><path d=\"M56 1V-14H84V1Z\" fill=\"#dfe2ea\" stroke=\"#c3c7d0\" stroke-width=\"1.4\"/><path d=\"M62-4H78L80-10H64Z\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.5\"/>"
  },
  rules:{
    supermarkt:{half:90}
  }
});
motif("Tafelberg",{
  things:{
    tafelberg:"<path d=\"M-96 1-68-42H62L96 1Z\" fill=\"#dfe2ea\"/><path d=\"M-58-42-46-12M-20-42-14-14M18-42 22-14M50-42 64-10\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><path d=\"M-66-42Q-34-50 0-46Q34-52 62-42Q30-36 0-38Q-34-35-66-42Z\" fill=\"white\"/>"
  },
  rules:{
    tafelberg:{half:98}
  }
});
motif('Weiher mit Schilfgürtel',{
  things:{
    teichSchilf:'<ellipse cx="0" cy="-2" rx="76" ry="7" fill="#cfd8f7"/><path d="M-66 1V-18M-60 1V-22M-54 1V-16M52 1V-18M58 1V-22M64 1V-16" stroke="#c5d6c1" stroke-width="2" stroke-linecap="round"/><path d="M-60-18V-23M58-18V-23" stroke="#cbbba8" stroke-width="3.2" stroke-linecap="round"/><path d="M-16-4Q-10-10-4-4Z" fill="#eef0f5"/>'
  },
  rules:{
    teichSchilf:{half:90}
  }
});
motif('Tennisplatz',{
  things:{
    tennis:'<path d="M-72 1V-34H72V1" fill="none" stroke="#dfe2ea" stroke-width="2.4"/><path d="M-72-24H72M-72-14H72M-48-34V1M-24-34V1M0-34V1M24-34V1M48-34V1" stroke="#dfe2ea" stroke-width="1"/><path d="M-1.5 1V-13H1.5V1Z" fill="#c3c7d0"/><path d="M-84 1-76-4H76L84 1Z" fill="#dfe2ea" fill-opacity=".7"/><g transform="translate(-44 0)"><path d="M0-20V-11M0-20 6-20 10-23M0-20-5-15M0-11-4-5-6 0M0-11 4-5 6 0" fill="none" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-26" r="3.4" fill="#c3c7d0"/><ellipse cx="14" cy="-27" rx="3" ry="4.4" transform="rotate(35 14 -27)" fill="white" stroke="#c3c7d0" stroke-width="1.6"/></g><g transform="translate(44 0) scale(-1 1)"><path d="M0-20V-11M0-20 6-20 10-23M0-20-5-15M0-11-4-5-6 0M0-11 4-5 6 0" fill="none" stroke="#c3c7d0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-26" r="3.4" fill="#c3c7d0"/><ellipse cx="14" cy="-27" rx="3" ry="4.4" transform="rotate(35 14 -27)" fill="white" stroke="#c3c7d0" stroke-width="1.6"/></g><g data-do="toss" data-w="58" data-h="12"><circle cx="-29" cy="-25" r="2.2" fill="#c3c7d0"/></g>'
  },
  rules:{
    tennis:{half:84}
  }
});
motif("Tischlerei",{
  things:{
    tischlerei:"<path d=\"M-82 1V-30H24V1Z\" fill=\"#f0dcc8\"/><path d=\"M-86-30-29-44 28-30Z\" fill=\"#c3c7d0\"/><rect x=\"-64\" y=\"-20\" width=\"26\" height=\"12\" fill=\"white\"/><path d=\"M36-4H82M36-10H82M36-16H82M36-22H78\" fill=\"none\" stroke=\"#f0dcc8\" stroke-width=\"4\"/>"
  },
  rules:{
    tischlerei:{half:90}
  }
});
motif("Töpferei",{
  things:{
    toepferei:"<path d=\"M-68 1V-30H68V1Z\" fill=\"#f0dcc8\"/><path d=\"M-72-30 0-44 72-30Z\" fill=\"#c3c7d0\"/><rect x=\"-52\" y=\"-20\" width=\"26\" height=\"12\" fill=\"white\"/><rect x=\"26\" y=\"-20\" width=\"26\" height=\"12\" fill=\"white\"/><path d=\"M-6-30Q-12-38-5-46H5Q12-38 6-30Z\" fill=\"#dfe2ea\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/>"
  },
  rules:{
    toepferei:{half:78}
  }
});
motif('Hochhäuser',{
  things:{
    towers:'<g transform="scale(1 0.92)"><path d="M-56 1V-34H-36V1ZM-34 1V-56H-14V1ZM-12 1V-28H8V1ZM10 1V-48L20-55 30-48V1ZM32 1V-38H56V1Z" fill="#dfe2ea"/><path d="M-52 -31h3v4h-3ZM-46 -31h3v4h-3ZM-52 -24h3v4h-3ZM-46 -24h3v4h-3ZM-52 -17h3v4h-3ZM-46 -17h3v4h-3ZM-52 -10h3v4h-3ZM-46 -10h3v4h-3ZM-30 -53h3v4h-3ZM-24 -53h3v4h-3ZM-30 -46h3v4h-3ZM-24 -46h3v4h-3ZM-30 -39h3v4h-3ZM-24 -39h3v4h-3ZM-30 -32h3v4h-3ZM-24 -32h3v4h-3ZM-30 -25h3v4h-3ZM-24 -25h3v4h-3ZM-30 -18h3v4h-3ZM-24 -18h3v4h-3ZM-30 -11h3v4h-3ZM-24 -11h3v4h-3ZM-8 -25h3v4h-3ZM-2 -25h3v4h-3ZM-8 -18h3v4h-3ZM-2 -18h3v4h-3ZM-8 -11h3v4h-3ZM-2 -11h3v4h-3ZM14 -45h3v4h-3ZM20 -45h3v4h-3ZM14 -38h3v4h-3ZM20 -38h3v4h-3ZM14 -31h3v4h-3ZM20 -31h3v4h-3ZM14 -24h3v4h-3ZM20 -24h3v4h-3ZM14 -17h3v4h-3ZM20 -17h3v4h-3ZM14 -10h3v4h-3ZM20 -10h3v4h-3ZM36 -35h3v4h-3ZM42 -35h3v4h-3ZM48 -35h3v4h-3ZM36 -28h3v4h-3ZM42 -28h3v4h-3ZM48 -28h3v4h-3ZM36 -21h3v4h-3ZM42 -21h3v4h-3ZM48 -21h3v4h-3ZM36 -14h3v4h-3ZM42 -14h3v4h-3ZM48 -14h3v4h-3ZM36 -7h3v4h-3ZM42 -7h3v4h-3ZM48 -7h3v4h-3Z" fill="white"/><path d="M-24-56V-63" stroke="#dfe2ea" stroke-width="2"/></g>'
  }
});
motif('Rathaus',{
  things:{
    townhall:'<g transform="scale(1 0.9)"><path d="M-56 1V-24H-14V1ZM14 1V-24H56V1ZM-13 1V-46L-9-50 0-62 9-50 13-46V1ZM-56-25L-50-32H-14V-25ZM14-25V-32H50L56-25Z" fill="#dfe2ea"/><path d="M-51 -20h4v6h-4ZM-43 -20h4v6h-4ZM-35 -20h4v6h-4ZM-27 -20h4v6h-4ZM-51 -10h4v6h-4ZM-43 -10h4v6h-4ZM-35 -10h4v6h-4ZM-27 -10h4v6h-4ZM18 -20h4v6h-4ZM26 -20h4v6h-4ZM34 -20h4v6h-4ZM42 -20h4v6h-4ZM18 -10h4v6h-4ZM26 -10h4v6h-4ZM34 -10h4v6h-4ZM42 -10h4v6h-4ZM-4 1V-10Q0-15 4-10V1Z" fill="white"/><circle cx="0" cy="-36" r="6.5" fill="white"/><path d="M0-40V-36L3-34" fill="none" stroke="#c3c7d0" stroke-width="1.6" stroke-linecap="round"/></g>'
  }
});
motif('Baum',{
  things:{
    tree:'<path d="M0 1V-22" stroke="#c3c7d0" stroke-width="3" stroke-linecap="round"/><path d="M0-52q11 0 12 11 7 3 5 11-2 8-12 7H-6q-10 0-11-8 0-7 6-9 1-12 11-12Z" fill="#dfe2ea"/>'
  }
});
motif('Trickski',{
  things:{
    trickSki:'<path d="M-90 1V-34Q-62-32-44-12-36-4-26-8L-14-15V1ZM16 1Q34-22 52-10 70-2 92 1Z" fill="#dfe2ea"/><path d="M-90-34Q-62-32-44-12-36-4-26-8L-14-15" fill="none" stroke="#c3c7d0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g data-do="along" data-t="5200" data-path="0 -88 -36 8|900 -62 -28 38|1500 -40 -10 25|1900 -16 -17 -28|2350 2 -40 -190|2750 20 -38 -330|3150 38 -17 -345|3700 58 -8 -338|4600 90 -1 -355"><path d="M-7 0H8" fill="none" stroke="#8b90a0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-2-1 1-5-1-9M-1-9-6-12M-1-9 5-12" fill="none" stroke="#c3c7d0" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-1" cy="-12" r="2.4" fill="#c3c7d0"/></g><path d="M64 1V-12M80 1V-9" fill="none" stroke="#c3c7d0" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M64-12H72L70-9 72-6H64Z" fill="#c3c7d0"/>'
  },
  rules:{
    trickSki:{half:96}
  }
});
motif("Tulpenfeld",{
  things:{
    tulpenfeld:"<path d=\"M-92 1H92V-6H-92Z\" fill=\"#efd2d9\"/><path d=\"M-86-6H86V-12H-86Z\" fill=\"#fbe6b8\"/><path d=\"M-80-12H80V-17H-80Z\" fill=\"#cfd8f7\"/><path d=\"M-74-17H74V-21H-74Z\" fill=\"#e3eee9\"/><path d=\"M46-18 52-46H62L68-18Z\" fill=\"#c3c7d0\"/><path d=\"M51-46Q57-54 63-46Z\" fill=\"#8b90a0\"/><path d=\"M57-44 39-56M57-44 75-32M57-44 45-26M57-44 69-58\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\" stroke-linecap=\"round\"/>"
  },
  rules:{
    tulpenfeld:{half:94}
  }
});
motif("Uhrmacher",{
  things:{
    uhrmacher:"<path d=\"M-68 1V-38H68V1Z\" fill=\"#dfe2ea\"/><path d=\"M-24-38 0-54 24-38Z\" fill=\"#c3c7d0\"/><circle cx=\"0\" cy=\"-34\" r=\"10\" fill=\"white\" stroke=\"#8b90a0\" stroke-width=\"1.8\"/><path d=\"M0-34V-40M0-34 5-32\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><rect x=\"-52\" y=\"-20\" width=\"28\" height=\"14\" fill=\"white\"/><rect x=\"24\" y=\"-20\" width=\"28\" height=\"14\" fill=\"white\"/>"
  },
  rules:{
    uhrmacher:{half:78}
  }
});
motif('Dorf',{
  things:{
    village:'<path d="M-58 1V-14L-47-24-36-14V-20L-24-31-12-20V-36L-5-54 2-36V-18H8L20-29 32-18V-12L43-22 56-12V1Z" fill="#dfe2ea"/><path d="M-51-10h6v5h-6ZM-28-15h7v6h-7ZM-7-32h4v7h-4ZM15-13h7v6h-7ZM40-8h6v5h-6Z" fill="white"/>'
  },
  rules:{
    village:{half:58}
  }
});
motif('Weinberg',{
  things:{
    vineyard:'<path d="M-74 1Q-34-34 6-34T74 1Z" fill="#dfe2ea"/><path d="M-50-8Q-20-28 4-29M-34-3Q-8-20 14-24M-16 0Q8-14 26-18M4 0Q22-9 38-12" fill="none" stroke="#c3c7d0" stroke-width="3.4" stroke-dasharray=".1 6" stroke-linecap="round"/><path d="M0-34V-45L8-51 16-45V-33Z" fill="#c3c7d0"/><path d="M6-42H10V-37H6Z" fill="white"/>'
  },
  rules:{
    vineyard:{half:74}
  }
});
motif("Vogelpark-Voliere",{
  things:{
    vogelpark:"<path d=\"M-64 1Q-64-50 0-50Q64-50 64 1Z\" fill=\"#e3eee9\" stroke=\"#8b90a0\" stroke-width=\"1.5\"/><path d=\"M-40-40V1M0-50V1M40-40V1M-58-22H58\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.1\"/><path d=\"M-24-32Q-20-36-16-32M12-26Q16-30 20-26M-4-18Q0-22 4-18\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\"/>"
  },
  rules:{
    vogelpark:{half:90}
  }
});
motif('Beachvolleyball',{
  things:{
    volleyball:'<path d="M-62 1Q-30-5 0-4T62 1Z" fill="#dfe2ea"/><path d="M-14 1V-26M14 1V-26" fill="none" stroke="#c3c7d0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-14-25H14M-14-20H14M-14-15H14M-7-25V-15M0-25V-15M7-25V-15" fill="none" stroke="#c3c7d0" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(-42 -2)"><path d="M-2 0 0-5 2 0M0-5V-13M-3.5-13 0-9 3.5-13" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-15" r="2.2" fill="#c3c7d0"/></g><g transform="translate(-27 -3)"><path d="M-2 0 0-5 2 0M0-5V-11M-4-6 0-8 3-12" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-13" r="2.2" fill="#c3c7d0"/></g><g transform="translate(28 -3)"><path d="M-2 0 0-5 2 0M0-5V-13M-3.5-13 0-9 3.5-13" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-15" r="2.2" fill="#c3c7d0"/></g><g transform="translate(44 -2)"><path d="M-2 0 0-5 2 0M0-5V-11M-4-6 0-8 3-12" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-13" r="2.2" fill="#c3c7d0"/></g><g transform="translate(-34 -22)"><circle data-do="toss" data-w="68" data-h="12" r="3" fill="#c3c7d0"/></g>'
  },
  rules:{
    volleyball:{half:64}
  }
});
motif('Doppelhäuser mit Carports',{
  things:{
    vorstadtCarport:'<path d="M-82 1V-26L-54-40L-26-26V1Z" fill="#eef0f5"/><path d="M-84-25L-54-42L-24-25" fill="none" stroke="#d5b8ae" stroke-width="3"/><path d="M-24-16H-4M-6 1V-16" stroke="#c3c7d0" stroke-width="2.4"/><path d="M8 1V-26L36-40L64-26V1Z" fill="#f2eee6"/><path d="M6-25L36-42L66-25" fill="none" stroke="#d5b8ae" stroke-width="3"/><path d="M66-16H86M84 1V-16" stroke="#c3c7d0" stroke-width="2.4"/><rect x="-66" y="-18" width="10" height="8" fill="#d5e2f2"/><rect x="-46" y="-18" width="10" height="8" fill="#d5e2f2"/><rect x="24" y="-18" width="10" height="8" fill="#d5e2f2"/><rect x="44" y="-18" width="10" height="8" fill="#d5e2f2"/>'
  },
  rules:{
    vorstadtCarport:{half:92}
  }
});
motif('Einfamilienhäuser mit Gärten',{
  things:{
    vorstadtGarten:'<path d="M-84 1V-22L-64-36L-44-22V1Z" fill="#eaeef5"/><path d="M-86-21L-64-38L-42-21" fill="none" stroke="#e0b8b0" stroke-width="3"/><rect x="-72" y="-16" width="16" height="10" fill="#d7e3f4"/><path d="M-24 1V-24L-2-38L20-24V1Z" fill="#f3ede4"/><path d="M-26-23L-2-40L22-23" fill="none" stroke="#d8b9a2" stroke-width="3"/><rect x="-10" y="-16" width="16" height="10" fill="#d7e3f4"/><path d="M40 1V-22L60-35L80-22V1Z" fill="#e8eef3"/><path d="M38-21L60-37L82-21" fill="none" stroke="#c9d3e2" stroke-width="3"/><circle cx="-34" cy="-14" r="9" fill="#d4e4d0"/><circle cx="30" cy="-14" r="9" fill="#d4e4d0"/>'
  },
  rules:{
    vorstadtGarten:{half:94}
  }
});
motif('Neubau-Siedlung',{
  things:{
    vorstadtSiedlung:'<rect x="-84" y="-30" width="44" height="31" fill="#edf0f6"/><rect x="-76" y="-23" width="10" height="8" fill="#d4e2f4"/><rect x="-58" y="-23" width="10" height="8" fill="#d4e2f4"/><rect x="-26" y="-34" width="48" height="35" fill="#e4e8f2"/><rect x="-18" y="-26" width="12" height="9" fill="#cfdcf0"/><rect x="2" y="-26" width="12" height="9" fill="#cfdcf0"/><rect x="34" y="-28" width="48" height="29" fill="#edf0f6"/><rect x="42" y="-21" width="12" height="8" fill="#d4e2f4"/><rect x="62" y="-21" width="12" height="8" fill="#d4e2f4"/><path d="M-86-30H-38M-28-34H24M32-28H84" stroke="#c3c7d0" stroke-width="2.4"/>'
  },
  rules:{
    vorstadtSiedlung:{half:94}
  }
});
motif("Dampfender Vulkan",{
  things:{
    vulkan:"<path d=\"M-92 1-20-48H20L92 1Z\" fill=\"#c3c7d0\"/><path d=\"M-20-48-8-34 0-42 10-34 20-48Z\" fill=\"white\"/><circle cx=\"-4\" cy=\"-54\" r=\"6\" fill=\"#dfe2ea\"/><circle cx=\"6\" cy=\"-56\" r=\"5\" fill=\"#dfe2ea\"/><circle cx=\"16\" cy=\"-53\" r=\"4\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    vulkan:{half:94}
  }
});
motif('Birkenhain am Weg',{
  things:{
    waldBirken:'<path d="M-84 1Q0-12 84 1Z" fill="#e6efe3"/><path d="M-64 1V-36M-36 1V-42M-8 1V-38M22 1V-44M52 1V-36M72 1V-32" stroke="#eef0f5" stroke-width="3.2" stroke-linecap="round"/><path d="M-65-14H-62M-37-20H-34M-9-12H-6M21-24H24M51-16H54" stroke="#b8becb" stroke-width="1.4"/><circle cx="-64" cy="-38" r="10" fill="#d9e8d3"/><circle cx="-36" cy="-44" r="11" fill="#e1eedb"/><circle cx="-8" cy="-40" r="10" fill="#d9e8d3"/><circle cx="22" cy="-46" r="11" fill="#e1eedb"/><circle cx="52" cy="-38" r="10" fill="#d9e8d3"/><circle cx="72" cy="-34" r="9" fill="#d9e8d3"/>'
  },
  rules:{
    waldBirken:{half:88}
  }
});
motif('Mischwald am Hang',{
  things:{
    waldMisch:'<path d="M-90 1Q-30-28 30-22T90-8V1Z" fill="#e3ece0"/><path d="M-76-10L-66-42L-56-10ZM-34-14L-22-48L-10-14ZM28-14L40-46L52-14Z" fill="#cbdaca"/><circle cx="-46" cy="-32" r="13" fill="#d8e6d2"/><circle cx="4" cy="-36" r="15" fill="#dfe9d4"/><circle cx="64" cy="-28" r="12" fill="#d8e6d2"/><path d="M-46-19V-8M4-21V-10M64-16V-6" stroke="#c3c7d0" stroke-width="2"/>'
  },
  rules:{
    waldMisch:{half:94}
  }
});
motif('Dichter Nadelwald',{
  things:{
    waldNadel:'<path d="M-88 1L-76-40L-64 1ZM-68 1L-54-50L-40 1ZM-46 1L-32-44L-18 1ZM-24 1L-8-54L8 1ZM2 1L16-46L30 1ZM24 1L38-52L52 1ZM46 1L60-42L74 1ZM66 1L78-36L90 1Z" fill="#cedccf"/><path d="M-76 1V-8M-54 1V-8M-32 1V-8M-8 1V-8M16 1V-8M38 1V-8M60 1V-8M78 1V-8" stroke="#c3c7d0" stroke-width="2"/>'
  },
  rules:{
    waldNadel:{half:94}
  }
});
motif("Wasserfall im Wald",{
  things:{
    waldWasserfall:"<path d=\"M-88 1V-44H-16L-4 1Z\" fill=\"#c3c7d0\"/><path d=\"M-20-44H-4L12 1H-6Z\" fill=\"#cfd8f7\"/><path d=\"M-14-44-2 1\" fill=\"none\" stroke=\"white\" stroke-width=\"2.6\"/><path d=\"M24 1 38-30 52 1ZM52 1 68-36 84 1Z\" fill=\"#a9cdb8\"/>"
  },
  rules:{
    waldWasserfall:{half:92}
  }
});
motif('Waldrand mit Hochsitz',{
  things:{
    waldrandHochsitz:'<path d="M-84 1L-70-44L-56 1ZM-62 1L-46-50L-30 1ZM-38 1L-24-40L-10 1Z" fill="#cfe0cc"/><path d="M18 1L24-22M44 1L38-22M20-10H42M22-22H40" stroke="#c8b9a6" stroke-width="2.2" stroke-linecap="round"/><rect x="20" y="-36" width="22" height="14" fill="#e5d9cb"/><path d="M17-36L31-42L45-36Z" fill="#d0bfa9"/><path d="M56 1Q70-8 84 1Z" fill="#e1ede0"/>'
  },
  rules:{
    waldrandHochsitz:{half:88}
  }
});
motif("Autowaschanlage",{
  things:{
    waschanlage:"<path d=\"M-78 1V-36H78V1H54V-24H-54V1Z\" fill=\"#dfe2ea\"/><path d=\"M-82-36H82V-42H-82Z\" fill=\"#cfd8f7\"/><rect x=\"-36\" y=\"-22\" width=\"12\" height=\"22\" rx=\"4\" fill=\"#cfd8f7\"/><rect x=\"24\" y=\"-22\" width=\"12\" height=\"22\" rx=\"4\" fill=\"#cfd8f7\"/><rect x=\"-18\" y=\"-20\" width=\"36\" height=\"8\" rx=\"4\" fill=\"#cfd8f7\"/><circle cx=\"-12\" cy=\"-6\" r=\"3\" fill=\"white\" stroke=\"#cfd8f7\"/><circle cx=\"4\" cy=\"-8\" r=\"4\" fill=\"white\" stroke=\"#cfd8f7\"/><circle cx=\"14\" cy=\"-4\" r=\"2.5\" fill=\"white\" stroke=\"#cfd8f7\"/>"
  },
  rules:{
    waschanlage:{half:88}
  }
});
motif('Wäsche auf der Leine',{
  things:{
    washday:'<path d="M-46 1V-32M46 1V-32M-51-32H-41M41-32H51" fill="none" stroke="#c3c7d0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-46-31Q0-25 46-31" fill="none" stroke="#c3c7d0" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-34 -29Q-31 -27 -28 -29L-23 -26 -25 -22 -27 -23V-14H-35V-23L-37 -22 -39 -26Z" fill="#dfe2ea"/><path d="M-17-28H-5V-9H-17Z" fill="#c3c7d0"/><path d="M4 -27Q7 -25 10 -27L15 -24 13 -20 11 -21V-12H3V-21L1 -20 -1 -24Z" fill="#dfe2ea"/><path d="M19-28H29L30-11H25.5L24-21 22.5-11H18Z" fill="#c3c7d0"/><path d="M34-29H39V-19H34Z" fill="#dfe2ea"/>'
  },
  rules:{
    washday:{half:52}
  }
});
motif("Wattenmeer",{
  things:{
    wattenmeer:"<path d=\"M-96 1H96V-8H-96Z\" fill=\"#dfe2ea\"/><path d=\"M-84-4Q-40-10 0-4Q40 2 84-4\" fill=\"none\" stroke=\"#cfd8f7\" stroke-width=\"3\"/><path d=\"M-66-8Q-30-16 10-8\" fill=\"none\" stroke=\"#cfd8f7\" stroke-width=\"2\"/><path d=\"M56-8 60-36H66L70-8Z\" fill=\"#c3c7d0\"/><path d=\"M58-24H68M59-16H67\" fill=\"none\" stroke=\"white\" stroke-width=\"3\"/>"
  },
  rules:{
    wattenmeer:{half:98}
  }
});
motif("Weihnachtsmarkt",{
  things:{
    weihnachtsmarkt:"<path d=\"M-86 1V-20H-50V1ZM-90-20-68-30-46-20Z\" fill=\"#dfe2ea\"/><path d=\"M-40 1V-20H-4V1ZM-44-20-22-30 0-20Z\" fill=\"#efd2d9\"/><path d=\"M44 1V-20H80V1ZM40-20 62-30 84-20Z\" fill=\"#dfe2ea\"/><path d=\"M20 1 6-14 14-14 8-28 16-28 12-40 20-52 28-40 24-28 32-28 26-14 34-14Z\" fill=\"#a9cdb8\"/><circle cx=\"20\" cy=\"-54\" r=\"3\" fill=\"#fbe6b8\"/><circle cx=\"16\" cy=\"-34\" r=\"2\" fill=\"#fbe6b8\"/><circle cx=\"24\" cy=\"-22\" r=\"2\" fill=\"#fbe6b8\"/><circle cx=\"16\" cy=\"-10\" r=\"2\" fill=\"#fbe6b8\"/>"
  },
  rules:{
    weihnachtsmarkt:{half:94}
  }
});
motif("Weingut mit Fässern",{
  things:{
    weingut:"<path d=\"M-78 1V-28H32V1Z\" fill=\"#dfe2ea\"/><path d=\"M-82-28-23-44 36-28Z\" fill=\"#c3c7d0\"/><path d=\"M-36 1V-16Q-23-24-10-16V1Z\" fill=\"#8b90a0\"/><ellipse cx=\"52\" cy=\"-8\" rx=\"9\" ry=\"9\" fill=\"#f0dcc8\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><ellipse cx=\"72\" cy=\"-8\" rx=\"9\" ry=\"9\" fill=\"#f0dcc8\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><ellipse cx=\"62\" cy=\"-22\" rx=\"9\" ry=\"9\" fill=\"#f0dcc8\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/>"
  },
  rules:{
    weingut:{half:88}
  }
});
motif("Werft mit Schiff im Dock",{
  things:{
    werftDock:"<path d=\"M-86 1V-24H-68V1M68 1V-24H86V1M-92-48H92M-74 1V-48M74 1V-48\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.4\"/><path d=\"M-58-4H58L66-22H-64Z\" fill=\"#c3c7d0\"/><rect x=\"-32\" y=\"-34\" width=\"44\" height=\"12\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    werftDock:{half:98}
  }
});
motif("Wertstoffhof",{
  things:{
    wertstoffhof:"<rect x=\"-86\" y=\"-22\" width=\"36\" height=\"23\" rx=\"2\" fill=\"#cfd8f7\"/><rect x=\"-42\" y=\"-22\" width=\"36\" height=\"23\" rx=\"2\" fill=\"#fbe6b8\"/><rect x=\"2\" y=\"-22\" width=\"36\" height=\"23\" rx=\"2\" fill=\"#a9cdb8\"/><rect x=\"46\" y=\"-22\" width=\"36\" height=\"23\" rx=\"2\" fill=\"#dfe2ea\"/><path d=\"M-86-22H-50M-42-22H-6M2-22H38M46-22H82\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.4\"/>"
  },
  rules:{
    wertstoffhof:{half:94}
  }
});
motif("Wetterstation auf Gipfel",{
  things:{
    wetterstation:"<path d=\"M-88 1-18-36H18L88 1Z\" fill=\"#dfe2ea\"/><rect x=\"-18\" y=\"-44\" width=\"36\" height=\"10\" fill=\"#c3c7d0\"/><circle cx=\"0\" cy=\"-50\" r=\"8\" fill=\"white\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><path d=\"M24-36V-50M18-46H30\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/>"
  },
  rules:{
    wetterstation:{half:92}
  }
});
motif('Blumenwiese mit Hecke',{
  things:{
    wieseBlumen:'<path d="M-84 1Q-40-12 0-10T84-6V1Z" fill="#e2efe0"/><path d="M-74-10Q-62-24-48-14Q-34-26-20-14Q-6-22 8-12Z" fill="#cfe0cc"/><circle cx="-54" cy="-5" r="2.2" fill="#f5d97e"/><circle cx="-26" cy="-7" r="2.2" fill="#f3c6d4"/><circle cx="4" cy="-6" r="2.2" fill="#f5d97e"/><circle cx="32" cy="-5" r="2.2" fill="#c7d8f2"/><circle cx="58" cy="-6" r="2.2" fill="#f3c6d4"/><circle cx="72" cy="-4" r="2" fill="#f5d97e"/>'
  },
  rules:{
    wieseBlumen:{half:88}
  }
});
motif('Sanfte Hügelwiese',{
  things:{
    wieseHuegel:'<path d="M-92 1Q-52-34-8-22T92-12V1Z" fill="#e3ede0"/><path d="M-92 1Q-34-20 18-26T92-4V1Z" fill="#d5e4d1" fill-opacity=".8"/><circle cx="-24" cy="-28" r="7" fill="#c8dac4"/><path d="M-24-21V-16" stroke="#c3c7d0" stroke-width="1.8"/><circle cx="42" cy="-30" r="9" fill="#c8dac4"/><path d="M42-21V-15" stroke="#c3c7d0" stroke-width="2"/>'
  },
  rules:{
    wieseHuegel:{half:96}
  }
});
motif("Wildgehege",{
  things:{
    wildgehege:"<path d=\"M-84 1V-16M-42 1V-16M0 1V-16M42 1V-16M84 1V-16M-86-14H86M-86-7H86\" fill=\"none\" stroke=\"#dfe2ea\" stroke-width=\"1.6\"/><path d=\"M-72 1V-36H-56V1ZM-76-36H-52L-64-44Z\" fill=\"#c3c7d0\"/><path d=\"M-68-32h8v6h-8Z\" fill=\"white\"/><g transform=\"translate(8 0)\"><path d=\"M-8-10V1M-4-10V1M6-10V1M10-10V1\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><path d=\"M-10-18H10V-10H-10Z\" fill=\"#8b90a0\"/><path d=\"M8-17 14-29 20-27 16-24 12-14Z\" fill=\"#8b90a0\"/><path d=\"M14-29 10-37M14-29 18-37M12-33 8-34M16-33 20-34\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.5\" stroke-linecap=\"round\"/></g><path d=\"M54 1V-10H60V1ZM46-10 57-36 68-10Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    wildgehege:{half:90}
  }
});
motif('Weide',{
  things:{
    willow:'<path d="M0 1Q-2-14 1-26" fill="none" stroke="#c3c7d0" stroke-width="5" stroke-linecap="round"/><path d="M-26-10Q-30-46 0-52 30-46 27-10 23-6 21-12 20-22 16-28 17-16 13-9 9-6 8-14 7-24 3-30 2-18-2-12-6-8-8-15-8-24-11-29-12-16-16-9-20-5-20-14-21-22-22-24-22-14-26-10Z" fill="#dfe2ea"/>'
  }
});
motif('Windpark',{
  things:{
    windfarm:'<path d="M-92 1Q-50-8 0-5T92 1Z" fill="#dfe2ea" fill-opacity=".6"/><path d="M-67.9 1 -66.9 -30H-65.1L-64.1 1Z" fill="#dfe2ea"/><g data-do="spin" data-x="-66" data-y="-30" data-r="42" transform="translate(-66 -30)" fill="#c3c7d0" stroke="#c3c7d0" stroke-width="1" stroke-linejoin="round"><path d="M0 0L0.7 -4.9 0.0 -14.0 -0.3 -5.6Z"/><path d="M0 0L3.9 3.0 12.1 7.0 5.0 2.6Z"/><path d="M0 0L-4.5 1.8 -12.1 7.0 -4.7 3.0Z"/></g><circle cx="-66" cy="-30" r="1.6" fill="#c3c7d0"/><path d="M-35.9 1 -34.9 -39H-33.1L-32.1 1Z" fill="#dfe2ea"/><g data-do="spin" data-x="-34" data-y="-39" data-r="55" transform="translate(-34 -39)" fill="#c3c7d0" stroke="#c3c7d0" stroke-width="1" stroke-linejoin="round"><path d="M0 0L0.8 -5.9 0.0 -17.0 -0.3 -6.8Z"/><path d="M0 0L4.7 3.7 14.7 8.5 6.1 3.1Z"/><path d="M0 0L-5.5 2.2 -14.7 8.5 -5.7 3.7Z"/></g><circle cx="-34" cy="-39" r="1.6" fill="#c3c7d0"/><path d="M2.1 1 3.1 -31H4.9L5.9 1Z" fill="#dfe2ea"/><g data-do="spin" data-x="4" data-y="-31" data-r="38" transform="translate(4 -31)" fill="#c3c7d0" stroke="#c3c7d0" stroke-width="1" stroke-linejoin="round"><path d="M0 0L0.7 -4.9 0.0 -14.0 -0.3 -5.6Z"/><path d="M0 0L3.9 3.0 12.1 7.0 5.0 2.6Z"/><path d="M0 0L-4.5 1.8 -12.1 7.0 -4.7 3.0Z"/></g><circle cx="4" cy="-31" r="1.6" fill="#c3c7d0"/><path d="M36.1 1 37.1 -40H38.9L39.9 1Z" fill="#dfe2ea"/><g data-do="spin" data-x="38" data-y="-40" data-r="60" transform="translate(38 -40)" fill="#c3c7d0" stroke="#c3c7d0" stroke-width="1" stroke-linejoin="round"><path d="M0 0L0.8 -5.9 0.0 -17.0 -0.3 -6.8Z"/><path d="M0 0L4.7 3.7 14.7 8.5 6.1 3.1Z"/><path d="M0 0L-5.5 2.2 -14.7 8.5 -5.7 3.7Z"/></g><circle cx="38" cy="-40" r="1.6" fill="#c3c7d0"/><path d="M68.1 1 69.1 -29H70.9L71.9 1Z" fill="#dfe2ea"/><g data-do="spin" data-x="70" data-y="-29" data-r="45" transform="translate(70 -29)" fill="#c3c7d0" stroke="#c3c7d0" stroke-width="1" stroke-linejoin="round"><path d="M0 0L0.6 -4.5 0.0 -13.0 -0.3 -5.2Z"/><path d="M0 0L3.6 2.8 11.3 6.5 4.6 2.4Z"/><path d="M0 0L-4.2 1.7 -11.3 6.5 -4.4 2.8Z"/></g><circle cx="70" cy="-29" r="1.6" fill="#c3c7d0"/>'
  },
  rules:{
    windfarm:{half:94}
  }
});
motif("Windmühlen-Reihe",{
  things:{
    windmuehlenReihe:"<path d=\"M-94 1H94V-5H-94Z\" fill=\"#cfd8f7\"/><g transform=\"translate(-62 0)\"><path d=\"M-10-5-5-38H5L10-5Z\" fill=\"#dfe2ea\"/><path d=\"M0-34-16-48M0-34 16-20M0-34-14-18M0-34 14-50\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\"/></g><g transform=\"translate(0 0)\"><path d=\"M-11-5-6-42H6L11-5Z\" fill=\"#c3c7d0\"/><path d=\"M0-38-18-54M0-38 18-22M0-38-16-20M0-38 16-56\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\"/></g><g transform=\"translate(62 0)\"><path d=\"M-10-5-5-38H5L10-5Z\" fill=\"#dfe2ea\"/><path d=\"M0-34-16-48M0-34 16-20M0-34-14-18M0-34 14-50\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\"/></g>"
  },
  rules:{
    windmuehlenReihe:{half:96}
  }
});
motif("Wochenmarkt-Zelte",{
  things:{
    wochenmarkt:"<path d=\"M-86 1V-18H-34V1ZM-90-18-60-32-30-18Z\" fill=\"#efd2d9\"/><path d=\"M-26 1V-18H26V1ZM-30-18 0-32 30-18Z\" fill=\"#fbe6b8\"/><path d=\"M34 1V-18H86V1ZM30-18 60-32 90-18Z\" fill=\"#cfd8f7\"/><rect x=\"-78\" y=\"-14\" width=\"36\" height=\"14\" fill=\"white\"/><rect x=\"-18\" y=\"-14\" width=\"36\" height=\"14\" fill=\"white\"/><rect x=\"42\" y=\"-14\" width=\"36\" height=\"14\" fill=\"white\"/>"
  },
  rules:{
    wochenmarkt:{half:94}
  }
});
motif("Wolf vor Schafsherde",{
  things:{
    wolfSchafe:"<g transform=\"translate(-52 0)\"><path d=\"M-8-8V1M-4-8V1M6-8V1M10-8V1\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><path d=\"M-10-15H10V-8H-10Z\" fill=\"#8b90a0\"/><path d=\"M10-15 18-17 15-11H10ZM10-15 12-20 14-15Z\" fill=\"#8b90a0\"/><path d=\"M-10-14-18-8\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g><g transform=\"translate(10 0)\"><path d=\"M-5-4V1M5-4V1\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.8\"/><ellipse cx=\"0\" cy=\"-9\" rx=\"9\" ry=\"6\" fill=\"white\" stroke=\"#c3c7d0\" stroke-width=\"1.5\"/><circle cx=\"-10\" cy=\"-10\" r=\"3\" fill=\"#8b90a0\"/></g><g transform=\"translate(38 0)\"><path d=\"M-5-4V1M5-4V1\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.8\"/><ellipse cx=\"0\" cy=\"-9\" rx=\"9\" ry=\"6\" fill=\"white\" stroke=\"#c3c7d0\" stroke-width=\"1.5\"/><circle cx=\"-10\" cy=\"-10\" r=\"3\" fill=\"#8b90a0\"/></g><g transform=\"translate(66 0)\"><path d=\"M-5-4V1M5-4V1\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.8\"/><ellipse cx=\"0\" cy=\"-9\" rx=\"9\" ry=\"6\" fill=\"white\" stroke=\"#c3c7d0\" stroke-width=\"1.5\"/><circle cx=\"-10\" cy=\"-10\" r=\"3\" fill=\"#8b90a0\"/></g>"
  },
  rules:{
    wolfSchafe:{half:92}
  }
});
motif("Wolfsrudel",{
  things:{
    wolfsrudel:"<path d=\"M-84 1-74-30-64 1ZM-68 1-56-38-44 1ZM56 1 68-34 80 1Z\" fill=\"#dfe2ea\"/><g transform=\"translate(-26 0)\"><path d=\"M-8-7V1M8-7V1\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><path d=\"M-10-14H10V-7H-10Z\" fill=\"#8b90a0\"/><path d=\"M10-14 17-16 15-10H10Z\" fill=\"#8b90a0\"/></g><g transform=\"translate(10 0)\"><path d=\"M-6-8V1M6-8V1\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><path d=\"M-8-6-2-20 8-12 6-6Z\" fill=\"#8b90a0\"/><path d=\"M2-18 6-29 10-25 5-16Z\" fill=\"#8b90a0\"/></g><g transform=\"translate(44 0) scale(-0.9 0.9)\"><path d=\"M-8-7V1M8-7V1\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><path d=\"M-10-14H10V-7H-10Z\" fill=\"#c3c7d0\"/><path d=\"M10-14 17-16 15-10H10Z\" fill=\"#c3c7d0\"/></g>"
  },
  rules:{
    wolfsrudel:{half:90}
  }
});
motif('Wäldchen',{
  things:{
    wood:'<g transform="translate(-44 0) scale(0.7)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g><g transform="translate(-24 0) scale(0.95)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g><g transform="translate(18 0) scale(1)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g><g transform="translate(40 0) scale(0.75)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g><g transform="translate(-3 0) scale(0.8)"><path d="M-2.5 1V-8H2.5V1Z" fill="#c3c7d0"/><path d="M0-58 9-42H5L13-27H8L17-8H-17L-8-27H-13L-5-42H-9Z" fill="#dfe2ea"/></g>'
  },
  rules:{
    wood:{half:56}
  }
});
motif("Zimmermann am Haus",{
  things:{
    zimmermann:"<path d=\"M-56 1V-26H44V1Z\" fill=\"#dfe2ea\"/><path d=\"M-60-26-6-48 48-26M-6-48V-26M-33-37V-26M21-37V-26M-46-31H34\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.2\"/><path d=\"M-6-48V-57M-11-53-6-57-1-53\" fill=\"none\" stroke=\"#a9cdb8\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M-42-18h10v8h-10ZM-10-18h10v8h-10ZM20-18h10v8H20Z\" fill=\"white\"/>"
  },
  rules:{
    zimmermann:{half:86}
  }
});
motif("Zirkuszelt mit Tieren",{
  things:{
    zirkuszelt:"<path d=\"M-46 1V-26H46V1Z\" fill=\"#dfe2ea\"/><path d=\"M-52-26Q0-54 52-26Z\" fill=\"#c3c7d0\"/><path d=\"M-30-26 0-46 30-26M-12-26 0-46 12-26\" fill=\"none\" stroke=\"white\" stroke-width=\"2\"/><path d=\"M0-46V-56\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\"/><path d=\"M0-56 12-52 0-48Z\" fill=\"#8b90a0\"/><path d=\"M-12 1V-18Q0-24 12-18V1Z\" fill=\"white\"/><g transform=\"translate(-70 0)\"><path d=\"M-10-10V1M-5-10V1M4-10V1M9-10V1\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2.4\"/><ellipse cx=\"0\" cy=\"-14\" rx=\"12\" ry=\"8\" fill=\"#c3c7d0\"/><path d=\"M11-16Q18-14 16-4\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2.6\" stroke-linecap=\"round\"/></g><g transform=\"translate(70 0)\"><path d=\"M-6-8V1M6-8V1\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><path d=\"M-8-14H8V-8H-8ZM6-14 12-22 16-20 10-11Z\" fill=\"#c3c7d0\"/></g>"
  },
  rules:{
    zirkuszelt:{half:92}
  }
});
motif("Großer Zoo",{
  things:{
    zooPark:"<path d=\"M-86 1V-30H-78V1ZM-42 1V-30H-34V1ZM-84-30Q-60-46-36-30\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.6\"/><text x=\"-60\" y=\"-38\" text-anchor=\"middle\" font-size=\"8\" font-weight=\"800\" fill=\"#8b90a0\">ZOO</text><g transform=\"translate(-8 0)\"><path d=\"M-6-12V1M6-12V1\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><path d=\"M-8-20H8V-12H-8Z\" fill=\"#c3c7d0\"/><path d=\"M6-18 14-44 20-43 18-39 14-39 8-14Z\" fill=\"#c3c7d0\"/></g><g transform=\"translate(44 0)\"><path d=\"M-12-10V1M-6-10V1M6-10V1M12-10V1\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.8\"/><ellipse cx=\"0\" cy=\"-16\" rx=\"15\" ry=\"10\" fill=\"#8b90a0\"/><path d=\"M14-18Q22-16 20-4\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"3\" stroke-linecap=\"round\"/></g><path d=\"M78 1V-18H82V1Z\" fill=\"#c3c7d0\"/><circle cx=\"80\" cy=\"-26\" r=\"10\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    zooPark:{half:94}
  }
});
motif("Zypressen-Allee",{
  things:{
    zypressenAllee:"<path d=\"M-92 1Q-44-24 0-18Q46-32 92 1Z\" fill=\"#dfe2ea\"/><path d=\"M-66-10C-69-28-66-42-63-44C-60-42-57-28-60-10Z\" fill=\"#a9cdb8\"/><path d=\"M-46-14C-49-32-46-46-43-48C-40-46-37-32-40-14Z\" fill=\"#a9cdb8\"/><path d=\"M-24-16C-27-32-24-44-21-46C-18-44-15-32-18-16Z\" fill=\"#a9cdb8\"/><path d=\"M-2-17C-5-31-2-42 1-44C4-42 7-31 4-17Z\" fill=\"#a9cdb8\"/><path d=\"M30-22V-38H62V-22Z\" fill=\"#c3c7d0\"/><path d=\"M27-38 46-46 65-38Z\" fill=\"#8b90a0\"/><rect x=\"38\" y=\"-33\" width=\"5\" height=\"6\" fill=\"white\"/><rect x=\"49\" y=\"-33\" width=\"5\" height=\"6\" fill=\"white\"/><path d=\"M72-14C69-30 72-42 75-44C78-42 81-30 78-14Z\" fill=\"#a9cdb8\"/>"
  },
  rules:{
    zypressenAllee:{half:94}
  }
});
motif("Akkordeonspieler",{
  figures:{
    accordion:{"time":750,"poses":["0,-36 0,-29 0,-15 6,-22 5,-20 -6,-22 -5,-20 4,-8 5,0 -4,-8 -5,0","0,-36 0,-29 0,-15 9,-22 10,-20 -9,-22 -10,-20 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"2\"><rect x=\"-7\" y=\"-9\" width=\"14\" height=\"9\" rx=\"1.5\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1.3\"/><path d=\"M-3-9V0M0-9V0M3-9V0\" fill=\"none\" stroke=\"white\" stroke-width=\"1.1\"/></g>"}
  },
  rules:{
    accordion:{people:1,once:true}
  }
});
motif("Luftgitarre",{
  figures:{
    airGuitar:{time:800,poses:[
      "-2,-35 -1,-27 0,-14 7,-21 14,-23 -4,-20 3,-15 5,-7 8,0 -5,-7 -8,0",
      "2,-34 1,-26 0,-14 7,-23 15,-26 -5,-22 5,-18 6,-7 8,0 -5,-7 -8,0"
    ],
      air:"<g data-do=\"follow\" data-j=\"0\"><text data-do=\"pulse\" data-p=\"0\" x=\"9\" y=\"-4\" font-size=\"8\" font-weight=\"800\" fill=\"#d6006e\">♪</text><text data-do=\"pulse\" data-p=\"0.4\" x=\"-11\" y=\"-7\" font-size=\"7\" font-weight=\"800\" fill=\"#3a45d6\">♫</text></g>"}
  },
  rules:{
    airGuitar:{people:1,faces:true}
  }
});
motif("Alphornbläser",{
  figures:{
    alphorn:{"time":1200,"poses":["1,-36 0,-29 0,-15 7,-25 10,-28 4,-25 7,-29 4,-8 5,0 -4,-8 -5,0","2,-36 0,-29 0,-15 7,-26 11,-29 4,-26 8,-30 4,-8 5,0 -4,-8 -5,0"],"air":"<path d=\"M6-32 34-3Q38 0 40-5\" fill=\"none\" stroke=\"#c58a4a\" stroke-width=\"3\" stroke-linecap=\"round\"/>"}
  },
  rules:{
    alphorn:{people:1,once:true,}
  }
});
motif('Angler',{
  figures:{
    angler:{time:2600,poses:[
      '1,-32 0,-25 0,-10 6,-19 13,-18 5,-17 11,-16 8,-10 8,0 7,-9 11,0',
      '1,-31.4 0,-24.6 0,-10 6,-19 13,-19.5 5,-17 11,-17 8,-10 8,0 7,-9 11,0'
    ],
      floor:'<path class="x" d="M-6-8H6L4 0H-4Z"/><path class="l" d="M20 .5q3-3 6 0t6 0 6 0 6 0"/>',
      air:'<g data-do="follow" data-j="4"><path class="x" d="M0 0 20-13"/><path class="a" stroke-width="1.2" d="M20-13V17"/></g><circle data-do="bob" cx="34" cy="-2" r="2" fill="#d6006e"/>'}
  },
  rules:{
    angler:{people:1,weather:['sun','rain','mixed']}
  }
});
motif("Apfelesser",{
  figures:{
    appleBite:{time:1400,poses:[
      "1,-36 0,-29 0,-15 6,-22 9,-27 -5,-22 -7,-15 2,-8 3,0 -2,-8 -3,0",
      "2,-35 0,-29 0,-15 6,-25 5,-32 -5,-22 -7,-15 2,-8 3,0 -2,-8 -3,0"
    ],
      air:"<g data-do=\"follow\" data-j=\"4\"><circle r=\"3\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1\"/><path d=\"M0-3V-5\" fill=\"none\" stroke=\"#2f7d4f\" stroke-width=\"1.2\" stroke-linecap=\"round\"/></g>"}
  },
  rules:{
    appleBite:{people:1}
  }
});
motif("Bogenschütze",{
  figures:{
    archer:{"time":1100,"poses":["1,-36 0,-29 0,-15 9,-27 15,-27 -4,-27 3,-27 4,-8 6,0 -4,-8 -6,0","1,-36 0,-29 0,-15 9,-27 15,-27 -6,-27 -2,-27 4,-8 6,0 -4,-8 -6,0"],"floor":"<path class=\"x\" d=\"M34 0V-24\"/><circle cx=\"34\" cy=\"-26\" r=\"6\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.5\"/><circle cx=\"34\" cy=\"-26\" r=\"3.5\" fill=\"#3a45d6\"/><circle cx=\"34\" cy=\"-26\" r=\"1.5\" fill=\"#f2c230\"/>","air":"<path d=\"M14-35Q20-27 14-19\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"1.8\"/><path d=\"M14-35 12-27 14-19\" fill=\"none\" stroke=\"#20242f\" stroke-width=\".9\"/><path d=\"M14-27H32\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.3\"/>"}
  },
  rules:{
    archer:{people:1,once:true}
  }
});
motif("Im Rucksack kramen",{
  figures:{
    backpackDig:{"time":750,"poses":["6,-26 2,-22 -4,-13 6,-16 10,-9 4,-16 8,-8 3,-7 4,0 -5,-7 -6,0","6,-25 2,-22 -4,-13 6,-15 11,-7 4,-15 9,-6 3,-7 4,0 -5,-7 -6,0"],"floor":"<rect x=\"7\" y=\"-11\" width=\"10\" height=\"11\" rx=\"2\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.6\"/>"}
  },
  rules:{
    backpackDig:{people:1,once:true}
  }
});
motif('Rückwärtsläufer',{
  rules:{
    BACKWARDS:{people:1,moves:true,
      scene(x,{person,close}){person(close,'jog',{v:86,left:true,reverse:true})}
    }
  }
});
motif("Federballspieler",{
  figures:{
    badminton:{"time":700,"poses":["1,-36 0,-29 0,-15 8,-28 13,-38 -6,-22 -9,-16 4,-8 6,0 -4,-8 -5,0","1,-36 0,-29 0,-15 9,-24 16,-22 -6,-22 -9,-16 4,-8 6,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M0 0 6-8\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.4\"/><ellipse cx=\"8\" cy=\"-10\" rx=\"3.5\" ry=\"4.5\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"1.3\"/></g><g data-do=\"bob\"><path d=\"M18-44 21-48 23-44Z\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1\"/></g>"}
  },
  rules:{
    badminton:{people:1,once:true,}
  }
});
motif("Bäcker mit Riesen-Baguette",{
  figures:{
    baeckereiBaguette:{"time":900,"poses":["0,-36 0,-29 0,-15 7,-22 10,-20 -7,-22 -10,-20 4,-8 5,0 -4,-8 -5,0","0,-37 0,-30 0,-16 7,-23 10,-21 -7,-23 -10,-21 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"0\"><path d=\"M-5-2H5V-8Q0-12-5-8Z\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g><g data-do=\"follow\" data-j=\"2\"><rect x=\"-22\" y=\"-7\" width=\"44\" height=\"5\" rx=\"2.5\" fill=\"#e6b06b\" stroke=\"#20242f\" stroke-width=\"1.3\"/></g>"}
  },
  rules:{
    baeckereiBaguette:{people:1,once:true}
  }
});
motif("Auf Mäuerchen balancieren",{
  figures:{
    balancieren:{"time":900,"poses":["0,-44 0,-37 0,-23 10,-36 18,-38 -10,-36 -18,-34 3,-16 4,-9 -3,-16 -4,-9","0,-44 0,-37 0,-23 10,-36 18,-34 -10,-36 -18,-38 3,-16 4,-9 -3,-16 -4,-9"],"floor":"<rect x=\"-18\" y=\"-9\" width=\"36\" height=\"9\" fill=\"#dfe2ea\" stroke=\"#20242f\" stroke-width=\"1.6\"/>"}
  },
  rules:{
    balancieren:{people:1,once:true,}
  }
});
motif("Ballett-Pirouette",{
  figures:{
    balletSpin:{time:1200,poses:[
      "0,-38 0,-30 0,-16 8,-37 3,-45 -8,-37 -3,-45 1,-8 0,0 6,-11 1,-7",
      "0,-38 0,-30 0,-16 4,-38 0,-46 -4,-38 0,-46 1,-8 0,0 -6,-11 -1,-7"
    ],
      air:"<g data-do=\"follow\" data-j=\"2\"><path d=\"M-9 0Q0 3 9 0L4-4H-4Z\" fill=\"#ff9fc6\" stroke=\"#20242f\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g>"}
  },
  rules:{
    balletSpin:{people:1,faces:true}
  }
});
motif("Ballonkünstler",{
  figures:{
    ballonHund:{"time":750,"poses":["0,-36 0,-29 0,-15 6,-22 10,-22 -6,-22 -2,-22 4,-8 5,0 -4,-8 -5,0","0,-36 0,-29 0,-15 7,-24 12,-24 -6,-24 0,-24 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><ellipse cx=\"2\" cy=\"-2\" rx=\"5\" ry=\"2.2\" fill=\"#d6006e\"/><circle cx=\"7\" cy=\"-5\" r=\"2.2\" fill=\"#d6006e\"/><circle cx=\"-2\" cy=\"1\" r=\"1.8\" fill=\"#d6006e\"/><circle cx=\"5\" cy=\"1\" r=\"1.8\" fill=\"#d6006e\"/></g>"}
  },
  rules:{
    ballonHund:{people:1,once:true,}
  }
});
motif("Ballonverkäufer schwebt",{
  figures:{
    ballonSchwebt:{"time":1200,"poses":["0,-40 0,-33 0,-19 6,-29 8,-38 -5,-26 -8,-20 3,-12 4,-4 -3,-12 -4,-4","0,-44 0,-37 0,-23 6,-33 8,-42 -5,-30 -8,-24 3,-16 4,-8 -3,-16 -4,-8"],"air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M0 0-5-12M0 0 0-14M0 0 5-12\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1\"/><circle cx=\"-5\" cy=\"-14\" r=\"4\" fill=\"#d6006e\"/><circle cx=\"0\" cy=\"-17\" r=\"4.2\" fill=\"#f2c230\"/><circle cx=\"5\" cy=\"-14\" r=\"4\" fill=\"#3a45d6\"/></g>"}
  },
  rules:{
    ballonSchwebt:{people:1,once:true}
  }
});
motif('Luftballons',{
  figures:{
    balloons:{time:800,poses:[
      '0,-34 0,-27 0,-13 5,-26 8,-32 -5,-21 -4,-15 -2,-6 -3,0 2,-6 3,0',
      '0,-38 0,-31 0,-17 5,-30 8,-37 -6,-28 -9,-24 -2,-10 -3,-4 2,-10 3,-4'
    ],
      air:'<g data-do="follow" data-j="4"><path class="a" stroke-width="1.4" d="M0 0-4-14M0 0 5-17"/><circle cx="-4" cy="-19" r="5" fill="#3a45d6"/><circle cx="6" cy="-22" r="5" fill="#d6006e"/></g>'}
  },
  rules:{
    balloons:{people:1,weather:['sun','mixed'],day:true,faces:true}
  }
});
motif('Banane',{
  figures:{
    bananaRunner:{time:760,poses:[
      '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M3-15q9 12 3 24-3 6-10 5 4-13 1-27Z" fill="#f2c230" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><circle cx="6" cy="-5" r="1.2" fill="#20242f"/></g>'},
    banana:{time:1300,poses:[
      '0,-37 0,-29 0,-15 7,-24 7,-33 -5,-22 -4,-14 -2,-8 -4,0 2,-8 4,0',
      '0.8,-36.5 0,-29 0,-15 8,-21 11,-25 -5,-22 -4,-14 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<g data-do="follow" data-j="4" data-from="7,-33"><path d="M6-40Q14-37 13-28Q10-29 9-33Q8-36 6-40Z" fill="#f2c230" stroke="#20242f" stroke-width="1.5"/></g>'}
  },
  rules:{
    BANANA:{people:1,weather:['sun','mixed'],once:true,moves:true,
      scene(x,{person}){person(x+90,'bananaRunner',{v:-48,left:true})}
    },
    banana:{beside:{WATER:42,BAKERY:42},halt:true},
    bananaRunner:{foot:true}
  }
});
motif('Zwei Musiker',{
  rules:{
    BAND:{people:1,once:true,
      scene(x,{person}){person(x-14,'drummer',{left:true});person(x+18,'trumpet',{left:true})}
    }
  }
});
motif("Banjo-Spieler",{
  figures:{
    banjoSpieler:{"time":520,"poses":["0,-36 0,-29 0,-15 8,-23 14,-24 -6,-22 2,-20 4,-8 5,0 -4,-8 -5,0","0,-36 0,-29 0,-15 8,-23 14,-24 -6,-22 4,-18 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"2\"><circle cx=\"-2\" cy=\"-5\" r=\"5\" fill=\"#fff1c2\" stroke=\"#20242f\" stroke-width=\"1.4\"/><path d=\"M3-5 15-10\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2\"/></g>"}
  },
  rules:{
    banjoSpieler:{people:1,once:true,}
  }
});
motif("Basketball dribbeln",{
  figures:{
    bballDribble:{"time":520,"poses":["1,-34 0,-27 -1,-14 7,-20 12,-16 -5,-21 -8,-16 4,-7 6,0 -4,-7 -5,0","1,-36 0,-29 -1,-15 7,-22 12,-21 -5,-22 -8,-16 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"bob\"><circle cx=\"14\" cy=\"-6\" r=\"4.5\" fill=\"#e8602c\" stroke=\"#20242f\" stroke-width=\"1.3\"/></g>"}
  },
  rules:{
    bballDribble:{people:1,once:true}
  }
});
motif('Kuhglocke',{
  figures:{
    bell:{time:420,poses:[
      '0,-34 0,-27 0,-13 6,-27 9,-35 -5,-21 -2,-15 -2,-6 -3,0 2,-6 3,0',
      '0,-34 0,-27 0,-13 7,-25 14,-32 -5,-21 -2,-15 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<g data-do="follow" data-j="4"><path d="M-2.5 0Q0-3.5 2.5 0" fill="none" stroke="#20242f" stroke-width="1.5" stroke-linecap="round"/><path d="M-3.5 0H3.5L6.5 9.5Q0 11-6.5 9.5Z" fill="#d9a426" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M-4.5 7.5H4.5" fill="none" stroke="#8a5a33" stroke-width="1.1"/><circle cx="0" cy="11.2" r="1.5" fill="#20242f"/><path class="r" data-do="pulse" data-p=".2" d="M9 2q3 3.5 1 7M-9 2q-3 3.5-1 7"/></g>'}
  },
  rules:{
    bell:{after:1,faces:true,shown:'CROWD'}
  }
});
motif("Buch auf Bank",{
  figures:{
    benchBook:{"time":1600,"poses":["0,-30 -3,-22 -4,-10 3,-17 8,-18 -1,-16 5,-16 4,-10 7,0 2,-9 5,0","1,-29 -3,-22 -4,-10 3,-18 8,-19 -1,-16 5,-16 4,-10 7,0 2,-9 5,0"],"floor":"<path class=\"x\" d=\"M-14-8H10M-12-8V0M8-8V0M-14-8V-18\"/>","air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-2-4 3-2 8-4V3L3 5-2 3Z\" fill=\"#fff1c2\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g>"}
  },
  rules:{
    benchBook:{people:1,once:true}
  }
});
motif("Kreuzworträtsel",{
  figures:{
    benchCrossword:{"time":900,"poses":["1,-30 -3,-22 -4,-10 3,-17 9,-16 -1,-16 5,-15 4,-10 7,0 2,-9 5,0","2,-29 -3,-22 -4,-10 4,-18 10,-17 -1,-16 5,-15 4,-10 7,0 2,-9 5,0"],"floor":"<path class=\"x\" d=\"M-14-8H10M-12-8V0M8-8V0\"/>","air":"<g data-do=\"follow\" data-j=\"6\"><rect x=\"-1\" y=\"-4\" width=\"8\" height=\"6\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.1\"/></g><g data-do=\"follow\" data-j=\"4\"><path d=\"M0 0 3-5\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"1.5\"/></g>"}
  },
  rules:{
    benchCrossword:{people:1,once:true}
  }
});
motif("Bank-Gitarrist",{
  figures:{
    benchGuitar:{time:1000,poses:[
      "0,-32 0,-24 -2,-12 5,-18 11,-17 -5,-19 3,-16 6,-11 8,0 3,-11 4,0",
      "1,-32 0,-24 -2,-12 5,-17 11,-19 -5,-19 4,-14 6,-11 8,0 3,-11 4,0"
    ],
      floor:"<path d=\"M-14-12H14M-12-12V0M12-12V0M-14-21H14M-12-21V-12M12-21V-12\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>",
      air:"<g data-do=\"follow\" data-j=\"2\"><ellipse cx=\"4\" cy=\"-5\" rx=\"5.5\" ry=\"4\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.3\"/><path d=\"M9-6 18-10\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linecap=\"round\"/><circle cx=\"4\" cy=\"-5\" r=\"1.4\" fill=\"#20242f\"/></g>"}
  },
  rules:{
    benchGuitar:{people:1,day:true,weather:["sun","mixed"]}
  }
});
motif("Stricken auf Bank",{
  figures:{
    benchKnit:{"time":650,"poses":["0,-30 -3,-22 -4,-10 3,-17 8,-16 -1,-16 4,-16 4,-10 7,0 2,-9 5,0","0,-30 -3,-22 -4,-10 4,-18 9,-18 -1,-16 3,-17 4,-10 7,0 2,-9 5,0"],"floor":"<path class=\"x\" d=\"M-14-8H10M-12-8V0M8-8V0\"/><circle cx=\"-10\" cy=\"-3\" r=\"3\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1\"/>","air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-4-2 5 2M-4 2 5-2\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g>"}
  },
  rules:{
    benchKnit:{people:1,once:true}
  }
});
motif("Mittagsschlaf",{
  figures:{
    benchNap:{time:2400,poses:[
      "-3,-30 -1,-23 -2,-12 4,-17 2,-12 -4,-17 -1,-12 7,-11 10,0 4,-11 6,0",
      "-4,-29 -1,-22 -2,-12 4,-17 2,-12 -4,-17 -1,-12 7,-11 10,0 4,-11 6,0"
    ],
      floor:"<path d=\"M-14-12H14M-12-12V0M12-12V0M-14-21H14M-12-21V-12M12-21V-12\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>",
      air:"<g data-do=\"follow\" data-j=\"0\"><path d=\"M-7 0H7M-4 0-3-5H3L4 0Z\" fill=\"#ecc88e\" stroke=\"#20242f\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><text data-do=\"pulse\" data-p=\"0\" x=\"9\" y=\"-6\" font-size=\"6.5\" font-weight=\"700\" fill=\"#8b90a0\">Z</text><text data-do=\"pulse\" data-p=\"0.4\" x=\"14\" y=\"-12\" font-size=\"8\" font-weight=\"700\" fill=\"#8b90a0\">z</text></g>"}
  },
  rules:{
    benchNap:{people:1,day:true,weather:["sun","mixed"]}
  }
});
motif("Brezel-Pause",{
  figures:{
    benchPretzel:{time:1600,poses:[
      "1,-32 0,-24 -2,-12 6,-18 9,-22 -5,-17 -7,-12 6,-11 8,0 3,-11 4,0",
      "2,-31 0,-24 -2,-12 6,-21 5,-28 -5,-17 -7,-12 6,-11 8,0 3,-11 4,0"
    ],
      floor:"<path d=\"M-14-12H14M-12-12V0M12-12V0M-14-21H14M-12-21V-12M12-21V-12\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>",
      air:"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-3 1Q-5-4 0-4 5-4 3 1 0 4-3 1ZM-2-1 2 1M2-1-2 1\" fill=\"none\" stroke=\"#b96f2d\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></g>"}
  },
  rules:{
    benchPretzel:{people:1,day:true}
  }
});
motif("Skizzenzeichner",{
  figures:{
    benchSketch:{time:1200,poses:[
      "2,-31 0,-24 -2,-12 6,-18 10,-16 -3,-18 4,-16 6,-11 8,0 3,-11 4,0",
      "2,-31 0,-24 -2,-12 6,-19 8,-15 -3,-18 4,-16 6,-11 8,0 3,-11 4,0"
    ],
      floor:"<path d=\"M-14-12H14M-12-12V0M12-12V0M-14-21H14M-12-21V-12M12-21V-12\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>",
      air:"<g data-do=\"follow\" data-j=\"6\"><path d=\"M-3-5H7V3H-3Z\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/><path d=\"M0-2 4 0\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"1.2\"/></g>"}
  },
  rules:{
    benchSketch:{people:1,day:true,weather:["sun","mixed"]}
  }
});
motif('Familie auf Rädern',{
  rules:{
    BIKEFAMILY:{people:1,weather:['sun','mixed'],once:true,group:true,
      scene(x,{behind}){for(const [i,size] of [1,.62,.55,.95].entries())behind('cyclist',98,size,i*46)}
    }
  }
});
motif('Radgruppe',{
  rules:{
    BIKETOUR:{people:1,weather:['sun','rain','mixed'],once:true,group:true,
      scene(x,{behind}){for(const [i,size] of [1,.94,1,.9,1,.96,.92].entries())behind(i%3===1?'racer':'cyclist',112+i%2*3,size,i*52)}
    }
  }
});
motif("Blumen gießen am Weg",{
  figures:{
    blumenGiesserWeg:{"time":900,"poses":["2,-35 0,-28 -1,-14 8,-22 14,-20 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0","3,-34 0,-28 -1,-14 8,-21 15,-18 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"],"floor":"<path d=\"M22 0V-10M27 0V-8\" fill=\"none\" stroke=\"#2d9a59\" stroke-width=\"1.8\"/><circle cx=\"22\" cy=\"-12\" r=\"2.6\" fill=\"#d6006e\"/><circle cx=\"27\" cy=\"-10\" r=\"2.4\" fill=\"#f2c230\"/>","air":"<g data-do=\"follow\" data-j=\"4\"><rect x=\"-3\" y=\"-2\" width=\"7\" height=\"6\" rx=\"1\" fill=\"#2d9a59\" stroke=\"#20242f\" stroke-width=\"1.2\"/><path d=\"M4 0 9-3\" fill=\"none\" stroke=\"#2d9a59\" stroke-width=\"1.6\"/></g>"}
  },
  rules:{
    blumenGiesserWeg:{people:1,once:true,day:true,weather:['sun','mixed'],}
  }
});
motif("Bouldern am Felsen",{
  figures:{
    bouldern:{"time":1000,"poses":["0,-40 0,-33 0,-20 8,-36 12,-44 -8,-30 -12,-34 7,-13 10,-6 -7,-15 -10,-8","0,-42 0,-35 0,-22 8,-34 12,-38 -8,-36 -12,-44 7,-15 10,-8 -7,-13 -10,-6"],"floor":"<path d=\"M-20 0-16-48 16-48 20 0Z\" fill=\"#dfe2ea\" fill-opacity=\".35\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><circle cx=\"-10\" cy=\"-36\" r=\"2.2\" fill=\"#d6006e\"/><circle cx=\"10\" cy=\"-42\" r=\"2.2\" fill=\"#3a45d6\"/><circle cx=\"-8\" cy=\"-12\" r=\"2.2\" fill=\"#f2c230\"/><circle cx=\"9\" cy=\"-10\" r=\"2.2\" fill=\"#2d9a59\"/>"}
  },
  rules:{
    bouldern:{people:1,once:true,}
  }
});
motif("Boule-Spieler",{
  figures:{
    bouleSpieler:{"time":1000,"poses":["4,-26 1,-20 -4,-11 6,-15 11,-8 -4,-15 -8,-10 3,-6 5,0 -4,-6 -6,0","5,-26 2,-20 -4,-11 8,-16 15,-12 -4,-15 -8,-10 3,-6 5,0 -4,-6 -6,0"],"floor":"<circle cx=\"24\" cy=\"-2.5\" r=\"2.5\" fill=\"#8b90a0\" stroke=\"#20242f\" stroke-width=\"1\"/><circle cx=\"30\" cy=\"-1.5\" r=\"1.5\" fill=\"#d21f2b\"/>","air":"<g data-do=\"follow\" data-j=\"4\"><circle r=\"2.4\" fill=\"#c3c7d0\" stroke=\"#20242f\" stroke-width=\"1\"/></g>"}
  },
  rules:{
    bouleSpieler:{people:1,once:true,}
  }
});
motif('Trompetengruppe',{
  rules:{
    BRASS:{people:1,once:true,
      scene(x,{person}){for(let i=0;i<3;i++)person(x+i*30,'trumpet',{left:true,size:[1,.9,1.04][i]})}
    }
  }
});
motif("Breakdancer",{
  figures:{
    breakdance:{"time":520,"poses":["0,-10 0,-18 0,-30 8,-14 14,-8 -8,-14 -14,-8 10,-34 16,-40 -10,-34 -16,-40","0,-10 0,-18 0,-30 6,-12 10,-2 -6,-12 -10,-2 6,-38 14,-34 -6,-38 -14,-34"],"floor":"<path d=\"M-18 0H18\" fill=\"none\" stroke=\"#c58a4a\" stroke-width=\"2.6\"/>"}
  },
  rules:{
    breakdance:{people:1,once:true,}
  }
});
motif("Brezel-Verkäufer",{
  figures:{
    brezelBaecker:{"time":950,"poses":["0,-36 0,-29 0,-15 7,-23 11,-24 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0","0,-36 0,-29 0,-15 7,-25 11,-27 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M0 10V-18\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2\"/><circle cx=\"0\" cy=\"-14\" r=\"3.5\" fill=\"none\" stroke=\"#c58a4a\" stroke-width=\"2\"/><circle cx=\"0\" cy=\"-7\" r=\"3.5\" fill=\"none\" stroke=\"#c58a4a\" stroke-width=\"2\"/></g>"}
  },
  rules:{
    brezelBaecker:{people:1,once:true,}
  }
});
motif("Brücke turnen",{
  figures:{
    brueckeTurnen:{"time":1300,"poses":["-12,-14 -6,-20 6,-20 -14,-10 -14,0 -11,-10 -11,0 12,-10 14,0 9,-10 11,0","-12,-16 -6,-23 6,-23 -14,-11 -14,0 -11,-11 -11,0 12,-11 14,0 9,-11 11,0"]}
  },
  rules:{
    brueckeTurnen:{people:1,once:true,}
  }
});
motif('Seifenblasen',{
  figures:{
    bubbles:{time:1900,poses:[
      '1,-37 0,-29 0,-15 6,-25 11,-31 -5,-22 -3,-15 -3,-8 -4,0 3,-8 4,0',
      '2,-36.5 0,-29 0,-15 6,-26 9,-33 -5,-22 -3,-15 -3,-8 -4,0 3,-8 4,0'
    ],
      air:'<g data-do="follow" data-j="4"><path d="M0 0V-5" stroke="#d6006e" stroke-width="1.6"/><circle cy="-7" r="2.2" fill="none" stroke="#d6006e" stroke-width="1.3"/></g><g fill="none" stroke="#6f7bf0" stroke-width="1.4"><circle data-do="pulse" data-p="0" cx="22" cy="-38" r="4"/><circle data-do="pulse" data-p=".3" cx="31" cy="-46" r="5.5"/><circle data-do="pulse" data-p=".6" cx="38" cy="-36" r="3"/><circle data-do="pulse" data-p=".8" cx="45" cy="-49" r="4"/></g>'}
  },
  rules:{
    BUBBLES:{people:1,weather:['sun','mixed'],day:true,once:true,
      scene(x,{person}){person(x,'bubbles',{size:.8});person(x+44,'kid',{size:.6,left:true})}
    }
  }
});
motif("Bumerang-Werfer",{
  figures:{
    bumerang:{"time":850,"poses":["-1,-36 0,-29 0,-15 -6,-26 -11,-34 6,-22 10,-16 4,-8 5,0 -4,-8 -5,0","2,-36 1,-29 0,-15 9,-27 16,-32 -6,-22 -10,-16 5,-8 7,0 -4,-8 -6,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-4-2 2-6 6 2\" fill=\"none\" stroke=\"#c58a4a\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g>"}
  },
  rules:{
    bumerang:{people:1,once:true,}
  }
});
motif("Bumerang fegt Hut weg",{
  figures:{
    bumerangHut:{time:3200,poses:[
      "0,-36 0,-29 0,-15 -6,-26 -13,-30 6,-22 10,-16 4,-8 5,0 -4,-8 -5,0",
      "2,-36 1,-29 0,-15 9,-27 16,-31 -6,-22 -10,-16 5,-8 6,0 -4,-8 -5,0",
      "1,-36 0,-29 0,-15 6,-22 9,-16 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0",
      "0,-35 0,-28 0,-15 8,-28 11,-36 -8,-28 -11,-36 4,-8 5,0 -4,-8 -5,0"
    ],
      air:'<g data-do="phase" data-t="3200" data-a="0" data-b="2200"><g data-do="follow" data-j="0"><path d="M-7-2H7M-4-2-3-7H3L4-2Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1.1"/></g></g><g data-do="along" data-t="3200" data-path="800 16 -31 0|1400 54 -44 180|2000 32 -44 360|2300 0 -41 540|2900 -18 -24 720"><path d="M-6-2Q0-6 6-2" fill="none" stroke="#e8602c" stroke-width="2.4" stroke-linecap="round"/></g><g data-do="phase" data-t="3200" data-a="2200" data-b="3200"><g transform="translate(-14 -44) rotate(-28)"><path d="M-7-2H7M-4-2-3-7H3L4-2Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1.1"/></g></g>'}
  },
  rules:{
    bumerangHut:{people:1,once:true}
  }
});
motif('Bushaltestelle',{
  things:{
    bus:'<g transform="translate(-14 0)"><path d="M0 1V-44" stroke="#20242f" stroke-width="2.4" stroke-linecap="round"/><circle cx="0" cy="-45" r="8" fill="#f2c230" stroke="#1f7a4d" stroke-width="2.4"/><path d="M-3-49V-41M3-49V-41M-3-45H3" stroke="#1f7a4d" stroke-width="2" stroke-linecap="round"/><path d="M-5-33H5V-24H-5Z" fill="white" stroke="#20242f" stroke-width="1.4"/><path d="M-3-30H3M-3-27H2" stroke="#20242f" stroke-width="1"/></g>'
  },
  rules:{
    BUS:{people:1,once:true,
      scene(x,{put,person,things}){put(x-4,things.bus);person(x+18,'phone',{left:true})}
    }
  }
});
motif('Kinder beim Wettlauf',{
  rules:{
    CHASE:{people:1,once:true,group:true,
      scene(x,{behind}){[0,26,48].forEach((back,i)=>behind(i%2?'jogWoman':'jog',96,.62,back))}
    }
  }
});
motif('Schach',{
  things:{
    chess:'<path class="x" stroke-width="2.6" d="M0-15V0M-7 0H7"/><path class="b" stroke-width="3" d="M-13-16H13"/><path d="M-10-18V-22M-5-18V-24M1-18V-21" stroke="#20242f" stroke-width="2.6" stroke-linecap="round"/><path d="M5-18V-24M10-18V-22" stroke="#d6006e" stroke-width="2.6" stroke-linecap="round"/>'
  },
  rules:{
    CHESS:{people:1,weather:['sun','mixed'],day:true,once:true,
      scene(x,{put,person,things}){person(x-22,'think');put(x,things.chess);person(x+22,'listen',{left:true})}
    }
  }
});
motif("Schornsteinfeger",{
  figures:{
    chimneySweep:{"time":1000,"poses":["0,-36 0,-29 0,-15 7,-24 9,-34 -6,-22 -8,-16 4,-8 5,0 -4,-8 -5,0","0,-36 0,-29 0,-15 8,-26 11,-40 -6,-22 -8,-16 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-6-1H6M-3.5-1-3-8H3L3.5-1Z\" fill=\"#20242f\"/></g><g data-do=\"follow\" data-j=\"6\"><path d=\"M-2 10 2-20\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\"/><circle cx=\"2\" cy=\"-21\" r=\"3.5\" fill=\"#20242f\"/></g>"}
  },
  rules:{
    chimneySweep:{people:1,once:true}
  }
});
motif('Klatschen',{
  figures:{
    clap:{time:460,poses:[
      '0,-34 0,-27 0,-13 6,-22 10,-27 5,-20 10,-26 -2,-6 -3,0 2,-6 3,0',
      '0,-34.6 0,-27.4 0,-13 7,-24 11,-32 6,-18 12,-20 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<path class="r" data-do="pulse" data-p="0" d="M12-31l3-3M14-26h4"/>'}
  },
  rules:{
    clap:{after:1,faces:true,shown:'CROWD'}
  }
});
motif("Wolkenbeobachter",{
  figures:{
    cloudGazer:{time:2000,poses:[
      "-2,-37 0,-29 0,-15 6,-32 3,-38 -5,-22 -7,-15 2,-8 3,0 -2,-8 -3,0",
      "-4,-37 -1,-29 0,-15 5,-33 1,-39 -5,-22 -7,-15 2,-8 3,0 -2,-8 -3,0"
    ]}
  },
  rules:{
    cloudGazer:{people:1}
  }
});
motif("Kaffeepuster",{
  figures:{
    coffeeBlow:{time:1500,poses:[
      "2,-36 0,-29 0,-15 6,-23 10,-28 -5,-22 -7,-15 2,-8 3,0 -2,-8 -3,0",
      "3,-35 1,-29 0,-15 6,-24 9,-30 -5,-22 -7,-15 2,-8 3,0 -2,-8 -3,0"
    ],
      air:"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-2.5-2H3.5L2.5 5H-1.5Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/><path data-do=\"pulse\" data-p=\"0\" d=\"M0-5q-2-3 0-6\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.3\" stroke-linecap=\"round\"/></g>"}
  },
  rules:{
    coffeeBlow:{people:1,faces:true}
  }
});
motif('Zuschauer am Zaun',{
  rules:{
    CROWD:{once:true,
      scene(x,{put,person,random,things}){
        put(x+30,things.barrier,{crowd:true});
        for(const [i,name] of ['clap','sign','bell'].entries())person(x+4+i*26,name,{left:i>0,size:i===1&&random()<.5?.75:1,crowd:true});
      }
    }
  }
});
motif('Radfahrer',{
  figures:{
    cyclist:{time:700,poses:[
      '5,-43 2,-36 -6,-24 5,-28 11,-26 5,-28 11,-26 5.6,-17.0 4.0,-7.0 2.4,-17.0 -4.0,-7.0',
      '5,-43 2,-36 -6,-24 5,-28 11,-26 5,-28 11,-26 4.0,-15.0 0.0,-3.0 4.0,-19.0 -0.0,-11.0',
      '5,-43 2,-36 -6,-24 5,-28 11,-26 5,-28 11,-26 2.4,-17.0 -4.0,-7.0 5.6,-17.0 4.0,-7.0',
      '5,-43 2,-36 -6,-24 5,-28 11,-26 5,-28 11,-26 4.0,-19.0 -0.0,-11.0 4.0,-15.0 0.0,-3.0'
    ],
      air:'<circle cx="-14" cy="-7" r="8" fill="none" stroke="#20242f" stroke-width="2"/><path data-do="spin" data-x="-14" data-y="-7" data-r="8" d="M-7 0H7M0-7V7" stroke="#8b90a0" stroke-width="1"/><circle cx="14" cy="-7" r="8" fill="none" stroke="#20242f" stroke-width="2"/><path data-do="spin" data-x="14" data-y="-7" data-r="8" d="M-7 0H7M0-7V7" stroke="#8b90a0" stroke-width="1"/><path d="M-14-7-6-21H8L0-7H-14M-6-21 0-7M7-23 14-7" fill="none" stroke="#d6006e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path class="x" d="M-9-23H-3M7-23 11-25"/><path class="l" data-do="pulse" data-p="0" d="M16-30l3-3M18-26h4M13-32v-4"/>'}
  },
  rules:{
    CYCLIST:{people:1,moves:true,
      scene(x,{behind}){behind('cyclist',150)}
    }
  }
});
motif("Dartspieler",{
  figures:{
    dartPlayer:{time:1300,poses:[
      "2,-36 0,-29 0,-15 6,-31 3,-36 -5,-22 -7,-15 4,-8 5,0 -3,-8 -5,0",
      "3,-36 1,-29 0,-15 8,-30 16,-31 -5,-22 -7,-15 4,-8 5,0 -3,-8 -5,0"
    ],
      floor:"<path d=\"M38 1V-32\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\"/><circle cx=\"38\" cy=\"-32\" r=\"7.5\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.6\"/><circle cx=\"38\" cy=\"-32\" r=\"4.5\" fill=\"none\" stroke=\"#2f7d4f\" stroke-width=\"2\"/><circle cx=\"38\" cy=\"-32\" r=\"1.8\" fill=\"#d21f2b\"/>",
      air:"<g data-do=\"along\" data-t=\"1300\" data-path=\"0 14 -31 -6|360 25 -34 2|620 35 -32 0|1180 35 -32 0\"><path d=\"M-4 0H3\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path d=\"M-5-2-3 0-5 2\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g>"}
  },
  rules:{
    dartPlayer:{people:1,day:true,once:true}
  }
});
motif("Diabolo-Spieler",{
  figures:{
    diabolo:{"time":750,"poses":["0,-36 0,-29 0,-15 8,-23 14,-21 -8,-23 -14,-21 4,-8 5,0 -4,-8 -5,0","0,-36 0,-29 0,-15 9,-26 15,-30 -9,-26 -15,-30 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"bob\"><path d=\"M-4-44H4L0-40L4-36H-4L0-40Z\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g>"}
  },
  rules:{
    diabolo:{people:1,once:true}
  }
});
motif("Dirigent dirigiert Vögel",{
  figures:{
    dirigentVoegel:{"time":700,"poses":["1,-36 0,-29 0,-15 8,-26 15,-34 -7,-24 -12,-30 4,-8 5,0 -4,-8 -5,0","1,-36 0,-29 0,-15 8,-22 15,-22 -7,-22 -12,-20 4,-8 5,0 -4,-8 -5,0"],"floor":"<path class=\"x\" d=\"M20 0V-18M16-18H36\"/><circle cx=\"20\" cy=\"-21\" r=\"2.2\" fill=\"#3a45d6\"/><circle cx=\"27\" cy=\"-21\" r=\"2.2\" fill=\"#d6006e\"/><circle cx=\"34\" cy=\"-21\" r=\"2.2\" fill=\"#f2c230\"/>","air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M0 0 8-4\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g>"}
  },
  rules:{
    dirigentVoegel:{people:1,once:true}
  }
});
motif('Mit Hund',{
  figures:{
    dog:{time:1000,poses:[
      '-9,-37 -10,-29 -10,-15 -4,-23 1,-20 -14,-22 -16,-16 -6,-8 -4,0 -12,-7 -17,0',
      '-9,-37 -10,-29 -10,-15 -4,-23 1,-20 -14,-22 -16,-16 -9,-7 -9,0 -9,-8 -13,-3',
      '-9,-37 -10,-29 -10,-15 -4,-23 1,-20 -14,-22 -16,-16 -14,-7 -17,0 -6,-7 -4,0',
      '-9,-37 -10,-29 -10,-15 -4,-23 1,-20 -14,-22 -16,-16 -10,-8 -13,-3 -9,-7 -10,0'
    ],
      air:'<path class="l" d="M1-20Q6-12 14-12"/><g data-do="bob"><path class="x" stroke-width="3" d="M13-8H23M14-8V0M22-8V0M13-8 9-13M23-8 26-13" transform="translate(37) scale(-1 1)"/><circle class="f" cx="28" cy="-14" r="3"/></g>'}
  },
  rules:{
    dog:{people:1,walk:12}
  }
});
motif("Lenkdrachen",{
  figures:{
    drachenLenken:{"time":900,"poses":["1,-36 0,-29 0,-15 8,-25 14,-30 -6,-24 -10,-28 4,-8 6,0 -4,-8 -6,0","2,-36 1,-29 0,-15 9,-23 15,-25 -6,-26 -10,-32 4,-8 6,0 -4,-8 -6,0"],"air":"<path d=\"M14-30 30-50M-10-28 24-48\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\".9\"/><path d=\"M20-48 32-54 34-44Z\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1.2\"/>"}
  },
  rules:{
    drachenLenken:{people:1,once:true,day:true,weather:['sun','mixed']}
  }
});
motif("Drehorgelspieler",{
  figures:{
    drehorgel:{"time":550,"poses":["1,-36 0,-29 0,-15 8,-22 14,-20 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0","1,-36 0,-29 0,-15 8,-24 14,-25 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"],"floor":"<rect x=\"12\" y=\"-26\" width=\"16\" height=\"14\" rx=\"1.5\" fill=\"#8a5a33\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path class=\"x\" d=\"M20-12V0\"/><circle cx=\"15\" cy=\"-5\" r=\"5\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\"/>","air":"<path class=\"l\" data-do=\"pulse\" data-p=\"0\" d=\"M24-32V-40L29-38\"/>"}
  },
  rules:{
    drehorgel:{people:1,once:true}
  }
});
motif('Trommler',{
  figures:{
    drummer:{time:380,poses:[
      '0,-34 0,-27 0,-13 6,-26 9,-30 6,-21 15,-22 -2,-6 -3,0 2,-6 3,0',
      '0,-34 0,-27 0,-13 6,-21 9,-22 7,-26 15,-31 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<path class="w" d="M5-20H20V-9H5Z"/><path class="r" d="M5-20H20M5-9H20M5-20l5 11 5-11 5 11" stroke-width="1.6"/>'}
  },
  rules:{
    drummer:{shown:'DRUMS'}
  }
});
motif('Trommelgruppe',{
  figures:{
    bigDrum:{time:760,poses:[
      '0,-37 0,-29 0,-15 6,-27 8,-31 -4,-32 3,-41 -3,-8 -5,0 3,-8 5,0',
      '0,-36.5 0,-29 0,-15 6,-27 8,-31 5,-24 9,-20 -3,-8 -5,0 3,-8 5,0'
    ],
      air:'<circle cx="13" cy="-18" r="12" fill="white" stroke="#20242f" stroke-width="2.6"/><circle cx="13" cy="-18" r="8" fill="none" stroke="#d6006e" stroke-width="1.6"/><g data-do="follow" data-j="6"><circle cx="3" cy="1" r="3" fill="#f2c230" stroke="#20242f" stroke-width="1.2"/></g>'},
    bongo:{time:420,poses:[
      '0,-36 0,-28 -3,-15 6,-24 10,-19 8,-28 19,-27 -4,-8 -5,0 1,-8 2,0',
      '0,-35.5 0,-28 -3,-15 6,-28 9,-29 9,-23 20,-18 -4,-8 -5,0 1,-8 2,0'
    ],
      floor:'<path d="M4-17H15L13 0H6ZM17-15H26L24.5 0H18.5Z" fill="#c58a4a" stroke="#20242f" stroke-width="1.7" stroke-linejoin="round"/><path d="M4-17H15M17-15H26" stroke="white" stroke-width="2.6"/>'}
  },
  rules:{
    DRUMS:{people:1,once:true,
      scene(x,{person}){for(const [i,name] of ['drummer','bigDrum','bongo','drummer'].entries())person(x+i*32,name,{left:true,size:[1,1,.95,.9][i]})}
    }
  }
});
motif("Enten füttern",{
  figures:{
    duckFeed:{"time":900,"poses":["2,-35 0,-28 -1,-14 7,-21 13,-18 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0","3,-34 0,-28 -1,-14 9,-23 16,-22 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"],"floor":"<ellipse cx=\"20\" cy=\"-3\" rx=\"4.5\" ry=\"2.8\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle cx=\"16\" cy=\"-6\" r=\"2\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.1\"/><ellipse cx=\"30\" cy=\"-2.5\" rx=\"3.8\" ry=\"2.4\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.1\"/><circle cx=\"27\" cy=\"-5\" r=\"1.8\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1\"/>"}
  },
  rules:{
    duckFeed:{people:1,once:true}
  }
});
motif("Dudelsackspieler",{
  figures:{
    dudelsack:{"time":900,"poses":["1,-36 0,-29 0,-15 7,-23 10,-22 -6,-23 -4,-22 4,-8 5,0 -4,-8 -5,0","1,-37 0,-30 0,-16 7,-24 10,-23 -6,-24 -4,-23 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"2\"><ellipse cx=\"-6\" cy=\"-7\" rx=\"6\" ry=\"4\" fill=\"#2d9a59\" stroke=\"#20242f\" stroke-width=\"1.2\"/><path d=\"M-8-11-12-26M-5-11-6-27M-2-11 0-25\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"1.5\"/></g>"}
  },
  rules:{
    dudelsack:{people:1,once:true,}
  }
});
motif("Eierlaufen",{
  figures:{
    eierlaufen:{"time":650,"poses":["1,-36 0,-29 0,-15 8,-24 15,-24 -6,-22 -9,-16 4,-8 6,0 -4,-8 -5,0","1,-37 0,-30 0,-16 8,-25 15,-25 -6,-23 -9,-17 -4,-8 -5,0 4,-8 6,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-2 0H9\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><ellipse cx=\"7\" cy=\"-3\" rx=\"2.4\" ry=\"3.2\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.1\"/></g>"}
  },
  rules:{
    eierlaufen:{people:1,once:true,}
  }
});
motif("Ein-Mann-Band",{
  figures:{
    einMannBand:{"time":520,"poses":["0,-36 0,-29 0,-15 8,-24 12,-29 -8,-24 -12,-29 4,-8 6,0 -4,-8 -6,0","0,-37 0,-30 0,-16 7,-23 11,-24 -7,-23 -11,-24 5,-8 7,-2 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"2\"><circle cx=\"-8\" cy=\"-8\" r=\"8\" fill=\"#fff1c2\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M-8-16V-28\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.4\"/><ellipse cx=\"-8\" cy=\"-29\" rx=\"5\" ry=\"1.5\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1\"/></g>"}
  },
  rules:{
    einMannBand:{people:1,once:true}
  }
});
motif("Straßen-Gitarrist",{
  figures:{
    fadoGitarre:{"time":650,"poses":["0,-30 -3,-22 -4,-10 5,-17 12,-17 -2,-16 4,-14 4,-10 7,0 2,-9 5,0","1,-30 -3,-22 -4,-10 5,-17 12,-17 -2,-16 6,-12 4,-10 7,0 2,-9 5,0"],"floor":"<path class=\"x\" d=\"M-10-8H4M-8-8V0M2-8V0\"/>","air":"<ellipse cx=\"2\" cy=\"-15\" rx=\"6\" ry=\"4\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.3\"/><path d=\"M8-15 18-19\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2\"/>"}
  },
  rules:{
    fadoGitarre:{people:1,once:true,}
  }
});
// The family out for a walk, with umbrellas when it rains.
// Umbrellas only when it rains.
motif('Familie beim Spaziergang',{
  figures:{
    stroll:{time:1100,poses:[
      '1,-37 0,-29 0,-15 4,-23 8,-18 -4,-23 -6,-17 4,-8 7,0 -2,-7 -7,0',
      '1,-36 0,-28 0,-14 0,-21 3,-16 0,-21 2,-16 1,-7 0,0 1,-8 -3,-3',
      '1,-37 0,-29 0,-15 -4,-23 -6,-17 4,-23 8,-18 -2,-7 -7,0 4,-8 7,0',
      '1,-36 0,-28 0,-14 0,-21 2,-16 0,-21 3,-16 1,-8 -3,-3 1,-7 0,0'
    ]},
    strollWet:{time:1100,poses:[
      '1,-37 0,-29 0,-15 8,-24 7,-33 -4,-23 -6,-17 4,-8 7,0 -2,-7 -7,0',
      '1,-36 0,-28 0,-14 8,-23 7,-32 0,-21 2,-16 1,-7 0,0 1,-8 -3,-3',
      '1,-37 0,-29 0,-15 8,-24 7,-33 4,-23 8,-18 -2,-7 -7,0 4,-8 7,0',
      '1,-36 0,-28 0,-14 8,-23 7,-32 0,-21 3,-16 1,-8 -3,-3 1,-7 0,0'
    ],
      air:'<g data-do="follow" data-j="4"><path d="M0 4V-21" stroke="#20242f" stroke-width="1.8" stroke-linecap="round"/><path d="M-17-11Q-15-24 0-24T17-11Q12.7-14.5 8.5-11 4.2-14.5 0-11-4.2-14.5-8.5-11-12.7-14.5-17-11Z" fill="#3a45d6" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/></g>'},
    strollWoman:{time:1050,poses:[
      '1,-37 0,-29 0,-15 4,-23 8,-18 -4,-23 -6,-17 4,-8 7,0 -2,-7 -7,0',
      '1,-36 0,-28 0,-14 0,-21 3,-16 0,-21 2,-16 1,-7 0,0 1,-8 -3,-3',
      '1,-37 0,-29 0,-15 -4,-23 -6,-17 4,-23 8,-18 -2,-7 -7,0 4,-8 7,0',
      '1,-36 0,-28 0,-14 0,-21 2,-16 0,-21 3,-16 1,-8 -3,-3 1,-7 0,0'
    ],
      air:'<g data-do="follow" data-j="0"><path class="b" d="M-4.3-1.5Q-7.3-1.8-8.3 1.8" stroke-width="1.9"/></g>'},
    strollWomanWet:{time:1050,poses:[
      '1,-37 0,-29 0,-15 8,-24 7,-33 -4,-23 -6,-17 4,-8 7,0 -2,-7 -7,0',
      '1,-36 0,-28 0,-14 8,-23 7,-32 0,-21 2,-16 1,-7 0,0 1,-8 -3,-3',
      '1,-37 0,-29 0,-15 8,-24 7,-33 4,-23 8,-18 -2,-7 -7,0 4,-8 7,0',
      '1,-36 0,-28 0,-14 8,-23 7,-32 0,-21 3,-16 1,-8 -3,-3 1,-7 0,0'
    ],
      air:'<g data-do="follow" data-j="0"><path class="b" d="M-4.3-1.5Q-7.3-1.8-8.3 1.8" stroke-width="1.9"/></g><g data-do="follow" data-j="4"><path d="M0 4V-21" stroke="#20242f" stroke-width="1.8" stroke-linecap="round"/><path d="M-17-11Q-15-24 0-24T17-11Q12.7-14.5 8.5-11 4.2-14.5 0-11-4.2-14.5-8.5-11-12.7-14.5-17-11Z" fill="#d6006e" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/></g>'},
    strollKid:{time:800,poses:[
      '1,-37 0,-29 0,-15 4,-23 8,-18 -4,-23 -6,-17 4,-8 7,0 -2,-7 -7,0',
      '1,-36 0,-28 0,-14 0,-21 3,-16 0,-21 2,-16 1,-7 0,0 1,-8 -3,-3',
      '1,-37 0,-29 0,-15 -4,-23 -6,-17 4,-23 8,-18 -2,-7 -7,0 4,-8 7,0',
      '1,-36 0,-28 0,-14 0,-21 2,-16 0,-21 3,-16 1,-8 -3,-3 1,-7 0,0'
    ]},
    strollKidWet:{time:800,poses:[
      '1,-37 0,-29 0,-15 8,-24 7,-33 -4,-23 -6,-17 4,-8 7,0 -2,-7 -7,0',
      '1,-36 0,-28 0,-14 8,-23 7,-32 0,-21 2,-16 1,-7 0,0 1,-8 -3,-3',
      '1,-37 0,-29 0,-15 8,-24 7,-33 4,-23 8,-18 -2,-7 -7,0 4,-8 7,0',
      '1,-36 0,-28 0,-14 8,-23 7,-32 0,-21 3,-16 1,-8 -3,-3 1,-7 0,0'
    ],
      air:'<g data-do="follow" data-j="4"><path d="M0 4V-21" stroke="#20242f" stroke-width="1.8" stroke-linecap="round"/><path d="M-17-11Q-15-24 0-24T17-11Q12.7-14.5 8.5-11 4.2-14.5 0-11-4.2-14.5-8.5-11-12.7-14.5-17-11Z" fill="#f2c230" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/></g>'}
  },
  rules:{
    FAMILY:{people:1,once:true,group:true,slow:true,
      scene(x,{person,raining}){for(const [i,size] of [1,.6,.94,.52].entries())person(x+i*(raining?31:22),['stroll','strollKid','strollWoman','strollKid'][i]+(raining?'Wet':''),{v:17,size})}
    },
    stroll:{foot:true},
    strollWoman:{foot:true},
    strollKid:{foot:true}
  }
});
motif('Landwirt',{
  figures:{
    farmer:{time:2200,poses:[
      '0,-34 0,-27 0,-13 6,-21 12,-22 -5,-21 -4,-14 -2,-6 -3,0 2,-6 3,0',
      '-1,-34 0,-27 0,-13 6,-21 12,-22 -7,-27 -4,-33 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<path class="x" d="M12 0V-28M8-36V-29H16V-36M12-28V-36"/><g data-do="follow" data-j="0"><path d="M-9-3H9L5-5 4-10H-4L-5-5Z" fill="#f2c230" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g>'}
  },
  rules:{
    farmer:{people:1,weather:['sun','rain','mixed'],faces:true}
  }
});
motif('Schnellerer Läufer',{
  rules:{
    FASTER:{people:1,moves:true,
      scene(x,{overtaker}){overtaker()}
    }
  }
});
motif("Fensterputzer",{
  figures:{
    fensterputzer:{time:700,poses:[
      "1,-36 0,-29 0,-15 7,-26 12,-34 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0",
      "1,-36 0,-29 0,-15 8,-22 14,-24 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"
    ],
      floor:"<path d=\"M8 1V-46H34V1Z\" fill=\"#dfe2ea\" stroke=\"#20242f\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><path d=\"M6-46 21-54 36-46Z\" fill=\"#c3c7d0\" stroke=\"#20242f\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/><rect x=\"13\" y=\"-40\" width=\"16\" height=\"22\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.4\"/><path d=\"M11-18H31\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><path d=\"M-12-6H-5L-6 1H-11Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.2\"/>",
      air:"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-1-4V4\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"2.4\" stroke-linecap=\"round\"/></g>"}
  },
  rules:{
    fensterputzer:{people:1,once:true}
  }
});
motif("Fernglas-Wanderer",{
  figures:{
    fernglasWanderer:{"time":1300,"poses":["2,-36 0,-29 0,-15 7,-27 6,-35 4,-27 5,-35 4,-8 5,0 -4,-8 -5,0","3,-36 1,-29 0,-15 8,-28 7,-36 5,-28 6,-36 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"2\"><rect x=\"-10\" y=\"-12\" width=\"7\" height=\"12\" rx=\"2\" fill=\"#2d9a59\" stroke=\"#20242f\" stroke-width=\"1.3\"/></g><g data-do=\"follow\" data-j=\"4\"><rect x=\"0\" y=\"-2\" width=\"6\" height=\"3.5\" rx=\"1\" fill=\"#20242f\"/></g>"}
  },
  rules:{
    fernglasWanderer:{people:1,once:true,}
  }
});
motif('Eiskunstläufer',{
  figures:{
    iceDancer:{time:4600,poses:[
      '9,-30 4,-25 -2,-15 13,-26 20,-28 0,-32 -7,-37 0,-8 1,0 -11,-20 -20,-25',
      '9,-30 4,-25 -2,-15 13,-26 20,-31 0,-32 -7,-37 0,-8 1,0 -11,-20 -20,-28',
      '9,-30 4,-25 -2,-15 13,-26 20,-28 0,-32 -7,-37 0,-8 1,0 -11,-20 -20,-25',
      '9,-30 4,-25 -2,-15 13,-26 20,-31 0,-32 -7,-37 0,-8 1,0 -11,-20 -20,-28',
      '9,-30 4,-25 -2,-15 13,-26 20,-28 0,-32 -7,-37 0,-8 1,0 -11,-20 -20,-25',
      '0,-39 0,-31 0,-16 9.1,-29.1 11.7,-34.5 -9.1,-29.1 -8.8,-34 3.6,-8 4.7,0 -2.8,-8 -4.5,-1.5',
      '0,-39 0,-31 0,-16 0,-28.2 2,-32.9 -0,-28.2 2,-32.1 1.7,-8 2.2,0 -1.1,-8 -2.2,-1.5',
      '0,-39 0,-31 0,-16 -6,-27.4 -3.9,-31.4 6,-27.4 6.7,-30.1 -0.2,-8 -0.2,0 0.6,-8 0,-1.5',
      '0,-39 0,-31 0,-16 -6.2,-26.5 -4,-29.9 6.2,-26.5 4,-28.1 -1.4,-8 -1.7,0 1.6,-8 1.5,-1.5',
      '0,-39 0,-31 0,-16 -3.5,-26 -2.8,-29 3.5,-26 0,-27 -1.3,-8 -1.6,0 1.3,-8 1.4,-1.5',
      '0,-39 0,-31 0,-16 -0,-26 -2,-29 0,-26 -2,-27 -0,-8 -0,0 0,-8 0,-1.5',
      '0,-39 0,-31 0,-16 3.5,-26 -0,-29 -3.5,-26 -2.8,-27 1.3,-8 1.6,0 -1.3,-8 -1.4,-1.5',
      '0,-39 0,-31 0,-16 5,-26 2,-29 -5,-26 -2,-27 1.8,-8 2.2,0 -1.8,-8 -2,-1.5',
      '0,-39 0,-31 0,-16 3.5,-26 2.8,-29 -3.5,-26 -0,-27 1.3,-8 1.6,0 -1.3,-8 -1.4,-1.5',
      '0,-39 0,-31 0,-16 0,-26 2,-29 -0,-26 2,-27 0,-8 0,0 -0,-8 -0,-1.5',
      '0,-39 0,-31 0,-16 -3.5,-26 0,-29 3.5,-26 2.8,-27 -1.3,-8 -1.6,0 1.3,-8 1.4,-1.5',
      '0,-39 0,-31 0,-16 -5,-26 -2,-29 5,-26 2,-27 -1.8,-8 -2.2,0 1.8,-8 2,-1.5',
      '0,-39 0,-31 0,-16 -3.5,-26 -2.8,-29 3.5,-26 -0,-27 -1.3,-8 -1.6,0 1.3,-8 1.4,-1.5',
      '0,-39 0,-31 0,-16 -0,-26 -2,-29 0,-26 -2,-27 -0,-8 -0,0 0,-8 0,-1.5',
      '0,-39 0,-31 0,-16 3.5,-26 -0,-29 -3.5,-26 -2.8,-27 1.3,-8 1.6,0 -1.3,-8 -1.4,-1.5',
      '0,-39 0,-31 0,-16 5,-26 2,-29 -5,-26 -2,-27 1.8,-8 2.2,0 -1.8,-8 -2,-1.5',
      '0,-39 0,-31 0,-16 3.5,-26 2.8,-29 -3.5,-26 0,-27 1.3,-8 1.6,0 -1.3,-8 -1.4,-1.5',
      '0,-39 0,-31 0,-16 0,-26 2,-29 -0,-26 2,-27 0,-8 0,0 -0,-8 -0,-1.5',
      '0,-39 0,-31 0,-16 -3.5,-26 0,-29 3.5,-26 2.8,-27 -1.3,-8 -1.6,0 1.3,-8 1.4,-1.5',
      '0,-39 0,-31 0,-16 -5,-26 -2,-29 5,-26 2,-27 -1.8,-8 -2.2,0 1.8,-8 2,-1.5',
      '0,-39 0,-31 0,-16 -3.5,-26 -2.8,-29 3.5,-26 -0,-27 -1.3,-8 -1.6,0 1.3,-8 1.4,-1.5',
      '0,-39 0,-31 0,-16 -0,-26 -2,-29 0,-26 -2,-27 -0,-8 -0,0 0,-8 0,-1.5',
      '0,-39 0,-31 0,-16 3.5,-26 -0,-29 -3.5,-26 -2.8,-27 1.3,-8 1.6,0 -1.3,-8 -1.4,-1.5',
      '0,-39 0,-31 0,-16 5,-26 2,-29 -5,-26 -2,-27 1.8,-8 2.2,0 -1.8,-8 -2,-1.5',
      '0,-39 0,-31 0,-16 3.5,-26 2.8,-29 -3.5,-26 0,-27 1.3,-8 1.6,0 -1.3,-8 -1.4,-1.5',
      '0,-39 0,-31 0,-16 -0,-26 2,-29 0,-26 2,-27 -0,-8 -0,0 0,-8 0,-1.5',
      '0,-39 0,-31 0,-16 -3.5,-26 0,-29 3.5,-26 2.8,-27 -1.3,-8 -1.6,0 1.3,-8 1.4,-1.5',
      '0,-39 0,-31 0,-16 -6.2,-26.5 -4,-29.9 6.2,-26.5 4,-28.1 -1.4,-8 -1.7,0 1.6,-8 1.5,-1.5',
      '0,-39 0,-31 0,-16 -6,-27.4 -6.7,-31.4 6,-27.4 3.9,-30.1 -0.2,-8 -0.2,0 0.6,-8 0,-1.5',
      '0,-39 0,-31 0,-16 -0,-28.2 -2,-32.9 0,-28.2 -2,-32.1 1.7,-8 2.2,0 -1.1,-8 -2.2,-1.5',
      '0,-39 0,-31 0,-16 9.1,-29.1 8.8,-34.5 -9.1,-29.1 -11.7,-34 3.6,-8 4.7,0 -2.8,-8 -4.5,-1.5',
      '9,-30 4,-25 -2,-15 13,-26 20,-28 0,-32 -7,-37 0,-8 1,0 -11,-20 -20,-25'
    ],
      air:'<g data-do="follow" data-j="8"><path d="M-4 1.2H4" fill="none" stroke="#8b90a0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></g><g data-do="follow" data-j="10"><path d="M-4 1.2H4" fill="none" stroke="#8b90a0" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></g><g data-do="follow" data-j="2"><path d="M-4-2H4L8 5Q0 2-8 5Z" fill="#d6006e" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/></g>'}
  },
  rules:{
    FIGURESKATER:{people:2,weather:['winter'],once:true,
      scene(x,{put,person,things}){put(x+40,things.ice,{back:true});person(x+40,'iceDancer')}
    }
  }
});
motif("Flötenspieler",{
  figures:{
    floetenspieler:{"time":900,"poses":["1,-36 0,-29 0,-15 7,-27 11,-32 3,-27 6,-32 4,-8 5,0 -4,-8 -5,0","2,-35 0,-29 0,-15 8,-28 12,-33 4,-28 7,-33 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-8 0H10\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\" stroke-linecap=\"round\"/></g><path class=\"l\" data-do=\"pulse\" data-p=\"0\" d=\"M22-38V-45L27-43\"/>"}
  },
  rules:{
    floetenspieler:{people:1,once:true,}
  }
});
motif("Floss-Tanz",{
  figures:{
    flossDance:{"time":420,"poses":["0,-36 0,-29 3,-15 8,-22 12,-14 -4,-22 6,-14 5,-8 6,0 -3,-8 -4,0","0,-36 0,-29 -3,-15 4,-22 -6,-14 -8,-22 -12,-14 3,-8 4,0 -5,-8 -6,0"]}
  },
  rules:{
    flossDance:{people:1,once:true}
  }
});
motif("Blumenduft",{
  figures:{
    flowerSmell:{time:1700,poses:[
      "2,-36 0,-29 0,-15 6,-23 9,-29 -5,-22 -7,-15 2,-8 3,0 -2,-8 -3,0",
      "4,-35 1,-29 0,-15 6,-25 7,-32 -5,-22 -7,-15 2,-8 3,0 -2,-8 -3,0"
    ],
      air:"<g data-do=\"follow\" data-j=\"4\"><path d=\"M0 3V-5\" fill=\"none\" stroke=\"#2f7d4f\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-7\" r=\"3\" fill=\"#d6006e\"/><circle cx=\"0\" cy=\"-7\" r=\"1.2\" fill=\"#f2c230\"/></g>"}
  },
  rules:{
    flowerSmell:{people:1,day:true,weather:["sun","mixed"]}
  }
});
motif("Fotograf",{
  figures:{
    fotograf:{time:1500,poses:[
      "4,-33 1,-26 -2,-14 7,-27 10,-32 5,-27 8,-32 5,-8 6,0 -4,-7 -7,0",
      "5,-32 2,-25 -2,-13 7,-26 10,-31 5,-26 8,-31 5,-8 6,0 -4,-7 -7,0"
    ],
      air:"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-2-3H6V3H-2Z\" fill=\"#20242f\"/><circle cx=\"5\" cy=\"0\" r=\"2\" fill=\"#8b90a0\"/><circle data-do=\"pulse\" data-p=\"0\" cx=\"9\" cy=\"-2\" r=\"4\" fill=\"#ffe873\" fill-opacity=\".8\"/></g>"}
  },
  rules:{
    fotograf:{people:1,faces:true,once:true}
  }
});
motif("Frisbee fangen",{
  figures:{
    frisbeeFanger:{"time":850,"poses":["1,-36 0,-29 0,-15 9,-29 15,-37 -7,-24 -12,-28 5,-8 7,0 -4,-8 -6,0","2,-41 1,-34 0,-20 10,-34 16,-43 -7,-29 -12,-33 5,-13 7,-4 -4,-13 -6,-4"],"air":"<g data-do=\"follow\" data-j=\"4\"><ellipse cx=\"2\" cy=\"-2\" rx=\"5.5\" ry=\"1.8\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1.1\"/></g>"}
  },
  rules:{
    frisbeeFanger:{people:1,once:true,}
  }
});
motif("Frisbee werfen",{
  figures:{
    frisbeeThrow:{"time":950,"poses":["-1,-36 0,-29 0,-15 -5,-23 -12,-24 6,-22 10,-16 4,-8 5,0 -4,-8 -5,0","2,-36 1,-29 0,-15 9,-24 16,-26 -6,-22 -10,-16 5,-8 7,0 -4,-8 -6,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><ellipse cx=\"2\" cy=\"0\" rx=\"5.5\" ry=\"1.8\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g>"}
  },
  rules:{
    frisbeeThrow:{people:1,once:true}
  }
});
motif('Gärtner',{
  figures:{
    gardener:{time:1800,poses:[
      '1,-34 0,-27 0,-13 6,-21 11,-20 -5,-21 -4,-15 -2,-6 -3,0 2,-6 3,0',
      '1,-33.5 0,-27 0,-13 6,-22 11,-23 -5,-21 -4,-15 -2,-6 -3,0 2,-6 3,0'
    ],
      floor:'<path class="x" d="M27 0V-9M34 0V-12"/><circle cx="27" cy="-11" r="3.4" fill="#d6006e"/><circle cx="34" cy="-14" r="3.4" fill="#f2c230"/>',
      air:'<g data-do="follow" data-j="4"><path d="M-3-1H6V7H-3Z" fill="#3a45d6"/><path d="M6 5 13-2" stroke="#3a45d6" stroke-width="2.4"/><path class="l" stroke-width="1.6" data-do="pulse" data-p="0" d="M14 0l1 5M17 1l1 6"/></g>'}
  },
  rules:{
    gardener:{people:1,weather:['sun','mixed'],day:true}
  }
});
motif("Golfer",{
  figures:{
    golfer:{time:1400,poses:[
      "1,-36 0,-28 0,-15 -5,-24 -10,-32 -7,-23 -11,-31 4,-8 5,0 -4,-8 -5,0",
      "2,-35 1,-28 0,-15 6,-20 10,-14 4,-20 8,-14 4,-8 5,0 -4,-8 -5,0",
      "0,-36 0,-28 0,-15 8,-28 12,-37 6,-27 10,-36 4,-8 5,0 -4,-8 -5,0"
    ],
      air:"<g data-do=\"follow\" data-j=\"4\"><path d=\"M0 0 8 14H12\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></g><circle data-do=\"toss\" data-w=\"34\" data-h=\"24\" cx=\"12\" cy=\"-2\" r=\"2\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1\"/>"}
  },
  rules:{
    golfer:{people:1,day:true,weather:["sun","mixed"],once:true}
  }
});
motif("Gondoliere",{
  figures:{
    gondoliere:{"time":1000,"poses":["1,-36 0,-29 0,-15 8,-22 14,-20 -5,-22 4,-16 4,-8 5,0 -4,-8 -5,0","2,-35 1,-29 0,-15 9,-24 16,-24 -4,-22 6,-18 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"0\"><path d=\"M-8-2H8M-4-2-3-5H3L4-2Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.1\"/></g><g data-do=\"follow\" data-j=\"4\"><path d=\"M-6-10 8 20\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2\" stroke-linecap=\"round\"/></g>"}
  },
  rules:{
    gondoliere:{people:1,once:true,}
  }
});
// Grandpa with his stick and grandma with her handbag.
// Hand in hand with time enough.
motif('Oma und Opa',{
  figures:{
    grandpa:{time:1900,poses:[
      '4,-35 1.5,-28 0,-15 5,-23 9,-19 -3.2,-23 -4.8,-17 3.2,-8 5.6,0 -1.6,-7 -5.6,0',
      '4,-34 1.5,-27 0,-14 5,-23 9,-19 0,-21 1.6,-16 0.8,-7 0,0 0.8,-8 -2.4,-3',
      '4,-35 1.5,-28 0,-15 5,-23 9,-19 3.2,-23 6.4,-18 -1.6,-7 -5.6,0 3.2,-8 5.6,0',
      '4,-34 1.5,-27 0,-14 5,-23 9,-19 0,-21 2.4,-16 0.8,-8 -2.4,-3 0.8,-7 0,0'
    ],
      air:'<g data-do="follow" data-j="0"><path d="M-5.6-1.2Q-5.5-6.5 0-6.5 5-6.5 5.5-2.5L9-1.5V-.5H-5.6Z" fill="#8b90a0" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="4"><path d="M-3.5-1.5Q-3-5 0-4.5 2-4 2 0V18.5" fill="none" stroke="#8a5a33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>'},
    grandma:{time:1900,poses:[
      '4,-35 1.5,-28 0,-15 5,-23 8,-18 -3.2,-23 -4.8,-17 3.2,-8 5.6,0 -1.6,-7 -5.6,0',
      '4,-34 1.5,-27 0,-14 5,-23 8,-18 0,-21 1.6,-16 0.8,-7 0,0 0.8,-8 -2.4,-3',
      '4,-35 1.5,-28 0,-15 5,-23 8,-18 3.2,-23 6.4,-18 -1.6,-7 -5.6,0 3.2,-8 5.6,0',
      '4,-34 1.5,-27 0,-14 5,-23 8,-18 0,-21 2.4,-16 0.8,-8 -2.4,-3 0.8,-7 0,0'
    ],
      air:'<g data-do="follow" data-j="0"><circle cx="-4.6" cy="-3.2" r="3" fill="#c3c7d0" stroke="#20242f" stroke-width="1.1"/><path d="M-5-1Q-4-5.5 1-5.2" fill="none" stroke="#c3c7d0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g><g data-do="follow" data-j="2"><path d="M-4.5-2H4L6.5 5H-6.5Z" fill="#d6006e" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="4"><path d="M-3 4Q0-4 3 4" fill="none" stroke="#20242f" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-5 3.5H5L4 10H-4Z" fill="#6f7bf0" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g>'}
  },
  rules:{
    GRANDPARENTS:{people:2,once:true,group:true,slow:true,
      scene(x,{person}){person(x,'grandma',{v:8,size:.93});person(x+23,'grandpa',{v:8})}
    },
    grandpa:{foot:true},
    grandma:{foot:true}
  }
});
motif('Grillen',{
  figures:{
    cook:{time:1500,poses:[
      '1,-37 0,-29 -1,-15 7,-22 12,-26 -5,-22 -2,-16 -3,-8 -5,0 3,-8 4,0',
      '2,-36.5 0,-29 -1,-15 7,-24 12,-31 -5,-22 -2,-16 -3,-8 -5,0 3,-8 4,0'
    ],
      air:'<g data-do="follow" data-j="0"><path d="M-5-4V-9Q-8-13-4-14 0-17 4-14 8-13 5-9V-4Z" fill="white" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g><g data-do="follow" data-j="4"><path d="M0 0 9 2M9 0V4H13V0" fill="none" stroke="#8b90a0" stroke-width="1.7" stroke-linecap="round"/></g>'}
  },
  things:{
    grill:'<path class="x" stroke-width="2.2" d="M-8-15-11 0M8-15 11 0M0-14V-3"/><path d="M-13-22H13Q12-13 0-13T-13-22Z" fill="#d6006e" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path class="x" stroke-width="1.8" d="M-15-22.5H15"/><path d="M-9-25H-2M2-25H9" stroke="#b5562a" stroke-width="3.4" stroke-linecap="round"/><path data-do="pulse" data-p="0" d="M-5-30q-3-4 0-7t0-7" fill="none" stroke="#c3c7d0" stroke-width="2" stroke-linecap="round"/><path data-do="pulse" data-p=".5" d="M5-30q-3-4 0-7t0-7" fill="none" stroke="#c3c7d0" stroke-width="2" stroke-linecap="round"/>'
  },
  rules:{
    GRILL:{people:1,weather:['sun','mixed'],once:true,
      scene(x,{put,person,things}){person(x,'cook');put(x+27,things.grill)}
    }
  }
});
// Two on one tether. The dark glasses and the three dots are for the one who does not see.
// Two on one tether: who sees runs ahead of who does not, both in step.
motif('Blinder Läufer mit Begleitung',{
  figures:{
    guide:{time:740,poses:[
      '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M-4 1H4L3 11H-5Z" fill="#9fb0f5" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g>'},
    blind:{time:740,poses:[
      '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M-4 1H4L3 11H-5Z" fill="#f2c230" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><circle cx="-2.2" cy="4" r="1.1" fill="#20242f"/><circle cx="1.8" cy="4" r="1.1" fill="#20242f"/><circle cx="-.4" cy="7.5" r="1.1" fill="#20242f"/></g><g data-do="follow" data-j="0"><path d="M-3-1.5H5.5V1.3H1Z" fill="#20242f"/></g><g data-do="follow" data-j="4"><path d="M0 0Q12 8 24 0" fill="none" stroke="#e8602c" stroke-width="1.8" stroke-linecap="round"/></g>'}
  },
  rules:{
    GUIDE:{people:1,once:true,group:true,
      scene(x,{person,edge}){person(edge-30,'guide',{v:86,shift:0});person(edge-54,'blind',{v:86,shift:0})}
    },
    blind:{foot:true},
    guide:{foot:true}
  }
});
motif('Bollerwagen',{
  figures:{
    handcart:{time:900,poses:[
      '17,-37 16,-29 16,-15 20,-23 24,-18 9,-22 4,-15 20,-8 23,0 14,-7 9,0',
      '17,-36 16,-28 16,-14 16,-21 19,-16 9,-22 4,-15 17,-7 16,0 17,-8 13,-3',
      '17,-37 16,-29 16,-15 12,-23 10,-17 9,-22 4,-15 14,-7 9,0 20,-8 23,0',
      '17,-36 16,-28 16,-14 16,-21 18,-16 9,-22 4,-15 17,-8 13,-3 17,-7 16,0'
    ],
      air:'<path d="M4-15-9-8" fill="none" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><g data-do="bob"><circle cx="-29" cy="-24" r="3.7" fill="#d6006e"/><path d="M-29-20V-14M-29-19 -24-25" fill="none" stroke="#20242f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g><g data-do="bob"><circle cx="-17" cy="-24" r="3.7" fill="#d6006e"/><path d="M-17-20V-14M-17-19 -12-25" fill="none" stroke="#20242f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M-37-16H-9L-11-7H-35Z" fill="#c58a4a" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><path d="M-36-11.5H-10" fill="none" stroke="#7a4f2a" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><circle class="w" cx="-31" cy="-5" r="5" stroke-width="2.2"/><g data-do="spin" data-x="-31" data-r="5" data-y="-5"><path class="x" d="M-5-0H5M0-5V5" stroke-width="1.1"/></g><circle class="w" cx="-15" cy="-5" r="5" stroke-width="2.2"/><g data-do="spin" data-x="-15" data-r="5" data-y="-5"><path class="x" d="M-5-0H5M0-5V5" stroke-width="1.1"/></g>'}
  },
  rules:{
    handcart:{people:1,once:true,walk:13}
  }
});
motif("Handstand am Weg",{
  figures:{
    handstandHold:{"time":900,"poses":["0,-12 0,-19 0,-32 4,-10 5,0 -4,-10 -5,0 3,-40 5,-49 -3,-40 -5,-49","0,-12 0,-19 0,-32 4,-10 5,0 -4,-10 -5,0 6,-39 10,-47 -6,-39 -10,-47"]}
  },
  rules:{
    handstandHold:{people:1,once:true}
  }
});
motif("Am Kopf kratzen",{
  figures:{
    headScratch:{"time":650,"poses":["0,-36 0,-29 0,-15 7,-27 3,-38 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0","-1,-36 0,-29 0,-15 8,-28 4,-39 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"]}
  },
  rules:{
    headScratch:{people:1,once:true}
  }
});
motif("Kastanien sammeln",{
  figures:{
    herbstDrachen:{"time":950,"poses":["6,-22 2,-18 -4,-10 7,-12 11,-2 -4,-12 -8,-8 3,-6 5,0 -4,-6 -6,0","5,-24 1,-19 -4,-10 7,-14 10,-6 -4,-12 -8,-8 3,-6 5,0 -4,-6 -6,0"],"floor":"<circle cx=\"15\" cy=\"-2\" r=\"2.2\" fill=\"#8a5a33\"/><circle cx=\"21\" cy=\"-2\" r=\"2.2\" fill=\"#8a5a33\"/>"}
  },
  rules:{
    herbstDrachen:{people:1,once:true,}
  }
});
motif('Wanderer',{
  figures:{
    hike:{time:1300,poses:[
      '2,-37 0,-29 0,-15 6,-25 11,-22 -3,-22 3,-18 4,-8 6,0 -2,-7 -7,0',
      '2,-37 0,-29 0,-15 4,-25 8,-23 -3,-22 3,-18 1,-7 0,0 1,-8 -3,-3',
      '2,-37 0,-29 0,-15 3,-25 5,-22 -3,-22 3,-18 -2,-7 -7,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 4,-26 8,-24 -3,-22 3,-18 1,-8 -3,-3 1,-7 0,0'
    ],
      air:'<path class="f" d="M-9-30h7v13h-7q-3 0-3-4v-5q0-4 3-4Z"/><g data-do="follow" data-j="4" data-from="11,-22"><path class="x" d="M12-27 14 0"/></g>'}
  },
  rules:{
    hike:{people:1,foot:true,walk:13}
  }
});
motif('Hula-Hoop',{
  figures:{
    hoop:{time:760,poses:[
      '0,-34 1,-27 -3,-14 8,-32 10,-39 -6,-32 -9,-38 -3,-6 -3,0 2,-6 3,0',
      '0,-34 -1,-27 3,-14 7,-32 9,-39 -7,-32 -10,-38 -2,-6 -3,0 3,-6 3,0'
    ],
      air:'<g data-do="follow" data-j="2"><ellipse rx="14" ry="4" cy="-2" fill="none" stroke="#d6006e" stroke-width="2.6"/></g>'}
  },
  rules:{
    hoop:{people:1,weather:['sun','mixed'],faces:true}
  }
});
motif("Dreifach-Hula-Hoop",{
  figures:{
    hulaDrei:{"time":480,"poses":["0,-36 0,-29 3,-15 8,-25 12,-30 -8,-25 -12,-30 4,-8 5,0 -4,-8 -5,0","0,-36 0,-29 -3,-15 8,-25 12,-30 -8,-25 -12,-30 4,-8 5,0 -4,-8 -5,0"],"air":"<ellipse cx=\"0\" cy=\"-16\" rx=\"12\" ry=\"2.6\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"1.6\"/><ellipse cx=\"0\" cy=\"-21\" rx=\"11\" ry=\"2.4\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"1.6\"/><ellipse cx=\"0\" cy=\"-26\" rx=\"10\" ry=\"2.2\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"1.6\"/>"}
  },
  rules:{
    hulaDrei:{people:1,once:true,}
  }
});
motif("Hund streicheln",{
  figures:{
    hundStreicheln:{"time":750,"poses":["5,-25 2,-20 -3,-12 7,-15 12,-9 -4,-15 -7,-10 3,-6 4,0 -4,-6 -5,0","5,-25 2,-20 -3,-12 7,-14 14,-8 -4,-15 -7,-10 3,-6 4,0 -4,-6 -5,0"],"floor":"<ellipse cx=\"16\" cy=\"-5\" rx=\"6\" ry=\"3.6\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.3\"/><circle cx=\"12\" cy=\"-9\" r=\"3\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.2\"/><path d=\"M22-6 26-10\" fill=\"none\" stroke=\"#c58a4a\" stroke-width=\"1.8\" stroke-linecap=\"round\"/>"}
  },
  rules:{
    hundStreicheln:{people:1,once:true,}
  }
});
motif('Eisfläche',{
  things:{
    ice:'<path d="M-66 1Q-60-4 0-4T66 1 0 4-66 1Z" fill="#cfe0fb"/><path d="M-40 0H-18M4 1H30M-8-2H6" stroke="white" stroke-width="1.4" stroke-linecap="round"/>'
  },
  rules:{
    ICE:{people:2,weather:['winter'],
      scene(x,{put,person,things}){put(x+40,things.ice,{back:true});person(x+20,'skate',{v:34,back:true,shore:[x-4,x+84]})}
    }
  }
});
motif("Eis schlecken",{
  figures:{
    iceLick:{"time":850,"poses":["1,-36 0,-29 0,-15 6,-24 5,-31 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0","2,-35 0,-29 0,-15 6,-25 4,-33 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-2 0H2L0 7Z\" fill=\"#e6b06b\" stroke=\"#20242f\" stroke-width=\"1\"/><circle cx=\"0\" cy=\"-2\" r=\"2.6\" fill=\"#f7a8b8\" stroke=\"#20242f\" stroke-width=\"1\"/></g>"}
  },
  rules:{
    iceLick:{people:1,once:true}
  }
});
motif("Imker mit Bienenstock",{
  figures:{
    imker:{"time":1000,"poses":["2,-36 0,-29 0,-15 8,-22 14,-20 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0","2,-35 0,-29 0,-15 8,-23 15,-23 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"],"floor":"<rect x=\"14\" y=\"-20\" width=\"14\" height=\"20\" rx=\"1.5\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M14-14H28M14-8H28\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.2\"/>","air":"<g data-do=\"follow\" data-j=\"0\"><path d=\"M-8-2H8M-5-2-4-7H4L5-2Z\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.2\"/><rect x=\"-5\" y=\"-2\" width=\"10\" height=\"7\" fill=\"white\" fill-opacity=\".6\" stroke=\"#8b90a0\" stroke-width=\"1\"/></g>"}
  },
  rules:{
    imker:{people:1,once:true}
  }
});
motif('Influencer',{
  figures:{
    influencer:{time:1300,poses:[
      '1,-37 0,-29 -2,-15 8,-31 12,-39 -7,-23 -2,-17 4,-8 6,0 -4,-8 -4,0',
      '-2,-37 0,-29 2,-15 8,-26 14,-32 -7,-23 0,-17 5,-8 5,0 -3,-8 -6,0',
      '2,-38 0,-30 -1,-15 6,-38 10,-46 -7,-36 -10,-44 4,-8 6,0 -4,-8 -5,0'
    ],
      air:'<g data-do="pulse" data-p="0"><path d="M20-52q-3-4-5-1-1 3 5 6 6-3 5-6-2-3-5 1Z" fill="#d6006e"/></g><g data-do="pulse" data-p=".5"><path d="M46-49q-2.5-3-4-1-1 2.5 4 5 5-2.5 4-5-1.5-2-4 1Z" fill="#d6006e"/></g>'}
  },
  things:{
    ringlight:'<path class="x" stroke-width="2" d="M0-24V-7M0-9-8 1M0-9 8 1M0-9V0"/><circle cx="0" cy="-34" r="9.5" fill="none" stroke="#20242f" stroke-width="4.6"/><circle cx="0" cy="-34" r="9.5" fill="none" stroke="#ffe27a" stroke-width="2.6"/><path class="f" d="M-2.5-39H2.5V-29H-2.5Z"/>'
  },
  rules:{
    INFLUENCER:{people:1,weather:['sun','mixed'],once:true,
      scene(x,{put,person,things}){put(x+34,things.ringlight);person(x,'influencer')}
    }
  }
});
motif('Mit Bügelbrett',{
  figures:{
    ironing:{time:700,poses:[
      '4,-38 2,-30 0,-16 -2,-23 4,-18 7,-24 10,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 -2,-21 4,-16 7,-22 10,-16 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -2,-23 4,-18 7,-24 10,-18 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 -2,-21 4,-16 7,-22 10,-16 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="4"><path d="M-20 3 8 8M-16 8 14 3" stroke="#8b90a0" stroke-width="1.8" stroke-linecap="round"/><path d="M-26-3H16Q25-3 27 0 25 3 16 3H-26Z" fill="#9fb0f5" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/></g>'}
  },
  rules:{
    IRONING:{people:1,once:true,moves:true,
      scene(x,{person,behind,random}){random()<.5?behind('ironing',90):person(x+90,'ironing',{v:-58,left:true})}
    },
    ironing:{foot:true}
  }
});
motif("Jacke anziehen",{
  figures:{
    jackeZiehen:{"time":900,"poses":["0,-36 0,-29 0,-15 8,-25 13,-21 -8,-25 -13,-21 4,-8 5,0 -4,-8 -5,0","0,-36 0,-29 0,-15 7,-23 11,-17 -7,-23 -11,-17 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"2\"><path d=\"M-6-12H6L7 2H-7Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g>"}
  },
  rules:{
    jackeZiehen:{people:1,once:true,}
  }
});
motif('Läuferin',{
  figures:{
    jogWoman:{time:700,poses:[
      '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="0"><g data-do="tail" data-t="700"><path class="b" d="M-4.3-1.5Q-7.3-1.8-8.3 1.8" stroke-width="1.9"/></g></g>'}
  },
  rules:{
    jogWoman:{foot:true,shown:'TEAM'}
  }
});
motif('Läufer entgegen',{
  rules:{
    JOGGER:{people:1,moves:true,
      scene(x,{oncoming}){oncoming(x)}
    }
  }
});
motif('Jonglierender Läufer',{
  figures:{
    joggling:{time:760,poses:[
      '4,-38 2,-30 0,-16 8,-22 14,-31 -1,-22 6,-28 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 8,-20 14,-26 -1,-20 6,-22 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 8,-22 14,-31 -1,-22 6,-28 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 8,-20 14,-26 -1,-20 6,-22 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="0"><g data-do="spin" data-x="7" data-y="-8" data-r="8"><circle cx="0" cy="-8" r="2.6" fill="#3a45d6"/><circle cx="7" cy="4" r="2.6" fill="#f2c230"/><circle cx="-7" cy="4" r="2.6" fill="#d6006e"/></g></g>'}
  },
  rules:{
    JOGGLER:{people:1,once:true,moves:true,
      scene(x,{behind}){behind('joggling',84)}
    },
    joggling:{foot:true}
  }
});
motif("Jo-Jo-Profi",{
  figures:{
    jojoProfi:{"time":600,"poses":["0,-36 0,-29 0,-15 8,-23 14,-21 -5,-22 -8,-16 4,-8 5,0 -4,-8 -5,0","0,-36 0,-29 0,-15 8,-25 14,-25 -5,-22 -8,-16 4,-8 5,0 -4,-8 -5,0"],"air":"<path d=\"M14-23V-6\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1\"/><g data-do=\"bob\"><circle cx=\"14\" cy=\"-6\" r=\"3.4\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g>"}
  },
  rules:{
    jojoProfi:{people:1,once:true,}
  }
});
motif("Keulen-Jonglage",{
  figures:{
    jonglageKeulen:{time:720,poses:[
      "0,-36 0,-29 0,-15 8,-22 13,-25 -8,-22 -13,-19 4,-8 5,0 -4,-8 -5,0",
      "0,-36 0,-29 0,-15 8,-22 13,-19 -8,-22 -13,-25 4,-8 5,0 -4,-8 -5,0"
    ],
      air:"<g data-do=\"along\" data-t=\"1440\" data-path=\"0 -12 -24 -25|360 0 -52 140|720 12 -24 310|1080 0 -46 180|1440 -12 -24 -25\"><path d=\"M0 4V-1\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.4\" stroke-linecap=\"round\"/><ellipse cx=\"0\" cy=\"-3.5\" rx=\"1.9\" ry=\"3.6\" fill=\"#e8602c\" stroke=\"#20242f\" stroke-width=\"1\"/></g><g data-do=\"along\" data-t=\"1440\" data-path=\"0 12 -24 25|360 0 -46 -160|720 -12 -24 -310|1080 0 -52 -140|1440 12 -24 25\"><path d=\"M0 4V-1\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.4\" stroke-linecap=\"round\"/><ellipse cx=\"0\" cy=\"-3.5\" rx=\"1.9\" ry=\"3.6\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1\"/></g><g data-do=\"along\" data-t=\"1440\" data-path=\"0 0 -50 160|360 12 -24 320|720 0 -46 180|1080 -12 -24 20|1440 0 -50 160\"><path d=\"M0 4V-1\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.4\" stroke-linecap=\"round\"/><ellipse cx=\"0\" cy=\"-3.5\" rx=\"1.9\" ry=\"3.6\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1\"/></g>"}
  },
  rules:{
    jonglageKeulen:{people:1,once:true}
  }
});
motif("Jubel-Fan mit Fahne",{
  figures:{
    jubelFan:{"time":550,"poses":["0,-36 0,-29 0,-15 8,-28 11,-39 -7,-25 -12,-33 4,-8 6,0 -4,-8 -6,0","0,-40 0,-33 0,-19 10,-32 16,-42 -8,-29 -13,-37 5,-12 7,-3 -5,-12 -7,-3"],"air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M0 4V-14\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M0-14 14-10 0-6Z\" fill=\"#d6006e\" stroke=\"#f2c230\" stroke-width=\"1.2\"/></g>"}
  },
  rules:{
    jubelFan:{people:1,once:true,}
  }
});
// Waits until it has landed, only then up goes the flag. After a while it all begins again, with the same clock as whoever throws.
motif('Kampfrichter',{
  figures:{
    judge:{time:6600,poses:[
      '0,-37 0,-29 0,-15 6,-24 10,-19 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-24 10,-19 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-24 10,-19 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-24 10,-19 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-24 10,-19 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-24 10,-19 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-24 10,-19 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-24 10,-19 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-24 10,-19 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-24 10,-19 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-24 10,-19 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-34 8,-43 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-34 8,-43 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-34 8,-43 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-34 8,-43 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-34 8,-43 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-34 8,-43 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-24 10,-19 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-24 10,-19 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-24 10,-19 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-24 10,-19 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-24 10,-19 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<g data-do="follow" data-j="4"><path d="M0 3V-14" fill="none" stroke="#20242f" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M0-14H12V-6H0Z" fill="white" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/></g>'}
  },
  rules:{
    judge:{shown:'SHOTPUT'}
  }
});
motif('Jongleur',{
  figures:{
    juggler:{time:700,poses:[
      '0,-34 0,-27 0,-13 6,-20 10,-26 -6,-20 -10,-23 -2,-6 -3,0 2,-6 3,0',
      '0,-34 0,-27 0,-13 6,-20 10,-23 -6,-20 -10,-26 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<g data-do="spin" data-x="0" data-y="-43" data-r="8"><circle cx="0" cy="-10" r="2.6" fill="#3a45d6"/><circle cx="8.6" cy="5" r="2.6" fill="#f2c230"/><circle cx="-8.6" cy="5" r="2.6" fill="#d6006e"/></g>'}
  },
  rules:{
    juggler:{people:1,faces:true}
  }
});
motif("Wiener Ober",{
  figures:{
    kaffeeKellner:{"time":850,"poses":["0,-36 0,-29 0,-15 8,-28 11,-36 -6,-22 -4,-18 4,-8 5,0 -4,-8 -5,0","0,-37 0,-30 0,-16 8,-29 11,-37 -6,-23 -4,-19 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-8 0H8\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\"/><rect x=\"-4\" y=\"-5\" width=\"4\" height=\"5\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1\"/><rect x=\"2\" y=\"-4\" width=\"3\" height=\"4\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1\"/></g>"}
  },
  rules:{
    kaffeeKellner:{people:1,once:true,}
  }
});
motif("Kaffee to go",{
  figures:{
    kaffeeToGo:{"time":1000,"poses":["1,-36 0,-29 0,-15 7,-23 11,-27 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0","1,-35 0,-29 0,-15 7,-24 8,-31 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-2-5H3L2 2H-1Z\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.2\"/><path d=\"M-3-5H4\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\"/></g>"}
  },
  rules:{
    kaffeeToGo:{people:1,once:true,}
  }
});
motif("Karnevals-Clown",{
  figures:{
    karnevalClown:{"time":600,"poses":["0,-36 0,-29 0,-15 9,-26 15,-34 -9,-26 -15,-34 5,-8 7,0 -5,-8 -7,0","0,-39 0,-32 0,-18 10,-29 16,-38 -10,-29 -16,-38 5,-11 7,-2 -5,-11 -7,-2"],"air":"<g data-do=\"follow\" data-j=\"0\"><path d=\"M-4-2 0-11 4-2Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.1\"/><circle cx=\"0\" cy=\"-12\" r=\"1.8\" fill=\"#f2c230\"/></g><circle cx=\"16\" cy=\"-42\" r=\"1.6\" fill=\"#d6006e\"/><circle cx=\"-15\" cy=\"-44\" r=\"1.6\" fill=\"#f2c230\"/><circle cx=\"10\" cy=\"-46\" r=\"1.6\" fill=\"#2d9a59\"/>"}
  },
  rules:{
    karnevalClown:{people:1,once:true,}
  }
});
motif("Outdoor-Kegeln",{
  figures:{
    kegelStrike:{"time":900,"poses":["3,-32 0,-25 -2,-13 6,-17 11,-8 -5,-19 -10,-22 4,-7 6,0 -5,-7 -8,0","4,-33 1,-26 -1,-13 9,-20 16,-14 -5,-19 -10,-22 4,-7 6,0 -5,-7 -8,0"],"floor":"<path d=\"M26 0V-11M31 0V-11M36 0V-11\" fill=\"none\" stroke=\"white\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M26 0V-11M31 0V-11M36 0V-11\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.3\" stroke-linecap=\"round\"/>","air":"<circle cx=\"19\" cy=\"-3.5\" r=\"3.5\" fill=\"#20242f\"/>"}
  },
  rules:{
    kegelStrike:{people:1,once:true,}
  }
});
motif('Kind',{
  figures:{
    kid:{time:620,poses:[
      '0,-34 0,-27 0,-13 6,-24 10,-30 -5,-22 -6,-16 -2,-6 -3,0 2,-6 3,0',
      '0,-37 0,-30 0,-16 7,-28 12,-34 -6,-27 -9,-32 -4,-9 -5,-3 3,-9 4,-3'
    ]}
  },
  rules:{
    kid:{shown:'KIDS'}
  }
});
motif('Kinder mit Ball',{
  things:{
    ball:'<g data-do="toss" data-w="44" data-h="26"><circle cx="0" cy="-20" r="4" fill="#d6006e" stroke="#20242f" stroke-width="1.4"/></g>'
  },
  rules:{
    KIDS:{people:1,weather:['sun','rain','mixed'],day:true,
      scene(x,{put,person,things}){person(x-6,'kid',{size:.68});put(x+4,things.ball);person(x+58,'kid',{size:.68,left:true})}
    }
  }
});
// All on one rope, a grown-up in front and one behind.
motif('Kindergartengruppe',{
  figures:{
    nursery:{time:800,poses:[
      '1,-37 0,-29 0,-15 4,-23 8,-18 -4,-23 -6,-17 4,-8 7,0 -2,-7 -7,0',
      '1,-36 0,-28 0,-14 0,-21 3,-16 0,-21 2,-16 1,-7 0,0 1,-8 -3,-3',
      '1,-37 0,-29 0,-15 -4,-23 -6,-17 4,-23 8,-18 -2,-7 -7,0 4,-8 7,0',
      '1,-36 0,-28 0,-14 0,-21 2,-16 0,-21 3,-16 1,-8 -3,-3 1,-7 0,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M-4 1H4L3 11H-5Z" fill="#f2c230" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="1"><path d="M-9 13H10" stroke="#e8602c" stroke-width="1.7" stroke-linecap="round"/></g>'},
    nurseryKid:{time:640,poses:[
      '1,-37 0,-29 0,-15 4,-23 8,-18 -4,-23 -6,-17 4,-8 7,0 -2,-7 -7,0',
      '1,-36 0,-28 0,-14 0,-21 3,-16 0,-21 2,-16 1,-7 0,0 1,-8 -3,-3',
      '1,-37 0,-29 0,-15 -4,-23 -6,-17 4,-23 8,-18 -2,-7 -7,0 4,-8 7,0',
      '1,-36 0,-28 0,-14 0,-21 2,-16 0,-21 3,-16 1,-8 -3,-3 1,-7 0,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M-4 1H4L3 11H-5Z" fill="#f2c230" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="1"><path d="M-16 10H16" stroke="#e8602c" stroke-width="2.4" stroke-linecap="round"/></g>'}
  },
  rules:{
    KINDERGARTEN:{people:1,weather:['sun','rain','mixed'],day:true,once:true,group:true,slow:true,
      scene(x,{person}){for(let i=0;i<7;i++){const big=i===0||i===6;person(x+(6-i)*19,big?'nursery':'nurseryKid',{v:13,size:big?1:.6+i%3*.05})}}
    },
    nursery:{foot:true},
    nurseryKid:{foot:true}
  }
});
motif('Drachen steigen lassen',{
  figures:{
    kite:{time:2200,poses:[
      '-1,-34 0,-27 0,-13 5,-24 10,-27 5,-22 8,-24 -2,-6 -3,0 2,-6 3,0',
      '-1.5,-33.7 0,-27 0,-13 5,-25 10,-28 5,-21 8,-22 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<path class="a" stroke-width="1.3" d="M10-27 34-46"/><g data-do="drift"><path d="M34-57 41-49 34-39 28-48Z" fill="#3a45d6"/><path d="M34-57V-39M28-48 41-49" stroke="white" stroke-width="1.2"/><path class="r" stroke-width="1.6" d="M34-39q4 3 1 6t2 6"/></g>'}
  },
  rules:{
    kite:{people:1,weather:['sun','mixed'],day:true}
  }
});
motif("Klimmzüge am Ast",{
  figures:{
    klimmzuege:{"time":1100,"poses":["0,-34 0,-28 0,-16 6,-36 6,-46 -6,-36 -6,-46 3,-9 4,-2 -3,-9 -4,-2","0,-44 0,-38 0,-26 8,-40 6,-46 -8,-40 -6,-46 3,-18 4,-10 -3,-18 -4,-10"],"floor":"<path class=\"x\" d=\"M-16 0V-46H16V0\"/>"}
  },
  rules:{
    klimmzuege:{people:1,once:true,}
  }
});
motif("Kopfstand",{
  figures:{
    kopfstand:{"time":950,"poses":["0,-4 0,-12 0,-26 6,-8 8,0 -6,-8 -8,0 2,-36 3,-46 -2,-36 -3,-46","0,-4 0,-12 0,-26 6,-8 8,0 -6,-8 -8,0 8,-34 14,-42 -8,-34 -14,-42"]}
  },
  rules:{
    kopfstand:{people:1,once:true,}
  }
});
// Arms up when the wave comes along.
// The wave goes along the way with the hero.
motif('La-Ola-Welle',{
  figures:{
    ola:{time:700,poses:[
      '0,-38 0,-30 0,-16 7,-38 10,-47 -7,-38 -10,-47 -2,-8 -4,0 2,-8 4,0',
      '0,-39 0,-31 0,-17 7,-39 8,-48.5 -7,-39 -8,-48.5 -2,-8 -4,0 2,-8 4,0'
    ]}
  },
  rules:{
    LAOLA:{people:1,once:true,
      scene(x,{person,figs}){for(let i=0;i<8;i++)person(x+i*18,'ola',{rest:figs.listen,busy:0,ola:true,back:true,size:[1,.92,1.04,.7,.96,1,.75,1][i]})}
    }
  }
});
motif("Gärtner mit Laubbläser",{
  figures:{
    laubblaeser:{"time":650,"poses":["1,-36 0,-29 0,-15 7,-22 13,-18 -4,-22 4,-19 4,-8 5,0 -4,-8 -5,0","2,-36 0,-29 0,-15 8,-23 14,-20 -4,-22 5,-20 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-4 0H12\" fill=\"none\" stroke=\"#e8602c\" stroke-width=\"3\" stroke-linecap=\"round\"/></g><path class=\"l\" data-do=\"pulse\" data-p=\"0\" d=\"M26-18 32-22M28-14 34-15M26-10 31-8\"/>"}
  },
  rules:{
    laubblaeser:{people:1,once:true}
  }
});
motif('Gewichtheber',{
  figures:{
    lifter:{time:2400,poses:[
      '0,-31 0,-24 0,-11 7,-23 6,-27 -7,-23 -6,-27 -6,-6 -5,0 6,-6 5,0',
      '0,-34 0,-27 0,-13 7,-35 6,-43 -7,-35 -6,-43 -3,-6 -5,0 3,-6 5,0',
      '0,-34 0,-27 0,-13 7,-35 6,-43 -7,-35 -6,-43 -3,-6 -5,0 3,-6 5,0'
    ],
      air:'<g data-do="follow" data-j="4"><path class="x" stroke-width="2.4" d="M-24 0H12"/><path d="M-23-7V7M-19-5V5M7-5V5M11-7V7" stroke="#3a45d6" stroke-width="3.4" stroke-linecap="round"/></g>'}
  },
  rules:{
    lifter:{people:1,weather:['sun','rain','mixed'],faces:true}
  }
});
motif('Zuhören',{
  figures:{
    listen:{time:900,poses:[
      '0,-37 0,-29 0,-15 7,-21 1,-16 -7,-21 -1,-16 -2,-8 -4,0 2,-8 4,0',
      '1.6,-35.6 0,-29 0,-15 7,-21 1,-16 -7,-21 -1,-16 -2,-8 -4,0 2,-8 4,0'
    ]}
  },
  rules:{
    listen:{faces:true,shown:'PAIR'}
  }
});
motif("Kartenfalter",{
  figures:{
    mapFold:{time:1600,poses:[
      "2,-36 0,-29 0,-15 7,-23 13,-24 3,-23 7,-24 2,-8 3,0 -2,-8 -3,0",
      "1,-35 0,-29 0,-15 8,-25 15,-22 2,-24 5,-27 2,-8 3,0 -2,-8 -3,0"
    ],
      air:"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-8-7-2-9 4-6 10-8V4L4 6-2 3-8 5Z\" fill=\"#fff3cf\" stroke=\"#20242f\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/><path d=\"M-2-9V3M4-6V6\" fill=\"none\" stroke=\"#c58a4a\" stroke-width=\"1\"/></g>"}
  },
  rules:{
    mapFold:{people:1,day:true}
  }
});
motif("Mariachi-Musiker",{
  figures:{
    mariachi:{"time":600,"poses":["0,-36 0,-29 0,-15 8,-23 14,-24 -6,-22 2,-20 4,-8 5,0 -4,-8 -5,0","0,-36 0,-29 0,-15 8,-23 14,-24 -6,-22 4,-18 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"0\"><path d=\"M-13-2H13M-5-2-3-8H3L5-2Z\" fill=\"#d21f2b\" stroke=\"#f2c230\" stroke-width=\"1.3\"/></g><g data-do=\"follow\" data-j=\"2\"><ellipse cx=\"-2\" cy=\"-5\" rx=\"6\" ry=\"4\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.2\"/><path d=\"M4-5 14-9\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"1.8\"/></g>"}
  },
  rules:{
    mariachi:{people:1,once:true,}
  }
});
motif("Maroni-Röster",{
  figures:{
    maroniRoester:{"time":750,"poses":["2,-35 0,-28 -1,-14 8,-21 15,-20 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0","2,-35 0,-28 -1,-14 9,-22 17,-21 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"],"floor":"<rect x=\"14\" y=\"-18\" width=\"14\" height=\"18\" fill=\"#8a5a33\" stroke=\"#20242f\" stroke-width=\"1.5\"/><path d=\"M18-20Q20-26 18-32M24-20Q26-26 24-32\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/>"}
  },
  rules:{
    maroniRoester:{people:1,once:true,weather:['winter'],}
  }
});
motif("Pantomime in Box",{
  figures:{
    mimeBox:{"time":950,"poses":["0,-36 0,-29 0,-15 8,-25 11,-28 -8,-25 -11,-28 4,-8 5,0 -4,-8 -5,0","0,-36 0,-29 0,-15 8,-22 11,-18 -8,-22 -11,-18 4,-8 5,0 -4,-8 -5,0"],"air":"<rect x=\"-12\" y=\"-34\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1\" stroke-dasharray=\"3 3\"/>"}
  },
  rules:{
    mimeBox:{people:1,once:true}
  }
});
motif("Moderator",{
  figures:{
    moderator:{time:1100,poses:[
      "1,-37 0,-29 0,-15 6,-24 10,-29 -6,-23 -10,-28 2,-8 3,0 -2,-8 -3,0",
      "0,-37 0,-29 0,-15 6,-25 11,-31 -6,-25 -12,-33 2,-8 3,0 -2,-8 -3,0"
    ],
      air:"<g data-do=\"follow\" data-j=\"4\"><path d=\"M0 2 3-5\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\"/><circle cx=\"3.5\" cy=\"-6.5\" r=\"2.2\" fill=\"#8b90a0\" stroke=\"#20242f\" stroke-width=\"1\"/></g>"}
  },
  rules:{
    moderator:{people:1,faces:true,once:true}
  }
});
motif("Mönch",{
  figures:{
    moench:{time:1100,poses:[
      "1,-36 0,-29 0,-15 5,-22 9,-22 3,-22 7,-22 3,-8 5,0 -3,-8 -5,0",
      "1,-36 0,-29 0,-15 5,-22 9,-22 3,-22 7,-22 -3,-8 -5,0 3,-8 5,0"
    ],
      air:"<g data-do=\"follow\" data-j=\"2\"><path d=\"M-6-13H6L8 14H-8Z\" fill=\"#8a5a33\" stroke=\"#20242f\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/></g>"}
  },
  rules:{
    moench:{people:1,walk:10,foot:true,once:true}
  }
});
motif("Moonwalk",{
  figures:{
    moonwalk:{"time":650,"poses":["3,-36 1,-29 0,-15 7,-23 11,-28 -6,-23 -10,-18 5,-8 10,0 -5,-8 -9,-2","3,-36 1,-29 0,-15 -6,-23 -10,-28 7,-23 11,-18 -5,-8 -10,0 5,-8 9,-2"],"air":"<g data-do=\"follow\" data-j=\"0\"><path d=\"M-7-2H7M-4-2-3-6H3L4-2Z\" fill=\"#20242f\"/></g>"}
  },
  rules:{
    moonwalk:{people:1,once:true}
  }
});
motif("Mundharmonika-Spieler",{
  figures:{
    mundharmonika:{"time":520,"poses":["1,-36 0,-29 0,-15 6,-27 3,-34 -5,-27 1,-34 4,-8 6,0 -4,-8 -5,0","2,-35 0,-29 0,-15 6,-27 4,-33 -5,-27 2,-33 4,-8 7,-2 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><rect x=\"-3\" y=\"-2\" width=\"6\" height=\"3\" fill=\"#c3c7d0\" stroke=\"#20242f\" stroke-width=\"1\"/></g><path class=\"l\" data-do=\"pulse\" data-p=\"0\" d=\"M12-38V-45L17-43\"/>"}
  },
  rules:{
    mundharmonika:{people:1,once:true,}
  }
});
motif("Zeitungsleser",{
  figures:{
    newspaper:{time:1800,poses:[
      "2,-36 0,-29 0,-15 6,-22 12,-24 4,-22 10,-24 2,-8 3,0 -2,-8 -3,0",
      "3,-35 1,-29 0,-15 6,-23 13,-26 4,-22 11,-25 2,-8 3,0 -2,-8 -3,0"
    ],
      air:"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-2-8H11V4H-2Z\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M4.5-8V4M0-5H3M6-5H9M0-2H3M6-2H9M0 1H3M6 1H9\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1\"/></g>"}
  },
  rules:{
    newspaper:{people:1,faces:true,day:true}
  }
});
motif("Nikolaus mit Sack",{
  figures:{
    nikolaus:{"time":1000,"poses":["0,-36 0,-29 0,-15 7,-22 11,-24 -7,-22 -10,-26 4,-8 5,0 -4,-8 -5,0","0,-36 0,-29 0,-15 7,-23 11,-26 -7,-23 -10,-27 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"0\"><path d=\"M-5-2 0-12 5-2Z\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g><g data-do=\"follow\" data-j=\"2\"><path d=\"M-6-12H6L8 12H-8Z\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1.3\"/></g><g data-do=\"follow\" data-j=\"6\"><circle cx=\"-4\" cy=\"-2\" r=\"5.5\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.3\"/></g>"}
  },
  rules:{
    nikolaus:{people:1,once:true,weather:['winter'],}
  }
});
motif("Biergarten-Bedienung",{
  figures:{
    oktoberfestMass:{"time":850,"poses":["0,-36 0,-29 0,-15 8,-22 13,-23 -8,-22 -13,-23 4,-8 5,0 -4,-8 -5,0","0,-37 0,-30 0,-16 8,-23 13,-24 -8,-23 -13,-24 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><rect x=\"-3\" y=\"-7\" width=\"6\" height=\"8\" rx=\"1\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.2\"/><rect x=\"-3\" y=\"-9\" width=\"6\" height=\"2.5\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1\"/></g><g data-do=\"follow\" data-j=\"6\"><rect x=\"-3\" y=\"-7\" width=\"6\" height=\"8\" rx=\"1\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.2\"/><rect x=\"-3\" y=\"-9\" width=\"6\" height=\"2.5\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1\"/></g>"}
  },
  rules:{
    oktoberfestMass:{people:1,once:true,}
  }
});
motif('Entgegenkommender Läufer',{
  rules:{
    ONCOMING:{people:1,moves:true,
      scene(x,{oncoming}){oncoming(x)}
    }
  }
});
motif("Ordnungsamt",{
  figures:{
    ordnungsamt:{time:1500,poses:[
      "1,-37 0,-29 0,-15 6,-22 9,-20 -5,-22 4,-20 2,-8 3,0 -2,-8 -3,0",
      "2,-36 0,-29 0,-15 6,-23 11,-19 -5,-22 4,-20 2,-8 3,0 -2,-8 -3,0"
    ],
      air:"<g data-do=\"follow\" data-j=\"0\"><path d=\"M-5.5-2Q0-7 5.5-2H9\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g><g data-do=\"follow\" data-j=\"6\"><path d=\"M-2-4H5V4H-2Z\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g>"}
  },
  rules:{
    ordnungsamt:{people:1,faces:true,once:true}
  }
});
motif("Origami falten",{
  figures:{
    origamiFalter:{"time":1000,"poses":["1,-30 -3,-22 -4,-10 3,-17 8,-17 -1,-16 5,-17 4,-10 7,0 2,-9 5,0","2,-29 -3,-22 -4,-10 4,-18 9,-19 -1,-16 5,-18 4,-10 7,0 2,-9 5,0"],"floor":"<path class=\"x\" d=\"M-14-8H10M-12-8V0M8-8V0\"/>","air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-3 0 2-6 7 0 2 2Z\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1\"/></g>"}
  },
  rules:{
    origamiFalter:{people:1,once:true,}
  }
});
motif("Osterhase mit Korb",{
  figures:{
    osterhase:{"time":750,"poses":["0,-36 0,-29 0,-15 7,-22 11,-20 -6,-22 -9,-16 4,-8 5,0 -4,-8 -5,0","0,-40 0,-33 0,-19 7,-26 11,-24 -6,-26 -9,-20 4,-12 5,-3 -4,-12 -5,-3"],"air":"<g data-do=\"follow\" data-j=\"0\"><ellipse cx=\"-2\" cy=\"-9\" rx=\"1.6\" ry=\"5.5\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.2\"/><ellipse cx=\"2\" cy=\"-9\" rx=\"1.6\" ry=\"5.5\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g><g data-do=\"follow\" data-j=\"4\"><path d=\"M-4 0H4L3 6H-3Z\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle cx=\"-1.5\" cy=\"-1\" r=\"1.6\" fill=\"#f2c230\"/><circle cx=\"1.5\" cy=\"-1\" r=\"1.6\" fill=\"#3a45d6\"/></g>"}
  },
  rules:{
    osterhase:{people:1,once:true,day:true,weather:['sun','mixed'],}
  }
});
motif('Überholender Läufer',{
  rules:{
    OVERTAKER:{people:1,moves:true,
      scene(x,{overtaker}){overtaker()}
    }
  }
});
motif('Maler',{
  figures:{
    painter:{time:1500,poses:[
      '0,-34 0,-27 0,-13 5,-23 10,-29 -5,-20 -1,-17 -2,-6 -3,0 2,-6 3,0',
      '0,-34 0,-27 0,-13 6,-21 10,-21 -5,-20 -1,-17 -2,-6 -3,0 2,-6 3,0',
      '0,-34 0,-27 0,-13 6,-23 11,-25 -5,-20 -1,-17 -2,-6 -3,0 2,-6 3,0'
    ],
      floor:'<path class="x" d="M20 0 27-40 34 0M23-14H31"/><path class="w" d="M16-38H38V-18H16Z"/><path d="M18-20l7-9 4 4 3-3 4 8Z" fill="#3a45d6"/><circle cx="33" cy="-33" r="2.4" fill="#f2c230"/>',
      air:'<g data-do="follow" data-j="4"><path class="x" d="M-1 1 5-3"/><circle cx="5.5" cy="-3.5" r="1.7" fill="#d6006e"/></g>'}
  },
  rules:{
    painter:{people:1,weather:['sun','mixed'],day:true}
  }
});
motif('Zwei im Gespräch',{
  rules:{
    PAIR:{people:1,once:true,
      scene(x,{person}){person(x-16,'talk');person(x+16,'listen',{left:true})}
    }
  }
});
motif("Lebende Statue",{
  figures:{
    pantomimeStatue:{"time":2200,"poses":["0,-41 0,-34 0,-20 8,-31 12,-42 -7,-27 -10,-22 4,-13 5,-6 -4,-13 -5,-6","0,-41 0,-34 0,-20 8,-31 12,-42 -7,-27 -11,-24 4,-13 5,-6 -4,-13 -5,-6"],"floor":"<rect x=\"-10\" y=\"-6\" width=\"20\" height=\"6\" fill=\"#c3c7d0\" stroke=\"#20242f\" stroke-width=\"1.6\"/>"}
  },
  rules:{
    pantomimeStatue:{people:1,once:true}
  }
});
motif("Aquarell-Maler",{
  figures:{
    parkMaler:{"time":800,"poses":["2,-35 0,-28 -1,-14 8,-24 14,-28 -6,-22 -10,-20 4,-8 5,0 -4,-8 -5,0","2,-35 0,-28 -1,-14 8,-22 14,-23 -6,-22 -10,-20 4,-8 5,0 -4,-8 -5,0"],"floor":"<path class=\"x\" d=\"M16 0 22-36 28 0\"/><rect x=\"14\" y=\"-34\" width=\"14\" height=\"14\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.3\"/><path d=\"M16-24Q21-30 26-24\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"1.8\"/>"}
  },
  rules:{
    parkMaler:{people:1,once:true,}
  }
});
motif("Park-Yoga",{
  figures:{
    parkYoga:{"time":1600,"poses":["0,-34 0,-27 0,-14 10,-27 18,-27 -10,-27 -18,-27 8,-8 12,0 -8,-7 -13,0","0,-35 0,-28 0,-15 10,-30 16,-38 -10,-30 -16,-38 8,-8 12,0 -8,-7 -13,0"],"floor":"<path d=\"M-18 0H18\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"2.6\" stroke-linecap=\"round\"/>"}
  },
  rules:{
    parkYoga:{people:1,once:true,}
  }
});
motif('Radrennen, großes Feld',{
  rules:{
    PELOTON:{people:1,weather:['sun','mixed'],once:true,group:true,
      scene(x,{behind}){for(let i=0;i<13;i++)behind('racer',178+i%3*5,1,i*42)}
    }
  }
});
motif('Mit Handy unterwegs',{
  figures:{
    phoneWalk:{time:1200,poses:[
      '5,-35 1,-28 0,-15 6,-21 11,-24 -4,-22 -6,-16 4,-8 7,0 -2,-7 -7,0',
      '5,-34 1,-27 0,-14 6,-20 11,-23 0,-20 2,-15 1,-7 0,0 1,-8 -3,-3',
      '5,-35 1,-28 0,-15 6,-21 11,-24 4,-22 7,-17 -2,-7 -7,0 4,-8 7,0',
      '5,-34 1,-27 0,-14 6,-20 11,-23 0,-20 3,-15 1,-8 -3,-3 1,-7 0,0'
    ],
      air:'<g data-do="follow" data-j="4" data-from="11,-24"><path transform="translate(11 -24) rotate(25)" class="w" stroke-width="1.7" stroke-linejoin="round" d="M-2.5-9H3V0H-2.5Z"/></g>'}
  },
  rules:{
    phoneWalk:{people:1,walk:15}
  }
});
motif("Picknick",{
  figures:{
    picnicSit:{time:1700,poses:[
      "-4,-24 -4,-16 -4,-4 2,-10 7,-13 -10,-10 -12,-4 3,-4 -1,0 -10,-4 -6,0",
      "-3,-23 -4,-16 -4,-4 2,-13 0,-18 -10,-10 -12,-4 3,-4 -1,0 -10,-4 -6,0"
    ],
      floor:"<path d=\"M-22 1 22 1 18-3 -18-3Z\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><path d=\"M8-2V-12H20V-2Z\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><path d=\"M10-12Q14-18 18-12\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.4\"/>"}
  },
  rules:{
    picnicSit:{people:1,day:true,weather:["sun","mixed"]}
  }
});
motif("Pilger",{
  figures:{
    pilger:{time:950,poses:[
      "1,-36 0,-29 0,-15 7,-22 10,-16 -5,-22 -7,-15 5,-8 7,0 -4,-8 -7,0",
      "1,-37 0,-30 0,-16 6,-23 9,-17 -4,-23 -6,-16 -4,-8 -6,0 5,-8 7,0"
    ],
      air:"<g data-do=\"follow\" data-j=\"0\"><path d=\"M-8-2H8M-5-2Q0-8 5-2Z\" fill=\"#8a5a33\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g><g data-do=\"follow\" data-j=\"4\"><path d=\"M0-24V16\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g>"}
  },
  rules:{
    pilger:{people:1,walk:12,foot:true,once:true}
  }
});
motif('Mit Ananas auf dem Kopf',{
  figures:{
    pineapple:{time:700,poses:[
      '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="0"><path d="M-1-13-5-19-1.5-17 0-22 1.5-17 5-19 1-13Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><ellipse cx="0" cy="-9" rx="4.8" ry="6" fill="#f2c230" stroke="#20242f" stroke-width="1.3"/><path d="M-4-11 2-4M-2-14 4-7M4-11-2-4M2-14-4-7" stroke="#b9772a" stroke-width=".9"/></g>'}
  },
  rules:{
    PINEAPPLE:{people:1,once:true,moves:true,
      scene(x,{behind}){behind('pineapple',88)}
    },
    pineapple:{foot:true}
  }
});
motif("Pizzabote mit Kartonturm",{
  figures:{
    pizzaTurm:{"time":650,"poses":["-1,-36 0,-29 0,-15 6,-22 11,-22 4,-22 9,-22 4,-8 5,0 -4,-8 -5,0","1,-36 0,-29 0,-15 6,-23 12,-23 4,-23 10,-23 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><rect x=\"-3\" y=\"-4\" width=\"14\" height=\"3.2\" fill=\"#fff1c2\" stroke=\"#20242f\" stroke-width=\"1\"/><rect x=\"-2\" y=\"-7.5\" width=\"14\" height=\"3.2\" fill=\"#fff1c2\" stroke=\"#20242f\" stroke-width=\"1\"/><rect x=\"-4\" y=\"-11\" width=\"14\" height=\"3.2\" fill=\"#fff1c2\" stroke=\"#20242f\" stroke-width=\"1\"/><rect x=\"-2\" y=\"-14.5\" width=\"14\" height=\"3.2\" fill=\"#fff1c2\" stroke=\"#20242f\" stroke-width=\"1\"/><rect x=\"-3\" y=\"-18\" width=\"14\" height=\"3.2\" fill=\"#fff1c2\" stroke=\"#20242f\" stroke-width=\"1\"/></g>"}
  },
  rules:{
    pizzaTurm:{people:1,once:true}
  }
});
motif('Spielplatz',{
  figures:{
    swing:{time:2000,poses:[
      '-14,-27 -13,-21 -11,-10 -8,-22 -5,-26 -8,-21 -5,-26 -5,-9 -7,-3 -5,-9 -7,-3',
      '16,-30 13,-24 9,-13 11,-24 8,-29 11,-24 8,-29 15,-15 21,-16 15,-15 21,-16'
    ],
      floor:'<path class="x" stroke-width="2.6" d="M-16 1-4-50 8 1M-4-50H14M14-50 26 1M14-50 4 1"/>'}
  },
  things:{
    slide:'<path class="x" stroke-width="2.6" d="M-18 1V-32M-8 1V-32M-18-8H-8M-18-16H-8M-18-24H-8"/><path d="M-19-32H-6Q4-30 10-14T26-1H32" fill="none" stroke="#3a45d6" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-22-44H-4L-13-54Z" fill="#d6006e"/><path class="x" d="M-18-32V-44M-8-32V-44"/>'
  },
  rules:{
    PLAYGROUND:{people:1,weather:['sun','mixed'],day:true,once:true,
      scene(x,{put,person,things}){person(x-10,'swing',{size:.85});put(x+42,things.slide)}
    }
  }
});
motif("Pogo-Stick",{
  figures:{
    pogoBounce:{time:760,poses:[
      "0,-38 0,-30 0,-17 5,-25 3,-23 -5,-25 -3,-23 3,-12 2,-6 -3,-12 -2,-6",
      "0,-48 0,-40 0,-27 5,-35 3,-33 -5,-35 -3,-33 3,-22 2,-16 -3,-22 -2,-16"
    ],
      air:"<g data-do=\"follow\" data-j=\"2\"><path d=\"M0-7V16M-4-7H4M-4 10H4\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"2\" stroke-linecap=\"round\"/></g>"}
  },
  rules:{
    pogoBounce:{people:1,faces:true,day:true,weather:["sun","mixed"]}
  }
});
motif("In die Ferne zeigen",{
  figures:{
    pointFar:{"time":1100,"poses":["2,-36 0,-29 0,-15 8,-28 16,-32 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0","2,-36 0,-29 0,-15 9,-29 18,-34 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"]}
  },
  rules:{
    pointFar:{people:1,once:true}
  }
});
motif('Nordic Walking',{
  figures:{
    poles:{time:1100,poses:[
      '4,-34 2,-27 0,-13 7,-21 13,-19 -4,-21 -7,-16 6,-7 8,0 -3,-6 -8,0',
      '4,-34.5 2,-27.5 0,-13.5 -4,-21 -7,-16 7,-21 13,-19 -3,-6 -8,0 6,-7 8,0'
    ],
      air:'<g data-do="follow" data-j="4"><path class="a" d="M2-2-9 17"/></g><g data-do="follow" data-j="6"><path class="a" d="M2-2-9 17"/></g>'}
  },
  rules:{
    poles:{people:1,walk:18}
  }
});
motif('Laufkinderwagen',{
  figures:{
    pramJog:{time:720,poses:[
      '-13,-38 -15,-30 -17,-16 -8,-23 1,-24 -9,-21 0,-23 -10,-10 -13,-1 -20,-8 -28,-5',
      '-13,-36 -15,-28 -17,-14 -8,-23 1,-24 -9,-21 0,-23 -14,-7 -16,0 -14,-8 -22,-7',
      '-13,-38 -15,-30 -17,-16 -8,-23 1,-24 -9,-21 0,-23 -20,-8 -28,-5 -10,-10 -13,-1',
      '-13,-36 -15,-28 -17,-14 -8,-23 1,-24 -9,-21 0,-23 -14,-8 -22,-7 -14,-7 -16,0'
    ],
      air:'<path d="M1-25 13-10 34-7M13-10 22-20" fill="none" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="-19" r="3.8" fill="#d6006e"/><path d="M9-20 14-10Q24-7 29-14L22-15 16-24Z" fill="#e8602c" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M12-22Q14-31 25-28" fill="none" stroke="#e8602c" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle class="w" cx="11" cy="-8.5" r="8.5" stroke-width="2.2"/><g data-do="spin" data-x="11" data-r="8.5" data-y="-8.5"><path class="x" d="M-8.5-0H8.5M0-8.5V8.5" stroke-width="1.1"/></g><circle class="w" cx="36" cy="-6" r="6" stroke-width="2.2"/><g data-do="spin" data-x="36" data-r="6" data-y="-6"><path class="x" d="M-6-0H6M0-6V6" stroke-width="1.1"/></g><path d="M36-6 34-24M34-24V-31" fill="none" stroke="#8b90a0" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M34-31 42-28.5 34-26Z" fill="#f2c230" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/>'}
  },
  rules:{
    PRAMJOG:{people:1,once:true,moves:true,
      scene(x,{behind}){behind('pramJog',92)}
    },
    pramJog:{rush:6000,speed:88,pram:true}
  }
});
motif('Radrennen',{
  rules:{
    RACE:{people:1,weather:['sun','mixed'],once:true,group:true,
      scene(x,{behind}){for(let i=0;i<5;i++)behind('racer',190+i%2*8,1,i*48)}
    }
  }
});
motif('Rennradfahrer',{
  figures:{
    racer:{time:420,poses:[
      '11,-37 5,-32 -6,-24 6,-24 11,-25 6,-24 11,-25 5.6,-17.0 4.0,-7.0 2.4,-17.0 -4.0,-7.0',
      '11,-37 5,-32 -6,-24 6,-24 11,-25 6,-24 11,-25 4.0,-15.0 0.0,-3.0 4.0,-19.0 -0.0,-11.0',
      '11,-37 5,-32 -6,-24 6,-24 11,-25 6,-24 11,-25 2.4,-17.0 -4.0,-7.0 5.6,-17.0 4.0,-7.0',
      '11,-37 5,-32 -6,-24 6,-24 11,-25 6,-24 11,-25 4.0,-19.0 -0.0,-11.0 4.0,-15.0 0.0,-3.0'
    ],
      air:'<circle cx="-14" cy="-7" r="8" fill="none" stroke="#20242f" stroke-width="2"/><path data-do="spin" data-x="-14" data-y="-7" data-r="8" d="M-7 0H7M0-7V7" stroke="#8b90a0" stroke-width="1"/><circle cx="14" cy="-7" r="8" fill="none" stroke="#20242f" stroke-width="2"/><path data-do="spin" data-x="14" data-y="-7" data-r="8" d="M-7 0H7M0-7V7" stroke="#8b90a0" stroke-width="1"/><path d="M-14-7-6-21H8L0-7H-14M-6-21 0-7M7-23 14-7" fill="none" stroke="#3a45d6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path class="x" d="M-9-23H-3M7-23 11-25"/><g data-do="follow" data-j="0"><path d="M-6-1a6 6 0 0 1 11-3L6-1Z" fill="#f2c230"/></g>'}
  },
  rules:{
    racer:{shown:'RACE'}
  }
});
motif("Turner am Reck",{
  figures:{
    reckTurner:{time:1200,poses:[
      "0,-34 0,-38 0,-24 4,-46 6,-48 -4,-46 -6,-48 2,-16 4,-8 -2,-16 -4,-8",
      "8,-38 4,-42 -6,-32 5,-47 6,-48 -3,-47 -6,-48 -14,-28 -22,-22 -14,-26 -21,-20",
      "0,-34 0,-38 0,-24 4,-46 6,-48 -4,-46 -6,-48 2,-16 4,-8 -2,-16 -4,-8",
      "-8,-38 -4,-42 6,-32 5,-47 6,-48 -3,-47 -6,-48 14,-28 22,-22 14,-26 21,-20"
    ],
      floor:"<path d=\"M-16 1V-48H16V1\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"}
  },
  rules:{
    reckTurner:{people:1,day:true,weather:["sun","mixed"],once:true}
  }
});
motif('Staffel',{
  rules:{
    RELAY:{people:1,weather:['sun','rain','mixed'],day:true,once:true,group:true,moves:true,
      scene(x,{behind,BUILD}){for(let i=0;i<4;i++)behind('runNumber',106+i%2*4,BUILD[i],i*34)}
    }
  }
});
motif("Ring-Jonglage",{
  figures:{
    ringJonglage:{"time":580,"poses":["0,-36 0,-29 0,-15 8,-23 13,-26 -8,-23 -13,-20 4,-8 5,0 -4,-8 -5,0","0,-36 0,-29 0,-15 8,-23 13,-20 -8,-23 -13,-26 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"bob\"><circle cx=\"-8\" cy=\"-44\" r=\"3.6\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"1.8\"/><circle cx=\"0\" cy=\"-49\" r=\"3.6\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"1.8\"/><circle cx=\"8\" cy=\"-44\" r=\"3.6\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"1.8\"/></g>"}
  },
  rules:{
    ringJonglage:{people:1,once:true,}
  }
});
motif('Mit Rollator',{
  figures:{
    rollator:{time:1500,poses:[
      '7,-30 3,-24 -4,-12 5,-17 12,-18 4,-17 11,-17 -1,-6 1,0 -6,-6 -8,0',
      '7,-30.4 3,-24.4 -4,-12.4 5,-17 12,-18 4,-17 11,-17 -4,-6 -6,0 -2,-6 0,0'
    ],
      air:'<path class="x" d="M11-17 15-19M12-18 9-2M14-18 20-2M10-9H17"/><circle class="f" cx="9" cy="-1.6" r="2.6"/><circle class="f" cx="20" cy="-1.6" r="2.6"/><g data-do="follow" data-j="0"><circle class="f" cx="-5" cy="-2" r="2.8"/></g>'}
  },
  rules:{
    rollator:{people:1,walk:7}
  }
});
motif('Seilspringen',{
  figures:{
    rope:{time:560,poses:[
      '0,-34 0,-27 0,-13 6,-20 10,-19 -6,-20 -10,-19 -2,-6 -3,0 2,-6 3,0',
      '0,-39 0,-32 0,-18 6,-25 10,-24 -6,-25 -10,-24 -3,-13 -4,-7 2,-13 1,-7'
    ],
      air:'<path class="r" data-do="bob" d="M-10-19Q-20-52 0-52T10-19" stroke-width="1.8"/>'}
  },
  rules:{
    rope:{people:1,weather:['sun','rain','mixed'],faces:true}
  }
});
motif('Läufer mit Stirnband',{
  figures:{
    runBand:{time:880,poses:[
      '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M-4 1H4L3 12.5H-6Z" fill="#6f7bf0" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="2"><path d="M-3.8-2.5H3.8L5.5 4H-5.5Z" fill="#e8602c" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="8"><path d="M-3-1.8H1.5L4.5 .6V1.6H-3Z" fill="#f2c230" stroke="#20242f" stroke-width=".9" stroke-linejoin="round"/></g><g data-do="follow" data-j="10"><path d="M-3-1.8H1.5L4.5 .6V1.6H-3Z" fill="#f2c230" stroke="#20242f" stroke-width=".9" stroke-linejoin="round"/></g><g data-do="follow" data-j="0"><path d="M-4.9-2.8H4.9" stroke="#f2c230" stroke-width="2.6"/><path d="M-4.9-4H4.9M-4.9-1.5H4.9" stroke="#20242f" stroke-width=".7"/></g>'}
  },
  rules:{
    runBand:{foot:true,runner:true}
  }
});
motif('Läufer mit Bart',{
  figures:{
    runBeard:{time:860,poses:[
      '4,-38 2,-30 0,-16 7,-24 13,-24 -3,-23 3,-19 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 7,-22 13,-22 -3,-21 3,-17 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -3,-23 3,-19 7,-24 13,-24 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 -3,-21 3,-17 7,-22 13,-22 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M-4 1H4L3 12.5H-6Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="2"><path d="M-3.8-2.5H3.8L5.5 4H-5.5Z" fill="#20242f" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="0"><path d="M5 0Q5.5 8 1 8-2 7-2.5 4 1 4 2 1Z" fill="#dfe2ea" stroke="#20242f" stroke-width="1"/></g>'}
  },
  rules:{
    runBeard:{foot:true,runner:true}
  }
});
motif('Läufer mit Dutt',{
  figures:{
    runBun:{time:700,poses:[
      '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M-4 1H4L3 12.5H-6Z" fill="#9fb0f5" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="2"><path d="M-3.8-2.5H3.8L5.5 4H-5.5Z" fill="#d6006e" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="0"><circle cx="-4.5" cy="-4.8" r="2.7" fill="#20242f"/><path d="M-5-.5Q-4.5-5.5 1-5" fill="none" stroke="#20242f" stroke-width="1.8"/></g>'}
  },
  rules:{
    runBun:{foot:true,runner:true}
  }
});
motif('Läufer mit Kappe',{
  figures:{
    runCap:{time:740,poses:[
      '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M-4 1H4L3 12.5H-6Z" fill="#3a45d6" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="2"><path d="M-3.8-2.5H3.8L5.5 4H-5.5Z" fill="#20242f" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="0"><path d="M-5.2-1.6Q-5-6.8 0-6.8 5-6.8 5.2-1.6L9.8-.8 9.6.6 5-.4H-5.2Z" fill="#e8602c" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g>'}
  },
  rules:{
    runCap:{foot:true,runner:true}
  }
});
motif('Läufer mit Locken',{
  figures:{
    runCurls:{time:740,poses:[
      '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M-4 1H4L3 12.5H-6Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="2"><path d="M-3.8-2.5H3.8L5.5 4H-5.5Z" fill="#f2c230" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="0"><path d="M4-3.8a2.3 2.3 0 0 0-3-3 2.5 2.5 0 0 0-4.2 0 2.5 2.5 0 0 0-3.3 3 2.5 2.5 0 0 0-.6 4 2.4 2.4 0 0 0 2.6 3Q-2.5-1 4-3.8Z" fill="#8a4b2a" stroke="#20242f" stroke-width=".9"/></g>'}
  },
  rules:{
    runCurls:{foot:true,runner:true}
  }
});
motif('Läufer mit Jacke',{
  figures:{
    runJacket:{time:800,poses:[
      '4,-38 2,-30 0,-16 7,-24 13,-24 -3,-23 3,-19 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 7,-22 13,-22 -3,-21 3,-17 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -3,-23 3,-19 7,-24 13,-24 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 -3,-21 3,-17 7,-22 13,-22 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M-4 1H4L3 12.5H-6Z" fill="#ff9fc6" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="2"><path d="M-4.5-3.5H4.5L4-.5H-4.5ZM-4-1Q-9 1-9 8L-5 7Z" fill="#6f7bf0" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g>'}
  },
  rules:{
    runJacket:{foot:true,runner:true}
  }
});
motif('Läufer mit Musik',{
  figures:{
    runMusic:{time:700,poses:[
      '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M-4 1H4L3 12.5H-6Z" fill="#f2c230" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="8"><path d="M-3-1.8H1.5L4.5 .6V1.6H-3Z" fill="#e8602c" stroke="#20242f" stroke-width=".9" stroke-linejoin="round"/></g><g data-do="follow" data-j="10"><path d="M-3-1.8H1.5L4.5 .6V1.6H-3Z" fill="#e8602c" stroke="#20242f" stroke-width=".9" stroke-linejoin="round"/></g><g data-do="follow" data-j="0"><path d="M-4.8-2.2A5.3 5.3 0 0 1 4.8-2.2" fill="none" stroke="#20242f" stroke-width="1.8"/><circle cx="0" cy="0" r="2.6" fill="#3a45d6" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g>'}
  },
  rules:{
    runMusic:{foot:true,runner:true}
  }
});
motif('Läufer mit Startnummer',{
  figures:{
    runNumber:{time:680,poses:[
      '4,-38 2,-30 0,-16 7,-24 13,-24 -3,-23 3,-19 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 7,-22 13,-22 -3,-21 3,-17 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -3,-23 3,-19 7,-24 13,-24 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 -3,-21 3,-17 7,-22 13,-22 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M-4 1H4L3 12.5H-6Z" fill="white" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-3.4 4H2.8L2.3 9.5H-4Z" fill="#f2c230" stroke="#20242f" stroke-width=".8"/><path d="M-1.8 5.5V8M.3 5.5V8" stroke="#20242f" stroke-width="1"/></g><g data-do="follow" data-j="2"><path d="M-3.8-2.5H3.8L5.5 4H-5.5Z" fill="#3a45d6" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="8"><path d="M-3-1.8H1.5L4.5 .6V1.6H-3Z" fill="#d6006e" stroke="#20242f" stroke-width=".9" stroke-linejoin="round"/></g><g data-do="follow" data-j="10"><path d="M-3-1.8H1.5L4.5 .6V1.6H-3Z" fill="#d6006e" stroke="#20242f" stroke-width=".9" stroke-linejoin="round"/></g>'}
  },
  rules:{
    runNumber:{foot:true,runner:true}
  }
});
motif('Läufer mit Rucksack',{
  figures:{
    runPack:{time:820,poses:[
      '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M-4 1H4L3 12.5H-6Z" fill="#e8602c" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-4 1.5H-9Q-10.5 1.5-10.5 4L-11 10H-5.5Z" fill="#3a45d6" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-1 1V11" stroke="#20242f" stroke-width="1.3"/></g><g data-do="follow" data-j="8"><path d="M-3-1.8H1.5L4.5 .6V1.6H-3Z" fill="#2f7d4f" stroke="#20242f" stroke-width=".9" stroke-linejoin="round"/></g><g data-do="follow" data-j="10"><path d="M-3-1.8H1.5L4.5 .6V1.6H-3Z" fill="#2f7d4f" stroke="#20242f" stroke-width=".9" stroke-linejoin="round"/></g>'}
  },
  rules:{
    runPack:{foot:true,runner:true}
  }
});
motif('Läufer mit Sonnenbrille',{
  figures:{
    runShades:{time:720,poses:[
      '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M-4 1H4L3 12.5H-6Z" fill="white" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-4.3 4H3.7M-4.9 7H3.5M-5.4 10H3.3" stroke="#d6006e" stroke-width="1.5"/></g><g data-do="follow" data-j="0"><path d="M-4-1.7H5.8V1H2Z" fill="#20242f"/></g>'}
  },
  rules:{
    runShades:{foot:true,runner:true}
  }
});
motif('Läufer von hinten',{
  rules:{
    RUNNER:{people:1,moves:true,
      scene(x,{overtaker}){overtaker()}
    }
  }
});
motif("Sackhüpfen",{
  figures:{
    sackhuepfen:{"time":520,"poses":["0,-36 0,-29 0,-15 6,-22 6,-15 -6,-22 -6,-15 2,-8 2,0 -2,-8 -2,0","0,-43 0,-36 0,-22 7,-29 7,-22 -7,-29 -7,-22 2,-15 2,-7 -2,-15 -2,-7"],"air":"<g data-do=\"follow\" data-j=\"2\"><path d=\"M-7-1H7L8 15H-8Z\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/></g>"}
  },
  rules:{
    sackhuepfen:{people:1,once:true,}
  }
});
motif("Saxophonist",{
  figures:{
    saxophone:{"time":850,"poses":["2,-36 0,-29 -1,-15 7,-23 11,-24 -3,-23 6,-22 4,-8 5,0 -4,-8 -5,0","4,-35 1,-29 -1,-15 8,-24 12,-26 -2,-23 7,-23 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-4-7L2 4Q6 8 9 3L7-1\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g><path class=\"l\" data-do=\"pulse\" data-p=\"0\" d=\"M18-36V-44L23-42\"/>"}
  },
  rules:{
    saxophone:{people:1,once:true}
  }
});
motif("Schach-Grübler",{
  figures:{
    schachSpieler:{"time":1400,"poses":["1,-30 -3,-22 -4,-10 5,-18 2,-28 -2,-16 4,-14 4,-10 7,0 2,-9 5,0","2,-29 -3,-22 -4,-10 5,-18 3,-27 -2,-16 4,-14 4,-10 7,0 2,-9 5,0"],"floor":"<path class=\"x\" d=\"M-12-8H2M-10-8V0M0-8V0M8-14H24M16-14V0\"/><path d=\"M10-14H22\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.4\" stroke-dasharray=\"3 3\"/>"}
  },
  rules:{
    schachSpieler:{people:1,once:true,}
  }
});
motif("Schaufenster gucken",{
  figures:{
    schaufensterGucker:{"time":1400,"poses":["3,-35 0,-28 -1,-14 -5,-22 -7,-16 -3,-22 -4,-16 4,-8 5,0 -4,-8 -5,0","4,-34 1,-28 -1,-14 -5,-22 -7,-16 -3,-22 -4,-16 4,-8 5,0 -4,-8 -5,0"],"floor":"<rect x=\"10\" y=\"-38\" width=\"16\" height=\"24\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.5\"/>"}
  },
  rules:{
    schaufensterGucker:{people:1,once:true,}
  }
});
motif("Schneeflocken fangen",{
  figures:{
    schneeflockenFanger:{"time":1000,"poses":["-1,-36 0,-29 0,-15 9,-27 16,-35 -9,-27 -16,-35 4,-8 5,0 -4,-8 -5,0","1,-36 0,-29 0,-15 10,-28 17,-37 -10,-28 -17,-37 4,-8 5,0 -4,-8 -5,0"],"air":"<circle cx=\"-12\" cy=\"-44\" r=\"1.8\" fill=\"#cfe4fb\"/><circle cx=\"0\" cy=\"-48\" r=\"1.8\" fill=\"#cfe4fb\"/><circle cx=\"14\" cy=\"-43\" r=\"1.8\" fill=\"#cfe4fb\"/>"}
  },
  rules:{
    schneeflockenFanger:{people:1,once:true,weather:['winter'],}
  }
});
motif("Schuhe zubinden am Weg",{
  figures:{
    schuhBindenWeg:{"time":850,"poses":["6,-22 2,-18 -4,-10 6,-11 9,-2 3,-11 6,-2 4,-5 6,0 -5,-5 -7,0","6,-21 2,-18 -4,-10 7,-11 11,-2 2,-11 5,-2 4,-5 6,0 -5,-5 -7,0"]}
  },
  rules:{
    schuhBindenWeg:{people:1,once:true,}
  }
});
motif("Schuhplattler",{
  figures:{
    schuhplattler:{time:850,poses:[
      "0,-37 0,-29 0,-15 6,-22 8,-13 -6,-26 -10,-32 7,-11 6,-5 -2,-8 -3,0",
      "0,-37 0,-29 0,-15 6,-26 10,-32 -6,-22 -8,-13 2,-8 3,0 -7,-11 -6,-5"
    ],
      air:"<g data-do=\"follow\" data-j=\"0\"><path d=\"M-7-2H7M-4-2-3-7H3L4-2Z\" fill=\"#2f7d4f\" stroke=\"#20242f\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g>"}
  },
  rules:{
    schuhplattler:{people:1,faces:true,day:true,once:true}
  }
});
motif("Schweißer",{
  figures:{
    schweisser:{time:1000,poses:[
      "4,-33 1,-26 -1,-14 8,-21 15,-18 5,-20 11,-17 4,-8 5,0 -4,-8 -5,0",
      "5,-32 2,-25 -1,-14 8,-20 16,-16 5,-19 12,-15 4,-8 5,0 -4,-8 -5,0"
    ],
      floor:"<g transform=\"translate(28 0)\"><circle cx=\"-10\" cy=\"-6\" r=\"5.5\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\"/><circle cx=\"10\" cy=\"-6\" r=\"5.5\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\"/><path d=\"M-10-6L-3-16H6L10-6M-4-16L-8-22H-12M6-16L9-21H14M-12-1H12\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M-2-18H7L5-13H-3Z\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1.1\"/><rect x=\"-26\" y=\"-9\" width=\"8\" height=\"9\" rx=\"1\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.1\"/></g>",
      air:"<g data-do=\"follow\" data-j=\"0\"><path d=\"M-4-5H6V4H-4Z\" fill=\"#20242f\"/><path d=\"M0-2H5V1H0Z\" fill=\"#8fa0f0\"/></g><g data-do=\"follow\" data-j=\"4\"><circle data-do=\"pulse\" data-p=\"0\" cx=\"4\" cy=\"0\" r=\"3\" fill=\"#ffe873\"/><path data-do=\"pulse\" data-p=\"0.3\" d=\"M3 0 9-4M3 0 10 2M3 0 7 6\" fill=\"none\" stroke=\"#f28a2e\" stroke-width=\"1.5\" stroke-linecap=\"round\"/></g>"}
  },
  rules:{
    schweisser:{people:1,day:true,once:true}
  }
});
motif('Tretroller',{
  figures:{
    scooter:{time:900,poses:[
      '5,-37 3,-30 -1,-17 9,-27 13,-25 8,-24 13,-24 3,-10 2,-4 -6,-10 -10,-2',
      '6,-36 4,-29 0,-16 9,-26 13,-25 8,-24 13,-24 3,-10 2,-4 4,-9 -1,0'
    ],
      air:'<path class="x" stroke-width="2.6" d="M-9-3H9L13-25M10-25H17"/><path class="r" d="M10-25H16"/><circle class="f" cx="-10" cy="-2" r="3"/><circle class="f" cx="11" cy="-2" r="3"/>'}
  },
  rules:{
    SCOOTER:{people:1,weather:['sun','mixed'],moves:true,
      scene(x,{behind}){behind('scooter',108,.8)}
    }
  }
});
motif("Seifenblasen-Riese",{
  figures:{
    seifenblasenRiese:{"time":1000,"poses":["1,-36 0,-29 0,-15 8,-25 14,-28 -6,-22 -9,-16 4,-8 5,0 -4,-8 -5,0","1,-36 0,-29 0,-15 9,-27 16,-32 -6,-22 -9,-16 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"bob\"><circle cx=\"24\" cy=\"-36\" r=\"9\" fill=\"#cfe4fb\" fill-opacity=\".45\" stroke=\"#3a45d6\" stroke-width=\"1.2\"/><circle cx=\"21\" cy=\"-39\" r=\"2\" fill=\"white\"/></g>"}
  },
  rules:{
    seifenblasenRiese:{people:1,once:true,}
  }
});
motif("Seilspringen am Weg",{
  figures:{
    seilspringer:{"time":460,"poses":["0,-36 0,-29 0,-15 8,-22 12,-20 -8,-22 -12,-20 3,-8 3,0 -3,-8 -3,0","0,-43 0,-36 0,-22 8,-29 12,-27 -8,-29 -12,-27 3,-15 3,-7 -3,-15 -3,-7"],"air":"<path d=\"M-12-22Q0-52 12-22\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"1.3\"/>"}
  },
  rules:{
    seilspringer:{people:1,once:true,}
  }
});
motif("Selfie mit Hund",{
  figures:{
    selfieHund:{"time":1000,"poses":["4,-27 1,-21 -3,-12 8,-19 15,-24 -4,-15 2,-10 3,-6 4,0 -4,-6 -5,0","4,-27 1,-21 -3,-12 8,-20 16,-25 -4,-15 2,-10 3,-6 4,0 -4,-6 -5,0"],"floor":"<ellipse cx=\"6\" cy=\"-5\" rx=\"5.5\" ry=\"3.4\" fill=\"#8a5a33\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle cx=\"9\" cy=\"-9\" r=\"2.8\" fill=\"#8a5a33\" stroke=\"#20242f\" stroke-width=\"1.1\"/>","air":"<g data-do=\"follow\" data-j=\"4\"><rect x=\"0\" y=\"-4\" width=\"3\" height=\"5\" rx=\".6\" fill=\"#20242f\"/></g>"}
  },
  rules:{
    selfieHund:{people:1,once:true,}
  }
});
// Three cups, one pea, and of course it is never where everybody thinks. One wins on purpose, one keeps a lookout.
// One plays, one wins on purpose, one falls for it and one keeps a lookout.
motif('Hütchenspieler',{
  figures:{
    shellGame:{time:900,poses:[
      '0,-37 0,-29 0,-15 6,-23 5,-18 -6,-23 -5,-18 -2,-8 -4,0 2,-8 4,0',
      '1,-36.5 0,-29 0,-15 8,-24 10,-19 -4,-23 0,-18 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-23 5,-18 -6,-23 -5,-18 -2,-8 -4,0 2,-8 4,0',
      '-1,-36.5 0,-29 0,-15 4,-23 0,-18 -8,-24 -10,-19 -2,-8 -4,0 2,-8 4,0'
    ],
      floor:'<path d="M-13 1-10-14M13 1 10-14" fill="none" stroke="#20242f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-19-17H19V-13H-19Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><circle data-do="pea" cy="-19" r="1.9" fill="#d6006e"/><g data-do="cups" data-n="0"><path d="M-4-17-2.6-25H2.6L4-17Z" fill="#f2c230" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="cups" data-n="1"><path d="M-4-17-2.6-25H2.6L4-17Z" fill="#f2c230" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="cups" data-n="2"><path d="M-4-17-2.6-25H2.6L4-17Z" fill="#f2c230" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g>',
      air:'<g data-do="follow" data-j="0"><path d="M-6-2H6V-3.5H4L3.5-9H-3.5L-4-3.5H-6Z" fill="#20242f" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-3.6-4.5H3.6" fill="none" stroke="#d6006e" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g>'},
    decoy:{time:700,poses:[
      '0,-34 0,-27 0,-13 6,-22 10,-27 5,-20 10,-26 -2,-6 -3,0 2,-6 3,0',
      '0,-34.6 0,-27.4 0,-13 7,-24 11,-32 6,-18 12,-20 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<g data-do="follow" data-j="4"><g data-do="bob"><path d="M-2-7H9V-1H-2Z" fill="#7fc79b" stroke="#20242f" stroke-width="1.1"/><circle cx="3.5" cy="-4" r="1.5" fill="white"/></g></g><g data-do="follow" data-j="0"><path d="M-5.2-1.4Q-5.4-6.8 0-6.8T5.2-1.4H10" fill="#3640d6" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g>'},
    lookout:{time:4200,poses:[
      '0,-37 0,-29 0,-15 7,-30 5,-36.5 7,-28 5,-36 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 7,-30 5,-36.5 7,-28 5,-36 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 3.9,-30 2.8,-36.5 3.9,-28 2.8,-36 -2,-8 -4,0 2,-8 4,0',
      '-0,-37 -0,-29 -0,-15 -7,-30 -5,-36.5 -7,-28 -5,-36 -2,-8 -4,0 2,-8 4,0',
      '-0,-37 -0,-29 -0,-15 -7,-30 -5,-36.5 -7,-28 -5,-36 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 3.9,-30 2.8,-36.5 3.9,-28 2.8,-36 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<g data-do="follow" data-j="4"><circle cx="-1.8" cy="0" r="2.6" fill="#20242f"/><circle cx="1.8" cy="0" r="2.6" fill="#20242f"/><circle cx="0" cy="0" r="0.8" fill="#9fb0f5"/></g>'}
  },
  rules:{
    SHELLGAME:{people:2,weather:['sun','mixed'],day:true,once:true,
      scene(x,{person}){person(x,'decoy',{size:.96});person(x+34,'shellGame');person(x+68,'ponder',{left:true});person(x+104,'lookout',{left:true,size:1.03})}
    }
  }
});
motif('Schild hochhalten',{
  figures:{
    sign:{time:900,poses:[
      '0,-34 0,-27 0,-13 5,-28 6,-36 -5,-21 -3,-15 -2,-6 -3,0 2,-6 3,0',
      '0,-34.6 0,-27.6 0,-13 5,-29 4,-38 -5,-21 -3,-15 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<g data-do="follow" data-j="4"><path class="a" d="M0 3V-9"/><rect class="w" x="-11" y="-24" width="22" height="16" rx="2.5"/><path fill="#d6006e" d="M0-11-5-16.3a2.9 2.9 0 0 1 5-3a2.9 2.9 0 0 1 5 3Z"/></g>'}
  },
  rules:{
    sign:{after:1,faces:true,shown:'CROWD'}
  }
});
motif('Inlineskater',{
  figures:{
    skate:{time:900,poses:[
      '10,-36 6,-30 -3,-17 -1,-23 -8,-25 12,-24 17,-29 6,-12 3,-4 -8,-11 -16,-8',
      '10,-35.5 6,-29.5 -3,-17 12,-24 17,-29 -1,-23 -8,-25 -8,-11 -16,-8 6,-12 3,-4'
    ],
      air:'<g data-do="follow" data-j="8"><path class="f" d="M-3-3H1L4 0V1H-3Z"/><circle cx="-1.8" cy="2.2" r="1.5" fill="#d6006e"/><circle cx="2.8" cy="2.2" r="1.5" fill="#d6006e"/></g><g data-do="follow" data-j="10"><path class="f" d="M-3-3H1L4 0V1H-3Z"/><circle cx="-1.8" cy="2.2" r="1.5" fill="#d6006e"/><circle cx="2.8" cy="2.2" r="1.5" fill="#d6006e"/></g>'}
  },
  rules:{
    skate:{shown:'SKATER'}
  }
});
motif('Skateboard',{
  figures:{
    skateboard:{time:1400,poses:[
      '3,-37 1,-30 -2,-18 9,-29 15,-32 -7,-27 -13,-29 5,-12 6,-5 -7,-12 -7,-5',
      '4,-35 2,-28 -2,-16 9,-26 16,-27 -7,-26 -13,-25 6,-12 6,-5 -8,-11 -7,-5'
    ],
      air:'<path d="M-15-6q2 2 4 2H11q3 0 5-3" fill="none" stroke="#d6006e" stroke-width="2.8" stroke-linecap="round"/><circle class="f" cx="-9" cy="-1.3" r="2.3"/><circle class="f" cx="9" cy="-1.3" r="2.3"/>'}
  },
  rules:{
    SKATEBOARD:{people:1,weather:['sun','mixed'],moves:true,
      scene(x,{behind}){behind('skateboard',118)}
    }
  }
});
motif('Skater unterwegs',{
  rules:{
    SKATER:{people:1,weather:['sun','mixed'],moves:true,
      scene(x,{person,random,close}){random()<.6?person(close,'skate',{v:135}):person(x+90,'skate',{v:-70,left:true})}
    }
  }
});
motif("Slackline",{
  figures:{
    slackliner:{time:1400,poses:[
      "-1,-45 0,-37 0,-23 10,-39 18,-42 -10,-35 -18,-31 2,-15 0,-8 -2,-15 0,-8",
      "1,-45 0,-37 0,-23 10,-35 18,-31 -10,-39 -18,-42 2,-15 0,-8 -2,-15 0,-8"
    ],
      floor:"<path d=\"M-32 1V-12M32 1V-12\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2.8\" stroke-linecap=\"round\"/><path d=\"M-32-11Q0-6 32-11\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"2.4\"/>"}
  },
  rules:{
    slackliner:{people:1,day:true,weather:["sun","mixed"],once:true}
  }
});
motif('Schlitten',{
  things:{
    sled:'<path d="M-15-5H14M-13-5V0M10-5V0M-18 1H14Q21 1 21-6" fill="none" stroke="#8a5a33" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-3-24-6-8H7L13-3M-4-20 5-15 12-14" fill="none" stroke="#20242f" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-1" cy="-30" r="4.6" fill="#d6006e"/><path d="M-6-31Q-5-37 0-36.5T4-32Z" fill="#3640d6"/><path data-do="pulse" data-p="0" d="M-5-24-15-27M-5-23-14-22" stroke="#f2c230" stroke-width="2.4" stroke-linecap="round"/><path d="M-22-3h-9M-22-9h-6" stroke="#9db0e6" stroke-width="1.8" stroke-linecap="round"/>'
  },
  rules:{
    SLED:{people:2,weather:['winter'],moves:true,
      scene(x,{put,things,edge}){put(edge-40,things.sled,{v:128})}
    }
  }
});
motif('Schneeballschlacht',{
  figures:{
    snowball:{time:5200,poses:[
      '2,-33 1,-26 0,-13 7,-26 14,-26 -5,-20 -4,-13 -3,-7 -6,0 4,-7 6,0',
      '2,-33 1,-26 0,-13 7,-29 12,-33 -5,-20 -4,-13 -3,-7 -6,0 4,-7 6,0',
      '0,-34 0,-27 0,-13 5,-21 6,-14 -5,-20 -4,-13 -2,-6 -3,0 2,-6 3,0',
      '0,-34 0,-27 0,-13 5,-21 6,-14 -5,-20 -4,-13 -2,-6 -3,0 2,-6 3,0',
      '0,-34.5 0,-27.4 0,-13 5,-20 7,-14 -5,-20 -4,-13 -2,-6 -3,0 2,-6 3,0',
      '0,-34 0,-27 0,-13 5,-21 6,-14 -5,-20 -4,-13 -2,-6 -3,0 2,-6 3,0',
      '0,-34 0,-27 0,-13 5,-21 7,-15 -5,-20 -4,-13 -2,-6 -3,0 2,-6 3,0',
      '0,-34 0,-27 0,-13 6,-23 11,-23 -5,-20 -4,-13 -2,-6 -3,0 2,-6 3,0',
      '0,-34 0,-27 0,-13 7,-25 13,-26 -5,-20 -4,-13 -2,-6 -3,0 2,-6 3,0',
      '1,-34 1,-27 0,-13 7,-25 13,-27 -5,-20 -4,-13 -2,-6 -3,0 2,-6 3,0',
      '0,-34 0,-27 0,-13 6,-24 11,-23 -5,-20 -4,-13 -2,-6 -3,0 2,-6 3,0',
      '-1,-34 -1,-27 0,-13 -1,-20 -8,-19 -5,-20 -4,-13 -3,-7 -6,0 4,-7 6,0',
      '-2,-34 -1,-27 0,-13 -3,-22 -11,-23 -5,-20 -4,-13 -3,-7 -6,0 4,-7 6,0'
    ],
      air:'<g data-do="disc" data-w="96"><circle r="3.2" cy="-1" fill="white" stroke="#20242f" stroke-width="1.6"/></g>'}
  },
  rules:{
    SNOWBALL:{people:2,weather:['winter'],
      scene(x,{person}){person(x,'snowball',{shift:0,size:.8});const other=person(x+77,'snowball',{left:true,size:.8,shift:2600});other.extra.replaceChildren();other.extra.moving=[]}
    }
  }
});
motif("Balljongleur",{
  figures:{
    soccerJuggle:{time:900,poses:[
      "0,-37 0,-29 0,-15 6,-22 9,-16 -6,-22 -9,-16 7,-11 10,-6 -2,-8 -2,0",
      "0,-37 0,-29 0,-15 6,-23 10,-18 -6,-23 -10,-18 2,-8 2,0 -2,-8 -2,0"
    ],
      air:"<g data-do=\"follow\" data-j=\"8\"><circle cx=\"2\" cy=\"-7\" r=\"3.4\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.3\"/><circle cx=\"2\" cy=\"-7\" r=\"1.1\" fill=\"#20242f\"/></g>"}
  },
  rules:{
    soccerJuggle:{people:1,faces:true,day:true,weather:["sun","mixed"]}
  }
});
motif("Sonnenhut & Eiskaffee",{
  figures:{
    sommerEisbecher:{"time":1100,"poses":["0,-36 0,-29 0,-15 7,-23 11,-27 -6,-22 -8,-16 4,-8 5,0 -4,-8 -5,0","1,-36 0,-29 0,-15 7,-24 9,-30 -6,-22 -8,-16 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"0\"><path d=\"M-11-2H11M-5-2Q0-8 5-2Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g><g data-do=\"follow\" data-j=\"4\"><rect x=\"-2\" y=\"-5\" width=\"5\" height=\"7\" rx=\"1\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.1\"/><path d=\"M1-5 3-9\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"1.2\"/></g>"}
  },
  rules:{
    sommerEisbecher:{people:1,once:true,day:true,weather:['sun'],}
  }
});
motif("Spagat-Versuch",{
  figures:{
    spagat:{"time":1200,"poses":["0,-26 0,-19 0,-6 8,-22 14,-28 -8,-22 -14,-28 9,-3 18,0 -9,-3 -18,0","0,-24 0,-17 0,-4 8,-24 14,-32 -8,-24 -14,-32 10,-1 20,0 -10,-1 -20,0"]}
  },
  rules:{
    spagat:{people:1,once:true,}
  }
});
motif('Stelzenläufer',{
  figures:{
    stilts:{time:1300,poses:[
      '1,-51 0,-43 0,-29 4,-37 8,-32 -4,-37 -6,-31 4,-22 7,-14 -2,-21 -7,-14',
      '1,-50 0,-42 0,-28 0,-35 3,-30 0,-35 2,-30 1,-21 0,-14 1,-22 -3,-17',
      '1,-51 0,-43 0,-29 -4,-37 -6,-31 4,-37 8,-32 -2,-21 -7,-14 4,-22 7,-14',
      '1,-50 0,-42 0,-28 0,-35 2,-30 0,-35 3,-30 1,-22 -3,-17 1,-21 0,-14'
    ],
      air:'<g data-do="follow" data-j="8"><path d="M0-3V14M-2 0H4" stroke="#f2c230" stroke-width="2.6" stroke-linecap="round"/></g><g data-do="follow" data-j="10"><path d="M0-3V14M-2 0H4" stroke="#f2c230" stroke-width="2.6" stroke-linecap="round"/></g>'}
  },
  rules:{
    STILTS:{people:1,weather:['sun','mixed'],once:true,moves:true,slow:true,
      scene(x,{person}){person(x+90,'stilts',{v:-24,left:true})}
    }
  }
});
motif("Straßengeiger",{
  figures:{
    strassenGeiger:{"time":550,"poses":["1,-36 0,-29 0,-15 8,-25 14,-28 -6,-24 -1,-29 4,-8 5,0 -4,-8 -5,0","1,-36 0,-29 0,-15 7,-22 11,-21 -6,-24 -1,-29 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"6\"><ellipse cx=\"2\" cy=\"-2\" rx=\"5.5\" ry=\"2.8\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g><g data-do=\"follow\" data-j=\"4\"><path d=\"M-8-4 8 4\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g>"}
  },
  rules:{
    strassenGeiger:{people:1,once:true,}
  }
});
motif("Straßenmaler mit Kreide",{
  figures:{
    strassenmaler:{"time":750,"poses":["5,-20 1,-16 -5,-9 6,-11 11,-2 2,-10 7,-3 1,-5 3,0 -6,-4 -9,0","6,-20 2,-16 -5,-9 8,-11 15,-2 2,-10 7,-3 1,-5 3,0 -6,-4 -9,0"],"floor":"<circle cx=\"18\" cy=\"-1.5\" r=\"3\" fill=\"#f2c230\"/><path d=\"M12-1.5H24\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"1.5\"/>"}
  },
  rules:{
    strassenmaler:{people:1,once:true}
  }
});
motif('Streicher',{
  figures:{
    violin:{time:1100,poses:[
      '1,-37 0,-29 0,-15 8,-24 17,-29 5,-22 6,-29 -3,-8 -5,0 3,-8 5,0',
      '2,-36.5 0,-29 0,-15 8,-24 17,-29 8,-21 13,-23 -3,-8 -5,0 3,-8 5,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M2 0Q5-4 8-1 10-3 12-1 14 2 11 4 7 6 3 4 0 3 2 0Z" fill="#b5562a" stroke="#20242f" stroke-width="1.2"/><path d="M12 1 20-1" stroke="#20242f" stroke-width="1.8" stroke-linecap="round"/></g><g data-do="follow" data-j="6"><path d="M-3-7 5 11" stroke="#8b90a0" stroke-width="1.5" stroke-linecap="round"/></g>'},
    bass:{time:1500,poses:[
      '1,-38 0,-30 0,-15 7,-33 13,-37 5,-21 9,-13 -3,-8 -5,0 3,-8 5,0',
      '2,-37 0,-30 0,-15 7,-31 13,-33 7,-20 16,-13 -3,-8 -5,0 3,-8 5,0'
    ],
      floor:'<path d="M12-1Q3-1 4-9 5-14 8-15 4-19 7-24 10-27 14-27 18-27 20-24 23-19 19-15 23-14 23-9 23-1 14-1Z" fill="#b5562a" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M13.5-8V-46M11-46H16" stroke="#20242f" stroke-width="2.2" stroke-linecap="round"/><path d="M13.5-1V2" stroke="#20242f" stroke-width="1.5"/>',
      air:'<g data-do="follow" data-j="6"><path d="M-9 0H9" stroke="#8b90a0" stroke-width="1.6" stroke-linecap="round"/></g>'}
  },
  rules:{
    STRINGS:{people:1,weather:['sun','mixed'],once:true,
      scene(x,{person}){for(const [i,name] of ['violin','violin','bass'].entries())person(x+i*31,name,{left:true,size:[.94,1,1][i]})}
    }
  }
});
motif("Sumo-Ringer",{
  figures:{
    sumoRinger:{"time":1100,"poses":["0,-32 0,-25 0,-13 9,-20 13,-14 -9,-20 -13,-14 9,-8 12,0 -9,-8 -12,0","0,-32 0,-25 0,-13 9,-20 13,-14 -9,-20 -13,-14 10,-16 14,-10 -9,-8 -12,0"],"air":"<g data-do=\"follow\" data-j=\"2\"><ellipse cx=\"0\" cy=\"-4\" rx=\"8\" ry=\"6\" fill=\"#20242f\"/></g>"}
  },
  rules:{
    sumoRinger:{people:1,once:true,}
  }
});
motif("Sonne genießen",{
  figures:{
    sunBask:{"time":1800,"poses":["-5,-31 -6,-23 -4,-10 4,-17 10,-15 -6,-17 -10,-12 5,-10 10,0 3,-9 8,0","-6,-32 -7,-23 -4,-10 4,-17 10,-15 -6,-17 -10,-12 5,-10 10,0 3,-9 8,0"],"floor":"<path class=\"x\" d=\"M-14-8H10M-12-8V0M8-8V0\"/>"}
  },
  rules:{
    sunBask:{people:1,once:true,day:true,weather:['sun']}
  }
});
motif('Superheld',{
  figures:{
    hero:{time:700,poses:[
      '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M1 0q-9 4-19 2 4 6 3 10 9 1 16-1Z" fill="#d6006e"/></g>'}
  },
  rules:{
    SUPERHERO:{people:1,once:true,moves:true,
      scene(x,{behind}){behind('hero',125)}
    },
    hero:{foot:true}
  }
});
motif("Tai-Chi im Park",{
  figures:{
    taiChi:{"time":1800,"poses":["0,-34 0,-27 0,-14 8,-24 15,-28 -7,-21 -12,-18 6,-8 9,0 -6,-8 -9,0","0,-34 0,-27 0,-14 7,-21 12,-18 -8,-24 -15,-28 6,-8 9,0 -6,-8 -9,0"]}
  },
  rules:{
    taiChi:{people:1,once:true,}
  }
});
motif("Tamburin-Tänzer",{
  figures:{
    tambourine:{"time":520,"poses":["0,-37 0,-30 0,-16 8,-28 11,-38 -7,-22 -10,-16 5,-9 7,0 -5,-8 -6,-1","0,-36 0,-29 0,-15 6,-24 9,-32 -8,-25 -12,-31 4,-8 5,-1 -5,-9 -7,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><circle r=\"4.2\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.4\"/></g>"}
  },
  rules:{
    tambourine:{people:1,once:true}
  }
});
motif("Stepptanz",{
  figures:{
    tapDance:{"time":480,"poses":["0,-37 0,-30 0,-16 8,-24 13,-20 -8,-25 -13,-29 6,-9 9,-2 -4,-8 -5,0","0,-36 0,-29 0,-15 8,-25 13,-29 -8,-24 -13,-20 4,-8 5,0 -6,-9 -9,-2"],"air":"<g data-do=\"follow\" data-j=\"0\"><path d=\"M-7-2H7M-4-2-3-8H3L4-2Z\" fill=\"#20242f\"/></g><g data-do=\"follow\" data-j=\"4\"><path d=\"M0 0 2 18\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></g>"}
  },
  rules:{
    tapDance:{people:1,once:true}
  }
});
motif("Tauben füttern",{
  figures:{
    taubenFuetterer:{"time":900,"poses":["2,-35 0,-28 -1,-14 7,-21 13,-18 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0","3,-34 0,-28 -1,-14 9,-23 16,-22 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"],"floor":"<ellipse cx=\"19\" cy=\"-3\" rx=\"4\" ry=\"2.5\" fill=\"#8b90a0\" stroke=\"#20242f\" stroke-width=\"1\"/><circle cx=\"16\" cy=\"-5.5\" r=\"1.8\" fill=\"#8b90a0\"/><ellipse cx=\"29\" cy=\"-3\" rx=\"4\" ry=\"2.5\" fill=\"#c3c7d0\" stroke=\"#20242f\" stroke-width=\"1\"/><circle cx=\"26\" cy=\"-5.5\" r=\"1.8\" fill=\"#c3c7d0\"/>"}
  },
  rules:{
    taubenFuetterer:{people:1,once:true,}
  }
});
// The running group, this time the other way.
motif('Laufgruppe',{
  rules:{
    TEAM:{people:2,once:true,group:true,
      scene(x,{person}){for(const [i,name] of ['jog','jogWoman','jog','jogWoman','jog'].entries())person(x+80+i*34,name,{v:-60,left:true,size:[1,.94,1.04,.88,1][i]})}
    }
  }
});
motif("Daumen hoch",{
  figures:{
    thumbsUp:{time:1200,poses:[
      "0,-37 0,-29 0,-15 7,-24 13,-28 -5,-22 -7,-15 2,-8 3,0 -2,-8 -3,0",
      "1,-38 0,-30 0,-15 8,-26 14,-32 -5,-22 -7,-15 2,-8 3,0 -2,-8 -3,0"
    ],
      air:"<g data-do=\"follow\" data-j=\"4\"><path d=\"M-2 2V-4L0-8Q2-8 1-4H4Q5-4 4.5-1L3.5 2Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></g>"}
  },
  rules:{
    thumbsUp:{people:1,faces:true}
  }
});
motif("Tibetischer Mönch",{
  figures:{
    tibetMoench:{time:1100,poses:[
      "1,-36 0,-29 0,-15 6,-22 10,-25 -4,-22 -6,-16 3,-8 5,0 -3,-8 -5,0",
      "1,-36 0,-29 0,-15 6,-23 11,-27 -4,-22 -6,-16 -3,-8 -5,0 3,-8 5,0"
    ],
      air:"<g data-do=\"follow\" data-j=\"2\"><path d=\"M-6-13H6L8 14H-8Z\" fill=\"#e8602c\" stroke=\"#20242f\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/><path d=\"M-6-13 6-4\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"2.4\"/></g><g data-do=\"follow\" data-j=\"4\"><path d=\"M0 2V-6\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"1.8\"/><path d=\"M-2.5-10H2.5V-5H-2.5Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1\"/></g>"}
  },
  rules:{
    tibetMoench:{people:1,walk:10,foot:true,once:true}
  }
});
motif('Noch ein Läufer entgegen',{
  rules:{
    TOWARDS:{people:1,moves:true,
      scene(x,{oncoming}){oncoming(x)}
    }
  }
});
motif("Trampolin-Salto",{
  figures:{
    trampolinSalto:{"time":750,"poses":["0,-38 0,-31 0,-17 7,-27 12,-33 -7,-27 -12,-33 4,-11 5,-6 -4,-11 -5,-6","0,-50 0,-43 0,-31 9,-43 13,-50 -9,-43 -13,-50 6,-25 3,-20 -6,-25 -3,-20"],"floor":"<path class=\"x\" d=\"M-14-6H14M-11-6V0M11-6V0\"/><ellipse cx=\"0\" cy=\"-6\" rx=\"14\" ry=\"2.5\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.2\"/>"}
  },
  rules:{
    trampolinSalto:{people:1,once:true,}
  }
});
motif('Läufer im Saurierkostüm',{
  figures:{
    trex:{time:720,poses:[
      '4,-38 2,-30 0,-16 6,-22 12,-25 -5,-24 -2,-18 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 1,-21 7,-21 0,-21 5,-19 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 -5,-24 -2,-18 6,-22 12,-25 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 0,-21 5,-19 1,-21 7,-21 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M-5 17Q-19 17-29 7-17 10-9 3-8-6-5-14-1-19 6-18L17-17Q20-13 17-9L7-7Q8 0 7 7 6 14 3 17Z" fill="#6f7bf0" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M9-9 10.5-6.5 12-9 13.5-6.5 15-9" fill="white" stroke="#20242f" stroke-width=".8"/><circle cx="6" cy="-14" r="1.5" fill="#20242f"/><circle cx="1" cy="-3" r="4" fill="white" stroke="#20242f" stroke-width="1"/><circle cx="1.2" cy="-2.7" r="2.8" fill="#d6006e"/><path d="M7 2 12 4 11 7" fill="none" stroke="#20242f" stroke-width="1.8" stroke-linecap="round"/></g>'}
  },
  rules:{
    TREX:{people:1,once:true,moves:true,
      scene(x,{behind}){behind('trex',92)}
    },
    trex:{foot:true}
  }
});
motif('Trompete',{
  figures:{
    trumpet:{time:1300,poses:[
      '0,-34 0,-27 0,-13 6,-24 11,-30 5,-22 14,-30 -2,-6 -3,0 2,-6 3,0',
      '0,-36 0,-27 0,-13 6,-26 11,-33 5,-24 14,-33 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<g data-do="follow" data-j="0"><path d="M6 1H17L23-4V7L17 3H6Z" fill="#f2c230" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path class="l" data-do="pulse" data-p="0" d="M27-5l4-3M28 1h5M27 7l4 3"/></g>'}
  },
  rules:{
    trumpet:{people:1,faces:true}
  }
});
motif("Tischtennis-Schmetterball",{
  figures:{
    ttSchmetter:{"time":550,"poses":["2,-35 0,-28 -1,-14 8,-22 14,-20 -5,-22 -9,-18 5,-8 7,0 -4,-8 -6,0","3,-35 1,-28 -1,-14 9,-27 16,-31 -5,-22 -9,-18 5,-8 7,0 -4,-8 -6,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><circle cx=\"3\" cy=\"-2\" r=\"3.4\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1.1\"/></g><circle cx=\"24\" cy=\"-32\" r=\"2\" fill=\"#f2c230\"/>"}
  },
  rules:{
    ttSchmetter:{people:1,once:true,}
  }
});
motif("Twist-Tänzer",{
  figures:{
    twistDance:{time:850,poses:[
      "0,-36 0,-28 4,-14 9,-22 13,-27 -5,-22 -1,-17 5,-7 4,0 -1,-7 -4,0",
      "0,-36 0,-28 -4,-14 5,-22 1,-17 -9,-22 -13,-27 1,-7 4,0 -5,-7 -4,0"
    ]}
  },
  rules:{
    twistDance:{people:1,faces:true}
  }
});
motif("Schirm aufklappen",{
  figures:{
    umbrellaFlip:{"time":1100,"poses":["0,-36 0,-29 0,-15 6,-24 8,-33 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0","0,-36 0,-29 0,-15 6,-26 8,-37 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><path d=\"M0 4V-12\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M-12-10Q0-22 12-10Z\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1.4\"/></g>"}
  },
  rules:{
    umbrellaFlip:{people:1,once:true,weather:['rain']}
  }
});
motif('Einrad',{
  figures:{
    unicycle:{time:700,poses:[
      '1,-44 0,-36 0,-22 9,-38 17,-41 -9,-34 -17,-31 6,-15 3,-4 4,-17 -3,-11',
      '-1,-44 0,-36 0,-22 9,-34 17,-31 -9,-38 -17,-41 4,-17 -3,-11 6,-15 3,-4'
    ],
      floor:'<circle cx="0" cy="-8" r="7.5" fill="white" stroke="#20242f" stroke-width="2.4"/><path data-do="spin" data-x="0" data-y="-8" data-r="7.5" d="M-6 0H6M0-6V6" stroke="#8b90a0" stroke-width="1.3"/><path d="M0-8V-20M-5-20H5" stroke="#d6006e" stroke-width="2.6" stroke-linecap="round"/>'}
  },
  rules:{
    UNICYCLE:{people:1,weather:['sun','mixed'],once:true,moves:true,
      scene(x,{behind}){behind('unicycle',104)}
    }
  }
});
// One looks through the instrument, the other holds the pole with the reflector and gives a sign when it stands straight. Now and then the beam goes over and back.
motif('Vermessungsteam',{
  figures:{
    vermesser:{time:1200,poses:[
      '3,-35 0,-28 -1,-14 7,-24 12,-28 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0',
      '3,-35 0,-28 -1,-14 7,-25 13,-29 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0'
    ],
      floor:'<path class="x" d="M10 0 16-26 22 0M16-26V0"/><path d="M12-33H20V-26H12Z" fill="#f2c230" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><path d="M20-29.5H23" stroke="#20242f" stroke-width="2.6"/><path data-do="phase" data-t="3000" data-a="1500" data-b="2300" d="M25-29.5H109" stroke="#d21f2b" stroke-width="1.3" stroke-dasharray="3 2.5"/>'},
    reflektor:{time:3600,poses:[
      '0,-37 0,-29 0,-15 6,-23 12,-20 -5,-22 -5,-14 2,-8 3,0 -2,-8 -3,0',
      '0.6,-36.6 0,-29 0,-15 6,-23 12,-20 -5,-22 -5,-14 2,-8 3,0 -2,-8 -3,0',
      '0,-37 0,-29 0,-15 6,-23 12,-20 -7,-33 -9,-42 2,-8 3,0 -2,-8 -3,0',
      '0,-37 0,-29 0,-15 6,-23 12,-20 -7,-33 -5,-42 2,-8 3,0 -2,-8 -3,0'
    ],
      floor:'<path d="M12 1V-26" stroke="#20242f" stroke-width="4.2" stroke-linecap="round"/><path d="M12 0V-26" stroke="white" stroke-width="2.2"/><path d="M12-2V-7M12-12V-17M12-22V-26" stroke="#d21f2b" stroke-width="2.2"/><circle cx="12" cy="-29.5" r="5" fill="#f2c230" stroke="#20242f" stroke-width="1.6"/><circle cx="12" cy="-29.5" r="2.2" fill="white" stroke="#20242f" stroke-width="1"/>',
      air:'<g data-do="follow" data-j="1"><path d="M-4 0H4L3.5 13H-3.5Z" fill="#e8602c" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-3.6 7H3.6" stroke="white" stroke-width="1.8"/></g>'}
  },
  rules:{
    VERMESSER:{people:1,once:true,
      scene(x,{person}){person(x-36,'vermesser');person(x+92,'reflektor',{left:true})}
    }
  }
});
motif("Vogelbeobachter",{
  figures:{
    vogelBeobachter:{"time":1200,"poses":["2,-36 0,-29 0,-15 7,-27 6,-35 5,-27 6,-35 4,-8 5,0 -4,-8 -5,0","3,-36 1,-29 0,-15 8,-28 7,-36 6,-28 7,-36 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"0\"><path d=\"M-7-2H7M-4-2-3-6H3L4-2Z\" fill=\"#2d9a59\" stroke=\"#20242f\" stroke-width=\"1\"/><circle cx=\"0\" cy=\"-8.5\" r=\"2.4\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1\"/></g><g data-do=\"follow\" data-j=\"4\"><rect x=\"0\" y=\"-2\" width=\"6\" height=\"3.5\" rx=\"1\" fill=\"#20242f\"/></g>"}
  },
  rules:{
    vogelBeobachter:{people:1,once:true}
  }
});
motif('Kellner im Lauf',{
  figures:{
    waiter:{time:640,poses:[
      '4,-38 2,-30 0,-16 7,-29 10,-37 -1,-23 1,-17 7,-10 4,-1 -3,-8 -11,-5',
      '4,-36 2,-28 0,-14 7,-27 10,-35 -1,-21 1,-15 3,-7 1,0 3,-8 -5,-7',
      '4,-38 2,-30 0,-16 7,-29 10,-37 -1,-23 1,-17 -3,-8 -11,-5 7,-10 4,-1',
      '4,-36 2,-28 0,-14 7,-27 10,-35 -1,-21 1,-15 3,-8 -5,-7 3,-7 1,0'
    ],
      air:'<g data-do="follow" data-j="4"><path d="M-8-1.5H9" stroke="#20242f" stroke-width="2.2" stroke-linecap="round"/><path d="M-5-3V-9H-1V-3ZM3-3V-11H6V-3Z" fill="#f2c230" stroke="#20242f" stroke-width="1.1"/></g><g data-do="follow" data-j="1"><path d="M0 2-4 0V4ZM0 2 4 0V4Z" fill="#d6006e"/></g>'}
  },
  rules:{
    WAITER:{people:1,weather:['sun','mixed'],once:true,moves:true,
      scene(x,{behind}){behind('waiter',76)}
    },
    waiter:{foot:true}
  }
});
motif("Beine baumeln lassen",{
  figures:{
    wallDangle:{"time":900,"poses":["0,-34 -2,-26 -2,-14 5,-20 8,-14 -5,-20 -8,-14 6,-11 10,-4 4,-11 2,-3","0,-34 -2,-26 -2,-14 5,-20 8,-14 -5,-20 -8,-14 4,-11 2,-3 6,-11 10,-4"],"floor":"<rect x=\"-12\" y=\"-13\" width=\"18\" height=\"13\" fill=\"#dfe2ea\" stroke=\"#20242f\" stroke-width=\"1.6\"/>"}
  },
  rules:{
    wallDangle:{people:1,once:true}
  }
});
motif("Wanderstock-Pause",{
  figures:{
    wanderPause:{"time":1500,"poses":["1,-36 0,-29 0,-15 7,-23 11,-20 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0","0,-36 0,-29 0,-15 7,-23 11,-20 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"2\"><rect x=\"-9\" y=\"-12\" width=\"6\" height=\"11\" rx=\"2\" fill=\"#e8602c\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g><g data-do=\"follow\" data-j=\"4\"><path d=\"M0-14V20\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2\" stroke-linecap=\"round\"/></g>"}
  },
  rules:{
    wanderPause:{people:1,once:true,}
  }
});
motif("Wandergeselle",{
  figures:{
    wandergeselle:{time:900,poses:[
      "1,-36 0,-29 0,-15 6,-22 9,-16 -6,-24 -8,-30 5,-8 7,0 -4,-8 -7,0",
      "1,-37 0,-30 0,-16 5,-23 8,-17 -6,-25 -8,-31 -4,-8 -6,0 5,-8 7,0"
    ],
      air:"<g data-do=\"follow\" data-j=\"0\"><path d=\"M-9-2H9M-5-2-4-7H4L5-2Z\" fill=\"#20242f\"/></g><g data-do=\"follow\" data-j=\"6\"><path d=\"M2 2-14-8\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2\" stroke-linecap=\"round\"/><circle cx=\"-13\" cy=\"-8\" r=\"4.5\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g>"}
  },
  rules:{
    wandergeselle:{people:1,walk:14,foot:true,once:true}
  }
});
motif("Ungeduldig auf die Uhr schauen",{
  figures:{
    watchLook:{"time":1100,"poses":["2,-35 0,-29 0,-15 6,-22 9,-26 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0","3,-34 0,-29 0,-15 7,-23 10,-28 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><circle r=\"2\" fill=\"#d6006e\"/></g>"}
  },
  rules:{
    watchLook:{people:1,once:true}
  }
});
motif('Trickradfahrer',{
  figures:{
    trick:{time:700,poses:[
      '5,-43 2,-36 -6,-24 5,-28 11,-26 5,-28 11,-26 5.6,-17.0 4.0,-7.0 2.4,-17.0 -4.0,-7.0',
      '5,-43 2,-36 -6,-24 5,-28 11,-26 5,-28 11,-26 4.0,-15.0 0.0,-3.0 4.0,-19.0 -0.0,-11.0',
      '5,-43 2,-36 -6,-24 5,-28 11,-26 5,-28 11,-26 2.4,-17.0 -4.0,-7.0 5.6,-17.0 4.0,-7.0',
      '5,-43 2,-36 -6,-24 5,-28 11,-26 5,-28 11,-26 4.0,-19.0 -0.0,-11.0 4.0,-15.0 0.0,-3.0'
    ],
      air:'<circle cx="-14" cy="-7" r="8" fill="none" stroke="#20242f" stroke-width="2"/><path data-do="spin" data-x="-14" data-y="-7" data-r="8" d="M-7 0H7M0-7V7" stroke="#8b90a0" stroke-width="1"/><circle cx="14" cy="-7" r="8" fill="none" stroke="#20242f" stroke-width="2"/><path data-do="spin" data-x="14" data-y="-7" data-r="8" d="M-7 0H7M0-7V7" stroke="#8b90a0" stroke-width="1"/><path d="M-14-7-6-21H8L0-7H-14M-6-21 0-7M7-23 14-7" fill="none" stroke="#1d8a5f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path class="x" d="M-9-23H-3M7-23 11-25"/>'},
    wheelie:{time:900,poses:[
      '-21.2,-47.1 -19.2,-39.7 -18.2,-25.3 -12.0,-35.2 -6.0,-37.4 -12.0,-35.2 -6.0,-37.4 -4.7,-26.9 0.2,-18.1 -7.2,-25.0 -6.1,-13.2',
      '-21.2,-47.1 -19.2,-39.7 -18.2,-25.3 -12.0,-35.2 -6.0,-37.4 -12.0,-35.2 -6.0,-37.4 -4.7,-24.4 -0.5,-12.5 -7.2,-27.5 -5.4,-18.8',
      '-21.2,-47.1 -19.2,-39.7 -18.2,-25.3 -12.0,-35.2 -6.0,-37.4 -12.0,-35.2 -6.0,-37.4 -7.2,-25.0 -6.1,-13.2 -4.7,-26.9 0.2,-18.1',
      '-21.2,-47.1 -19.2,-39.7 -18.2,-25.3 -12.0,-35.2 -6.0,-37.4 -12.0,-35.2 -6.0,-37.4 -7.2,-27.5 -5.4,-18.8 -4.7,-24.4 -0.5,-12.5'
    ],
      air:'<g transform="rotate(-38 -14 -7)"><circle cx="-14" cy="-7" r="8" fill="none" stroke="#20242f" stroke-width="2"/><path data-do="spin" data-x="-14" data-y="-7" data-r="8" d="M-7 0H7M0-7V7" stroke="#8b90a0" stroke-width="1"/><circle cx="14" cy="-7" r="8" fill="none" stroke="#20242f" stroke-width="2"/><path data-do="spin" data-x="14" data-y="-7" data-r="8" d="M-7 0H7M0-7V7" stroke="#8b90a0" stroke-width="1"/><path d="M-14-7-6-21H8L0-7H-14M-6-21 0-7M7-23 14-7" fill="none" stroke="#1d8a5f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path class="x" d="M-9-23H-3M7-23 11-25"/></g>'}
  },
  rules:{
    WHEELIE:{people:1,weather:['sun','mixed'],once:true,moves:true,
      scene(x,{behind,random,some}){const it=behind('trick',130);it.act=['come',...some('trick',['wheelie','stoppie','hop','flip','turn','spin'],2+Math.floor(random()*4)).flatMap(what=>random()<.5?[what]:[what,'ride'])];it.at=0;it.face=1}
    }
  }
});
motif('Bauarbeiter',{
  figures:{
    worker:{time:240,poses:[
      '1,-35 0,-28 -1,-14 5,-21 8,-24 7,-22 16,-24 4,-7 3,0 -4,-7 -6,0',
      '1,-33.8 0,-27 -1,-13 5,-20 8,-24 7,-21 16,-24 4,-7 3,0 -4,-7 -6,0'
    ],
      air:'<path class="b" stroke-width="3" d="M7-24H17M12-24V-8"/><path class="a" d="M12-8V1"/><path class="r" data-do="pulse" data-p="0" d="M6 0l-4-4M18 0l4-4M17-6l4-2"/><g data-do="follow" data-j="0"><path d="M-6-1a6 6 0 0 1 12 0H9Z" fill="#f2c230" stroke="#20242f" stroke-width="1.2"/></g>'}
  },
  rules:{
    worker:{shown:'WORKS'}
  }
});
motif("Gähner",{
  figures:{
    yawnStretch:{time:2000,poses:[
      "0,-37 0,-29 0,-15 6,-22 8,-15 -6,-22 -8,-15 2,-8 3,0 -2,-8 -3,0",
      "-2,-38 0,-30 0,-15 8,-37 13,-45 -8,-37 -13,-45 2,-8 3,0 -2,-8 -3,0"
    ]}
  },
  rules:{
    yawnStretch:{people:1}
  }
});
// The yo-yo runs down its string and up again.
motif('Jo-Jo',{
  figures:{
    yoyo:{time:900,poses:[
      '0,-36.5 0,-29 0,-15 6,-23 12,-24 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-36.5 0,-29 0,-15 6,-24 12,-29 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<g data-do="follow" data-j="4"><path data-do="yoyo" data-part="string" d="M0 0V1" stroke="#8b90a0" stroke-width="1.2" vector-effect="non-scaling-stroke"/><g data-do="yoyo"><circle cx="0" cy="0" r="4" fill="#d6006e" stroke="#20242f" stroke-width="1.3"/><circle cx="0" cy="0" r="1.4" fill="white"/></g></g>'}
  },
  rules:{
    yoyo:{people:2,weather:['sun','mixed'],day:true,once:true,faces:true}
  }
});
motif("Zauberer mit Kaninchen",{
  figures:{
    zauberer:{"time":950,"poses":["0,-36 0,-29 0,-15 8,-24 14,-22 -7,-22 -11,-18 4,-8 5,0 -4,-8 -5,0","0,-36 0,-29 0,-15 8,-28 14,-32 -7,-22 -11,-18 4,-8 5,0 -4,-8 -5,0"],"floor":"<path class=\"x\" d=\"M8-16H22M15-16V0\"/>","air":"<path d=\"M10-16H20V-24H10ZM8-24H22\" fill=\"#20242f\"/><g data-do=\"bob\"><path d=\"M13-24 12-32 14-24M17-24 18-32 16-24\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g><g data-do=\"follow\" data-j=\"6\"><path d=\"M0 0-8-6\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\"/></g>"}
  },
  rules:{
    zauberer:{people:1,once:true}
  }
});
motif("Zauberwürfel lösen",{
  figures:{
    zauberwuerfel:{"time":650,"poses":["2,-35 0,-29 0,-15 6,-22 9,-24 3,-22 7,-24 4,-8 5,0 -4,-8 -5,0","2,-35 0,-29 0,-15 6,-23 10,-25 3,-21 7,-23 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><rect x=\"-2\" y=\"-3\" width=\"6\" height=\"6\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.1\"/><rect x=\"-2\" y=\"-3\" width=\"3\" height=\"3\" fill=\"#d21f2b\"/><rect x=\"1\" y=\"0\" width=\"3\" height=\"3\" fill=\"#3a45d6\"/></g>"}
  },
  rules:{
    zauberwuerfel:{people:1,once:true,}
  }
});
motif("Zeitung schwenken",{
  figures:{
    zeitungWinker:{"time":650,"poses":["0,-36 0,-29 0,-15 8,-27 12,-37 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0","0,-36 0,-29 0,-15 10,-28 16,-35 -5,-22 -7,-16 4,-8 5,0 -4,-8 -5,0"],"air":"<g data-do=\"follow\" data-j=\"4\"><rect x=\"-3\" y=\"-8\" width=\"7\" height=\"9\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g>"}
  },
  rules:{
    zeitungWinker:{people:1,once:true,}
  }
});
motif('Glatzenstein',{
  things:{
    glatzenstein:'<path d="M-84 1Q-58-14-34-24-16-34-4-48L4-52 14-44Q28-30 50-18 68-8 84 1Z" fill="#dfe2ea"/><path d="M-6-45 4-53 16-41 12-30H-10Z" fill="#c3c7d0"/><path d="M0-47 6-42 3-36" fill="none" stroke="white" stroke-width="1.4" stroke-linecap="round"/><path d="M4-53V-59M1-56.5H7" fill="none" stroke="#8b90a0" stroke-width="1.3" stroke-linecap="round"/><path d="M-56-8-52-18-48-8ZM-42-14-38-25-34-14ZM46-12 50-22 54-12ZM60-6 64-15 68-6Z" fill="#c3c7d0"/>'
  },
  rules:{
    glatzenstein:{half:86}
  }
});
motif('Burg Hohenstein',{
  things:{
    hohenstein:'<path d="M-82 1Q-56-10-34-24L-18-36-10-34 8-35 24-24Q50-10 82 1Z" fill="#dfe2ea"/><path d="M-20-34-12-40 10-40 20-32 14-24H-16Z" fill="#c3c7d0"/><path d="M-10-40V-57H0V-40ZM0-40V-49H12V-40Z" fill="#8b90a0"/><path d="M-12-57H2V-55H-12Z" fill="#c3c7d0"/><path d="M-7-52H-3V-48H-7ZM4-46H8V-43H4Z" fill="white"/>'
  },
  rules:{
    hohenstein:{half:84}
  }
});
motif('Lauf an der Pegnitz',{
  things:{
    lauf:'<path d="M-88 1V-2H88V1Z" fill="#cfd8f7"/><path d="M-72-2V-14H-54V-2ZM-50-2V-22L-42-28-34-22V-2ZM-22-2V-12Q-12-20-2-12V-2H6V-12Q16-20 26-12V-2Z" fill="#dfe2ea"/><path d="M-18-12H24V-9H-18Z" fill="#c3c7d0"/><path d="M28-2V-26H58V-2Z" fill="#c3c7d0"/><path d="M26-26 43-39 60-26Z" fill="#8b90a0"/><path d="M52-26V-44H58V-26ZM51-44 55-52 59-44Z" fill="#8b90a0"/><path d="M64-2V-34H74V-2ZM63-34 69-44 75-34Z" fill="#c3c7d0"/><path d="M34-20H40V-14H34ZM44-20H50V-14H44ZM67-26H71V-20H67Z" fill="white"/>'
  },
  rules:{
    lauf:{half:90}
  }
});
motif('Moritzberg',{
  things:{
    moritzberg:'<path d="M-86 1Q-54-24-22-34 0-40 22-34 54-24 86 1Z" fill="#dfe2ea"/><path d="M-6-36V-56H0V-36Z" fill="#8b90a0"/><path d="M-8-56H2L-3-59Z" fill="#c3c7d0"/><path d="M8-34V-42L14-46 20-42V-34Z" fill="#c3c7d0"/><path d="M14-46V-50" fill="none" stroke="#8b90a0" stroke-width="1.2" stroke-linecap="round"/><path d="M-44-16-40-26-36-16ZM-28-24-24-35-20-24ZM34-22 38-32 42-22ZM50-14 54-23 58-14Z" fill="#c3c7d0"/>'
  },
  rules:{
    moritzberg:{half:88}
  }
});
motif('Nürnberg',{
  things:{
    nuernberg:'<path d="M-92 1Q-74-18-56-22H-14Q0-20 12-10V1Z" fill="#dfe2ea"/><path d="M-72-20V-38H-42V-20Z" fill="#c3c7d0"/><path d="M-74-38-57-46-40-38Z" fill="#8b90a0"/><path d="M-40-22V-50H-31V-22Z" fill="#8b90a0"/><path d="M-42-50-35.5-56-29-50Z" fill="#c3c7d0"/><path d="M-26-20V-36H-6V-20Z" fill="#c3c7d0"/><path d="M-24-36-16-44-8-36Z" fill="#8b90a0"/><path d="M-2 1V-24L6-32 14-24V1ZM16 1V-28H24V1ZM26 1V-28H34V1Z" fill="#dfe2ea"/><path d="M16-28 20-44 24-28ZM26-28 30-44 34-28Z" fill="#c3c7d0"/><path d="M40 1V-22L50-34 60-22V1Z" fill="#c3c7d0"/><path d="M74 1V-57H77V1Z" fill="#8b90a0"/><ellipse cx="75.5" cy="-42" rx="6" ry="9" fill="#c3c7d0"/><path d="M-64-32H-58V-27H-64ZM-52-32H-46V-27H-52ZM-37-44H-34V-39H-37ZM47-22H53V-16H47Z" fill="white"/>'
  },
  rules:{
    nuernberg:{half:96}
  }
});
// Franconian village Rollhofen (Neunkirchen am Sand): brewery, factory, roundabout and the Gemeindezentrum with its slender spire & fire-station wing.
motif('Rollhofen',{
  things:{
    rollhofen:'<path d="M-96 1V-20H-74V-12H-62V1Z" fill="#dfe2ea"/><path d="M-98-20-85-31-72-20Z" fill="#c3c7d0"/><path d="M-76-20V-40H-70V-20Z" fill="#8b90a0"/><path d="M-60 1V-22L-46-30V-22L-32-30V1Z" fill="#c3c7d0"/><ellipse cx="-16" cy="-3" rx="13" ry="3.5" fill="none" stroke="#8b90a0" stroke-width="2"/><ellipse cx="-16" cy="-3" rx="5.5" ry="1.8" fill="#a9cdb8"/><path d="M-16-4V-12" fill="none" stroke="#8b90a0" stroke-width="1.6"/><circle cx="-16" cy="-14" r="3" fill="#a9cdb8"/><path d="M2 1V-18H56V1Z" fill="#dfe2ea"/><path d="M0-18 12-32H34L44-18Z" fill="#efd2d9"/><path d="M38-18 46-26H62L66-18Z" fill="#efd2d9"/><path d="M14-31V-42H22V-31Z" fill="#8b90a0"/><circle cx="18" cy="-38" r="2.2" fill="white"/><path d="M13-42 18-59 23-42Z" fill="#a9cdb8"/><path d="M18-59V-61" fill="none" stroke="#8b90a0" stroke-width="1.2"/><path d="M56 1V-14H82V1Z" fill="#dfe2ea"/><path d="M54-14 58-22H80L84-14Z" fill="#efd2d9"/><rect x="64" y="-9" width="10" height="10" fill="#efd2d9"/><path d="M62-22V-28M59-27 65-27" fill="none" stroke="#8b90a0" stroke-width="1.4"/><path d="M82 1V-14L90-22 98-14V1Z" fill="#c3c7d0"/>'
  },
  rules:{
    rollhofen:{half:100}
  }
});
motif('Festung Rothenberg',{
  things:{
    rothenberg:'<path d="M-92 1Q-64-12-40-26-26-34-16-36H22Q36-34 54-20 72-8 92 1Z" fill="#dfe2ea"/><path d="M-22-35V-46H22V-35Z" fill="#c3c7d0"/><path d="M-26-35-22-43H-18V-35ZM22-43 27-35H22Z" fill="#c3c7d0"/><path d="M-14-46V-50H-8V-46ZM-2-46V-53H6V-46ZM12-46V-49H18V-46Z" fill="#8b90a0"/><path d="M-14-41H-10V-38H-14ZM-2-41H4V-38H-2ZM10-41H14V-38H10Z" fill="white"/><path d="M2-53V-58" fill="none" stroke="#8b90a0" stroke-width="1.2" stroke-linecap="round"/><path d="M2-58 9-56 2-54Z" fill="#c3c7d0"/>'
  },
  rules:{
    rothenberg:{half:94}
  }
});
motif('Schnaittach',{
  things:{
    schnaittach:'<path d="M-82 1Q-50-16-20-22 14-26 48-16 68-10 82 1Z" fill="#dfe2ea"/><path d="M-64 1V-16L-54-25-44-16V1ZM-42 1V-19L-32-28-22-19V1ZM-14 1V-20H8V1ZM12 1V-18L24-27 36-18V1ZM38 1V-14L48-22 58-14V1Z" fill="#c3c7d0"/><path d="M-6-20V-44H4V-20Z" fill="#c3c7d0"/><path d="M-7-44Q-7-50-1-52 5-50 5-44Z" fill="#8b90a0"/><path d="M-1-52V-58" fill="none" stroke="#8b90a0" stroke-width="1.3" stroke-linecap="round"/><path d="M-57-12H-51V-7H-57ZM-35-14H-29V-9H-35ZM-3-36H1V-30H-3ZM21-13H27V-8H21ZM45-10H51V-5H45Z" fill="white"/>'
  },
  rules:{
    schnaittach:{half:84}
  }
});
motif("Addis Abeba",{
  things:{
    skyAddisAbeba:"<path d=\"M-92 1Q-64-28-28-24 14-20 56-30 78-22 92 1Z\" fill=\"#dfe2ea\"/><path d=\"M-66 1V-24H-34V1ZM-58-24Q-50-38-42-24Z\" fill=\"#c3c7d0\"/><path d=\"M-12 1V-48H8V1ZM-8-48V-54H4V-48Z\" fill=\"#8b90a0\"/><path d=\"M26 1V-34H44V1ZM50 1V-28H70V1Z\" fill=\"#c3c7d0\"/><path d=\"M-6-40h8M-6-32h8M-6-24h8\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyAddisAbeba:{half:94}
  }
});
motif("Agra",{
  things:{
    skyAgra:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-64-2V-42H-58V-2ZM-44-2V-36H-40V-2ZM40-2V-36H44V-2ZM58-2V-42H64V-2Z\" fill=\"#c3c7d0\"/><path d=\"M-36-2V-24H36V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-18-24Q-18-48 0-52 18-48 18-24Z\" fill=\"#c3c7d0\"/><path d=\"M0-52V-58\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><path d=\"M-8-2V-16Q0-22 8-16V-2Z\" fill=\"white\"/>"
  },
  rules:{
    skyAgra:{half:92}
  }
});
motif("Amsterdam",{
  things:{
    skyAmsterdam:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-78-2V-30H-62V-2ZM-60-2V-34H-44V-2ZM-42-2V-28H-26V-2ZM10-2V-32H26V-2ZM28-2V-36H44V-2ZM46-2V-28H62V-2ZM64-2V-24H80V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-78-30-74-30V-34H-66V-30H-62Z\" fill=\"#c3c7d0\"/><path d=\"M-60-34Q-52-42-44-34Z\" fill=\"#c3c7d0\"/><path d=\"M-42-28-34-36-26-28Z\" fill=\"#c3c7d0\"/><path d=\"M-16-2V-40H-4V-2Z\" fill=\"#c3c7d0\"/><path d=\"M-14-40V-50H-6V-40ZM-12-50-10-57-8-50Z\" fill=\"#8b90a0\"/><path d=\"M10-32 14-36H22L26-32ZM28-36 36-44 44-36ZM46-28Q54-35 62-28Z\" fill=\"#c3c7d0\"/><path d=\"M-73-22h4v5h-4ZM-55-24h4v5h-4ZM-37-20h4v5h-4ZM16-22h4v5h-4ZM34-26h4v5h-4ZM52-20h4v5h-4Z\" fill=\"white\"/>"
  },
  rules:{
    skyAmsterdam:{half:92}
  }
});
motif("Athen",{
  things:{
    skyAthen:"<path d=\"M-90 1Q-66-16-42-26H26Q56-22 90 1Z\" fill=\"#dfe2ea\"/><path d=\"M-38-26H24V-30H-38Z\" fill=\"#c3c7d0\"/><path d=\"M-34-30V-44H-30V-30ZM-24-30V-44H-20V-30ZM-14-30V-44H-10V-30ZM-4-30V-44H0V-30ZM6-30V-44H10V-30ZM16-30V-44H20V-30Z\" fill=\"#8b90a0\"/><path d=\"M-38-44 24-44 -7-54Z\" fill=\"#c3c7d0\"/><path d=\"M-78 1V-12H-56V1ZM46 1V-14H66V1ZM68 1V-10H84V1Z\" fill=\"#c3c7d0\"/><path d=\"M-72-8h4v4h-4ZM52-10h4v4h-4Z\" fill=\"white\"/>"
  },
  rules:{
    skyAthen:{half:92}
  }
});
motif("Auckland",{
  things:{
    skyAuckland:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-86-3-62-22-38-3Z\" fill=\"#dfe2ea\"/><path d=\"M-24-3V-32H-8V-3Z\" fill=\"#dfe2ea\"/><path d=\"M8-3 12-58 16-3Z\" fill=\"#8b90a0\"/><path d=\"M4-42H20V-36H4Z\" fill=\"#c3c7d0\"/><path d=\"M32-3V-36H48V-3Z\" fill=\"#dfe2ea\"/><path d=\"M54-3Q70-22 86-3\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2.4\"/>"
  },
  rules:{
    skyAuckland:{half:92}
  }
});
motif("Austin",{
  things:{
    skyAustin:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-82-2V-20H-44V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-74-20Q-63-42-52-20Z\" fill=\"#c3c7d0\"/><path d=\"M-63-39V-47\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><path d=\"M-32-2V-36H-16V-2ZM-10-2V-44L-4-56 2-50 8-56 14-44V-2Z\" fill=\"#c3c7d0\"/><path d=\"M20-2V-48H36V-2ZM42-2V-34H58V-2Z\" fill=\"#dfe2ea\"/><path d=\"M62-2Q74-14 86-2\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><path d=\"M-4-38h12M-4-30h12M24-40h8M24-32h8\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyAustin:{half:92}
  }
});
motif("Bangkok",{
  things:{
    skyBangkok:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-74-2-64-26-54-2ZM-58-2-46-48-34-2ZM-38-2-28-26-18-2Z\" fill=\"#c3c7d0\"/><path d=\"M8-2V-52H26V-38H20V-32H26V-20H20V-14H26V-2Z\" fill=\"#8b90a0\"/><path d=\"M36-2V-40H52V-2ZM58-2V-34H76V-2Z\" fill=\"#dfe2ea\"/><path d=\"M12-46h8M12-26h6M40-32h8M62-26h10\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyBangkok:{half:92}
  }
});
motif("Barcelona",{
  things:{
    skyBarcelona:"<path d=\"M-84 1V-20H-56V1ZM40 1V-22H68V1Z\" fill=\"#dfe2ea\"/><path d=\"M-34 1V-26H16V1Z\" fill=\"#dfe2ea\"/><path d=\"M-32-26-28-54-24-26ZM-20-26-16-58-12-26ZM-6-26-2-58 2-26ZM6-26 10-54 14-26Z\" fill=\"#c3c7d0\"/><path d=\"M-12-26-9-46-6-26ZM0-26 3-46 6-26Z\" fill=\"#8b90a0\"/><path d=\"M52 1V-36Q52-52 62-52 72-52 72-36V1Z\" fill=\"#c3c7d0\"/><path d=\"M56-40h12M55-32h14M55-24h14M55-16h14\" stroke=\"white\" stroke-width=\"1.2\"/>"
  },
  rules:{
    skyBarcelona:{half:86}
  }
});
motif("Berlin",{
  things:{
    skyBerlin:"<path d=\"M-86 1V-22H-50V1Z\" fill=\"#dfe2ea\"/><path d=\"M-74-22Q-68-36-62-22Z\" fill=\"#c3c7d0\"/><path d=\"M-40 1V-24H-6V1Z\" fill=\"#c3c7d0\"/><path d=\"M-36-24V-28H-10V-24ZM-34-18V1H-30V-18ZM-26-18V1H-22V-18ZM-18-18V1H-14V-18Z\" fill=\"white\"/><path d=\"M-28-28-23-33-18-28Z\" fill=\"#8b90a0\"/><path d=\"M22 1 25-44 28 1Z\" fill=\"#c3c7d0\"/><circle cx=\"25\" cy=\"-37\" r=\"6\" fill=\"#8b90a0\"/><path d=\"M25-43V-58\" stroke=\"#8b90a0\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><path d=\"M46 1V-28H64V1ZM68 1V-34H84V1Z\" fill=\"#dfe2ea\"/><path d=\"M52-22h6v4h-6ZM73-26h6v4h-6Z\" fill=\"white\"/>"
  },
  rules:{
    skyBerlin:{half:88}
  }
});
motif("Bern",{
  things:{
    skyBern:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-78-2V-22H-52V-2ZM-48-2V-26H-22V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-40-26Q-35-38-30-26Z\" fill=\"#8b90a0\"/><path d=\"M-12-2V-36H4V-2Z\" fill=\"#c3c7d0\"/><path d=\"M-14-36-4-46 6-36Z\" fill=\"#8b90a0\"/><circle cx=\"-4\" cy=\"-26\" r=\"3.5\" fill=\"white\"/><path d=\"M18-2V-24H44V-2Z\" fill=\"#dfe2ea\"/><path d=\"M26-24V-46H34V-24ZM25-46 30-57 35-46Z\" fill=\"#c3c7d0\"/><path d=\"M52-2V-18L64-26 76-18V-2Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skyBern:{half:92}
  }
});
motif("Bilbao",{
  things:{
    skyBilbao:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-78-2Q-66-32-48-24-36-40-18-28-4-42 14-26 26-34 38-2Z\" fill=\"#dfe2ea\"/><path d=\"M-64-2Q-52-26-36-18-22-34-6-20 8-30 22-2Z\" fill=\"#c3c7d0\"/><path d=\"M-44-16Q-30-24-16-14M-12-18Q2-24 16-12\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/><path d=\"M50-2V-52L62-56 72-52V-2Z\" fill=\"#c3c7d0\"/><path d=\"M55-46h12M55-38h12M55-30h12M55-22h12\" stroke=\"white\" stroke-width=\"1.2\"/>"
  },
  rules:{
    skyBilbao:{half:92}
  }
});
motif("Bogotá",{
  things:{
    skyBogota:"<path d=\"M-92 1-60-38-28-44 12-34 52-42 92 1Z\" fill=\"#dfe2ea\"/><path d=\"M-32-44V-52H-24V-44ZM-33-52-28-57-23-52Z\" fill=\"#8b90a0\"/><path d=\"M-54 1V-28H-38V1ZM-18 1V-54H-4V1ZM4 1V-42H20V1ZM26 1V-34H42V1ZM48 1V-24H66V1Z\" fill=\"#c3c7d0\"/><path d=\"M-14-46h6M-14-38h6M-14-30h6M-14-22h6M8-34h8M8-26h8\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyBogota:{half:94}
  }
});
motif("Boston",{
  things:{
    skyBoston:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-82-2V-22H-54V-2ZM-44-2V-46H-28V-2ZM-36-46V-58\" fill=\"#dfe2ea\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><path d=\"M-22-2V-52H-4V-2Z\" fill=\"#c3c7d0\"/><path d=\"M-18-44h10M-18-36h10M-18-28h10M-18-20h10\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/><path d=\"M12-10H88\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><path d=\"M36-2 46-48 56-2ZM64-2 72-42 80-2Z\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\"/>"
  },
  rules:{
    skyBoston:{half:92}
  }
});
motif("Brisbane",{
  things:{
    skyBrisbane:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-84-3Q-56-34-28-3M-84-10H-28\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><path d=\"M-16-3V-38H0V-3ZM6-3V-52H22V-3ZM28-3V-44H44V-3ZM50-3V-34H66V-3Z\" fill=\"#c3c7d0\"/><path d=\"M10-44h8M10-36h8M10-28h8M32-36h8\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyBrisbane:{half:92}
  }
});
motif("Brüssel",{
  things:{
    skyBruessel:"<path d=\"M-82 1V-22L-72-30-62-22V1ZM-60 1V-26H-30V1Z\" fill=\"#dfe2ea\"/><path d=\"M-48-26V-52H-42V-26ZM-49-52-45-58-41-52Z\" fill=\"#8b90a0\"/><path d=\"M24 1V-20M24-20 8-34M24-20 40-34M8-34 24-48 40-34M8-34 40-34M24-20V-48M8-34 8-14M40-34 40-14\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\"/><circle cx=\"24\" cy=\"-48\" r=\"4.5\" fill=\"#c3c7d0\"/><circle cx=\"8\" cy=\"-34\" r=\"4.5\" fill=\"#c3c7d0\"/><circle cx=\"40\" cy=\"-34\" r=\"4.5\" fill=\"#c3c7d0\"/><circle cx=\"24\" cy=\"-34\" r=\"4.5\" fill=\"#dfe2ea\"/><circle cx=\"24\" cy=\"-20\" r=\"4.5\" fill=\"#c3c7d0\"/><circle cx=\"8\" cy=\"-14\" r=\"4\" fill=\"#c3c7d0\"/><circle cx=\"40\" cy=\"-14\" r=\"4\" fill=\"#c3c7d0\"/><path d=\"M56 1V-26H82V1Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skyBruessel:{half:86}
  }
});
motif("Budapest",{
  things:{
    skyBudapest:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-82-2V-18H-20V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-64-18Q-51-48-38-18Z\" fill=\"#c3c7d0\"/><path d=\"M-51-44V-54M-74-18V-32M-28-18V-32\" stroke=\"#8b90a0\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path d=\"M-12-2V-10H84V-2Z\" fill=\"#dfe2ea\"/><path d=\"M12-2V-30H18V-2ZM58-2V-30H64V-2Z\" fill=\"#c3c7d0\"/><path d=\"M-10-10Q15-26 15-26Q38-8 61-26Q72-18 84-10\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.5\"/>"
  },
  rules:{
    skyBudapest:{half:92}
  }
});
motif("Buenos Aires",{
  things:{
    skyBuenosAires:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-82-2V-22H-42V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-70-22Q-62-38-54-22Z\" fill=\"#c3c7d0\"/><path d=\"M-16-2-13-54-10-58-7-54-4-2Z\" fill=\"#c3c7d0\"/><path d=\"M10-2V-36H26V-2ZM30-2V-44H44V-2Z\" fill=\"#dfe2ea\"/><path d=\"M52-2 78-38\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.4\"/><path d=\"M52-8H88M78-38 86-8M78-38 72-8\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyBuenosAires:{half:92}
  }
});
motif("Bukarest",{
  things:{
    skyBukarest:"<path d=\"M-84 1V-20H-56V-30H-22V-40H22V-30H56V-20H84V1Z\" fill=\"#dfe2ea\"/><path d=\"M-24-40H24V-44H-24ZM-56-30H56V-26H-56Z\" fill=\"#c3c7d0\"/><path d=\"M-44-16h6v6h-6ZM-26-22h6v6h-6ZM-8-32h6v6h-6ZM8-32h6v6h-6ZM24-22h6v6h-6ZM42-16h6v6h-6Z\" fill=\"white\"/><path d=\"M-76-34V-20H-64V-34Z\" fill=\"#c3c7d0\"/><path d=\"M-72-20V-28H-68V-20Z\" fill=\"white\"/>"
  },
  rules:{
    skyBukarest:{half:86}
  }
});
motif("Casablanca",{
  things:{
    skyCasablanca:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-78-3V-22H-16V-3Z\" fill=\"#dfe2ea\"/><path d=\"M-56-22V-56H-44V-22ZM-54-56H-46V-59H-54Z\" fill=\"#8b90a0\"/><path d=\"M16-3V-44H30V-3ZM36-3V-44H50V-3ZM58-3V-26H78V-3Z\" fill=\"#c3c7d0\"/><path d=\"M20-36h6M40-36h6M20-28h6M40-28h6\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyCasablanca:{half:92}
  }
});
motif("Chicago",{
  things:{
    skyChicago:"<path d=\"M-84 1V-28H-72V-40H-60V-50H-48V-40H-38V1Z\" fill=\"#c3c7d0\"/><path d=\"M-57-50V-59M-51-50V-59\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><path d=\"M-26 1-20-48H-6L0 1Z\" fill=\"#8b90a0\"/><path d=\"M-22-10-4-26M-4-10-22-26M-20-26-6-42M-6-26-20-42\" fill=\"none\" stroke=\"white\" stroke-width=\"1.2\"/><path d=\"M-16-48V-57M-10-48V-57\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.3\"/><path d=\"M14 1Q14-14 28-14T42 1Q34-4 28-4T14 1Z\" fill=\"#c3c7d0\"/><path d=\"M50 1V-36H66V1ZM70 1V-28H86V1Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skyChicago:{half:88}
  }
});
motif("Chongqing",{
  things:{
    skyChongqing:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-84-3V-24H-68V-3ZM-62-3V-36H-46V-3Z\" fill=\"#dfe2ea\"/><path d=\"M-34-3Q-32-28-26-48H-20Q-26-28-28-3ZM-14-3Q-12-28-6-52H0Q-6-28-8-3ZM6-3Q8-28 14-52H20Q14-28 12-3ZM26-3Q28-28 34-48H40Q34-28 32-3Z\" fill=\"#c3c7d0\"/><path d=\"M-26-42H38V-37H-26Z\" fill=\"#8b90a0\"/><path d=\"M54-3V-38H70V-3ZM74-3V-28H86V-3Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skyChongqing:{half:92}
  }
});
motif("Dakar",{
  things:{
    skyDakar:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-86-3Q-60-28-36-28-12-28 12-3Z\" fill=\"#dfe2ea\"/><path d=\"M-42-28-36-52-28-46-32-28Z\" fill=\"#8b90a0\"/><path d=\"M26-3V-26H48V-3ZM58-3V-36H66V-3ZM56-36H68L62-42Z\" fill=\"#c3c7d0\"/><path d=\"M32-18h8v5h-8Z\" fill=\"white\"/>"
  },
  rules:{
    skyDakar:{half:92}
  }
});
motif("Dallas",{
  things:{
    skyDallas:"<path d=\"M-84 1V-30H-66V1ZM-60 1V-48H-44V1Z\" fill=\"#dfe2ea\"/><path d=\"M-36 1V-54H-18V1Z\" fill=\"#c3c7d0\"/><path d=\"M-32-48h10M-32-40h10M-32-32h10M-32-24h10\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/><path d=\"M-6 1V-38H12V1Z\" fill=\"#dfe2ea\"/><path d=\"M40 1V-42H46V1Z\" fill=\"#c3c7d0\"/><circle cx=\"43\" cy=\"-47\" r=\"9\" fill=\"#8b90a0\"/><circle cx=\"43\" cy=\"-47\" r=\"6\" fill=\"none\" stroke=\"white\" stroke-width=\"1.2\"/><path d=\"M62 1V-34H82V1Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skyDallas:{half:86}
  }
});
motif("Dresden",{
  things:{
    skyDresden:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-78-2V-22H-48V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-40-2V-24H-10V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-36-24Q-25-50-14-24Z\" fill=\"#c3c7d0\"/><path d=\"M-27-46V-55H-23V-46Z\" fill=\"#8b90a0\"/><path d=\"M4-2V-28H24V-2Z\" fill=\"#dfe2ea\"/><path d=\"M10-28V-48H18V-28ZM12-48 14-56 16-48Z\" fill=\"#c3c7d0\"/><path d=\"M36-2V-22Q54-34 72-22V-2Z\" fill=\"#c3c7d0\"/><path d=\"M46-14h16v6H46Z\" fill=\"white\"/>"
  },
  rules:{
    skyDresden:{half:92}
  }
});
motif("Dubai",{
  things:{
    skyDubai:"<path d=\"M-82 1V-32H-66V1ZM-60 1V-42H-44V1Z\" fill=\"#dfe2ea\"/><path d=\"M-20 1V-20H-16V-34H-12V-46H-8V-54H-4V-59H0V-54H4V-46H8V-34H12V-20H16V1Z\" fill=\"#8b90a0\"/><path d=\"M36 1V-42Q58-34 58 1Z\" fill=\"#c3c7d0\"/><path d=\"M36-42V-50\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><path d=\"M68 1V-36H84V1Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skyDubai:{half:86}
  }
});
motif("Dublin",{
  things:{
    skyDublin:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-78-2V-22H-34V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-64-22Q-56-34-48-22Z\" fill=\"#c3c7d0\"/><path d=\"M-26-2Q-4-20 18-2Z\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.2\"/><path d=\"M-26-2H18\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><path d=\"M34-2 36-58 38-2Z\" fill=\"#8b90a0\"/><path d=\"M48-2V-26H82V-2Z\" fill=\"#dfe2ea\"/><path d=\"M54-20h6v5h-6ZM68-20h6v5h-6Z\" fill=\"white\"/>"
  },
  rules:{
    skyDublin:{half:92}
  }
});
motif("Edinburgh",{
  things:{
    skyEdinburgh:"<path d=\"M-90 1Q-66-26-44-32H-8Q10-24 24 1Z\" fill=\"#dfe2ea\"/><path d=\"M-42-32V-46H-12V-32ZM-38-46V-54H-28V-46ZM-22-46V-51H-14V-46Z\" fill=\"#c3c7d0\"/><path d=\"M30 1V-22H48V1Z\" fill=\"#dfe2ea\"/><path d=\"M54 1 60-52 66 1Z\" fill=\"#8b90a0\"/><path d=\"M70 1V-24L78-32 86-24V1Z\" fill=\"#dfe2ea\"/><path d=\"M-34-42h4v4h-4ZM-20-40h4v4h-4Z\" fill=\"white\"/>"
  },
  rules:{
    skyEdinburgh:{half:92}
  }
});
motif("Florenz",{
  things:{
    skyFlorenz:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-82-2V-16H-46V-2Z\" fill=\"#c3c7d0\"/><path d=\"M-76-2V-9Q-70-14-64-9V-2ZM-60-2V-9Q-54-14-48-9V-2Z\" fill=\"white\"/><path d=\"M-34-2V-24H14V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-26-24Q-10-54 6-24Z\" fill=\"#c3c7d0\"/><path d=\"M-12-49V-56H-8V-49Z\" fill=\"#8b90a0\"/><path d=\"M18-2V-46H28V-2Z\" fill=\"#c3c7d0\"/><path d=\"M44-2V-28H68V-2Z\" fill=\"#dfe2ea\"/><path d=\"M52-28V-50H60V-28ZM50-50H62V-47H50Z\" fill=\"#8b90a0\"/>"
  },
  rules:{
    skyFlorenz:{half:92}
  }
});
motif("Frankfurt",{
  things:{
    skyFrankfurt:"<path d=\"M-84 1V-24H-64V1ZM-60 1V-42H-42V1Z\" fill=\"#dfe2ea\"/><path d=\"M-36 1V-48L-26-58-16-48V1Z\" fill=\"#c3c7d0\"/><path d=\"M-10 1V-52L4-56V1Z\" fill=\"#8b90a0\"/><path d=\"M10 1V-44H26V1Z\" fill=\"#dfe2ea\"/><path d=\"M32 1V-46L44-52V1ZM46 1V-48L58-42V1Z\" fill=\"#c3c7d0\"/><path d=\"M64 1V-30H84V1Z\" fill=\"#dfe2ea\"/><path d=\"M-30-42h8M-30-34h8M-30-26h8M-4-44h4M-4-36h4M-4-28h4M14-36h8M14-28h8\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyFrankfurt:{half:88}
  }
});
motif("Genf",{
  things:{
    skyGenf:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-78-3V-22H-44V-3Z\" fill=\"#dfe2ea\"/><path d=\"M-68-22V-36H-62V-22ZM-58-22V-36H-52V-22ZM-65-36-62-44-59-36Z\" fill=\"#c3c7d0\"/><path d=\"M10-3Q12-34 14-56Q16-34 18-3Z\" fill=\"#cfd8f7\"/><path d=\"M14-56Q6-48 4-36M14-56Q22-48 24-36\" fill=\"none\" stroke=\"#dfe2ea\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M44-3V-20H82V-3Z\" fill=\"#dfe2ea\"/><path d=\"M52-14h6v4h-6ZM66-14h6v4h-6Z\" fill=\"white\"/>"
  },
  rules:{
    skyGenf:{half:92}
  }
});
motif("Guangzhou",{
  things:{
    skyGuangzhou:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-78-2V-36H-62V-2ZM-54-2V-48H-38V-2ZM-32-2V-44H-16V-2Z\" fill=\"#dfe2ea\"/><path d=\"M8-2Q16-24 12-46H22Q18-24 26-2Z\" fill=\"#c3c7d0\"/><path d=\"M17-46V-59\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\"/><path d=\"M44-2V-46H60V-2ZM66-2V-34H82V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-50-40h8M-28-36h8M48-38h8\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyGuangzhou:{half:92}
  }
});
motif("Hamburg",{
  things:{
    skyHamburg:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-82-2V-20H-24V-2Z\" fill=\"#c3c7d0\"/><path d=\"M-82-20V-34Q-68-42-53-32-38-24-24-38V-20Z\" fill=\"#dfe2ea\"/><path d=\"M-74-28h42M-74-24h42\" stroke=\"white\" stroke-width=\"1.1\"/><path d=\"M-6-2V-24H14V-2Z\" fill=\"#dfe2ea\"/><path d=\"M0-24V-46H8V-24ZM-2-46Q4-56 10-46Z\" fill=\"#8b90a0\"/><path d=\"M4-54V-58\" stroke=\"#8b90a0\" stroke-width=\"1.3\"/><path d=\"M32-2V-34M32-26 56-36M44-2V-28M44-22 68-30\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M66-2V-18H84V-2Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skyHamburg:{half:92}
  }
});
motif("Hanoi",{
  things:{
    skyHanoi:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-74-3V-14H-68V-3ZM-82-14H-60L-71-24Z\" fill=\"#8b90a0\"/><path d=\"M-36-3V-16H-12V-3ZM-38-16H-10L-24-24ZM-34-24H-14L-24-31Z\" fill=\"#c3c7d0\"/><path d=\"M12-3V-36H28V-3ZM36-3V-52L46-56 56-52V-3ZM64-3V-30H82V-3Z\" fill=\"#dfe2ea\"/><path d=\"M40-44h12M40-36h12M40-28h12\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyHanoi:{half:92}
  }
});
motif("Havanna",{
  things:{
    skyHavanna:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-86-3H40V-7H-86Z\" fill=\"#c3c7d0\"/><path d=\"M-76-7V-24H-18V-7Z\" fill=\"#dfe2ea\"/><path d=\"M-60-24Q-47-50-34-24Z\" fill=\"#c3c7d0\"/><path d=\"M-49-47V-54H-45V-47Z\" fill=\"#8b90a0\"/><path d=\"M-8-7V-22H26V-7Z\" fill=\"#dfe2ea\"/><path d=\"M54-3V-22H82V-3ZM64-22V-48H72V-22ZM62-48H74L68-55Z\" fill=\"#8b90a0\"/>"
  },
  rules:{
    skyHavanna:{half:92}
  }
});
motif("Helsinki",{
  things:{
    skyHelsinki:"<path d=\"M-84 1V-10H84V1Z\" fill=\"#dfe2ea\"/><path d=\"M-44-10V-30H24V-10Z\" fill=\"#dfe2ea\"/><path d=\"M-24-30Q-10-50 4-30Z\" fill=\"#c3c7d0\"/><path d=\"M-40-30Q-34-40-28-30ZM8-30Q14-40 20-30Z\" fill=\"#c3c7d0\"/><path d=\"M-10-48V-55\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><path d=\"M-34-10V-24M-24-10V-24M-14-10V-24M-4-10V-24M6-10V-24M16-10V-24\" stroke=\"white\" stroke-width=\"1.8\"/><path d=\"M42-10V-28H74V-10Z\" fill=\"#c3c7d0\"/><path d=\"M52-28Q58-38 64-28Z\" fill=\"#8b90a0\"/>"
  },
  rules:{
    skyHelsinki:{half:86}
  }
});
motif("Hongkong",{
  things:{
    skyHongkong:"<path d=\"M-92 1Q-64-30-34-26-8-22 14 1Z\" fill=\"#dfe2ea\"/><path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-56-2V-44H-40V-2Z\" fill=\"#c3c7d0\"/><path d=\"M-24-2V-52L-8-42V-2Z\" fill=\"#8b90a0\"/><path d=\"M-24-12-8-28M-24-28-8-12M-24-28-8-42M-24-42-8-28\" fill=\"none\" stroke=\"white\" stroke-width=\"1.2\"/><path d=\"M-16-52V-58\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.3\"/><path d=\"M8-2V-54H26V-2ZM34-2V-40H50V-2ZM56-2V-48H72V-2Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    skyHongkong:{half:94}
  }
});
motif("Honolulu",{
  things:{
    skyHonolulu:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-90-3-54-34-20-28 16-3Z\" fill=\"#dfe2ea\"/><path d=\"M-4-3V-36H12V-3ZM16-3V-44H30V-3ZM34-3V-32H48V-3Z\" fill=\"#c3c7d0\"/><path d=\"M64-3Q66-20 64-30M64-30Q54-35 50-27M64-30Q74-35 78-27M64-30Q58-24 55-20M64-30Q70-24 73-20\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path d=\"M20-36h6M20-28h6M0-28h8M0-20h8\" fill=\"none\" stroke=\"white\" stroke-width=\"1.2\"/>"
  },
  rules:{
    skyHonolulu:{half:92}
  }
});
motif("Innsbruck",{
  things:{
    skyInnsbruck:"<path d=\"M-92 1-62-42-38-28-10-56 18-30 46-48 92 1Z\" fill=\"#dfe2ea\"/><path d=\"M-10-56 2-42-6-43-12-38-18-44Z\" fill=\"white\"/><path d=\"M-54 1V-20H-38V1ZM-34 1V-24H-14V1ZM-8 1V-36H2V1ZM-10-36Q-3-45 4-36Z\" fill=\"#c3c7d0\"/><path d=\"M24 1V-18H44V1Z\" fill=\"#c3c7d0\"/><path d=\"M54 1Q66-22 76-44H84V1Z\" fill=\"#8b90a0\"/>"
  },
  rules:{
    skyInnsbruck:{half:94}
  }
});
motif("Istanbul",{
  things:{
    skyIstanbul:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-60-2V-22H10V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-46-22Q-25-48-4-22Z\" fill=\"#c3c7d0\"/><path d=\"M-64-2V-52H-60V-2ZM-54-2V-46H-50V-2ZM4-2V-46H8V-2ZM14-2V-52H18V-2Z\" fill=\"#8b90a0\"/><path d=\"M36-2V-38H48V-2ZM34-38 42-48 50-38Z\" fill=\"#c3c7d0\"/><path d=\"M62-2V-36H66V-2ZM82-2V-32H86V-2Z\" fill=\"#8b90a0\"/><path d=\"M54-12Q64-32 74-12Q80-28 90-12\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.4\"/>"
  },
  rules:{
    skyIstanbul:{half:92}
  }
});
motif("Johannesburg",{
  things:{
    skyJohannesburg:"<path d=\"M-80 1V-32H-64V1ZM-58 1V-46H-40V1Z\" fill=\"#dfe2ea\"/><path d=\"M-24 1V-56H-20V1ZM-28-42H-16V-36H-28Z\" fill=\"#8b90a0\"/><path d=\"M4 1V-44Q14-48 24-44V1Z\" fill=\"#c3c7d0\"/><path d=\"M8-38h12M8-30h12M8-22h12M8-14h12\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/><path d=\"M36 1V-50H54V1ZM60 1V-34H78V1Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skyJohannesburg:{half:82}
  }
});
motif("Kairo",{
  things:{
    skyKairo:"<path d=\"M-88 1-64-32-40 1Z\" fill=\"#dfe2ea\"/><path d=\"M-54 1-24-44 6 1Z\" fill=\"#c3c7d0\"/><path d=\"M-4 1 16-26 36 1Z\" fill=\"#dfe2ea\"/><path d=\"M56 1V-48Q60-54 64-48V1Z\" fill=\"#8b90a0\"/><path d=\"M52-44H68V-40H52Z\" fill=\"#c3c7d0\"/><path d=\"M74 1V-18H88V1Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skyKairo:{half:90}
  }
});
motif("Kapstadt",{
  things:{
    skyKapstadt:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-88-2-64-36-52-24-36-46H38L58-22 72-32 88-2Z\" fill=\"#dfe2ea\"/><path d=\"M-36-46H38V-42H-36Z\" fill=\"#c3c7d0\"/><path d=\"M-44-2V-24H-28V-2ZM-22-2V-30H-8V-2ZM-2-2V-26H14V-2ZM20-2V-20H36V-2Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    skyKapstadt:{half:92}
  }
});
motif("Köln",{
  things:{
    skyKoeln:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-78-2V-20H-42V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-36-2V-28H12V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-34-28-26-58-18-28ZM-14-28-6-58 2-28Z\" fill=\"#c3c7d0\"/><path d=\"M-26-58-22-40M-6-58-2-40\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/><path d=\"M20-2Q34-20 48-2Q62-20 76-2\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2.2\"/><path d=\"M78-2V-56H81V-2Z\" fill=\"#8b90a0\"/><ellipse cx=\"79.5\" cy=\"-38\" rx=\"6\" ry=\"3\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    skyKoeln:{half:92}
  }
});
motif("Kopenhagen",{
  things:{
    skyKopenhagen:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-82-2V-24L-74-31-66-24V-2ZM-64-2V-28L-56-35-48-28V-2ZM-46-2V-24L-38-31-30-24V-2ZM-28-2V-26L-20-33-12-26V-2Z\" fill=\"#dfe2ea\"/><path d=\"M2-2V-36H16V-2Z\" fill=\"#c3c7d0\"/><path d=\"M36-2V-28H48V-2ZM38-28 42-56 46-28Z\" fill=\"#8b90a0\"/><path d=\"M38-34 46-38M39-42 45-46\" stroke=\"white\" stroke-width=\"1.2\"/><path d=\"M58-2V-22H84V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-77-18h6v5h-6ZM-59-20h6v5h-6ZM-41-18h6v5h-6Z\" fill=\"white\"/>"
  },
  rules:{
    skyKopenhagen:{half:92}
  }
});
motif("Krakau",{
  things:{
    skyKrakau:"<path d=\"M-86 1Q-64-16-42-18H-20Q-6-14 4 1Z\" fill=\"#dfe2ea\"/><path d=\"M-68-18V-34H-30V-18ZM-64-34V-44H-56V-34ZM-40-34V-42H-32V-34Z\" fill=\"#c3c7d0\"/><path d=\"M12 1V-24H52V1Z\" fill=\"#dfe2ea\"/><path d=\"M20-24V-54H28V-24ZM18-54 24-59 30-54ZM36-24V-44H44V-24ZM34-44Q40-50 46-44Z\" fill=\"#8b90a0\"/><path d=\"M58 1V-20H86V1Z\" fill=\"#c3c7d0\"/><path d=\"M64-14h6v5h-6ZM74-14h6v5h-6Z\" fill=\"white\"/>"
  },
  rules:{
    skyKrakau:{half:90}
  }
});
motif("Kuala Lumpur",{
  things:{
    skyKualaLumpur:"<path d=\"M-82 1V-28H-66V1Z\" fill=\"#dfe2ea\"/><path d=\"M-44 1V-42H-40V-48H-36V-42H-32V1ZM-38-48V-58\" fill=\"#c3c7d0\" stroke=\"#8b90a0\" stroke-width=\"1.3\"/><path d=\"M-16 1V-42H-12V-48H-8V-42H-4V1ZM-10-48V-58\" fill=\"#c3c7d0\" stroke=\"#8b90a0\" stroke-width=\"1.3\"/><path d=\"M-32-24H-16\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.4\"/><path d=\"M36 1V-58H40V1Z\" fill=\"#8b90a0\"/><path d=\"M30-42H46V-36H30Z\" fill=\"#c3c7d0\"/><path d=\"M60 1V-36H80V1Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skyKualaLumpur:{half:84}
  }
});
motif("Kyoto",{
  things:{
    skyKyoto:"<path d=\"M-92 1Q-64-24-30-22 10-20 52-26 76-18 92 1Z\" fill=\"#dfe2ea\"/><path d=\"M-68 1V-24M-44 1V-24M-74-24H-38M-70-18H-42\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M6 1V-12H34V1ZM0-12H40L34-18H6ZM4-18H36L31-24H9ZM8-24H32L28-30H12ZM12-30H28L24-36H16ZM15-36H25L20-44Z\" fill=\"#c3c7d0\"/><path d=\"M20-44V-56\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.5\"/>"
  },
  rules:{
    skyKyoto:{half:94}
  }
});
motif("Lagos",{
  things:{
    skyLagos:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-84-10H-8\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><path d=\"M-48-3V-46H-44V-3Z\" fill=\"#8b90a0\"/><path d=\"M-80-10-46-42-12-10\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.3\"/><path d=\"M6-3V-22Q22-30 38-22V-3Z\" fill=\"#dfe2ea\"/><path d=\"M46-3V-40H62V-3ZM68-3V-34H84V-3Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    skyLagos:{half:92}
  }
});
motif("Las Vegas",{
  things:{
    skyLasVegas:"<path d=\"M-84 1-58-34-32 1Z\" fill=\"#c3c7d0\"/><path d=\"M-58-34V-56\" fill=\"none\" stroke=\"#dfe2ea\" stroke-width=\"2\"/><path d=\"M-24 1V-30H-8V1Z\" fill=\"#dfe2ea\"/><path d=\"M4 1 8-44 12 1Z\" fill=\"#8b90a0\"/><path d=\"M2-42H14V-36H2ZM8-44V-58\" fill=\"#c3c7d0\" stroke=\"#8b90a0\" stroke-width=\"1.3\"/><circle cx=\"44\" cy=\"-24\" r=\"18\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><path d=\"M44-24V1M36 1 44-24 52 1M26-24H62M44-42V-6\" fill=\"none\" stroke=\"#dfe2ea\" stroke-width=\"1.1\"/><path d=\"M68 1V-32H84V1Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skyLasVegas:{half:86}
  }
});
motif("Lima",{
  things:{
    skyLima:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-90-3V-18H84Q88-10 90-3Z\" fill=\"#dfe2ea\"/><path d=\"M-74-18V-36H-46V-18ZM-70-36V-48H-64V-36ZM-56-36V-48H-50V-36Z\" fill=\"#c3c7d0\"/><path d=\"M-28-18V-46H-12V-18ZM-6-18V-52H12V-18ZM18-18V-42H34V-18ZM42-18V-36H64V-18Z\" fill=\"#c3c7d0\"/><path d=\"M-24-38h8M-2-44h10M-2-36h10M22-34h8\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyLima:{half:92}
  }
});
motif("Lissabon",{
  things:{
    skyLissabon:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-82-3V-24H-66V-3ZM-84-24H-64V-28H-84Z\" fill=\"#c3c7d0\"/><path d=\"M-50-3V-12H36V-3Z\" fill=\"#dfe2ea\"/><path d=\"M-36-3V-44H-32V-3ZM16-3V-44H20V-3Z\" fill=\"#8b90a0\"/><path d=\"M-54-12Q-34-42-34-42Q-8-14 18-42Q30-24 42-12\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.6\"/><path d=\"M56-3V-34H68V-3Z\" fill=\"#c3c7d0\"/><path d=\"M62-34V-48M54-44H70\" stroke=\"#8b90a0\" stroke-width=\"2\" stroke-linecap=\"round\"/>"
  },
  rules:{
    skyLissabon:{half:92}
  }
});
motif("London",{
  things:{
    skyLondon:"<path d=\"M-84 1V-38H-74V1ZM-85-38-79-54-73-38Z\" fill=\"#c3c7d0\"/><circle cx=\"-79\" cy=\"-32\" r=\"2.6\" fill=\"white\"/><circle cx=\"-42\" cy=\"-24\" r=\"19\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><path d=\"M-42-24V1M-50 1-42-24-34 1M-61-24H-23M-42-43V-5M-55-37-29-11M-55-11-29-37\" fill=\"none\" stroke=\"#dfe2ea\" stroke-width=\"1.1\"/><path d=\"M-8 1 2-58 12 1Z\" fill=\"#c3c7d0\"/><path d=\"M26 1V-34H36V1ZM25-34 31-42 37-34ZM66 1V-34H76V1ZM65-34 71-42 77-34Z\" fill=\"#8b90a0\"/><path d=\"M36-26H66M36-10H66M18-10 26-26M76-26 84-10\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/>"
  },
  rules:{
    skyLondon:{half:88}
  }
});
motif("Los Angeles",{
  things:{
    skyLosAngeles:"<path d=\"M-92 1Q-66-24-36-22-14-20 4 1Z\" fill=\"#dfe2ea\"/><path d=\"M-64-20V-32H-44V-20ZM-60-32Q-54-42-48-32Z\" fill=\"#c3c7d0\"/><path d=\"M-22 1V-36H-6V1ZM0 1V-48H4V-54H16V-48H20V1Z\" fill=\"#c3c7d0\"/><path d=\"M26 1V-42H42V1ZM48 1V-30H64V1Z\" fill=\"#dfe2ea\"/><path d=\"M74 1Q76-18 74-28M74-28Q65-33 61-25M74-28Q83-33 87-25\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path d=\"M4-42h12M4-34h12M4-26h12\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyLosAngeles:{half:94}
  }
});
motif("Luzern",{
  things:{
    skyLuzern:"<path d=\"M-92 1-64-38-42-26-14-52 14-28 42-44 92 1Z\" fill=\"#dfe2ea\"/><path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-56-2V-12H44V-2Z\" fill=\"#c3c7d0\"/><path d=\"M-58-12H46L42-17H-54Z\" fill=\"#8b90a0\"/><path d=\"M8-2V-30H24V-2Z\" fill=\"#8b90a0\"/><path d=\"M6-30 16-42 26-30Z\" fill=\"#c3c7d0\"/><path d=\"M-36-2V-8M-16-2V-8M2-2V-8M32-2V-8\" stroke=\"white\" stroke-width=\"1.4\"/>"
  },
  rules:{
    skyLuzern:{half:94}
  }
});
motif("Macau",{
  things:{
    skyMacau:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-76-2V-30H-56V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-24-2-28-20Q-28-46-12-54 4-46 4-20L0-2Z\" fill=\"#c3c7d0\"/><path d=\"M-24-26H0M-22-34H-2M-18-42H-6\" fill=\"none\" stroke=\"white\" stroke-width=\"1.2\"/><path d=\"M34-2 38-58 42-2Z\" fill=\"#8b90a0\"/><path d=\"M30-42H46V-37H30Z\" fill=\"#c3c7d0\"/><path d=\"M60-2V-34H82V-2Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skyMacau:{half:92}
  }
});
motif("Madrid",{
  things:{
    skyMadrid:"<path d=\"M-84 1V-24H-44V1Z\" fill=\"#dfe2ea\"/><path d=\"M-76-18h6v5h-6ZM-64-18h6v5h-6ZM-52-18h6v5h-6Z\" fill=\"white\"/><path d=\"M-30 1V-48H-18V1ZM-12 1V-54H0V1ZM6 1V-50H18V1ZM24 1V-46H36V1Z\" fill=\"#c3c7d0\"/><path d=\"M-26-42h4M-26-34h4M-8-46h4M-8-38h4M10-42h4M10-34h4M28-38h4M28-30h4\" stroke=\"white\" stroke-width=\"1.4\"/><path d=\"M50 1V-22H82V1Z\" fill=\"#8b90a0\"/><path d=\"M54-14V1H60V-14ZM64-16V1H70V-16ZM74-14V1H78V-14Z\" fill=\"white\"/>"
  },
  rules:{
    skyMadrid:{half:86}
  }
});
motif("Malmö",{
  things:{
    skyMalmoe:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-72-2V-22H-40V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-26-2-22-56-10-56-14-2Z\" fill=\"#c3c7d0\"/><path d=\"M-25-12-13-14M-24-22-12-24M-23-32-11-34M-22-42-10-44\" stroke=\"white\" stroke-width=\"1.4\"/><path d=\"M12-10H88\" stroke=\"#c3c7d0\" stroke-width=\"2.2\"/><path d=\"M36-2V-46H40V-2ZM64-2V-46H68V-2Z\" fill=\"#8b90a0\"/><path d=\"M16-10 38-42 52-10M52-10 66-42 84-10\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.2\"/>"
  },
  rules:{
    skyMalmoe:{half:92}
  }
});
motif("Marrakesch",{
  things:{
    skyMarrakesch:"<path d=\"M-92 1-62-28-30-22 10-32 50-20 92 1Z\" fill=\"#dfe2ea\" fill-opacity=\".6\"/><path d=\"M-80 1V-16H-28V1ZM16 1V-16H74V1Z\" fill=\"#dfe2ea\"/><path d=\"M-16 1V-50H0V1ZM-14-50H-2V-55H-14ZM-8-55V-59\" fill=\"#8b90a0\" stroke=\"#8b90a0\" stroke-width=\"1.3\"/><path d=\"M-74-16H-68V-20H-74ZM-60-16H-54V-20H-60ZM-46-16H-40V-20H-46ZM34-16H40V-20H34ZM50-16H56V-20H50Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    skyMarrakesch:{half:94}
  }
});
motif("Melbourne",{
  things:{
    skyMelbourne:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-82-2V-22H-42V-2ZM-70-22Q-62-36-54-22Z\" fill=\"#dfe2ea\"/><path d=\"M-26-2-18-24-10-2ZM-18-24V-56\" fill=\"#c3c7d0\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><path d=\"M10-2V-52H28V-2ZM34-2V-42H50V-2ZM56-2V-34H74V-2Z\" fill=\"#c3c7d0\"/><path d=\"M14-44h10M14-36h10M14-28h10\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyMelbourne:{half:92}
  }
});
motif("Mexiko-Stadt",{
  things:{
    skyMexikoStadt:"<path d=\"M-92 1-58-42-22 1Z\" fill=\"#dfe2ea\"/><path d=\"M-58-42-48-30-56-32-62-28-66-33Z\" fill=\"white\"/><path d=\"M-26 1V-38H-20V1ZM-30 1H-16V-5H-30ZM-27-38Q-23-46-19-38Z\" fill=\"#8b90a0\"/><path d=\"M4 1V-34H10V-44H24V-34H30V1ZM17-44V-58\" fill=\"#c3c7d0\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><path d=\"M40 1V-42H56V1ZM62 1V-32H80V1Z\" fill=\"#dfe2ea\"/><path d=\"M44-34h8M44-26h8M66-24h10\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyMexikoStadt:{half:94}
  }
});
motif("Miami",{
  things:{
    skyMiami:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-80-3V-24H-54V-3ZM-72-24V-30H-62V-24Z\" fill=\"#dfe2ea\"/><path d=\"M-44-3V-44H-28V-3ZM-22-3V-52L-14-56-6-52V-3ZM0-3V-46H16V-3ZM22-3V-38H38V-3Z\" fill=\"#c3c7d0\"/><path d=\"M56-3Q58-20 56-30M56-30Q47-35 43-27M56-30Q65-35 69-27M76-3Q78-18 76-26M76-26Q68-30 65-24M76-26Q84-30 87-24\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.7\" stroke-linecap=\"round\"/><path d=\"M-40-36h8M-18-44h8M-18-36h8M4-38h8\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyMiami:{half:92}
  }
});
motif("Montreal",{
  things:{
    skyMontreal:"<path d=\"M-92 1Q-64-24-34-18-12-14 8 1Z\" fill=\"#dfe2ea\"/><path d=\"M-66-18V-30M-70-26H-62\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.5\"/><path d=\"M-34 1V-42H-18V1ZM-12 1V-48H4V1Z\" fill=\"#c3c7d0\"/><path d=\"M18 1Q32-18 52-18T76 1Z\" fill=\"#dfe2ea\"/><path d=\"M46-16 66-56 72-53 56-16Z\" fill=\"#8b90a0\"/><circle cx=\"78\" cy=\"-14\" r=\"10\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.4\"/>"
  },
  rules:{
    skyMontreal:{half:94}
  }
});
motif("Moskau",{
  things:{
    skyMoskau:"<path d=\"M-82 1V-24H-54V1Z\" fill=\"#dfe2ea\"/><path d=\"M-74-24V-42H-62V-24ZM-75-42-68-52-61-42Z\" fill=\"#8b90a0\"/><path d=\"M-38 1V-20H18V1Z\" fill=\"#dfe2ea\"/><path d=\"M-30-20Q-24-36-18-20ZM-16-20Q-10-44-4-20ZM-2-20Q4-38 10-20ZM-24-34Q-24-40-20-40-16-40-16-34ZM-14-42Q-10-52-6-42Z\" fill=\"#c3c7d0\"/><path d=\"M-10-50V-57\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><path d=\"M36 1V-24H48V-38H68V-24H80V1Z\" fill=\"#c3c7d0\"/><path d=\"M54-38 58-54 62-38Z\" fill=\"#8b90a0\"/>"
  },
  rules:{
    skyMoskau:{half:86}
  }
});
motif("München",{
  things:{
    skyMuenchen:"<path d=\"M-90 1-58-22-26-14 14-26 52-16 90 1Z\" fill=\"#dfe2ea\" fill-opacity=\".6\"/><path d=\"M-68 1V-24H-24V1Z\" fill=\"#dfe2ea\"/><path d=\"M-62-24V-48H-52V-24ZM-44-24V-48H-34V-24Z\" fill=\"#c3c7d0\"/><path d=\"M-63-48Q-57-56-51-48ZM-45-48Q-39-56-33-48Z\" fill=\"#8b90a0\"/><path d=\"M-12 1V-30H18V1ZM0-30V-44H8V-30ZM-1-44 4-52 9-44Z\" fill=\"#dfe2ea\"/><path d=\"M52 1V-58H55V1Z\" fill=\"#8b90a0\"/><path d=\"M45-42H62V-37H45ZM48-35H59V-32H48Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    skyMuenchen:{half:92}
  }
});
motif("Mumbai",{
  things:{
    skyMumbai:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-78-3V-28H-42V-3Z\" fill=\"#c3c7d0\"/><path d=\"M-66-3V-18Q-60-24-54-18V-3Z\" fill=\"white\"/><path d=\"M-34-3V-24H8V-3ZM-20-24Q-13-38-6-24Z\" fill=\"#dfe2ea\"/><path d=\"M20-3V-46H36V-3ZM42-3V-54H58V-3ZM64-3V-38H80V-3Z\" fill=\"#c3c7d0\"/><path d=\"M24-38h8M46-46h8M46-38h8\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyMumbai:{half:92}
  }
});
motif("Nairobi",{
  things:{
    skyNairobi:"<path d=\"M-80 1V-26H-64V1ZM-58 1V-38H-42V1Z\" fill=\"#dfe2ea\"/><path d=\"M-24 1V-46H-8V1ZM-28-46H-4V-42H-28ZM-26 1-16-14-6 1Z\" fill=\"#8b90a0\"/><path d=\"M16 1V-52L24-58 32-52V1Z\" fill=\"#c3c7d0\"/><path d=\"M42 1V-34H58V1Z\" fill=\"#dfe2ea\"/><path d=\"M74 1V-14M64-14H84\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>"
  },
  rules:{
    skyNairobi:{half:86}
  }
});
motif("Neu-Delhi",{
  things:{
    skyNeuDelhi:"<path d=\"M-82 1V-32H-50V1Z\" fill=\"#c3c7d0\"/><path d=\"M-72 1V-18Q-66-26-60-18V1Z\" fill=\"white\"/><path d=\"M-28 1Q-20-28-8-14 0-38 8-14 20-28 28 1Z\" fill=\"#dfe2ea\"/><path d=\"M-20 1Q-10-22 0-32 10-22 20 1Z\" fill=\"#c3c7d0\"/><path d=\"M56 1 60-56H68L72 1Z\" fill=\"#8b90a0\"/><path d=\"M58-16H70M59-32H69M60-46H68\" fill=\"none\" stroke=\"white\" stroke-width=\"1.4\"/>"
  },
  rules:{
    skyNeuDelhi:{half:84}
  }
});
motif("New York",{
  things:{
    skyNewYork:"<path d=\"M-84 1V-18H-74V1ZM-79-18V-34M-84-26-79-22-74-30M-74-30V-36\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M-60 1-54-46-48-46-42 1ZM-51-46V-58\" fill=\"#c3c7d0\" stroke=\"#8b90a0\" stroke-width=\"1.3\"/><path d=\"M-34 1V-36H-28V-46H-16V-36H-10V1ZM-22-46V-58\" fill=\"#8b90a0\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><path d=\"M-2 1V-38L6-52 14-38V1ZM6-52V-58\" fill=\"#c3c7d0\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/><path d=\"M22 1V-30H38V1Z\" fill=\"#dfe2ea\"/><path d=\"M46 1V-30H54V1ZM74 1V-30H82V1Z\" fill=\"#8b90a0\"/><path d=\"M38-10Q50-28 50-28Q64-12 78-28Q84-18 88-10\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.6\"/>"
  },
  rules:{
    skyNewYork:{half:90}
  }
});
motif("Osaka",{
  things:{
    skyOsaka:"<path d=\"M-80 1-74-14H-30L-24 1Z\" fill=\"#c3c7d0\"/><path d=\"M-72-14H-32L-38-22H-66ZM-68-22H-36L-42-30H-62ZM-64-30H-40L-52-40Z\" fill=\"#8b90a0\"/><path d=\"M-8 1V-46H6V1ZM24 1V-46H38V1ZM-8-46H38V-38H-8Z\" fill=\"#c3c7d0\"/><circle cx=\"15\" cy=\"-42\" r=\"3\" fill=\"white\"/><path d=\"M58 1 64-48 70 1ZM64-48V-56\" fill=\"#8b90a0\" stroke=\"#8b90a0\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyOsaka:{half:82}
  }
});
motif("Oslo",{
  things:{
    skyOslo:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-84-2-48-18H-20V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-48-18-32-24H-20V-18Z\" fill=\"#c3c7d0\"/><path d=\"M-8-2V-34H4V-2ZM8-2V-42H18V-2ZM22-2V-36H34V-2ZM38-2V-46H48V-2Z\" fill=\"#c3c7d0\"/><path d=\"M58-2Q72-24 84-50H88V-2Z\" fill=\"#8b90a0\"/><path d=\"M-4-28h4M12-36h4M26-30h4M42-38h4\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyOslo:{half:92}
  }
});
motif("Panama-Stadt",{
  things:{
    skyPanamaStadt:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-78-3V-36H-62V-3ZM-56-3V-46H-40V-3Z\" fill=\"#dfe2ea\"/><path d=\"M-24-3-18-56-8-56-14-3Z\" fill=\"#8b90a0\"/><path d=\"M-23-14-12-18M-22-26-11-30M-20-38-9-42M-19-48-8-52\" fill=\"none\" stroke=\"white\" stroke-width=\"1.5\"/><path d=\"M4-3V-48H20V-3ZM26-3V-42H42V-3ZM48-3V-52L60-44V-3ZM66-3V-30H82V-3Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    skyPanamaStadt:{half:92}
  }
});
motif("Paris",{
  things:{
    skyParis:"<path d=\"M-84 1V-24H-54V1Z\" fill=\"#c3c7d0\"/><path d=\"M-74-14V1H-64V-14Z\" fill=\"white\"/><path d=\"M-24 1Q-10-20-6-58-2-20 12 1H2Q-6-16-14 1Z\" fill=\"#8b90a0\"/><path d=\"M-15-18H3M-12-32H0\" stroke=\"white\" stroke-width=\"1.5\"/><path d=\"M24 1Q48-18 84 1Z\" fill=\"#dfe2ea\"/><path d=\"M44-10V-26H70V-10Z\" fill=\"#c3c7d0\"/><path d=\"M50-26Q57-42 64-26ZM44-26Q48-34 52-26ZM62-26Q66-34 70-26Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    skyParis:{half:88}
  }
});
motif("Peking",{
  things:{
    skyPeking:"<path d=\"M-82 1V-10H-28V1ZM-74-10H-36L-42-18H-68ZM-70-18H-40L-46-26H-64ZM-66-26H-44L-55-38Z\" fill=\"#c3c7d0\"/><path d=\"M-4 1 2-44H24L30 1H18L14-32H8L4 1Z\" fill=\"#8b90a0\"/><path d=\"M48 1Q52-26 50-54H64Q62-26 66 1Z\" fill=\"#c3c7d0\"/><path d=\"M52-44h10M52-34h10M52-24h10\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyPeking:{half:84}
  }
});
motif("Perth",{
  things:{
    skyPerth:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-76-3-68-42-60-3ZM-68-42V-52\" fill=\"#8b90a0\" stroke=\"#8b90a0\" stroke-width=\"1.3\"/><path d=\"M-42-3V-38H-26V-3ZM-20-3V-48H-4V-3ZM2-3V-44H18V-3ZM24-3V-34H40V-3Z\" fill=\"#c3c7d0\"/><path d=\"M48-3Q60-20 70-3Q78-16 88-3\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/>"
  },
  rules:{
    skyPerth:{half:92}
  }
});
motif("Pisa",{
  things:{
    skyPisa:"<path d=\"M-80 1V-22H-48V1Z\" fill=\"#dfe2ea\"/><path d=\"M-76-22Q-64-44-52-22Z\" fill=\"#c3c7d0\"/><path d=\"M-36 1V-26H12V1Z\" fill=\"#dfe2ea\"/><path d=\"M-36-26-12-38 12-26Z\" fill=\"#c3c7d0\"/><path d=\"M36 1 44-48 56-46 48 1Z\" fill=\"#c3c7d0\"/><path d=\"M37-8H49M39-16H51M40-24H52M42-32H54M43-40H55\" stroke=\"white\" stroke-width=\"1.4\"/><path d=\"M46-48 48-55 54-54 52-47Z\" fill=\"#8b90a0\"/>"
  },
  rules:{
    skyPisa:{half:84}
  }
});
motif("Prag",{
  things:{
    skyPrag:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-84-2Q-56-20-26-22H18Q36-16 46-2Z\" fill=\"#dfe2ea\"/><path d=\"M-66-22V-36H12V-22Z\" fill=\"#c3c7d0\"/><path d=\"M-44-36-40-56-36-36ZM-32-36-28-58-24-36ZM-18-36-14-52-10-36Z\" fill=\"#8b90a0\"/><path d=\"M-54-2V-10H78V-2Z\" fill=\"#c3c7d0\"/><path d=\"M52-10V-32H66V-10ZM50-32 59-44 68-32Z\" fill=\"#8b90a0\"/><path d=\"M-42-2V-7Q-36-10-30-7V-2ZM-18-2V-7Q-12-10-6-7V-2ZM8-2V-7Q14-10 20-7V-2Z\" fill=\"white\"/>"
  },
  rules:{
    skyPrag:{half:92}
  }
});
motif("Reykjavík",{
  things:{
    skyReykjavik:"<path d=\"M-92 1-62-24-28-28 24-22 66-26 92 1Z\" fill=\"#dfe2ea\"/><path d=\"M-26 1V-18H-20V-26H-14V-36H-8V-54H4V-36H10V-26H16V-18H22V1Z\" fill=\"#c3c7d0\"/><path d=\"M-4-54-2-58 0-54Z\" fill=\"#8b90a0\"/><path d=\"M-4-14V1H0V-14Z\" fill=\"white\"/><path d=\"M40 1V-20H82V1Z\" fill=\"#c3c7d0\"/><path d=\"M46-14h8v5h-8ZM58-14h8v5h-8ZM70-14h8v5h-8Z\" fill=\"white\"/>"
  },
  rules:{
    skyReykjavik:{half:94}
  }
});
motif("Rio de Janeiro",{
  things:{
    skyRio:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-86-3Q-72-38-58-38-44-38-30-3Z\" fill=\"#c3c7d0\"/><path d=\"M-24-3V-22H2V-3ZM6-3V-18H26-3Z\" fill=\"#dfe2ea\"/><path d=\"M24-3Q46-42 64-44 76-44 90-3Z\" fill=\"#dfe2ea\"/><path d=\"M62-44V-57M54-53H70\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>"
  },
  rules:{
    skyRio:{half:92}
  }
});
motif("Rom",{
  things:{
    skyRom:"<path d=\"M-84 1V-28H-20V-22H-12V1Z\" fill=\"#c3c7d0\"/><path d=\"M-78-22h6v6h-6ZM-68-22h6v6h-6ZM-58-22h6v6h-6ZM-48-22h6v6h-6ZM-38-22h6v6h-6ZM-78-12h6v6h-6ZM-68-12h6v6h-6ZM-58-12h6v6h-6ZM-48-12h6v6h-6ZM-38-12h6v6h-6Z\" fill=\"white\"/><path d=\"M12 1V-24H68V1Z\" fill=\"#dfe2ea\"/><path d=\"M22-24Q40-54 58-24Z\" fill=\"#c3c7d0\"/><path d=\"M38-49V-56H42V-49Z\" fill=\"#8b90a0\"/><path d=\"M72 1V-18H86V1Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    skyRom:{half:88}
  }
});
motif("Salzburg",{
  things:{
    skySalzburg:"<path d=\"M-92 1Q-64-18-38-32H-4Q20-22 44 1Z\" fill=\"#dfe2ea\"/><path d=\"M-40-32V-46H-6V-32ZM-34-46V-54H-24V-46ZM-18-46V-52H-10V-46Z\" fill=\"#c3c7d0\"/><path d=\"M24 1V-22H78V1Z\" fill=\"#dfe2ea\"/><path d=\"M38-22Q50-40 62-22Z\" fill=\"#c3c7d0\"/><path d=\"M32-22V-36H38V-22ZM62-22V-36H68V-22Z\" fill=\"#8b90a0\"/><path d=\"M-30-42h4v4h-4ZM48-16h6v5h-6Z\" fill=\"white\"/>"
  },
  rules:{
    skySalzburg:{half:94}
  }
});
motif("San Francisco",{
  things:{
    skySanFrancisco:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-86-12H16\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2.2\"/><path d=\"M-66-3V-48H-60V-3ZM-14-3V-48H-8V-3Z\" fill=\"#8b90a0\"/><path d=\"M-86-12Q-63-44-63-44Q-37-14-11-44Q2-24 16-12\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.6\"/><path d=\"M26-3V-32H40V-3Z\" fill=\"#dfe2ea\"/><path d=\"M46-3 56-56 66-3Z\" fill=\"#c3c7d0\"/><path d=\"M70-3V-38H84V-3Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skySanFrancisco:{half:92}
  }
});
motif("Santiago de Chile",{
  things:{
    skySantiago:"<path d=\"M-92 1-64-44-40-32-12-56 18-34 48-50 92 1Z\" fill=\"#dfe2ea\"/><path d=\"M-12-56 0-42-8-43-14-38-20-44Z\" fill=\"white\"/><path d=\"M-54 1V-28H-38V1ZM-32 1V-36H-16V1ZM2 1 6-54 14-54 18 1Z\" fill=\"#8b90a0\"/><path d=\"M26 1V-34H42V1ZM48 1V-26H66V1Z\" fill=\"#c3c7d0\"/><path d=\"M8-46h4M8-38h4M8-30h4M8-22h4\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skySantiago:{half:94}
  }
});
motif("São Paulo",{
  things:{
    skySaoPaulo:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-84-2V-36H-68V-2ZM-62-2V-46H-46V-2ZM-40-2V-40H-24V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-18-2V-28Q-4-34 10-28V-2Z\" fill=\"#c3c7d0\"/><path d=\"M-14-22H6M-14-16H6M-14-10H6\" fill=\"none\" stroke=\"white\" stroke-width=\"1.2\"/><path d=\"M22-10H88\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><path d=\"M44-2 62-48M68-2 50-48\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.4\"/><path d=\"M56-34 26-10M56-34 84-10\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"1.2\"/>"
  },
  rules:{
    skySaoPaulo:{half:92}
  }
});
motif("Seattle",{
  things:{
    skySeattle:"<path d=\"M-92 1-56-38-20-26 14-46 56-24 92 1Z\" fill=\"#dfe2ea\" fill-opacity=\".6\"/><path d=\"M-54 1V-34H-38V1ZM-32 1V-46H-16V1Z\" fill=\"#c3c7d0\"/><path d=\"M12 1 18-38 24 1ZM6-38H30L24-44H12ZM18-44V-58\" fill=\"#8b90a0\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><path d=\"M42 1V-38H58V1ZM64 1V-28H80V1Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skySeattle:{half:94}
  }
});
motif("Seoul",{
  things:{
    skySeoul:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-86-2Q-60-28-34-28-10-28 12-2Z\" fill=\"#dfe2ea\"/><path d=\"M-50-28V-50H-46V-28ZM-54-46H-42V-42H-54ZM-48-50V-58\" fill=\"#8b90a0\" stroke=\"#8b90a0\" stroke-width=\"1.3\"/><path d=\"M22-2V-34H38V-2ZM48-2 56-58 64-2ZM70-2V-30H84V-2Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    skySeoul:{half:92}
  }
});
motif("Shanghai",{
  things:{
    skyShanghai:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-66-2-60-48-54-2ZM-60-48V-58\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\"/><circle cx=\"-60\" cy=\"-16\" r=\"6\" fill=\"#c3c7d0\"/><circle cx=\"-60\" cy=\"-36\" r=\"4.5\" fill=\"#c3c7d0\"/><path d=\"M-32-2V-46H-16V-2ZM-24-46V-54\" fill=\"#dfe2ea\" stroke=\"#8b90a0\" stroke-width=\"1.3\"/><path d=\"M-4-2V-52H14V-2Z\" fill=\"#c3c7d0\"/><path d=\"M0-48H10V-40H0Z\" fill=\"white\"/><path d=\"M28-2Q30-32 36-58H44Q46-32 48-2Z\" fill=\"#8b90a0\"/><path d=\"M60-2V-34H80V-2Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skyShanghai:{half:92}
  }
});
motif("Shenzhen",{
  things:{
    skyShenzhen:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-78-2V-34H-62V-2ZM-56-2V-44H-40V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-24-2-18-54-14-58-10-54-4-2Z\" fill=\"#8b90a0\"/><path d=\"M8-2V-46Q16-54 24-46V-2ZM32-2V-38H48V-2ZM54-2V-42H72V-2Z\" fill=\"#c3c7d0\"/><path d=\"M12-38h8M12-30h8M58-34h10\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyShenzhen:{half:92}
  }
});
motif("Singapur",{
  things:{
    skySingapur:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-74-2V-38H-62V-2ZM-54-2V-38H-42V-2ZM-34-2V-38H-22V-2Z\" fill=\"#c3c7d0\"/><path d=\"M-82-38Q-48-48-12-40L-16-36H-78Z\" fill=\"#8b90a0\"/><path d=\"M6-2V-24M-2-24Q6-16 14-24M24-2V-28M16-28Q24-20 32-28\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\" stroke-linecap=\"round\"/><circle cx=\"62\" cy=\"-22\" r=\"17\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><path d=\"M62-22V-2M54-2 62-22 70-2M45-22H79M62-39V-5\" fill=\"none\" stroke=\"#dfe2ea\" stroke-width=\"1.1\"/>"
  },
  rules:{
    skySingapur:{half:92}
  }
});
motif("St. Louis",{
  things:{
    skyStLouis:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-80-2V-28H-62V-2ZM-56-2V-36H-40V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-24-2Q0-96 24-2\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"4.5\"/><path d=\"M38-2V-32H54V-2ZM60-2V-40H78V-2Z\" fill=\"#c3c7d0\"/><path d=\"M42-24h8M64-32h10M64-24h10\" fill=\"none\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyStLouis:{half:92}
  }
});
motif("Stockholm",{
  things:{
    skyStockholm:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-82-2V-24H-34V-2Z\" fill=\"#c3c7d0\"/><path d=\"M-48-24V-52H-36V-24ZM-45-52H-39V-56H-45Z\" fill=\"#8b90a0\"/><path d=\"M-20-2V-24L-10-32 0-24V-2ZM2-2V-28L12-36 22-28V-2ZM24-2V-22L34-30 44-22V-2Z\" fill=\"#dfe2ea\"/><path d=\"M54-2V-26H68V-2ZM58-26 61-54 64-26Z\" fill=\"#8b90a0\"/><path d=\"M-74-16h6v6h-6ZM-62-16h6v6h-6ZM-14-18h6v5h-6ZM8-20h6v5h-6Z\" fill=\"white\"/>"
  },
  rules:{
    skyStockholm:{half:92}
  }
});
motif("Straßburg",{
  things:{
    skyStrassburg:"<path d=\"M-84 1V-22L-72-32-60-22V1ZM-58 1V-26L-46-36-34-26V1Z\" fill=\"#dfe2ea\"/><path d=\"M-24 1V-30H24V1Z\" fill=\"#dfe2ea\"/><path d=\"M-22-30V-44H-6V-30ZM-18-44-14-58-10-44Z\" fill=\"#8b90a0\"/><path d=\"M6-30V-38H22V-30Z\" fill=\"#c3c7d0\"/><path d=\"M36 1V-22L48-32 60-22V1ZM62 1V-18L74-26 86-18V1Z\" fill=\"#dfe2ea\"/><path d=\"M-76-16h6v5h-6ZM-50-20h6v5h-6ZM44-16h6v5h-6Z\" fill=\"white\"/>"
  },
  rules:{
    skyStrassburg:{half:88}
  }
});
motif("Sydney",{
  things:{
    skySydney:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-86-3Q-78-28-62-32-66-16-60-3ZM-66-3Q-56-34-38-36-44-16-38-3ZM-42-3Q-34-24-22-26-26-14-22-3Z\" fill=\"#dfe2ea\" stroke=\"#c3c7d0\" stroke-width=\"1.1\"/><path d=\"M-8-3Q22-46 52-3M-8-14H52\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.4\"/><path d=\"M-12-3V-24H-6V-3ZM50-3V-24H56V-3Z\" fill=\"#c3c7d0\"/><path d=\"M74-3V-58H77V-3Z\" fill=\"#8b90a0\"/><ellipse cx=\"75.5\" cy=\"-42\" rx=\"6\" ry=\"3.5\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    skySydney:{half:92}
  }
});
motif("Taipeh",{
  things:{
    skyTaipeh:"<path d=\"M-92 1Q-64-24-32-18 14-14 58-24 78-16 92 1Z\" fill=\"#dfe2ea\"/><path d=\"M-66 1V-28H-50V1Z\" fill=\"#c3c7d0\"/><path d=\"M-14 1V-10H14V1ZM-12-10-14-18H14L12-10ZM-10-18-12-26H12L10-18ZM-9-26-11-34H11L9-26ZM-8-34-10-42H10L8-34ZM-6-42-8-48H8L6-42ZM0-48V-59\" fill=\"#8b90a0\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><path d=\"M44 1V-32H62V1ZM66 1V-24H82V1Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    skyTaipeh:{half:94}
  }
});
motif("Tokio",{
  things:{
    skyTokio:"<path d=\"M-92 1-58-38-24 1Z\" fill=\"#dfe2ea\"/><path d=\"M-58-38-48-26-56-28-62-24-66-29Z\" fill=\"white\"/><path d=\"M-18 1-10-46-2 1ZM-15-16H-5M-13-28H-7M-10-46V-54\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><path d=\"M12 1V-34H28V1Z\" fill=\"#dfe2ea\"/><path d=\"M44 1 50-58 56 1Z\" fill=\"#c3c7d0\"/><path d=\"M45-38H55M46-24H54\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.8\"/><path d=\"M64 1V-30H82V1Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skyTokio:{half:94}
  }
});
motif("Toronto",{
  things:{
    skyToronto:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-78-2V-36H-62V-2ZM-56-2V-44H-40V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-12-2-9-58-6-2Z\" fill=\"#8b90a0\"/><ellipse cx=\"-9\" cy=\"-40\" rx=\"7\" ry=\"3.5\" fill=\"#c3c7d0\"/><path d=\"M8-2Q24-24 40-2Z\" fill=\"#c3c7d0\"/><path d=\"M46-2V-42H62V-2ZM68-2V-32H84V-2Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skyToronto:{half:92}
  }
});
motif("Tunis",{
  things:{
    skyTunis:"<path d=\"M-82 1V-20H-38V1Z\" fill=\"#dfe2ea\"/><path d=\"M-72-20Q-64-32-56-20ZM-54-20Q-46-32-38-20Z\" fill=\"#c3c7d0\"/><path d=\"M-24 1V-46H-12V1ZM-26-46H-10V-49H-26Z\" fill=\"#8b90a0\"/><path d=\"M18 1 24-48 30 1Z\" fill=\"#c3c7d0\"/><circle cx=\"24\" cy=\"-34\" r=\"3\" fill=\"white\"/><path d=\"M46 1V-28H80V1Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skyTunis:{half:84}
  }
});
motif("Ulm",{
  things:{
    skyUlm:"<path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-80-2V-20L-70-28-60-20V-2ZM-58-2V-24L-46-32-34-24V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-24-2V-26H32V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-12-26V-44H0V-26ZM-10-44-6-59-2-44Z\" fill=\"#8b90a0\"/><path d=\"M40-2V-22L52-30 64-22V-2ZM66-2V-18L76-25 86-18V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-74-14h6v5h-6ZM-50-16h6v5h-6ZM48-15h6v5h-6Z\" fill=\"white\"/>"
  },
  rules:{
    skyUlm:{half:92}
  }
});
motif("Vancouver",{
  things:{
    skyVancouver:"<path d=\"M-92 1-62-40-34-26-4-48 26-28 58-42 92 1Z\" fill=\"#dfe2ea\"/><path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-70-3-62-22-54-3-46-22-38-3-30-22-22-3-14-22-6-3Z\" fill=\"white\" stroke=\"#c3c7d0\" stroke-width=\"1.3\"/><path d=\"M12-3V-44H28V-3ZM10-44H30V-40H10ZM34-3V-38H48V-3ZM54-3V-48H68V-3Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    skyVancouver:{half:94}
  }
});
motif("Venedig",{
  things:{
    skyVenedig:"<path d=\"M-90 1V-3H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-78-3V-18H-28V-3Z\" fill=\"#dfe2ea\"/><path d=\"M-72-18Q-64-30-56-18ZM-58-18Q-48-34-38-18ZM-42-18Q-34-30-26-18Z\" fill=\"#c3c7d0\"/><path d=\"M-16-3V-46H-4V-3ZM-18-46-10-57-2-46Z\" fill=\"#8b90a0\"/><path d=\"M12-3Q34-24 56-3H46Q34-14 22-3Z\" fill=\"#c3c7d0\"/><path d=\"M62-3V-22H84V-3Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skyVenedig:{half:92}
  }
});
motif("Warschau",{
  things:{
    skyWarschau:"<path d=\"M-82 1V-24H-58V1Z\" fill=\"#dfe2ea\"/><path d=\"M-46 1V-26H-34V-38H-14V-26H-2V1Z\" fill=\"#c3c7d0\"/><path d=\"M-28-38-24-57-20-38Z\" fill=\"#8b90a0\"/><path d=\"M12 1V-42H28V1ZM34 1V-54H48V1ZM41-54V-59M54 1V-38H70V1ZM74 1V-28H86V1Z\" fill=\"#dfe2ea\"/><path d=\"M16-34h8M16-26h8M38-46h6M38-38h6M38-30h6M58-30h8\" stroke=\"white\" stroke-width=\"1.3\"/>"
  },
  rules:{
    skyWarschau:{half:88}
  }
});
motif("Washington, D.C.",{
  things:{
    skyWashington:"<path d=\"M-84 1V-20H-28V1Z\" fill=\"#dfe2ea\"/><path d=\"M-70-20Q-56-48-42-20Z\" fill=\"#c3c7d0\"/><path d=\"M-58-45V-52H-54V-45Z\" fill=\"#8b90a0\"/><path d=\"M0 1 3-54 6-58 9-54 12 1Z\" fill=\"#c3c7d0\"/><path d=\"M36 1V-22H84V1Z\" fill=\"#dfe2ea\"/><path d=\"M42-2V-16M50-2V-16M58-2V-16M66-2V-16M74-2V-16\" fill=\"none\" stroke=\"white\" stroke-width=\"2\"/>"
  },
  rules:{
    skyWashington:{half:86}
  }
});
motif("Wien",{
  things:{
    skyWien:"<path d=\"M-82 1V-22H-46V1Z\" fill=\"#dfe2ea\"/><path d=\"M-74-22Q-64-38-54-22Z\" fill=\"#c3c7d0\"/><path d=\"M-32 1V-26H0V1ZM-20-26-15-58-10-26Z\" fill=\"#8b90a0\"/><circle cx=\"28\" cy=\"-22\" r=\"16\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"2\"/><path d=\"M28-22V1M20 1 28-22 36 1M12-22H44M28-38V-6\" fill=\"none\" stroke=\"#dfe2ea\" stroke-width=\"1.1\"/><path d=\"M66 1V-56H69V1Z\" fill=\"#8b90a0\"/><path d=\"M61-42H74V-38H61Z\" fill=\"#c3c7d0\"/>"
  },
  rules:{
    skyWien:{half:86}
  }
});
motif("Xi’an",{
  things:{
    skyXian:"<path d=\"M-84 1V-14H-20V1ZM-84-14H-78V-18H-84ZM-68-14H-62V-18H-68ZM-52-14H-46V-18H-52ZM-36-14H-30V-18H-36Z\" fill=\"#dfe2ea\"/><path d=\"M-10 1V-12H22V1ZM-8-12V-22H20V-12ZM-6-22V-31H18V-22ZM-4-31V-39H16V-31ZM-2-39V-46H14V-39ZM0-46 6-55 12-46Z\" fill=\"#c3c7d0\"/><path d=\"M42 1V-20H78V1ZM38-20H82L76-28H44ZM42-28H78L60-38Z\" fill=\"#8b90a0\"/>"
  },
  rules:{
    skyXian:{half:86}
  }
});
motif("Zürich",{
  things:{
    skyZuerich:"<path d=\"M-90 1-58-20-24-12 18-24 58-14 90 1Z\" fill=\"#dfe2ea\" fill-opacity=\".6\"/><path d=\"M-90 1V-2H90V1Z\" fill=\"#cfd8f7\"/><path d=\"M-64-2V-22H-24V-2Z\" fill=\"#dfe2ea\"/><path d=\"M-56-22V-46H-46V-22ZM-38-22V-46H-28V-22ZM-57-46Q-51-53-45-46ZM-39-46Q-33-53-27-46Z\" fill=\"#c3c7d0\"/><path d=\"M16-2V-24H46V-2Z\" fill=\"#dfe2ea\"/><path d=\"M28-24 32-54 36-24Z\" fill=\"#8b90a0\"/><path d=\"M54-2V-20H82V-2Z\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    skyZuerich:{half:92}
  }
});
motif('Stadtsilhouette',{
  things:{
    skyline:'<path d="M-52 1V-30H-38V1H-34V-46H-18V1H-14V-24H-2V1H2V-54H6V-58H8V-54H14V1H18V-34H34V1H38V-22H52V1Z" fill="#dfe2ea"/><path d="M-47-24h4M-47-17h4M-47-10h4M-30-39h8M-30-31h8M-30-23h8M-30-15h8M6-46h4M6-37h4M6-28h4M6-19h4M22-27h8M22-19h8M22-11h8" stroke="white" stroke-width="2.4"/>'
  }
});
motif("Alien",{
  things:{
    alien:"<path d=\"M0-14V-28M0-25 10-32M0-25-8-18M0-14-5 0M0-14 5 0\" fill=\"none\" stroke=\"#2f7d4f\" stroke-width=\"3.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><ellipse cx=\"0\" cy=\"-35\" rx=\"6\" ry=\"7.5\" fill=\"#7fc79b\" stroke=\"#20242f\" stroke-width=\"1.6\"/><circle cx=\"-2.2\" cy=\"-35\" r=\"1.6\" fill=\"#20242f\"/><circle cx=\"2.2\" cy=\"-35\" r=\"1.6\" fill=\"#20242f\"/><path d=\"M-3-42-6-48M3-42 6-48\" fill=\"none\" stroke=\"#2f7d4f\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><circle cx=\"-6\" cy=\"-48\" r=\"1.6\" fill=\"#f2c230\"/><circle cx=\"6\" cy=\"-48\" r=\"1.6\" fill=\"#f2c230\"/>"
  },
  rules:{
    alien:{sights:1,dark:1,once:true}
  }
});
motif("Arbeitsbühne auf Auto",{
  things:{
    arbeitsbuehne:"<path d=\"M-32-6V-16H14V-26H28L34-16H38V-6Z\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M18-23H26L30-16H18Z\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.3\"/><path d=\"M-12-16 6-38-18-48\" fill=\"none\" stroke=\"#e8602c\" stroke-width=\"3.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M-30-56H-12V-46H-30Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><circle cx=\"-21\" cy=\"-58\" r=\"3\" fill=\"#d6006e\"/><circle cx=\"-20\" cy=\"-5\" r=\"5\" fill=\"#20242f\"/><circle cx=\"-20\" cy=\"-5\" r=\"2.0\" fill=\"white\"/><path data-do=\"spin\" data-x=\"-20\" data-y=\"-5\" data-r=\"5\" d=\"M-3.3 0H3.3M0 -3.3V3.3\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/><circle cx=\"24\" cy=\"-5\" r=\"5\" fill=\"#20242f\"/><circle cx=\"24\" cy=\"-5\" r=\"2.0\" fill=\"white\"/><path data-do=\"spin\" data-x=\"24\" data-y=\"-5\" data-r=\"5\" d=\"M-3.3 0H3.3M0 -3.3V3.3\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/>"
  },
  rules:{
    arbeitsbuehne:{sights:1,once:true}
  }
});
motif("Astronom mit Teleskop",{
  things:{
    astronom:"<circle cx=\"-12\" cy=\"-36\" r=\"3.6\" fill=\"#d6006e\"/><path d=\"M-12-32V-15M-12-26-2-26M-12-15-8 0M-12-15-16 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.3\" stroke-linecap=\"round\"/><path d=\"M2 0 10-24 18 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.8\"/><path d=\"M-2-24 22-36\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"26\" cy=\"-44\" r=\"1.8\" fill=\"#f2c230\"/><circle cx=\"18\" cy=\"-48\" r=\"1.4\" fill=\"#f2c230\"/>"
  },
  rules:{
    astronom:{dark:1,once:true}
  }
});
// Out come the notes.
motif('Geldautomat',{
  things:{
    atm:'<path d="M-11 1V-41H13V1Z" fill="#3a45d6" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M-8-37H10V-27H-8Z" fill="#cfe4fb" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/><path d="M-5-33H7M-5-30H3" fill="none" stroke="#3a45d6" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-5" cy="-22.5" r="1.1" fill="white"/><circle cx="-5" cy="-19" r="1.1" fill="white"/><circle cx="-5" cy="-15.5" r="1.1" fill="white"/><circle cx="-1" cy="-22.5" r="1.1" fill="white"/><circle cx="-1" cy="-19" r="1.1" fill="white"/><circle cx="-1" cy="-15.5" r="1.1" fill="white"/><circle cx="3" cy="-22.5" r="1.1" fill="white"/><circle cx="3" cy="-19" r="1.1" fill="white"/><circle cx="3" cy="-15.5" r="1.1" fill="white"/><path d="M6-23.5H11V-19.5H6Z" fill="#f2c230" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><path d="M-8-11H-1" fill="none" stroke="#20242f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><g data-do="along" data-t="4200" data-path="1500 -6 -9 0|2100 -10 -8 0|3300 -10 -8 0|3900 -26 -20 -20"><path d="M-6-2.5H3V2.5H-6Z" fill="#7fc79b" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><circle cx="-1.5" cy="0" r="1.2" fill="white"/></g>'
  },
  rules:{
    ATM:{sights:1,once:true,
      scene(x,{put,person,things}){put(x+34,things.atm);person(x+6,'reach');return 90}
    }
  }
});
motif("Autotransporter",{
  things:{
    autotransporter:"<path d=\"M-54-7H46V-11H-54ZM-52-26H22V-29H-52ZM-48-26V-11M-8-26V-11M18-26V-11\" fill=\"#8b90a0\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M24-11V-32H38Q43-31 45-22L50-18V-11Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><path d=\"M29-28H38L41-20H29Z\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.3\"/><path d=\"M-46-31V-37L-38-43H-26L-20-37-16-35V-31Z\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-10-31V-37L-2-43H10L16-37 20-35V-31Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-44-13V-19L-36-24H-24L-18-19-14-17V-13Z\" fill=\"#2f7d4f\" stroke=\"#20242f\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><circle cx=\"-40\" cy=\"-5\" r=\"5\" fill=\"#20242f\"/><circle cx=\"-40\" cy=\"-5\" r=\"2.0\" fill=\"white\"/><path data-do=\"spin\" data-x=\"-40\" data-y=\"-5\" data-r=\"5\" d=\"M-3.3 0H3.3M0 -3.3V3.3\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/><circle cx=\"-26\" cy=\"-5\" r=\"5\" fill=\"#20242f\"/><circle cx=\"-26\" cy=\"-5\" r=\"2.0\" fill=\"white\"/><path data-do=\"spin\" data-x=\"-26\" data-y=\"-5\" data-r=\"5\" d=\"M-3.3 0H3.3M0 -3.3V3.3\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/><circle cx=\"36\" cy=\"-5\" r=\"5\" fill=\"#20242f\"/><circle cx=\"36\" cy=\"-5\" r=\"2.0\" fill=\"white\"/><path data-do=\"spin\" data-x=\"36\" data-y=\"-5\" data-r=\"5\" d=\"M-3.3 0H3.3M0 -3.3V3.3\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/>"
  },
  rules:{
    autotransporter:{sights:1,dark:1,drive:135,once:true}
  }
});
motif("Rucksack",{
  things:{
    backpack:"<path d=\"M-7 1V-12Q-7-17 0-17T7-12V1Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.7\" stroke-linejoin=\"round\"/><path d=\"M-5-7H5V-1H-5Z\" fill=\"#6f7bf0\" stroke=\"#20242f\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><path d=\"M-3-17Q0-20 3-17\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>"
  },
  rules:{
    backpack:{sights:1,dark:1,leap:true}
  }
});
motif("Fußball am Weg",{
  things:{
    ballWay:"<circle cx=\"0\" cy=\"-6\" r=\"6\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.8\"/><path d=\"M-2-8H2L3-5 0-3-3-5Z\" fill=\"#20242f\"/>"
  },
  rules:{
    ballWay:{sights:1,weather:["sun","mixed"],leap:true}
  }
});
motif('Bank',{
  things:{
    bank:'<path d="M-34 1V-4H34V1Z" fill="#dfe2ea" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><path d="M-28-4V-32H28V-4Z" fill="white" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><path d="M-26-4V-30H-20V-4Z" fill="#dfe2ea" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M-13-4V-30H-7V-4Z" fill="#dfe2ea" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M7-4V-30H13V-4Z" fill="#dfe2ea" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M20-4V-30H26V-4Z" fill="#dfe2ea" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M-33-32 0-51 33-32Z" fill="#dfe2ea" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><circle cx="0" cy="-38.5" r="5.2" fill="#f2c230" stroke="#20242f" stroke-width="1.3"/><path d="M2.3-41A3 3 0 1 0 2.3-36M-3.5-39.5H.8M-3.5-37.5H.8" fill="none" stroke="#20242f" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M-5-4V-20H5V-4Z" fill="#8a5a33" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><circle cx="2.8" cy="-12" r="0.9" fill="#f2c230"/>'
  },
  rules:{
    BANK:{sights:2,once:true,wide:true,
      scene(x,{put,things}){put(x+30,things.bank,{room:80});return 120}
    }
  }
});
motif('Fledermäuse',{
  things:{
    bats:'<g data-do="drift"><path class="f" d="M0-44q-3-5-6-1-5-4-10 0 5 0 6 4 4-3 6 1l4 3 4-3q2-4 6-1 1-4 6-4-5-4-10 0-3-4-6 1Z"/><path class="f" d="M24-30q-2-4-4-1-4-3-7 0 4 0 4 3 3-2 4 1l3 2 3-2q1-3 4-1 0-3 4-3-3-3-7 0-2-3-4 1Z"/></g>'
  },
  rules:{
    bats:{dark:1}
  }
});
motif('Bienenstock',{
  things:{
    beehive:'<path d="M-12 0q-4-6 0-9-3-5 2-9 0-6 10-7 10 1 10 7 5 4 2 9 4 3 0 9Z" fill="#f2c230" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><path class="x" stroke-width="1.6" d="M-12-9H12M-10-18H10"/><circle class="f" cx="0" cy="-5" r="2.6"/><g data-do="drift"><circle class="f" cx="18" cy="-24" r="1.6"/><circle class="f" cx="-16" cy="-30" r="1.6"/><circle class="f" cx="10" cy="-34" r="1.6"/></g>'
  },
  rules:{
    beehive:{sights:1,weather:['sun','mixed']}
  }
});
motif('Biergarten',{
  figures:{
    toast:{time:1900,poses:[
      '0,-33 -1,-26 -1,-12 6,-21 12,-20 4,-18 9,-17 7,-12 7,0 6,-11 9,0',
      '0,-33 -1,-26 -1,-12 6,-24 13,-27 4,-18 9,-17 7,-12 7,0 6,-11 9,0',
      '-1,-34 -1,-26 -1,-12 6,-24 7,-31 4,-18 9,-17 7,-12 7,0 6,-11 9,0'
    ],
      floor:'<path class="x" stroke-width="2.4" d="M-9-9H5M-6-9V0M2-9V0"/>',
      air:'<g data-do="follow" data-j="4"><path d="M-2-5H4V3H-2Z" fill="#f2c230" stroke="#20242f" stroke-width="1.4"/><path d="M-3-7a2 2 0 0 1 3-1 2 2 0 0 1 4 1V-4H-3Z" class="w" stroke-width="1"/><path class="x" stroke-width="1.4" d="M4-3h2.5v4H4"/></g>'}
  },
  things:{
    beer:'<path class="x" stroke-width="2.6" d="M-15-18H15M-10-18-13 0M10-18 13 0"/><path d="M-3-25H3V-18H-3Z" fill="#f2c230" stroke="#20242f" stroke-width="1.3"/>',
    chestnut:'<path d="M0 1V-26" stroke="#a67c52" stroke-width="5" stroke-linecap="round"/><path d="M-26-28q-4-10 6-14 2-12 14-12 10-7 18 1 12 0 13 12 6 8-2 13Z" fill="#1d8a5f" fill-opacity=".85"/><circle cx="-13" cy="-36" r="2" fill="#f2c230"/><circle cx="0" cy="-33" r="2" fill="#d6006e"/><circle cx="13" cy="-36" r="2" fill="#f2c230"/>'
  },
  rules:{
    BEER:{sights:1,dark:1,weather:['sun','mixed'],once:true,wide:true,
      scene(x,{put,person,things}){put(x+24,things.chestnut,{back:true});person(x,'toast');put(x+24,things.beer);person(x+48,'toast',{left:true});return 130}
    }
  }
});
motif('Bienen',{
  things:{
    bees:'<path d="M-8 1V-7M0 1V-10M8 1V-6" fill="none" stroke="#2f7d4f" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-8" cy="-8" r="2.8" fill="#d6006e" stroke="#20242f" stroke-width="0.8"/><circle cx="0" cy="-11" r="3" fill="#6f7bf0" stroke="#20242f" stroke-width="0.8"/><circle cx="8" cy="-7" r="2.8" fill="#e8602c" stroke="#20242f" stroke-width="0.8"/><g transform="translate(-13 -14)"><g data-do="buzz" data-p="0"><ellipse cx="0" cy="-2.4" rx="1.6" ry="2.2" fill="#cfd8f7" stroke="#20242f" stroke-width=".6"/><ellipse rx="3" ry="2.1" fill="#f2c230" stroke="#20242f" stroke-width=".9"/><path d="M-.6-2V2M1-1.8V1.8" stroke="#20242f" stroke-width="1"/></g></g><g transform="translate(-4 -18)"><g data-do="buzz" data-p="1.3"><ellipse cx="0" cy="-2.4" rx="1.6" ry="2.2" fill="#cfd8f7" stroke="#20242f" stroke-width=".6"/><ellipse rx="3" ry="2.1" fill="#f2c230" stroke="#20242f" stroke-width=".9"/><path d="M-.6-2V2M1-1.8V1.8" stroke="#20242f" stroke-width="1"/></g></g><g transform="translate(5 -16)"><g data-do="buzz" data-p="2.6"><ellipse cx="0" cy="-2.4" rx="1.6" ry="2.2" fill="#cfd8f7" stroke="#20242f" stroke-width=".6"/><ellipse rx="3" ry="2.1" fill="#f2c230" stroke="#20242f" stroke-width=".9"/><path d="M-.6-2V2M1-1.8V1.8" stroke="#20242f" stroke-width="1"/></g></g><g transform="translate(13 -13)"><g data-do="buzz" data-p="3.9"><ellipse cx="0" cy="-2.4" rx="1.6" ry="2.2" fill="#cfd8f7" stroke="#20242f" stroke-width=".6"/><ellipse rx="3" ry="2.1" fill="#f2c230" stroke="#20242f" stroke-width=".9"/><path d="M-.6-2V2M1-1.8V1.8" stroke="#20242f" stroke-width="1"/></g></g><g transform="translate(1 -7)"><g data-do="buzz" data-p="5"><ellipse cx="0" cy="-2.4" rx="1.6" ry="2.2" fill="#cfd8f7" stroke="#20242f" stroke-width=".6"/><ellipse rx="3" ry="2.1" fill="#f2c230" stroke="#20242f" stroke-width=".9"/><path d="M-.6-2V2M1-1.8V1.8" stroke="#20242f" stroke-width="1"/></g></g>'
  },
  rules:{
    bees:{weather:['sun','mixed'],leap:true}
  }
});
motif("Betonmischer",{
  things:{
    betonmischer:"<path d=\"M-44-7H40V-11H-44Z\" fill=\"#8b90a0\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M16-11V-32H30Q36-31 38-22L44-18V-11Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><path d=\"M22-28H31L34-20H22Z\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><circle cx=\"27\" cy=\"-23\" r=\"3.2\" fill=\"#d6006e\"/><path d=\"M-38-18Q-38-36-14-38 8-38 12-22L10-12H-34Z\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><path d=\"M-28-34-18-12M-14-37-4-12M0-35 8-14\" fill=\"none\" stroke=\"#e8602c\" stroke-width=\"3.2\"/><circle cx=\"-30\" cy=\"-5\" r=\"5.5\" fill=\"#20242f\"/><circle cx=\"-30\" cy=\"-5\" r=\"2.2\" fill=\"white\"/><path data-do=\"spin\" data-x=\"-30\" data-y=\"-5\" data-r=\"5.5\" d=\"M-3.6 0H3.6M0 -3.6V3.6\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/><circle cx=\"-16\" cy=\"-5\" r=\"5.5\" fill=\"#20242f\"/><circle cx=\"-16\" cy=\"-5\" r=\"2.2\" fill=\"white\"/><path data-do=\"spin\" data-x=\"-16\" data-y=\"-5\" data-r=\"5.5\" d=\"M-3.6 0H3.6M0 -3.6V3.6\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/><circle cx=\"28\" cy=\"-5\" r=\"5.5\" fill=\"#20242f\"/><circle cx=\"28\" cy=\"-5\" r=\"2.2\" fill=\"white\"/><path data-do=\"spin\" data-x=\"28\" data-y=\"-5\" data-r=\"5.5\" d=\"M-3.6 0H3.6M0 -3.6V3.6\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/>"
  },
  rules:{
    betonmischer:{sights:1,dark:1,drive:130,once:true}
  }
});
motif("Biber am Damm",{
  things:{
    biberDamm:"<path d=\"M-26 0H26\" fill=\"none\" stroke=\"#cfe4fb\" stroke-width=\"4\"/><path d=\"M4 0 10-12 20-10 24 0Z\" fill=\"#8a5a33\" stroke=\"#20242f\" stroke-width=\"1.3\"/><ellipse cx=\"-10\" cy=\"-6\" rx=\"8\" ry=\"5.5\" fill=\"#8a5a33\" stroke=\"#20242f\" stroke-width=\"1.5\"/><ellipse cx=\"-21\" cy=\"-4\" rx=\"5.5\" ry=\"2.5\" fill=\"#20242f\"/><circle cx=\"-3\" cy=\"-9\" r=\"3.5\" fill=\"#8a5a33\" stroke=\"#20242f\" stroke-width=\"1.3\"/><rect x=\"-1\" y=\"-8\" width=\"2\" height=\"3\" fill=\"white\"/>"
  },
  rules:{
    biberDamm:{sights:1,once:true,}
  }
});
motif("Bienenwagen",{
  things:{
    bienenwagen:"<rect x=\"-32\" y=\"-32\" width=\"64\" height=\"24\" rx=\"2\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.8\"/><path d=\"M-36-32 0-42 36-32Z\" fill=\"#2d9a59\" stroke=\"#20242f\" stroke-width=\"1.5\"/><rect x=\"-24\" y=\"-26\" width=\"12\" height=\"10\" fill=\"#d6006e\"/><rect x=\"-6\" y=\"-26\" width=\"12\" height=\"10\" fill=\"#3a45d6\"/><rect x=\"12\" y=\"-26\" width=\"12\" height=\"10\" fill=\"#e8602c\"/><circle cx=\"-18\" cy=\"-5\" r=\"5\" fill=\"#20242f\"/><circle cx=\"18\" cy=\"-5\" r=\"5\" fill=\"#20242f\"/>"
  },
  rules:{
    BIENENWAGEN:{sights:1,once:true,weather:['sun','mixed'],scene(x,{put,things}){put(x+44,things.bienenwagen,{back:true,room:88});return 118;}}
  }
});
motif('Mülleimer',{
  things:{
    bin:'<path class="w" stroke-width="2" stroke-linejoin="round" d="M-6 0-7.5-17H7.5L6 0Z"/><path class="b" stroke-width="2.6" d="M-9.5-18H9.5"/><path class="x" stroke-width="1.4" d="M-3-13-2.5-4M3-13 2.5-4"/><path d="M-3-19-4-25H2L1-19Z" fill="#3a45d6"/>'
  },
  rules:{
    bin:{sights:2}
  }
});
motif("Blitzer-Gag am Wegrand",{
  things:{
    blitzerGag:'<g transform="translate(-26 0)"><path d="M0 0V-28" fill="none" stroke="#8b90a0" stroke-width="2.6"/><rect x="-7" y="-42" width="14" height="15" rx="2" fill="#dfe2ea" stroke="#20242f" stroke-width="1.6"/><circle cx="0" cy="-37" r="3" fill="#20242f"/><circle cx="0" cy="-31" r="2.2" fill="#d21f2b"/><g data-do="phase" data-t="2800" data-a="1000" data-b="1550"><circle cx="0" cy="-31" r="7" fill="#f2c230" fill-opacity=".55"/><path d="M8-31H16M6-37 13-42M6-25 13-20" fill="none" stroke="#f2c230" stroke-width="1.8" stroke-linecap="round"/></g></g><g transform="translate(22 0)"><circle cx="0" cy="-35" r="3.6" fill="#d6006e"/><path d="M-5-37H5" fill="none" stroke="#3a45d6" stroke-width="2.2"/><path d="M0-31V-15M0-24-7-20M0-15 4-7 5 0M0-15-4-7-5 0" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/><g data-do="phase" data-t="2800" data-a="0" data-b="1500"><path d="M0-24 7-20" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/></g><g data-do="phase" data-t="2800" data-a="1500" data-b="2800"><path d="M0-24 10-33" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/></g></g>'
  },
  rules:{
    BLITZERGAG:{sights:1,once:true,scene(x,{put,things}){put(x+48,things.blitzerGag,{back:true,shift:0,room:96});return 126;}}
  }
});
motif("Blumenfahrrad",{
  things:{
    blumenfahrrad:"<circle cx=\"-16\" cy=\"-8\" r=\"8\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\"/><circle cx=\"16\" cy=\"-8\" r=\"8\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\"/><path d=\"M-16-8-4-20H10L16-8M-4-20 2-8H-16\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"2\"/><rect x=\"10\" y=\"-26\" width=\"12\" height=\"8\" rx=\"1.5\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle cx=\"13\" cy=\"-29\" r=\"3\" fill=\"#d6006e\"/><circle cx=\"18\" cy=\"-30\" r=\"3\" fill=\"#f2c230\"/><circle cx=\"22\" cy=\"-28\" r=\"2.8\" fill=\"#f7a8b8\"/>"
  },
  rules:{
    BLUMENFAHRRAD:{sights:1,once:true,scene(x,{put,things}){put(x+38,things.blumenfahrrad,{back:true,room:76});return 106;}}
  }
});
motif('Wildschweine',{
  things:{
    boars:'<g transform="translate(24) scale(1)"><path d="M-17-6q-2-13 12-14 9-1 14 4l10 6v5l-8 2q-4 4-8 3H-14Z" fill="#6d5543" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><path class="b" stroke-width="3" d="M-11-1V1M-4-1V1M4-1V1M9-2V1"/><path class="x" d="M-14-19l2-3M-9-20l1-4M-3-20l2-4M-17-11q-4-2-3-6"/><path d="M15-5q3 0 3-5" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="-11" r="1.2" fill="white"/></g><g data-do="bob"><g transform="translate(-6) scale(0.5)"><path d="M-17-6q-2-13 12-14 9-1 14 4l10 6v5l-8 2q-4 4-8 3H-14Z" fill="#6d5543" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><path class="b" stroke-width="3" d="M-11-1V1M-4-1V1M4-1V1M9-2V1"/><path class="x" d="M-14-19l2-3M-9-20l1-4M-3-20l2-4M-17-11q-4-2-3-6"/><path d="M15-5q3 0 3-5" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="-11" r="1.2" fill="white"/></g><g transform="translate(-26) scale(0.5)"><path d="M-17-6q-2-13 12-14 9-1 14 4l10 6v5l-8 2q-4 4-8 3H-14Z" fill="#6d5543" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><path class="b" stroke-width="3" d="M-11-1V1M-4-1V1M4-1V1M9-2V1"/><path class="x" d="M-14-19l2-3M-9-20l1-4M-3-20l2-4M-17-11q-4-2-3-6"/><path d="M15-5q3 0 3-5" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="-11" r="1.2" fill="white"/></g></g><g transform="translate(-46) scale(0.5)"><path d="M-17-6q-2-13 12-14 9-1 14 4l10 6v5l-8 2q-4 4-8 3H-14Z" fill="#6d5543" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><path class="b" stroke-width="3" d="M-11-1V1M-4-1V1M4-1V1M9-2V1"/><path class="x" d="M-14-19l2-3M-9-20l1-4M-3-20l2-4M-17-11q-4-2-3-6"/><path d="M15-5q3 0 3-5" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="-11" r="1.2" fill="white"/></g>'
  },
  rules:{
    boars:{sights:1,dark:1,roam:13}
  }
});
motif("Brezelstand",{
  things:{
    brezelstand:"<rect x=\"-26\" y=\"-22\" width=\"52\" height=\"22\" fill=\"#fff1c2\" stroke=\"#20242f\" stroke-width=\"1.8\"/><path d=\"M-30-22H30L24-32H-24Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M-8-38Q0-48 8-38Q4-32 0-36Q-4-32-8-38Z\" fill=\"none\" stroke=\"#c58a4a\" stroke-width=\"3\" stroke-linecap=\"round\"/>"
  },
  rules:{
    BREZELSTAND:{sights:1,once:true,scene(x,{put,things}){put(x+38,things.brezelstand,{back:true,room:76});return 106;}}
  }
});
motif('Traktorpanne',{
  things:{
    smoke:'<path class="a" stroke-width="2.6" data-do="pulse" data-p="0" d="M14-20q-5-5 0-10t0-10"/><path class="a" stroke-width="2.6" data-do="pulse" data-p=".4" d="M22-20q-5-5 0-10t0-12"/>'
  },
  rules:{
    BROKEN:{sights:1,weather:['sun','rain','mixed'],once:true,wide:true,
      scene(x,{put,person,things}){put(x+16,things.tractor);put(x+16,things.smoke);person(x-28,'farmer');return 120}
    }
  }
});
motif("Eimer",{
  things:{
    bucket:"<path d=\"M-7-12H7L5.5 1H-5.5Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.7\" stroke-linejoin=\"round\"/><path d=\"M-7-12Q0-19 7-12\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.5\" stroke-linecap=\"round\"/>"
  },
  rules:{
    bucket:{sights:1,dark:1,leap:true}
  }
});
motif("Bücherregal",{
  things:{
    buecherregal:"<path d=\"M-16 1V-40H16V1Z\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-14-28H14M-14-15H14\" fill=\"none\" stroke=\"#7a5230\" stroke-width=\"2\"/><path d=\"M-12-28V-37H-8V-28ZM-2-28V-36H2V-28ZM8-28V-37H12V-28Z\" fill=\"#3a45d6\"/><path d=\"M-8-28V-35H-3V-28ZM3-28V-37H7V-28Z\" fill=\"#d6006e\"/><path d=\"M-12-15V-24H-7V-15ZM-1-15V-23H4V-15ZM6-15V-24H12V-15Z\" fill=\"#2f7d4f\"/><path d=\"M-6-15V-22H-2V-15Z\" fill=\"#f2c230\"/>"
  },
  rules:{
    buecherregal:{sights:1,once:true}
  }
});
motif("Bullriding",{
  things:{
    bullrider:"<ellipse cx=\"0\" cy=\"-2\" rx=\"32\" ry=\"4\" fill=\"#dfe2ea\" stroke=\"#20242f\" stroke-width=\"1.4\"/><g data-do=\"bob\"><path d=\"M-16-14H14L18-20H22L16-10H-14Z\" fill=\"#20242f\"/><path d=\"M18-20 24-26M16-20 14-26\" fill=\"none\" stroke=\"white\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M-2-18 2-32M2-30 10-38M2-30-6-22M-2-18 4-10\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"3\" cy=\"-37\" r=\"4\" fill=\"#d6006e\"/><path d=\"M-3-40H9\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    BULLRIDER:{sights:1,day:true,weather:["sun","mixed"],once:true,
      scene(x,{put,things}){put(x+42,things.bullrider,{back:true,room:84});return 114}
    }
  }
});
motif("Bungee-Springer",{
  things:{
    bungee:"<path d=\"M-22 1V-56H12\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><g data-do=\"bob\"><path d=\"M8-56V-30\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"1.6\" stroke-dasharray=\"3 2\"/><path d=\"M8-30 5-22M8-30 11-22M8-22V-12M8-15 2-10M8-15 14-10\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><circle cx=\"8\" cy=\"-8\" r=\"3.6\" fill=\"#d6006e\"/></g>"
  },
  rules:{
    BUNGEE:{sights:1,day:true,weather:["sun","mixed"],once:true,
      scene(x,{put,things}){put(x+35,things.bungee,{back:true,room:70});return 100}
    }
  }
});
motif('Schmetterlinge',{
  things:{
    butterflies:'<g data-do="drift"><path d="M0-34q-9-9-9-1 0 5 9 1 9-9 9-1 0 5-9 1Z" fill="#d6006e"/><path d="M14-22q-7-7-7-1 0 4 7 1 7-7 7-1 0 4-7 1Z" fill="#3a45d6"/></g><path class="x" d="M4 0V-10"/><circle cx="4" cy="-12" r="3.4" fill="#f2c230"/>'
  },
  rules:{
    butterflies:{sights:1,weather:['sun','mixed']}
  }
});
motif('Wohnmobil',{
  things:{
    camper:'<path d="M-46-7V-40Q-46-44-42-44H20Q28-44 30-37H18L16-32H27L36-21 44-18Q47-17 47-13V-7Z" fill="white" stroke="#20242f" stroke-width="2.4" stroke-linejoin="round"/><path d="M-45-17H45V-13H-45Z" fill="#e8602c"/><path d="M20-29H27L33-21H20Z" fill="#cfe4fb" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><circle cx="25" cy="-23" r="3.5" fill="#d6006e"/><path d="M-38-37H-22V-26H-38ZM4-40H14V-34H4Z" fill="#cfe4fb" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><path d="M-15-36H-4V-8H-15Z" fill="#eef0f6" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><circle cx="-28" cy="-6" r="6" fill="#20242f"/><circle cx="-28" cy="-6" r="2.4000000000000004" fill="white"/><path data-do="spin" data-x="-28" data-y="-6" data-r="6" d="M-4.2 0H4.2M0-4.2V4.2" stroke="#8b90a0" stroke-width="1.1"/><circle cx="32" cy="-6" r="6" fill="#20242f"/><circle cx="32" cy="-6" r="2.4000000000000004" fill="white"/><path data-do="spin" data-x="32" data-y="-6" data-r="6" d="M-4.2 0H4.2M0-4.2V4.2" stroke="#8b90a0" stroke-width="1.1"/>'
  },
  rules:{
    camper:{sights:2,dark:1,once:true,drive:135}
  }
});
// A caravan at rest, with an awning and a cup on the table.
motif('Camping mit Wohnwagen',{
  things:{
    awning:'<path d="M-52-34Q-52-39-47-39H-4Q4-39 6-30L8-7H-52Z" fill="white" stroke="#20242f" stroke-width="2.2" stroke-linejoin="round"/><path d="M-51-19H7V-14H-51Z" fill="#7fc3cf"/><path d="M-46-33H-32V-23H-46Z" fill="#cfe4fb" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><path d="M-24-33H-12V-8H-24Z" fill="#dfe2ea" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><circle cx="-34" cy="-5" r="5.6" fill="#20242f"/><circle cx="-34" cy="-5" r="2.2" fill="white"/><path d="M8-9H18M14-9V1" fill="none" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8-37 34-29 34-25 -8-33Z" fill="#e8602c" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M33-27V1" fill="none" stroke="#20242f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M20-12H30M25-12V1" fill="none" stroke="#20242f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M23-17H27V-12H23Z" fill="#f2c230" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/>'
  },
  rules:{
    CAMPING:{sights:1,weather:['sun','rain','mixed'],day:true,once:true,wide:true,
      scene(x,{put,person,things}){put(x+50,things.awning,{back:true,room:100});person(x+100,'deckchair');return 160}
    }
  }
});
motif("Capoeira-Duo",{
  things:{
    capoeiraDuo:"<g transform=\"translate(-20 0)\"><circle cx=\"4\" cy=\"-14\" r=\"3.5\" fill=\"#d6006e\"/><path d=\"M4-18 0-30M4-12 6 0M4-12-4 0M0-30 14-38M0-30-10-40\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g><g transform=\"translate(20 0)\"><circle cx=\"-2\" cy=\"-34\" r=\"3.5\" fill=\"#d6006e\"/><path d=\"M-2-30 0-15M-2-24-12-28M0-15-14-24M0-15 6 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    CAPOEIRADUO:{sights:1,once:true,scene(x,{put,things}){put(x+46,things.capoeiraDuo,{back:true,room:92});return 122;}}
  }
});
motif('Auto',{
  things:{
    car:'<path class="w" stroke-width="3" stroke-linejoin="round" d="M-32-6V-15Q-32-19-27-19L-17-20-9-32H9L19-20 28-18Q32-17 32-12V-6Z"/><path class="x" d="M-14-20H16L8-29H-7ZM2-29V-20"/><circle cx="8" cy="-23.5" r="3.6" fill="#d6006e"/><path class="l" d="M-32-12H32"/><circle cx="-18" cy="-5" r="6" fill="#20242f"/><circle cx="-18" cy="-5" r="2.4" fill="white"/><path data-do="spin" data-x="-18" data-y="-5" data-r="6" d="M-4 0H4M0-4V4" stroke="#8b90a0" stroke-width="1.2"/><circle cx="18" cy="-5" r="6" fill="#20242f"/><circle cx="18" cy="-5" r="2.4" fill="white"/><path data-do="spin" data-x="18" data-y="-5" data-r="6" d="M-4 0H4M0-4V4" stroke="#8b90a0" stroke-width="1.2"/>'
  },
  rules:{
    car:{sights:1,dark:1,drive:210}
  }
});
motif('Wohnwagengespann',{
  things:{
    caravan:'<path class="w" stroke-width="2.6" stroke-linejoin="round" d="M-58-30q0-4 4-4H-24q4 0 4 4V-7H-58Z"/><path d="M-52-28H-40V-20H-52Z" fill="#3a45d6" fill-opacity=".35" stroke="#20242f" stroke-width="1.6"/><path class="x" d="M-34-8V-27H-26V-8M-20-9H-9"/><path d="M-9-7V-15Q-9-18-5-19L4-20 12-30H27L36-19 45-17Q48-16 48-12V-7Z" fill="#f2c230" stroke="#20242f" stroke-width="2.6" stroke-linejoin="round"/><path fill="white" stroke="#20242f" stroke-width="1.6" d="M9-20 14-27H25L32-20Z"/><circle cx="25" cy="-23" r="3.6" fill="#d6006e"/><circle class="f" cx="-41" cy="-4" r="5"/><circle cx="-41" cy="-4" r="2" fill="white"/><path data-do="spin" data-x="-41" data-y="-4" data-r="5" d="M-3.5 0H3.5M0-3.5V3.5" stroke="#8b90a0" stroke-width="1.1"/><circle class="f" cx="4" cy="-4" r="5"/><circle cx="4" cy="-4" r="2" fill="white"/><path data-do="spin" data-x="4" data-y="-4" data-r="5" d="M-3.5 0H3.5M0-3.5V3.5" stroke="#8b90a0" stroke-width="1.1"/><circle class="f" cx="36" cy="-4" r="5"/><circle cx="36" cy="-4" r="2" fill="white"/><path data-do="spin" data-x="36" data-y="-4" data-r="5" d="M-3.5 0H3.5M0-3.5V3.5" stroke="#8b90a0" stroke-width="1.1"/>'
  },
  rules:{
    caravan:{sights:1,weather:['sun','rain','mixed'],drive:150}
  }
});
motif('Burg',{
  things:{
    castle:'<path class="w" stroke-width="2.4" stroke-linejoin="round" d="M-24 1V-34H-20V-31H-17V-34H-13V-22H13V-34H17V-31H20V-34H24V1Z"/><path class="f" d="M-5 0V-8a5 5 0 0 1 10 0V0Z"/><path class="x" d="M-19-22v4M19-22v4M-18-34V-46M18-34V-46"/><path d="M-18-46-8-43-18-39ZM18-46 28-43 18-39Z" fill="#d6006e"/>'
  },
  rules:{
    castle:{sights:1,once:true}
  }
});
motif('Katze',{
  things:{
    cat:'<path class="f" d="M-7 1q-1-14 6-15l-1-9 3 2.5h4l3-2.5v8q0 3-3 4 2 5 1 12Z"/><circle cx="3" cy="-16" r="1" fill="white"/><circle cx="6" cy="-16" r="1" fill="white"/><path class="b" stroke-width="2.6" d="M-7-1q-7 0-6-8"/>'
  },
  rules:{
    cat:{sights:1,dark:1,leap:true}
  }
});
motif("Chorgruppe",{
  things:{
    chorgruppe:"<g transform=\"translate(-28 0)\"><circle cx=\"0\" cy=\"-35\" r=\"3.5\" fill=\"#d6006e\"/><path d=\"M0-31V-15M0-24 8-22M0-15 4 0M0-15-4 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><rect x=\"6\" y=\"-26\" width=\"6\" height=\"6\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1\"/></g><g transform=\"translate(0 0)\"><circle cx=\"0\" cy=\"-36\" r=\"3.5\" fill=\"#d6006e\"/><path d=\"M0-32V-15M0-24 8-22M0-15 4 0M0-15-4 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><rect x=\"6\" y=\"-26\" width=\"6\" height=\"6\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1\"/></g><g transform=\"translate(28 0)\"><circle cx=\"0\" cy=\"-35\" r=\"3.5\" fill=\"#d6006e\"/><path d=\"M0-31V-15M0-24 8-22M0-15 4 0M0-15-4 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><rect x=\"6\" y=\"-26\" width=\"6\" height=\"6\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1\"/></g>"
  },
  rules:{
    CHORGRUPPE:{sights:1,once:true,scene(x,{put,things}){put(x+52,things.chorgruppe,{back:true,room:104});return 134;}}
  }
});
motif("Speer landet im Autodach",{
  things:{
    comboAutoDach:"<g data-do=\"wobble\" data-t=\"6600\" data-a=\"2720\" data-b=\"3600\"><path d=\"M-26-6V-15Q-26-18-21-18L-13-19-7-29H8L16-19 23-17Q26-16 26-12V-6Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-11-19H13L7-27H-6Z\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.3\"/><circle cx=\"-15\" cy=\"-5\" r=\"5\" fill=\"#20242f\"/><circle cx=\"15\" cy=\"-5\" r=\"5\" fill=\"#20242f\"/></g><g data-do=\"phase\" data-t=\"6600\" data-a=\"2720\" data-b=\"6200\"><path d=\"M12-20 19-28M-18-32-14-29M20-32 16-29\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    comboAutoDach:{shown:"JAVELIN"}
  }
});
motif("Speer lässt Ballon platzen",{
  things:{
    comboBallonPlatzt:"<path d=\"M0 0V-24M0-24-8-38M0-24 8-38\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/><circle cx=\"-8\" cy=\"-41\" r=\"5\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle cx=\"8\" cy=\"-41\" r=\"5\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.2\"/><g data-do=\"phase\" data-t=\"6600\" data-a=\"0\" data-b=\"2390\"><path d=\"M0-24V-38\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/><circle cx=\"0\" cy=\"-41\" r=\"5.5\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g><g data-do=\"phase\" data-t=\"6600\" data-a=\"2390\" data-b=\"3800\"><path d=\"M-7-41-12-41M7-41 12-41M0-48V-53M-5-46-9-50M5-46 9-50\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    comboBallonPlatzt:{shown:"JAVELIN"}
  }
});
motif("Speer trifft Schwanenboot",{
  things:{
    comboBootSinkt:"<ellipse cx=\"0\" cy=\"-2\" rx=\"30\" ry=\"3.8\" fill=\"#cfe4fb\"/><g data-do=\"sink\" data-t=\"6600\" data-a=\"2720\"><path d=\"M-20-4Q-22-16-6-16H12Q20-16 18-4Z\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M13-14Q20-26 13-31Q8-32 10-27\" fill=\"none\" stroke=\"white\" stroke-width=\"4.2\" stroke-linecap=\"round\"/><path d=\"M13-14Q20-26 13-31Q8-32 10-27\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><path d=\"M10-29 6-28\" fill=\"none\" stroke=\"#e8602c\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></g><g data-do=\"phase\" data-t=\"6600\" data-a=\"0\" data-b=\"2720\"><circle cx=\"-3\" cy=\"-22\" r=\"3.2\" fill=\"#d6006e\"/><path d=\"M-3-19V-13\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\"/></g><g data-do=\"phase\" data-t=\"6600\" data-a=\"2720\" data-b=\"6600\"><ellipse cx=\"-4\" cy=\"-5\" rx=\"7\" ry=\"2.6\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle cx=\"-4\" cy=\"-12\" r=\"3.2\" fill=\"#d6006e\"/><path d=\"M-4-9V-5M-4-8 4-15M-4-8-11-14\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.9\" stroke-linecap=\"round\"/><circle cx=\"14\" cy=\"-10\" r=\"2\" fill=\"white\" stroke=\"#3a45d6\" stroke-width=\"1\"/><circle cx=\"19\" cy=\"-16\" r=\"1.5\" fill=\"white\" stroke=\"#3a45d6\" stroke-width=\"1\"/></g>"
  },
  rules:{
    comboBootSinkt:{shown:"JAVELIN"}
  }
});
motif("Speer spießt Brezel auf",{
  things:{
    comboBrezelSpeer:"<rect x=\"-18\" y=\"-16\" width=\"36\" height=\"16\" fill=\"#fff1c2\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M-21-16H21L17-24H-17Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><g data-do=\"wobble\" data-t=\"6600\" data-a=\"2720\" data-b=\"3700\"><path d=\"M-7-28Q0-36 7-28Q3-23 0-26Q-3-23-7-28Z\" fill=\"none\" stroke=\"#c58a4a\" stroke-width=\"2.6\" stroke-linecap=\"round\"/></g><g data-do=\"phase\" data-t=\"6600\" data-a=\"2720\" data-b=\"6200\"><path d=\"M-12-36-16-40M12-36 16-40M0-38V-43\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    comboBrezelSpeer:{shown:"JAVELIN"}
  }
});
motif("Diskus flitscht über Ententeich",{
  things:{
    comboEntenDiskus:"<ellipse cx=\"0\" cy=\"-2\" rx=\"26\" ry=\"3.5\" fill=\"#cfe4fb\"/><ellipse cx=\"-14\" cy=\"-5\" rx=\"4\" ry=\"2.4\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.1\"/><circle cx=\"-11\" cy=\"-8\" r=\"1.8\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1\"/><ellipse cx=\"15\" cy=\"-5\" rx=\"4\" ry=\"2.4\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.1\"/><circle cx=\"12\" cy=\"-8\" r=\"1.8\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1\"/><g data-do=\"phase\" data-t=\"6600\" data-a=\"2800\" data-b=\"6200\"><path d=\"M-6-4Q-3-12 0-4M2-4Q5-14 8-4\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    comboEntenDiskus:{shown:"DISCUS"}
  }
});
motif("Kugel erschreckt Frosch",{
  things:{
    comboFroschSprung:"<ellipse cx=\"0\" cy=\"-2\" rx=\"14\" ry=\"3\" fill=\"#cfe4fb\"/><g data-do=\"phase\" data-t=\"6600\" data-a=\"0\" data-b=\"2640\"><ellipse cx=\"2\" cy=\"-5\" rx=\"5.5\" ry=\"3.5\" fill=\"#2f7d4f\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle cx=\"-1\" cy=\"-9\" r=\"1.4\" fill=\"white\" stroke=\"#20242f\" stroke-width=\".8\"/></g><g data-do=\"phase\" data-t=\"6600\" data-a=\"2640\" data-b=\"6600\"><ellipse cx=\"4\" cy=\"-26\" rx=\"5.5\" ry=\"3.5\" fill=\"#2f7d4f\" stroke=\"#20242f\" stroke-width=\"1.2\"/><path d=\"M-1-24-5-18M9-24 13-18\" fill=\"none\" stroke=\"#2f7d4f\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path d=\"M4-34V-39M-2-32-6-36M10-32 14-36\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"1.5\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    comboFroschSprung:{shown:"SHOTPUT"}
  }
});
motif("Kugel läutet Dorfglocke",{
  things:{
    comboGlockeBimmelt:"<path d=\"M-12 0V-24H12V0\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><g data-do=\"wobble\" data-t=\"6600\" data-a=\"2640\" data-b=\"4200\"><path d=\"M-5-12Q-5-22 0-22Q5-22 5-12L7-8H-7Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.4\"/></g><g data-do=\"phase\" data-t=\"6600\" data-a=\"2640\" data-b=\"5800\"><path d=\"M-15-16Q-18-13-15-10M15-16Q18-13 15-10\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    comboGlockeBimmelt:{shown:"SHOTPUT"}
  }
});
motif("Speer steckt im Heuballen",{
  things:{
    comboHeuballen:"<g data-do=\"wobble\" data-t=\"6600\" data-a=\"2720\" data-b=\"3600\"><circle cx=\"0\" cy=\"-12\" r=\"12\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.8\"/><path d=\"M-6-12Q0-18 6-12Q0-6-6-12Z\" fill=\"none\" stroke=\"#c58a4a\" stroke-width=\"1.4\"/></g><g data-do=\"phase\" data-t=\"6600\" data-a=\"2720\" data-b=\"6000\"><path d=\"M-12-24-17-29M0-26 2-33M12-24 17-29\" fill=\"none\" stroke=\"#c58a4a\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    comboHeuballen:{shown:"JAVELIN"}
  }
});
motif("Hund fängt Diskus",{
  things:{
    comboHundDiskus:"<g data-do=\"phase\" data-t=\"6600\" data-a=\"0\" data-b=\"2800\"><path d=\"M-8-9H8M-6-9V0M6-9V0M-8-9-12-14M8-9 12-14\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><circle cx=\"-13\" cy=\"-15\" r=\"3\" fill=\"#d6006e\"/></g><g data-do=\"phase\" data-t=\"6600\" data-a=\"2800\" data-b=\"6600\"><g transform=\"translate(0 -9) rotate(-14)\"><path d=\"M-8-9H8M-6-9V0M6-9V0M-8-9-12-14M8-9 13-16\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><circle cx=\"-13\" cy=\"-15\" r=\"3\" fill=\"#d6006e\"/></g><path d=\"M-14-31-17-36M0-32V-37M12-29 16-34\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    comboHundDiskus:{shown:"DISCUS"}
  }
});
motif("Speer streift Hut (Comic-Beule)",{
  things:{
    comboHutBeule:"<g data-do=\"wobble\" data-t=\"6600\" data-a=\"2450\" data-b=\"3550\"><circle cx=\"0\" cy=\"-35\" r=\"3.8\" fill=\"#d6006e\"/><path d=\"M0-31V-15M0-24 7-20M0-24-7-20M0-15 5-7 6 0M0-15-5-7-6 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.4\" stroke-linecap=\"round\"/></g><g data-do=\"phase\" data-t=\"6600\" data-a=\"0\" data-b=\"2450\"><path d=\"M-7-38H7M-4-38-3-43H3L4-38Z\" fill=\"#2f7d4f\" stroke=\"#20242f\" stroke-width=\"1.1\"/></g><g data-do=\"phase\" data-t=\"6600\" data-a=\"2450\" data-b=\"6600\"><circle cx=\"0\" cy=\"-41\" r=\"2.6\" fill=\"#f7a8b8\" stroke=\"#d6006e\" stroke-width=\"1\"/><path d=\"M-11-49-9-46M11-49 9-46M0-53V-50\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><g transform=\"translate(11 -14) rotate(24)\"><path d=\"M-7-38H7M-4-38-3-43H3L4-38Z\" fill=\"#2f7d4f\" stroke=\"#20242f\" stroke-width=\"1.1\"/></g></g>"
  },
  rules:{
    comboHutBeule:{shown:"JAVELIN"}
  }
});
motif("Diskus landet im Zylinder",{
  things:{
    comboHutFangen:"<g data-do=\"wobble\" data-t=\"6600\" data-a=\"2800\" data-b=\"3800\"><path d=\"M-11-11H11M-7-11-6 0H6L7-11Z\" fill=\"#20242f\"/><path d=\"M-6-3H6\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"2\"/></g><g data-do=\"phase\" data-t=\"6600\" data-a=\"2800\" data-b=\"6200\"><path d=\"M-10-18-14-24M0-20V-26M10-18 14-24\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    comboHutFangen:{shown:"DISCUS"}
  }
});
motif("Kugelstoß-Strike in Kegel",{
  things:{
    comboKegelStrike:"<g data-do=\"phase\" data-t=\"6600\" data-a=\"0\" data-b=\"2640\"><path d=\"M-8 0V-11M0 0V-12M8 0V-11\" fill=\"none\" stroke=\"white\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M-8 0V-11M0 0V-12M8 0V-11\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.4\" stroke-linecap=\"round\"/><path d=\"M-9-8H-7M-1-9H1M7-8H9\" fill=\"none\" stroke=\"#d21f2b\" stroke-width=\"2\"/></g><g data-do=\"phase\" data-t=\"6600\" data-a=\"2640\" data-b=\"6600\"><path d=\"M-12-4-18-13M2-6 8-17M10-3 18-10\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M-4-19-8-24M4-20 8-25M0-22V-27\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    comboKegelStrike:{shown:"SHOTPUT"}
  }
});
motif("Speer trifft Kürbis",{
  things:{
    comboKuerbisSpeer:"<g data-do=\"wobble\" data-t=\"6600\" data-a=\"2720\" data-b=\"3700\"><ellipse cx=\"0\" cy=\"-9\" rx=\"12\" ry=\"9\" fill=\"#e8602c\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M0-18V-22\" fill=\"none\" stroke=\"#2f7d4f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g><g data-do=\"phase\" data-t=\"6600\" data-a=\"2720\" data-b=\"6000\"><circle cx=\"-11\" cy=\"-24\" r=\"1.6\" fill=\"#f2c230\"/><circle cx=\"0\" cy=\"-28\" r=\"1.6\" fill=\"#f2c230\"/><circle cx=\"11\" cy=\"-24\" r=\"1.6\" fill=\"#f2c230\"/></g>"
  },
  rules:{
    comboKuerbisSpeer:{shown:"JAVELIN"}
  }
});
motif("Maulwurf mit Bauhelm",{
  things:{
    comboMaulwurfHelm:"<path d=\"M-12 0Q0-12 12 0Z\" fill=\"#8a5a33\" stroke=\"#20242f\" stroke-width=\"1.5\"/><g data-do=\"phase\" data-t=\"6600\" data-a=\"2640\" data-b=\"6600\"><circle cx=\"0\" cy=\"-12\" r=\"4\" fill=\"#20242f\"/><path d=\"M-5-14Q0-20 5-14Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.1\"/><path d=\"M-8-21-11-24M8-21 11-24\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"1.4\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    comboMaulwurfHelm:{shown:"SHOTPUT"}
  }
});
motif("Diskus landet auf Picknick-Decke",{
  things:{
    comboPicknickDiskus:"<path d=\"M-22 0H22L18-5H-18Z\" fill=\"#efd2d9\" stroke=\"#d6006e\" stroke-width=\"1.2\"/><rect x=\"-14\" y=\"-13\" width=\"11\" height=\"8\" rx=\"1.5\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.3\"/><path d=\"M-12-13Q-8.5-18-5-13\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.2\"/><g data-do=\"phase\" data-t=\"6600\" data-a=\"2800\" data-b=\"6200\"><path d=\"M6-10 4-16M12-10 15-16\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    comboPicknickDiskus:{shown:"DISCUS"}
  }
});
motif("Diskus landet auf Pizzaturm",{
  things:{
    comboPizzaDeckel:"<g data-do=\"wobble\" data-t=\"6600\" data-a=\"2800\" data-b=\"3800\"><rect x=\"-9\" y=\"-4\" width=\"18\" height=\"4\" fill=\"#fff1c2\" stroke=\"#20242f\" stroke-width=\"1.2\"/><rect x=\"-8\" y=\"-8\" width=\"18\" height=\"4\" fill=\"#fff1c2\" stroke=\"#20242f\" stroke-width=\"1.2\"/><rect x=\"-10\" y=\"-12\" width=\"18\" height=\"4\" fill=\"#fff1c2\" stroke=\"#20242f\" stroke-width=\"1.2\"/><rect x=\"-8\" y=\"-16\" width=\"18\" height=\"4\" fill=\"#fff1c2\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g><g data-do=\"phase\" data-t=\"6600\" data-a=\"2800\" data-b=\"6200\"><path d=\"M-12-22-16-26M12-22 16-26\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    comboPizzaDeckel:{shown:"DISCUS"}
  }
});
motif("Kugel katapultiert Ball",{
  things:{
    comboWippeBall:"<path d=\"M0 0-4-7H4Z\" fill=\"#8a5a33\" stroke=\"#20242f\" stroke-width=\"1.3\"/><g data-do=\"phase\" data-t=\"6600\" data-a=\"0\" data-b=\"2640\"><path d=\"M-16-10 16-4\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><circle cx=\"14\" cy=\"-8\" r=\"3.6\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1.1\"/></g><g data-do=\"phase\" data-t=\"6600\" data-a=\"2640\" data-b=\"6600\"><path d=\"M-16-4 16-10\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><circle cx=\"14\" cy=\"-34\" r=\"3.6\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1.1\"/><path d=\"M14-27V-16\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.2\" stroke-dasharray=\"2 2\"/></g>"
  },
  rules:{
    comboWippeBall:{shown:"SHOTPUT"}
  }
});
motif("Speer trifft Bogenscheibe",{
  things:{
    comboZielscheibe:"<g data-do=\"wobble\" data-t=\"6600\" data-a=\"2720\" data-b=\"3600\"><path d=\"M0 0V-18M-6 0 0-16 6 0\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"1.8\"/><circle cx=\"0\" cy=\"-20\" r=\"8\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.5\"/><circle cx=\"0\" cy=\"-20\" r=\"5\" fill=\"#3a45d6\"/><circle cx=\"0\" cy=\"-20\" r=\"2.2\" fill=\"#f2c230\"/></g><g data-do=\"phase\" data-t=\"6600\" data-a=\"2720\" data-b=\"6200\"><path d=\"M-12-28-16-32M12-28 16-32M0-32V-37\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    comboZielscheibe:{shown:"JAVELIN"}
  }
});
motif('Kuh',{
  things:{
    cow:'<path class="w" stroke-width="2.4" stroke-linejoin="round" d="M-20-24H12l3-5h9l2 9-4 4h-7l-2 8h-31Z"/><path class="f" d="M-14-23h9q0 8-5 8-5-1-4-8ZM2-20h7v8q-7 0-7-8Z"/><path class="b" stroke-width="2.6" d="M-16-8V0M-10-8V0M4-8V0M10-8V0"/><path class="x" d="M-20-23q-5 4-3 11M15-29l-2-4M22-29l2-4"/><circle cx="25" cy="-18" r="2.4" fill="#d6006e"/>'
  },
  rules:{
    cow:{sights:1,weather:['sun','rain','mixed']}
  }
});
motif("Cowboy auf Pferd",{
  things:{
    cowboy:"<g data-do=\"bob\"><path d=\"M-14-12V0M-8-12V0M8-12V0M14-12V0\" fill=\"none\" stroke=\"#7a5230\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><path d=\"M-16-24H14V-12H-16ZM12-23 20-35 27-31 23-27 18-29 14-18Z\" fill=\"#b96f2d\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M-2-24 0-38M0-35 9-40M0-35-8-28\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-43\" r=\"4.2\" fill=\"#d6006e\"/><path d=\"M-8-46H8M-4-46-3-51H3L4-46Z\" fill=\"#8a5a33\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g><g data-do=\"along\" data-t=\"2400\" data-path=\"0 10 -48 0|450 12 -49 12|900 28 -44 18|1350 42 -28 24|1700 44 -16 10|2150 12 -47 0|2400 10 -48 0\"><path d=\"M-10 4Q-4 0 0 0\" fill=\"none\" stroke=\"#c58a4a\" stroke-width=\"1.5\"/><ellipse cx=\"6\" cy=\"0\" rx=\"8\" ry=\"3\" fill=\"none\" stroke=\"#c58a4a\" stroke-width=\"1.7\"/></g>"
  },
  rules:{
    COWBOY:{sights:1,once:true,
      scene(x,{put,things}){put(x+45,things.cowboy,{back:true,room:96});return 126}
    }
  }
});
// Only a dent: a warning triangle, and the two of them swap addresses.
motif('Blechschaden',{
  figures:{
    note:{time:1000,poses:[
      '1,-37 0,-29 0,-15 6,-22 10,-23 4,-22 11,-20 -3,-8 -4,0 3,-8 4,0',
      '2,-36.5 0,-29 0,-15 6,-22 10,-23 5,-23 13,-22 -3,-8 -4,0 3,-8 4,0'
    ],
      air:'<g data-do="follow" data-j="4"><path d="M-1-6H7V4H-1Z" fill="white" stroke="#20242f" stroke-width="1.3"/><path d="M1-3H5M1 0H5" stroke="#8b90a0" stroke-width="1"/></g>'}
  },
  things:{
    crash:'<g transform="translate(-34 0) scale(.8)"><path d="M-32-6V-15Q-32-19-27-19L-17-20-9-32H9L19-20 28-18Q32-17 32-12V-6Z" fill="#9fb0f5" stroke="#20242f" stroke-width="3" stroke-linejoin="round"/><path d="M-14-20H16L8-29H-7Z" fill="white" stroke="#20242f" stroke-width="1.8"/><circle cx="-18" cy="-5" r="6" fill="#20242f"/><circle cx="-18" cy="-5" r="2.4" fill="white"/><circle cx="18" cy="-5" r="6" fill="#20242f"/><circle cx="18" cy="-5" r="2.4" fill="white"/></g><g transform="translate(20 0) scale(-.8 .8)"><path d="M-32-6V-15Q-32-19-27-19L-17-20-9-32H9L19-20 28-18Q32-17 32-12V-6Z" fill="#f2c230" stroke="#20242f" stroke-width="3" stroke-linejoin="round"/><path d="M-14-20H16L8-29H-7Z" fill="white" stroke="#20242f" stroke-width="1.8"/><circle cx="-18" cy="-5" r="6" fill="#20242f"/><circle cx="-18" cy="-5" r="2.4" fill="white"/><circle cx="18" cy="-5" r="6" fill="#20242f"/><circle cx="18" cy="-5" r="2.4" fill="white"/></g><path d="M-8-15-5-11-9-9-4-6M-6-15-9-12-5-9-9-6" fill="none" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><g data-do="pulse" data-p="0"><circle cx="-8" cy="-26" r="4" fill="#c3c7d0"/><circle cx="-4" cy="-33" r="5" fill="#dfe2ea"/></g><path d="M56 0 63-13 70 0Z" fill="white" stroke="#d21f2b" stroke-width="2.6" stroke-linejoin="round"/>'
  },
  rules:{
    CRASH:{sights:2,once:true,wide:true,
      scene(x,{put,person,things}){put(x+50,things.crash,{back:true,room:140});person(x+42,'note');person(x+66,'listen',{left:true});return 180}
    }
  }
});
motif("Curling",{
  things:{
    curling:"<path d=\"M-44 0H44\" fill=\"none\" stroke=\"#cfe4fb\" stroke-width=\"3\"/><g transform=\"translate(-22 0)\"><circle cx=\"2\" cy=\"-34\" r=\"3.6\" fill=\"#d6006e\"/><path d=\"M0-30-2-15M0-24 8-16M-2-15 4-7 6 0M-2-15-6-7-8 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.3\" stroke-linecap=\"round\"/><path d=\"M8-16 14-2H18\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"2\" stroke-linecap=\"round\"/></g><g transform=\"translate(16 0)\"><rect x=\"-7\" y=\"-8\" width=\"14\" height=\"7\" rx=\"3\" fill=\"#8b90a0\" stroke=\"#20242f\" stroke-width=\"1.5\"/><path d=\"M-3-8V-11H4\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"2\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    CURLING:{sights:1,once:true,weather:['winter'],scene(x,{put,things}){put(x+48,things.curling,{back:true,room:96});return 126;}}
  }
});
motif("Cybercab",{
  things:{
    cybercab:"<path d=\"M-32-6V-14L-18-26Q0-30 18-24L32-13V-6Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><path d=\"M-16-19Q0-25 16-19L24-13H-22Z\" fill=\"#20242f\"/><circle cx=\"0\" cy=\"-29\" r=\"3\" fill=\"#8fa0f0\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle data-do=\"pulse\" data-p=\"0\" cx=\"0\" cy=\"-29\" r=\"6\" fill=\"#8fa0f0\" fill-opacity=\".4\"/><circle cx=\"-18\" cy=\"-5\" r=\"6\" fill=\"#20242f\"/><circle cx=\"-18\" cy=\"-5\" r=\"2.4\" fill=\"white\"/><path data-do=\"spin\" data-x=\"-18\" data-y=\"-5\" data-r=\"6\" d=\"M-3.9 0H3.9M0 -3.9V3.9\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/><circle cx=\"18\" cy=\"-5\" r=\"6\" fill=\"#20242f\"/><circle cx=\"18\" cy=\"-5\" r=\"2.4\" fill=\"white\"/><path data-do=\"spin\" data-x=\"18\" data-y=\"-5\" data-r=\"6\" d=\"M-3.9 0H3.9M0 -3.9V3.9\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/>"
  },
  rules:{
    cybercab:{sights:1,dark:1,drive:215,once:true}
  }
});
motif("Historische Dampflok",{
  things:{
    dampflok:"<rect x=\"-32\" y=\"-34\" width=\"22\" height=\"26\" fill=\"#20242f\" stroke=\"#20242f\" stroke-width=\"1.6\"/><rect x=\"-27\" y=\"-30\" width=\"10\" height=\"9\" fill=\"#cfe4fb\"/><rect x=\"-10\" y=\"-24\" width=\"38\" height=\"16\" rx=\"2\" fill=\"#20242f\"/><path d=\"M16-24V-38H24V-24Z\" fill=\"#20242f\"/><path d=\"M28-10 36-4H28Z\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1.4\"/><circle cx=\"-20\" cy=\"-7\" r=\"7\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1.8\"/><circle cx=\"-2\" cy=\"-7\" r=\"7\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1.8\"/><circle cx=\"18\" cy=\"-5\" r=\"5\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1.6\"/><circle cx=\"16\" cy=\"-43\" r=\"4\" fill=\"#dfe2ea\"/><circle cx=\"8\" cy=\"-46\" r=\"5\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    dampflok:{sights:1,once:true,drive:95}
  }
});
motif('Rehe',{
  things:{
    deer:'<g transform="translate(-14) scale(1)"><path d="M-14-22H5l5-9-1-5 9 4 4 4-7 2-4 12H-13Z" fill="#a67c52" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M-12-12V0M-7-12V0M4-11V0M8-12V0" stroke="#a67c52" stroke-width="3" stroke-linecap="round"/><circle class="f" cx="22" cy="-28" r="1.5"/><path class="x" d="M11-36q-5-5-3-12M9-42l-6-2M13-36q3-6 8-9M16-41l1-7"/></g><g transform="translate(30) scale(0.8)"><path d="M-14-22H5l5-9-1-5 9 4 4 4-7 2-4 12H-13Z" fill="#a67c52" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M-12-12V0M-7-12V0M4-11V0M8-12V0" stroke="#a67c52" stroke-width="3" stroke-linecap="round"/><circle class="f" cx="22" cy="-28" r="1.5"/></g>'
  },
  rules:{
    deer:{sights:1,dark:1}
  }
});
motif("Lieferroboter",{
  things:{
    deliveryBot:"<rect x=\"-13\" y=\"-16\" width=\"26\" height=\"12\" rx=\"3\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.8\"/><path d=\"M-13-10H13\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"1.6\"/><circle cx=\"-8\" cy=\"-3\" r=\"3\" fill=\"#20242f\"/><circle cx=\"0\" cy=\"-3\" r=\"3\" fill=\"#20242f\"/><circle cx=\"8\" cy=\"-3\" r=\"3\" fill=\"#20242f\"/><path d=\"M-10-16V-32L-2-29-10-26\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1.2\"/>"
  },
  rules:{
    deliveryBot:{sights:1,once:true,roam:22}
  }
});
motif('Demonstration',{
  figures:{
    protest:{time:1100,poses:[
      '1,-34 0,-27 0,-13 5,-28 7,-36 -5,-21 -3,-15 5,-7 6,0 -3,-6 -7,0',
      '1,-34.5 0,-27 0,-13 5,-29 7,-38 -5,-21 -3,-15 -3,-6 -5,-1 4,-7 3,0'
    ],
      air:'<g data-do="follow" data-j="4"><path class="a" d="M0 4V-8"/><rect class="w" x="-9" y="-23" width="18" height="16" rx="2"/><path class="r" stroke-width="2.6" d="M0-20v6M0-10.5h0"/></g>'}
  },
  rules:{
    DEMO:{sights:1,weather:['sun','mixed'],once:true,wide:true,group:true,slow:true,
      scene(x,{person}){for(let i=0;i<4;i++)person(x+i*27,i===3?'drummer':'protest',{v:-13,left:true});return 150}
    }
  }
});
motif("Hongkong Ding-Ding",{
  things:{
    dingDing:"<rect x=\"-24\" y=\"-48\" width=\"48\" height=\"40\" rx=\"3\" fill=\"#2f7d4f\" stroke=\"#20242f\" stroke-width=\"2\"/><rect x=\"-24\" y=\"-48\" width=\"48\" height=\"6\" rx=\"2\" fill=\"#fff1c2\" stroke=\"#20242f\" stroke-width=\"1.4\"/><path d=\"M-24-26H24\" fill=\"none\" stroke=\"#fff1c2\" stroke-width=\"2.4\"/><rect x=\"-19\" y=\"-40\" width=\"8\" height=\"11\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.1\"/><rect x=\"-9\" y=\"-40\" width=\"8\" height=\"11\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.1\"/><rect x=\"1\" y=\"-40\" width=\"8\" height=\"11\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.1\"/><rect x=\"11\" y=\"-40\" width=\"8\" height=\"11\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.1\"/><rect x=\"-19\" y=\"-22\" width=\"8\" height=\"11\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.1\"/><rect x=\"-9\" y=\"-22\" width=\"8\" height=\"11\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.1\"/><rect x=\"1\" y=\"-22\" width=\"8\" height=\"11\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.1\"/><rect x=\"11\" y=\"-22\" width=\"8\" height=\"11\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.1\"/><path d=\"M-6-48 0-56 6-48M-6-56H6\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\"/><circle cx=\"-13\" cy=\"-5\" r=\"4.5\" fill=\"#20242f\"/><circle cx=\"13\" cy=\"-5\" r=\"4.5\" fill=\"#20242f\"/>"
  },
  rules:{
    dingDing:{sights:1,once:true,drive:82}
  }
});
motif('Diskuswerfen',{
  figures:{
    discus:{time:6600,poses:[
      '-2,-34 0,-27 0,-13 -7,-25 -15,-27 7,-24 13,-26 4,-7 6,0 -5,-6 -8,0',
      '-2,-34 0,-27 0,-13 -7,-25 -15,-27 7,-24 13,-26 4,-7 6,0 -5,-6 -8,0',
      '0,-34 0,-27 0,-13 2,-23 3,-19 -2,-23 -3,-20 1,-7 1,0 -1,-7 -1,0',
      '2,-34 0,-27 0,-13 7,-25 15,-27 -7,-24 -13,-26 5,-7 8,0 -4,-6 -6,0',
      '0,-34 0,-27 0,-13 2,-23 3,-19 -2,-23 -3,-20 1,-7 1,0 -1,-7 -1,0',
      '-2,-34 0,-27 0,-13 -7,-25 -15,-27 7,-24 13,-26 4,-7 6,0 -5,-6 -8,0',
      '4,-37 2,-29 0,-15 9,-31 17,-36 -5,-26 -12,-24 5,-8 7,0 -5,-8 -10,-1',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M-4 1H4L3 12.5H-6Z" fill="#d6006e" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-3.4 4H2.8L2.3 9.5H-4Z" fill="white" stroke="#20242f" stroke-width="0.8" stroke-linejoin="round"/></g><g data-do="follow" data-j="4"><g data-do="phase" data-t="6600" data-a="0" data-b="1800"><ellipse rx="5" ry="1.8" fill="#e8602c" stroke="#20242f" stroke-width="1.1"/></g></g><g data-do="along" data-t="6600" data-path="1800 17 -36 -12|2050 64 -52 -8|2300 116 -54 0|2550 164 -38 8|2800 202 -2 0|6000 210 -2 0"><ellipse rx="5" ry="1.8" fill="#e8602c" stroke="#20242f" stroke-width="1.1"/></g>'}
  },
  rules:{
    DISCUS:{sights:1,weather:['sun','rain','mixed'],day:true,once:true,wide:true,
      scene(x,{throwing}){throwing(x,'discus',235)}
    }
  }
});
motif('Hund am Baum',{
  things:{
    dogTree:'<path d="M-3.5 1Q-2-6-2.5-26H3.5Q3-6 5 1Z" fill="#8a5a33" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M-10-23q-9-1-9-9 0-6 6-8 0-9 9-10 7-6 13 1 9 0 9 9 5 4 2 10-3 7-10 7Z" fill="#2f8a63" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M-9-37l3-3M2-43l3-3M8-33l3-3M-3-30l3-3" stroke="#1d6b4f" stroke-width="1.6" stroke-linecap="round"/><g transform="translate(24 0)"><path d="M-9-13H8M-8-12-6-6-7 0M7-12 6 0M9-12 11-6 10 0" fill="none" stroke="#20242f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-9-12-14-9-17-12" fill="none" stroke="#20242f" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-10-12.5H9V-17H-10Z" fill="#20242f" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M8-15 12-22" stroke="#20242f" stroke-width="4" stroke-linecap="round"/><path d="M10-26H16L21-22.5V-20H11Z" fill="#20242f" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M11-26 9-20" stroke="#d6006e" stroke-width="3" stroke-linecap="round"/><path d="M-10-16-15-22" stroke="#20242f" stroke-width="2.4" stroke-linecap="round"/><path data-do="pulse" data-p="0" d="M-11-10Q-15-9-17-5" fill="none" stroke="#f2c230" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="2 2.5"/></g>'
  },
  rules:{
    dogTree:{sights:1,weather:['sun','rain','mixed']}
  }
});
motif('Dönerstand',{
  things:{
    doner:'<path class="w" stroke-width="3" stroke-linejoin="round" d="M-28-5V-36H28V-5Z"/><path d="M-20-31H12V-17H-20Z" fill="#dfe2ea"/><circle cx="-4" cy="-25.5" r="4" fill="#d6006e"/><path d="M-4-21V-17" stroke="#20242f" stroke-width="3.2"/><path class="b" stroke-width="2.6" d="M-23-17H15"/><path class="w" stroke-width="2.2" stroke-linejoin="round" d="M-20-36H12L17-29H-25Z"/><path class="r" d="M-13-35l-2 5M-4-35V-30M5-35l2 5"/><path class="x" stroke-width="2" d="M0-56V-36M-6-36H6"/><path d="M-9-53H9L4-39H-4Z" fill="#c4622d" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M-7-49.5H7M-6-46H6M-5-42.5H5" stroke="#f2c230" stroke-width="1.3"/><circle class="f" cx="-13" cy="-3" r="4"/><circle class="f" cx="15" cy="-3" r="4"/><path class="x" d="M28-7H35V0"/>'
  },
  rules:{
    doner:{sights:1,once:true,litter:true},
    DONER:{place:84}
  }
});
motif("Roter Doppeldeckerbus",{
  things:{
    doppeldeckerBus:"<rect x=\"-32\" y=\"-42\" width=\"64\" height=\"36\" rx=\"4\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"2\"/><path d=\"M-32-24H32\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\"/><rect x=\"-26\" y=\"-38\" width=\"11\" height=\"9\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.2\"/><rect x=\"-11\" y=\"-38\" width=\"11\" height=\"9\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.2\"/><rect x=\"4\" y=\"-38\" width=\"11\" height=\"9\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.2\"/><rect x=\"18\" y=\"-38\" width=\"10\" height=\"9\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.2\"/><rect x=\"-26\" y=\"-20\" width=\"12\" height=\"9\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.2\"/><rect x=\"-8\" y=\"-20\" width=\"12\" height=\"9\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.2\"/><rect x=\"10\" y=\"-20\" width=\"14\" height=\"9\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle cx=\"-18\" cy=\"-5\" r=\"5.5\" fill=\"#20242f\"/><circle cx=\"18\" cy=\"-5\" r=\"5.5\" fill=\"#20242f\"/>"
  },
  rules:{
    doppeldeckerBus:{sights:1,once:true,drive:110}
  }
});
motif("Driving Range",{
  things:{
    drivingRange:"<path d=\"M-38 1H-16V-3H-38Z\" fill=\"#2f7d4f\" stroke=\"#20242f\" stroke-width=\"1.4\"/><path d=\"M-24-3Q4-42 34-8\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.4\" stroke-dasharray=\"3 3\"/><circle data-do=\"toss\" data-w=\"54\" data-h=\"32\" cx=\"-24\" cy=\"-6\" r=\"2.2\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1\"/><path d=\"M28 1V-18\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M28-18 38-15 28-12Z\" fill=\"#e8602c\" stroke=\"#20242f\" stroke-width=\"1.2\"/>"
  },
  rules:{
    drivingRange:{sights:1,day:true,weather:["sun","mixed"],once:true}
  }
});
motif('Enten',{
  things:{
    ducks:'<g transform="translate(20) scale(1)"><path d="M-9-6q8 3 11-2l2-6a4 4 0 0 1 8 1l3 1-4 1q0 9-9 10-9 0-11-5Z" fill="#f2c230" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path class="x" d="M0-1V1M4-1V1"/></g><g data-do="bob"><g transform="translate(2) scale(0.55)"><path d="M-9-6q8 3 11-2l2-6a4 4 0 0 1 8 1l3 1-4 1q0 9-9 10-9 0-11-5Z" fill="#f2c230" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path class="x" d="M0-1V1M4-1V1"/></g><g transform="translate(-12) scale(0.55)"><path d="M-9-6q8 3 11-2l2-6a4 4 0 0 1 8 1l3 1-4 1q0 9-9 10-9 0-11-5Z" fill="#f2c230" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path class="x" d="M0-1V1M4-1V1"/></g></g><g transform="translate(-26) scale(0.55)"><path d="M-9-6q8 3 11-2l2-6a4 4 0 0 1 8 1l3 1-4 1q0 9-9 10-9 0-11-5Z" fill="#f2c230" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path class="x" d="M0-1V1M4-1V1"/></g>'
  },
  rules:{
    ducks:{sights:1,weather:['sun','rain','mixed'],roam:11}
  }
});
// A well as in Franconia at Easter, with garlands and painted eggs.
motif('Osterbrunnen',{
  things:{
    easterWell:'<path d="M-28-12H28L25 1H-25Z" fill="#dfe2ea" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M-25-11H25" fill="none" stroke="#3a45d6" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M-5-12V-25M5-12V-25" fill="none" stroke="#20242f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-26-12V-22Q-24-42 0-46 24-42 26-22V-12" fill="none" stroke="#2f7d4f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-26-26Q0-16 26-26" fill="none" stroke="#2f7d4f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="-26" cy="-17" rx="2.7" ry="3.5" fill="#d6006e" stroke="#20242f" stroke-width=".9"/><path d="M-28.2 -17H-23.8" stroke="white" stroke-width="1"/><ellipse cx="-25" cy="-28" rx="2.7" ry="3.5" fill="#f2c230" stroke="#20242f" stroke-width=".9"/><path d="M-27.2 -28H-22.8" stroke="white" stroke-width="1"/><ellipse cx="-18" cy="-38" rx="2.7" ry="3.5" fill="#3a45d6" stroke="#20242f" stroke-width=".9"/><path d="M-20.2 -38H-15.8" stroke="white" stroke-width="1"/><ellipse cx="-8" cy="-44" rx="2.7" ry="3.5" fill="#e8602c" stroke="#20242f" stroke-width=".9"/><path d="M-10.2 -44H-5.8" stroke="white" stroke-width="1"/><ellipse cx="8" cy="-44" rx="2.7" ry="3.5" fill="#6f7bf0" stroke="#20242f" stroke-width=".9"/><path d="M5.8 -44H10.2" stroke="white" stroke-width="1"/><ellipse cx="18" cy="-38" rx="2.7" ry="3.5" fill="#d6006e" stroke="#20242f" stroke-width=".9"/><path d="M15.8 -38H20.2" stroke="white" stroke-width="1"/><ellipse cx="25" cy="-28" rx="2.7" ry="3.5" fill="#f2c230" stroke="#20242f" stroke-width=".9"/><path d="M22.8 -28H27.2" stroke="white" stroke-width="1"/><ellipse cx="26" cy="-17" rx="2.7" ry="3.5" fill="#3a45d6" stroke="#20242f" stroke-width=".9"/><path d="M23.8 -17H28.2" stroke="white" stroke-width="1"/><ellipse cx="-13" cy="-21" rx="2.7" ry="3.5" fill="#e8602c" stroke="#20242f" stroke-width=".9"/><path d="M-15.2 -21H-10.8" stroke="white" stroke-width="1"/><ellipse cx="0" cy="-19.5" rx="2.7" ry="3.5" fill="#6f7bf0" stroke="#20242f" stroke-width=".9"/><path d="M-2.2 -19.5H2.2" stroke="white" stroke-width="1"/><ellipse cx="13" cy="-21" rx="2.7" ry="3.5" fill="#d6006e" stroke="#20242f" stroke-width=".9"/><path d="M10.8 -21H15.2" stroke="white" stroke-width="1"/><path d="M0-46V-51" fill="none" stroke="#2f7d4f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M0-52Q-9-60-9-53-9-49 0-51 9-49 9-53 9-60 0-52Z" fill="#f2c230" stroke="#20242f" stroke-width="1.1" stroke-linejoin="round"/><path data-do="pulse" data-p="0" d="M0-26Q-7-25-8-13M0-26Q7-25 8-13" fill="none" stroke="#8fa0f0" stroke-width="1.8" stroke-linecap="round"/>'
  },
  rules:{
    easterWell:{sights:1,weather:['sun','rain','mixed'],once:true}
  }
});
motif("Einhorn mit Glitzer",{
  things:{
    einhorn:"<path d=\"M-12-10V0M-6-10V0M6-10V0M12-10V0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\"/><path d=\"M-14-18H12L15-10H-14Z\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M10-18 16-30 22-27 18-23 13-12Z\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M18-30 25-40\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M-14-16Q-22-14-20-6\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"26\" cy=\"-42\" r=\"1.5\" fill=\"#f2c230\"/><circle cx=\"-22\" cy=\"-22\" r=\"1.5\" fill=\"#d6006e\"/>"
  },
  rules:{
    einhorn:{sights:1,once:true,}
  }
});
motif("Eisstockschießen",{
  things:{
    eisstock:"<path d=\"M-42 0H42\" fill=\"none\" stroke=\"#cfe4fb\" stroke-width=\"3\"/><g transform=\"translate(-22 0)\"><circle cx=\"2\" cy=\"-34\" r=\"3.5\" fill=\"#d6006e\"/><path d=\"M0-30-2-15M0-24 10-14M-2-15 5 0M-2-15-6 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g><rect x=\"6\" y=\"-6\" width=\"14\" height=\"5\" rx=\"2\" fill=\"#8a5a33\" stroke=\"#20242f\" stroke-width=\"1.3\"/><path d=\"M13-6V-14\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linecap=\"round\"/><rect x=\"30\" y=\"-4\" width=\"6\" height=\"4\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1\"/>"
  },
  rules:{
    EISSTOCK:{sights:1,once:true,weather:['winter'],scene(x,{put,things}){put(x+46,things.eisstock,{back:true,room:92});return 122;}}
  }
});
motif("Eiswagen",{
  things:{
    eiswagen:"<rect x=\"-34\" y=\"-30\" width=\"68\" height=\"24\" rx=\"4\" fill=\"#f7a8b8\" stroke=\"#20242f\" stroke-width=\"1.8\"/><rect x=\"-24\" y=\"-24\" width=\"26\" height=\"12\" fill=\"#fff1c2\" stroke=\"#20242f\" stroke-width=\"1.4\"/><rect x=\"10\" y=\"-24\" width=\"16\" height=\"12\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.4\"/><path d=\"M-4-30 0-42 4-30Z\" fill=\"#e6b06b\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle cx=\"0\" cy=\"-44\" r=\"4.5\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle cx=\"-18\" cy=\"-5\" r=\"5.5\" fill=\"#20242f\"/><circle cx=\"18\" cy=\"-5\" r=\"5.5\" fill=\"#20242f\"/>"
  },
  rules:{
    EISWAGEN:{sights:1,once:true,day:true,weather:['sun'],scene(x,{put,things}){put(x+44,things.eiswagen,{back:true,room:88});return 118;}}
  }
});
motif("Elefant erfrischt Läufer",{
  things:{
    elefantDusche:'<g transform="translate(-26 0)"><path d="M-12-9V0M-5-9V0M5-9V0M12-9V0" fill="none" stroke="#8b90a0" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="0" cy="-16" rx="15" ry="10" fill="#c3c7d0" stroke="#20242f" stroke-width="1.6"/><path d="M13-18Q22-20 20-33" fill="none" stroke="#c3c7d0" stroke-width="4" stroke-linecap="round"/><path d="M13-18Q22-20 20-33" fill="none" stroke="#20242f" stroke-width="1.6" stroke-linecap="round"/></g><g data-do="phase" data-t="2800" data-a="600" data-b="2200"><path d="M-6-35Q10-50 26-38M-4-34Q12-46 28-34" fill="none" stroke="#3a45d6" stroke-width="1.6" stroke-dasharray="3 2"/></g><g transform="translate(26 0)"><circle cx="0" cy="-35" r="3.6" fill="#d6006e"/><path d="M0-31V-15M0-24-7-20M0-15 5-7 6 0M0-15-5-7-6 0" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/><g data-do="phase" data-t="2800" data-a="0" data-b="1200"><path d="M0-24 7-20" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/></g><g data-do="phase" data-t="2800" data-a="1200" data-b="2800"><path d="M0-24 9-33" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/><path d="M13-35 16-38M14-31H18" fill="none" stroke="#f2c230" stroke-width="1.5" stroke-linecap="round"/></g></g>'
  },
  rules:{
    ELEFANTDUSCHE:{sights:1,once:true,day:true,weather:['sun'],scene(x,{put,things}){put(x+52,things.elefantDusche,{back:true,shift:0,room:104});return 134;}}
  }
});
motif("Elefant mit Wasserfontäne",{
  things:{
    elefantWasser:"<path d=\"M-16-10V0M-8-10V0M6-10V0M14-10V0\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"3.6\" stroke-linecap=\"round\"/><ellipse cx=\"0\" cy=\"-18\" rx=\"18\" ry=\"12\" fill=\"#c3c7d0\" stroke=\"#20242f\" stroke-width=\"1.8\"/><ellipse cx=\"-10\" cy=\"-20\" rx=\"6\" ry=\"9\" fill=\"#dfe2ea\" stroke=\"#20242f\" stroke-width=\"1.4\"/><path d=\"M16-20Q26-22 24-36\" fill=\"none\" stroke=\"#c3c7d0\" stroke-width=\"4.5\" stroke-linecap=\"round\"/><path d=\"M16-20Q26-22 24-36\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path d=\"M24-38Q16-50 4-44M24-38Q32-50 38-42\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"1.6\" stroke-dasharray=\"3 2\"/>"
  },
  rules:{
    elefantWasser:{sights:1,once:true,}
  }
});
motif('Volksfest',{
  things:{
    ferris:'<path class="b" stroke-width="2.8" d="M-13 1 0-32 13 1"/><g data-do="spin" data-x="0" data-y="-32" data-r="90"><path class="a" stroke-width="1.4" d="M0 0 22.0 0.0M0 0 15.6 15.6M0 0 0.0 22.0M0 0 -15.6 15.6M0 0 -22.0 0.0M0 0 -15.6 -15.6M0 0 -0.0 -22.0M0 0 15.6 -15.6"/><circle r="22" fill="none" stroke="#20242f" stroke-width="2"/><circle cx="22.0" cy="0.0" r="3.6" fill="#d6006e" stroke="#20242f" stroke-width="1.2"/><circle cx="15.6" cy="15.6" r="3.6" fill="#3a45d6" stroke="#20242f" stroke-width="1.2"/><circle cx="0.0" cy="22.0" r="3.6" fill="#f2c230" stroke="#20242f" stroke-width="1.2"/><circle cx="-15.6" cy="15.6" r="3.6" fill="#d6006e" stroke="#20242f" stroke-width="1.2"/><circle cx="-22.0" cy="0.0" r="3.6" fill="#3a45d6" stroke="#20242f" stroke-width="1.2"/><circle cx="-15.6" cy="-15.6" r="3.6" fill="#f2c230" stroke="#20242f" stroke-width="1.2"/><circle cx="-0.0" cy="-22.0" r="3.6" fill="#d6006e" stroke="#20242f" stroke-width="1.2"/><circle cx="15.6" cy="-15.6" r="3.6" fill="#3a45d6" stroke="#20242f" stroke-width="1.2"/></g><circle cx="0" cy="-32" r="3" fill="#d6006e"/>',
    stall:'<path class="w" stroke-width="2.2" d="M-16 1V-20H16V1Z"/><path d="M-20-20 0-36 20-20Z" fill="#f2c230" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M-9-20-3-34 3-34 9-20Z" fill="#d6006e"/><path class="x" d="M-16-9H16M0-36V-43"/><path d="M0-44 8-41 0-38Z" fill="#3a45d6"/>'
  },
  rules:{
    FAIR:{sights:1,dark:1,weather:['sun','mixed'],once:true,wide:true,
      scene(x,{put,person,things}){put(x+12,things.ferris,{back:true});put(x+58,things.stall,{back:true});person(x+92,'balloons',{left:true});return 170}
    }
  }
});
motif("Faultier am Ast",{
  things:{
    faultierAst:"<path d=\"M-22 0V-38H22\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><path d=\"M-4-38V-28M10-38V-28\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><ellipse cx=\"3\" cy=\"-25\" rx=\"9\" ry=\"5\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.5\"/><circle cx=\"-7\" cy=\"-24\" r=\"4.2\" fill=\"#dfe2ea\" stroke=\"#20242f\" stroke-width=\"1.4\"/><circle cx=\"-8.5\" cy=\"-24.5\" r=\"1\" fill=\"#20242f\"/><circle cx=\"-5.5\" cy=\"-24.5\" r=\"1\" fill=\"#20242f\"/>"
  },
  rules:{
    faultierAst:{sights:1,once:true,}
  }
});
motif('Bauzaun',{
  things:{
    fence:'<path class="x" stroke-width="2.4" d="M-17 1V-20M17 1V-20"/><path d="M-22-21H22V-12H-22Z" fill="white" stroke="#20242f" stroke-width="1.6"/><path d="M-22-12l8-9h7l-8 9ZM-6-12l8-9h7l-8 9ZM10-12l8-9h4v3l-5 6Z" fill="#d6006e"/><circle data-do="pulse" data-p="0" cx="-17" cy="-24" r="3" fill="#f2c230"/><circle data-do="pulse" data-p=".5" cx="17" cy="-24" r="3" fill="#f2c230"/>'
  },
  rules:{
    fence:{shown:'WORKS'}
  }
});
motif("Fecht-Duell",{
  things:{
    fencer:"<g transform=\"translate(-26 0)\"><circle cx=\"2\" cy=\"-35\" r=\"4\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M0-31V-15M0-24 12-26M0-24-8-28M0-15 8-6 10 0M0-15-8-6-10 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M12-26 30-28\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/></g><g transform=\"translate(26 0)\"><circle cx=\"-2\" cy=\"-35\" r=\"4\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M0-31V-15M0-24-12-26M0-24 8-28M0-15-8-6-10 0M0-15 8-6 10 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M-12-26-30-28\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/></g>"
  },
  rules:{
    FENCER:{sights:1,once:true,scene(x,{put,things}){put(x+45,things.fencer,{back:true,room:90});return 120;}}
  }
});
// Fibre for everybody: a reel of orange pipe, a trench, a grey box, and the light is running through already.
motif('Glasfaserbaustelle',{
  things:{
    fibre:'<path d="M-52 1H-24" fill="none" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-24 0H40V3H-24Z" fill="#8a5a33"/><path d="M52 1Q56-9 64-7 72-8 75 1Z" fill="#b98a5e" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M-34-3Q-14-20-6-2 0 4 40 1" fill="none" stroke="#e8602c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle data-do="pulse" data-p="0" cx="-25" cy="-10" r="1.7" fill="#ffe873"/><circle data-do="pulse" data-p="0.25" cx="-14" cy="-12" r="1.7" fill="#ffe873"/><circle data-do="pulse" data-p="0.5" cx="-6" cy="-2" r="1.7" fill="#ffe873"/><circle data-do="pulse" data-p="0.75" cx="14" cy="1" r="1.7" fill="#ffe873"/><circle cx="-38" cy="-13" r="14" fill="#c58a4a" stroke="#20242f" stroke-width="2"/><circle cx="-38" cy="-13" r="9" fill="#e8602c" stroke="#20242f" stroke-width="1.3"/><circle cx="-38" cy="-13" r="5.6" fill="none" stroke="#20242f" stroke-width="1"/><circle cx="-38" cy="-13" r="3" fill="#c58a4a" stroke="#20242f" stroke-width="1.2"/><path d="M44 1V-15H53V1Z" fill="#9aa0ae" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M46-11H51M46-8H51" fill="none" stroke="#20242f" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><circle data-do="pulse" data-p=".2" cx="48.5" cy="-3.5" r="1.2" fill="#2f7d4f"/>'
  },
  rules:{
    FIBRE:{sights:2,weather:['sun','rain','mixed'],once:true,wide:true,
      scene(x,{put,person,things}){put(x+50,things.fibre,{room:140});person(x+58,'worker',{back:true});put(x+140,things.fence);return 190}
    }
  }
});
motif("Kleiner Findling",{
  things:{
    findling:"<path d=\"M-14 0-12-10-2-14 10-11 14 0Z\" fill=\"#c3c7d0\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M-6-12Q0-15 6-11\" fill=\"none\" stroke=\"#2d9a59\" stroke-width=\"2\" stroke-linecap=\"round\"/>"
  },
  rules:{
    findling:{leap:true,}
  }
});
motif("Tisch mit Fingerhaklern",{
  things:{
    fingerhakler:"<path d=\"M-16-14H16M-12-14V1M12-14V1\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><path d=\"M-32-12V0M-26-12V-24M-26-22-8-18M-26-12-18-8-18 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><circle cx=\"-26\" cy=\"-30\" r=\"4.4\" fill=\"#d6006e\"/><path d=\"M32-12V0M26-12V-24M26-22 8-18M26-12 18-8 18 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><circle cx=\"26\" cy=\"-30\" r=\"4.4\" fill=\"#d6006e\"/><path data-do=\"bob\" d=\"M-8-18H8\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"2.6\" stroke-linecap=\"round\"/>"
  },
  rules:{
    FINGERHAKLER:{sights:1,day:true,once:true,
      scene(x,{put,things}){put(x+48,things.fingerhakler,{back:true,room:96});return 126}
    }
  }
});
motif('Feuerwehrauto',{
  things:{
    fire:'<path d="M-44-6V-29H16V-34H33Q37-34 39-30L44-19 47-17V-6Z" fill="#d21f2b" stroke="#20242f" stroke-width="2.4" stroke-linejoin="round"/><path d="M-43-12H46V-8.5H-43Z" fill="white"/><path d="M21-30H32Q34-30 35-28L39-19H21Z" fill="white" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><circle cx="29" cy="-23" r="3.8" fill="#d6006e"/><path d="M25-24.5Q29-31 33-24.5H35" fill="#f2c230" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-39-26H-25V-15H-39ZM-22-26H-8V-15H-22ZM-5-26H11V-15H-5Z" fill="white" fill-opacity=".9" stroke="#20242f" stroke-width="1.5"/><path d="M-39-22.5H-25M-39-19H-25M-22-22.5H-8M-22-19H-8" stroke="#20242f" stroke-width="1"/><circle cx="3" cy="-20.5" r="3.5" fill="none" stroke="#d21f2b" stroke-width="2"/><path d="M-46-34H13M-46-39H13M-40-39V-34M-31-39V-34M-22-39V-34M-13-39V-34M-4-39V-34M5-39V-34M-34-34V-30M4-34V-30" fill="none" stroke="#20242f" stroke-width="1.8" stroke-linecap="round"/><path d="M22-34V-38.5Q26-41 30-38.5V-34Z" fill="#3a45d6" stroke="#20242f" stroke-width="1.4"/><path data-do="pulse" data-p="0" d="M18-41 14-44M26-44V-49M34-41 38-44" stroke="#3a45d6" stroke-width="2.2" stroke-linecap="round"/><path d="M44-14H48" stroke="#f2c230" stroke-width="3"/><circle cx="-28" cy="-6" r="6" fill="#20242f"/><circle cx="-28" cy="-6" r="2.5" fill="white"/><path data-do="spin" data-x="-28" data-y="-6" data-r="6" d="M-4 0H4M0-4V4" stroke="#8b90a0" stroke-width="1.2"/><circle cx="-13" cy="-6" r="6" fill="#20242f"/><circle cx="-13" cy="-6" r="2.5" fill="white"/><path data-do="spin" data-x="-13" data-y="-6" data-r="6" d="M-4 0H4M0-4V4" stroke="#8b90a0" stroke-width="1.2"/><circle cx="31" cy="-6" r="6" fill="#20242f"/><circle cx="31" cy="-6" r="2.5" fill="white"/><path data-do="spin" data-x="31" data-y="-6" data-r="6" d="M-4 0H4M0-4V4" stroke="#8b90a0" stroke-width="1.2"/>'
  },
  rules:{
    fire:{sights:1,dark:1,once:true,drive:260}
  }
});
motif('Feuerwehrhaus',{
  things:{
    firehouse:'<path d="M-52 1V-36H34V1Z" fill="#f6e3df" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M-56-36H38L34-43H-52Z" fill="#d21f2b" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><path d="M-47 1V-28H-13V1Z" fill="#d21f2b" stroke="#20242f" stroke-width="1.7" stroke-linejoin="round"/><path d="M-43-24H-17V-16H-43Z" fill="#cfe4fb" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-30-24V-16M-47-11H-13M-47-5H-13" fill="none" stroke="#20242f" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M-6 1V-28H28V1Z" fill="#d21f2b" stroke="#20242f" stroke-width="1.7" stroke-linejoin="round"/><path d="M-2-24H24V-16H-2Z" fill="#cfe4fb" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M11-24V-16M-6-11H28M-6-5H28" fill="none" stroke="#20242f" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 1V-56H52V1Z" fill="#f6e3df" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M31-56 43-61 55-56Z" fill="#d21f2b" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M39-50H47V-42H39Z" fill="#cfe4fb" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><circle cx="43" cy="-31" r="5" fill="white" stroke="#20242f" stroke-width="1.3"/><path d="M43-34V-31L45.5-30" fill="none" stroke="#20242f" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-52-46V-43" fill="none" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-52" cy="-47" r="2.4" fill="#3a45d6" stroke="#20242f" stroke-width="1"/><circle data-do="pulse" data-p="0" cx="-52" cy="-47" r="5" fill="#8fa0f0" fill-opacity=".6"/>'
  },
  rules:{
    firehouse:{sights:1,once:true}
  }
});
motif("Fischkutter",{
  things:{
    fischkutter:"<path d=\"M-50 1V-4Q-25-8 0-4T50-4V1Z\" fill=\"#cfd8f7\"/><g data-do=\"bob\"><path d=\"M-34-14H36L28-2H-28Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-31-10H33\" fill=\"none\" stroke=\"#d21f2b\" stroke-width=\"2.5\"/><path d=\"M-22-14V-30H-4V-14Z\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M-18-26H-8V-20H-18Z\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.2\"/><path d=\"M8-14V-46M8-42 32-24M8-42-2-24\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    fischkutter:{sights:1,once:true}
  }
});
motif("Blumentopf",{
  things:{
    flowerPot:"<path d=\"M-6-9H6L4.5 1H-4.5Z\" fill=\"#c4622d\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M-7-9H7\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M0-9V-16M0-12-4-15M0-12 4-15\" fill=\"none\" stroke=\"#2f7d4f\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-18\" r=\"3\" fill=\"#d6006e\"/><circle cx=\"0\" cy=\"-18\" r=\"1.1\" fill=\"#f2c230\"/>"
  },
  rules:{
    flowerPot:{sights:1,weather:["sun","mixed"],leap:true}
  }
});
motif('Brunnen',{
  things:{
    fountain:'<path d="M-25 -10H25Q24 0 18 1H-18Q-24 0 -25 -10Z" fill="#dfe2ea" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-22 -10H22" stroke="#3640d6" stroke-width="3" stroke-linecap="round"/><path d="M-27 -7.4H27" fill="none" stroke="#20242f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-3-10V-24H3V-10Z" fill="#dfe2ea" stroke="#20242f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-14-27H14Q12-20 3-20H-3Q-12-20-14-27Z" fill="#dfe2ea" stroke="#20242f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-2-27V-36H2V-27Z" fill="#dfe2ea" stroke="#20242f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M-7-39H7Q6-34 0-34-6-34-7-39Z" fill="#dfe2ea" stroke="#20242f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M0-40V-46M0-46Q-5-50-7-40M0-46Q5-50 7-40" fill="none" stroke="#3640d6" stroke-width="1.8" stroke-linecap="round"/><path d="M-13-27Q-19-24-20-13M13-27Q19-24 20-13" fill="none" stroke="#3640d6" stroke-width="2" stroke-linecap="round"/><path data-do="pulse" data-p="0" d="M-9-26Q-12-22-13-13M9-26Q12-22 13-13" fill="none" stroke="#8fa0f0" stroke-width="1.8" stroke-linecap="round"/><path data-do="pulse" data-p="0.5" d="M-7-38Q-10-36-11-29M7-38Q10-36 11-29" fill="none" stroke="#8fa0f0" stroke-width="1.8" stroke-linecap="round"/>'
  },
  rules:{
    fountain:{sights:1,weather:['sun','rain','mixed']}
  }
});
motif('Wasserspiel',{
  things:{
    fountainJets:'<path d="M-32 -7H32Q31 0 25 1H-25Q-31 0 -32 -7Z" fill="#dfe2ea" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-29 -7H29" stroke="#3640d6" stroke-width="3" stroke-linecap="round"/><path d="M-34 -4.4H34" fill="none" stroke="#20242f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M0-9V-44" fill="none" stroke="#3640d6" stroke-width="2.4" stroke-linecap="round"/><path d="M0-44Q-8-50-12-9M0-44Q8-50 12-9" fill="none" stroke="#3640d6" stroke-width="2" stroke-linecap="round"/><path d="M-20-9Q-19-26-12-28M20-9Q19-26 12-28" fill="none" stroke="#3640d6" stroke-width="1.8" stroke-linecap="round"/><path data-do="pulse" data-p="0" d="M0-40Q-4-42-6-10M0-40Q4-42 6-10" fill="none" stroke="#8fa0f0" stroke-width="1.8" stroke-linecap="round"/><path data-do="pulse" data-p="0.5" d="M-26-9Q-25-19-19-20M26-9Q25-19 19-20" fill="none" stroke="#8fa0f0" stroke-width="1.8" stroke-linecap="round"/><path data-do="pulse" data-p="0.3" d="M-5-52v.1M6-51v.1M0-55v.1" fill="none" stroke="#8fa0f0" stroke-width="2.6" stroke-linecap="round"/>'
  },
  rules:{
    fountainJets:{sights:1,weather:['sun','mixed']}
  }
});
motif('Marktbrunnen',{
  things:{
    fountainMarket:'<path d="M-27 -12H27Q26 0 20 1H-20Q-26 0 -27 -12Z" fill="#dfe2ea" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-24 -12H24" stroke="#3640d6" stroke-width="3" stroke-linecap="round"/><path d="M-29 -9.4H29" fill="none" stroke="#20242f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-5-12V-31H5V-12Z" fill="#dfe2ea" stroke="#20242f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8-31H8V-34H-8Z" fill="#dfe2ea" stroke="#20242f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-50.5" r="3.2" fill="#d6006e"/><path d="M0-47V-41M0-41-3-34M0-41 3-34M0-46 6-42M0-46-5-49-7-54" fill="none" stroke="#20242f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-5-24H-9M5-24H9" fill="none" stroke="#20242f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-9-24Q-15-23-16-13M9-24Q15-23 16-13" fill="none" stroke="#3640d6" stroke-width="2" stroke-linecap="round"/><path data-do="pulse" data-p="0.2" d="M-9-23Q-12-21-13-13M9-23Q12-21 13-13" fill="none" stroke="#8fa0f0" stroke-width="1.8" stroke-linecap="round"/><path d="M-15-5V-8M-7-4V-7M7-4V-7M15-5V-8" stroke="#20242f" stroke-width="1.3" stroke-linecap="round"/>'
  },
  rules:{
    fountainMarket:{sights:1,weather:['sun','rain','mixed']}
  }
});
motif('Brunnentrog',{
  things:{
    fountainTrough:'<path d="M-24-13H22L19 1H-21Z" fill="#c58a4a" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-21-13H19" stroke="#3640d6" stroke-width="3" stroke-linecap="round"/><path d="M-22-6H20" stroke="#20242f" stroke-width="1.1"/><path d="M22 1V-34Q22-38 26-38 30-38 30-34V1Z" fill="#c58a4a" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M22-27H9V-24" fill="none" stroke="#20242f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M9-23V-14" fill="none" stroke="#3640d6" stroke-width="2.6" stroke-linecap="round"/><path data-do="pulse" data-p="0" d="M4-15Q6-18 7-15M11-15Q13-18 15-15" fill="none" stroke="#8fa0f0" stroke-width="1.8" stroke-linecap="round"/><circle cx="26" cy="-42" r="3.4" fill="#d6006e"/><path d="M26-39v2" stroke="#2f8a4e" stroke-width="2"/>'
  },
  rules:{
    fountainTrough:{sights:1,weather:['sun','rain','mixed']}
  }
});
motif('Ziehbrunnen',{
  things:{
    fountainWell:'<path d="M-16 1V-15H16V1Z" fill="#dfe2ea" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-16-9.5H16M-16-4H16M-6-15V-9.5M7-15V-9.5M-11-9.5V-4M1-9.5V-4M11-9.5V-4M-5-4V1M7-4V1" stroke="#20242f" stroke-width="1.1"/><path d="M-13-15V-38M13-15V-38" fill="none" stroke="#20242f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M-22-36 0-51 22-36Z" fill="#d6006e" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-13-31H16V-27" fill="none" stroke="#20242f" stroke-width="2.2" stroke-linecap="round"/><g data-do="bob"><path d="M0-31V-25" stroke="#20242f" stroke-width="1.2"/><path d="M-4-25H4L3-18H-3Z" fill="#f2c230" stroke="#20242f" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></g><path data-do="pulse" data-p="0" d="M-1-17v2M2-17v2" fill="none" stroke="#8fa0f0" stroke-width="1.6" stroke-linecap="round"/>'
  },
  rules:{
    fountainWell:{sights:1,weather:['sun','rain','mixed']}
  }
});
motif('Fuchs',{
  things:{
    fox:'<path d="M-24-8q8-9 15-3H6l3-7 3 3 4-2 1 6 5 3-5 2q-2 3-7 3l-1 1H-9q-7 3-15-6Z" fill="#c4622d" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path class="b" stroke-width="2.4" d="M-8-4-10 0M-4-4-1 0M5-4 3 0M8-4 12 0"/><circle class="f" cx="22" cy="-8" r="1.4"/>'
  },
  rules:{
    fox:{sights:1,dark:1,roam:-60,leap:true}
  }
});
motif('Frisbee',{
  figures:{
    frisbee:{time:5200,poses:[
      '2,-33 1,-26 0,-13 7,-26 14,-26 -5,-20 -4,-13 -3,-7 -6,0 4,-7 6,0',
      '2,-33 1,-26 0,-13 7,-29 12,-33 -5,-20 -4,-13 -3,-7 -6,0 4,-7 6,0',
      '0,-34 0,-27 0,-13 5,-21 6,-14 -5,-20 -4,-13 -2,-6 -3,0 2,-6 3,0',
      '0,-34 0,-27 0,-13 5,-21 6,-14 -5,-20 -4,-13 -2,-6 -3,0 2,-6 3,0',
      '0,-34.5 0,-27.4 0,-13 5,-20 7,-14 -5,-20 -4,-13 -2,-6 -3,0 2,-6 3,0',
      '0,-34 0,-27 0,-13 5,-21 6,-14 -5,-20 -4,-13 -2,-6 -3,0 2,-6 3,0',
      '0,-34 0,-27 0,-13 5,-21 7,-15 -5,-20 -4,-13 -2,-6 -3,0 2,-6 3,0',
      '0,-34 0,-27 0,-13 6,-23 11,-23 -5,-20 -4,-13 -2,-6 -3,0 2,-6 3,0',
      '0,-34 0,-27 0,-13 7,-25 13,-26 -5,-20 -4,-13 -2,-6 -3,0 2,-6 3,0',
      '1,-34 1,-27 0,-13 7,-25 13,-27 -5,-20 -4,-13 -2,-6 -3,0 2,-6 3,0',
      '0,-34 0,-27 0,-13 6,-24 11,-23 -5,-20 -4,-13 -2,-6 -3,0 2,-6 3,0',
      '-1,-34 -1,-27 0,-13 -1,-20 -8,-19 -5,-20 -4,-13 -3,-7 -6,0 4,-7 6,0',
      '-2,-34 -1,-27 0,-13 -3,-22 -11,-23 -5,-20 -4,-13 -3,-7 -6,0 4,-7 6,0'
    ],
      air:'<g data-do="disc" data-w="96"><path d="M-6 0Q-6-3 0-3T6 0Q0 2-6 0Z" fill="#3640d6" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g>'}
  },
  rules:{
    FRISBEE:{sights:1,weather:['sun','mixed'],once:true,wide:true,
      scene(x,{person}){person(x,'frisbee',{shift:0});const other=person(x+96,'frisbee',{left:true,shift:2600});other.extra.replaceChildren();other.extra.moving=[];return 150}
    }
  }
});
motif('Frosch',{
  things:{
    frog:'<g data-do="bob"><path d="M-10 0q-2-7 4-9l5-5a3 3 0 0 1 5 0h2a3 3 0 0 1 3 4q4 3-1 6l3 4H4L1-3-2 0Z" fill="#1d8a5f" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><circle cx="1" cy="-12" r="1" fill="white"/><circle cx="7" cy="-12" r="1" fill="white"/></g>'
  },
  rules:{
    frog:{sights:1,weather:['sun','rain','mixed'],roam:9,leap:true}
  }
});
motif("Gabelstapler",{
  things:{
    gabelstapler:"<path d=\"M-24-6V-20H4V-6Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-18-20V-38H2V-20\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><circle cx=\"-8\" cy=\"-29\" r=\"3.6\" fill=\"#d6006e\"/><path d=\"M8-46V-3H28\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M12-5H30V-18H12Z\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><circle cx=\"-17\" cy=\"-4.5\" r=\"4.5\" fill=\"#20242f\"/><circle cx=\"-17\" cy=\"-4.5\" r=\"1.8\" fill=\"white\"/><path data-do=\"spin\" data-x=\"-17\" data-y=\"-4.5\" data-r=\"4.5\" d=\"M-2.9 0H2.9M0 -2.9V2.9\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/><circle cx=\"1\" cy=\"-5.5\" r=\"5.5\" fill=\"#20242f\"/><circle cx=\"1\" cy=\"-5.5\" r=\"2.2\" fill=\"white\"/><path data-do=\"spin\" data-x=\"1\" data-y=\"-5.5\" data-r=\"5.5\" d=\"M-3.6 0H3.6M0 -3.6V3.6\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/>"
  },
  rules:{
    gabelstapler:{sights:1,once:true}
  }
});
motif("Spritzender Gartenschlauch",{
  things:{
    gartenschlauch:"<ellipse cx=\"-6\" cy=\"-3\" rx=\"8\" ry=\"3\" fill=\"none\" stroke=\"#2d9a59\" stroke-width=\"2.4\"/><path d=\"M2-3Q8-14 16-6\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"1.8\" stroke-dasharray=\"3 2\"/>"
  },
  rules:{
    gartenschlauch:{leap:true,day:true,weather:['sun','mixed'],}
  }
});
motif('Tankstelle',{
  things:{
    gasstation:'<path d="M-44 0V-44M44 0V-44" fill="none" stroke="#8b90a0" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-60-54H60V-44H-60Z" fill="#d21f2b" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M-58-50.5H58V-47.5H-58Z" fill="white"/><path d="M-8 1V-30H8V1Z" fill="white" stroke="#20242f" stroke-width="1.9" stroke-linejoin="round"/><path d="M-5-27H5V-19H-5Z" fill="#cfe4fb" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-8-8H8V-4H-8Z" fill="#d21f2b"/><path d="M8-22Q15-20 14-9 14-4 18-6L18-13 22-15" fill="none" stroke="#20242f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(42 0) scale(0.74)"><path d="M-32-6V-15Q-32-19-27-19L-17-20-9-32H9L19-20 28-18Q32-17 32-12V-6Z" fill="#9fb0f5" stroke="#20242f" stroke-width="2.6" stroke-linejoin="round"/><path d="M-14-20H16L8-29H-7Z" fill="white" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><circle cx="-18" cy="-5" r="6" fill="#20242f"/><circle cx="-18" cy="-5" r="2.4" fill="white"/><circle cx="18" cy="-5" r="6" fill="#20242f"/><circle cx="18" cy="-5" r="2.4" fill="white"/></g><path d="M-58 1V-26H-46V1Z" fill="#f2c230" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M-55-21H-49M-55-16H-49M-55-11H-49" fill="none" stroke="#20242f" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  rules:{
    GAS:{sights:2,once:true,wide:true,
      scene(x,{put,person,things}){put(x+60,things.gasstation,{back:true,room:130});person(x+30,'reach');return 170}
    }
  }
});
motif('Eisstand',{
  things:{
    gelato:'<path class="w" stroke-width="3" stroke-linejoin="round" d="M-28-5V-36H28V-5Z"/><path d="M-20-31H12V-17H-20Z" fill="#dfe2ea"/><circle cx="-4" cy="-25.5" r="4" fill="#d6006e"/><path d="M-4-21V-17" stroke="#20242f" stroke-width="3.2"/><path class="b" stroke-width="2.6" d="M-23-17H15"/><path class="w" stroke-width="2.2" stroke-linejoin="round" d="M-20-36H12L17-29H-25Z"/><path class="r" d="M-13-35l-2 5M-4-35V-30M5-35l2 5"/><path d="M-6-47H6L0-36Z" fill="#e0a75e" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><circle cx="-4" cy="-48.5" r="4" fill="#ff9fc6" stroke="#20242f" stroke-width="1.3"/><circle cx="4" cy="-48.5" r="4" fill="#fff3cf" stroke="#20242f" stroke-width="1.3"/><circle cx="0" cy="-52.5" r="4" fill="#b98a5e" stroke="#20242f" stroke-width="1.3"/><circle class="f" cx="-13" cy="-3" r="4"/><circle class="f" cx="15" cy="-3" r="4"/><path class="x" d="M28-7H35V0"/>'
  },
  rules:{
    gelato:{sights:1,weather:['sun'],once:true,litter:true},
    GELATO:{weather:['sun'],place:84}
  }
});
motif("Getränkekiste",{
  things:{
    getraenkekiste:"<rect x=\"-12\" y=\"-12\" width=\"24\" height=\"12\" rx=\"1.5\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M-8-12V-16M-2-12V-16M4-12V-16M9-12V-16\" fill=\"none\" stroke=\"#2d9a59\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>"
  },
  rules:{
    getraenkekiste:{leap:true,}
  }
});
motif('Gespenst',{
  things:{
    ghost:'<g data-do="bob"><path d="M-9-5V-26a9 9 0 0 1 18 0V-5l-3-3.5-3 3.5-3-3.5-3 3.5-3-3.5Z" fill="#f4f5ff" stroke="#8a93d8" stroke-width="1.4" stroke-linejoin="round"/><circle cx="-3.4" cy="-26" r="1.7" fill="#11152b"/><circle cx="3.4" cy="-26" r="1.7" fill="#11152b"/><ellipse cx="0" cy="-19.5" rx="2" ry="2.8" fill="#11152b"/></g>'
  },
  rules:{
    GHOST:{dark:1,once:true,moves:true,slow:true,
      scene(x,{put,things}){put(x+30,things.ghost,{v:-14});return 60}
    }
  }
});
motif('Gespenstergruppe',{
  things:{
    ghosts:'<g data-do="bob"><g transform="translate(-26 -7) scale(.8)"><path d="M-9-5V-26a9 9 0 0 1 18 0V-5l-3-3.5-3 3.5-3-3.5-3 3.5-3-3.5Z" fill="#f4f5ff" stroke="#8a93d8" stroke-width="1.4" stroke-linejoin="round"/><circle cx="-3.4" cy="-26" r="1.7" fill="#11152b"/><circle cx="3.4" cy="-26" r="1.7" fill="#11152b"/><ellipse cx="0" cy="-19.5" rx="2" ry="2.8" fill="#11152b"/></g></g><g data-do="bob" transform="translate(0 0)"><path d="M-9-5V-26a9 9 0 0 1 18 0V-5l-3-3.5-3 3.5-3-3.5-3 3.5-3-3.5Z" fill="#f4f5ff" stroke="#8a93d8" stroke-width="1.4" stroke-linejoin="round"/><circle cx="-3.4" cy="-26" r="1.7" fill="#11152b"/><circle cx="3.4" cy="-26" r="1.7" fill="#11152b"/><ellipse cx="0" cy="-19.5" rx="2" ry="2.8" fill="#11152b"/></g><g transform="translate(24 -12) scale(.62)"><g data-do="bob"><path d="M-9-5V-26a9 9 0 0 1 18 0V-5l-3-3.5-3 3.5-3-3.5-3 3.5-3-3.5Z" fill="#f4f5ff" stroke="#8a93d8" stroke-width="1.4" stroke-linejoin="round"/><circle cx="-3.4" cy="-26" r="1.7" fill="#11152b"/><circle cx="3.4" cy="-26" r="1.7" fill="#11152b"/><ellipse cx="0" cy="-19.5" rx="2" ry="2.8" fill="#11152b"/></g></g>'
  },
  rules:{
    GHOSTS:{dark:1,once:true,group:true,slow:true,
      scene(x,{put,things}){put(x+20,things.ghosts,{v:-9,back:true});return 110}
    }
  }
});
motif("Giraffe über Zaun",{
  things:{
    giraffeZaun:"<path d=\"M-24-12H24M-20 0V-18M0 0V-18M20 0V-18\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2\"/><path d=\"M-6-12L2-44L10-44L4-12Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><ellipse cx=\"9\" cy=\"-46\" rx=\"6\" ry=\"3.6\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.5\"/><path d=\"M5-49V-54M9-49V-54\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"1.5\"/><circle cx=\"1\" cy=\"-24\" r=\"2\" fill=\"#8a5a33\"/><circle cx=\"4\" cy=\"-34\" r=\"1.8\" fill=\"#8a5a33\"/>"
  },
  rules:{
    giraffeZaun:{sights:1,once:true,}
  }
});
motif('Gartenzwerg',{
  things:{
    gnome:'<path d="M-7 0q0-10 7-12 7 2 7 12Z" fill="#3a45d6"/><circle cx="0" cy="-14" r="4" fill="#f0c9a8"/><path class="w" stroke-width="1.4" d="M-4-13q0 8 4 9 4-1 4-9-4 3-8 0Z"/><path d="M-6-16H6L1-30Z" fill="#d6006e"/>'
  },
  rules:{
    gnome:{sights:1,weather:['sun','rain','mixed']}
  }
});
motif("Golfball – Fore! Ducken",{
  things:{
    golfFore:'<g transform="translate(-38 0)"><circle cx="0" cy="-35" r="3.6" fill="#d6006e"/><path d="M0-31V-15M0-24 9-29M0-24 7-19M0-15 5-7 6 0M0-15-5-7-6 0" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/><path d="M9-29 17-37" fill="none" stroke="#8b90a0" stroke-width="1.6" stroke-linecap="round"/></g><g data-do="along" data-t="3200" data-path="400 -24 -12 0|1100 0 -48 0|1800 28 -44 0|2500 54 -6 0|3000 58 -2 0"><circle r="2.2" fill="white" stroke="#20242f" stroke-width="1.1"/></g><g transform="translate(26 0)"><g data-do="phase" data-t="3200" data-a="0" data-b="1300"><circle cx="0" cy="-35" r="3.6" fill="#d6006e"/><path d="M0-31V-15M0-24 6-19M0-24-6-19M0-15 4-7 5 0M0-15-4-7-5 0" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/></g><g data-do="phase" data-t="3200" data-a="1300" data-b="3200"><circle cx="3" cy="-23" r="3.6" fill="#d6006e"/><path d="M1-20-2-12M0-18 6-24M0-18-6-23M-2-12 5-6 6 0M-2-12-5-6-6 0" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/></g></g>'
  },
  rules:{
    GOLFFORE:{sights:1,once:true,day:true,weather:['sun','mixed'],scene(x,{put,things}){put(x+58,things.golfFore,{back:true,shift:0,room:116});return 146;}}
  }
});
motif('Gans',{
  things:{
    goose:'<g data-do="bob"><path class="w" stroke-linejoin="round" d="M-13-12q9 2 15-2l2-14a4 4 0 0 1 8 0q-3 2-3 5l-1 9q-2 9-11 9-9-1-10-7Z"/><path d="M12-29l6 1.5-6 1.5Z" fill="#f2c230"/><circle class="f" cx="8" cy="-28" r="1"/></g><path class="x" stroke="#f2c230" d="M-2-5V0H1M3-6V0H6"/>'
  },
  rules:{
    goose:{sights:1,weather:['sun','rain','mixed'],roam:15}
  }
});
// Comes towards the hero, with the blade in front.
motif('Pistenraupe',{
  things:{
    groomer:'<path d="M-24 0H22Q29 0 29-6T22-12H-24Q-31-12-31-6T-24 0Z" fill="#20242f"/><g fill="#8b90a0"><circle cx="-23" cy="-6" r="3.5"/><circle cx="-11.5" cy="-6" r="3.5"/><circle cx="0" cy="-6" r="3.5"/><circle cx="11.5" cy="-6" r="3.5"/><circle cx="21" cy="-6" r="3.5"/></g><path d="M-28-13V-22H28V-13Z" fill="#d6006e" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M-24-22-18-41H4V-22Z" fill="white" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><circle cx="-9" cy="-31" r="4.2" fill="#d6006e"/><path class="x" stroke-width="2.6" d="M-28-15-40-10M27-16 38-8"/><path d="M-41-19Q-47-9-45 1H-38Q-40-9-37-19Z" fill="#8b90a0" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><path d="M34-7H44V1H34Z" fill="#8b90a0" stroke="#20242f" stroke-width="1.8"/><path data-do="pulse" data-p="0" d="M-10-43.5H-4" stroke="#f2c230" stroke-width="3.5" stroke-linecap="round"/><path d="M-60 1Q-55-8-46 1Z" fill="#e3e9fb" stroke="#9db0e6" stroke-width="1.4"/>'
  },
  rules:{
    GROOMER:{sights:1,weather:['winter'],once:true,wide:true,moves:true,slow:true,
      scene(x,{put,things}){put(x+100,things.groomer,{v:-26,ride:true,back:true,long:120});return 150}
    }
  }
});
motif("Handyladen",{
  things:{
    handyladen:"<path d=\"M-28 1V-38H28V1Z\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-28-44H28V-38H-28Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M-22-30H4V-8H-22Z\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.5\"/><path d=\"M-14-26H-4V-12H-14Z\" fill=\"#20242f\" stroke=\"#20242f\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M-12-24H-6V-15H-12Z\" fill=\"#ffe873\"/><path d=\"M10 1V-26H22V1Z\" fill=\"#dfe2ea\" stroke=\"#20242f\" stroke-width=\"1.5\"/>"
  },
  rules:{
    handyladen:{sights:1,dark:1,once:true}
  }
});
motif("Giraffen-Hecke",{
  things:{
    heckeGiraffe:"<rect x=\"-26\" y=\"-16\" width=\"52\" height=\"16\" rx=\"4\" fill=\"#2d9a59\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M4-16 10-42 18-40 16-35 12-35 10-16Z\" fill=\"#2d9a59\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/>"
  },
  rules:{
    HECKEGIRAFFE:{sights:1,once:true,scene(x,{put,things}){put(x+37,things.heckeGiraffe,{back:true,room:74});return 104;}}
  }
});
motif('Igel',{
  things:{
    hedgehog:'<path class="f" d="M-10 0q-1-4 1-7l1 2 1-5 2 3 2-5 2 4 3-3 1 4 3-1 1 3 6 4q-1 2-4 2Z"/><circle cx="13" cy="-1" r="1.5" fill="#d6006e"/>'
  },
  rules:{
    hedgehog:{sights:1,dark:1,weather:['sun','rain','mixed'],roam:4,leap:true}
  }
});
motif("Ballon-Festival",{
  things:{
    heissluftFestival:"<g transform=\"translate(-34 0)\"><ellipse cx=\"0\" cy=\"-38\" rx=\"12\" ry=\"14\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1.4\"/><path d=\"M-4-24-3-18M4-24 3-18\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.1\"/><rect x=\"-4\" y=\"-18\" width=\"8\" height=\"6\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.1\"/></g><g transform=\"translate(0 0)\"><ellipse cx=\"0\" cy=\"-42\" rx=\"13\" ry=\"15\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.4\"/><path d=\"M-4-27-3-21M4-27 3-21\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.1\"/><rect x=\"-4\" y=\"-21\" width=\"8\" height=\"6\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.1\"/></g><g transform=\"translate(34 0)\"><ellipse cx=\"0\" cy=\"-36\" rx=\"12\" ry=\"14\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.4\"/><path d=\"M-4-22-3-16M4-22 3-16\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.1\"/><rect x=\"-4\" y=\"-16\" width=\"8\" height=\"6\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.1\"/></g>"
  },
  rules:{
    HEISSLUFTFESTIVAL:{sights:1,once:true,day:true,weather:['sun','mixed'],scene(x,{put,things}){put(x+56,things.heissluftFestival,{back:true,room:112});return 142;}}
  }
});
motif("Kleine Holzrampe",{
  things:{
    holzrampe:"<path d=\"M-14 0 14-12V0Z\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/>"
  },
  rules:{
    holzrampe:{leap:true,}
  }
});
motif("Holzspalter",{
  things:{
    holzspalter:"<path d=\"M-24 1H24M-6 1V-42H2V1Z\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-10-16H14V-12H-10Z\" fill=\"#8b90a0\" stroke=\"#20242f\" stroke-width=\"1.5\"/><g data-do=\"bob\"><path d=\"M-2-36V-22L-6-26M-2-22 2-26\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.4\" stroke-linecap=\"round\"/></g><path d=\"M-6-16H6V-22H-6Z\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.4\"/><circle cx=\"-22\" cy=\"-4\" r=\"4\" fill=\"#ecc88e\" stroke=\"#20242f\" stroke-width=\"1.3\"/><circle cx=\"22\" cy=\"-4\" r=\"4\" fill=\"#ecc88e\" stroke=\"#20242f\" stroke-width=\"1.3\"/>"
  },
  rules:{
    holzspalter:{sights:1,day:true,once:true}
  }
});
motif('Heißluftballon',{
  things:{
    hotAir:'<g><path d="M0-37q-13 0-13 12 0 7 8 13H5q8-6 8-13 0-12-13-12Z" fill="#d6006e"/><path d="M0-37q-5 0-5 12 0 7 3 13H2q3-6 3-13 0-12-5-12Z" fill="white"/><circle data-burner="1" cx="0" cy="-10" r="2.6" fill="#f5a623" opacity="0"/><path class="x" stroke-width="1.4" d="M-4-12-3-6M4-12 3-6"/><path class="f" d="M-4-6H4V0H-4Z"/></g>'
  },
  rules:{
    hotAir:{sky:10,day:true,drop:'balloon'}
  }
});
motif("Kreide-Hüpfkästchen",{
  things:{
    huepfkaestchen:"<path d=\"M-16-2H16M-16-2-12-7H12L16-2M-6-7V-2M6-7V-2\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"1.6\"/>"
  },
  rules:{
    huepfkaestchen:{leap:true,day:true,weather:['sun','mixed'],}
  }
});
motif('Hydrant',{
  things:{
    hydrant:'<g transform="scale(.62)"><path d="M-7 1V-3H-5V-24H-6.5V-28Q-6-34 0-35 6-34 6.5-28V-24H5V-3H7V1Z" fill="#d21f2b" stroke="#20242f" stroke-width="2.2" stroke-linejoin="round"/><path d="M-2-35V-38H2V-35" fill="#d21f2b" stroke="#20242f" stroke-width="2"/><path d="M-10.5-22V-14H-5V-22ZM5-22V-14H10.5V-22Z" fill="#f2c230" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><circle cx="0" cy="-17" r="3" fill="#f2c230" stroke="#20242f" stroke-width="1.6"/><path d="M-6-27H6M-5-6H5" stroke="white" stroke-width="2"/></g>'
  },
  rules:{
    hydrant:{sights:1,dark:1,leap:true}
  }
});
motif('Iglu',{
  things:{
    igloo:'<path d="M-28 1Q-28-32 0-32T28 1Z" fill="#eef3ff" stroke="#20242f" stroke-width="2.2" stroke-linejoin="round"/><path d="M-26-9H-8M8-9H26M-22-19H22M-14-28H14M-12-19V-28M4-19V-28M-20-9V-19M-2-13V-19M16-9V-19" fill="none" stroke="#9db0e6" stroke-width="1.5"/><path d="M-9 1V-6Q-9-14 0-14T9-6V1Z" fill="#20242f"/>'
  },
  rules:{
    IGLOO:{sights:1,weather:['winter'],once:true,wide:true,
      scene(x,{put,things}){put(x+16,things.igloo);return 80}
    }
  }
});
// Nothing moves on the road behind.
motif('Verkehrsstau',{
  things:{
    jam:'<g transform="translate(-82 0) scale(0.66 0.66)"><path d="M-32-6V-15Q-32-19-27-19L-17-20-9-32H9L19-20 28-18Q32-17 32-12V-6Z" fill="white" stroke="#20242f" stroke-width="3" stroke-linejoin="round"/><path d="M-14-20H16L8-29H-7Z" fill="white" stroke="#20242f" stroke-width="1.8"/><circle cx="4" cy="-23.5" r="3.4" fill="#d6006e"/><circle cx="-18" cy="-5" r="6" fill="#20242f"/><circle cx="-18" cy="-5" r="2.4" fill="white"/><circle cx="18" cy="-5" r="6" fill="#20242f"/><circle cx="18" cy="-5" r="2.4" fill="white"/></g><g transform="translate(-36 0) scale(0.66 0.66)"><path d="M-32-6V-15Q-32-19-27-19L-17-20-9-32H9L19-20 28-18Q32-17 32-12V-6Z" fill="#9fb0f5" stroke="#20242f" stroke-width="3" stroke-linejoin="round"/><path d="M-14-20H16L8-29H-7Z" fill="white" stroke="#20242f" stroke-width="1.8"/><circle cx="4" cy="-23.5" r="3.4" fill="#d6006e"/><circle cx="-18" cy="-5" r="6" fill="#20242f"/><circle cx="-18" cy="-5" r="2.4" fill="white"/><circle cx="18" cy="-5" r="6" fill="#20242f"/><circle cx="18" cy="-5" r="2.4" fill="white"/></g><g transform="translate(12 0) scale(0.66 0.66)"><path d="M-32-6V-15Q-32-19-27-19L-17-20-9-32H9L19-20 28-18Q32-17 32-12V-6Z" fill="#f2c230" stroke="#20242f" stroke-width="3" stroke-linejoin="round"/><path d="M-14-20H16L8-29H-7Z" fill="white" stroke="#20242f" stroke-width="1.8"/><circle cx="4" cy="-23.5" r="3.4" fill="#d6006e"/><circle cx="-18" cy="-5" r="6" fill="#20242f"/><circle cx="-18" cy="-5" r="2.4" fill="white"/><circle cx="18" cy="-5" r="6" fill="#20242f"/><circle cx="18" cy="-5" r="2.4" fill="white"/></g><g transform="translate(58 0) scale(0.66 0.66)"><path d="M-32-6V-15Q-32-19-27-19L-17-20-9-32H9L19-20 28-18Q32-17 32-12V-6Z" fill="white" stroke="#20242f" stroke-width="3" stroke-linejoin="round"/><path d="M-14-20H16L8-29H-7Z" fill="white" stroke="#20242f" stroke-width="1.8"/><circle cx="4" cy="-23.5" r="3.4" fill="#d6006e"/><circle cx="-18" cy="-5" r="6" fill="#20242f"/><circle cx="-18" cy="-5" r="2.4" fill="white"/><circle cx="18" cy="-5" r="6" fill="#20242f"/><circle cx="18" cy="-5" r="2.4" fill="white"/></g><g transform="translate(98 0) scale(0.5 0.5)"><path d="M-32-6V-15Q-32-19-27-19L-17-20-9-32H9L19-20 28-18Q32-17 32-12V-6Z" fill="#ff9fc6" stroke="#20242f" stroke-width="3" stroke-linejoin="round"/><path d="M-14-20H16L8-29H-7Z" fill="white" stroke="#20242f" stroke-width="1.8"/><circle cx="4" cy="-23.5" r="3.4" fill="#d6006e"/><circle cx="-18" cy="-5" r="6" fill="#20242f"/><circle cx="-18" cy="-5" r="2.4" fill="white"/><circle cx="18" cy="-5" r="6" fill="#20242f"/><circle cx="18" cy="-5" r="2.4" fill="white"/></g><path data-do="pulse" data-p="0" d="M-66-34l4-4M-61-30h5M-68-37v-5" stroke="#e8602c" stroke-width="1.7" stroke-linecap="round" fill="none"/><path data-do="pulse" data-p="0.5" d="M28-34l4-4M33-30h5M26-37v-5" stroke="#e8602c" stroke-width="1.7" stroke-linecap="round" fill="none"/>'
  },
  rules:{
    JAM:{sights:2,once:true,wide:true,
      scene(x,{put,things}){put(x+100,things.jam,{back:true,room:216});return 230}
    }
  }
});
motif('Speerwerfen',{
  figures:{
    javelin:{time:6600,poses:[
      '-3,-37 -2,-29 0,-15 -8,-32 -14,-37 6,-31 13,-34 6,-9 9,0 -5,-8 -9,0',
      '-4,-36.5 -3,-28.5 0,-14.5 -9,-31 -16,-36 5,-31 13,-36 6,-9 10,0 -5,-8 -9,0',
      '-3,-37 -2,-29 0,-15 -8,-32 -14,-37 6,-31 13,-34 6,-9 9,0 -5,-8 -9,0',
      '-4,-36.5 -3,-28.5 0,-14.5 -9,-31 -16,-36 5,-31 13,-36 6,-9 10,0 -5,-8 -9,0',
      '-3,-37 -2,-29 0,-15 -8,-32 -14,-37 6,-31 13,-34 6,-9 9,0 -5,-8 -9,0',
      '6,-36 4,-28 0,-15 10,-34 17,-40 -3,-25 -7,-19 8,-9 9,0 -6,-9 -13,-3',
      '6,-36 4,-28 0,-15 10,-34 17,-40 -3,-25 -7,-19 8,-9 9,0 -6,-9 -13,-3',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M-4 1H4L3 12.5H-6Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-3.4 4H2.8L2.3 9.5H-4Z" fill="white" stroke="#20242f" stroke-width="0.8" stroke-linejoin="round"/></g><g data-do="follow" data-j="4"><g data-do="phase" data-t="6600" data-a="0" data-b="1560"><g transform="rotate(-14)"><path d="M-17 0H15" fill="none" stroke="#20242f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14-1.4 20 0 14 1.4Z" fill="#8b90a0"/><path d="M-3 0H3" fill="none" stroke="#d6006e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g></g></g><g data-do="along" data-t="6600" data-path="1560 17 -41 -16|1850 72 -55 -10|2150 132 -54 4|2450 188 -36 22|2720 238 -11 42|6000 238 -11 42"><path d="M-17 0H15" fill="none" stroke="#20242f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14-1.4 20 0 14 1.4Z" fill="#8b90a0"/><path d="M-3 0H3" fill="none" stroke="#d6006e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>'}
  },
  rules:{
    JAVELIN:{sights:1,weather:['sun','rain','mixed'],day:true,once:true,wide:true,
      scene(x,{throwing}){throwing(x,'javelin',265)}
    }
  }
});
motif("Kabelbrücke",{
  things:{
    kabelbruecke:"<path d=\"M-16 0-10-7H10L16 0Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M-6-7V0M0-7V0M6-7V0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\"/>"
  },
  rules:{
    kabelbruecke:{leap:true,}
  }
});
motif("Techniker am Kabelverzweiger",{
  things:{
    kabelverzweiger:"<rect x=\"-26\" y=\"-28\" width=\"20\" height=\"28\" rx=\"1.5\" fill=\"#dfe2ea\" stroke=\"#20242f\" stroke-width=\"1.8\"/><path d=\"M-6-26 3-23V-3L-6 0Z\" fill=\"#c3c7d0\" stroke=\"#20242f\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M-22-22H-10M-22-17H-10M-22-12H-10\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"1.4\"/><path d=\"M-20-22V-8M-16-22V-8M-12-22V-8\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"1.2\"/><path d=\"M-18-16Q-12-10-8-14\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"1.2\"/><g transform=\"translate(14 0)\"><circle cx=\"-2\" cy=\"-35\" r=\"3.8\" fill=\"#d6006e\"/><path d=\"M-1-31V-15M-1-25-11-20M-1-25-10-16M-1-15 4-7 6 0M-1-15-5-7-7 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M-4-28H2L3-16H-5Z\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1.1\"/></g>"
  },
  rules:{
    KABELVERZWEIGER:{sights:1,once:true,scene(x,{put,things}){put(x+39,things.kabelverzweiger,{back:true,room:78});return 108;}}
  }
});
motif("Känguru",{
  things:{
    kaenguru:"<g data-do=\"bob\"><path d=\"M-18-2Q-10-4-4-12\" fill=\"none\" stroke=\"#b96f2d\" stroke-width=\"3.6\" stroke-linecap=\"round\"/><path d=\"M-4-10Q-6-24 4-26 12-26 12-16 12-8 2-6Z\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.7\" stroke-linejoin=\"round\"/><path d=\"M8-24 14-36 20-34 15-30 12-20Z\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M13-36 12-42M16-36 18-41\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><path d=\"M2-6 6 0H12M-2-6 2 0H8\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><circle cx=\"11\" cy=\"-16\" r=\"2.8\" fill=\"#ecc88e\" stroke=\"#20242f\" stroke-width=\"1\"/></g>"
  },
  rules:{
    kaenguru:{sights:1,roam:28,weather:["sun","mixed"],once:true}
  }
});
motif("Käse-Roller",{
  things:{
    kaeseroller:"<g transform=\"translate(-14 0)\"><circle cx=\"2\" cy=\"-35\" r=\"3.5\" fill=\"#d6006e\"/><path d=\"M0-31-2-15M0-24 14-20M-2-15 5 0M-2-15-7 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g><circle cx=\"14\" cy=\"-12\" r=\"12\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.8\"/><circle cx=\"10\" cy=\"-15\" r=\"2.2\" fill=\"#fff1c2\"/><circle cx=\"18\" cy=\"-10\" r=\"2.6\" fill=\"#fff1c2\"/><circle cx=\"12\" cy=\"-7\" r=\"1.8\" fill=\"#fff1c2\"/>"
  },
  rules:{
    KAESEROLLER:{sights:1,once:true,scene(x,{put,things}){put(x+38,things.kaeseroller,{back:true,room:76});return 106;}}
  }
});
motif("Kartonstapel",{
  things:{
    kartonStapel:"<rect x=\"-12\" y=\"-10\" width=\"24\" height=\"10\" fill=\"#e6b06b\" stroke=\"#20242f\" stroke-width=\"1.6\"/><rect x=\"-9\" y=\"-18\" width=\"18\" height=\"8\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.6\"/>"
  },
  rules:{
    kartonStapel:{leap:true,}
  }
});
motif('Kajak',{
  figures:{
    kayak:{time:1300,poses:[
      '1,-29 0,-22 -3,-5 5,-17 9,-10 -4,-18 -7,-16 5,-7 10,-3 5,-6 9,-3',
      '1,-29 0,-22 -3,-5 5,-20 9,-18 -4,-15 -7,-9 5,-7 10,-3 5,-6 9,-3'
    ],
      air:'<g data-do="follow" data-j="4"></g><path d="M-26-4Q0-1 26-4 18 3 0 3T-26-4Z" fill="#d6006e" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><g data-do="tilt" data-t="1300"><path class="x" stroke-width="2.4" d="M-20-13H20"/><path d="M-26-16h7v6h-7ZM19-16h7v6h-7Z" fill="#f2c230"/></g>'}
  },
  things:{
    stream:'<path d="M-140 1Q-132-11-120-11H120Q132-11 140 1Z" fill="#cfd8f7"/><path class="l" stroke-width="1.6" d="M-100-6q4-3 8 0t8 0M-40-3q4-3 8 0t8 0M30-6q4-3 8 0t8 0M85-3q4-3 8 0t8 0"/>'
  },
  rules:{
    KAYAK:{sights:1,weather:['sun','mixed'],once:true,wide:true,group:true,slow:true,
      scene(x,{put,person,things}){put(x+110,things.stream,{back:true,room:140});person(x+30,'kayak',{v:34,back:true,shore:[x+8,x+212]});return 270}
    }
  }
});
motif("Kehrmaschine",{
  things:{
    kehrmaschine:"<rect x=\"-24\" y=\"-26\" width=\"26\" height=\"18\" rx=\"2\" fill=\"#e8602c\" stroke=\"#20242f\" stroke-width=\"1.8\"/><path d=\"M2-26H16L22-14V-8H2Z\" fill=\"#e8602c\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><rect x=\"6\" y=\"-23\" width=\"10\" height=\"8\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle cx=\"-14\" cy=\"-5\" r=\"5\" fill=\"#20242f\"/><circle cx=\"12\" cy=\"-5\" r=\"5\" fill=\"#20242f\"/><ellipse cx=\"24\" cy=\"-3\" rx=\"5\" ry=\"3\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.3\"/>"
  },
  rules:{
    kehrmaschine:{sights:1,once:true,drive:92}
  }
});
motif('Kitesurfer',{
  figures:{
    kitesurfer:{time:1700,poses:[
      '-8,-31 -6,-24 -4,-12 3,-24 11,-24 2,-21 10,-22 5,-11 9,-5 -7,-8 -8,-4',
      '-10,-29 -7,-22 -4,-11 3,-23 11,-24 2,-20 10,-22 5,-10 9,-5 -7,-8 -8,-4'
    ],
      air:'<path d="M-15-5Q0-3 17-7 14-1 0-1T-15-5Z" fill="#d6006e" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M11-24 34-47M11-24 52-41" stroke="#8b90a0" stroke-width="1"/><g data-do="bob"><path d="M28-47Q40-60 56-44 58-40 53-39 42-50 32-44 28-43 28-47Z" fill="#f2c230" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M40-52 42-46" stroke="#20242f" stroke-width="1.2"/></g><path d="M-18-3q-7-1-10-7" fill="none" stroke="white" stroke-width="2" stroke-linecap="round"/>'}
  },
  rules:{
    KITESURFER:{sights:2,weather:['sun','mixed'],day:true,once:true,wide:true,
      scene(x,{put,person,things}){put(x+110,things.sea,{back:true,room:190});person(x+40,'kitesurfer',{v:34,back:true,shore:[x+34,x+170]});return 230}
    }
  }
});
motif("Konzert auf kleiner Bühne",{
  things:{
    kleineBuehne:"<path d=\"M-44 1V-8H44V1Z\" fill=\"#20242f\"/><path d=\"M-40-8V-46H40V-8\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.4\"/><path d=\"M-44-46H44V-42H-44Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.6\"/><circle data-do=\"pulse\" data-p=\"0\" cx=\"-26\" cy=\"-40\" r=\"3\" fill=\"#ffe873\"/><circle data-do=\"pulse\" data-p=\"0.4\" cx=\"0\" cy=\"-40\" r=\"3\" fill=\"#ff9fc6\"/><circle data-do=\"pulse\" data-p=\"0.8\" cx=\"26\" cy=\"-40\" r=\"3\" fill=\"#ffe873\"/><g transform=\"translate(0 -8)\"><path d=\"M0-12V-24M0-12-4 0M0-12 4 0M0-21 10-26M0-21-9-26\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-29\" r=\"4\" fill=\"#d6006e\"/><path d=\"M12 0V-24\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\"/></g>"
  },
  rules:{
    KLEINEBUEHNE:{sights:1,once:true,
      scene(x,{put,things}){put(x+55,things.kleineBuehne,{back:true,room:110});return 140}
    }
  }
});
motif("Koala am Eukalyptus",{
  things:{
    koalaBaum:"<path d=\"M-4 0V-44\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M-4-34 14-42\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"14\" cy=\"-44\" r=\"5\" fill=\"#2d9a59\"/><ellipse cx=\"4\" cy=\"-22\" rx=\"6\" ry=\"8\" fill=\"#c3c7d0\" stroke=\"#20242f\" stroke-width=\"1.4\"/><circle cx=\"4\" cy=\"-31\" r=\"5\" fill=\"#c3c7d0\" stroke=\"#20242f\" stroke-width=\"1.4\"/><circle cx=\"-1\" cy=\"-33\" r=\"2.5\" fill=\"#8b90a0\"/><circle cx=\"9\" cy=\"-33\" r=\"2.5\" fill=\"#8b90a0\"/><ellipse cx=\"4\" cy=\"-30\" rx=\"1.4\" ry=\"2\" fill=\"#20242f\"/>"
  },
  rules:{
    koalaBaum:{sights:1,once:true,}
  }
});
motif("Konfetti-Feier",{
  things:{
    konfettiTor:"<path d=\"M-32 0V-44H32V0\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><path d=\"M-32-44Q0-54 32-44\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"2.6\"/><circle cx=\"-18\" cy=\"-34\" r=\"2.2\" fill=\"#d6006e\"/><circle cx=\"-8\" cy=\"-26\" r=\"2.2\" fill=\"#3a45d6\"/><circle cx=\"4\" cy=\"-36\" r=\"2.2\" fill=\"#f2c230\"/><circle cx=\"16\" cy=\"-28\" r=\"2.2\" fill=\"#2d9a59\"/><circle cx=\"-12\" cy=\"-16\" r=\"2\" fill=\"#f2c230\"/><circle cx=\"12\" cy=\"-14\" r=\"2\" fill=\"#d6006e\"/><circle cx=\"0\" cy=\"-20\" r=\"2\" fill=\"#3a45d6\"/>"
  },
  rules:{
    KONFETTITOR:{sights:1,once:true,scene(x,{put,things}){put(x+44,things.konfettiTor,{back:true,room:88});return 118;}}
  }
});
motif("Kran hebt Klavier",{
  things:{
    kranKlavier:"<path d=\"M-32 0V-52H16M16-52V-36\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><path d=\"M16-36 4-24M16-36 28-24\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.2\"/><path d=\"M2-24H30V-14H2Z\" fill=\"#20242f\"/><path d=\"M6-14V-8M26-14V-8\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\"/>"
  },
  rules:{
    KRANKLAVIER:{sights:1,once:true,scene(x,{put,things}){put(x+42,things.kranKlavier,{back:true,room:84});return 114;}}
  }
});
motif('Hafen mit Kreuzfahrtschiff',{
  things:{
    kreuzfahrtschiff:'<path d="M-66 1V-4H66V1Z" fill="#cfd8f7"/><path d="M-62-4H62L54-16H-58Z" fill="#20242f"/><path d="M-54-16V-30H50V-16ZM-44-30V-40H40V-30Z" fill="white" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><path d="M-46-22H42M-36-35H32" fill="none" stroke="#3a45d6" stroke-width="2.6" stroke-dasharray="5 4"/><path d="M-18-40V-52H-6V-40ZM4-40V-52H16V-40Z" fill="#d21f2b" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><circle data-do="pulse" data-p="0" cx="-10" cy="-56" r="3" fill="#dfe2ea"/>'
  },
  rules:{
    KREUZFAHRTSCHIFF:{sights:1,once:true,wide:true,
      scene(x,{put,things}){put(x+66,things.kreuzfahrtschiff,{back:true,room:136});return 170}
    }
  }
});
motif("Kürbislaterne",{
  things:{
    kuerbisLaterne:"<ellipse cx=\"0\" cy=\"-10\" rx=\"12\" ry=\"10\" fill=\"#e8602c\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M0-20V-24\" fill=\"none\" stroke=\"#2d9a59\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M-5-13-2-10-5-10ZM5-13 2-10 5-10ZM-5-6Q0-3 5-6\" fill=\"#f2c230\" stroke=\"#f2c230\" stroke-width=\"1.2\"/>"
  },
  rules:{
    kuerbisLaterne:{dark:1,once:true}
  }
});
motif("Feldweg-Kürbis",{
  things:{
    kuerbisWeg:"<ellipse cx=\"0\" cy=\"-7\" rx=\"10\" ry=\"7\" fill=\"#e8602c\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M0-14V-18\" fill=\"none\" stroke=\"#2d9a59\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>"
  },
  rules:{
    kuerbisWeg:{leap:true,}
  }
});
motif('Straßenlaterne',{
  things:{
    lamp:'<path d="M12-46 28 1H-8Z" fill="#f2c230" fill-opacity=".35"/><path class="b" stroke-width="2.8" d="M0 1V-46q0-6 6-6h6"/><path d="M7-51H17L14-46H10Z" fill="#f2c230" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/>'
  },
  rules:{
    lamp:{dark:1}
  }
});
motif("Lastenrad mit Hund",{
  things:{
    lastenrad:"<circle cx=\"-18\" cy=\"-7\" r=\"7\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\"/><circle cx=\"18\" cy=\"-6\" r=\"6\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\"/><path d=\"M-18-7-8-18H2L2-7H18\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\"/><rect x=\"2\" y=\"-20\" width=\"20\" height=\"12\" rx=\"1.5\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.6\"/><circle cx=\"14\" cy=\"-24\" r=\"3.5\" fill=\"#8a5a33\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle cx=\"-10\" cy=\"-34\" r=\"3.6\" fill=\"#d6006e\"/><path d=\"M-10-30-10-18M-10-26 0-22\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>"
  },
  rules:{
    lastenrad:{sights:1,once:true,drive:96}
  }
});
motif("St.-Martin-Laterne",{
  things:{
    laternenzug:"<circle cx=\"-20\" cy=\"-36\" r=\"3.6\" fill=\"#d6006e\"/><path d=\"M-20-32V-15M-20-25-11-18M-20-25-26-18M-20-15-16 0M-20-15-24 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.3\" stroke-linecap=\"round\"/><circle cx=\"-4\" cy=\"-28\" r=\"3.2\" fill=\"#d6006e\"/><path d=\"M-4-25V-12M-4-20-11-18M-4-20 6-22M-4-12-1 0M-4-12-7 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.1\" stroke-linecap=\"round\"/><path d=\"M6-22 16-26V-16\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"1.4\"/><circle cx=\"16\" cy=\"-13\" r=\"4.5\" fill=\"#f2c230\" stroke=\"#e8602c\" stroke-width=\"1.4\"/>"
  },
  rules:{
    laternenzug:{dark:1,once:true}
  }
});
motif("Laubbläser im Gegenwind",{
  things:{
    laubWind:'<g transform="translate(-26 0)"><circle cx="1" cy="-35" r="3.6" fill="#d6006e"/><path d="M0-31V-15M0-24 10-20M0-24-5-20M0-15 4-7 5 0M0-15-4-7-5 0" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/><path d="M7-20H20" fill="none" stroke="#e8602c" stroke-width="3" stroke-linecap="round"/></g><g data-do="along" data-t="3000" data-path="0 -2 -18 0|1200 28 -26 120|1800 32 -32 200|2800 -18 -34 360"><circle cx="0" cy="0" r="2.8" fill="#e8602c"/><circle cx="7" cy="4" r="2.5" fill="#f2c230"/><circle cx="-5" cy="5" r="2.4" fill="#c58a4a"/></g>'
  },
  rules:{
    LAUBWIND:{sights:1,once:true,scene(x,{put,things}){put(x+44,things.laubWind,{back:true,shift:0,room:88});return 118;}}
  }
});
motif("Bunte Laufgruppe",{
  things:{
    laufgruppeBunt:"<g transform=\"translate(-36 0) scale(.76)\"><circle cx=\"2\" cy=\"-36\" r=\"4\" fill=\"#d6006e\"/><path d=\"M0-32-2-16M-1-25 8-22M-1-25-9-21M-2-16 6-8 10 0M-2-16-8-9-12-2\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.8\" stroke-linecap=\"round\"/></g><g transform=\"translate(-12 0) scale(1.12)\"><circle cx=\"2\" cy=\"-36\" r=\"3.8\" fill=\"#d6006e\"/><path d=\"M-4-38H7\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"2\"/><path d=\"M0-32-2-16M-1-25 8-22M-1-25-9-21M-2-16 6-8 10 0M-2-16-8-9-12-2\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.5\" stroke-linecap=\"round\"/></g><g transform=\"translate(14 0) scale(.92)\"><circle cx=\"2\" cy=\"-36\" r=\"4\" fill=\"#d6006e\"/><circle cx=\"-2\" cy=\"-39\" r=\"2\" fill=\"#d6006e\"/><path d=\"M0-32-2-16M-1-25 8-22M-1-25-9-21M-2-16 6-8 10 0M-2-16-8-9-12-2\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.6\" stroke-linecap=\"round\"/></g><g transform=\"translate(38 0) scale(1.04)\"><circle cx=\"2\" cy=\"-36\" r=\"4\" fill=\"#d6006e\"/><path d=\"M0-32-2-16M-1-25 8-22M-1-25-9-21M-2-16 6-8 10 0M-2-16-8-9-12-2\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.6\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    LAUFGRUPPEBUNT:{sights:1,once:true,scene(x,{put,things}){put(x+58,things.laufgruppeBunt,{back:true,room:116});return 146;}}
  }
});
motif("Laubhaufen",{
  things:{
    leafPile:"<path d=\"M-14 1Q-10-12 0-13 10-12 14 1Z\" fill=\"#e8602c\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><circle cx=\"-5\" cy=\"-5\" r=\"2.5\" fill=\"#f2c230\"/><circle cx=\"4\" cy=\"-7\" r=\"2.5\" fill=\"#c4622d\"/><circle cx=\"6\" cy=\"-3\" r=\"2\" fill=\"#f2c230\"/>"
  },
  rules:{
    leafPile:{sights:1,weather:["sun","rain","mixed"],leap:true}
  }
});
// A child behind the counter, home-made lemonade in front of it.
motif('Limonadenstand',{
  things:{
    lemonade:'<path d="M-18-36V-14M18-36V-14" stroke="#20242f" stroke-width="2"/><path d="M-23-36H23L20-28H-20Z" fill="#f2c230" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><path d="M-15-35H-7L-6-29H-14ZM1-35H9L8-29H1Z" fill="white"/><path d="M-20-14H20V1H-20Z" fill="white" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M-20-14H20V-10H-20Z" fill="#f2c230"/><path d="M-20-14H20V1H-20Z" fill="none" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-4.5" r="4" fill="#f2c230" stroke="#20242f" stroke-width="1.2"/><path d="M0-8V-1M-3.5-4.5H3.5" fill="none" stroke="white" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/><path d="M8-24H15L14-14H9Z" fill="#fff3cf" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/><path d="M8.8-20H14.3L14-15H9.2Z" fill="#f2c230"/><path d="M15-22q4 1 0 5" fill="none" stroke="#20242f" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-16-19H-12L-12.5-14H-15.5ZM-10-19H-6L-6.5-14H-9.5Z" fill="#f2c230" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/>'
  },
  rules:{
    LEMONADE:{sights:2,weather:['sun','mixed'],day:true,once:true,
      scene(x,{put,person,things}){put(x+20,things.lemonade);person(x+19,'kid',{size:.7,back:true});return 100}
    },
    lemonade:{litter:true}
  }
});
motif('Leuchtturm',{
  things:{
    lighthouse:'<path class="w" stroke-width="2.4" stroke-linejoin="round" d="M-9 1-6-36H6L9 1Z"/><path d="M-6.8-26H6.8L7.7-16H-7.7ZM-8.4-7H8.4L9 1H-9Z" fill="#d6006e"/><path class="f" d="M-7-38H7V-35H-7ZM-4-45 0-50 4-45Z"/><path d="M-4-45H4V-38H-4Z" fill="#f2c230"/><path class="l" stroke="#f2c230" data-do="pulse" data-p="0" d="M9-42H22M-9-42H-22"/>'
  },
  rules:{
    lighthouse:{sights:1,dark:1,once:true}
  }
});
motif("Mähdrescher",{
  things:{
    maehdrescher:"<rect x=\"-26\" y=\"-28\" width=\"36\" height=\"18\" rx=\"2\" fill=\"#2d9a59\" stroke=\"#20242f\" stroke-width=\"1.8\"/><rect x=\"10\" y=\"-28\" width=\"12\" height=\"12\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.5\"/><path d=\"M22-14 34-8V-2H22Z\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1.5\"/><circle cx=\"-16\" cy=\"-5\" r=\"5\" fill=\"#20242f\"/><circle cx=\"12\" cy=\"-7\" r=\"7\" fill=\"#20242f\"/>"
  },
  rules:{
    maehdrescher:{sights:1,once:true,weather:['sun','mixed'],drive:28}
  }
});
motif("Maibaum",{
  things:{
    maibaum:"<path d=\"M0 0V-52\" fill=\"none\" stroke=\"white\" stroke-width=\"4.4\"/><path d=\"M0 0V-52\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"4.4\" stroke-dasharray=\"5 5\"/><circle cx=\"0\" cy=\"-46\" r=\"8\" fill=\"none\" stroke=\"#2d9a59\" stroke-width=\"3\"/><path d=\"M-12-32H12M-10-20H10\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2\"/>"
  },
  rules:{
    MAIBAUM:{sights:1,once:true,weather:['sun','mixed'],scene(x,{put,things}){put(x+36,things.maibaum,{back:true,room:72});return 102;}}
  }
});
motif("Maronistand",{
  things:{
    maronistand:"<rect x=\"-26\" y=\"-22\" width=\"52\" height=\"22\" fill=\"#8a5a33\" stroke=\"#20242f\" stroke-width=\"1.8\"/><path d=\"M-30-22H30L24-34H-24Z\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M16-34V-46\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3\"/><circle cx=\"18\" cy=\"-50\" r=\"3\" fill=\"#dfe2ea\"/><circle cx=\"23\" cy=\"-53\" r=\"3.5\" fill=\"#dfe2ea\"/>"
  },
  rules:{
    MARONISTAND:{sights:1,once:true,weather:['winter'],scene(x,{put,things}){put(x+38,things.maronistand,{back:true,room:76});return 106;}}
  }
});
motif("Maulwurfshügel",{
  things:{
    maulwurfshuegel:"<path d=\"M-16 0Q-8-14 0 0M-2 0Q8-12 16 0\" fill=\"#8a5a33\" stroke=\"#20242f\" stroke-width=\"1.5\"/><circle cx=\"-8\" cy=\"-10\" r=\"3\" fill=\"#20242f\"/><circle cx=\"-7\" cy=\"-10\" r=\"1\" fill=\"#f7a8b8\"/>"
  },
  rules:{
    maulwurfshuegel:{leap:true,}
  }
});
motif("Mini-Trampolin",{
  things:{
    miniTrampolin:"<path d=\"M-14-7H14M-11-7V0M11-7V0M0-7V0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linecap=\"round\"/><ellipse cx=\"0\" cy=\"-7\" rx=\"14\" ry=\"3\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.4\"/>"
  },
  rules:{
    miniTrampolin:{leap:true,}
  }
});
motif("Minigolf-Bahn",{
  things:{
    minigolf:"<path d=\"M-38 1H38V-4H-38Z\" fill=\"#7fc79b\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><circle cx=\"0\" cy=\"-16\" r=\"11\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"3\"/><path d=\"M28-4V-26\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M28-26 38-22 28-18Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle cx=\"-26\" cy=\"-6\" r=\"2.2\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1\"/>"
  },
  rules:{
    minigolf:{sights:1,day:true,weather:["sun","mixed"],once:true}
  }
});
motif('Maulwurf',{
  things:{
    mole:'<g data-do="bob"><path class="f" d="M-6 0V-9a6 6 0 0 1 12 0V0Z"/><circle cx="-2" cy="-10" r="1" fill="white"/><circle cx="3" cy="-10" r="1" fill="white"/><circle cx="1" cy="-7" r="1.7" fill="#d6006e"/></g><path d="M-16 1q3-7 8-6 4-2 8 0 4-2 8 0 5-1 8 6Z" fill="#a67c52"/>'
  },
  rules:{
    mole:{sights:1,weather:['sun','rain','mixed'],leap:true}
  }
});
// A motorcycle and a small scooter from Suhl, two strokes and all.
motif('Motorrad',{
  things:{
    motorbike:'<circle cx="-19" cy="-8.5" r="8.5" fill="white" stroke="#20242f" stroke-width="3.4"/><g data-do="spin" data-x="-19" data-r="8.5" data-y="-8.5"><path d="M-7.5 0H7.5M0-7.5V7.5" stroke="#8b90a0" stroke-width="1.1"/></g><circle cx="20" cy="-8.5" r="8.5" fill="white" stroke="#20242f" stroke-width="3.4"/><g data-do="spin" data-x="20" data-r="8.5" data-y="-8.5"><path d="M-7.5 0H7.5M0-7.5V7.5" stroke="#8b90a0" stroke-width="1.1"/></g><path d="M20-8.5 12-27 8-29M-19-8.5-4-12" fill="none" stroke="#20242f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M-24-21-10-21-6-24Q4-29 11-24L8-16 2-9H-8L-11-16-23-18Z" fill="#d6006e" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M-6-7H-24" fill="none" stroke="#8b90a0" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-9-23-1-38M-9-23 1-19-3-9M-1-36 5-30 10-28" fill="none" stroke="#20242f" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="3" cy="-44" r="5.8" fill="#3a45d6" stroke="#20242f" stroke-width="1.4"/><path d="M3-46H9V-42H4Z" fill="#cfd8f7" stroke="#20242f" stroke-width="1"/><path d="M-32-25H-44M-30-15H-46M-34-6H-42" fill="none" stroke="#8b90a0" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  rules:{
    motorbike:{sights:2,dark:1,weather:['sun','rain','mixed'],once:true,drive:235}
  }
});
motif('Rasenmäher',{
  things:{
    mower:'<path d="M-12-3Q-12-11-2-11H6Q13-10 13-3Z" fill="#f2c230" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><circle cx="-6" cy="-3" r="3.4" fill="#20242f"/><circle cx="9" cy="-2" r="2" fill="#20242f"/><circle cx="7" cy="-7" r="1.2" fill="#20242f"/><path data-do="pulse" data-p="0" d="M-15-2l-4-3M-15-5l-3-4" stroke="#2f7d4f" stroke-width="1.6" stroke-linecap="round"/>'
  },
  rules:{
    mower:{sights:2,weather:['sun','rain','mixed'],day:true,once:true,roam:7}
  }
});
motif("Mähroboter",{
  things:{
    mowerBot:"<path d=\"M-12-3Q-12-11 0-11Q12-11 12-3Z\" fill=\"#2d9a59\" stroke=\"#20242f\" stroke-width=\"1.8\"/><circle cx=\"-7\" cy=\"-3\" r=\"2.6\" fill=\"#20242f\"/><circle cx=\"7\" cy=\"-3\" r=\"2.6\" fill=\"#20242f\"/><circle cx=\"5\" cy=\"-7\" r=\"1.4\" fill=\"#f2c230\"/>"
  },
  rules:{
    mowerBot:{sights:1,once:true,roam:14}
  }
});
motif('Glühweinstand',{
  things:{
    mulled:'<path d="M-30 1V-17H30V1Z" fill="#c58a4a" stroke="#20242f" stroke-width="2.2" stroke-linejoin="round"/><path d="M-27-17V-40M27-17V-40" stroke="#20242f" stroke-width="2.4"/><path d="M-36-38-27-51H27L36-38Z" fill="#d21f2b" stroke="#20242f" stroke-width="2.2" stroke-linejoin="round"/><path d="M-30-47-27-53H27L30-47Q24-44 19-47T8-47-4-47-16-47-30-47Z" fill="white" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><circle cx="0" cy="-29" r="5" fill="#d6006e"/><path d="M0-24V-17M0-22-7-17M0-22 7-17" stroke="#20242f" stroke-width="3" stroke-linecap="round"/><path d="M-22-17V-23H-15V-17ZM14-17V-23H21V-17Z" fill="#d21f2b" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path data-do="pulse" data-p="0" d="M-20-26q2-2 0-4M-17-26q2-2 0-4M16-26q2-2 0-4M19-26q2-2 0-4" fill="none" stroke="#8b90a0" stroke-width="1.4" stroke-linecap="round"/><path d="M0-10q-4-5-6-1t6 7q8-3 6-7t-6 1Z" fill="white"/>'
  },
  rules:{
    MULLED:{sights:1,weather:['winter'],once:true,wide:true,
      scene(x,{put,things}){put(x+20,things.mulled);return 90}
    }
  }
});
motif("Nessie im Wasser",{
  things:{
    nessie:"<path d=\"M-32 0H32\" fill=\"none\" stroke=\"#cfe4fb\" stroke-width=\"4\"/><path d=\"M-24 0Q-18-12-12 0M-6 0Q0-14 6 0\" fill=\"#2d9a59\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M12 0Q14-24 20-28Q24-28 24-24\" fill=\"none\" stroke=\"#2d9a59\" stroke-width=\"4.5\" stroke-linecap=\"round\"/><path d=\"M12 0Q14-24 20-28Q24-28 24-24\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><circle cx=\"21\" cy=\"-26\" r=\"1\" fill=\"#20242f\"/>"
  },
  rules:{
    nessie:{sights:1,once:true,}
  }
});
// Only when it is dark: a bin is burning, and help is there already.
motif('Feuerwehreinsatz bei Nacht',{
  figures:{
    fireman:{time:500,poses:[
      '0,-36 -1,-28 -2,-14 7,-22 13,-21 6,-17 10,-18 4,-8 6,0 -6,-7 -9,0',
      '-1,-36 -2,-28 -2,-14 6,-22 13,-22 5,-17 10,-19 4,-8 6,0 -6,-7 -9,0'
    ],
      air:'<g data-do="follow" data-j="0"><path d="M-8 0Q-6-7 0-7.5T6-.5H-8Z" fill="#f2c230" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="1"><path d="M-4 1H4L3 14H-4Z" fill="#20242f" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-4 8H3" fill="none" stroke="#f2e04a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g><g data-do="follow" data-j="4"><path d="M-3 1 6-2" fill="none" stroke="#d21f2b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path data-do="pulse" data-p="0" d="M8-3Q28-15 46 3" fill="none" stroke="#8fa0f0" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="5 3"/><path data-do="pulse" data-p="0.33" d="M8-3Q28-12 46 5" fill="none" stroke="#8fa0f0" stroke-width="2" stroke-linecap="round" stroke-dasharray="5 3"/><path data-do="pulse" data-p="0.66" d="M8-3Q28-18 46 2" fill="none" stroke="#8fa0f0" stroke-width="2" stroke-linecap="round" stroke-dasharray="5 3"/></g>'}
  },
  things:{
    nightcall:'<g transform="translate(-4 0)"><path d="M-44-6V-29H16V-34H33Q37-34 39-30L44-19 47-17V-6Z" fill="#d21f2b" stroke="#20242f" stroke-width="2.4" stroke-linejoin="round"/><path d="M-43-12H46V-8.5H-43Z" fill="white"/><path d="M21-30H32Q34-30 35-28L39-19H21Z" fill="white" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><circle cx="29" cy="-23" r="3.8" fill="#d6006e"/><path d="M25-24.5Q29-31 33-24.5H35" fill="#f2c230" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-39-26H-25V-15H-39ZM-22-26H-8V-15H-22ZM-5-26H11V-15H-5Z" fill="white" fill-opacity=".9" stroke="#20242f" stroke-width="1.5"/><path d="M-39-22.5H-25M-39-19H-25M-22-22.5H-8M-22-19H-8" stroke="#20242f" stroke-width="1"/><circle cx="3" cy="-20.5" r="3.5" fill="none" stroke="#d21f2b" stroke-width="2"/><path d="M-46-34H13M-46-39H13M-40-39V-34M-31-39V-34M-22-39V-34M-13-39V-34M-4-39V-34M5-39V-34M-34-34V-30M4-34V-30" fill="none" stroke="#20242f" stroke-width="1.8" stroke-linecap="round"/><path d="M22-34V-38.5Q26-41 30-38.5V-34Z" fill="#3a45d6" stroke="#20242f" stroke-width="1.4"/><path data-do="pulse" data-p="0" d="M18-41 14-44M26-44V-49M34-41 38-44" stroke="#3a45d6" stroke-width="2.2" stroke-linecap="round"/><path d="M44-14H48" stroke="#f2c230" stroke-width="3"/><circle cx="-28" cy="-6" r="6" fill="#20242f"/><circle cx="-28" cy="-6" r="2.5" fill="white"/><path data-do="spin" data-x="-28" data-y="-6" data-r="6" d="M-4 0H4M0-4V4" stroke="#8b90a0" stroke-width="1.2"/><circle cx="-13" cy="-6" r="6" fill="#20242f"/><circle cx="-13" cy="-6" r="2.5" fill="white"/><path data-do="spin" data-x="-13" data-y="-6" data-r="6" d="M-4 0H4M0-4V4" stroke="#8b90a0" stroke-width="1.2"/><circle cx="31" cy="-6" r="6" fill="#20242f"/><circle cx="31" cy="-6" r="2.5" fill="white"/><path data-do="spin" data-x="31" data-y="-6" data-r="6" d="M-4 0H4M0-4V4" stroke="#8b90a0" stroke-width="1.2"/></g><circle data-do="phase" data-t="700" data-a="0" data-b="330" cx="20" cy="-40" r="17" fill="#6f7bf0" fill-opacity=".45"/><circle data-do="phase" data-t="700" data-a="350" data-b="680" cx="-38" cy="-38" r="14" fill="#6f7bf0" fill-opacity=".45"/><path d="M110 1 108.5-17H123.5L122 1Z" fill="white" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path data-do="blaze" data-x="116" data-y="-17" d="M109-17Q104-26 110-32 111-28 113-29 111-37 118-42 117-35 122-32 128-25 123-17Z" fill="#f28a2e" stroke="#d21f2b" stroke-width="1.2"/><path data-do="blaze" data-x="116" data-y="-17" data-p="1.6" d="M112-17Q110-23 114-27 116-31 118-28 121-22 119-17Z" fill="#ffe27a"/>'
  },
  rules:{
    NIGHTCALL:{dark:2,once:true,
      scene(x,{put,person,things}){put(x+48,things.nightcall,{back:true,room:110,name:'nightcall'});person(x+110,'fireman');return 220}
    }
  }
});
motif("Notarzt",{
  things:{
    notarzt:"<path d=\"M-32-6V-16L-18-28H8L18-18 30-16V-6Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/><path d=\"M-31-12H29V-9H-31Z\" fill=\"#d21f2b\"/><path d=\"M-14-18H14L7-25H-8Z\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.4\"/><path d=\"M-4-28V-32H4V-28Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle data-do=\"pulse\" data-p=\"0\" cx=\"0\" cy=\"-31\" r=\"7\" fill=\"#6f7bf0\" fill-opacity=\".55\"/><circle cx=\"-18\" cy=\"-5\" r=\"5.5\" fill=\"#20242f\"/><circle cx=\"-18\" cy=\"-5\" r=\"2.2\" fill=\"white\"/><path data-do=\"spin\" data-x=\"-18\" data-y=\"-5\" data-r=\"5.5\" d=\"M-3.6 0H3.6M0 -3.6V3.6\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/><circle cx=\"18\" cy=\"-5\" r=\"5.5\" fill=\"#20242f\"/><circle cx=\"18\" cy=\"-5\" r=\"2.2\" fill=\"white\"/><path data-do=\"spin\" data-x=\"18\" data-y=\"-5\" data-r=\"5.5\" d=\"M-3.6 0H3.6M0 -3.6V3.6\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/>"
  },
  rules:{
    notarzt:{sights:1,dark:1,drive:255,once:true}
  }
});
motif("Oldtimer-Cabrio",{
  things:{
    oldtimer:"<path d=\"M-28-6V-16H-12L-6-20H14L28-14V-6Z\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M8-20 12-28\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.8\"/><circle cx=\"-2\" cy=\"-24\" r=\"3.4\" fill=\"#d6006e\"/><path d=\"M-2-20V-15\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\"/><circle cx=\"-16\" cy=\"-5\" r=\"5.5\" fill=\"#20242f\"/><circle cx=\"-16\" cy=\"-5\" r=\"2.4\" fill=\"white\"/><circle cx=\"16\" cy=\"-5\" r=\"5.5\" fill=\"#20242f\"/><circle cx=\"16\" cy=\"-5\" r=\"2.4\" fill=\"white\"/>"
  },
  rules:{
    oldtimer:{sights:1,once:true,drive:130}
  }
});
motif('Omnibus',{
  things:{
    omnibus:'<path d="M-54-7V-33Q-54-38-49-38H44Q50-38 51-33L53-16V-7Z" fill="#f2c230" stroke="#20242f" stroke-width="2.2" stroke-linejoin="round"/><path d="M-48-32H-36V-20H-48Z" fill="white" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><circle cx="-42" cy="-24.5" r="3" fill="#d6006e"/><path d="M-46-20Q-42-24 -38-20Z" fill="#20242f"/><path d="M-34-32H-22V-20H-34Z" fill="white" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><circle cx="-28" cy="-24.5" r="3" fill="#d6006e"/><path d="M-32-20Q-28-24 -24-20Z" fill="#20242f"/><path d="M-20-32H-8V-20H-20Z" fill="white" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M-6-32H6V-20H-6Z" fill="white" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><circle cx="0" cy="-24.5" r="3" fill="#d6006e"/><path d="M-4-20Q0-24 4-20Z" fill="#20242f"/><path d="M8-32H20V-20H8Z" fill="white" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><circle cx="14" cy="-24.5" r="3" fill="#d6006e"/><path d="M10-20Q14-24 18-20Z" fill="#20242f"/><path d="M23-32H34V-8H23ZM28.5-32V-8" fill="white" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M38-32H47L49.5-19H38Z" fill="white" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><circle cx="42" cy="-25" r="3" fill="#d6006e"/><path d="M-54-15H21" stroke="#20242f" stroke-width="1.6"/><path d="M-50-11H18" stroke="#d6006e" stroke-width="2"/><path d="M50-12h3" stroke="white" stroke-width="3"/><circle cx="-36" cy="-5" r="6" fill="#20242f"/><circle cx="-36" cy="-5" r="2.4" fill="white"/><circle cx="12" cy="-5" r="6" fill="#20242f"/><circle cx="12" cy="-5" r="2.4" fill="white"/><circle cx="43" cy="-5" r="6" fill="#20242f"/><circle cx="43" cy="-5" r="2.4" fill="white"/>'
  },
  rules:{
    omnibus:{sights:1,dark:1,drive:125}
  }
});
motif('Eule',{
  things:{
    owl:'<path class="b" stroke-width="3" d="M0 1V-26M0-20-14-27M0-24 16-28"/><path d="M4-29q-2-15 6-15 8 0 6 15Z" fill="#a67c52" stroke="#20242f" stroke-width="1.6"/><circle cx="7.5" cy="-38" r="3" fill="#f2c230"/><circle cx="12.5" cy="-38" r="3" fill="#f2c230"/><circle class="f" cx="7.5" cy="-38" r="1.2"/><circle class="f" cx="12.5" cy="-38" r="1.2"/>'
  },
  rules:{
    owl:{dark:1}
  }
});
motif("Pantomime-Wand-Gag",{
  things:{
    pantomimeWand:'<path d="M0 0V-44" fill="none" stroke="#c3c7d0" stroke-width="1.2" stroke-dasharray="3 3"/><g transform="translate(-16 0)"><circle cx="0" cy="-35" r="3.6" fill="#d6006e"/><path d="M0-31V-15M0-15 4-7 5 0M0-15-4-7-5 0" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/><g data-do="phase" data-t="2400" data-a="0" data-b="1200"><path d="M0-25 14-28M0-23 14-18" fill="none" stroke="#20242f" stroke-width="2.2" stroke-linecap="round"/></g><g data-do="phase" data-t="2400" data-a="1200" data-b="2400"><path d="M0-25 14-32M0-23 14-22" fill="none" stroke="#20242f" stroke-width="2.2" stroke-linecap="round"/></g></g><g transform="translate(18 0)"><circle cx="0" cy="-35" r="3.6" fill="#d6006e"/><path d="M0-31V-15M0-24 6-19M0-15 4-7 5 0M0-15-4-7-5 0" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/><g data-do="phase" data-t="2400" data-a="600" data-b="1800"><path d="M0-25-16-26" fill="none" stroke="#20242f" stroke-width="2.2" stroke-linecap="round"/><path d="M-19-29-22-32M-19-23-22-20" fill="none" stroke="#f2c230" stroke-width="1.4" stroke-linecap="round"/></g><g data-do="phase" data-t="2400" data-a="0" data-b="600"><path d="M0-25-7-20" fill="none" stroke="#20242f" stroke-width="2.2" stroke-linecap="round"/></g><g data-do="phase" data-t="2400" data-a="1800" data-b="2400"><path d="M0-25-7-20" fill="none" stroke="#20242f" stroke-width="2.2" stroke-linecap="round"/></g></g>'
  },
  rules:{
    PANTOMIMEWAND:{sights:1,once:true,scene(x,{put,things}){put(x+40,things.pantomimeWand,{back:true,shift:0,room:80});return 110;}}
  }
});
motif('Pinguine',{
  things:{
    penguins:'<g transform="translate(-24 0) scale(1)"><g data-do="bob" data-p="0"><path d="M-7-2Q-9-22 0-24 9-22 7-2Z" fill="#20242f"/><path d="M-4-2Q-5-15 1-16 6-14 5-2Z" fill="white"/><circle cx="2" cy="-19" r="1.2" fill="white"/><path d="M5-19 10-17 5-16Z" fill="#f28c1e"/><path d="M-7-14-11-6" stroke="#20242f" stroke-width="2.6" stroke-linecap="round"/></g><path d="M-6 1H-1M2 1H7" stroke="#f28c1e" stroke-width="2.6" stroke-linecap="round"/></g><g transform="translate(0 0) scale(0.8)"><g data-do="bob" data-p="0.3"><path d="M-7-2Q-9-22 0-24 9-22 7-2Z" fill="#20242f"/><path d="M-4-2Q-5-15 1-16 6-14 5-2Z" fill="white"/><circle cx="2" cy="-19" r="1.2" fill="white"/><path d="M5-19 10-17 5-16Z" fill="#f28c1e"/><path d="M-7-14-11-6" stroke="#20242f" stroke-width="2.6" stroke-linecap="round"/></g><path d="M-6 1H-1M2 1H7" stroke="#f28c1e" stroke-width="2.6" stroke-linecap="round"/></g><g transform="translate(22 0) scale(1.1)"><g data-do="bob" data-p="0.6"><path d="M-7-2Q-9-22 0-24 9-22 7-2Z" fill="#20242f"/><path d="M-4-2Q-5-15 1-16 6-14 5-2Z" fill="white"/><circle cx="2" cy="-19" r="1.2" fill="white"/><path d="M5-19 10-17 5-16Z" fill="#f28c1e"/><path d="M-7-14-11-6" stroke="#20242f" stroke-width="2.6" stroke-linecap="round"/></g><path d="M-6 1H-1M2 1H7" stroke="#f28c1e" stroke-width="2.6" stroke-linecap="round"/></g>'
  },
  rules:{
    PENGUINS:{people:1,sights:1,weather:['winter'],group:true,slow:true,
      scene(x,{put,things}){put(x+20,things.penguins,{v:-7});return 90}
    }
  }
});
motif("Hochrad",{
  things:{
    pennyFarthing:"<circle cx=\"8\" cy=\"-16\" r=\"16\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\"/><path data-do=\"spin\" data-x=\"8\" data-y=\"-16\" data-r=\"16\" d=\"M-14 0H14M0-14V14\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1\"/><circle cx=\"-18\" cy=\"-5\" r=\"5\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.8\"/><path d=\"M-18-5Q-4-26 8-34V-16M4-34H12\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-45\" r=\"3.6\" fill=\"#d6006e\"/><path d=\"M0-41 0-30M0-38 9-35M0-30 6-22\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.3\" stroke-linecap=\"round\"/>"
  },
  rules:{
    pennyFarthing:{sights:1,once:true,drive:90}
  }
});
motif("Pferd",{
  things:{
    pferdNah:"<path d=\"M-12-12V0M-7-12V0M8-12V0M13-12V0\" fill=\"none\" stroke=\"#7a5230\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><path d=\"M-15-24H14V-12H-15Z\" fill=\"#b96f2d\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M11-23 19-36 26-32 23-28 18-30 14-18Z\" fill=\"#b96f2d\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M-15-22Q-22-16-20-6\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.4\" stroke-linecap=\"round\"/>"
  },
  rules:{
    pferdNah:{sights:1,weather:["sun","rain","mixed"],once:true}
  }
});
motif("Picknickkorb",{
  things:{
    picnicBasket:"<path d=\"M-10-10H10L8 1H-8Z\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.7\" stroke-linejoin=\"round\"/><path d=\"M-11-10H11V-7H-11Z\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/><path d=\"M-6-10Q0-18 6-10\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>"
  },
  rules:{
    picnicBasket:{sights:1,weather:["sun","mixed"],leap:true}
  }
});
motif("Pinguin-Rutsche",{
  things:{
    pinguinRutsche:"<path d=\"M-28 0L28-14V0Z\" fill=\"#cfe4fb\" stroke=\"#8b90a0\" stroke-width=\"1.4\"/><g transform=\"translate(0 -9) rotate(-14)\"><ellipse cx=\"0\" cy=\"-4\" rx=\"11\" ry=\"5\" fill=\"#20242f\"/><ellipse cx=\"0\" cy=\"-2\" rx=\"7\" ry=\"2.8\" fill=\"white\"/><path d=\"M-11-4-16-3-11-1Z\" fill=\"#e8602c\"/></g>"
  },
  rules:{
    pinguinRutsche:{sights:1,once:true,weather:['winter'],}
  }
});
motif('Pizzastand',{
  things:{
    pizza:'<path class="w" stroke-width="3" stroke-linejoin="round" d="M-28-5V-36H28V-5Z"/><path d="M-20-31H12V-17H-20Z" fill="#dfe2ea"/><circle cx="-4" cy="-25.5" r="4" fill="#d6006e"/><path d="M-4-21V-17" stroke="#20242f" stroke-width="3.2"/><path class="b" stroke-width="2.6" d="M-23-17H15"/><path class="w" stroke-width="2.2" stroke-linejoin="round" d="M-20-36H12L17-29H-25Z"/><path class="r" d="M-13-35l-2 5M-4-35V-30M5-35l2 5"/><path d="M-14-51Q0-57 14-51L0-37Z" fill="#f2c230" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M-14-51Q0-57 14-51" fill="none" stroke="#c58a4a" stroke-width="3.6" stroke-linecap="round"/><circle cx="-4" cy="-48.5" r="2" fill="#d6006e"/><circle cx="5" cy="-49" r="2" fill="#d6006e"/><circle cx="0" cy="-43" r="1.8" fill="#d6006e"/><circle class="f" cx="-13" cy="-3" r="4"/><circle class="f" cx="15" cy="-3" r="4"/><path class="x" d="M28-7H35V0"/>'
  },
  rules:{
    pizza:{sights:1,once:true,litter:true},
    PIZZA:{place:84}
  }
});
motif('Flugzeug mit Banner',{
  things:{
    plane:'<path class="w" stroke-linejoin="round" d="M4-50H24q7 1 8 4-3 3-8 3H8Q3-45 4-50Z"/><path d="M3-56 9-49H3ZM14-46H22L15-39H10Z" fill="#3a45d6"/><path class="a" stroke-width="1.3" d="M4-47H-6"/><path class="w" stroke-width="1.4" d="M-48-53H-6V-41H-48l4-6Z"/>'
  },
  rules:{
    plane:{sights:1,roam:55}
  }
});
motif('Schneepflug',{
  things:{
    plough:'<path d="M-34-9V-31H4V-9Z" fill="#f28c1e" stroke="#20242f" stroke-width="2.2" stroke-linejoin="round"/><path d="M4-9V-35H16L24-22V-9Z" fill="#f28c1e" stroke="#20242f" stroke-width="2.2" stroke-linejoin="round"/><path d="M8-31H14L20-21H8Z" fill="white" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M26-14Q32-6 40 1H28Z" fill="#8b90a0" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><circle cx="-22" cy="-5" r="6" fill="#20242f"/><circle cx="-22" cy="-5" r="2.2" fill="white"/><circle cx="13" cy="-5" r="6" fill="#20242f"/><circle cx="13" cy="-5" r="2.2" fill="white"/><path data-do="pulse" data-p="0" d="M6-37H13" stroke="#f2c230" stroke-width="3.5" stroke-linecap="round"/><g data-do="pulse" data-p=".2" fill="#9db0e6"><circle cx="42" cy="-7" r="2.5"/><circle cx="47" cy="-13" r="2"/><circle cx="50" cy="-4" r="2.2"/><circle cx="45" cy="-1" r="2.6"/></g>'
  },
  rules:{
    PLOUGH:{sights:1,weather:['winter'],once:true,moves:true,
      scene(x,{put,things,edge}){put(edge-60,things.plough,{v:118,ride:true,back:true});return 30}
    }
  }
});
motif('Eisbär',{
  things:{
    polar:'<path d="M-25-13Q-29-15-28-19" fill="none" stroke="#20242f" stroke-width="2" stroke-linecap="round"/><path class="w" stroke-width="2" stroke-linejoin="round" d="M-24 0-25-15Q-24-29-8-29H6Q12-36 21-35 27-34 29-29L37-26Q39-21 33-20L25-19Q21-14 19-11V0H10L9-9H-11L-14 0Z"/><path class="w" stroke-width="1.6" d="M15-34.5a3 3 0 0 1 5.5-1"/><circle class="f" cx="26" cy="-28.5" r="1.4"/><ellipse class="f" cx="36.5" cy="-24.5" rx="2" ry="1.7"/><path class="x" stroke-width="1.3" d="M14-4H18M-20-4H-16"/>'
  },
  rules:{
    POLAR:{sights:1,weather:['winter'],once:true,wide:true,moves:true,slow:true,
      scene(x,{put,things}){put(x+30,things.polar,{v:9,back:true});return 110}
    },
    polar:{roam:9}
  }
});
motif("Polarlicht-Welle",{
  things:{
    polarlicht:"<path d=\"M-34-26Q-16-42 0-28T34-32\" fill=\"none\" stroke=\"#2d9a59\" stroke-width=\"5\" stroke-linecap=\"round\" opacity=\".55\"/><path d=\"M-30-22Q-12-36 4-24T36-26\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"3.2\" stroke-linecap=\"round\" opacity=\".45\"/>"
  },
  rules:{
    polarlicht:{dark:1,once:true}
  }
});
motif("Kleiner Poller",{
  things:{
    poller:"<rect x=\"-4\" y=\"-18\" width=\"8\" height=\"18\" rx=\"3\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.8\"/><rect x=\"-4\" y=\"-14\" width=\"8\" height=\"4\" fill=\"#d21f2b\"/>"
  },
  rules:{
    poller:{leap:true,}
  }
});
motif("Mini-Polonaise",{
  things:{
    polonaise:"<g transform=\"translate(-30 0)\"><circle cx=\"2\" cy=\"-36\" r=\"3.5\" fill=\"#d6006e\"/><path d=\"M0-32V-15M0-26 16-28M0-15 6 0M0-15-4 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g><g transform=\"translate(0 0)\"><circle cx=\"2\" cy=\"-36\" r=\"3.5\" fill=\"#d6006e\"/><path d=\"M0-32V-15M0-26 16-28M0-15 6 0M0-15-4 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g><g transform=\"translate(30 0)\"><circle cx=\"2\" cy=\"-36\" r=\"3.5\" fill=\"#d6006e\"/><path d=\"M0-32V-15M0-26 10-36M0-15 6 0M0-15-4 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    POLONAISE:{sights:1,once:true,scene(x,{put,things}){put(x+53,things.polonaise,{back:true,room:106});return 136;}}
  }
});
motif('Briefkasten',{
  things:{
    postbox:'<path class="b" d="M0 0V-14"/><path d="M-9-34H9V-14H-9Z" fill="#f2c230" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path class="x" d="M-5-28H5M-4-22q4-3 8 0"/>'
  },
  rules:{
    postbox:{sights:1}
  }
});
motif("Prozession",{
  things:{
    prozession:"<g transform=\"translate(-30 0)\"><path d=\"M0-14V-28M0-14-3 0M0-14 3 0M0-24 8-28\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-34\" r=\"4.2\" fill=\"#d6006e\"/><path d=\"M8-10V-52\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2\"/><path d=\"M8-52H22V-38L15-34 8-38Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/></g><g transform=\"translate(6 0)\"><path d=\"M0-14V-28M0-14-3 0M0-14 3 0M0-24 5-18\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-33\" r=\"4.2\" fill=\"#d6006e\"/></g><g transform=\"translate(30 0)\"><path d=\"M0-14V-28M0-14-3 0M0-14 3 0M0-24 5-18\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-33\" r=\"4.2\" fill=\"#d6006e\"/></g>"
  },
  rules:{
    PROZESSION:{sights:1,day:true,once:true,
      scene(x,{put,things}){put(x+55,things.prozession,{back:true,room:110});return 140}
    }
  }
});
motif("Tiefe Regenpfütze",{
  things:{
    puddleJump:"<path d=\"M-20 0Q-17-5.5-7-4.5Q3-6.5 13-4Q21-3 20 0Q12 2.8-2 2.6Q-15 2.8-20 0Z\" fill=\"#cfe4fb\" stroke=\"#3a45d6\" stroke-width=\"1.4\"/><path d=\"M-10-2Q0-3.6 10-1.8\" fill=\"none\" stroke=\"white\" stroke-width=\"1.4\" stroke-linecap=\"round\"/><ellipse cx=\"2\" cy=\"-1\" rx=\"7\" ry=\"1.3\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"1\" opacity=\".6\"/><path data-do=\"pulse\" data-p=\"0\" d=\"M-8-6-10-10M0-7V-12M8-6 10-10\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"1.3\" stroke-linecap=\"round\"/>"
  },
  rules:{
    puddleJump:{leap:true,weather:['rain','mixed']}
  }
});
motif("Kürbis",{
  things:{
    pumpkin:"<ellipse cx=\"0\" cy=\"-6\" rx=\"9\" ry=\"7\" fill=\"#e8602c\" stroke=\"#20242f\" stroke-width=\"1.6\"/><ellipse cx=\"0\" cy=\"-6\" rx=\"4.5\" ry=\"7\" fill=\"none\" stroke=\"#b9481c\" stroke-width=\"1.2\"/><path d=\"M0-13Q1-17 4-16\" fill=\"none\" stroke=\"#2f7d4f\" stroke-width=\"2\" stroke-linecap=\"round\"/>"
  },
  rules:{
    pumpkin:{sights:1,weather:["sun","rain","mixed"],leap:true}
  }
});
motif('Hase',{
  things:{
    rabbit:'<g data-do="bob"><path class="w" stroke-linejoin="round" d="M-11-3q0-9 9-9 4 0 6-4l-3-10q3-2 5 0l2 8 2-7q3 0 3 3l-2 6q3 5-3 8 0 5-4 6H-6Q-11-1-11-3Z"/><circle cx="-12" cy="-6" r="2.6" fill="#d6006e"/><circle class="f" cx="9" cy="-14" r="1"/></g>'
  },
  rules:{
    rabbit:{sights:1,roam:85}
  }
});
// It flashes when the hero comes past. Too fast!
motif('Radarkontrolle',{
  figures:{
    officer:{time:2400,poses:[
      '0,-37 0,-29 0,-15 7,-28 13,-33 6,-25 12,-31 -2,-8 -4,0 2,-8 4,0',
      '1,-36.5 0,-29 0,-15 7,-28 13,-33 6,-25 12,-31 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<g data-do="follow" data-j="0"><path d="M-5.6-1.8V-4L-6.5-7Q0-9 6.5-7L5.6-4V-1.8H9V-.6H-5.6Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="1"><path d="M-4 1H4L3 13H-4Z" fill="#f2e04a" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="4"><path d="M0 3V-6" fill="none" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-10.5" r="5" fill="white" stroke="#20242f" stroke-width="1.4"/><circle cx="0" cy="-10.5" r="2.7" fill="#d21f2b"/></g>'}
  },
  things:{
    radar:'<path d="M-6 1 0-14 6 1M0-14V1" fill="none" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-10-30H8V-14H-10Z" fill="#8b90a0" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><circle cx="-3" cy="-22" r="4.6" fill="white" stroke="#20242f" stroke-width="1.6"/><circle cx="-3" cy="-22" r="2" fill="#20242f"/><circle cx="5" cy="-26" r="1.6" fill="#d21f2b"/><g data-do="during" data-a="0" data-b="150"><path d="M-10-34-54-56V-2L-10-14Z" fill="#ffe873" fill-opacity=".6"/><circle cx="-3" cy="-22" r="7" fill="#fff6c4"/></g><g data-do="during" data-a="300" data-b="450"><path d="M-10-34-54-56V-2L-10-14Z" fill="#ffe873" fill-opacity=".6"/><circle cx="-3" cy="-22" r="7" fill="#fff6c4"/></g>'
  },
  rules:{
    RADAR:{sights:2,dark:1,once:true,
      scene(x,{put,person,things}){put(x+16,things.radar,{age:0,trap:true});person(x+46,'officer',{left:true});return 110}
    }
  }
});
motif('Regenbogen',{
  things:{
    rainbow:'<path d="M-34 0a34 34 0 0 1 68 0" fill="none" stroke="#d6006e" stroke-width="4"/><path d="M-30 0a30 30 0 0 1 60 0" fill="none" stroke="#f2c230" stroke-width="4"/><path d="M-26 0a26 26 0 0 1 52 0" fill="none" stroke="#3fc47c" stroke-width="4"/><path d="M-22 0a22 22 0 0 1 44 0" fill="none" stroke="#3a45d6" stroke-width="4"/>'
  },
  rules:{
    rainbow:{sights:1,weather:['rain','mixed'],once:true}
  }
});
motif("Rasensprenger",{
  things:{
    rasensprenger:"<rect x=\"-8\" y=\"-4\" width=\"16\" height=\"4\" rx=\"1.5\" fill=\"#2d9a59\" stroke=\"#20242f\" stroke-width=\"1.3\"/><path d=\"M0-4Q-16-32-30-6M0-4Q-8-38-16-8M0-4Q8-38 16-8M0-4Q16-32 30-6\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"1.4\" stroke-dasharray=\"3 3\"/>"
  },
  rules:{
    RASENSPRENGER:{sights:1,once:true,day:true,weather:['sun'],scene(x,{put,things}){put(x+38,things.rasensprenger,{back:true,room:76});return 106;}}
  }
});
motif('Recyclinghof',{
  things:{
    recycling:'<path d="M-32-22H-2L-5 1H-29Z" fill="#3a45d6" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M-33-22H-1" fill="none" stroke="#20242f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(-17 -10) rotate(0)" d="M-3.2-2.6 0-5.6 2.6-2.4M2.9-5V-2.2H.2" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(-17 -10) rotate(120)" d="M-3.2-2.6 0-5.6 2.6-2.4M2.9-5V-2.2H.2" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(-17 -10) rotate(240)" d="M-3.2-2.6 0-5.6 2.6-2.4M2.9-5V-2.2H.2" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4-22H34L31 1H7Z" fill="#2f7d4f" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M3-22H35" fill="none" stroke="#20242f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(19 -10) rotate(0)" d="M-3.2-2.6 0-5.6 2.6-2.4M2.9-5V-2.2H.2" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(19 -10) rotate(120)" d="M-3.2-2.6 0-5.6 2.6-2.4M2.9-5V-2.2H.2" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(19 -10) rotate(240)" d="M-3.2-2.6 0-5.6 2.6-2.4M2.9-5V-2.2H.2" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M40-22H70L67 1H43Z" fill="#e8a21f" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M39-22H71" fill="none" stroke="#20242f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(55 -10) rotate(0)" d="M-3.2-2.6 0-5.6 2.6-2.4M2.9-5V-2.2H.2" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(55 -10) rotate(120)" d="M-3.2-2.6 0-5.6 2.6-2.4M2.9-5V-2.2H.2" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate(55 -10) rotate(240)" d="M-3.2-2.6 0-5.6 2.6-2.4M2.9-5V-2.2H.2" fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-28-24-22-32-12-27-10-23Z" fill="#c58a4a" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/><path d="M10-24V-31H20V-24ZM22-24 25-33 29-24Z" fill="#9fd6ae" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M46-24Q50-33 56-28T65-24Z" fill="#8b90a0" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/><g data-do="along" data-t="1950" data-path="0 -62 -24 0|350 -46 -47 150|700 -30 -44 270|1050 -17 -24 380"><path d="M-2.5 4V-2L-1-4V-7H1V-4L2.5-2V4Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/></g>'
  },
  rules:{
    RECYCLING:{sights:1,day:true,once:true,wide:true,
      scene(x,{put,person,things}){person(x,'toss');put(x+66,things.recycling,{room:110});return 170}
    }
  }
});
motif("Reiter mit Pferd an Leine",{
  things:{
    reiterLeine:"<g transform=\"translate(-18 0)\"><path d=\"M-10-12V0M-5-12V0M6-12V0M11-12V0\" fill=\"none\" stroke=\"#7a5230\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M-13-22H12V-12H-13ZM10-21 17-33 23-30 19-26 15-28 12-18Z\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/></g><path d=\"M5-28Q16-20 26-22\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"1.6\"/><g transform=\"translate(30 0)\"><path d=\"M0-14V-28M0-14-4 0M0-14 4 0M0-24-6-22M0-24 6-18\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-34\" r=\"4.5\" fill=\"#d6006e\"/></g>"
  },
  rules:{
    REITERLEINE:{sights:1,day:true,once:true,
      scene(x,{put,things}){put(x+55,things.reiterLeine,{back:true,room:110});return 140}
    }
  }
});
motif("Rettungswagen im Einsatz",{
  things:{
    rettungswagen:"<path d=\"M-40-6V-32H14V-28H28L36-18 40-16V-6Z\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/><path d=\"M-39-14H39V-10H-39Z\" fill=\"#e8602c\"/><path d=\"M18-25H27L32-18H18Z\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.4\"/><path d=\"M-18-27V-17M-23-22H-13\" fill=\"none\" stroke=\"#d21f2b\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><path d=\"M16-32V-36H24V-32Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle data-do=\"pulse\" data-p=\"0\" cx=\"20\" cy=\"-35\" r=\"7\" fill=\"#6f7bf0\" fill-opacity=\".55\"/><circle cx=\"-24\" cy=\"-5.5\" r=\"5.5\" fill=\"#20242f\"/><circle cx=\"-24\" cy=\"-5.5\" r=\"2.2\" fill=\"white\"/><path data-do=\"spin\" data-x=\"-24\" data-y=\"-5.5\" data-r=\"5.5\" d=\"M-3.6 0H3.6M0 -3.6V3.6\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/><circle cx=\"24\" cy=\"-5.5\" r=\"5.5\" fill=\"#20242f\"/><circle cx=\"24\" cy=\"-5.5\" r=\"2.2\" fill=\"white\"/><path data-do=\"spin\" data-x=\"24\" data-y=\"-5.5\" data-r=\"5.5\" d=\"M-3.6 0H3.6M0 -3.6V3.6\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/>"
  },
  rules:{
    rettungswagen:{sights:1,dark:1,drive:245,once:true}
  }
});
motif("Ritter als Drachentöter",{
  things:{
    ritterDrache:"<g transform=\"translate(-22 0)\"><path d=\"M0-14V-28M0-14-4 0M0-14 4 0M0-24 18-26M0-24-6-18\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-34\" r=\"5\" fill=\"#8b90a0\" stroke=\"#20242f\" stroke-width=\"1.5\"/><path d=\"M0-39Q4-44 8-39\" fill=\"none\" stroke=\"#d21f2b\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M-10-24H-2V-14L-6-10-10-14Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.3\"/></g><g transform=\"translate(20 0)\"><path d=\"M-8-4Q-14-18-4-22 6-26 14-14 20-6 26-10 20-2 8-2H-8Z\" fill=\"#2f7d4f\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M-4-22-12-28-6-26Z\" fill=\"#2f7d4f\" stroke=\"#20242f\" stroke-width=\"1.4\"/><path d=\"M4-22 14-36 16-22Z\" fill=\"#7fc79b\" stroke=\"#20242f\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><path data-do=\"pulse\" data-p=\"0\" d=\"M-14-26-26-30-22-24-28-22-14-22Z\" fill=\"#f28a2e\"/></g>"
  },
  rules:{
    ritterDrache:{sights:1,once:true}
  }
});
motif("Humanoider Roboter",{
  things:{
    roboter:"<circle cx=\"0\" cy=\"-37\" r=\"4.8\" fill=\"#dfe2ea\" stroke=\"#20242f\" stroke-width=\"1.5\"/><path d=\"M-2.8-37.5H3.8\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M-4.5-30H4.5L3-15H-3Z\" fill=\"#dfe2ea\" stroke=\"#20242f\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><circle data-do=\"pulse\" data-p=\"0\" cx=\"0\" cy=\"-24\" r=\"1.5\" fill=\"#3a45d6\"/><path d=\"M0-32V-30M-4.5-28-9-21-12-16M4.5-28 10-23 14-31M-2.5-15-4-7-5 0M2.5-15 4-7 5 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"-4.5\" cy=\"-28\" r=\"1.5\" fill=\"#8b90a0\"/><circle cx=\"4.5\" cy=\"-28\" r=\"1.5\" fill=\"#8b90a0\"/><circle cx=\"-4\" cy=\"-7\" r=\"1.4\" fill=\"#8b90a0\"/><circle cx=\"4\" cy=\"-7\" r=\"1.4\" fill=\"#8b90a0\"/>"
  },
  rules:{
    roboter:{sights:1,dark:1,once:true}
  }
});
motif("Roboter imitiert Läufer",{
  things:{
    roboterNachmacher:'<g transform="translate(-18 0)"><rect x="-7" y="-28" width="14" height="14" rx="2" fill="#dfe2ea" stroke="#20242f" stroke-width="1.6"/><rect x="-5" y="-38" width="10" height="8" rx="1.5" fill="#dfe2ea" stroke="#20242f" stroke-width="1.5"/><path d="M0-38V-43" fill="none" stroke="#20242f" stroke-width="1.4"/><circle cx="0" cy="-44" r="1.8" fill="#d6006e"/><circle cx="-2" cy="-34" r="1.1" fill="#3a45d6"/><circle cx="2" cy="-34" r="1.1" fill="#3a45d6"/><g data-do="phase" data-t="1400" data-a="0" data-b="700"><path d="M-7-24-13-19M7-24 13-29M-4-14-7 0M4-14 8-3" fill="none" stroke="#20242f" stroke-width="2.2" stroke-linecap="round"/></g><g data-do="phase" data-t="1400" data-a="700" data-b="1400"><path d="M-7-24-13-29M7-24 13-19M-4-14-8-3M4-14 7 0" fill="none" stroke="#20242f" stroke-width="2.2" stroke-linecap="round"/></g></g><g transform="translate(20 0)"><circle cx="0" cy="-35" r="3.6" fill="#d6006e"/><path d="M0-31V-15" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/><g data-do="phase" data-t="1400" data-a="0" data-b="700"><path d="M0-24-8-19M0-24 9-29M0-15-6 0M0-15 7-3" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/></g><g data-do="phase" data-t="1400" data-a="700" data-b="1400"><path d="M0-24-9-29M0-24 8-19M0-15-7-3M0-15 6 0" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/></g></g>'
  },
  rules:{
    ROBOTERNACHMACHER:{sights:1,once:true,scene(x,{put,things}){put(x+42,things.roboterNachmacher,{back:true,shift:0,room:84});return 114;}}
  }
});
motif('Kletterfelsen',{
  figures:{
    climber:{time:2600,poses:[
      '-1,-39 -1,-32 -2,-19 4,-37 7,-43 4,-30 7,-29 4,-19 6,-14 1,-12 4,-6',
      '-1,-43 -1,-36 -2,-23 4,-36 7,-38 4,-38 7,-46 4,-20 6,-15 3,-19 5,-12'
    ],
      air:'<path class="a" stroke-width="1.4" d="M0-50Q-4-40 0-24"/>'}
  },
  things:{
    rock:'<path d="M-6 2-2-20 4-38 14-58H34L42-40 52-28 58 2Z" fill="#dfe2ea" stroke="#8b90a0" stroke-width="2" stroke-linejoin="round"/><path class="a" stroke-width="1.6" d="M18-48l6 9-4 12M36-30l-6 10 5 9M8-14l8 5"/>'
  },
  rules:{
    ROCK:{sights:1,weather:['sun','mixed'],once:true,wide:true,
      scene(x,{put,person,things}){put(x+10,things.rock,{back:true});person(x-1,'climber',{back:true});return 130}
    }
  }
});
motif("Vergessener Rollkoffer",{
  things:{
    rollkoffer:"<rect x=\"-7\" y=\"-17\" width=\"14\" height=\"15\" rx=\"2\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M-3-17V-22H3V-17\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.4\"/><circle cx=\"-4\" cy=\"-1.5\" r=\"1.5\" fill=\"#20242f\"/><circle cx=\"4\" cy=\"-1.5\" r=\"1.5\" fill=\"#20242f\"/>"
  },
  rules:{
    rollkoffer:{leap:true,}
  }
});
motif("Badeente",{
  things:{
    rubberDuck:"<path d=\"M-8-4Q-9 1 0 1 9 1 8-5 5-7 2-6-2-6-5-8Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><circle cx=\"4\" cy=\"-9.5\" r=\"4\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.5\"/><path d=\"M7.5-10 11.5-9 7.5-8Z\" fill=\"#e8602c\" stroke=\"#20242f\" stroke-width=\"1\" stroke-linejoin=\"round\"/><circle cx=\"5.2\" cy=\"-10.5\" r=\"0.9\" fill=\"#20242f\"/>"
  },
  rules:{
    rubberDuck:{sights:1,weather:["sun","rain","mixed"],leap:true}
  }
});
motif("Ruder-Skiff",{
  things:{
    ruderSkiff:"<path d=\"M-44 0H44\" fill=\"none\" stroke=\"#cfe4fb\" stroke-width=\"4\"/><path d=\"M-40-3H40L32-7H-32Z\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1.4\"/><circle cx=\"-2\" cy=\"-22\" r=\"3.4\" fill=\"#d6006e\"/><path d=\"M-2-18 0-8M-2-14 8-12M-18-2 18-14\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.1\" stroke-linecap=\"round\"/>"
  },
  rules:{
    RUDERSKIFF:{sights:1,once:true,weather:['sun','mixed'],scene(x,{put,things}){put(x+48,things.ruderSkiff,{back:true,room:96});return 126;}}
  }
});
motif('Vogelscheuche',{
  things:{
    scarecrow:'<path class="b" stroke-width="2.6" d="M0 0V-26M-15-23H15"/><path d="M-12-26H12L7-8H-7Z" fill="#3a45d6"/><circle cx="0" cy="-31" r="5" fill="#f2c230" stroke="#20242f" stroke-width="1.4"/><path class="f" d="M-8-35H8L4-37 3-43H-3L-4-37Z"/><path class="x" stroke="#f2c230" d="M-15-23l-4 3M-15-23l-4-2M15-23l4 3M15-23l4-2"/><path class="f" d="M8-31q3-4 6 0 3-4 6 0-3 0-6 3-3-3-6-3Z" data-do="bob"/>'
  },
  rules:{
    scarecrow:{sights:1,weather:['sun','rain','mixed']}
  }
});
motif("Schneemann im Liegestuhl",{
  things:{
    schneemannLiege:"<path d=\"M-24 0 18-16M-18 0-8-12M8 0 14-14\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"-4\" cy=\"-14\" r=\"7\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.5\"/><circle cx=\"4\" cy=\"-24\" r=\"5\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.5\"/><rect x=\"1\" y=\"-26\" width=\"7\" height=\"2.4\" rx=\".8\" fill=\"#20242f\"/><path d=\"M8-23 13-22\" fill=\"none\" stroke=\"#e8602c\" stroke-width=\"1.8\" stroke-linecap=\"round\"/>"
  },
  rules:{
    SCHNEEMANNLIEGE:{sights:1,once:true,day:true,weather:['sun'],scene(x,{put,things}){put(x+38,things.schneemannLiege,{back:true,room:76});return 106;}}
  }
});
motif('Meer',{
  things:{
    sea:'<path d="M-95 1V-6Q-87-12-79-6T-63-6-47-6-31-6-15-6 1-6 17-6 33-6 49-6 65-6 81-6 95-6V1Z" fill="#9fb0f5"/><g data-do="drift"><path d="M-80-1q4-3 8 0t8 0M-40-2q4-3 8 0t8 0M4-1q4-3 8 0t8 0M48-2q4-3 8 0t8 0" fill="none" stroke="white" stroke-width="1.7" stroke-linecap="round"/></g>'
  },
  rules:{
    sea:{shown:'SURFER'}
  }
});
motif("Seelöwe mit Ball",{
  things:{
    seeloeweBall:"<path d=\"M-16 0Q-14-14 0-16Q6-18 8-26Q10-28 12-24Q10-12 16 0Z\" fill=\"#8b90a0\" stroke=\"#20242f\" stroke-width=\"1.6\"/><circle cx=\"10\" cy=\"-34\" r=\"6\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.5\"/><path d=\"M4-34H16M10-40V-28\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"1.4\"/>"
  },
  rules:{
    seeloeweBall:{sights:1,once:true,}
  }
});
motif("Seelöwe spielt Kopfball",{
  things:{
    seeloeweKopfball:'<g transform="translate(-30 0)"><path d="M-14 0Q-12-13 0-15Q6-17 8-24Q10-26 12-22Q10-11 14 0Z" fill="#8b90a0" stroke="#20242f" stroke-width="1.6"/></g><g data-do="along" data-t="3000" data-path="0 -20 -31 0|750 0 -52 180|1500 22 -42 360|2250 0 -52 540|3000 -20 -31 720"><circle r="4.8" fill="#f2c230" stroke="#20242f" stroke-width="1.3"/><path d="M-4.5 0H4.5M0-4.5V4.5" fill="none" stroke="#d6006e" stroke-width="1.1"/></g><g transform="translate(24 0)"><circle cx="0" cy="-35" r="3.6" fill="#d6006e"/><path d="M0-31V-15M0-24-8-30M0-24 8-30M0-15 5-7 6 0M0-15-5-7-6 0" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/></g>'
  },
  rules:{
    SEELOEWEKOPFBALL:{sights:1,once:true,weather:['sun','mixed'],scene(x,{put,things}){put(x+52,things.seeloeweKopfball,{back:true,shift:0,room:104});return 134;}}
  }
});
motif("Segway-Fahrer",{
  things:{
    segway:"<circle cx=\"0\" cy=\"-6\" r=\"6\" fill=\"#20242f\"/><circle cx=\"0\" cy=\"-6\" r=\"2.2\" fill=\"white\"/><path d=\"M2-6 5-28H10\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linecap=\"round\"/><circle cx=\"-3\" cy=\"-42\" r=\"3.6\" fill=\"#d6006e\"/><path d=\"M-3-38-2-22M-3-33 6-28M-2-22-1-8\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.3\" stroke-linecap=\"round\"/>"
  },
  rules:{
    segway:{sights:1,once:true,drive:108}
  }
});
motif("Seifenkiste",{
  things:{
    seifenkiste:"<path d=\"M-20-6 20-6 14-14H-16Z\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><circle cx=\"-12\" cy=\"-5\" r=\"5\" fill=\"#20242f\"/><circle cx=\"12\" cy=\"-5\" r=\"5\" fill=\"#20242f\"/><circle cx=\"-4\" cy=\"-21\" r=\"3.5\" fill=\"#d6006e\"/><path d=\"M-4-17V-12M-4-16 6-14\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M-16-14V-30L-6-27-16-24\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1.2\"/>"
  },
  rules:{
    seifenkiste:{sights:1,once:true,drive:115}
  }
});
motif('Schaf',{
  things:{
    sheep:'<path class="x" stroke-width="2.6" d="M-7-6V0M-3-6V0M5-6V0M9-6V0"/><path class="w" d="M-12-8a5 5 0 0 1 0-9 6 6 0 0 1 9-5 6 6 0 0 1 10 0 5 5 0 0 1 6 8 5 5 0 0 1-3 8H-9a5 5 0 0 1-3-2Z"/><path class="f" d="M11-19q8-1 8 5 0 5-4 5-5-2-4-10Z"/>'
  },
  rules:{
    sheep:{sights:1,weather:['sun','rain','mixed']}
  }
});
motif('Kugelstoßen',{
  figures:{
    shotPut:{time:6600,poses:[
      '-4,-32 -2,-25 -3,-12 3,-24 -1,-29 -9,-22 -14,-26 3,-7 5,0 -7,-6 -9,0',
      '-5,-31 -3,-24 -4,-11 2,-23 -2,-28 -10,-21 -15,-25 2,-6 5,0 -8,-6 -9,0',
      '-4,-32 -2,-25 -3,-12 3,-24 -1,-29 -9,-22 -14,-26 3,-7 5,0 -7,-6 -9,0',
      '-5,-31 -3,-24 -4,-11 2,-23 -2,-28 -10,-21 -15,-25 2,-6 5,0 -8,-6 -9,0',
      '-4,-32 -2,-25 -3,-12 3,-24 -1,-29 -9,-22 -14,-26 3,-7 5,0 -7,-6 -9,0',
      '5,-38 3,-30 0,-16 9,-34 16,-41 -4,-26 -9,-22 5,-8 7,0 -5,-8 -10,-1',
      '5,-38 3,-30 0,-16 9,-34 16,-41 -4,-26 -9,-22 5,-8 7,0 -5,-8 -10,-1',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0',
      '2,-37 0,-29 0,-15 5,-22 8,-17 -5,-22 -4,-15 -2,-8 -4,0 4,-8 6,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M-4 1H4L3 12.5H-6Z" fill="#3a45d6" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-3.4 4H2.8L2.3 9.5H-4Z" fill="white" stroke="#20242f" stroke-width="0.8" stroke-linejoin="round"/></g><g data-do="follow" data-j="4"><g data-do="phase" data-t="6600" data-a="0" data-b="1560"><circle cx="0" cy="-2" r="3.2" fill="#8b90a0" stroke="#20242f" stroke-width="1.2"/></g></g><g data-do="along" data-t="6600" data-path="1560 16 -43 0|1830 33 -52 0|2100 48 -50 0|2370 61 -35 0|2640 72 -3 0|6000 76 -3 0"><circle cx="0" cy="0" r="3.2" fill="#8b90a0" stroke="#20242f" stroke-width="1.2"/></g>'}
  },
  rules:{
    SHOTPUT:{sights:1,weather:['sun','rain','mixed'],day:true,once:true,wide:true,
      scene(x,{throwing}){throwing(x,'shotPut',98)}
    }
  }
});
motif("Silvester-Feuerwerk",{
  things:{
    silvesterRakete:"<g data-do=\"along\" data-t=\"2600\" data-path=\"0 0 -2 0|700 0 -38 0|760 0 -38 0\"><path d=\"M0 0V-6\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-6\" r=\"1.6\" fill=\"#d6006e\"/></g><g data-do=\"phase\" data-t=\"2600\" data-a=\"700\" data-b=\"2350\"><g data-do=\"pulse\" data-p=\"0\"><path d=\"M0-38 0-52M0-38 11-48M0-38 14-36M0-38 10-26M0-38-11-48M0-38-14-36M0-38-10-26\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-38\" r=\"2.8\" fill=\"#d6006e\"/><circle cx=\"13\" cy=\"-49\" r=\"1.8\" fill=\"#d6006e\"/><circle cx=\"-13\" cy=\"-49\" r=\"1.8\" fill=\"#3a45d6\"/><circle cx=\"0\" cy=\"-54\" r=\"1.8\" fill=\"#2d9a59\"/><circle cx=\"16\" cy=\"-36\" r=\"1.6\" fill=\"#f2c230\"/><circle cx=\"-16\" cy=\"-36\" r=\"1.6\" fill=\"#d6006e\"/></g></g>"
  },
  rules:{
    silvesterRakete:{dark:1,once:true}
  }
});
motif('Simson-Roller',{
  things:{
    simson:'<g data-do="bob"><circle cx="-14" cy="-6" r="6" fill="white" stroke="#20242f" stroke-width="3"/><g data-do="spin" data-x="-14" data-r="6" data-y="-6"><path d="M-5 0H5M0-5V5" stroke="#8b90a0" stroke-width="1.1"/></g><circle cx="16" cy="-6" r="6" fill="white" stroke="#20242f" stroke-width="3"/><g data-do="spin" data-x="16" data-r="6" data-y="-6"><path d="M-5 0H5M0-5V5" stroke="#8b90a0" stroke-width="1.1"/></g><path d="M-25-11Q-24-20-12-20H2Q0-10 3-7L-4-5Q-7-14-14-13-20-13-21-8Z" fill="#7fc3cf" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M10-28 16-25Q12-14 5-5H0Q6-14 10-28Z" fill="#7fc3cf" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M8-9Q10-14 16-14 23-13 24-6 20-10 16-10 11-10 9-6Z" fill="#7fc3cf" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><circle cx="15" cy="-23" r="2.8" fill="#ffe873" stroke="#20242f" stroke-width="1.2"/><path d="M10-28 6-31" fill="none" stroke="#20242f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-20-22H-1V-19.5H-20Z" fill="#20242f" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><path d="M-9-23-5-38M-9-23 2-21 1-8M-5-36 1-31 6-31" fill="none" stroke="#20242f" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-3" cy="-43.5" r="5" fill="#d6006e"/><path d="M-8.3-44Q-8-50-3-50T2.5-44Z" fill="#fff3cf" stroke="#20242f" stroke-width="1.3" stroke-linejoin="round"/></g><g fill="#9fb0f5" fill-opacity=".7"><circle data-do="pulse" data-p="0" cx="-29" cy="-5" r="2.6"/><circle data-do="pulse" data-p="0.3" cx="-36" cy="-8" r="3.4"/><circle data-do="pulse" data-p="0.6" cx="-45" cy="-11" r="4.4"/></g>'
  },
  rules:{
    simson:{sights:2,dark:1,weather:['sun','rain','mixed'],once:true,drive:112}
  }
});
motif("Skateboard am Weg",{
  things:{
    skateboardPark:"<path d=\"M-12-4Q-14-6-10-6H10Q14-6 12-4Z\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><circle cx=\"-7\" cy=\"-1.5\" r=\"2\" fill=\"#20242f\"/><circle cx=\"7\" cy=\"-1.5\" r=\"2\" fill=\"#20242f\"/>"
  },
  rules:{
    skateboardPark:{sights:1,day:true,weather:["sun","mixed"],leap:true}
  }
});
// What the farmer brings out in spring. Hold your nose.
motif('Odelfass',{
  things:{
    slurry:'<g transform="translate(34 0)"><path d="M-6-16H24V-7H-14V-14Z" fill="#d6006e" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path class="x" stroke-width="2.4" d="M-12-15V-34H5L7-16M18-16V-26"/><circle cx="-3" cy="-25" r="3.6" fill="#d6006e"/><path class="a" data-do="pulse" data-p="0" d="M18-30q-3-3 0-6t0-6"/><circle class="f" cx="-9" cy="-8" r="9"/><circle cx="-9" cy="-8" r="3.5" fill="#f2c230"/><circle class="f" cx="19" cy="-4" r="5"/><circle cx="19" cy="-4" r="1.8" fill="#f2c230"/></g><path d="M20-9H6" fill="none" stroke="#20242f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="-14" cy="-19" rx="24" ry="12.5" fill="#7f8f5a" stroke="#20242f" stroke-width="2.2"/><path d="M-22-30.5V-7.5M-6-30.5V-7.5" fill="none" stroke="#5d6b3d" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M-18-31H-10V-35H-18Z" fill="#7f8f5a" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><circle cx="-14" cy="-8" r="8" fill="#20242f"/><circle cx="-14" cy="-8" r="3.2" fill="white"/><path data-do="spin" data-x="-14" data-y="-8" data-r="8" d="M-5.6 0H5.6M0-5.6V5.6" stroke="#8b90a0" stroke-width="1.1"/><path d="M-38-17H-44" fill="none" stroke="#20242f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path data-do="pulse" data-p="0" d="M-46-18Q-60-26-70-1" fill="none" stroke="#7a5230" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="4 4"/><path data-do="pulse" data-p="0.33" d="M-46-17Q-55-18-60-1" fill="none" stroke="#7a5230" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="4 4"/><path data-do="pulse" data-p="0.66" d="M-46-19Q-66-33-80-1" fill="none" stroke="#7a5230" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="4 4"/><g transform="translate(-30 -40)"><circle data-do="buzz" data-p="0" r="1.2" fill="#20242f"/></g><g transform="translate(-46 -34)"><circle data-do="buzz" data-p="2" r="1.2" fill="#20242f"/></g><g transform="translate(-8 -43)"><circle data-do="buzz" data-p="4" r="1.2" fill="#20242f"/></g>'
  },
  rules:{
    slurry:{sights:2,weather:['sun','rain','mixed'],once:true,drive:88}
  }
});
motif('Imbiss',{
  things:{
    snack:'<path class="w" stroke-width="3" stroke-linejoin="round" d="M-28-5V-36H28V-5Z"/><path d="M-20-31H12V-17H-20Z" fill="#dfe2ea"/><circle cx="-4" cy="-25.5" r="4" fill="#d6006e"/><path d="M-4-21V-17" stroke="#20242f" stroke-width="3.2"/><path class="b" stroke-width="2.6" d="M-23-17H15"/><path class="w" stroke-width="2.2" stroke-linejoin="round" d="M-20-36H12L17-29H-25Z"/><path class="r" d="M-13-35l-2 5M-4-35V-30M5-35l2 5"/><path d="M-14-44Q0-37 14-45" fill="none" stroke="#c4622d" stroke-width="7" stroke-linecap="round"/><path d="M-11-44.5q4-1.5 6 1t6 .5 7-2.5" fill="none" stroke="#f2c230" stroke-width="1.8" stroke-linecap="round"/><circle class="f" cx="-13" cy="-3" r="4"/><circle class="f" cx="15" cy="-3" r="4"/><path class="x" d="M28-7H35V0"/>'
  },
  rules:{
    snack:{sights:1,once:true,litter:true},
    SNACK:{place:84}
  }
});
motif('Schnecke',{
  things:{
    snail:'<path class="b" stroke-width="3" d="M-11-1H8Q13-2 13-8"/><circle class="w" cx="-2" cy="-8" r="7"/><path class="r" d="M2-8a4 4 0 1 0-4 4M-2-8h0"/><path class="x" d="M13-8l-2-4M13-8l3-4"/>'
  },
  rules:{
    snail:{sights:1,weather:['sun','rain','mixed'],roam:1.5}
  }
});
motif('Schneemann',{
  things:{
    snowman:'<circle class="w" cx="0" cy="-8" r="9"/><circle class="w" cx="0" cy="-22" r="6.5"/><circle class="w" cx="0" cy="-32" r="5"/><path class="f" d="M-6-36H6V-38H4V-45H-4V-38H-6Z"/><path d="M1-32 9-31 1-30Z" fill="#d6006e"/><path class="x" d="M-6-23-14-28M6-23 14-29"/><circle class="f" cx="0" cy="-23" r="1"/><circle class="f" cx="0" cy="-8" r="1.2"/>'
  },
  rules:{
    SNOWMAN:{sights:1,weather:['winter'],once:true,
      scene(x,{put,things}){put(x,things.snowman);return 60}
    }
  }
});
motif('Schneemobil',{
  things:{
    snowmobile:'<path d="M-22 0H8Q13 0 13-4T8-8H-20Q-25-8-25-4T-22 0Z" fill="#20242f"/><path d="M-18-4H8" stroke="#8b90a0" stroke-width="1.6" stroke-dasharray="2.5 2.5"/><path d="M-24-9H8L26-10Q22-19 11-21L6-14H-22Z" fill="#d6006e" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><path class="x" stroke-width="2" d="M11-21 6-27M20-10V-2M10 0H29Q33 0 34-5"/><path d="M-9-34-10-19H1L3-10M-8-31 1-26 7-26" fill="none" stroke="#20242f" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-7" cy="-41" r="5" fill="#d6006e"/><path d="M-12.5-41Q-13-47.5-7-47.5T-1.5-41Z" fill="#3a45d6"/><g data-do="pulse" data-p="0" fill="#9db0e6"><circle cx="-31" cy="-3" r="2.6"/><circle cx="-37" cy="-8" r="2.2"/><circle cx="-42" cy="-2" r="2"/></g>'
  },
  rules:{
    SNOWMOBILE:{sights:1,weather:['winter'],once:true,moves:true,
      scene(x,{put,things,edge}){put(edge-50,things.snowmobile,{v:165,long:80});return 30}
    }
  }
});
// Corner shop open day and night, for a quick drink on the way.
motif('Späti',{
  things:{
    spaeti:'<path d="M-34 1V-38H34V1Z" fill="white" stroke="#20242f" stroke-width="2.2" stroke-linejoin="round"/><path d="M-34-47H34V-38H-34Z" fill="#2f7d4f" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><text x="0" y="-40" text-anchor="middle" font-size="7.5" font-weight="800" fill="#ffe873">SPÄTI</text><path d="M-36-38H36L32-31H-32Z" fill="#f2c230" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M-24-38-22-31M-12-38-11-31M0-38V-31M12-38 11-31M24-38 22-31" fill="none" stroke="#2f7d4f" stroke-width="2.4" stroke-linecap="round"/><path d="M-28-26H6V-7H-28Z" fill="#fff1c2" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M-28-16H6" fill="none" stroke="#c58a4a" stroke-width="1.5"/><path d="M-23-17V-22H-20V-17ZM-17-17V-23H-14V-17ZM-11-17V-22H-8V-17ZM-5-17V-23H-2V-17ZM1-17V-22H4V-17Z" fill="#2f7d4f"/><path d="M-22-8V-13H-19V-8ZM-15-8V-14H-12V-8ZM-8-8V-13H-5V-8ZM-1-8V-14H2V-8Z" fill="#d6006e"/><path d="M12 1V-26H28V1Z" fill="#dfe2ea" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M15-22H25V-12H15Z" fill="#cfe4fb" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><circle cx="15" cy="-7" r="1.3" fill="#20242f"/>'
  },
  rules:{
    spaeti:{sights:1,dark:1,once:true},
    SPAETI:{place:84}
  }
});
motif("Spielmannszug",{
  things:{
    spielmannszug:"<g data-do=\"bob\"><g transform=\"translate(-34 0)\"><path d=\"M0-14V-28M0-14-4 0M0-14 4 0M0-24 10-28\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-34\" r=\"4.4\" fill=\"#d6006e\"/><path d=\"M2-31H18\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"2.2\"/></g><g transform=\"translate(0 0)\"><path d=\"M0-14V-28M0-14-4 0M0-14 4 0M0-24 10-18\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-34\" r=\"4.4\" fill=\"#d6006e\"/><path d=\"M2-20H14V-11H2Z\" fill=\"white\" stroke=\"#d21f2b\" stroke-width=\"1.8\"/></g><g transform=\"translate(34 0)\"><path d=\"M0-14V-28M0-14-4 0M0-14 4 0M0-24 10-26\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-34\" r=\"4.4\" fill=\"#d6006e\"/><circle cx=\"11\" cy=\"-26\" r=\"5\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g></g>"
  },
  rules:{
    SPIELMANNSZUG:{sights:1,day:true,once:true,
      scene(x,{put,things}){put(x+60,things.spielmannszug,{back:true,room:120});return 150}
    }
  }
});
motif("Springreiter",{
  things:{
    springreiter:"<path d=\"M-6 1V-18M12 1V-18M-8-14H14M-8-8H14\" fill=\"none\" stroke=\"#d21f2b\" stroke-width=\"2.4\"/><g transform=\"translate(2 -26) rotate(-14)\"><path d=\"M-14-6H12V4H-14ZM10-6 20-16 25-12 16-2Z\" fill=\"#b96f2d\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M-12 4-18 14M10 4 18 12\" fill=\"none\" stroke=\"#7a5230\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><path d=\"M-2-6 4-18M4-16 12-10\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"6\" cy=\"-22\" r=\"4\" fill=\"#d6006e\"/></g>"
  },
  rules:{
    SPRINGREITER:{sights:1,day:true,weather:["sun","mixed"],once:true,
      scene(x,{put,things}){put(x+55,things.springreiter,{back:true,room:110});return 140}
    }
  }
});
// Starting blocks left on the track when the sprinters shoot off.
motif('Startblöcke',{
  figures:{
    starter:{time:3000,poses:[
      '0,-37 0,-29 0,-15 6,-34 8,-43 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0',
      '0,-37 0,-29 0,-15 6,-34 7,-43.5 -5,-22 -4,-15 -2,-8 -4,0 2,-8 4,0'
    ],
      air:'<g data-do="follow" data-j="4"><path d="M0 0V-5M0-1 3 0" fill="none" stroke="#20242f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><g data-do="pulse" data-p="0"><circle cx="1" cy="-9" r="3" fill="#dfe2ea"/><circle cx="4" cy="-12" r="2.2" fill="#dfe2ea"/></g></g><g data-do="follow" data-j="0"><path d="M-5.2-1.4Q-5.4-6.8 0-6.8T5.2-1.4H10" fill="#d21f2b" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g>'},
    blocks:{time:3000,poses:[
      '15,-17 8,-18 -6,-13 9,-9 11,0 8,-9 10,0 5,-10 -4,-3 -4,-2 -14,0',
      '15,-17 8,-18 -6,-13 9,-9 11,0 8,-9 10,0 5,-10 -4,-3 -4,-2 -14,0',
      '17,-19 10,-21 -5,-23 10,-10 12,0 9,-10 11,0 4,-13 -4,-3 -5,-12 -14,-2',
      '17,-19 10,-21 -5,-23 10,-10 12,0 9,-10 11,0 4,-13 -4,-3 -5,-12 -14,-2'
    ],
      floor:'<path d="M-19 0H-1M-16 0-11-7M-7 0-2-6" fill="none" stroke="#d6006e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
      air:'<g data-do="follow" data-j="1"><path d="M-4 1H4L3 12.5H-6Z" fill="#f2c230" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/><path d="M-3.4 4H2.8L2.3 9.5H-4Z" fill="white" stroke="#20242f" stroke-width="0.8" stroke-linejoin="round"/></g>'}
  },
  things:{
    startblock:'<path d="M-19 0H-1M-16 0-11-7M-7 0-2-6" fill="none" stroke="#d6006e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  rules:{
    SPRINTSTART:{sights:1,weather:['sun','rain','mixed'],day:true,once:true,wide:true,
      scene(x,{put,person,things}){person(x,'starter');for(const i of [0,1]){put(x+36+i*42,things.startblock,{back:true});person(x+36+i*42,'blocks',{shift:0,sprint:{at:0,wait:850+i*140,stage:0}})}return 150}
    }
  }
});
motif("Stadtführung",{
  things:{
    stadtfuehrung:"<g transform=\"translate(-28 0)\"><path d=\"M0-14V-28M0-14-4 0M0-14 4 0M0-24 6-38M0-24-6-18\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-34\" r=\"4.4\" fill=\"#d6006e\"/><path d=\"M6-38V-50\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M-4-48Q6-57 16-48Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.3\"/></g><g transform=\"translate(8 0)\"><path d=\"M0-14V-28M0-14-3 0M0-14 3 0M0-24-6-18\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-33\" r=\"4.2\" fill=\"#d6006e\"/></g><g transform=\"translate(30 0)\"><path d=\"M0-14V-28M0-14-3 0M0-14 3 0M0-24-7-28\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-33\" r=\"4.2\" fill=\"#d6006e\"/></g>"
  },
  rules:{
    STADTFUEHRUNG:{sights:1,day:true,once:true,
      scene(x,{put,things}){put(x+55,things.stadtfuehrung,{back:true,room:110});return 140}
    }
  }
});
motif("Sternschnuppe",{
  things:{
    sternschnuppe:"<path d=\"M-28-26 16-20\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-dasharray=\"18 4\"/><circle cx=\"18\" cy=\"-20\" r=\"3.2\" fill=\"#f2c230\"/>"
  },
  rules:{
    sternschnuppe:{dark:1,once:true}
  }
});
motif("Storch am Weg",{
  things:{
    storchNah:"<path d=\"M0 0V-16M0-14 6-10 1-7\" fill=\"none\" stroke=\"#e8602c\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><ellipse cx=\"0\" cy=\"-21\" rx=\"8\" ry=\"5\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M-6-21H0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.4\"/><path d=\"M6-23 9-33\" fill=\"none\" stroke=\"white\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><path d=\"M6-23 9-33\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.4\" stroke-linecap=\"round\"/><circle cx=\"10\" cy=\"-34\" r=\"2.8\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.3\"/><path d=\"M13-34 21-33\" fill=\"none\" stroke=\"#e8602c\" stroke-width=\"1.8\" stroke-linecap=\"round\"/>"
  },
  rules:{
    storchNah:{sights:1,once:true,}
  }
});
motif("Straßenwalze",{
  things:{
    strassenwalze:"<path d=\"M-26-10V-24H8V-10Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-18-24V-40H2V-24\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\"/><circle cx=\"-8\" cy=\"-32\" r=\"3.6\" fill=\"#d6006e\"/><circle cx=\"18\" cy=\"-10\" r=\"10.5\" fill=\"#8b90a0\" stroke=\"#20242f\" stroke-width=\"2.2\"/><circle cx=\"18\" cy=\"-10\" r=\"3.5\" fill=\"#dfe2ea\"/><path d=\"M8-18H18V-10\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\"/><circle cx=\"-16\" cy=\"-7\" r=\"7\" fill=\"#20242f\"/><circle cx=\"-16\" cy=\"-7\" r=\"2.8\" fill=\"white\"/><path data-do=\"spin\" data-x=\"-16\" data-y=\"-7\" data-r=\"7\" d=\"M-4.5 0H4.5M0 -4.5V4.5\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/>"
  },
  rules:{
    strassenwalze:{sights:1,weather:["sun","mixed"],once:true}
  }
});
motif("Koffer",{
  things:{
    suitcase:"<path d=\"M-10 1V-13H10V1Z\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M-4-13V-17H4V-13M-5-13V1M5-13V1\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"
  },
  rules:{
    suitcase:{sights:1,dark:1,leap:true}
  }
});
motif("SUP mit Hund",{
  things:{
    supHund:"<path d=\"M-34 0H34\" fill=\"none\" stroke=\"#cfe4fb\" stroke-width=\"4\"/><path d=\"M-28-2H28Q32-2 26-6H-24Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.5\"/><circle cx=\"-4\" cy=\"-38\" r=\"3.5\" fill=\"#d6006e\"/><path d=\"M-4-34V-18M-4-28 6-22M-4-18-8-6M-4-18 0-6M6-22 10 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><ellipse cx=\"16\" cy=\"-9\" rx=\"5\" ry=\"3.2\" fill=\"#8a5a33\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle cx=\"20\" cy=\"-13\" r=\"2.5\" fill=\"#8a5a33\"/>"
  },
  rules:{
    SUPHUND:{sights:1,once:true,weather:['sun','mixed'],scene(x,{put,things}){put(x+40,things.supHund,{back:true,room:80});return 110;}}
  }
});
motif('Surfer',{
  figures:{
    surfer:{time:1500,poses:[
      '6,-34 3,-27 -3,-15 11,-28 18,-31 -6,-28 -13,-26 6,-13 9,-5 -9,-11 -10,-4',
      '4,-32 2,-25 -3,-13 10,-24 18,-23 -7,-28 -13,-32 6,-12 9,-5 -9,-10 -10,-4'
    ],
      air:'<path d="M-20-6Q0-3 22-8 18-2 0-1T-20-6Z" fill="#f2c230" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M-22-3q-7-1-10-7M-24 0q-8 0-13-4" fill="none" stroke="white" stroke-width="2" stroke-linecap="round"/>'}
  },
  rules:{
    SURFER:{sights:2,weather:['sun','mixed'],day:true,once:true,wide:true,
      scene(x,{put,person,things}){put(x+110,things.sea,{back:true,room:190});person(x+40,'surfer',{v:34,back:true,shore:[x+34,x+186]});return 230}
    }
  }
});
motif('SUV',{
  things:{
    suv:'<path d="M-36-8V-19Q-36-22-32-23L-26-37Q-25-39-22-39H9Q12-39 14-37L23-23 33-21Q37-20 37-15V-8Z" fill="#2f7d4f" stroke="#20242f" stroke-width="2.4" stroke-linejoin="round"/><path d="M-23-35H-7V-24H-28ZM-3-35H8L16-24H-3Z" fill="#cfe4fb" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><circle cx="5" cy="-27.5" r="3.6" fill="#d6006e"/><path d="M-20-42H8M-18-42V-39M6-42V-39" fill="none" stroke="#20242f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-41-26H-36V-14H-41Z" fill="#20242f" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/><circle cx="-20" cy="-7.4" r="7.4" fill="#20242f"/><circle cx="-20" cy="-7.4" r="2.9600000000000004" fill="white"/><path data-do="spin" data-x="-20" data-y="-7.4" data-r="7.4" d="M-5.2 0H5.2M0-5.2V5.2" stroke="#8b90a0" stroke-width="1.1"/><circle cx="22" cy="-7.4" r="7.4" fill="#20242f"/><circle cx="22" cy="-7.4" r="2.9600000000000004" fill="white"/><path data-do="spin" data-x="22" data-y="-7.4" data-r="7.4" d="M-5.2 0H5.2M0-5.2V5.2" stroke="#8b90a0" stroke-width="1.1"/>'
  },
  rules:{
    suv:{sights:2,dark:1,once:true,drive:195}
  }
});
motif("Schwanen-Tretboot",{
  things:{
    swanBoat:"<ellipse cx=\"0\" cy=\"-2\" rx=\"36\" ry=\"4\" fill=\"#cfe4fb\"/><path d=\"M-24-4Q-26-18-8-18H14Q24-18 22-4Z\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.8\"/><path d=\"M16-16Q24-30 16-36Q10-38 12-32\" fill=\"none\" stroke=\"white\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M16-16Q24-30 16-36Q10-38 12-32\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path d=\"M12-34 7-33\" fill=\"none\" stroke=\"#e8602c\" stroke-width=\"2\" stroke-linecap=\"round\"/><circle cx=\"-4\" cy=\"-25\" r=\"3.4\" fill=\"#d6006e\"/><path d=\"M-4-21V-14\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\"/>"
  },
  rules:{
    SWANBOAT:{sights:1,once:true,scene(x,{put,things}){put(x+40,things.swanBoat,{back:true,room:80});return 110;}}
  }
});
motif("Tandem-Rad",{
  things:{
    tandemBike:"<circle cx=\"-24\" cy=\"-8\" r=\"8\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\"/><circle cx=\"24\" cy=\"-8\" r=\"8\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\"/><path d=\"M-24-8-14-20H14L24-8M-14-20 0-8H24M12-22 18-24\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"10\" cy=\"-35\" r=\"3.6\" fill=\"#d6006e\"/><path d=\"M10-31 8-20M10-27 16-24\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.3\" stroke-linecap=\"round\"/><circle cx=\"-14\" cy=\"-35\" r=\"3.6\" fill=\"#d6006e\"/><path d=\"M-14-31-14-20M-14-27-6-26\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.3\" stroke-linecap=\"round\"/><rect x=\"-7\" y=\"-32\" width=\"7\" height=\"8\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.1\"/>"
  },
  rules:{
    tandemBike:{sights:1,once:true,drive:98}
  }
});
motif("Taxi",{
  things:{
    taxi:"<path d=\"M-32-6V-15Q-32-19-27-19L-17-20-9-32H9L19-20 28-18Q32-17 32-12V-6Z\" fill=\"#fff1c2\" stroke=\"#20242f\" stroke-width=\"2.6\" stroke-linejoin=\"round\"/><path d=\"M-14-20H16L8-29H-7ZM2-29V-20\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.5\"/><circle cx=\"8\" cy=\"-23.5\" r=\"3.4\" fill=\"#d6006e\"/><path d=\"M-6-32V-37H6V-32Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><path d=\"M-28-12H28\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-dasharray=\"4 4\"/><circle cx=\"-18\" cy=\"-5\" r=\"6\" fill=\"#20242f\"/><circle cx=\"-18\" cy=\"-5\" r=\"2.4\" fill=\"white\"/><path data-do=\"spin\" data-x=\"-18\" data-y=\"-5\" data-r=\"6\" d=\"M-3.9 0H3.9M0 -3.9V3.9\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/><circle cx=\"18\" cy=\"-5\" r=\"6\" fill=\"#20242f\"/><circle cx=\"18\" cy=\"-5\" r=\"2.4\" fill=\"white\"/><path data-do=\"spin\" data-x=\"18\" data-y=\"-5\" data-r=\"6\" d=\"M-3.9 0H3.9M0 -3.9V3.9\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/>"
  },
  rules:{
    taxi:{sights:1,dark:1,drive:200}
  }
});
motif("Taxi hupt – Ich lauf selbst!",{
  things:{
    taxiAbwinken:'<g transform="translate(-22 0)"><path d="M-24-6V-14Q-24-17-20-17L-12-18-6-27H7L14-18 21-16Q24-15 24-11V-6Z" fill="#fff1c2" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><path d="M-10-18H12L6-25H-5Z" fill="#cfe4fb" stroke="#20242f" stroke-width="1.2"/><rect x="-4" y="-31" width="8" height="4" fill="#f2c230" stroke="#20242f" stroke-width="1.1"/><circle cx="-13" cy="-5" r="4.5" fill="#20242f"/><circle cx="13" cy="-5" r="4.5" fill="#20242f"/><g data-do="phase" data-t="2600" data-a="200" data-b="1200"><path d="M27-16Q31-13 27-10M31-18Q36-13 31-8" fill="none" stroke="#d6006e" stroke-width="1.6" stroke-linecap="round"/></g></g><g transform="translate(26 0)"><circle cx="0" cy="-35" r="3.6" fill="#d6006e"/><path d="M0-31V-15M0-24 6-19M0-15 5-7 6 0M0-15-5-7-6 0" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/><g data-do="phase" data-t="2600" data-a="0" data-b="1100"><path d="M0-24-8-20" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/></g><g data-do="phase" data-t="2600" data-a="1100" data-b="2600"><path d="M0-24-10-32" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/><path d="M-14-35-17-37M-11-37-12-40" fill="none" stroke="#3a45d6" stroke-width="1.4" stroke-linecap="round"/></g></g>'
  },
  rules:{
    TAXIABWINKEN:{sights:1,once:true,scene(x,{put,things}){put(x+52,things.taxiAbwinken,{back:true,shift:0,room:104});return 134;}}
  }
});
motif("Taxistand",{
  things:{
    taxistand:"<path d=\"M-40 1V-42\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.4\"/><path d=\"M-50-44H-30V-32H-50Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><text x=\"-40\" y=\"-35.5\" text-anchor=\"middle\" font-size=\"6.2\" font-weight=\"800\" fill=\"#ffe873\">TAXI</text><g transform=\"translate(8 0)\"><path d=\"M-30-6V-15Q-30-19-25-19L-15-20-7-31H9L18-20 26-18Q30-17 30-12V-6Z\" fill=\"#fff1c2\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/><path d=\"M-12-20H14L7-28H-5Z\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.4\"/><path d=\"M-5-31V-36H6V-31Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.3\"/><circle cx=\"-16\" cy=\"-5\" r=\"5.5\" fill=\"#20242f\"/><circle cx=\"16\" cy=\"-5\" r=\"5.5\" fill=\"#20242f\"/></g>"
  },
  rules:{
    taxistand:{sights:1,dark:1,once:true}
  }
});
motif("Teermaschine",{
  things:{
    teermaschine:"<path d=\"M-36-2H-10V-10H-36Z\" fill=\"#20242f\"/><path d=\"M-16-8V-24H22L30-16V-8Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-6-24V-38H14V-24\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2\"/><circle cx=\"4\" cy=\"-30\" r=\"3.4\" fill=\"#d6006e\"/><path d=\"M-34-14q-2-4 0-8M-24-14q-2-4 0-8\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.6\" stroke-linecap=\"round\" data-do=\"pulse\" data-p=\"0\"/><circle cx=\"-6\" cy=\"-5\" r=\"5.5\" fill=\"#20242f\"/><circle cx=\"-6\" cy=\"-5\" r=\"2.2\" fill=\"white\"/><path data-do=\"spin\" data-x=\"-6\" data-y=\"-5\" data-r=\"5.5\" d=\"M-3.6 0H3.6M0 -3.6V3.6\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/><circle cx=\"18\" cy=\"-5\" r=\"5.5\" fill=\"#20242f\"/><circle cx=\"18\" cy=\"-5\" r=\"2.2\" fill=\"white\"/><path data-do=\"spin\" data-x=\"18\" data-y=\"-5\" data-r=\"5.5\" d=\"M-3.6 0H3.6M0 -3.6V3.6\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/>"
  },
  rules:{
    teermaschine:{sights:1,weather:["sun","mixed"],once:true}
  }
});
motif("Telefonzelle",{
  things:{
    telefonzelle:"<path d=\"M-11 1V-42H11V1ZM-8-38H8V-14H-8Z\" fill=\"#f2c230\" fill-rule=\"evenodd\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-8-38H8V-14H-8Z\" fill=\"#cfe4fb\" fill-opacity=\".42\" stroke=\"#20242f\" stroke-width=\"1.4\"/><path d=\"M-11-40H11\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\"/><path d=\"M-3-28Q0-30 3-28\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>"
  },
  rules:{
    PHONEBOOTH:{halt:true},
    telefonzelle:{sights:1,dark:1,once:true}
  }
});
motif("Englische Telefonzelle",{
  things:{
    telefonzelleUk:"<path d=\"M-11 1V-39Q0-45 11-39V1ZM-7-36H7V-10H-7Z\" fill=\"#d21f2b\" fill-rule=\"evenodd\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-7-36H7V-10H-7Z\" fill=\"#fff1c2\" fill-opacity=\".36\" stroke=\"#20242f\" stroke-width=\"1.3\"/><path d=\"M0-36V-10M-7-27H7M-7-18H7\" fill=\"none\" stroke=\"#d21f2b\" stroke-width=\"1.4\"/>"
  },
  rules:{
    telefonzelleUk:{sights:1,dark:1,once:true}
  }
});
motif('Zelt',{
  things:{
    tent:'<path d="M-22 0 0-26 22 0Z" fill="#3a45d6" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M-6 0 0-16 6 0Z" fill="white"/><path class="x" d="M31 0 41-3M31-3 41 0"/><path data-do="pulse" data-p="0" d="M36-3q-6-4 0-13 6 8 0 13Z" fill="#d6006e"/><path d="M36-3q-3-3 0-7 3 4 0 7Z" fill="#f2c230"/>'
  },
  rules:{
    tent:{sights:1,dark:1,weather:['sun','mixed'],once:true}
  }
});
motif("Werkzeugkasten",{
  things:{
    toolbox:"<path d=\"M-10 1V-10H10V1Z\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M-10-6H10M-4-10V-14H4V-10\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M-2-6H2V-4H-2Z\" fill=\"#f2c230\"/>"
  },
  rules:{
    toolbox:{sights:1,dark:1,leap:true}
  }
});
motif("Kellner fängt fliegende Torte",{
  things:{
    torteFliegt:'<g transform="translate(-16 0)"><circle cx="2" cy="-35" r="3.6" fill="#d6006e"/><path d="M0-31-1-15M0-24 12-23M0-24-7-20M-1-15 6-7 8 0M-1-15-5-7-8 0" fill="none" stroke="#20242f" stroke-width="2.3" stroke-linecap="round"/><path d="M8-23H22" fill="none" stroke="#8b90a0" stroke-width="2.2" stroke-linecap="round"/></g><g data-do="along" data-t="3000" data-path="0 -1 -27 0|600 8 -48 20|1200 18 -50 180|1800 8 -40 340|2200 -1 -27 360|3000 -1 -27 360"><rect x="-5" y="-5" width="10" height="5" rx="1" fill="#f7a8b8" stroke="#20242f" stroke-width="1.2"/><circle cx="0" cy="-6.5" r="1.6" fill="#d21f2b"/></g><g data-do="phase" data-t="3000" data-a="2200" data-b="2950"><path d="M-8-36-12-40M6-36 10-40M-1-38V-43" fill="none" stroke="#f2c230" stroke-width="1.6" stroke-linecap="round"/></g>'
  },
  rules:{
    TORTEFLIEGT:{sights:1,once:true,scene(x,{put,things}){put(x+38,things.torteFliegt,{back:true,shift:0,room:76});return 106;}}
  }
});
motif("Trachtentanz",{
  things:{
    trachtentanz:"<g data-do=\"bob\"><g transform=\"translate(-14 0)\"><path d=\"M0-14V-28M0-14-4 0M0-14 5 0M0-24 12-26M0-24-8-18\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-34\" r=\"4.4\" fill=\"#d6006e\"/><path d=\"M-6-37H6M-3-37-2-41H2L3-37Z\" fill=\"#2f7d4f\"/></g><g transform=\"translate(14 0)\"><path d=\"M0-14V-28M0-14-4 0M0-14 4 0M0-24-12-26M0-24 8-32\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><path d=\"M-8-10H8L4-20H-4Z\" fill=\"#d6006e\" stroke=\"#20242f\" stroke-width=\"1.2\"/><circle cx=\"0\" cy=\"-34\" r=\"4.4\" fill=\"#d6006e\"/></g></g>"
  },
  rules:{
    TRACHTENTANZ:{sights:1,day:true,once:true,
      scene(x,{put,things}){put(x+42,things.trachtentanz,{back:true,room:84});return 114}
    }
  }
});
motif('Traktor',{
  things:{
    tractor:'<path d="M-6-16H24V-7H-14V-14Z" fill="#d6006e" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path class="x" stroke-width="2.4" d="M-12-15V-34H5L7-16M18-16V-26"/><circle cx="-3" cy="-25" r="3.6" fill="#d6006e"/><path class="a" data-do="pulse" data-p="0" d="M18-30q-3-3 0-6t0-6"/><circle class="f" cx="-9" cy="-8" r="9"/><circle cx="-9" cy="-8" r="3.5" fill="#f2c230"/><circle class="f" cx="19" cy="-4" r="5"/><circle cx="19" cy="-4" r="1.8" fill="#f2c230"/>'
  },
  rules:{
    tractor:{sights:1,weather:['sun','rain','mixed'],drive:84}
  }
});
motif("Tractor Pulling",{
  things:{
    tractorPulling:"<path d=\"M-54-6H-16V-16H-46L-54-10Z\" fill=\"#8b90a0\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M-16-8H-2\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.4\"/><path d=\"M0-14H36V-24H14L0-18Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M24-24V-36\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.6\"/><circle data-do=\"pulse\" data-p=\"0\" cx=\"22\" cy=\"-42\" r=\"4.5\" fill=\"#8b90a0\" fill-opacity=\".6\"/><circle data-do=\"pulse\" data-p=\"0.4\" cx=\"16\" cy=\"-48\" r=\"5.5\" fill=\"#c3c7d0\" fill-opacity=\".5\"/><circle cx=\"-44\" cy=\"-4.5\" r=\"4.5\" fill=\"#20242f\"/><circle cx=\"-44\" cy=\"-4.5\" r=\"1.8\" fill=\"white\"/><path data-do=\"spin\" data-x=\"-44\" data-y=\"-4.5\" data-r=\"4.5\" d=\"M-2.9 0H2.9M0 -2.9V2.9\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/><circle cx=\"8\" cy=\"-8.5\" r=\"8.5\" fill=\"#20242f\"/><circle cx=\"8\" cy=\"-8.5\" r=\"3.4\" fill=\"white\"/><path data-do=\"spin\" data-x=\"8\" data-y=\"-8.5\" data-r=\"8.5\" d=\"M-5.5 0H5.5M0 -5.5V5.5\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/><circle cx=\"32\" cy=\"-4.5\" r=\"4.5\" fill=\"#20242f\"/><circle cx=\"32\" cy=\"-4.5\" r=\"1.8\" fill=\"white\"/><path data-do=\"spin\" data-x=\"32\" data-y=\"-4.5\" data-r=\"4.5\" d=\"M-2.9 0H2.9M0 -2.9V2.9\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"1.1\"/>"
  },
  rules:{
    tractorPulling:{sights:1,day:true,weather:["sun","mixed"],once:true}
  }
});
motif("Leitkegel",{
  things:{
    trafficCone:"<path d=\"M-8 1H8L6-2H-6Z\" fill=\"#e8602c\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M-5-2-1.5-15H1.5L5-2Z\" fill=\"#e8602c\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M-3.4-7H3.4M-2.4-11H2.4\" fill=\"none\" stroke=\"white\" stroke-width=\"2.2\"/>"
  },
  rules:{
    trafficCone:{sights:1,dark:1,leap:true}
  }
});
motif("Historische Tram",{
  things:{
    tramAlt:"<rect x=\"-30\" y=\"-34\" width=\"60\" height=\"26\" rx=\"3\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"2\"/><rect x=\"-24\" y=\"-28\" width=\"10\" height=\"10\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.2\"/><rect x=\"-10\" y=\"-28\" width=\"10\" height=\"10\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.2\"/><rect x=\"4\" y=\"-28\" width=\"10\" height=\"10\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.2\"/><rect x=\"18\" y=\"-28\" width=\"8\" height=\"10\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.2\"/><path d=\"M-8-34 0-44 8-34M-6-44H6\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.6\"/><circle cx=\"-18\" cy=\"-5\" r=\"4.5\" fill=\"#20242f\"/><circle cx=\"18\" cy=\"-5\" r=\"4.5\" fill=\"#20242f\"/>"
  },
  rules:{
    tramAlt:{sights:1,once:true,drive:80}
  }
});
motif('Lastwagen',{
  things:{
    truck:'<path d="M-50-38H16V-6H-50Z" fill="#3a45d6" stroke="#20242f" stroke-width="2.6" stroke-linejoin="round"/><path d="M-44-22H10" stroke="white" stroke-width="3" stroke-dasharray="9 5"/><path class="w" stroke-width="2.6" stroke-linejoin="round" d="M19-32H33Q38-31 40-22L46-18V-6H19Z"/><path class="x" d="M24-20V-28H33L36-20Z"/><circle cx="29" cy="-23" r="3.6" fill="#d6006e"/><circle class="f" cx="-38" cy="-4" r="5"/><circle cx="-38" cy="-4" r="2" fill="white"/><path data-do="spin" data-x="-38" data-y="-4" data-r="5" d="M-3.5 0H3.5M0-3.5V3.5" stroke="#8b90a0" stroke-width="1.1"/><circle class="f" cx="-26" cy="-4" r="5"/><circle cx="-26" cy="-4" r="2" fill="white"/><path data-do="spin" data-x="-26" data-y="-4" data-r="5" d="M-3.5 0H3.5M0-3.5V3.5" stroke="#8b90a0" stroke-width="1.1"/><circle class="f" cx="30" cy="-4" r="5"/><circle cx="30" cy="-4" r="2" fill="white"/><path data-do="spin" data-x="30" data-y="-4" data-r="5" d="M-3.5 0H3.5M0-3.5V3.5" stroke="#8b90a0" stroke-width="1.1"/>'
  },
  rules:{
    truck:{sights:1,dark:1,drive:140}
  }
});
motif("Tauziehen",{
  things:{
    tugOfWar:"<path d=\"M-46-18H46\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2.2\"/><path d=\"M0-18V-12\" fill=\"none\" stroke=\"#d6006e\" stroke-width=\"2.6\"/><g transform=\"translate(-38 0)\"><circle cx=\"-3\" cy=\"-34\" r=\"3.6\" fill=\"#d6006e\"/><path d=\"M-2-30 2-15M0-24 8-18M2-15 8-7 10 0M2-15-4-7-6 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.3\" stroke-linecap=\"round\"/></g><g transform=\"translate(-18 0)\"><circle cx=\"-3\" cy=\"-34\" r=\"3.6\" fill=\"#d6006e\"/><path d=\"M-2-30 2-15M0-24 8-18M2-15 8-7 10 0M2-15-4-7-6 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.3\" stroke-linecap=\"round\"/></g><g transform=\"translate(18 0)\"><circle cx=\"3\" cy=\"-34\" r=\"3.6\" fill=\"#d6006e\"/><path d=\"M2-30-2-15M0-24-8-18M-2-15-8-7-10 0M-2-15 4-7 6 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.3\" stroke-linecap=\"round\"/></g><g transform=\"translate(38 0)\"><circle cx=\"3\" cy=\"-34\" r=\"3.6\" fill=\"#d6006e\"/><path d=\"M2-30-2-15M0-24-8-18M-2-15-8-7-10 0M-2-15 4-7 6 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.3\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    TUGOFWAR:{sights:1,once:true,scene(x,{put,things}){put(x+58,things.tugOfWar,{back:true,room:116});return 146;}}
  }
});
motif("Tuk-Tuk",{
  things:{
    tuktuk:"<path d=\"M-18-6V-26Q-18-30-12-30H10L18-16V-6Z\" fill=\"#2d9a59\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-14-30H10L14-22H-14Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.5\"/><circle cx=\"4\" cy=\"-21\" r=\"3\" fill=\"#d6006e\"/><circle cx=\"-12\" cy=\"-5\" r=\"5\" fill=\"#20242f\"/><circle cx=\"13\" cy=\"-5\" r=\"5\" fill=\"#20242f\"/>"
  },
  rules:{
    tuktuk:{sights:1,once:true,drive:85}
  }
});
motif('Windrad',{
  things:{
    turbine:'<path class="a" stroke-width="3" d="M0 0V-38"/><g data-do="spin" data-x="0" data-y="-38" data-r="40"><path class="a" stroke-width="2.6" d="M0 0V-20M0 0 17 10M0 0-17 10"/></g><circle class="f" cy="-38" r="2.4"/>'
  },
  rules:{
    turbine:{sights:1}
  }
});
motif('Schildkröte',{
  things:{
    turtle:'<path d="M-7-2V1M6-2V1" fill="none" stroke="#5f9e6e" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><g data-do="nod"><path d="M8-5Q12-6 14-9" stroke="#5f9e6e" stroke-width="3.6" fill="none" stroke-linecap="round"/><circle cx="15.5" cy="-10" r="3" fill="#5f9e6e" stroke="#20242f" stroke-width="1.1"/><circle cx="16.5" cy="-10.6" r="0.8" fill="#20242f"/></g><path d="M-11-3-14-1" fill="none" stroke="#5f9e6e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-11-3Q-10-14 0-14T11-3Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><path d="M-5-3-3-9H3L5-3M-3-9-6-11M3-9 6-11" fill="none" stroke="#9fd6ae" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  rules:{
    turtle:{sights:2,weather:['sun','rain','mixed'],once:true,roam:1.2,leap:true}
  }
});
motif("U-Boot-Periskop",{
  things:{
    ubootPeriskop:"<path d=\"M-30 0H30\" fill=\"none\" stroke=\"#cfe4fb\" stroke-width=\"4\"/><path d=\"M0 0V-26H10\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"3.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"11\" cy=\"-26\" r=\"2.4\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.2\"/>"
  },
  rules:{
    UBOOTPERISKOP:{sights:1,once:true,scene(x,{put,things}){put(x+36,things.ubootPeriskop,{back:true,room:72});return 102;}}
  }
});
motif('UFO',{
  things:{
    ufo:'<path data-do="beam" d="M-6-38H6L16 0H-16Z" fill="#f2c230" fill-opacity=".5"/><g data-do="ship"><path d="M-8-47a8 8 0 0 1 16 0Z" fill="#3a45d6" fill-opacity=".3" stroke="#20242f" stroke-width="1.6"/><circle cx="0" cy="-49" r="2.8" fill="#1d8a5f"/><ellipse class="f" cx="0" cy="-43" rx="19" ry="5"/><circle cx="-11" cy="-43" r="1.6" fill="#f2c230"/><circle cx="0" cy="-42" r="1.6" fill="#d6006e"/><circle cx="11" cy="-43" r="1.6" fill="#f2c230"/></g>'
  },
  rules:{
    ufo:{sights:1,dark:1,weather:['sun','rain','mixed'],once:true,
      scene(x,{put,things}){put(x+20,`<g data-do="lifted">${things.sheep}</g>${things.ufo}`,{name:'ufo',back:true,age:0,lives:true});return 110}
    }
  }
});
motif("Umzugshelfer mit Sofa",{
  things:{
    umzugSofa:"<rect x=\"-24\" y=\"-22\" width=\"48\" height=\"12\" rx=\"3\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1.6\"/><rect x=\"-22\" y=\"-30\" width=\"44\" height=\"9\" rx=\"2\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1.5\"/><g transform=\"translate(-34 0)\"><circle cx=\"0\" cy=\"-35\" r=\"3.5\" fill=\"#d6006e\"/><path d=\"M0-31V-15M0-24 10-18M0-15 5 0M0-15-5 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g><g transform=\"translate(34 0)\"><circle cx=\"0\" cy=\"-35\" r=\"3.5\" fill=\"#d6006e\"/><path d=\"M0-31V-15M0-24-10-18M0-15 5 0M0-15-5 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g>"
  },
  rules:{
    UMZUGSOFA:{sights:1,once:true,scene(x,{put,things}){put(x+52,things.umzugSofa,{back:true,room:104});return 134;}}
  }
});
motif("Velomobil",{
  things:{
    velomobil:"<path d=\"M-26-6Q-22-18 4-18Q24-18 28-6Z\" fill=\"#f2c230\" stroke=\"#20242f\" stroke-width=\"1.8\"/><circle cx=\"-2\" cy=\"-21\" r=\"3.2\" fill=\"#d6006e\"/><circle cx=\"-16\" cy=\"-5\" r=\"4.8\" fill=\"#20242f\"/><circle cx=\"14\" cy=\"-5\" r=\"4.8\" fill=\"#20242f\"/>"
  },
  rules:{
    velomobil:{sights:1,once:true,drive:125}
  }
});
motif("Wal-Fontäne",{
  things:{
    walFontaene:"<path d=\"M-30 0H30\" fill=\"none\" stroke=\"#cfe4fb\" stroke-width=\"4\"/><path d=\"M-24 0Q-12-18 8-14Q18-12 22 0Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.6\"/><path d=\"M-20-2-28-14-22-10-16-14Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.4\"/><path d=\"M4-16V-34M4-34Q-4-42-10-36M4-34Q12-42 18-36\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"1.8\" stroke-linecap=\"round\"/>"
  },
  rules:{
    walFontaene:{sights:1,once:true,}
  }
});
motif("Walker-Gruppe",{
  things:{
    walkerGruppe:"<g data-do=\"bob\"><g transform=\"translate(-32 0)\"><path d=\"M0-14V-28M0-14-5 0M0-14 5 0M0-24 8-18M0-24-6-18M8-18 12 0M-6-18-10 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.8\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-34\" r=\"4.2\" fill=\"#d6006e\"/></g><g transform=\"translate(0 0)\"><path d=\"M0-14V-28M0-14-5 0M0-14 5 0M0-24 8-18M0-24-6-18M8-18 12 0M-6-18-10 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.8\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-34\" r=\"4.2\" fill=\"#d6006e\"/></g><g transform=\"translate(32 0)\"><path d=\"M0-14V-28M0-14-5 0M0-14 5 0M0-24 8-18M0-24-6-18M8-18 12 0M-6-18-10 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.8\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-34\" r=\"4.2\" fill=\"#d6006e\"/></g></g>"
  },
  rules:{
    WALKERGRUPPE:{sights:1,day:true,once:true,
      scene(x,{put,things}){put(x+55,things.walkerGruppe,{back:true,room:110});return 140}
    }
  }
});
motif("Walzer-Paar",{
  things:{
    walzerPaar:"<g transform=\"translate(-10 0)\"><circle cx=\"0\" cy=\"-36\" r=\"3.5\" fill=\"#d6006e\"/><path d=\"M0-32V-15M0-26 14-26M0-26-8-22M0-15 5 0M0-15-5 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g><g transform=\"translate(10 0)\"><circle cx=\"0\" cy=\"-34\" r=\"3.5\" fill=\"#d6006e\"/><path d=\"M0-30V-16M0-25-12-26M0-25 8-22M0-16 4 0M0-16-4 0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M-7-10 0-22 7-10Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.2\"/></g>"
  },
  rules:{
    WALZERPAAR:{sights:1,once:true,scene(x,{put,things}){put(x+38,things.walzerPaar,{back:true,room:76});return 106;}}
  }
});
motif("Waschbär mit Apfel",{
  things:{
    waschbaer:"<ellipse cx=\"10\" cy=\"-1.5\" rx=\"10\" ry=\"2.5\" fill=\"#cfe4fb\"/><ellipse cx=\"-4\" cy=\"-9\" rx=\"8\" ry=\"6\" fill=\"#8b90a0\" stroke=\"#20242f\" stroke-width=\"1.5\"/><path d=\"M-12-7Q-22-4-24-12\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M-16-6-18-8M-20-8-22-10\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"1.8\"/><circle cx=\"3\" cy=\"-14\" r=\"4.2\" fill=\"#c3c7d0\" stroke=\"#20242f\" stroke-width=\"1.4\"/><rect x=\"1\" y=\"-15.5\" width=\"5\" height=\"2.2\" rx=\"1\" fill=\"#20242f\"/><circle cx=\"11\" cy=\"-6\" r=\"3\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1.1\"/>"
  },
  rules:{
    waschbaer:{sights:1,once:true,}
  }
});
motif("Wasserrad am Fluss",{
  things:{
    wasserrad:"<path d=\"M-44 1V-4H44V1Z\" fill=\"#cfd8f7\"/><path d=\"M-36-4V-36H10V-4Z\" fill=\"#fff3cf\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-40-36-13-52 14-36Z\" fill=\"#c4622d\" stroke=\"#20242f\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M-28-26h10v8h-10Z\" fill=\"#cfe4fb\" stroke=\"#20242f\" stroke-width=\"1.4\"/><g data-do=\"spin\" data-x=\"20\" data-y=\"-16\" data-r=\"14\"><circle cx=\"0\" cy=\"0\" r=\"13\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2.6\"/><path d=\"M-15 0H15M0-15V15M-11-11 11 11M-11 11 11-11\" fill=\"none\" stroke=\"#8a5a33\" stroke-width=\"2\"/></g>"
  },
  rules:{
    wasserrad:{sights:1,once:true}
  }
});
motif('Hochzeit',{
  figures:{
    bride:{time:2400,poses:[
      '0,-34 0,-27 0,-13 5,-20 11,-21 4,-19 10,-20 -2,-6 -3,0 2,-6 3,0',
      '2,-34 0,-27 0,-13 5,-20 11,-22 4,-19 10,-20 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<path class="w" stroke-width="1.8" stroke-linejoin="round" d="M0-26 12 1H-12Z"/><g data-do="follow" data-j="0"><path d="M-2-5q-12 5-12 24 8-6 9-20Z" fill="#dfe2ea" fill-opacity=".8"/></g><g data-do="follow" data-j="4"><circle cx="2" cy="-1" r="2.4" fill="#d6006e"/><circle cx="4.5" cy="-3.5" r="2.2" fill="#f2c230"/></g>'},
    groom:{time:2400,poses:[
      '0,-34 0,-27 0,-13 5,-20 11,-21 -5,-20 -4,-14 -2,-6 -3,0 2,-6 3,0',
      '2,-34 0,-27 0,-13 5,-20 11,-22 -5,-20 -4,-14 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<g data-do="follow" data-j="0"><path class="f" d="M-8-4H8V-6H5V-15H-5V-6H-8Z"/></g><path d="M-3-28.5 0-26.5-3-24.5ZM3-28.5 0-26.5 3-24.5Z" fill="#d6006e"/>'}
  },
  things:{
    heart:'<g data-do="bob"><path d="M0-44l-6-6a3.4 3.4 0 0 1 6-4 3.4 3.4 0 0 1 6 4Z" fill="#d6006e"/></g>'
  },
  rules:{
    WEDDING:{sights:1,weather:['sun','mixed'],once:true,
      scene(x,{put,person,things}){put(x+4,things.church,{back:true});person(x+46,'bride');person(x+76,'groom',{left:true});put(x+61,things.heart);return 150}
    }
  }
});
motif("Weihnachtsmann-Schlitten",{
  things:{
    weihnachtsmann:"<path d=\"M-24-3H22Q28-3 28-9\" fill=\"none\" stroke=\"#f2c230\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M-22-6H16L22-18H-20Z\" fill=\"#d21f2b\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><circle cx=\"-6\" cy=\"-26\" r=\"3.6\" fill=\"#d6006e\"/><path d=\"M-10-28-6-36-2-28Z\" fill=\"#d21f2b\"/><circle cx=\"-16\" cy=\"-21\" r=\"5\" fill=\"#c58a4a\" stroke=\"#20242f\" stroke-width=\"1.2\"/>"
  },
  rules:{
    weihnachtsmann:{sights:1,once:true,weather:['winter'],drive:115}
  }
});
motif('Windmühle',{
  things:{
    windmill:'<path class="w" stroke-width="2.4" stroke-linejoin="round" d="M-9 1-6-28 0-35 6-28 9 1Z"/><path class="f" d="M-3 0V-8H3V0Z"/><g data-do="spin" data-x="0" data-y="-31" data-r="60"><path class="r" stroke-width="2.4" d="M-23 0H23M0-23V23"/><path d="M3 1H22V6H3ZM-1 3V22H-6V3ZM-3-1H-22V-6H-3ZM1-3V-22H6V-3Z" fill="#d6006e" fill-opacity=".25"/></g>'
  },
  rules:{
    windmill:{sights:1}
  }
});
motif('Windsurfer',{
  figures:{
    windsurfer:{time:1600,poses:[
      '-11,-37 -8,-30 -5,-17 -2,-27 6,-29 0,-24 7,-24 0,-12 4,-6 -9,-11 -9,-5',
      '-13,-35 -9.5,-28.5 -5,-16 -3,-26 5,-29 -1,-23 6,-24 0,-11 4,-6 -9,-10 -9,-5'
    ],
      air:'<path d="M-22-5Q0-2 24-7 19-1 0-1T-22-5Z" fill="white" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M-24-2q-7 0-11-5M-26 1q-8 0-13-3" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M9-6 13-58Q40-36 35-17L11-13Z" fill="#f2c230" stroke="#20242f" stroke-width="1.5" stroke-linejoin="round"/><path d="M12.4-49Q32-37 35-27L11-26Z" fill="#d6006e"/><path d="M9-5 13-58" fill="none" stroke="#20242f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5-26.5 34-23" fill="none" stroke="#20242f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'}
  },
  rules:{
    WINDSURFER:{sights:2,weather:['sun','mixed'],day:true,once:true,wide:true,
      scene(x,{put,person,things}){put(x+110,things.sea,{back:true,room:190});person(x+40,'windsurfer',{v:34,back:true,shore:[x+38,x+178]});return 230}
    }
  }
});
motif("Wolf",{
  things:{
    wolfNah:"<path d=\"M-14-8V0M-8-8V0M8-8V0M14-8V0\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M-16-18H14V-8H-16Z\" fill=\"#8b90a0\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M14-18 24-20 20-12H14ZM14-18 16-24 19-18Z\" fill=\"#8b90a0\" stroke=\"#20242f\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M-16-16-25-9\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"3.4\" stroke-linecap=\"round\"/>"
  },
  rules:{
    wolfNah:{sights:1,dark:1,roam:18,once:true}
  }
});
motif('Holzstoß',{
  things:{
    woodpile:'<path d="M-34 1V-34M34 1V-30" fill="none" stroke="#8a5a33" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-28.0" cy="-4.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="-28.0" cy="-4.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><circle cx="-18.7" cy="-4.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="-18.7" cy="-4.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><circle cx="-9.399999999999999" cy="-4.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="-9.399999999999999" cy="-4.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><circle cx="-0.09999999999999787" cy="-4.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="-0.09999999999999787" cy="-4.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><circle cx="9.200000000000003" cy="-4.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="9.200000000000003" cy="-4.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><circle cx="18.5" cy="-4.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="18.5" cy="-4.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><circle cx="27.800000000000004" cy="-4.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="27.800000000000004" cy="-4.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><circle cx="-23.4" cy="-12.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="-23.4" cy="-12.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><circle cx="-14.1" cy="-12.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="-14.1" cy="-12.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><circle cx="-4.799999999999999" cy="-12.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="-4.799999999999999" cy="-12.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><circle cx="4.500000000000002" cy="-12.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="4.500000000000002" cy="-12.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><circle cx="13.800000000000002" cy="-12.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="13.800000000000002" cy="-12.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><circle cx="23.1" cy="-12.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="23.1" cy="-12.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><circle cx="-28.0" cy="-20.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="-28.0" cy="-20.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><circle cx="-18.7" cy="-20.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="-18.7" cy="-20.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><circle cx="-9.399999999999999" cy="-20.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="-9.399999999999999" cy="-20.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><circle cx="-0.09999999999999787" cy="-20.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="-0.09999999999999787" cy="-20.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><circle cx="9.200000000000003" cy="-20.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="9.200000000000003" cy="-20.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><circle cx="18.5" cy="-20.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="18.5" cy="-20.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><circle cx="27.800000000000004" cy="-20.2" r="4.6" fill="#ecc88e" stroke="#20242f" stroke-width="1.4"/><circle cx="27.800000000000004" cy="-20.2" r="2.3" fill="none" stroke="#c58a4a" stroke-width="1.1"/><path d="M-40-35 40-29V-25L-40-31Z" fill="#8a5a33" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/>'
  },
  rules:{
    woodpile:{sights:1,once:true}
  }
});
motif('Baustelle',{
  things:{
    digger:'<path class="f" d="M-22-7H14a4 4 0 0 1 0 8H-22a4 4 0 0 1 0-8Z"/><path d="M-24-10H12V-20H4V-36H-12V-22H-24Z" fill="#f2c230" stroke="#20242f" stroke-width="2.4" stroke-linejoin="round"/><path fill="white" stroke="#20242f" stroke-width="1.6" d="M-8-22V-32H0V-22Z"/><circle cx="-3" cy="-25" r="3.6" fill="#d6006e"/><g data-do="bob"><path d="M10-18 26-42 40-22" fill="none" stroke="#f2c230" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path class="f" d="M34-22H46Q46-10 36-10Z"/></g>'
  },
  rules:{
    WORKS:{sights:1,once:true,wide:true,
      scene(x,{put,person,things}){put(x-26,things.fence);person(x+6,'worker');put(x+58,things.digger);return 170}
    }
  }
});
motif('Autowerkstatt',{
  figures:{
    mechanic:{time:700,poses:[
      '1,-34 0,-27 0,-13 6,-31 5,-38 -6,-31 -5,-38 -2,-6 -3,0 2,-6 3,0',
      '0,-34 0,-27 0,-13 7,-31 7,-37 -6,-31 -5,-38 -2,-6 -3,0 2,-6 3,0'
    ],
      air:'<g data-do="follow" data-j="1"><path d="M-4 1H4L3 13H-4Z" fill="#3a45d6" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round"/></g><g data-do="follow" data-j="4"><path d="M0 2V-6" fill="none" stroke="#8b90a0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-2.5-10-1.5-7H1.5L2.5-10" fill="none" stroke="#8b90a0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g>'}
  },
  things:{
    workshop:'<path d="M-46 1V-60H46V1Z" fill="#eef0f6" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M-46-60H46V-56H-46Z" fill="#e8602c"/><path d="M-26 1V-38M26 1V-38M-28-37H28" fill="none" stroke="#8b90a0" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(0 -36) scale(0.66)"><path d="M-32-6V-15Q-32-19-27-19L-17-20-9-32H9L19-20 28-18Q32-17 32-12V-6Z" fill="#f2c230" stroke="#20242f" stroke-width="2.6" stroke-linejoin="round"/><path d="M-14-20H16L8-29H-7Z" fill="white" stroke="#20242f" stroke-width="1.6" stroke-linejoin="round"/><circle cx="-18" cy="-5" r="6" fill="#20242f"/><circle cx="-18" cy="-5" r="2.4" fill="white"/><circle cx="18" cy="-5" r="6" fill="#20242f"/><circle cx="18" cy="-5" r="2.4" fill="white"/></g><circle cx="37" cy="-8" r="6.5" fill="#20242f"/><circle cx="37" cy="-8" r="2.6" fill="white"/><circle cx="37" cy="-19" r="6" fill="#20242f"/><circle cx="37" cy="-19" r="2.4" fill="white"/><path d="M-43-18H-32V1H-43Z" fill="#d21f2b" stroke="#20242f" stroke-width="1.4" stroke-linejoin="round"/><path d="M-43-12H-32M-43-6H-32" fill="none" stroke="white" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  rules:{
    WORKSHOP:{sights:2,once:true,wide:true,
      scene(x,{put,person,things}){put(x+46,things.workshop,{back:true,room:100});person(x+46,'mechanic',{size:.88});return 150}
    }
  }
});
motif('Weihnachtsbaum',{
  things:{
    xmas:'<path d="M-3 1V-9H3V1Z" fill="#8a5a33" stroke="#20242f" stroke-width="1.6"/><path d="M0 -27L20 -7Q10 -4 0 -5T-20 -7Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><path d="M0 -37L16 -20Q8 -17 0 -18T-16 -20Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><path d="M0 -48L11 -32Q5.5 -29 0 -30T-11 -32Z" fill="#2f7d4f" stroke="#20242f" stroke-width="1.8" stroke-linejoin="round"/><path d="M-15-11Q-2-5 13-14M-11-24Q0-18 10-26M-7-35Q0-31 6-37" fill="none" stroke="#f2c230" stroke-width="1.5"/><circle cx="-12" cy="-10.5" r="2.1" fill="#d6006e"/><circle cx="0" cy="-8.5" r="2.1" fill="#3640d6"/><circle cx="9" cy="-12" r="2.1" fill="#f2c230"/><circle cx="-6" cy="-22" r="2.1" fill="#f2c230"/><circle cx="5" cy="-22.5" r="2.1" fill="#d6006e"/><circle cx="-1" cy="-33" r="2.1" fill="#3640d6"/><g data-do="pulse" data-p="0"><circle cx="-6" cy="-13" r="2.1" fill="#fff3b0"/><circle cx="9" cy="-24" r="2.1" fill="#fff3b0"/><circle cx="3" cy="-37" r="2.1" fill="#fff3b0"/></g><g data-do="pulse" data-p=".5"><circle cx="5" cy="-15" r="2.1" fill="#fff3b0"/><circle cx="-10" cy="-24" r="2.1" fill="#fff3b0"/><circle cx="-4" cy="-38" r="2.1" fill="#fff3b0"/></g><path d="M0-56 1.9-51.5 6.7-51.2 3-48.1 4.2-43.5 0-46 -4.2-43.5 -3-48.1 -6.7-51.2 -1.9-51.5Z" fill="#f2c230" stroke="#20242f" stroke-width="1.1" stroke-linejoin="round"/><path d="M14 1V-7H24V1Z" fill="#d6006e" stroke="#20242f" stroke-width="1.5"/><path d="M19 1V-7M19-7q-5-5-5-1M19-7q5-5 5-1" fill="none" stroke="white" stroke-width="1.5"/><path d="M-26 1V-6H-15V1Z" fill="#3640d6" stroke="#20242f" stroke-width="1.5"/><path d="M-20.5 1V-6M-26-2.5H-15" stroke="#f2c230" stroke-width="1.5"/>'
  },
  rules:{
    XMAS:{sights:1,weather:['winter'],once:true,
      scene(x,{put,things}){put(x+8,things.xmas);return 80}
    }
  }
});
motif('Yeti',{
  things:{
    yeti:'<g data-do="bob"><path d="M-14 1Q-16-12-15-24-15-44 0-46 15-44 15-24 16-12 14 1L8-2 4 1 0-3-4 1-8-2Z" fill="white" stroke="#20242f" stroke-width="2.2" stroke-linejoin="round"/><path d="M-15-26-24-14-20-11M15-26 22-40 26-37" fill="none" stroke="#20242f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8-36Q0-41 8-36 9-27 0-26-9-27-8-36Z" fill="#9fb0f5"/><circle cx="-3" cy="-33.5" r="1.4" fill="#20242f"/><circle cx="3" cy="-33.5" r="1.4" fill="#20242f"/><path d="M-3-29.5q3 2 6 0" fill="none" stroke="#20242f" stroke-width="1.3" stroke-linecap="round"/></g>'
  },
  rules:{
    yeti:{sights:2,weather:['winter'],once:true,wide:true}
  }
});
motif("Eismaschine",{
  things:{
    zamboni:"<rect x=\"-24\" y=\"-24\" width=\"44\" height=\"16\" rx=\"2\" fill=\"white\" stroke=\"#20242f\" stroke-width=\"1.8\"/><path d=\"M-24-16H20\" fill=\"none\" stroke=\"#3a45d6\" stroke-width=\"3\"/><circle cx=\"-10\" cy=\"-31\" r=\"3.4\" fill=\"#d6006e\"/><path d=\"M-10-27V-24\" fill=\"none\" stroke=\"#20242f\" stroke-width=\"2.2\"/><circle cx=\"-14\" cy=\"-5\" r=\"5\" fill=\"#20242f\"/><circle cx=\"12\" cy=\"-5\" r=\"5\" fill=\"#20242f\"/>"
  },
  rules:{
    zamboni:{sights:1,once:true,weather:['winter'],drive:30}
  }
});
motif("Zweierbob",{
  things:{
    zweierbob:"<path d=\"M-26-4H24Q30-4 28-12L14-16H-22Z\" fill=\"#3a45d6\" stroke=\"#20242f\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M-22-2H22\" fill=\"none\" stroke=\"#8b90a0\" stroke-width=\"2\"/><circle cx=\"-8\" cy=\"-19\" r=\"3.2\" fill=\"#d6006e\"/><circle cx=\"6\" cy=\"-19\" r=\"3.2\" fill=\"#d6006e\"/>"
  },
  rules:{
    zweierbob:{sights:1,once:true,weather:['winter'],drive:150}
  }
});
// The order of things: what follows what, before the run, on the way and after it, and which pieces of the landscape stand next to each other.
// Capital letters are places and events, small letters are what the figure itself does. Everything else about a motif stands in its own file in src/motive.
const REGIE=(()=>{
  const BEFORE={
    plan:['think','draw','heights','desk','alarmClock','windowCheck','fillBottle','watchCharge','stretchBed','peelBanana','putHeadphones','grabKeys'],
    warm:['lunge','toes','thigh','yoga','bend','arms','jack','sideLunge','knees','legSwing','buttKicks','shoulderRoll','hipCircle','calfStretch','lungeTwist','windmillStretch','ankleCircle','neckStretch','catCow','downDog','skaterHops','airRope','shadowBox'],
    strong:['squat','pushup','burpee','plank','sidePlank','climbers','tuckJump'],
    start:['press','forgotStart','satellite']
  };
  const STREETS=['gables','towers','townhall','shops','crane','dome','towers','gables'];
  const RUN={
    // At first there is only running, with a jump at most.
    easy:[['puddle'],['WARNING','trip','limp'],['HILL'],['log'],['barrier']],
    faster:[['sprint','spent'],['drone'],['drone','stitch'],['chased','spent'],['watch','sprint'],['sprint','stitch']],
    // The watch is stopped at the red light. Sometimes nobody thinks of it when it turns green.
    light:[['LIGHT'],['RED','STOP','GREEN','RECORD'],['RED','STOP','GREEN','GAP','forgotStart','RECORD']],
    jump:[['LEAP'],['LEAP','RUN','log'],['puddle','log'],['bales'],['bales','RUN','log'],['barrier','RUN','log'],['WARNING','trip','limp','blister'],['rain','puddle','freeze'],['WARNING','trip','limp','lace']],
    place:[['LEMONADE','straw'],['SPAETI','drink'],['UNDERPASS'],['DIP'],['PANE'],['PANEROLL'],['CROSSING'],['BARRIER','STOP','TRAIN','GAP','forgotStart','RECORD'],['BRIDGE'],['BARRIER','STOP','TRAIN','RECORD'],['SIGNPOST','map'],['BAKERY','banana'],['CHURCH','watch'],['BRIDGE','bench'],['SNACK','sausage'],['PIZZA','slice'],['DONER','kebab'],['FLORIST','bouquet'],['GELATO','cone'],['GELATO','cone'],['CROWD'],['bales'],['WEDDING','photo'],['TUNNEL'],['TUNNEL'],['PHONEBOOTH'],['HIGHFIVE'],['SOCCERKICK'],['GYMJOIN']],
    snow:[['SKIER','SNOWMAN','XMAS','FAR'],['XMAS','FAR','SKIER','freeze'],['FAR','SNOWMAN','XMAS']],
    water:[['WATER','drink'],['WATER','cup'],['WATER','banana','drink']],
    photo:[['FLOWERS','photo'],['phone'],['phoneCall'],['phoneSearch'],['phoneDeep'],['FLOWERS','photo'],['music'],['withDog'],['withDog','wave'],['pram']],
    relief:[['urgent','behindTree'],['urgent','behindBush'],['urgent','TOILET']],
    // The second half of every kilometre.
    extra:[['LEAP'],['LEAP'],['UNDERPASS'],['DIP'],['PANE'],['PANEROLL'],['log'],['barrier'],['HILL'],['FAR'],['drone'],['chased'],['LIGHT'],['phone'],['withDog'],['SIGNPOST','map'],['SPAETI','drink'],['BAKERY','banana'],['SNACK','sausage'],['GELATO','cone'],['FLOWERS','photo'],['CHURCH','watch'],['BRIDGE','bench'],['WARNING','trip','limp'],['bales'],['puddle'],['lace'],['wave'],['HIGHFIVE'],['SOCCERKICK'],['GYMJOIN'],['PHONEBOOTH']]
  };
  const AFTER={
    cool:['toes','thigh','bend','lunge','yoga','squat','sideLunge','pushup','shoulderRoll','hipCircle','calfStretch','lungeTwist','windmillStretch','ankleCircle','neckStretch','catCow','downDog'],
    finish:[['selfie'],['won'],['cheer'],['medalJoy'],['toastGlass'],['groupHug'],['finishJump'],['BAND','dance']],
    rest:[['SNACK','sausage'],['SPAETI','drink'],['GELATO','cone'],['PIZZA','slice'],['DONER','kebab'],['WATER','drink'],['massage'],['massage'],['flat'],['WATER','drink','talk'],['WATER','banana']],
    // Not everybody goes home at once.
    outside:[['deckchair'],['bench'],['hammock'],['WATER','drink','deckchair'],['SNACK','sausage','bench'],['deckchair','read']],
    home:['eat','bed','read','eat','bed','watchTV','cookPan','catLap','laptopRoute','brushTeeth','kickShoes','vinylMusic','waterPlants','sofaNap']
  };
  // CITY is a whole row of streets, one close to the next.
  // The landscape changes from region to region, so that what stands next to each other belongs together.
  const REGIONS=[
    ['oak','cottage','village','mobile','barn','pasture','fields','apple','hedge','cloud'],['wood','mountains','mobile','pine','birches','cloud','cottage'],['rothenberg','pasture','pferdeweide','hopfenfeld','rollhofen','schnaittach','fields','glatzenstein','wood','cloud'],['hohenstein','schafweide','moritzberg','village','lauf','nuernberg','oak'],['almabtrieb','bergweide','berghuette','gebirge','pine'],['pferdeweide','schafweide','schweineweide','heuballenFarm','getreidefeld','sonnenblumenfeld','hopfenfeld'],['deich','flussfaehre','harbour','delfine'],['wildgehege','wolfSchafe','wolfsrudel','forest','wood'],['zooPark','zirkuszelt','freizeitpark','dreiFlaggen'],['autohaus','anhaengerverleih','baumarkt','supermarkt','lkwParkplatz'],['datencenter','klaerwerk','fitnesscenter','reihenhaus','stadtmauer'],['dachdecker','zimmermann','village','oak'],['basketballFeld','golfplatz','springreiten','fallschirmGruppe','stadium'],['lavendelfeld','zypressenAllee','tulpenfeld','windmuehlenReihe','kuerbisfeld'],['reisterrassen','kirschblueten','bambuswald','fuji','japanGarten','pagode'],['dolomiten','seilbahnBerg','haengebrueckeTal','fjordWasserfall','staudamm'],['tafelberg','naturbogen','kreidefelsen','vulkan','geysirfeld'],['baumwipfelpfad','storchenwiese','alpakafarm','botanischerGarten','aquariumHaus'],['savanne','flamingos','pyramiden','santorin'],['maerchenschloss','ritterburg','fachwerkStadt','biergarten','sternwarte'],['aquaedukt','stonehenge','eisenbahnViadukt','radioteleskop'],['schokoladenfabrik','containerhafen','waschanlage','feuerwehrhaus','flughafenTower'],['dorfbaeckerei','eisdieleHaus','strassencafe','buchhandlung','fahrradladen','laufschuhLaden'],['gaertnerei','kaeserei','weingut','toepferei','uhrmacher','friseur','apotheke','packstation','schmiede'],['rapsfeld','maisfeld','mohnfeld','heidelandschaft','streuobstwiese'],['sandduenen','wattenmeer','korallenLagune','seenplatte','seerosenteich','moorsteg'],['gletscher','canyonStufen','wetterstation','fernsehturmBerg'],['opernhaus','freilichttheater','museumSaeulen','planetarium','campusUhrturm','wochenmarkt'],['autokino','schrebergarten','hausboote','freibadTurm','pferderennbahn','segelMarina'],['getreidesilos','werftDock','logistikHalle','solarCarport','solarfarm','krankenhaus','bahnhofshalle','haengebrueckeGross','kanalschleuse'],['erdbeerfeld','spargelfeld','kaffeeplantage','streichelzoo','eselhof'],['basteibruecke','basaltsaeulen','kalksinter','hoehleneingang','almkapelle'],['bergsee','flussschleife','waldWasserfall','schilfturm','seehundbank'],['kletterwald','sommerrodelbahn','sessellift','vogelpark','schmetterlingshaus'],['klosterBerg','amphitheater','kuestendorfBunt','schwedenHaeuser','strandpromenade'],['schuleHof','kindergartenHaus','ruderclub','kartbahn','polizeiwache'],['molkerei','tischlerei','wertstoffhof','pumpspeicher','schiffshebewerk'],['skyBerlin','skyHamburg','skyKoeln','skyFrankfurt','skyMuenchen','skyDresden','skyUlm'],['skyWien','skySalzburg','skyInnsbruck','skyZuerich','skyBern','skyLuzern','skyGenf'],['skyParis','skyStrassburg','skyLondon','skyDublin','skyEdinburgh','skyAmsterdam','skyBruessel'],['skyRom','skyVenedig','skyFlorenz','skyPisa','skyBarcelona','skyMadrid','skyBilbao','skyLissabon'],['skyPrag','skyBudapest','skyKrakau','skyWarschau','skyBukarest','skyAthen','skyIstanbul'],['skyKopenhagen','skyMalmoe','skyStockholm','skyOslo','skyHelsinki','skyReykjavik','skyMoskau'],['skyNewYork','skyBoston','skyWashington','skyChicago','skyStLouis','skyToronto','skyMontreal'],['skySanFrancisco','skyLosAngeles','skySeattle','skyVancouver','skyLasVegas','skyDallas','skyAustin'],['skyMexikoStadt','skyHavanna','skyPanamaStadt','skyBogota','skyLima','skySantiago','skyBuenosAires','skySaoPaulo','skyRio'],['skyTokio','skyKyoto','skyOsaka','skySeoul','skyTaipeh','skyShanghai','skyPeking','skyChongqing','skyXian'],['skyHongkong','skyShenzhen','skyGuangzhou','skyMacau','skySingapur','skyKualaLumpur','skyBangkok','skyHanoi'],['skyDubai','skyMumbai','skyNeuDelhi','skyAgra','skyKairo','skyTunis','skyCasablanca','skyMarrakesch'],['skyKapstadt','skyJohannesburg','skyNairobi','skyAddisAbeba','skyLagos','skyDakar'],['skySydney','skyMelbourne','skyBrisbane','skyPerth','skyAuckland','skyHonolulu'],['forest','lumberjack','forest'],['chargers','solarfarm','tree'],['chargers','solarfarm','billboard'],['brewery','hopfenfeld','fields','hotel'],['sawmill','forest'],['greenhouse','fields','greenhouse'],['hotel','brewery','hopfenfeld'],['sawmill','oak'],['village','cemetery','oak'],['lowlands','billboard','vineyard','ruin','oak','lowlands'],['harbour','oilrig','beach'],['alps','pine','alps','cottage'],['factory','billboard','stadium','billboard','tree'],['willow','campsite','pond','poplars','shrubs','bush','broom'],
    ['feldWeizen','feldRaps','feldMais','feldGepfluegt','wieseBlumen','wieseHuegel','waldNadel','waldMisch','waldBirken','obstwieseAlt','heckenReihe','bachWiese','teichSchilf','scheuneFeld','siloHof','waldrandHochsitz'],
    ['vorstadtGarten','vorstadtSiedlung','vorstadtCarport','kleingarten','dorfFachwerk','dorfKirchturm','dorfAnger','dorfSchule','sportplatzDorf','spielplatzVorstadt','gewerbeHalle','bahnhofDorf'],
    ['stadtAltstadt','stadtGruenderzeit','stadtMarktplatz','stadtParkAllee','stadtEinkauf','stadtRathaus','stadtBruecke','stadtKrankenhaus','stadtUni','stadtStadion','stadtStrassenbahn','stadtBibliothek'],
    ['metroHochhaus','metroGlasTurm','metroBueropark','metroViadukt','metroMesse','metroHafenKran','metroFernsehturm','metroBrueckeSeil','metroWohnblock','metroKuppel','metroBahnhofHalle','metroSkylineMix'],
    ['windfarm','mobile','powerplant','pylon','solarfarm','fields','tree','cloud'],['tree','cottage','autumn','shrubs','village','oak'],['pasture','barn','tree','willow'],['railway','tree','barn'],['CITY']
  ],ZONES={
    laendlich:['feldWeizen','feldRaps','feldMais','feldGepfluegt','wieseBlumen','wieseHuegel','waldNadel','waldMisch','waldBirken','obstwieseAlt','heckenReihe','bachWiese','teichSchilf','scheuneFeld','siloHof','waldrandHochsitz'],
    vorstadt:['vorstadtGarten','vorstadtSiedlung','vorstadtCarport','kleingarten','dorfFachwerk','dorfKirchturm','dorfAnger','dorfSchule','sportplatzDorf','spielplatzVorstadt','gewerbeHalle','bahnhofDorf'],
    stadt:['stadtAltstadt','stadtGruenderzeit','stadtMarktplatz','stadtParkAllee','stadtEinkauf','stadtRathaus','stadtBruecke','stadtKrankenhaus','stadtUni','stadtStadion','stadtStrassenbahn','stadtBibliothek'],
    grossstadt:['metroHochhaus','metroGlasTurm','metroBueropark','metroViadukt','metroMesse','metroHafenKran','metroFernsehturm','metroBrueckeSeil','metroWohnblock','metroKuppel','metroBahnhofHalle','metroSkylineMix']
  },WARM=[['cottage','washday','apple'],['beach','volleyball','palms'],['delfine','freizeitpark','fallschirmGruppe','golfplatz'],['sonnenblumenfeld','hopfenfeld','springreiten','basketballFeld'],['lavendelfeld','zypressenAllee','santorin','flamingos','biergarten'],['skyMiami','palms','beach','skyHonolulu'],['skyRio','skySydney','skyKapstadt','palms'],['campsite','festival'],['bonfire','birches'],['beach','palms','oilrig'],['billboard','soccer','billboard','beach'],['palms','pool','cactus','palm'],['soccer','tennis','padel','pingpong','skatepark']],WINTER=[['hotel','alps'],['berghuette','gebirge','wolfsrudel','pine'],['weihnachtsmarkt','fachwerkStadt','maerchenschloss','pine'],['dolomiten','seilbahnBerg','fuji','pine'],['rothenberg','pine','rollhofen','schnaittach','glatzenstein','wood'],['hohenstein','moritzberg','pine','lauf','nuernberg'],['skyInnsbruck','pine','skySalzburg','skyWien','skyZuerich'],['skyBerlin','skyMuenchen','skyPrag','skyStockholm','skyOslo','skyHelsinki','skyReykjavik','skyMoskau'],['skyNewYork','skyChicago','skyToronto','skyMontreal','skyVancouver','skyTokio'],['sawmill','pine','brewery'],['trickSki','pine','snowboard'],['skiJump','pine'],['biathlon','snowboard'],['skiJump','trickSki'],['forest','lumberjack'],['village','cemetery','pine'],['alps','pine','alps','lowlands'],['factory','billboard','stadium'],['pine','cottage','mountains','wood','cloud'],['village','birches','mobile','pine','barn','cloud'],['mountains','pine','wood'],['railway','pine','cottage'],['CITY']];
  // Where a run begins and where it ends. What stands at the start belongs to what stands at the finish.
  // `after` is the landscape around the start, `before` the one of the last kilometre. A city in it is the one group of cities of the run.
  const LINES=[
    {start:'start',finish:'finish'},{start:'start',finish:'finishBanner'},
    {start:'startBunting',finish:'finishBunting'},{start:'startBalloon',finish:'finishBalloon'},{start:'startGantry',finish:'finishGantry'},
    {start:'brandenburg',finish:'finishGantry',weather:['sun','rain','mixed'],after:['skyBerlin','CITY']},
    {start:'yongdingmen',finish:'finishGantry',weather:['sun','mixed'],after:['skyPeking','bambuswald','pagode']},
    {start:'holstentor',finish:'finishBunting',weather:['sun','mixed'],after:['segelMarina','deich','kreidefelsen']},
    {start:'felsbogen',finish:'finishBalloon',weather:['sun','mixed'],after:['canyonStufen','cactus','naturbogen']},
    {start:'start',finish:'torii',weather:['sun','mixed'],before:['fuji','bambuswald','skyKyoto','pagode','japanGarten','kirschblueten','skyOsaka']},
    {start:'startGantry',finish:'triumphbogen',weather:['sun','mixed'],before:['lavendelfeld','skyStrassburg','poplars','skyParis','strassencafe','streuobstwiese','oak']},
    {start:'startBalloon',finish:'goldrahmen',weather:['sun','mixed'],before:['pyramiden','sandduenen','skyDubai','palms','segelMarina','beach','cactus']},
    {start:'startBunting',finish:'baliTor',weather:['sun','mixed'],before:['reisterrassen','palms','vulkan','korallenLagune','seerosenteich','beach','palms']}
  ];
  return {LINES,BEFORE,RUN,AFTER,REGIONS,ZONES,WARM,WINTER,STREETS};
})();
// Synchronized slapstick chain-reactions ("Auslöser + Ziel + Pointe") & regional theme coupling.
// Every throw target lives as a regular motif() file in src/motive/wegrand/combo*.js (6600 ms cycle).
const COMBOS=(()=>{
  const THROW={
  "javelin": [
    {
      "id": "comboBootSinkt",
      "at": 240,
      "room": 68,
      "weather": [
        "sun",
        "mixed"
      ]
    },
    {
      "id": "comboHutBeule",
      "at": 188,
      "room": 44,
      "weather": [
        "sun",
        "rain",
        "mixed"
      ]
    },
    {
      "id": "comboAutoDach",
      "at": 240,
      "room": 64,
      "weather": [
        "sun",
        "rain",
        "mixed"
      ]
    },
    {
      "id": "comboBallonPlatzt",
      "at": 176,
      "room": 44,
      "weather": [
        "sun",
        "mixed"
      ]
    },
    {
      "id": "comboHeuballen",
      "at": 240,
      "room": 46,
      "weather": [
        "sun",
        "mixed"
      ]
    },
    {
      "id": "comboZielscheibe",
      "at": 240,
      "room": 40,
      "weather": [
        "sun",
        "rain",
        "mixed"
      ]
    },
    {
      "id": "comboBrezelSpeer",
      "at": 240,
      "room": 54,
      "weather": [
        "sun",
        "mixed"
      ]
    },
    {
      "id": "comboKuerbisSpeer",
      "at": 240,
      "room": 44,
      "weather": [
        "sun",
        "mixed"
      ]
    }
  ],
  "discus": [
    {
      "id": "comboHundDiskus",
      "at": 208,
      "room": 44,
      "weather": [
        "sun",
        "rain",
        "mixed"
      ]
    },
    {
      "id": "comboPicknickDiskus",
      "at": 206,
      "room": 52,
      "weather": [
        "sun",
        "mixed"
      ]
    },
    {
      "id": "comboEntenDiskus",
      "at": 206,
      "room": 58,
      "weather": [
        "sun",
        "rain",
        "mixed"
      ]
    },
    {
      "id": "comboPizzaDeckel",
      "at": 206,
      "room": 44,
      "weather": [
        "sun",
        "rain",
        "mixed"
      ]
    },
    {
      "id": "comboHutFangen",
      "at": 206,
      "room": 42,
      "weather": [
        "sun",
        "mixed"
      ]
    }
  ],
  "shotPut": [
    {
      "id": "comboKegelStrike",
      "at": 78,
      "room": 40,
      "weather": [
        "sun",
        "rain",
        "mixed"
      ]
    },
    {
      "id": "comboMaulwurfHelm",
      "at": 80,
      "room": 36,
      "weather": [
        "sun",
        "rain",
        "mixed"
      ]
    },
    {
      "id": "comboWippeBall",
      "at": 78,
      "room": 44,
      "weather": [
        "sun",
        "mixed"
      ]
    },
    {
      "id": "comboGlockeBimmelt",
      "at": 80,
      "room": 40,
      "weather": [
        "sun",
        "rain",
        "mixed"
      ]
    },
    {
      "id": "comboFroschSprung",
      "at": 80,
      "room": 42,
      "weather": [
        "sun",
        "rain",
        "mixed"
      ]
    }
  ]
};
  // Regional theme hints: when a skyline/region is visible, gently favor matching local sights & characters.
  const THEMES={
    skyVenedig:['gondoliere'],
    skyTokio:['sumoRinger'],
    skyKyoto:['sumoRinger'],
    skyOsaka:['sumoRinger'],
    fuji:['sumoRinger'],
    skyMexikoStadt:['mariachi'],
    skyEdinburgh:['dudelsack'],
    skyLuzern:['alphorn'],
    skyBern:['alphorn'],
    skyZuerich:['alphorn'],
    skyInnsbruck:['alphorn'],
    skySalzburg:['alphorn'],
    alps:['alphorn'],
    bergweide:['alphorn'],
    skyLissabon:['fadoGitarre'],
    skyWien:['kaffeeKellner','maroniRoester'],
    skyParis:['baeckereiBaguette','kaffeeKellner','strassenmaler','TORTEFLIEGT'],
    skyHongkong:['dingDing'],
    skyLondon:['doppeldeckerBus','telefonzelleUk'],
    rollhofen:['BREZELSTAND','TRACHTENTANZ','FINGERHAKLER','brezelBaecker','schuhplattler'],
    rothenberg:['BREZELSTAND','TRACHTENTANZ','FINGERHAKLER','brezelBaecker','schuhplattler'],
    schnaittach:['BREZELSTAND','TRACHTENTANZ','brezelBaecker'],
    skyMuenchen:['BREZELSTAND','TRACHTENTANZ','FINGERHAKLER','brezelBaecker','schuhplattler'],
    skySydney:['kaenguru','koalaBaum'],
    skyMelbourne:['kaenguru','koalaBaum'],
    skyBrisbane:['kaenguru','koalaBaum'],
    skyPerth:['kaenguru','koalaBaum'],
    skyBangkok:['tuktuk'],
    skySanFrancisco:['tramAlt','cybercab'],
    skyAmsterdam:['lastenrad','tandemBike'],
    skyNewYork:['taxi','TAXIABWINKEN']
  };
  // Non-blocking hero micro-reactions while jogging past memorable scenes, people, or sky events.
  const REACT={
    // Ducking past projectiles & slapstick hazards
    golfFore:'duckRun',
    bumerang:'duckRun',
    bumerangHut:'duckRun',
    frisbeeThrow:'duckRun',
    dartPlayer:'duckRun',
    archer:'duckRun',
    snowball:'duckRun',
    comboHutBeule:'duckRun',
    comboBallonPlatzt:'duckRun',
    // Looking up at sky flyers & kites
    jet:'lookUpRun',
    aerobat:'lookUpRun',
    aerobatRoll:'lookUpRun',
    aerobatShow:'lookUpRun',
    doppeldecker:'lookUpRun',
    wasserflugzeug:'lookUpRun',
    zeppelin:'lookUpRun',
    fliegenderTeppich:'lookUpRun',
    paraglider:'lookUpRun',
    hangGlider:'lookUpRun',
    fallschirmspringer:'lookUpRun',
    modellflugzeug:'lookUpRun',
    glider:'lookUpRun',
    heli:'lookUpRun',
    starship:'lookUpRun',
    falcon:'lookUpRun',
    falconShip:'lookUpRun',
    ariane6:'lookUpRun',
    longMarch:'lookUpRun',
    electron:'lookUpRun',
    iss:'lookUpRun',
    drachenLenken:'lookUpRun',
    herbstDrachen:'lookUpRun',
    kite:'lookUpRun',
    // Sprinting away from wild chases
    cowboy:'sprint',
    trex:'sprint',
    imker:'sprint',
    // Kicking stray balls back in stride
    soccerJuggle:'kickBall',
    ballWay:'kickBall',
    // High-fiving cheering spectators & friendly roadside folks
    jubelFan:'highFive',
    clap:'highFive',
    thumbsUp:'highFive',
    zeitungWinker:'highFive',
    kid:'highFive',
    osterhase:'highFive',
    nikolaus:'highFive',
    karnevalClown:'highFive',
    wandergeselle:'highFive',
    pilger:'highFive',
    brezelBaecker:'highFive',
    kaffeeKellner:'highFive',
    // Waving on the run to memorable characters & animals
    alien:'waveRun',
    roboter:'waveRun',
    roboterNachmacher:'waveRun',
    taxiAbwinken:'waveRun',
    blitzerGag:'waveRun',
    elefantDusche:'waveRun',
    kaenguru:'waveRun',
    gondoliere:'waveRun',
    moench:'waveRun',
    tibetMoench:'waveRun',
    chimneySweep:'waveRun',
    dog:'waveRun',
    selfieHund:'waveRun',
    hundStreicheln:'waveRun',
    fotograf:'waveRun',
    moderator:'waveRun',
    guide:'waveRun',
    sumoRinger:'waveRun',
    // Cheering street performers, dancers, musicians & slapstick combos
    seeloeweKopfball:'cheer',
    torteFliegt:'cheer',
    kleineBuehne:'cheer',
    spielmannszug:'cheer',
    trachtentanz:'cheer',
    schuhplattler:'cheer',
    breakdance:'cheer',
    moonwalk:'cheer',
    flossDance:'cheer',
    tapDance:'cheer',
    twistDance:'cheer',
    trampolinSalto:'cheer',
    balletSpin:'cheer',
    jonglageKeulen:'cheer',
    ringJonglage:'cheer',
    juggler:'cheer',
    diabolo:'cheer',
    einMannBand:'cheer',
    mariachi:'cheer',
    dudelsack:'cheer',
    alphorn:'cheer',
    strassenGeiger:'cheer',
    accordion:'cheer',
    banjoSpieler:'cheer',
    fadoGitarre:'cheer',
    drehorgel:'cheer',
    zauberer:'cheer',
    seifenblasenRiese:'cheer',
    slackliner:'cheer',
    reckTurner:'cheer',
    pogoBounce:'cheer',
    unicycle:'cheer',
    stilts:'cheer',
    wheelie:'cheer',
    kegelStrike:'cheer',
    comboBootSinkt:'cheer',
    comboKegelStrike:'cheer'
  };
  const react=name=>REACT[name]||null;
  // Calendar season helper (accepts a Date, defaults to today) for seasonal home decor & cluster weighting.
  const seasonOf=(d=new Date())=>{
    const m=d.getMonth()+1,day=d.getDate();
    if(m===12&&day>=1&&day<=26)return 'christmas';
    if(m===12&&day===31||m===1&&day===1)return 'newyear';
    if(m===3&&day>=20||m===4&&day<=25)return 'easter';
    if(m>=3&&m<=5)return 'spring';
    if(m>=6&&m<=8)return 'summer';
    if(m>=9&&m<=11)return 'autumn';
    return 'winter';
  };
  // Themed ensemble clusters combining existing stationary props and figures into mini-worlds. They stand in another order every time, see arrange().
  // room is the width a motif needs, measured from its middle to both sides. keep: true stays right behind the motif before it, for a thrower and the one who catches.
  // left: true looks to the left, at the others.
  const CLUSTERS=[
    // Baustelle & Technik (6)
    {id:'clusterGlasfaser',title:'Glasfaser-Baustelle',weather:['sun','mixed'],items:[{id:'trafficCone',room:32},{id:'fibre',room:156},{id:'kabelverzweiger',room:58},{id:'arbeitsbuehne',room:82}]},
    {id:'clusterStrassenbau',title:'Straßenbau-Kolonne',weather:['sun','mixed'],items:[{id:'trafficCone',room:32},{id:'teermaschine',room:78},{id:'strassenwalze',room:64},{id:'worker',room:50,left:true}]},
    {id:'clusterKranKlavier',title:'Klavier am Kran',items:[{id:'trafficCone',room:32},{id:'kranKlavier',room:70},{id:'headScratch',room:34,left:true},{id:'fotograf',room:38,left:true}]},
    {id:'clusterVermessung',title:'Vermessungstrupp',weather:['sun','mixed'],items:[{id:'vermesser',room:104},{id:'trafficCone',keep:true,room:32},{id:'reflektor',keep:true,room:42,left:true},{id:'toolbox',room:32}]},
    {id:'clusterSchweisswerk',title:'Werkstatt-Hof',items:[{id:'workshop',room:98},{id:'schweisser',room:94},{id:'gabelstapler',room:66}]},
    {id:'clusterHolzplatz',title:'Holzplatz am Waldrand',weather:['sun','mixed'],items:[{id:'woodpile',room:86},{id:'holzspalter',room:58},{id:'digger',room:98}]},
    // Street-Food, Genuss & Märkte (8)
    {id:'clusterFoodFestival',title:'Street-Food-Festival',seasons:['summer','spring'],items:[{id:'pizza',room:76},{id:'snack',room:76},{id:'doner',room:76},{id:'brezelstand',room:66}]},
    {id:'clusterFruehstueck',title:'Frühstücks-Ecke',items:[{id:'baeckereiBaguette',room:50},{id:'brezelBaecker',room:40},{id:'kaffeeToGo',room:40,left:true},{id:'benchPretzel',room:36}]},
    {id:'clusterCafeTerrasse',title:'Straßencafé',weather:['sun','mixed'],seasons:['spring','summer'],items:[{id:'kaffeeKellner',room:40},{id:'coffeeBlow',room:38,left:true},{id:'newspaper',room:44},{id:'flowerPot',room:32}]},
    {id:'clusterEisSommer',title:'Eis-Oase',weather:['sun'],seasons:['summer'],items:[{id:'eiswagen',room:74},{id:'sommerEisbecher',room:40},{id:'iceLick',room:34,left:true},{id:'sunBask',room:38}]},
    {id:'clusterSpaetiEcke',title:'Späti-Meile',items:[{id:'spaeti',room:78},{id:'getraenkekiste',room:32},{id:'handyladen',room:62},{id:'kaffeeToGo',room:40,left:true}]},
    {id:'clusterPicknickWiese',title:'Picknick im Grünen',weather:['sun','mixed'],seasons:['spring','summer'],items:[{id:'picnicBasket',room:32},{id:'picnicSit',room:50},{id:'appleBite',room:36,left:true},{id:'dogTree',room:96}]},
    {id:'clusterBiergarten',title:'Biergarten-Gaudi',weather:['sun','mixed'],seasons:['summer','autumn'],items:[{id:'beer',room:36},{id:'oktoberfestMass',room:44},{id:'grill',room:36},{id:'accordion',room:38,left:true}]},
    {id:'clusterMaroniAbend',title:'Maroni- & Glühweinecke',seasons:['autumn','winter','christmas'],items:[{id:'maronistand',room:66},{id:'maroniRoester',room:62},{id:'mulled',room:78},{id:'lamp',room:62}]},
    // Feste, Kultur & Tradition (7)
    {id:'clusterDorffest',title:'Fränkisches Dorffest',weather:['sun','mixed'],seasons:['spring','summer','autumn'],items:[{id:'maibaum',room:32},{id:'trachtentanz',room:50},{id:'schuhplattler',room:38},{id:'spielmannszug',room:106}]},
    {id:'clusterBuehneKonzert',title:'Open-Air-Konzert',weather:['sun','mixed'],seasons:['summer'],items:[{id:'kleineBuehne',room:94},{id:'airGuitar',room:48},{id:'jubelFan',room:50,left:true},{id:'clap',room:42,left:true}]},
    {id:'clusterBlaskapelle',title:'Blasmusik & Polonaise',items:[{id:'trumpet',room:72},{id:'bigDrum',room:56},{id:'accordion',room:38},{id:'polonaise',room:86}]},
    {id:'clusterWalzerPlatz',title:'Walzer am Marktbrunnen',weather:['sun','mixed'],items:[{id:'fountainMarket',room:64},{id:'walzerPaar',room:42},{id:'violin',room:52,left:true},{id:'flowerSmell',room:36}]},
    {id:'clusterWeltmusik',title:'Weltmusik-Treff',weather:['sun','mixed'],items:[{id:'mariachi',room:46},{id:'fadoGitarre',room:42},{id:'banjoSpieler',room:46},{id:'tambourine',room:42,left:true}]},
    {id:'clusterAlpenklang',title:'Gipfel-Klang',items:[{id:'alphorn',room:86},{id:'dudelsack',room:38},{id:'drehorgel',room:64},{id:'fernglasWanderer',room:34,left:true}]},
    {id:'clusterChorkonzert',title:'Park-Serenade',weather:['sun','mixed'],items:[{id:'chorgruppe',room:86},{id:'dirigentVoegel',room:80},{id:'floetenspieler',room:60,left:true},{id:'benchBook',room:34}]},
    // Zirkus, Straßenkunst & Comedy (8)
    {id:'clusterZirkusShow',title:'Straßenzirkus',weather:['sun','mixed'],items:[{id:'karnevalClown',room:50},{id:'jonglageKeulen',room:44},{id:'unicycle',room:52},{id:'stilts',room:34,left:true}]},
    {id:'clusterPantomimeEck',title:'Pantomimen-Gipfel',items:[{id:'pantomimeWand',room:54},{id:'pantomimeStatue',room:42},{id:'mimeBox',room:40},{id:'headScratch',room:34,left:true}]},
    {id:'clusterSeifenblasen',title:'Seifenblasen-Traum',weather:['sun','mixed'],seasons:['spring','summer'],items:[{id:'seifenblasenRiese',room:72},{id:'bubbles',room:106},{id:'ballonHund',room:42},{id:'balloons',room:36,left:true}]},
    {id:'clusterZauberShow',title:'Magier & Hütchenspieler',items:[{id:'zauberer',room:50},{id:'shellGame',room:44},{id:'origamiFalter',room:36},{id:'zauberwuerfel',room:38,left:true}]},
    {id:'clusterTanzBattle',title:'Streetdance-Battle',items:[{id:'breakdance',room:50},{id:'moonwalk',room:40},{id:'flossDance',room:42},{id:'tapDance',room:44,left:true}]},
    {id:'clusterJonglierTreff',title:'Jonglier-Wiese',weather:['sun','mixed'],items:[{id:'ringJonglage',room:44},{id:'diabolo',room:48},{id:'jojoProfi',room:46},{id:'hulaDrei',room:42,left:true}]},
    {id:'clusterKunstMeile',title:'Künstler-Allee',weather:['sun','mixed'],items:[{id:'strassenmaler',room:54},{id:'parkMaler',room:62},{id:'painter',room:82},{id:'benchSketch',room:38}]},
    {id:'clusterTortenSlapstick',title:'Kellner-Chaos',items:[{id:'torteFliegt',room:54},{id:'pizzaTurm',room:42},{id:'fotograf',room:38,left:true}]},
    // Sport, Fitness & Park (8)
    {id:'clusterParkSport',title:'Park-Sporttag',weather:['sun','mixed'],seasons:['spring','summer'],items:[{id:'parkYoga',room:54},{id:'taiChi',room:48},{id:'slackliner',room:70},{id:'bballDribble',room:44,left:true}]},
    {id:'clusterTrampolinSpass',title:'Sprung-Arena',weather:['sun','mixed'],items:[{id:'miniTrampolin',room:34},{id:'trampolinSalto',room:44},{id:'pogoBounce',room:34},{id:'seilspringer',room:42,left:true}]},
    {id:'clusterAkrobatik',title:'Akrobatik-Wiese',weather:['sun','mixed'],items:[{id:'handstandHold',room:38},{id:'kopfstand',room:46},{id:'spagat',room:58},{id:'brueckeTurnen',room:46}]},
    {id:'clusterMinigolfClub',title:'Golf- & Minigolf-Ecke',weather:['sun','mixed'],items:[{id:'minigolf',room:82},{id:'drivingRange',room:82},{id:'golfer',room:42},{id:'golfFore',room:94}]},
    {id:'clusterFreizeitSpiele',title:'Spiele-Treff im Park',weather:['sun','mixed'],items:[{id:'chess',room:32},{id:'schachSpieler',room:54},{id:'bouleSpieler',room:70},{id:'dartPlayer',room:94,left:true}]},
    {id:'clusterWurfSpiele',title:'Wurf- & Rückschlag-Wiese',weather:['sun','mixed'],seasons:['summer'],items:[{id:'frisbeeThrow',room:50},{id:'frisbeeFanger',keep:true,room:50,left:true},{id:'bumerang',room:50},{id:'badminton',room:52,left:true}]},
    {id:'clusterKinderFest',title:'Kinderfest-Spiele',weather:['sun','mixed'],day:true,items:[{id:'huepfkaestchen',room:38},{id:'eierlaufen',room:48},{id:'sackhuepfen',room:34},{id:'tugOfWar',room:98}]},
    {id:'clusterCalisthenics',title:'Outdoor-Gym',items:[{id:'reckTurner',room:62},{id:'klimmzuege',room:38},{id:'bouldern',room:46},{id:'lifter',room:54,left:true}]},
    // Landleben, Bauernhof & Tiere (6)
    {id:'clusterReiterhof',title:'Reiterhof & Turnier',weather:['sun','mixed'],items:[{id:'pferdNah',room:60},{id:'reiterLeine',room:78},{id:'springreiter',room:66},{id:'cowboy',room:60}]},
    {id:'clusterBauernhof',title:'Bauernhof-Idylle',weather:['sun','mixed'],items:[{id:'cow',room:62},{id:'sheep',room:46},{id:'tractorPulling',room:114},{id:'farmer',room:42,left:true}]},
    {id:'clusterImkerei',title:'Bienen- & Honigstation',weather:['sun','mixed'],seasons:['spring','summer'],items:[{id:'bienenwagen',room:78},{id:'beehive',room:46},{id:'bees',room:38},{id:'imker',room:62,left:true}]},
    {id:'clusterWaldTiere',title:'Natur-Beobachtung',items:[{id:'deer',room:104},{id:'waschbaer',room:54},{id:'biberDamm',room:60},{id:'storchNah',room:48}]},
    {id:'clusterVogelPark',title:'Vogel-Paradies',items:[{id:'vogelBeobachter',room:34},{id:'taubenFuetterer',room:72},{id:'duckFeed',room:74},{id:'owl',room:40}]},
    {id:'clusterExotenEck',title:'Zoo-Promenade',weather:['sun','mixed'],items:[{id:'giraffeZaun',room:54},{id:'elefantDusche',room:94},{id:'koalaBaum',room:44},{id:'faultierAst',room:50}]},
    // Wasser, Hafen & Küste (4)
    {id:'clusterHafenMeile',title:'Hafen-Promenade',items:[{id:'lighthouse',room:50},{id:'fischkutter',room:106},{id:'ruderSkiff',room:94},{id:'angler',room:94,left:true}]},
    {id:'clusterSeeAbenteuer',title:'See-Gaudi',weather:['sun','mixed'],seasons:['summer'],items:[{id:'swanBoat',room:78},{id:'supHund',room:74},{id:'ubootPeriskop',room:66},{id:'rubberDuck',room:32}]},
    {id:'clusterStrandShow',title:'Küsten-Show',weather:['sun','mixed'],seasons:['summer'],items:[{id:'seeloeweBall',room:38},{id:'seeloeweKopfball',room:94},{id:'walFontaene',room:66},{id:'castle',room:62}]},
    {id:'clusterMuehlenBach',title:'Mühlenbach',weather:['sun','mixed'],items:[{id:'wasserrad',room:94},{id:'fountainTrough',room:66},{id:'fountainWell',room:50},{id:'gardener',room:82,left:true}]},
    // Stadt, Kurioses & Sci-Fi/Fantasy (5)
    {id:'clusterStadtTrubel',title:'Stadt-Verkehrs-Gag',items:[{id:'taxistand',room:106},{id:'taxiAbwinken',room:98},{id:'blitzerGag',room:72},{id:'ordnungsamt',room:40,left:true}]},
    {id:'clusterUmzugChaos',title:'Großer Umzugstag',items:[{id:'umzugSofa',room:84},{id:'kartonStapel',room:32},{id:'rollkoffer',room:32},{id:'suitcase',room:32}]},
    {id:'clusterSciFiTreff',title:'Besuch aus dem All',items:[{id:'alien',room:32},{id:'roboter',room:34},{id:'roboterNachmacher',room:68},{id:'astronom',room:62}]},
    {id:'clusterMaerchenWelt',title:'Märchen-Ecke',items:[{id:'ritterDrache',room:98},{id:'einhorn',room:62},{id:'nessie',room:70},{id:'gnome',room:32}]},
    {id:'clusterTouristen',title:'Sightseeing-Gruppe',items:[{id:'stadtfuehrung',room:76},{id:'guide',room:42},{id:'telefonzelleUk',room:32},{id:'selfieHund',room:50,left:true}]},
    // Jahreszeiten & Feiertage (4)
    {id:'clusterWintermarkt',title:'Weihnachtsmarkt',weather:['winter'],seasons:['christmas','winter'],items:[{id:'xmas',room:58},{id:'mulled',room:78},{id:'maronistand',room:66},{id:'nikolaus',room:40,left:true}]},
    {id:'clusterWinterSpass',title:'Winter-Gaudi',weather:['winter'],seasons:['winter','christmas'],items:[{id:'snowman',room:34},{id:'schneemannLiege',room:54},{id:'eisstock',room:90},{id:'snowball',room:46,left:true}]},
    {id:'clusterOsterFruehling',title:'Oster- & Frühlingsfest',weather:['sun','mixed'],seasons:['easter','spring'],items:[{id:'easterWell',room:64},{id:'osterhase',room:40},{id:'blumenfahrrad',room:56},{id:'blumenGiesserWeg',room:66,left:true}]},
    {id:'clusterHerbstWind',title:'Herbst- & Kürbisfest',weather:['sun','mixed'],seasons:['autumn'],items:[{id:'kuerbisWeg',room:32},{id:'kuerbisLaterne',room:32},{id:'herbstDrachen',room:54},{id:'laubWind',room:68}]},
    // Musik, Tanz & Bühne (8)
    {id:'clusterJazzEcke',title:'Jazz-Trio am Eck',items:[{id:'saxophone',room:52},{id:'bass',room:52},{id:'bongo',room:58},{id:'clap',room:42,left:true}]},
    {id:'clusterStrassenGeige',title:'Straßenmusik-Runde',items:[{id:'strassenGeiger',room:46},{id:'accordion',room:38},{id:'mundharmonika',room:40},{id:'benchBook',room:34}]},
    {id:'clusterBallettPark',title:'Tanz am Springbrunnen',weather:['sun','mixed'],items:[{id:'balletSpin',room:34},{id:'fountainJets',room:74},{id:'twistDance',room:44},{id:'violin',room:52,left:true}]},
    {id:'clusterEinMannShow',title:'Ein-Mann-Orchester',items:[{id:'einMannBand',room:42},{id:'drummer',room:48},{id:'tambourine',room:42},{id:'jubelFan',room:50,left:true}]},
    {id:'clusterCapoeiraKreis',title:'Capoeira-Kreis',weather:['sun','mixed'],items:[{id:'capoeiraDuo',room:66},{id:'bongo',room:58},{id:'clap',room:42,left:true},{id:'thumbsUp',room:46,left:true}]},
    {id:'clusterGitarrenBank',title:'Parkbank-Gitarre',weather:['sun','mixed'],items:[{id:'benchGuitar',room:42},{id:'banjoSpieler',room:46},{id:'cloudGazer',room:34},{id:'dogTree',room:96}]},
    {id:'clusterTrommelWirbel',title:'Trommel-Parade',items:[{id:'drummer',room:48},{id:'bigDrum',room:56},{id:'bell',room:46},{id:'polonaise',room:86}]},
    {id:'clusterKonzertPause',title:'Backstage-Pause',weather:['sun','mixed'],items:[{id:'kleineBuehne',room:94},{id:'coffeeBlow',room:38},{id:'benchNap',room:44},{id:'backpack',room:32}]},
    // Sport, Bewegung & Outdoor (8)
    {id:'clusterSkaterEck',title:'Skater-Treff',weather:['sun','mixed'],items:[{id:'skateboardPark',room:32},{id:'skateboard',room:50},{id:'scooter',room:44},{id:'thumbsUp',room:46,left:true}]},
    {id:'clusterFechtDuell',title:'Turnier-Wiese',weather:['sun','mixed'],items:[{id:'fencer',room:78},{id:'archer',room:86},{id:'judge',room:38,left:true},{id:'clap',room:42,left:true}]},
    {id:'clusterBungeeSprung',title:'Bungee-Spektakel',weather:['sun','mixed'],items:[{id:'bungee',room:50},{id:'fotograf',room:38,left:true},{id:'headScratch',room:34},{id:'pointFar',room:54,left:true}]},
    {id:'clusterBullRodeo',title:'Rodeo-Arena',weather:['sun','mixed'],items:[{id:'fence',room:50},{id:'bullrider',room:70},{id:'cowboy',room:60},{id:'jubelFan',room:50,left:true}]},
    {id:'clusterBallWiese',title:'Ball-Akrobatik',weather:['sun','mixed'],items:[{id:'soccerJuggle',room:38},{id:'bballDribble',room:44},{id:'ballWay',room:32},{id:'kegelStrike',room:78}]},
    {id:'clusterWanderRast',title:'Wander-Rastplatz',items:[{id:'wanderPause',room:40},{id:'mapFold',room:48},{id:'backpackDig',room:40},{id:'fernglasWanderer',room:34,left:true}]},
    {id:'clusterKaeserollen',title:'Dorfwettkampf',weather:['sun','mixed'],items:[{id:'kaeseroller',room:58},{id:'tugOfWar',room:98},{id:'eierlaufen',room:48},{id:'clap',room:42,left:true}]},
    {id:'clusterSchaukelPark',title:'Spielplatz-Nachmittag',weather:['sun','mixed'],day:true,items:[{id:'swing',room:60},{id:'slide',room:70},{id:'balloons',room:36},{id:'grandma',room:34,left:true}]},
    // Alltag, Stadt & Nachbarschaft (8)
    {id:'clusterBankPause',title:'Gemütliche Parkbank-Reihe',weather:['sun','mixed'],items:[{id:'benchBook',room:34},{id:'benchCrossword',room:38},{id:'benchKnit',room:36},{id:'benchNap',room:44}]},
    {id:'clusterFensterPutz',title:'Hausputz-Brigade',items:[{id:'fensterputzer',room:76},{id:'chimneySweep',room:40},{id:'bucket',room:32},{id:'trafficCone',room:32}]},
    {id:'clusterBuecherEcke',title:'Offener Bücherschrank',items:[{id:'buecherregal',room:38},{id:'benchBook',room:34},{id:'newspaper',room:44},{id:'kaffeeToGo',room:40,left:true}]},
    {id:'clusterGartenTag',title:'Garten-Bewässerung',weather:['sun','mixed'],seasons:['spring','summer'],items:[{id:'gardener',room:82},{id:'gartenschlauch',room:38},{id:'rasensprenger',room:66},{id:'flowerPot',room:32}]},
    {id:'clusterHeckenKunst',title:'Hecken-Kunstwerk',weather:['sun','mixed'],items:[{id:'heckeGiraffe',room:58},{id:'gardener',room:82},{id:'fotograf',room:38,left:true},{id:'blumenfahrrad',room:56}]},
    {id:'clusterTelefonKult',title:'Nostalgie-Ecke',items:[{id:'telefonzelle',room:32},{id:'telefonzelleUk',room:32},{id:'postbox',room:32},{id:'zeitungWinker',room:50,left:true}]},
    {id:'clusterSchaufenster',title:'Einkaufsbummel',items:[{id:'handyladen',room:62},{id:'schaufensterGucker',room:58},{id:'watchLook',room:38},{id:'kaffeeToGo',room:40,left:true}]},
    {id:'clusterHundeWiese',title:'Hundewiese',weather:['sun','mixed'],items:[{id:'hundStreicheln',room:58},{id:'selfieHund',room:50},{id:'dogTree',room:96},{id:'ballWay',room:32}]},
    // Natur, Tiere & Wetter-Spaß (8)
    {id:'clusterPinguinParty',title:'Pinguin-Paradies',weather:['winter'],seasons:['winter','christmas'],items:[{id:'penguins',room:76},{id:'pinguinRutsche',room:62},{id:'igloo',room:62},{id:'curling',room:94}]},
    {id:'clusterSchneeEngel',title:'Schneetag',weather:['winter'],seasons:['winter','christmas'],items:[{id:'schneeflockenFanger',room:52},{id:'snowman',room:34},{id:'sled',room:68},{id:'snowball',room:46,left:true}]},
    {id:'clusterMaulwurfGarten',title:'Maulwurf-Alarm',weather:['sun','mixed'],items:[{id:'maulwurfshuegel',room:38},{id:'mole',room:38},{id:'gardener',room:82,left:true},{id:'headScratch',room:34,left:true}]},
    {id:'clusterSchmetterling',title:'Blumenwiese',weather:['sun','mixed'],seasons:['spring','summer'],items:[{id:'butterflies',room:48},{id:'flowerSmell',room:36},{id:'blumenGiesserWeg',room:66},{id:'picnicBasket',room:32}]},
    {id:'clusterEntenTeich',title:'Ententeich',weather:['sun','mixed'],items:[{id:'fountain',room:60},{id:'duckFeed',room:74},{id:'rubberDuck',room:32},{id:'grandpa',room:36,left:true}]},
    {id:'clusterVogelscheuche',title:'Herbst-Acker',weather:['sun','mixed'],seasons:['autumn'],items:[{id:'scarecrow',room:46},{id:'pumpkin',room:32},{id:'chestnut',room:62},{id:'leafPile',room:34}]},
    {id:'clusterLaubSchlacht',title:'Laubbläser vs. Wind',weather:['sun','mixed'],seasons:['autumn'],items:[{id:'laubblaeser',room:74},{id:'leafPile',room:34},{id:'laubWind',room:68},{id:'headScratch',room:34,left:true}]},
    {id:'clusterRegenSpass',title:'Pfützen-Spaß',weather:['rain'],items:[{id:'puddleJump',room:42},{id:'umbrellaFlip',room:34},{id:'duckFeed',room:74},{id:'hydrant',room:32}]},
    // Kurioses, Humor & Fantasie (6)
    {id:'clusterBumerangGag',title:'Bumerang-Panne',weather:['sun','mixed'],items:[{id:'bumerang',room:50},{id:'bumerangHut',room:54},{id:'headScratch',room:34,left:true},{id:'fotograf',room:38,left:true}]},
    {id:'clusterKonfettiParty',title:'Konfetti-Empfang',items:[{id:'konfettiTor',room:70},{id:'ballonSchwebt',room:34},{id:'balloons',room:36},{id:'jubelFan',room:50,left:true}]},
    {id:'clusterProzession',title:'Feierlicher Umzug',items:[{id:'prozession',room:78},{id:'chorgruppe',room:86},{id:'bell',room:46},{id:'flowerPot',room:32}]},
    {id:'clusterWalkerTreff',title:'Nordic-Walking-Treff',items:[{id:'walkerGruppe',room:94},{id:'schuhBindenWeg',room:40},{id:'watchLook',room:38},{id:'yawnStretch',room:44}]},
    {id:'clusterMauerPause',title:'Chillen auf der Mauer',weather:['sun','mixed'],items:[{id:'wallDangle',room:38},{id:'cloudGazer',room:34},{id:'appleBite',room:36},{id:'cat',room:34}]},
    {id:'clusterLaternenAbend',title:'Laternen-Abend',seasons:['autumn'],items:[{id:'laternenzug',room:58},{id:'kuerbisLaterne',room:32},{id:'owl',room:40},{id:'lamp',room:62}]},
    // Essen, Technik & Reise (6)
    {id:'clusterZeltPlatz',title:'Camping-Abend',weather:['sun','mixed'],seasons:['summer'],items:[{id:'tent',room:88},{id:'grill',room:36},{id:'backpack',room:32},{id:'benchGuitar',room:42}]},
    {id:'clusterTankeBox',title:'Boxenstopp',items:[{id:'gasstation',room:138},{id:'workshop',room:98},{id:'toolbox',room:32},{id:'trafficCone',room:32}]},
    {id:'clusterRecyclingHof',title:'Wertstoffhof',items:[{id:'recycling',room:148},{id:'bin',room:32},{id:'kartonStapel',room:32},{id:'gabelstapler',room:66}]},
    {id:'clusterKuehlPause',title:'Abkühlung im Sommer',weather:['sun'],seasons:['summer'],items:[{id:'fountainTrough',room:66},{id:'elefantWasser',room:82},{id:'iceLick',room:34},{id:'sunBask',room:38}]},
    {id:'clusterSchornstein',title:'Glücksbringer & Feuerwehr',items:[{id:'chimneySweep',room:40},{id:'firehouse',room:120},{id:'hydrant',room:32},{id:'thumbsUp',room:46,left:true}]},
    {id:'clusterSilvesterNacht',title:'Silvester-Countdown',seasons:['newyear'],items:[{id:'silvesterRakete',room:34},{id:'konfettiTor',room:70},{id:'jubelFan',room:50,left:true},{id:'clap',room:42,left:true}]}
  ];
  // Recurring sidekicks that pop up twice in the same run (~3-4 km apart) as a friendly running gag.
  const RUNNING_GAGS=[
    {id:'juggler',title:'Der Jongleur'},
    {id:'airGuitar',title:'Der Luftgitarrist'},
    {id:'balloons',title:'Der Ballon-Fan'},
    {id:'dogTree',title:'Der neugierige Hund'},
    {id:'blitzerGag',title:'Der Blitzer'},
    {id:'eiswagen',title:'Der Eiswagen',weather:['sun','mixed']},
    {id:'blumenfahrrad',title:'Das Blumenfahrrad',weather:['sun','mixed']},
    {id:'cat',title:'Die neugierige Katze'}
  ];
  const runningGag=(weather,rnd)=>{
    const list=RUNNING_GAGS.filter(g=>!g.weather||g.weather.includes(weather));
    return list.length?list[Math.floor(rnd()*list.length)]:null;
  };
  // Shuffles a cluster and gives every motif its place, so that nothing overlaps in any order. Whoever looks to the left turns round in the first place, where nobody stands on the left.
  const arrange=(items,rnd)=>{
    const groups=[];
    for(const it of items)it.keep&&groups.length?groups.at(-1).push(it):groups.push([it]);
    for(let i=groups.length;i-->1;){const j=Math.floor(rnd()*(i+1));[groups[i],groups[j]]=[groups[j],groups[i]]}
    let at=0;
    return groups.flat().map((it,i,all)=>{
      if(i)at+=(all[i-1].room+it.room)/2+8;
      return {...it,dx:at,left:!!it.left&&i>0};
    });
  };
  const cluster=(weather,night,season,canUse,rnd)=>{
    const pool=[];
    for(const c of CLUSTERS){
      if(c.weather&&!c.weather.includes(weather))continue;
      if(c.day&&night)continue;
      if(!canUse(c.id))continue;
      const active=c.items.filter(it=>canUse(it.id));
      if(active.length<2)continue;
      const entry={...c,active};
      pool.push(entry);
      if(c.seasons?.includes(season)){pool.push(entry);pool.push(entry)}
    }
    return pool.length?pool[Math.floor(rnd()*pool.length)]:null;
  };
  const pick=(kind,weather,choose)=>{
    const list=(THROW[kind]||[]).filter(c=>!c.weather||c.weather.includes(weather));
    return list.length?choose('combo_'+kind,list):null;
  };
  const regional=(lands,pool,rnd)=>{
    const hits=[...new Set(lands.flatMap(land=>THEMES[land]||[]))].filter(name=>pool.includes(name));
    return hits.length?hits[Math.floor(rnd()*hits.length)]:null;
  };
  const all=()=>Object.entries(THROW).flatMap(([kind,list])=>list.map(c=>({kind,...c,svg:STORY_THINGS[c.id]})));
  return {THROW,THEMES,REACT,CLUSTERS,RUNNING_GAGS,seasonOf,cluster,runningGag,arrange,react,pick,regional,all};
})();
// A silent story. A figure prepares, runs ten kilometres, stops here and there and goes home to bed.
// Every round is put together anew. What happens belongs to its part of the day: before the run, on the way or after it.
// strip: the button the story plays in, a click stops it and goes on. watch: an element with two children for distance and time, optional.
// start: what the figure is made of at the beginning, optional. Without it the figure runs in from the left and leaves to the right.
//   mark is the svg on the page with a viewBox of 100 by 100, strokes are its five lines in the order of LIMBS, dot is its head, weight and radius are their sizes.
// units and language are asked again and again, so they may change on the way. label names the button.
function strichlauf({strip,watch,start,units=()=>'km',language=()=>document.documentElement.lang||'de',label=playing=>playing?'Geschichte anhalten':'Geschichte weitererzählen',calm=matchMedia('(prefers-reduced-motion: reduce)').matches,date=()=>new Date(),mood:wantedMood=()=>'',sky:extraSky=0,foreground:extraFront=0,theme:wantedTheme=()=>null}){
  const logo=start?.mark;
  const currentSeason=()=>typeof COMBOS!=='undefined'?COMBOS.seasonOf(typeof date==='function'?date():date):'summer';
  const activeTheme=()=>(typeof wantedTheme==='function'?wantedTheme():wantedTheme)||null;
  const FICTIONAL=new Set(['alien','ufo','ritterDrache','einhorn','nessie','yeti','fliegenderTeppich','roboter','roboterNachmacher','ghost','ghosts','haunted','clusterSciFiTreff','clusterMaerchenWelt'].map(s=>s.toLowerCase()));
  const isFictional=id=>FICTIONAL.has(String(id||'').toLowerCase());
  const SKY_EXTRA=Math.max(0,Number(extraSky)||0),FRONT_EXTRA=Math.max(0,Number(extraFront)||0);
  // The colours have names, so that night can fall. By day everything is as in figures.js.
  const COLOURS={'#20242f':['ink','#eef0ff'],white:['paper','#1c2242'],'#3a45d6':['blue','#97a0ff'],'#d6006e':['pink','#ff5fa8'],'#dfe2ea':['far','#3c456f'],'#c3c7d0':['way','#7780a8'],'#cfd8f7':['water','#2c3a7a']};
  const tint=e=>{
    for(const key of ['fill','stroke']){const colour=COLOURS[e.getAttribute(key)];if(colour)e.style[key]=`var(--${colour[0]},${e.getAttribute(key)})`}
    return e;
  };
  const piece=(name,attributes)=>tint(svgPart(name,attributes));
  // Only our own drawings from src/motive are read here.
  const draw=(html,target)=>{
    const parts=document.importNode(new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">'+html+'</svg>','image/svg+xml').documentElement,true);
    for(const e of parts.querySelectorAll('[class]')){
      const [fill,stroke,width]=FIGURE_LOOK[e.getAttribute('class')];
      for(const [key,value] of Object.entries({fill,stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'}))if(!e.hasAttribute(key))e.setAttribute(key,value);
      e.removeAttribute('class');
    }
    target.replaceChildren(...parts.childNodes);
    target.querySelectorAll('[fill],[stroke]').forEach(tint);
    // Everything that moves within, found once.
    target.moving=[...target.querySelectorAll('[data-do]')].map(e=>[e,e.dataset.do,e.dataset]);
    return target;
  };
  const line=(color,width)=>piece('path',{fill:'none',stroke:color,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'});
  const points=pose=>pose.split(' ').map(p=>p.split(',').map(Number));
  const FIGS=Object.fromEntries(Object.entries(STORY_FIGURES).map(([name,f])=>[name,{floor:'',air:'',...f,name,keys:f.poses.map(points)}]));
  const poseAt=(f,t)=>{
    const n=f.keys.length,at=t%f.time/f.time*n,i=Math.floor(at),part=at-i,s=n>2?part:(1-Math.cos(part*Math.PI))/2;
    return f.keys[i].map((p,k)=>p.map((v,d)=>v+(f.keys[(i+1)%n][k][d]-v)*s));
  };
  // Torso, two legs, two arms. A pose has the joints in the order of figures.js.
  const LIMBS=[[1,2],[2,7,8],[2,9,10],[1,3,4],[1,5,6]];
  const strokes=lines=>lines.map(l=>'M'+l.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')).join('');
  const bodyPath=joints=>strokes(LIMBS.map(l=>l.map(i=>joints[i])));
  const smooth_=(t,a,b)=>{const q=Math.max(0,Math.min(1,(t-a)/(b-a)));return q*q*(3-2*q)};
  // Where each of the three cups stands after every swap.
  const SHUFFLE=[[0,1,2]];
  for(let i=0;i<6;i++){const [a,b]=[[0,1],[1,2],[0,2]][i%3];SHUFFLE.push(SHUFFLE[i].map(k=>k===a?b:k===b?a:k))}
  const ALONG={};
  const animate=(target,joints,t)=>{
    for(const [e,what,d] of target.moving||[]){
      const p=+d.p||0;
      if(what==='follow'){const [x,y]=(d.from||'0,0').split(','),j=joints[d.j];e.setAttribute('transform',`translate(${(j[0]-x).toFixed(1)} ${(j[1]-y).toFixed(1)})`)}
      else if(what==='pulse'){const q=(t/1500-p+1)%1;e.style.opacity=q<.5?1-q*1.4:.15}
      else if(what==='fall'){const slow=d.slow?3:1,q=(t/(900*slow)+p)%1;e.setAttribute('transform',`translate(${(-q*(d.slow?4:14)).toFixed(1)} ${(q*46).toFixed(1)})`);e.style.opacity=Math.min(1,(1-q)*4,q*6)}
      else if(what==='spin')e.setAttribute('transform',`translate(${d.x} ${d.y}) rotate(${(t*3.42/d.r%360).toFixed(1)})`);
      else if(what==='bob')e.setAttribute('transform',`translate(0 ${(-Math.abs(Math.sin(t/160))*2).toFixed(1)})`);
      else if(what==='tail')e.setAttribute('transform',`rotate(${(9*Math.sin(4*Math.PI*t/d.t)).toFixed(1)} -4 -1.5)`);
      else if(what==='drift')e.setAttribute('transform',`translate(${(6*Math.sin(t/1500)).toFixed(1)} 0)`);
      else if(what==='toss'){const q=t/1700%2,there=q<1?q:2-q,up=4*(q%1)*(1-q%1);e.setAttribute('transform',`translate(${(d.w*there).toFixed(1)} ${(-d.h*up).toFixed(1)})`)}
      // Table tennis: over the net, once onto the other half of the table, up to the bat, and back again.
      else if(what==='rally'){
        const q=t/850%2,back=q>=1,u=q%1,first=u<.7,v=first?u/.7:(u-.7)/.3,x=first?-27+41*v:14+13*v,y=first?-23+6.4*v-26*v*(1-v):-16.6-6.4*v-9*v*(1-v);
        e.setAttribute('transform',`translate(${(back?-x:x).toFixed(1)} ${y.toFixed(1)})`);
      }
      // Shoots in from above, brakes, hovers and lifts a sheep a little, puts it down again and is gone.
      else if(what==='ship'){
        const come=1-(1-Math.min(1,t/900))**3,leave=Math.max(0,(t-3300)/1100)**2,wait=come*(1-Math.min(1,leave));
        e.setAttribute('transform',`translate(${(300*(1-come)+520*leave+5*wait*Math.sin(t/420)).toFixed(1)} ${(-80*(1-come)-46*leave+1.5*wait*Math.sin(t/260)).toFixed(1)}) rotate(${(-16*(1-come)+Math.min(16,60*leave)).toFixed(1)} 0 -43)`);
      }
      else if(what==='beam')e.style.opacity=Math.max(0,Math.min(1,(t-900)/250,(3250-t)/250)).toFixed(2);
      else if(what==='lifted')e.setAttribute('transform',`translate(0 ${(-13*smooth((t-1150)/700)*smooth((3050-t)/700)).toFixed(1)}) rotate(${(7*Math.sin(t/260)*smooth((t-1150)/700)*smooth((3050-t)/700)).toFixed(1)} 0 -8)`);
      // Thrown out of the wardrobe in an arc, and there it lies.
      // Into the washing machine and round and round in there.
      // A start with the big booster: both rise, part, the ship flies on and the booster comes back to its tower.
      else if(what==='stack'){
        const rise=25*smooth_(t,1200,5200)**1.6;let x=0,y=-rise,turn=0;
        if(d.part==='ship'&&t>5200){const q=(t-5200)/3400;x=60*q*q;y-=6*q+44*q*q;turn=Math.min(42,46*q)}
        if(d.part==='booster'&&t>5200){const q=Math.min(1,(t-5200)/4800),back=q*q*(3-2*q);x=-16*Math.sin(q*Math.PI);y=-25*(1-back)-5*Math.sin(Math.min(1,q*3)*Math.PI);turn=-46*Math.sin(Math.min(1,q*1.25)*Math.PI);y-=9*back}
        e.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)} 0 ${d.part==='ship'?-22:-9})`);
      }
      // The arms of the tower open for the start and close round what comes back.
      else if(what==='arms'){const q=d.part==='ship'?smooth_(t,4300,5300):Math.max(1-smooth_(t,300,1100),smooth_(t,9000,10000));e.setAttribute('transform',`translate(13 0) scale(${(.3+.7*q).toFixed(2)} 1)`)}
      // Later the ship comes back: flat through the air, upright at the last moment, and caught high in the tower arms.
      else if(what==='return'){
        const q=Math.min(1,t/5200),fall=q*(2-q),up_=smooth_(t,2500,4200),x=-70*(1-smooth_(t,0,4400)),y=-62*(1-fall)-22*smooth_(t,3600,5200);
        e.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(78*(1-up_)).toFixed(1)} 0 -9)`);
      }
      // The yo-yo goes down its string and comes up again.
      else if(what==='yoyo'){const y=1+19*Math.abs(Math.sin(t/900*Math.PI));e.setAttribute('transform',d.part==='string'?`scale(1 ${y.toFixed(2)})`:`translate(0 ${(y+3).toFixed(1)})`)}
      // Six swaps, then one cup is lifted. The pea is below it.
      else if(what==='cups'){
        const q=Math.min(6,t%4400/480),i=Math.min(5,Math.floor(q)),u=smooth(q-i),[a,b]=[SHUFFLE[i][d.n],SHUFFLE[i+1][d.n]],up_=+d.n===2?smooth((t%4400-3100)/250)*smooth((4250-t%4400)/250):0;
        e.setAttribute('transform',`translate(${((a+(b-a)*u-1)*11.5).toFixed(1)} ${(-9*up_-(a<b?3*Math.sin(u*Math.PI):0)).toFixed(1)})`);
      }
      else if(what==='pea'){e.setAttribute('transform','translate(11.5 0)');e.style.opacity=t%4400>3100&&t%4400<4250?1:0}
      else if(what==='blaze')e.setAttribute('transform',`translate(${d.x} ${d.y}) scale(${(1+.09*Math.sin(t/110+p)).toFixed(2)} ${(1+.16*Math.sin(t/83+p)).toFixed(2)}) translate(${-d.x} ${-d.y})`);
      // Lifts the axe slowly and lets it come down fast.
      else if(what==='chop'){const q=t/1500%1;e.setAttribute('transform',`rotate(${(q<.75?105*smooth(q/.75):105*(1-smooth((q-.75)/.12))).toFixed(1)})`)}
      else if(what==='buzz')e.setAttribute('transform',`translate(${(4*Math.sin(t/170+p)).toFixed(1)} ${(3*Math.sin(t/110+p*2)).toFixed(1)})`);
      // From one point of its path to the next, over and over. It appears at the first and is gone after the last.
      else if(what==='along'){
        const keys=ALONG[d.path]||=d.path.split('|').map(k=>k.split(' ').map(Number)),at=t%d.t,i=keys.findLastIndex(k=>k[0]<=at),[a,b]=[keys[i],keys[i+1]];
        e.style.opacity=a&&b?1:0;
        if(a&&b){const q=(at-a[0])/(b[0]-a[0]),[x,y,turn]=[1,2,3].map(k=>(a[k]+(b[k]-a[k])*q).toFixed(1));e.setAttribute('transform',`translate(${x} ${y}) rotate(${turn})`)}
      }
      else if(what==='phase')e.style.opacity=t%d.t>=d.a&&t%d.t<d.b?1:0;
      else if(what==='sink'){const at=t%d.t,q=at>=d.a?Math.min(1,(at-d.a)/650):0;e.setAttribute('transform',`translate(0 ${(q*13).toFixed(1)}) rotate(${(q*18).toFixed(1)})`)}
      else if(what==='wobble'){const at=t%d.t,q=at>=d.a&&at<d.b?Math.sin((at-d.a)/45)*(1-(at-d.a)/(d.b-d.a)):0;e.setAttribute('transform',`rotate(${(q*9).toFixed(1)})`)}
      // The pole goes through both hands and down to the ground. It is let go as soon as they part.
      else if(what==='pole'){
        const [x,y]=joints[4],[u,v]=joints[6],far=Math.hypot(u-x,v-y)||1,long=v>y?Math.min(52,-y*far/(v-y)):48;
        e.style.opacity=far<13&&(v>y||y>-35)?1:0;e.setAttribute('d',`M${x.toFixed(1)} ${y.toFixed(1)}L${(x+(u-x)/far*long).toFixed(1)} ${(y+(v-y)/far*long).toFixed(1)}`);
      }
      else if(what==='nod')e.setAttribute('transform',`translate(${(-1.5+1.5*Math.sin(t/900)).toFixed(1)} 0)`);
      // Up in an arc and down onto the ground. There the piece stays.
      else if(what==='shard'){const u=Math.min(1,t/800);e.style.opacity=t>0?1:0;e.setAttribute('transform',`translate(${(d.x*u).toFixed(1)} ${(-20+19*u*u+4*u*(1-u)*(+d.y+10)).toFixed(1)}) rotate(${(d.r*u).toFixed(0)})`)}
      // Over the bridge from one end to the other.
      else if(what==='cross'){const q=t/5200%1.6;e.style.opacity=Math.max(0,Math.min(1,q*9,(1-q)*9)).toFixed(2);e.setAttribute('transform',`translate(${(-d.w+2*d.w*Math.min(1,q)).toFixed(1)} 0)`)}
      // From its place over to whoever gets dressed. What does not please flies back.
      else if(what==='fetch'){
        const there=smooth((t-p)/500)*(d.back?1-smooth((t-p-900)/500):1),x=-36,y=d.low?-3:-22,gone=!d.back&&t>p+(d.low?900:480);
        e.style.opacity=gone?0:1;e.setAttribute('transform',`translate(${(+d.x+(x-d.x)*there).toFixed(1)} ${(+d.y+(y-d.y)*there-44*there*(1-there)).toFixed(1)}) rotate(${(360*there*(d.low?0:1)).toFixed(0)})`);
      }
      else if(what==='relight')e.style.opacity=t>2700&&t<5250?.7+.3*Math.sin(t/35):0;
      else if(what==='flame'){const on=d.part==='ship'?t>5350:t>900&&t<5200||t>8300&&t<10050;e.style.opacity=on?.7+.3*Math.sin(t/35):0}
      else if(what==='smoke'){const q=Math.max(smooth_(t,700,2600)*(1-smooth_(t,3800,6500)),.6*smooth_(t,9000,9900)*(1-smooth_(t,10300,12000)));e.style.opacity=q.toFixed(2);e.setAttribute('transform',`scale(${(.4+.6*q).toFixed(2)})`)}
      else if(what==='flicker')e.setAttribute('transform',`translate(51 -36) scale(${(1+.12*Math.sin(t/90)).toFixed(2)} ${(1+.2*Math.sin(t/70)).toFixed(2)}) translate(-51 36)`);
      else if(what==='during')e.style.opacity=t>+d.a&&t<+d.b?1:0;
      else if(what==='stuff'){const u=(t-p)/650;e.style.opacity=u>0&&u<1?1:0;e.setAttribute('transform',`translate(${(-36+36*u).toFixed(1)} ${(-24+8*u-66*u*(1-u)).toFixed(1)}) rotate(${(300*u).toFixed(0)}) scale(${(1-.35*u).toFixed(2)})`)}
      else if(what==='tumble'){const q=Math.max(0,Math.min(1,(t-2300)/3000));e.style.opacity=t>900&&t<5500?1:0;e.setAttribute('transform',`translate(0 -15) rotate(${(2160*q*q*(3-2*q)).toFixed(0)})`)}
      else if(what==='fling'){const u=Math.max(0,Math.min(1,(t-p)/750));e.style.opacity=u?1:0;e.setAttribute('transform',`translate(${(d.x*u).toFixed(1)} ${(-24+18*u-88*u*(1-u)).toFixed(1)}) rotate(${(400*u).toFixed(0)})`)}
      // Too fast to be seen turning: the blades only get shorter and longer.
      else if(what==='rotor'){const x=+d.x||5;e.setAttribute('transform',`translate(${x} 0) scale(${(.35+.65*Math.abs(Math.cos(t/38))).toFixed(2)} 1) translate(${-x} 0)`)}
      // The disc flies over, is held for a while and comes back. The other one does the same half a round later.
      else if(what==='disc'){
        const T=5200,AIR=1400,q=t%T,here=poseAt(FIGS.frisbee,q)[4],there=poseAt(FIGS.frisbee,(q+T/2)%T)[4],far=[d.w-there[0],there[1]];
        const s=q<AIR?q/AIR:q<T/2?1:q<T/2+AIR?1-(q-T/2)/AIR:0;
        e.setAttribute('transform',`translate(${(here[0]+(far[0]-here[0])*s).toFixed(1)} ${(here[1]+(far[1]-here[1])*s-28*s*(1-s)).toFixed(1)})`);
      }
      // To and fro in the half-pipe.
      else if(what==='pipe')e.setAttribute('transform',`rotate(${(56*Math.cos(t/520)).toFixed(1)} 0 ${-d.r})`);
      // The train comes from far away and goes far away.
      else if(what==='ride')e.setAttribute('transform',`translate(${(d.w*((t/6500)%1)).toFixed(1)} 0)`);
      // Waiting on the tower, a dive head first, gone below the water.
      else if(what==='dive'){const q=Math.max(0,Math.min(1,(t%5200-1900)/900));e.setAttribute('transform',`translate(${(d.w*q).toFixed(1)} ${(d.h*q*(1.9*q-.9)).toFixed(1)}) rotate(${(180*smooth(q/.7)).toFixed(0)} -24 -43)`);e.style.opacity=q<.97?Math.min(1,t%5200/500):0}
      else if(what==='drop'){const q=(t%5200-2620)/950;e.style.opacity=q>0&&q<1?1:0;e.setAttribute('transform',`translate(${(9+d.x*q).toFixed(1)} ${(-8-4*d.h*q*(1-q)).toFixed(1)})`)}
      else if(what==='splash'){const q=(t%5200-2620)/600;e.style.opacity=q>0&&q<1?1-q:0}
      else if(what==='tilt')e.setAttribute('transform',`rotate(${(40*Math.cos(2*Math.PI*t/d.t)).toFixed(1)})`);
      else if(what==='spill')e.style.opacity=Math.max(0,d.s*Math.cos(2*Math.PI*t/620)*1.4-.3);
      else if(what==='roll'){const q=t%d.t/d.t,inRoll=q>.35&&q<.65,u=inRoll?(q-.35)/.3:0,y=-38+(inRoll?4*Math.sin(u*Math.PI*2):0),s=inRoll?Math.cos(u*Math.PI*2):1;e.setAttribute('transform',`translate(0 ${y.toFixed(1)}) scale(1 ${(Math.abs(s)<.15?(s<0?-.15:.15):s).toFixed(2)})`)}
      else if(what==='acroShow'){const q=t%d.t/d.t;let x=0,y=-34,rot=0,sy=1;if(q>.18&&q<.42){const a=(q-.18)/.24*Math.PI*2;x=11*Math.sin(a);y=-45+11*Math.cos(a);rot=-a*180/Math.PI}else if(q>.66&&q<.86){const u=(q-.66)/.2;y=-34+4*Math.sin(u*Math.PI*2);sy=Math.cos(u*Math.PI*2);if(Math.abs(sy)<.15)sy=sy<0?-.15:.15}e.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(1 ${sy.toFixed(2)})`)}
      else if(what==='kickArc'){const u=Math.min(1,t/620);e.setAttribute('transform',`translate(${(u*38).toFixed(1)} ${(-32*u*(1-u)).toFixed(1)}) rotate(${(u*360).toFixed(0)} 0 -3.5)`)}
    }
  };
  // ---- What the motifs say about themselves ----
  // In alphabetical order, so that it does not matter in which order the files come.
  const {LINES,BEFORE,RUN,AFTER,REGIONS,WARM,WINTER,STREETS}=REGIE,NAMES=Object.keys(STORY_RULES).sort();
  // Everybody with that rule: as a table with its value, or as a list. A number says how often somebody is in the bag.
  const table=rule=>Object.fromEntries(NAMES.filter(name=>STORY_RULES[name][rule]!==undefined).map(name=>[name,STORY_RULES[name][rule]]));
  const having=rule=>NAMES.flatMap(name=>Array(+STORY_RULES[name][rule]||0).fill(name));
  const PEOPLE={before:having('before'),run:having('people'),after:having('after')},SIGHTS=having('sights'),DARK=having('dark'),WIDE=having('wide'),DAYLIGHT=having('day');
  const NOTICE=having('notice'),LEAPS=having('leap'),JUMPS=having('jump'),VAULTS=having('vault'),DRONES=having('drone'),PRAMS=having('pram'),TEN=having('ten'),WEAR=having('wear'),HALTS=having('halt'),LITTER=having('litter'),RUNNERS=having('runner'),ON_FOOT=having('foot'),FACING=having('faces');
  const HALF=table('half'),PACE=table('walk'),DRIVE=table('drive'),ROAM=table('roam'),SKY=table('sky'),RUSH=table('rush'),OVER=table('over'),SPEED=table('speed'),BESIDE=table('beside'),LONG=table('ms');
  // The same seed tells the same story. From every bag everything comes once before anything comes again.
  let seed=0,bags=new Map();
  const random=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const pick=(bag,list)=>{
    let left=bags.get(bag);
    if(!left?.length){left=[...list];for(let i=left.length;i-->1;){const j=Math.floor(random()*(i+1));[left[i],left[j]]=[left[j],left[i]]}bags.set(bag,left)}
    return left.pop();
  };

  // Several different ones: four or five before the run, two or three after it.
  const some=(bag,list,least)=>{const all=new Set(),count=Math.min(new Set(list).size,least+Math.floor(random()*2));while(all.size<count)all.add(pick(bag,list));return [...all]};

  // ---- What may happen when ----
  // There is far more than one round shows, so that there is always something new to discover. Chance decides, but only within what belongs together: a cup needs a water station, whoever drank has to go some time later and then finds a tree, a bush or a toilet at once, and the satellites are looked for before the run only.
  const DEPTHS=[[.42],[1.42],[1.38,1.15,1.42],[.85,1.42],[1.42,.82,1.38],[.7,1.28],[.26],[.6,1.38],[1.4,.42],[.7,.3,.8],[.4,.8,.28],[1.35,.75,1.42],[.55,.9,.5,1.35],[1.32,.62,1.28,.4],[.34,.62,.3],[.62,1.42],[1.44,.72]],GENTLE=[[1.28],[1.22,.82],[.8,1.32],[1.18,.75,1.28],[.74,1.2],[.66,.95,.72]],SHORT_DEPTHS=[[.84],[1.18],[.86,1.16],[1.22,.85],[.78],[.66],[1.26],[1.36],[.76,1.32],[1.32,.74],[.82,.62],[1.28,.82]];
  // Every run has its weather from beginning to end, and only what belongs to it happens on the way.
  // Full-rain runs are rare; most wet moments are short passing showers in mixed weather.
  const WEATHER=['sun','rain','winter','mixed'],WEATHER_MIX=['sun','sun','sun','mixed','mixed','mixed','mixed','winter','winter','rain'];
  const UNFIT=Object.fromEntries(WEATHER.map(kind=>[kind,new Set(NAMES.filter(name=>!(STORY_RULES[name].weather||WEATHER).includes(kind)))]));
  // Chooses from the bag until it finds something that goes with the weather.
  const choose=(bag,list,weather)=>{let it;do it=pick(bag,list);while([it].flat().some(what=>UNFIT[weather].has(what)));return it};
  // From the first idea to the evening at home. Distance and pace vary with the run's mood.
  function round(){
    const weather=pick('weather',WEATHER_MIX),choice=(bag,list)=>choose(bag,list,weather),snowy=weather==='winter',fine=weather!=='rain'&&!snowy;
    const season=currentSeason();
    // Every run has its own character: leisurely, fast, chaotic (more mishaps/showers), or globetrotter.
    const forcedMood=typeof wantedMood==='function'?wantedMood():wantedMood;
    const mood=['genuss','tempo','pannen','welt'].includes(forcedMood)?forcedMood:pick('mood',['genuss','tempo','pannen','welt']);
    const goalKm=mood==='tempo'?7+Math.floor(random()*2):mood==='genuss'?11+Math.floor(random()*2):mood==='welt'?10+Math.floor(random()*2):10;
    const paceSec=mood==='tempo'?275+Math.floor(random()*30):mood==='genuss'?395+Math.floor(random()*45):mood==='welt'?335+Math.floor(random()*35):345+Math.floor(random()*35);
    const midCount=goalKm-3,lastIdx=goalKm-1;
    const themeNow=activeTheme();
    // Most runs begin and end quite ordinarily. Only now and then there is a famous gate, with the landscape that belongs to it.
    const famous=themeNow?.lands?.length?[]:LINES.filter(it=>(it.after||it.before)&&it.weather.includes(weather)),line=random()<(mood==='welt'?.36:.18)&&famous.length?pick('famous '+weather,famous):pick('lines',LINES.filter(it=>!it.after&&!it.before));
    let start=mood==='pannen'&&random()<.6?'forgotStart':pick('start',BEFORE.start),stopLate=random()<(mood==='pannen'?.7:.45);
    const light=pick('light',RUN.light).flatMap(what=>['LIGHT','GREEN'].includes(what)&&random()<.35?[what,'ZEBRA']:[what]);
    const snowEvent=snowy?pick('snow',RUN.snow):['FAR'];
    const effort=mood==='tempo'?pick('tempoEffort',['faster','jump']):pick('effort',['HILL','faster','jump','FAR']);
    const required=snowy?[light,snowEvent]:[light];
    const optional=[...(snowy?[]:[snowEvent]),effort==='HILL'?['HILL',...(random()<.5?['cheer']:[])]:effort==='FAR'?['FAR']:choice(effort,RUN[effort]),choice('photo',RUN.photo),choice('place',RUN.place)];
    while(required.length+optional.length<midCount-2)optional.push(random()<.5?choice('place',RUN.place):['FAR']);
    for(let i=optional.length;i-->1;){const j=Math.floor(random()*(i+1));[optional[i],optional[j]]=[optional[j],optional[i]]}
    const middle=[...required,...optional.slice(0,Math.max(0,midCount-2-required.length))];
    for(let i=middle.length;i-->1;){const j=Math.floor(random()*(i+1));[middle[i],middle[j]]=[middle[j],middle[i]]}
    // Water comes in the first half, what follows from it at least two kilometres later.
    const water=choice('water',RUN.water),at=Math.floor(random()*Math.max(1,Math.min(3,midCount-3)));
    middle.splice(at,0,water);
    const relief=water.includes('drink')?choice('relief',RUN.relief):choice('place',RUN.place);
    middle.splice(Math.min(middle.length,at+2+Math.floor(random()*2)),0,relief);
    const kilometres=[['FAR','RUN'],[...choice('easy',RUN.easy)],...middle.slice(0,midCount).map(what=>[...what]),['talk','GROUP']];
    const midIdx=Array.from({length:midCount},(_,k)=>k+2);
    // Watch mishaps are the signature gag: between 2 and 5 times per run (at start, after stops, or at finish).
    const watchGoal=mood==='pannen'?4+Math.floor(random()*2):mood==='genuss'?2+Math.floor(random()*2):2+Math.floor(random()*4);
    const mishaps=()=>kilometres.flat().filter(what=>what==='GAP').length+(start==='forgotStart'?1:0)+(stopLate?1:0);
    for(const what of kilometres.slice(2,lastIdx))if(mishaps()<watchGoal&&HALTS.includes(what.at(-1))&&!what.includes('STOP')&&random()<.65){what.push('STOP','GAP','forgotStart','RECORD')}
    // A chat makes forgetful, too.
    if(mishaps()<watchGoal&&random()<.65)kilometres[lastIdx]=['talk','STOP','GAP','forgotStart','RECORD','GROUP'];
    // Guarantee at least 2 watch mishaps per run.
    for(const what of kilometres.slice(2,lastIdx))if(mishaps()<2&&HALTS.includes(what.at(-1))&&!what.includes('STOP')){what.push('STOP','GAP','forgotStart','RECORD')}
    if(mishaps()<2&&!kilometres[lastIdx].includes('GAP'))kilometres[lastIdx]=['talk','STOP','GAP','forgotStart','RECORD','GROUP'];
    if(mishaps()<2)stopLate=true;
    if(mishaps()<2)start='forgotStart';
    // Hay to jump over on every run without snow, a ghost on many a run in the dark, and something else in the second half of every other kilometre.
    const hour=pick('hour',['day','morning','day','evening','morning','evening']),bright=2+Math.floor(random()*2),late=Math.min(lastIdx-1,Math.max(Math.ceil(goalKm*.68),goalKm-3)+Math.floor(random()*2)),spots=midIdx.filter(i=>kilometres[i+1][0]!=='urgent');
    const add=(i,what)=>{kilometres[i].push('HALF',...what);spots.splice(spots.indexOf(i),1)};
    if(!snowy&&!kilometres.flat().includes('bales')&&spots.length)add(spots[Math.floor(random()*spots.length)],['bales']);
    if(!snowy&&random()<.6&&spots.length)add(spots[Math.floor(random()*spots.length)],[pick('ten',TEN)]);
    if(hour==='evening'&&!themeNow?.realistic&&spots.includes(lastIdx-1)&&random()<.75)add(lastIdx-1,['haunted']);
    const extraPool=mood==='genuss'?RUN.extra.filter(it=>['SPAETI','BAKERY','SNACK','GELATO','FLOWERS','SIGNPOST','CHURCH','BRIDGE','PHONEBOOTH','HIGHFIVE','SOCCERKICK','GYMJOIN','phone','withDog','wave'].includes(it[0])):mood==='tempo'?RUN.extra.filter(it=>['LEAP','log','barrier','HILL','FAR','drone','chased','UNDERPASS','DIP','PANE','PANEROLL'].includes(it[0])):RUN.extra;
    for(const i of [...spots]){let what,n=0;do what=choice('extra_'+mood,extraPool.length?extraPool:RUN.extra);while(kilometres.flat().some(it=>it!=='FAR'&&it!=='HILL'&&what.includes(it))&&n++<20);if(n<20)add(i,what)}
    // Puddles where it rains all day, and 1-2 short passing showers in mixed weather.
    const dry=midIdx.filter(i=>!kilometres[i].includes('TUNNEL')&&kilometres[i+1][0]!=='urgent');
    const wetter=()=>kilometres[dry.splice(Math.floor(random()*dry.length),1)[0]];
    if(weather==='rain')for(let i=0;i<2&&dry.length;i++)wetter().push('puddle');
    else if(weather==='mixed'&&random()<.85&&dry.length){
      if(!kilometres.flat().includes('rain'))wetter().push('rain','puddle');
      if(random()<.4&&dry.length)wetter().push('rain');
    }
    const broad=midIdx.filter(i=>kilometres[i+1][0]!=='urgent').sort((a,b)=>a*7%5-b*7%5);broad.splice(0,Math.floor(random()*Math.max(1,broad.length-1)));broad.length=Math.min(2,broad.length);
    // The longer it takes, the more there is to see. Nobody stands around where somebody is in a hurry.
    const halfKm=Math.floor(goalKm/2);
    const about=i=>i<2||kilometres[i+1]?.[0]==='urgent'?[]:broad.includes(i)?i<halfKm?['WIDE']:['PEOPLE','WIDE']:i<halfKm?[i%2?'PEOPLE':'SIGHT']:['PEOPLE','SIGHT'];
    // Whatever the watch has missed is put right at the computer in the evening.
    const missed=start==='forgotStart'||kilometres.some(what=>what.includes('GAP'))||stopLate;
    // On every run, for the sheer joy of it: cartwheels, and somewhere else a somersault or a handstand.
    // Not where a stop has already taken its time.
    const heavy=i=>kilometres[i].filter(what=>['STOP','BARRIER','drink','urgent'].includes(what)).length+(kilometres[i+1]?.[0]==='urgent'?1:0);
    const easy=midIdx.slice(0,Math.max(3,midIdx.length-1)).map(i=>[heavy(i)+random()*.9,i]).sort((a,b)=>a[0]-b[0]).map(it=>it[1]),flip=random()<.5?1:0,wheel=easy[flip],trick=easy[1-flip],joy=pick('joy',['somersault','handstand','twirl']);
    // No child sells lemonade in the dark.
    kilometres.forEach((what,i)=>{const at=what.indexOf('LEMONADE');if(at>=0&&(hour==='evening'&&i>=late||hour==='morning'&&i<bright))what.splice(at,2,'SIGNPOST','map')});
    // One or two of the stones are not only passed, each in another way.
    const vaults=easy.slice(2).filter(i=>kilometres[i+1]?.[0]!=='urgent').slice(0,1+Math.floor(random()*2));
    // Coffee either before the start or at the finish.
    const early=random()<.5;
    // At least half the run winds organically forward and backward in 3D depth (mixing small gentle bends with deeper sweeps).
    const windPool=midIdx.filter(i=>i>=2&&kilometres[i+1]?.[0]!=='urgent'&&!kilometres[i].includes('FAR'));
    for(let i=windPool.length;i-->1;){const j=Math.floor(random()*(i+1));[windPool[i],windPool[j]]=[windPool[j],windPool[i]]}
    const winds=new Set(windPool.slice(0,Math.min(windPool.length,Math.max(4,Math.ceil(goalKm*.55)))));
    if(!winds.size)winds.add(midIdx.find(i=>!kilometres[i].includes('FAR'))??3);
    // Now and then the run begins before sunrise (waking up in bed), or it gets dark towards the end (optionally heading to bed).
    const firstPlan=pick('plan',BEFORE.plan),homeEnd=season==='newyear'&&AFTER.home.includes('toastGlass')&&random()<.55?'toastGlass':hour==='evening'&&random()<.5?'bed':pick('home',AFTER.home);
    // At the finish: 1 brief celebration, optional single quick stretch, 1 of 3 showers (curtain / open / garden), then straight home to fix the track & relax.
    const showerKind=fine&&random()<.35?'showerGarden':random()<.5?'showerOpen':'shower';
    return Object.assign([
      ...(hour==='morning'?['NIGHT',...(random()<.65&&firstPlan!=='alarmClock'?['alarmClock']:[])]:[]),firstPlan,...(early?['COFFEE']:[]),...(random()<.8?[choice('wear',WEAR)]:[]),...(random()<.4?['SHOES']:[]),...(random()<.6?['load']:[]),...some('warm',BEFORE.warm,3),pick('strong',BEFORE.strong),
      ...(start==='forgotStart'?['START','PEOPLE','forgotStart','RECORD']:[start,'START','RECORD']),{sun:'SUN',rain:'WET',winter:'SNOW',mixed:'RUN'}[weather],
      ...kilometres.flatMap((what,i)=>[...(hour==='evening'&&i===late?['NIGHT']:hour==='morning'&&i===bright?['DAY']:[]),...what,...(i<lastIdx?['STONE']:[]),...(vaults.includes(i)?['VAULT']:[]),...(i===wheel?['cartwheel']:i===trick?[joy]:[]),...(winds.has(i)&&kilometres[i+1]?.[0]!=='urgent'&&!what.includes('FAR')?['FAR']:[]),...about(i)]),'LAST','CROWD','sprint',
      ...(stopLate?['FINISH',...pick('finish',AFTER.finish),'forgotStop','STOP']:['FINISH','STOP',...pick('finish',AFTER.finish)]),...(random()<.35?[pick('cool',AFTER.cool)]:[]),
      // One of three showers, 1 brief post-run refresh, then straight home or outside to fix the track & unwind.
      showerKind,...(!early?['COFFEE']:choice('rest',AFTER.rest)),...(!fine||hour==='evening'||random()<.55?['house',...(random()<.35?['kiss']:[]),...(random()<.25?['LAUNDRY']:[]),...(missed?['draw']:[]),homeEnd]:[...(missed?['draw']:[]),...choice('outside',AFTER.outside)]),'END'
    ].filter((what,i,all)=>what!==all[i-1]).map(what=>what==='forgotStart'?pick('notice',NOTICE):what==='drone'?pick('drones',DRONES):what==='pram'?pick('prams',PRAMS):what),{line,mood,goalKm,paceSec,season});
  }

  // ---- The stage ----
  // One unit is a little more than a pixel. The hero stays at the same place, the world passes.
  const BASE_SCALE=1.05,BASE_HEIGHT=71,VIEW_TOP=-60.5-SKY_EXTRA,VIEW_HEIGHT=BASE_HEIGHT/BASE_SCALE+SKY_EXTRA+FRONT_EXTRA,GROUND=2.6,RISE=66;
  let SCALE=BASE_SCALE,HEIGHT=BASE_HEIGHT,width=600,heroX=250;
  const svg=piece('svg',{'aria-hidden':'true'}),clip=piece('clipPath',{id:'strichlaufFloor'}),world=piece('g',{'clip-path':'url(#strichlaufFloor)'}),ground=piece('path',{fill:'#c3c7d0'}),recorded=piece('g',{}),missing=piece('path',{class:'missed',fill:'#d6006e'}),tipDot=piece('circle',{r:4.2,fill:'#d6006e'});
  const stage=piece('g',{'clip-path':'url(#strichlaufFloor)'}),hero=piece('g',{}),effects=piece('g',{}),body=line('#20242f',3.6),head=piece('circle',{r:5,fill:'#d6006e'});
  const clipRect=piece('rect',{x:-50,y:-90-SKY_EXTRA,width:4000,height:92.6+SKY_EXTRA+FRONT_EXTRA});
  clip.append(clipRect);
  hero.append(body,head,effects);stage.append(hero);
  // In front of the hero: a bush to sit behind, a hill to run through.
  const land=piece('g',{});
  world.append(land);
  const front=piece('g',{'clip-path':'url(#strichlaufFloor)'});
  const flakes=piece('g',{opacity:0,fill:'#8fa3d8'});
  for(let i=0;i<46;i++)flakes.append(piece('circle',{r:1+i%3*.35}));
  const drops=piece('path',{opacity:0,stroke:'#6f86dd','stroke-width':1.5,'stroke-linecap':'round',fill:'none'});
  const dark=piece('rect',{x:-50,y:-90-SKY_EXTRA,width:4000,height:140+SKY_EXTRA+FRONT_EXTRA,fill:'white',opacity:0}),stars=piece('g',{opacity:0,fill:'#f2c230'}),beam=svgPart('path',{fill:'#ffe873',d:'M4-1 74-17V21Z',opacity:0});
  for(let i=0;i<40;i++)stars.append(piece('circle',{cx:i*61.8%1240,cy:-57-SKY_EXTRA+i*23.7%(34+SKY_EXTRA),r:.6+i%3*.3}));
  hero.prepend(beam);
  // A woolly hat in winter, a cap in the sun.
  const hats=piece('g',{opacity:0}),wool=draw('<path d="M-5.6-1Q-5.8-7.4 0-7.6T5.6-1Z" fill="#3640d6"/><path d="M-5.8-1.2H5.8" stroke="white" stroke-width="2.4" stroke-linecap="round"/><circle cx="0" cy="-9" r="2.2" fill="white" stroke="#3640d6" stroke-width="1"/>',piece('g',{})),cap=draw('<path d="M-5.2-1.4Q-5.4-6.8 0-6.8T5.2-1.4H10.5" fill="#f2c230" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"/>',piece('g',{}));
  hats.append(wool,cap);hero.append(hats);
  const sun=draw('<circle r="7" fill="#f8d45c"/><path d="M0-11V-14M0 11V14M11 0H14M-11 0H-14M7.8-7.8 9.9-9.900M-7.8 7.8-9.9 9.9M7.8 7.8 9.9 9.9M-7.8-7.8-9.9-9.9" stroke="#f8d45c" stroke-width="2.2" stroke-linecap="round"/>'.replace('.900','.9'),piece('g',{opacity:0}));
  // What passes in front of the sun has the colour of the sky, so that a crescent stays. At the darkest moment only a ring is left.
  const shade=piece('circle',{r:8.4,fill:'white',opacity:0}),ring=svgPart('circle',{r:8.4,fill:'none',stroke:'#ffe873','stroke-width':1.6,opacity:0});
  svg.append(clip,dark,stars,sun,shade,ring,world,ground,recorded,missing,tipDot,stage,front,flakes,drops);strip.append(svg);
  // The beginning takes place left of the strip: over the mark and past whatever stands beside it.
  const prologue=piece('svg',{'aria-hidden':'true',class:'strichlauf-start'}),thread=line('#c3c7d0',3.4*SCALE),threadDot=piece('circle',{r:4.4,fill:'#d6006e'}),letter=line('#20242f',5.2),letterDot=piece('circle',{fill:'#d6006e'});
  prologue.append(thread,letter,letterDot,threadDot);if(logo)strip.before(prologue);

  // ---- Things and people ----
  let things=[],hills=[],X=0,end=0,tip=0,tipOn=1,up=0,upTo=1,now=null,plan=[],record=null,done=[],missed=[],streets=[],region=[],marks=[],lampOn=0,lamp=0,nextFlight=0,ship='starship',eclipse=0,eclipseAt=0,eclipses=0,running=false,gait=FIGS.walk,fig=FIGS.walk,figTime=0,time=0,speed=0,lift=0,mix=1,from=null,pose=poseAt(FIGS.walk,0),grove=0,part='before',visible=true,opening=0,arrived=false,told=[],met=[],react=null,goalKm=10,paceSec=360,runMood='pannen',gag=null;
  // Everything that is put up together is one scene. Each has its own ground, together with the way it still walks while it can be seen.
  let scene=0;
  const FAST=40,stays=o=>!o.gone&&!o.land&&!o.grove&&!o.sky&&!o.air&&!o.stone&&!o.act&&Math.abs(o.v)<=FAST;
  const ground_=o=>{
    if(o.shore)return [o.shore[0]-20,o.shore[1]+20];
    if(o.street)return [o.x+o.street[0],o.x+o.street[1]];
    const w=(o.room||o.long||(o.f?30:64))/2,on=o.v*(o.up?9:16);
    return [o.x-w+Math.min(0,on),o.x+w+Math.max(0,on)];
  };
  // The wider the picture, the further apart.
  const space=()=>Math.max(60,Math.min(130,width*.1));
  // Is there still room for one more before the next stone? At the start and at the finish nothing is in the way.
  const roomy=()=>!running||!marks.length||end+430<stoneAt(Math.min(goalKm,told.filter(what=>what==='STONE').length+1));
  const crowd=(from=-heroX,to=width)=>new Set(things.filter(o=>!o.land&&!o.grove&&!o.sky&&!o.stone&&!o.gone&&!o.minor&&o.x>X+from&&o.x<X+to&&o.x<X+width-heroX+(Math.abs(o.v)>FAST?80:0)).map(o=>o.scene)).size;
  // Puts up a scene and moves it on until nothing else stands there. Gives back where it ends.
  const apart=(make,gap)=>{
    const before=new Set(things);scene++;make();
    const mine=things.filter(o=>!before.has(o)&&stays(o));
    if(!mine.length)return 0;
    const lo=Math.min(...mine.map(o=>ground_(o)[0])),hi=Math.max(...mine.map(o=>ground_(o)[1]));let on=0;
    const taken=[...[...before].filter(stays).map(o=>[ground_(o),gap]),...hills.filter(h=>!h.far).map(h=>[[h.x,h.x+h.length],20]),...(marks.length?Array.from({length:goalKm-1},(_,i)=>i+1).map(n=>[[stoneAt(n),stoneAt(n)],14]):[]),...(now?.x>X?[[[now.x-20,now.x+40],20]]:[])];
    for(let i=0,hit;i<60&&(hit=taken.find(([[a,b],g])=>lo+on<b+g&&hi+on>a-g));i++)on=hit[0][1]+hit[1]-lo+.1;
    for(const o of mine){o.x+=on;if(o.shore)o.shore=o.shore.map(x=>x+on)}
    return hi+on;
  };
  const put=(x,html,more={})=>{
    const g=piece('g',{}),thing={x,g,v:0,up:0,scene,src:html,...more};
    draw(html,g);
    const tag=more.f?.name||more.name||'';
    if(tag)g.dataset.motif=tag;
    if(more.cluster)g.dataset.cluster=more.cluster;
    if(thing.land||thing.sky)land.append(g);else if(thing.back)land.after(g);else(thing.front?front:world).append(g);
    things.push(thing);
    return thing;
  };
  // What people hold up beside the way, and what the aeroplane pulls behind it: never the same twice in a row.
  const word=(text,size=9,fill='#d6006e',y=-12.8)=>`<text y="${y}" text-anchor="middle" font-size="${size}" font-weight="800" fill="${fill}">${text}</text>`;
  const star=(x,y,n)=>`M${Array.from({length:10},(_,i)=>{const a=Math.PI*i/5,d=i%2?n*.45:n;return (x+d*Math.sin(a)).toFixed(1)+' '+(y-d*Math.cos(a)).toFixed(1)}).join('L')}Z`;
  const BOARDS=[word('GO!',10),word('TOP',9,'#3a45d6'),word('10',11),word('BRAVO',5.3,'#3a45d6',-14.1),word('HOPP!',5.5,'#e8602c',-14.1),
    `<path d="${star(0,-15.6,6.5)}" fill="#f2c230" stroke="#20242f" stroke-width="1"/>`,
    '<circle cy="-16" r="6" fill="#f2c230" stroke="#20242f" stroke-width="1.1"/><circle cx="-2.1" cy="-17.6" r=".9" fill="#20242f"/><circle cx="2.1" cy="-17.6" r=".9" fill="#20242f"/><path d="M-3-14.800q3 3 6 0" fill="none" stroke="#20242f" stroke-width="1.2" stroke-linecap="round"/>',
    '<path d="M2-22.5-5-15H-.5L-2-9.5 5-17.500H.5Z" fill="#f2c230" stroke="#20242f" stroke-width="1" stroke-linejoin="round"/>',
    '<path d="M-7-17.500H-4V-11H-7ZM-3-11V-17L0-22q3 0 1.5 4.500H6q1.5 0 1 2L5.5-11Z" fill="#3a45d6"/>',
    '<path d="M-8-18H1V-22L8-16 1-10V-14H-8Z" fill="#2f7d4f"/>'];
  const BANNERS=[word('GO! GO!',9),word('10 KM',9.5,'#3a45d6'),word('BRAVO!',9.5,'#e8602c'),`<path d="${star(-13,-15.8,4.2)}${star(0,-15.8,4.2)}${star(13,-15.8,4.2)}" fill="#f2c230" stroke="#20242f" stroke-width=".9"/>`];
  // Posters beside the way, as pale as everything in the background. Pictures only, no brands.
  const pale=(d,rest='')=>`<path d="${d}" fill="#c3c7d0"/>${rest}`,POSTERS=[
    // A shoe, a banana, a cup, an ice cream, a bicycle, a palm on an island, a burger and a guitar.
    pale('M-17-24V-38Q-12-33-6-37L4-29Q16-28 17-24Z','<path d="M-17-22H17" stroke="#8b90a0" stroke-width="2.4"/><path d="M-3-33-6-30M1-30-2-27" stroke="white" stroke-width="1.4"/>'),
    pale('M-14-37Q-10-24 6-25 14-26 16-33 8-28-2-31-10-34-11-39Z'),
    pale('M-10-37H7L5-23H-8Z','<path d="M7-34q7 0 5 5-2 3-6 2" fill="none" stroke="#c3c7d0" stroke-width="2"/><path d="M-5-40q-2-2 0-4M1-40q-2-2 0-4" fill="none" stroke="#c3c7d0" stroke-width="1.5"/>'),
    pale('M-6-31H6L0-20Z','<circle cx="-3.5" cy="-34" r="4.5" fill="#dfe2ea"/><circle cx="3.5" cy="-34" r="4.5" fill="#c3c7d0"/><circle cx="0" cy="-39" r="4.5" fill="#dfe2ea"/>'),
    '<path d="M-10-26-4-35H6L0-26H-10M0-26-5-37M6-35 10-26M4-38H8" fill="none" stroke="#c3c7d0" stroke-width="1.7" stroke-linejoin="round"/><circle cx="-10" cy="-26" r="4.8" fill="none" stroke="#c3c7d0" stroke-width="1.7"/><circle cx="10" cy="-26" r="4.8" fill="none" stroke="#c3c7d0" stroke-width="1.7"/>',
    pale('M-15-21Q0-29 15-21Z','<path d="M0-25Q2-33 0-38" fill="none" stroke="#c3c7d0" stroke-width="2"/><path d="M0-38Q-8-43-11-36M0-38Q8-43 11-36M0-38Q-4-34-6-31M0-38Q4-34 6-31" fill="none" stroke="#c3c7d0" stroke-width="2"/><circle cx="-13" cy="-38" r="3" fill="#dfe2ea"/>'),
    pale('M-12-31Q-11-41 0-41T12-31ZM-12-24H12Q12-20 8-20H-8Q-12-20-12-24Z','<path d="M-14-27.500H14" stroke="#8b90a0" stroke-width="3" stroke-linecap="round"/>'),
    pale('M-14-26q-1-7 5-6 3 1 5-2 4-1 4 3 0 3-2 4-1 7-7 6-5-1-5-5Z','<path d="M-2-31 14-42" stroke="#8b90a0" stroke-width="2.2" stroke-linecap="round"/>')];
  const plane=()=>STORY_THINGS.plane+`<g transform="translate(-26 -31)">${pick('banners',BANNERS)}</g>`;
  const person=(x,name,{left=false,size=1,...more}={})=>{
    const f=FIGS[name],thing=put(x,'',{f,shift:random()*2000,...more}),inner=piece('g',{transform:`scale(${left?-size:size} ${size})`}),extra=piece('g',{});
    if(more.back&&thing.g.previousSibling)things.findLast(o=>o.back&&!o.land&&o!==thing)?.g.after(thing.g);
    thing.body=line('#20242f',3.6);thing.head=piece('circle',{r:5,fill:'#d6006e'});thing.extra=draw(f.floor+(name==='sign'?f.air.replace('</g>',`<g${left?' transform="scale(-1 1)"':''}>${pick('boards',BOARDS)}</g></g>`):f.air),extra);
    thing.inner=inner;inner.append(thing.body,thing.head,extra);thing.g.append(inner);
    return thing;
  };
  // A place where nobody stands, and nobody slow will come along while the hero stays there.
  const free=(x,room=46)=>{
    for(let i=0;i<40;i++){
      const soon=Math.max(0,x-X)/55,near=things.map(o=>[o,o.x+o.v*soon,o.x+o.v*(soon+4)].map((v,k)=>k?v:o)).find(([o,a,b])=>!o.back&&Math.abs(o.v)<40&&x>Math.min(a,b)-room&&x<Math.max(a,b)+room);
      if(near){x=Math.max(near[1],near[2])+room+1;continue}
      if(running&&marks.length&&Math.abs(x-nearest(x))<Math.min(room,60)){x=nearest(x)+Math.min(room,60)+1;continue}
      // Nobody stops on the zebra crossing, on the tracks, on a bridge or on a slope, but behind it.
      const busy=[...things.filter(o=>o.street).map(o=>[o.x+o.street[0],o.x+o.street[1]]),...hills.filter(h=>!h.far).map(h=>[h.x,h.x+h.length])].find(([a,b])=>x>a-30&&x<b+30);
      if(!busy)return x;
      x=busy[1]+31;
    }
    return x;
  };
  // What the one with the green bicycle can do, always several of them and in another order.
  const TAKES={come:6000,ride:500,wheelie:1700,stoppie:1300,hop:1100,flip:1100,turn:3200,spin:1000};
  const behind=(name,v,size=1,back=0)=>person(X-heroX-30-back,name,{v,size});
  const BUILD=[1,.95,1.05,.92,1.02,.98];
  const overtaker=()=>behind(pick('runners',RUNNERS),Math.max(88+random()*28,speed+35),pick('build',BUILD)),oncoming=x=>person(x+90,pick('runners',RUNNERS),{v:-42-random()*26,left:true,size:pick('build',BUILD)});
  const mirrored=html=>'<g transform="scale(-1 1)">'+html+'</g>';
  // Whoever throws and whoever judges behind the thrower, with the same clock. Reserve the full flight & landing zone, plus a synchronized slapstick target.
  const throwing=(x,name,far)=>{
    person(x+8,'judge',{shift:0});
    person(x+32,name,{shift:0});
    const wanted=typeof COMBOS!=='undefined'&&single?.asked&&COMBOS.THROW[name]?.find(c=>c.id===single.asked);
    const hit=wanted||(typeof COMBOS!=='undefined'?COMBOS.pick(name,weather,pick):null);
    const span=Math.max(far,hit?hit.at+(hit.room||44)/2:far);
    if(hit&&STORY_THINGS[hit.id])put(x+32+hit.at,STORY_THINGS[hit.id],{back:true,shift:0,room:hit.room||44,name:hit.id});
    put(x+32+span/2,'',{back:true,minor:true,room:span});
    return span+68;
  };
  // What a scene in a file of its own may use. `edge` is just out of the picture behind the hero, `close` a little nearer.
  const helpers={put,person,behind,throwing,overtaker,oncoming,mirrored,random,pick,some,BUILD,figs:FIGS,things:STORY_THINGS,get edge(){return X-heroX},get close(){return X-heroX*.8},get raining(){return raining}};
  const scene_=(name,x)=>STORY_RULES[name].scene(x,helpers);
  // Places a multi-motif themed ensemble cluster (all items share one scene ID, so apart() shifts them together).
  const ruleKeysFor=id=>NAMES.filter(k=>k.toLowerCase()===id.toLowerCase());
  const placeCluster=(x,wantedId)=>{
    if(typeof COMBOS==='undefined'||!COMBOS.cluster)return 0;
    const now_=raining&&weather==='mixed'?'rain':weather;
    let picked=null;
    if(wantedId){
      const found=COMBOS.CLUSTERS?.find(c=>c.id===wantedId);
      if(found)picked={...found,active:found.items.filter(it=>it.id in STORY_THINGS||it.id in FIGS)};
    }else{
      const realistic=!!activeTheme()?.realistic;
      const canUse=id=>{
        if(realistic&&isFictional(id))return false;
        if(id.startsWith('cluster'))return !before_(id);
        if(!(id in STORY_THINGS)&&!(id in FIGS))return false;
        const keys=[id,...ruleKeysFor(id)];
        if(keys.some(k=>UNFIT[now_].has(k)||UNFIT[weather].has(k)))return false;
        if(night&&keys.some(k=>DAYLIGHT.includes(k)))return false;
        return !before_(id);
      };
      picked=COMBOS.cluster(now_,!!night,currentSeason(),canUse,random);
    }
    if(!picked||!picked.active?.length)return 0;
    met.push(picked.id);
    const placed=COMBOS.arrange(picked.active,random);
    for(const it of placed){
      met.push(it.id);
      if(it.id in STORY_THINGS)put(x+it.dx,STORY_THINGS[it.id],{back:true,name:it.id,cluster:picked.id,room:it.room});
      else if(it.id in FIGS)person(x+it.dx,it.id,{back:true,left:it.left,cluster:picked.id,room:it.room});
    }
    const last=placed.at(-1);
    return last.dx+last.room/2+16;
  };
  const sight=(x,wide)=>{
    if(wide&&!night&&random()<.68){const used=placeCluster(x);if(used)return used}
    let name=null;
    if(!wide&&!night&&typeof COMBOS!=='undefined'){
      const lands=things.filter(o=>o.land&&!o.gone&&o.name in COMBOS.THEMES).map(o=>o.name);
      if(lands.length){
        const valid=SIGHTS.filter(n=>!UNFIT[weather].has(n)&&(!STORY_RULES[n]?.once||!met.includes(n))&&!resting.has(n));
        const picked=COMBOS.regional(lands,valid,random);
        if(picked&&random()<.35)name=picked;
      }
    }
    name||=wide&&!night?fitting('wide',WIDE):night?activeTheme()?.realistic||met.includes('GHOSTS')||halting()?fitting('dark',DARK):'GHOSTS':fitting('sights',SIGHTS);
    return sightOf(name,x);
  };
  const sightOf=(name,x)=>{
    met.push(name);
    if(STORY_RULES[name].scene)return scene_(name,x);
    const html=name==='plane'?plane():STORY_THINGS[name];
    if(DRIVE[name]){
      const left=random()<.4;
      put(left?x+110:X-heroX-60,left?mirrored(html):html,{name,v:left?-DRIVE[name]*.6:DRIVE[name],ride:true,back:true,long:120});
      return 30;
    }
    const v=ROAM[name]||0;
    put(v>50?X-heroX-40:x,v<-20||name==='cow'&&random()<.5?mirrored(html):html,{name,v,ride:!!v,back:true,air:['plane','hotAir'].includes(name),...(name==='plane'&&{fly:true,hold:true,up:1})});
    return 95;
  };
  // Nothing comes twice on the same run, least of all the big scenes. Only small things may, when there is nothing else left.
  const BIG=new Set(having('once').map(name=>name.toLowerCase()));
  const before_=what=>{what=what.toLowerCase();return [...met,...told,...plan].some(it=>it.toLowerCase()===what)};
  // No more than three wait at the lights or at the barrier. That is why groups do not even set out shortly before, nor anybody else when there are enough.
  const GROUPS=new Set(having('group')),HALTING=['LIGHT','RED','CROSSING','BARRIER'];
  const onTheMove=o=>!o.sky&&!o.air&&!o.land&&!o.shore&&!o.gone&&(o.act||Math.abs(o.v)>3);
  const halting=()=>red||HALTING.includes(plan[0])&&(now?.pass??0)-X<900||HALTING.includes(plan[1]);
  const moves=name=>GROUPS.has(name)||name in PACE||name in DRIVE||name in ROAM&&!['plane','hotAir'].includes(name)||!!STORY_RULES[name]?.moves;
  const tooMany=name=>halting()&&(GROUPS.has(name)||moves(name)&&things.filter(onTheMove).length>1);
  // Only whoever rushes past has to wait until there is less going on. Who is slow gets ground of its own.
  const SLOW=new Set([...Object.keys(PACE),...Object.keys(ROAM).filter(name=>Math.abs(ROAM[name])<=FAST),...having('slow')]);
  const rushes=(name,lax)=>{
    if(!moves(name)||SLOW.has(name))return false;
    const quick=things.filter(o=>Math.abs(o.v)>FAST&&!o.sky&&!o.air&&!o.gone&&!o.shore&&o.x<X+width-heroX);
    // A vehicle is gone again at once, so it only minds other vehicles.
    if(DRIVE[name])return crowd()>2||quick.some(o=>o.long);
    return crowd(-heroX*.6)>2||new Set(quick.map(o=>o.scene)).size>(lax&&!quick.some(o=>o.x<X+width*.42)?1:0);
  };
  // What has been met in a passing shower, umbrellas for example.
  const showered=new Set();
  const fitting=(bag,list)=>{
    const now_=raining&&weather==='mixed'?'rain':weather,later=[],lax=random()<.07,realistic=!!activeTheme()?.realistic;
    const allowed=list.filter(item=>!UNFIT[now_].has(item)&&(!night||!DAYLIGHT.includes(item))&&(!realistic||!isFictional(item)));
    const pool=allowed.length?allowed:list;
    let name,n=0;
    for(;;){
      name=choose(bag,pool,now_);
      // Hard constraints (daylight & realism) are never relaxed by the retry cap whenever valid candidates exist.
      if(allowed.length&&(night&&DAYLIGHT.includes(name)||realistic&&isFictional(name))){if(!later.includes(name))later.push(name);continue}
      // Not now, but it keeps its turn.
      if(tooMany(name)||rushes(name,lax)){if(!later.includes(name))later.push(name);if(++n<120)continue}
      if((before_(name)||resting.has(name)&&bag!=='wide')&&(n++<60||n<400&&(BIG.has(name.toLowerCase())||resting.has(name))))continue;
      break;
    }
    const left=bags.get(bag);for(const it of later)if(!left.includes(it))left.push(it);
    if(now_!==weather)showered.add(name);
    return name;
  };
  const somebody=x=>{
    let name=null;
    if(part==='run'&&!night&&typeof COMBOS!=='undefined'){
      const lands=things.filter(o=>o.land&&!o.gone&&o.name in COMBOS.THEMES).map(o=>o.name);
      if(lands.length){
        const valid=PEOPLE.run.filter(n=>!UNFIT[weather].has(n)&&(!STORY_RULES[n]?.once||!met.includes(n))&&!resting.has(n));
        const picked=COMBOS.regional(lands,valid,random);
        if(picked&&random()<.4)name=picked;
      }
    }
    return somebodyOf(name||fitting('people '+part,PEOPLE[part]),x);
  },somebodyOf=(name,x)=>{met.push(name);if(STORY_RULES[name].scene)scene_(name,x);else person(x,name,{v:PACE[name]||0,left:FACING.includes(name)})};
  // Height above the ground, the slope and the size: a hill has straight sides, a bridge is an arch, and now and then the way leads into the distance and back.
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const BEND=[150,230];
  const heightAt=x=>{
    for(const h of hills){
      const d=x-h.x;
      if(d<=0||d>=h.length)continue;
      if(h.bridge)return [17*Math.sin(d/h.length*Math.PI),0,1];
      if(h.dip){
        if(d<60)return [-d*.3,-1,1];
        if(d<120)return [-18,0,1];
        return [-(h.length-d)*.3,1,1];
      }
      if(h.far){
        // From one depth to the next in waves, nowhere straight: size < 1 rises into the distance, size > 1 sweeps down into the foreground.
        // In cinema mode (SKY_EXTRA / FRONT_EXTRA > 0), curves use the taller sky and deeper foreground for richer 3D parallax.
        const all=[1,...h.far,1],i=Math.min(all.length-2,Math.floor(d/h.bend)),q=(1-Math.cos((d/h.bend-i)*Math.PI))/2,size=all[i]+(all[i+1]-all[i])*q;
        const backGain=43+Math.min(54,SKY_EXTRA*.42),frontGain=18+Math.min(26,FRONT_EXTRA*.9);
        return [(1-size)*(size<1?backGain:frontGain),0,size];
      }
      if(d<56)return [d*.3,1,1];
      if(d<86)return [16.8,0,1];
      return [(h.length-d)*.3,-1,1];
    }
    return [0,0,1];
  };

  // ---- The next event ----
  const ahead=()=>(width-heroX)*.78;
  const pace=()=>running?random()<.35?FIGS.run:FIGS.jog:FIGS.walk;
  // Every kilometre is equally long and takes about as long as the others. The stones stand where they belong, and everything else makes room for them.
  const KILOMETRE=2200,LAP=45;
  const stoneAt=n=>marks[0]+KILOMETRE*n,nearest=x=>stoneAt(Math.max(1,Math.min(goalKm-1,Math.round((x-marks[0])/KILOMETRE))));
  let lap=0,lapTime=0,laps=[];
  // The watch beside the story shows what has been recorded, eight times as fast: 45 seconds are one kilometre at the run's pace. Stopped it is pink.
  const [far_,clock]=watch?.children||[];
  let run=0,seconds=0,lost=false,repaired=false,shownWatch='';
  function count(dt){
    if(told.at(-1)==='draw'&&part==='after'&&now?.t>2000)repaired=true;
    if(record||lost){run+=speed*dt/1000/KILOMETRE;seconds+=dt/1000*paceSec/LAP}
  }
  function showWatch(){
    const [value,taken]=repaired?[goalKm,Math.round(goalKm*paceSec)]:[run,seconds],two=n=>String(Math.floor(n)).padStart(2,'0');
    // The stones count miles where miles are shown, so it is goalKm of them then. The time follows the unit, also when it is changed on the way.
    const time_=taken*(units()==='mi'?1.61:1);
    const h=Math.floor(time_/3600),text=[value.toLocaleString(language(),{minimumFractionDigits:2,maximumFractionDigits:2})+' '+units(),(h?h+':'+two(time_/60%60):Math.floor(time_/60))+':'+two(time_%60),running&&!record&&!lost].join('|');
    if(text===shownWatch)return;
    shownWatch=text;
    if(!watch)return;
    const parts=text.split('|');far_.textContent=parts[0];clock.textContent=parts[1];watch.classList.toggle('paused',parts[2]==='true');
  }
  function setStones(){
    while(running&&marks.length&&marks.length<goalKm&&stoneAt(marks.length)<X+ahead()+40){
      const s=put(stoneAt(marks.length),STORY_THINGS.stone),n=piece('text',{y:-6,'text-anchor':'middle','font-size':9,'font-weight':700,fill:'#20242f'});
      n.textContent=marks.length;s.stone=true;s.g.append(n);marks.push(s.x);
    }
  }
  // From here on this landscape, and nothing of the one before that has not come into the picture yet.
  const outlook=pieces=>{
    const edge=X+width-heroX;
    things=things.filter(it=>{const later=it.land&&it.x-(it.half||30)>edge;if(later)it.g.remove();return !later});
    streets=[];region=[...pieces];grove=Math.max(edge,...things.filter(it=>it.land).map(it=>it.x+(it.half||30)+170));
  };
  // Whatever would stand where a stone belongs comes behind it.
  const makeRoom=length=>{
    if(!running||!marks.length)return;
    for(let n=1;n<goalKm;n++)if(end<stoneAt(n)+34&&end+length>stoneAt(n)-34)end=stoneAt(n)+36;
  };
  // How fast the hero has to be to get to the next stone in time. Whoever stood around for long has to hurry.
  function timing(dt){
    const n=Math.max(0,Math.min(goalKm-1,Math.floor((X-marks[0])/KILOMETRE)));
    if(n!==lap){laps.push(lapTime/1000);lap=n;lapTime=0}
    lapTime+=dt;
    return Math.max(46,Math.min(122,(stoneAt(n+1)-X)/Math.max(4,LAP-1.5-lapTime/1000)));
  }
  // The way is closed, but only at the top: there is room to roll through below the beam.
  const closure=long=>`<path d="M0 1V-38M${long} 1V-38M-7 1H7M${long-7} 1H${long+7}" stroke="#20242f" stroke-width="2.6" stroke-linecap="round"/><path d="M-4-39H${long+4}V-30H-4Z" fill="white"/><path d="${Array.from({length:Math.floor((long-2)/14)},(_,i)=>`M${i*14-2}-30l6-9h7l-6 9Z`).join('')}" fill="#d21f2b"/><path d="M-4-39H${long+4}V-30H-4Z" fill="none" stroke="#20242f" stroke-width="1.7" stroke-linejoin="round"/><circle data-do="pulse" data-p="0" cx="0" cy="-42" r="3" fill="#f2c230" stroke="#20242f" stroke-width="1.1"/><circle data-do="pulse" data-p=".5" cx="${long}" cy="-42" r="3" fill="#f2c230" stroke="#20242f" stroke-width="1.1"/>`;
  // Where something is eaten or drunk there is a bin.
  const place=(name,room=60,more)=>{makeRoom(room+56);const x=spot=end+room/2;put(x,STORY_THINGS[name],more);end+=room;if(LITTER.includes(name)){put(x+68,STORY_THINGS.bin,{back:true,minor:true});end+=36}return x};
  function setLight(thing,on){for(const e of thing.g.querySelectorAll('[data-light]'))e.style.opacity=on.includes(e.dataset.light)?1:.22}
  function setArm(thing,open){const e=thing.g.querySelector('[data-arm]'),[x,y]=e.dataset.arm.split(',');e.setAttribute('transform',`translate(${x} ${y}) rotate(${(-78*open).toFixed(1)})`)}
  // While it is red everybody waits, from both sides, one behind the other.
  let red=null;
  const lights=()=>{end+=110;makeRoom(190);const x=place('light',34),light=things.at(-1);setLight(light,['red']);zebra=place('zebra',76,{back:true,street:[-38,38]});red={left:x-24,right:zebra+46};return [x-24,light]};
  const turnGreen=(light,t)=>{setLight(light,t<2300?['red']:t<2900?['red','amber']:['green']);if(t>=2900)red=null};
  function wait(dt){
    for(const it of things)it.held=false;
    if(red){
      // Whoever comes fourth does not come at all.
      const near=things.filter(o=>onTheMove(o)&&(o.act||o.v>0?o.x<red.left+20:o.x>red.right-34)).map(o=>[o,o.act||o.v>0?red.left-o.x:o.x-red.right]).sort((a,b)=>a[1]-b[1]);
      for(const [it] of near.slice(3))it.gone=true;
    }
    if(red)for(const side of [1,-1]){
      let line=side>0?red.left-14:red.right;
      for(const it of things.filter(o=>onTheMove(o)&&(o.act?9:o.v)*side>3&&(o.x-line)*side<34).sort((a,b)=>(b.x-a.x)*side)){
        const half=(it.long||(!it.f?70:ON_FOOT.includes(it.f.name)?30:52))/2,spot=line-side*half;
        it.held=(it.x-spot)*side>=-1;line=spot-side*(half+4);
      }
    }
    // Whoever strolls along stops in front of others instead of walking into them, and a group stops together.
    const calm_=things.filter(o=>stays(o)&&!o.gone),strolling=calm_.filter(o=>o.f&&!o.hold&&Math.abs(o.v)>3),full=new Set();
    for(const o of strolling)if(!full.has(o.scene)&&calm_.some(q=>{const d=(q.x-o.x)*Math.sign(o.v);return q.scene!==o.scene&&!q.minor&&d>0&&d<(q.f?32:46)}))full.add(o.scene);
    for(const o of strolling)o.rests=full.has(o.scene);
    // Who waits stands still, legs and wheels too.
    for(const it of things)if(it.held||it.rests||it.calm){if(it.held||it.rests)it.shift=(it.shift||0)-dt;it.calm=toward(it.calm||0,it.held||it.rests?1:0,dt/300)}
  }

  const clear=(x,length)=>{things=things.filter(it=>{const gone=it.back&&!it.up&&it.x>x-20&&it.x<x+length+20;if(gone)it.g.remove();return !gone})};
  let spot=0,waiting=null,zebra=0,snowing=0,snow=0,raining=0,wet=0,weather='mixed',sunny=0,hatOn=0,night=0,dusk=0,shown=-1;
  // A level crossing: the barrier is down, the train comes and goes, the barrier opens.
  let gate=null,train=null;
  const barrier=()=>{
    end+=110;makeRoom(220);const x=place('crossing',64,{street:[-20,62]});red={left:x-30,right:x+74};
    gate=things.at(-1);train=put(x+40,STORY_THINGS.train,{up:0,hold:true,back:true});setArm(gate,0);
    // Whatever comes next stands well behind the barrier.
    end+=70;
    return x;
  };
  const passing=since=>t=>{t+=since;const q=Math.max(0,Math.min(1,(t-900)/700,(3300-t)/500));train.up=q;train.shake=q>.9?Math.sin(t/28)*.7:0;setArm(gate,Math.max(0,Math.min(1,(t-3700)/700)));if(t>4200)red=null};
  const dressing=name=>{
    const x=free(X+80,90),box=put(x+36,STORY_THINGS[name],{age:0,back:true});end=Math.max(end,x+100);
    now={stop:FIGS.reach,x,ms:4000,during(t){box.age=t;if(t>3100)become(FIGS.cheer,fig!==FIGS.cheer)}};
  };
  const discipline=(what,how,long)=>{makeRoom(long+40);const x=end+70;put(x,STORY_THINGS[what]);end=x+long-60;now={over:FIGS[how],x:x+(how==='longJump'||how==='tripleJump'?40:0),range:OVER[how]}};
  const pane=(who,what)=>{
    makeRoom(150);const x=end+50,first=person(x-22,who,{back:true}),glass=put(x,STORY_THINGS[what],{front:true,age:0}),second=person(x+22,who,{left:true});
    end=x+80;return [x,glass,first,second];
  };
  const EVENTS={
    PEOPLE(){if(!roomy())return;makeRoom(110);end=Math.max(end+40,apart(()=>somebody(end+20),space())+70)},
    RUN(){now={pass:X+520,then(){}}},
    BAND(){makeRoom(110);spot=end+20;scene_('BAND',spot);end+=80},
    WIDE(){if(!roomy()){now={pass:X+20,then(){}};return}makeRoom(330);end=Math.max(end+30,apart(()=>sight(end+30,true),space())+70)},
    SIGHT(){if(!roomy())return;makeRoom(130);end=Math.max(end+30,apart(()=>sight(end+30),space())+70)},
    // The one motif somebody wants to see.
    SHOW(){
      end+=30;
      if(single?.cluster){end=apart(()=>placeCluster(end,single.cluster),space())+70;return}
      const target=single?.name;end=apart(()=>(PEOPLE.run.includes(target)||!SIGHTS.includes(target)&&!DARK.includes(target)?somebodyOf:sightOf)(target,end),space())+70;
    },
    // The couple stands in front of the church, so that there is a picture to take.
    WEDDING(){makeRoom(170);spot=end+50;person(spot,'bride');person(spot+30,'groom',{left:true});put(spot+15,STORY_THINGS.heart);put(spot+74,STORY_THINGS.church,{back:true});end+=180},
    XMAS(){makeRoom(90);put(end+30,STORY_THINGS.xmas);end+=78},
    SNOWMAN(){makeRoom(70);put(end+20,STORY_THINGS.snowman);end+=70},
    CROWD(){makeRoom(130);scene_('CROWD',end+16);end+=120},
    // The kilometre goes on until its stone, however little has happened in it, and the second half begins in the middle.
    STONE(){
      const n=told.filter(what=>what==='STONE').length;
      // The last kilometre already looks like the finish.
      if(n===goalKm-1&&line_.before)outlook(line_.before);
      EVENTS.until(n);
    },
    HALF(){EVENTS.until(told.filter(what=>what==='STONE').length+.5)},
    // Those at the finish stand close to it.
    LAST(){end=Math.max(end,stoneAt(goalKm)-160);now={pass:stoneAt(goalKm)-ahead()-170,then(){}}},
    until(n){end=Math.max(end,stoneAt(n)-30);now={pass:stoneAt(n)-ahead(),then(){}}},
    START(){
      const x=place(line_.start,line_.start==='start'?20:96);
      marks=[single?x-1300:x];now={pass:x,then(){running=true;part='run';gait=FIGS.jog}};
    },
    RECORD(){record={a:X}},
    STOP(){if(record)done.push({a:record.a,b:X});record=null},
    // It rains and snows only on the way. Whoever has arrived stays dry, and so does the home.
    FINISH(){snowing=raining=0;if(!single)end=Math.max(end,marks[0]+KILOMETRE*goalKm-15);const x=place(line_.finish,30);end=Math.max(end,x+56);
      // The landscape stays behind: from here on only what happens at the finish counts.
      things=things.filter(it=>{const later=it.land&&it.x>x-90&&!it.up;if(later)it.g.remove();return !later});
      const sign=things.at(-1);
      // And nobody from the way comes along, except for those who have been waiting at the line.
      for(const it of things)if(!it.crowd&&it!==sign){it.way_=true;if(it.x>x-50)it.gone=true}
      now={pass:x,then(){for(const it of things)if(it.land||it.way_)it.gone=true;laps.push(lapTime/1000);running=false;part='after';gait=FIGS.walk}}},
    HILL(){makeRoom(176);const x=end+10,length=142;hills.push({x,length});now={pass:x+length+6,then(){}};end=x+length+24},
    BRIDGE(){makeRoom(144);const x=end+10,length=110;hills.push({x,length,bridge:true});clear(x,length);put(x+length/2,STORY_THINGS.river,{flat:true});now={pass:x+length+6,then(){}};end=x+length+24},
    // In on one side, out on the other. No satellites in there: the watch loses the way, and the blue line gets a gap.
    TUNNEL(){
      makeRoom(240);
      const x=end+110;
      clear(x-110,220);put(x,STORY_THINGS.mouth,{back:true,wide:true});put(x,STORY_THINGS.hill,{front:true,wide:true});end=x+130;
      // The lamp on the head goes on before it gets dark, and off again a little after the end.
      now={pass:x-92,then(){lampOn=1;now={pass:x-68,then(){lost=!!record;EVENTS.STOP();now={pass:x+68,then(){lost=false;EVENTS.RECORD();now={pass:x+165,then(){lampOn=0}}}}}}}};
    },
    // Red: running on the spot. Green comes when it wants to.
    LIGHT(){const [x,light]=lights();now={stop:FIGS.jog,x,ms:3600,during:t=>turnGreen(light,t)}},
    // The same in two steps, with the watch in between.
    RED(){const [x,light]=lights();now={stop:FIGS.press,x,ms:1600};waiting=light},
    GREEN(){const light=waiting;now={stop:FIGS.jog,x:X,ms:3000,during:t=>turnGreen(light,t+600)}},
    // Too good a chance to miss, now and then: a cartwheel right over the zebra crossing.
    ZEBRA(){now={rush:FIGS.cartwheel,x:zebra-46,ms:RUSH.cartwheel}},
    CROSSING(){const x=barrier();now={stop:FIGS.watch,x:x-30,ms:4600,during:passing(0)}},
    // The same in two steps: first the watch is stopped, then the train gets a wave.
    BARRIER(){const x=barrier();now={stop:FIGS.press,x:x-30,ms:1500}},
    TRAIN(){now={stop:FIGS.wave,x:X,ms:4600,during:passing(300)}},
    // Getting changed happens behind closed doors, and not everything fits.
    WARDROBE(){const x=free(X+80,90),box=put(x,STORY_THINGS.wardrobe,{age:0,back:true});end=Math.max(end,x+100);now={stop:FIGS.listen,x,ms:4600,during(t){visible=t<350||t>3900;box.age=t;box.shake=t>500&&t<3700&&t%700<420?Math.sin(t/26)*1.6:0}}},
    // The cup fills, then it is drunk.
    COFFEE(){const kind=single?.asked==='teapot'?'teapot':single?.asked==='juicer'?'juicer':single?.asked==='espresso'||single?.asked==='coffee'?'espresso':['espresso','teapot','juicer'][Math.abs(seed)%3],x=free(X+80,90),bar=put(x+32,STORY_THINGS[kind],{age:0,name:kind});end=Math.max(end,x+90);now={stop:FIGS.press,x,ms:6400,during(t){bar.age=t;if(t>900)become(t<2700?FIGS.listen:FIGS.coffee,t>=2700&&fig!==FIGS.coffee)}}},
    // What has been worn goes into the washing machine, gets spun and comes out clean into the basket.
    LAUNDRY(){
      const x=free(X+80,90),box=put(x+38,STORY_THINGS.washer,{age:0});put(x+82,STORY_THINGS.basket);end=Math.max(end,x+140);
      now={stop:FIGS.toss,x,ms:8400,during(t){box.age=t;box.shake=t>2600&&t<5000?Math.sin(t/19)*1.3:0;if(t>2300)become(t>7600?FIGS.cheer:FIGS.listen)}};
    },
    // From the chair, out of the basket or off the line.
    CHAIR(){dressing('chair')},HAMPER(){dressing('hamper')},LINE(){dressing('line')},
    // Two pairs are tried on and go back, the third one it is.
    SHOES(){
      const x=free(X+80,90),box=put(x+36,STORY_THINGS.shoes,{age:0,back:true,street:[-28,28]});end=Math.max(end,x+100);
      now={stop:FIGS.reach,x,ms:5000,during(t){box.age=t;const f=t>4300?FIGS.cheer:t>1200&&t<2000||t>2600&&t<3400?FIGS.ponder:FIGS.reach;become(f,fig!==f)}};
    },
    // A jump over whoever sits on the way.
    LEAP(){
      const who=choose('leap',LEAPS,weather),f=FIGS[pick('jumps',JUMPS)];met.push(who);
      makeRoom(120);const x=end+40;put(x,STORY_THINGS[who]);end=x+70;now={over:f,x,range:OVER[f.name]};
    },
    // Over the kilometre stone, or onto it.
    VAULT(){
      const x=stoneAt(told.filter(what=>what==='STONE').length),how=pick('vault',VAULTS);met.push('VAULT-'+how);
      now=how==='statue'?{stop:FIGS.statue,x,ms:2600,hop:true}:{over:FIGS[how],x,range:OVER[how]};
    },
    // Into the sand, over the bar and over three hurdles.
    LONGJUMP(){discipline('sandpit','longJump',170)},TRIPLEJUMP(){discipline('sandpit','tripleJump',170)},HIGHJUMP(){discipline('highbar','highJump',150)},POLEVAULT(){discipline('vaultbar','poleVault',150)},
    HURDLES(){makeRoom(290);const x=end+40;for(const i of [0,1,2])put(x+i*82,STORY_THINGS.hurdle);end=x+240;now={over:FIGS.bales,x,range:OVER.bales,more:2,gap:82}},
    // Straight through the pane, or below it.
    PANE(){
      const [x,glass,...men]=pane('glazier','pane');
      now={over:FIGS.burst,x,range:[-38,24],hit(){glass.lives=true;glass.age=1;for(const man of men)man.f=FIGS.glazierGone}};
    },
    PANEROLL(){const [x]=pane('glazierHigh','paneHigh');now={rush:FIGS.somersault,x:x-22,ms:RUSH.somersault}},
    // Below the old bridge. Its pillars stand in front.
    UNDERPASS(){makeRoom(230);const x=end+95;clear(x-84,168);put(x,STORY_THINGS.underpass,{front:true,wide:true,street:[-80,80],name:'underpass'});end=x+115;now={pass:x+86,then(){}}},
    // An underpass where the path dips down below the road and climbs back up.
    DIP(){makeRoom(220);const x=end+10,length=180;hills.push({x,length,dip:true});clear(x+15,length-30);put(x+length/2,STORY_THINGS.senke,{front:true,wide:true,street:[-86,86],name:'senke'});now={pass:x+length+6,then(){}};end=x+length+24},
    TOILET(){const x=free(X+110,125),hut=put(x,STORY_THINGS.toilet);end=Math.max(end,x+150);now={stop:FIGS.listen,x,ms:4200,during(t){visible=t<500||t>3500;hut.shake=t>900&&t<3000&&t%900<350?Math.sin(t/30):0}}},
    // Quick stop inside a phone booth (red British booth in London, yellow German booth elsewhere).
    PHONEBOOTH(){
      const x=free(X+90,100),uk=region.includes('skyLondon')||line_.after?.includes('skyLondon')||line_.before?.includes('skyLondon');
      put(x,STORY_THINGS[uk?'telefonzelleUk':'telefonzelle'],{front:true,name:uk?'telefonzelleUk':'telefonzelle'});
      end=Math.max(end,x+80);now={stop:FIGS.phoneCall,x,ms:2600};
    },
    // Slapping a high five with a cheering spectator without breaking stride.
    HIGHFIVE(){
      makeRoom(110);
      const x=end+40;
      person(x+10,pick('highFiveWho',['jubelFan','clap','thumbsUp']),{back:true,left:true});
      end=x+74;now={over:FIGS.highFive,x,range:[-24,26]};
    },
    // Kicking a stray soccer ball right back to a roadside juggler.
    SOCCERKICK(){
      makeRoom(130);
      const x=end+40,ball=put(x,STORY_THINGS.ballPass,{front:true,age:0,name:'ballPass'});
      person(x+44,'soccerJuggle',{back:true,left:true});
      end=x+90;now={over:FIGS.kickBall,x,range:[-28,22],hit(){ball.lives=true;ball.age=1}};
    },
    // Stopping briefly to join a roadside park workout group for a few reps.
    GYMJOIN(){
      const x=free(X+100,120),ex=pick('gymJoin',['jack','squat','arms','lunge']);
      put(x,STORY_THINGS.gymMat,{back:true,name:'gymMat'});
      person(x-24,ex,{back:true});person(x+24,ex,{back:true,left:true});
      end=Math.max(end,x+95);now={stop:FIGS[ex],x,ms:2600,during(t){if(t>2100)become(FIGS.cheer,fig!==FIGS.cheer)}};
    },
    // Into the distance, where everything gets smaller and higher up, or towards the reader, where it sweeps down and grows larger.
    FAR(){
      const x=end+10,first=!told.slice(0,-1).includes('FAR'),short=!first&&random()<.5;
      const far=first?pick('gentle',GENTLE):short?pick('shortDepth',SHORT_DEPTHS):pick('depth',DEPTHS);
      const bend=short?95+random()*55:BEND[0]+random()*(BEND[1]-BEND[0]),length=(far.length+1)*bend;
      hills.push({x,length,far,bend});
      for(let d=Math.max(85,Math.min(150,length*.42));d<length-75;d+=125)if(!things.some(o=>o.land&&Math.abs(o.x-x-d)<o.half+44))put(x+d,STORY_THINGS[weather==='winter'?pick('white',['pine','pine','tree']):pick('grove',['tree','bush','pine','shrubs','tree','broom'])],{back:true,grove:true});
      now={pass:x+length+6,then(){}};end=x+length+24;
    },
    // Off without the watch. It takes a while until that is noticed.
    GAP(){now={pass:X+240,then(){}}},
    SNOW(){snowing=Infinity},WET(){raining=Infinity},SUN(){sunny=.01},
    SLED(){scene_('SLED',end);end+=30},
    NIGHT(){night=1},
    DAY(){night=0},
    SKIER(){person(X-heroX*.8,'ski',{v:112});person(end+70,'ski',{v:-46,left:true});end+=60;now={pass:X+110,then(){}}},
    // They stand along the way. What happens there comes next.
    LEMONADE(){const x=place('lemonade',80);person(x-1,'kid',{size:.7,back:true})},
    GROUP(){
      const pack=pick('pack',[
        [[-86,.82],[-46,1.12],[42,.92],[84,1.04]],
        [[-96,.96],[-54,.78],[38,1.10],[74,.88],[110,1.05]],
        [[-82,1.14],[-40,.84],[44,1.02],[82,.78],[118,.95]]
      ]);
      for(const [away,size] of pack)person(X+away,pick('runners',RUNNERS),{v:62,size,shift:random()*900,group:true});
      now={rush:FIGS.jog,group:true,x:X,ms:6500};
    },
    // Every place with a width of its own: a stand, a sign, a church.
    ...Object.fromEntries(NAMES.filter(name=>STORY_RULES[name].place).map(name=>[name,()=>{const [room,back]=[STORY_RULES[name].place].flat();place(name.toLowerCase(),room,back?{back}:undefined)}])),
    END(){tipOn=0;night=snowing=raining=0;for(const it of things)it.gone=true;now={end:true,t:0}}
  };
  // After a kilometre and a half nobody runs alone for long: wherever a piece of the way stays empty, somebody or something turns up.
  // On every run some of the big scenes stay at home, so that no two runs are alike.
  let resting=new Set();
  // Where nothing can stand, on a hill for example, one of the ordinary runners comes past instead.
  let alone=0;
  const met_=()=>!!now?.t&&now.pass===undefined||things.some(o=>!o.land&&!o.sky&&!o.grove&&!o.stone&&!o.flat&&!o.gone&&Math.abs(o.x-X)<240);
  const visit=dt=>{
    if(single||playlist||!running||!marks.length||X<marks[0]+KILOMETRE*1.5||told.at(-1)==='urgent'||told.includes('FINISH')||met_()){alone=0;return}
    if((alone+=dt)>2200){alone=-2200;scene++;overtaker()}
  };
  const isCity=place=>place.some(name=>/^sky[A-Z]/.test(name));
  // How large, how strong and how fast something in the sky is, and how high its upper edge: close by, in the middle, far away and very far.
  const DISTANCES=[[1.3,1,1.15,57],[.85,.9,.9,55],[.55,.7,.75,57],[.36,.5,.65,54]];
  let line_=LINES[0],cities=0,lonely=0,launch=0,rockets=0,flights=0,landing=0,landings=0;
  const company=o=>!o.land&&!o.sky&&!o.grove&&!o.flat&&Math.abs(o.v)<40;
  function fill(dt){
    if(single||playlist||(lonely-=dt)>0||crowd(-60,330)>2||!running||!marks.length||X<marks[0]+KILOMETRE*.55||told.at(-1)==='urgent'||told.includes('FINISH'))return;
    const most=Math.max(end,now?.pass||0)-(plan[0]==='urgent'?260:HALTING.includes(plan[0])?250:90),limit=Math.min(most,X+ahead()+60);
    for(let x=X+170;x<limit;x+=30){
      if(red&&x+30>red.left-170&&x+30<red.right+60||Math.abs(x+30-nearest(x))<100||things.some(o=>company(o)&&Math.abs(o.x-x-30)<(o.stone?75:o.wide?330:180)||o.street&&Math.abs(o.x-x-30)<190)||hills.some(h=>!h.far&&x+90>h.x&&x-30<h.x+h.length))continue;
      const before=things.length,seen_=met.length;
      const nowW=raining&&weather==='mixed'?'rain':weather;
      const wantGag=gag&&gag.seen<2&&!night&&X>marks[0]+KILOMETRE*gag.nextKm&&![gag.id,...ruleKeysFor(gag.id)].some(k=>UNFIT[nowW].has(k)||UNFIT[weather].has(k));
      const to=apart(()=>{
        if(wantGag){
          met.push(gag.id);
          if(gag.id in STORY_THINGS)put(x+20,STORY_THINGS[gag.id],{back:true,name:gag.id});
          else if(gag.id in FIGS)person(x+20,gag.id,{back:true,left:true});
          return;
        }
        if(limit-x>220&&!night&&random()<.18&&placeCluster(x+20))return;
        if(limit-x>120&&random()<.68)sight(x+20);else somebody(x+20);
      },space());
      // Where there is no room before what is planned next, nobody comes.
      if(to>most+60){for(const it of things)if(it.scene===scene)it.g.remove();things=things.filter(it=>it.scene!==scene);met.length=seen_;lonely=300;return}
      if(wantGag){gag.seen++;gag.nextKm=(X-marks[0])/KILOMETRE+2.6+random()*1.4}
      end=Math.max(end,to);
      // Whoever only rushes past is no company for long.
      lonely=things.slice(before).some(company)?500:2200;
      return;
    }
    lonely=300;
  }
  const applyMixWeather=it=>{
    if(!it)return;
    const w=it.weather;
    if(w==='winter'){weather='winter';snowing=Infinity;raining=0;sunny=0}
    else if(w==='rain'){weather='rain';raining=Infinity;snowing=0;sunny=0}
    else if(w){weather=w;snowing=0;raining=0;if(w==='sun')sunny=1}
    night=it.night?1:0;
  };
  function next(){
    if(!plan.length&&playlist){
      const pickItem=playlist.urgent.shift()||(playlist.actions.length?playlist.actions[playlist.nextAction++%playlist.actions.length]:null);
      if(pickItem){
        single=pickItem;
        applyMixWeather(pickItem);
        for(const [bag,name] of Object.entries(pickItem.bags||{}))bags.set(bag,Array(9).fill(name));
        const body=pickItem.plan.filter(w=>!['START','FINISH','RECORD','SUN','WET','SNOW','END'].includes(w));
        plan=body.length?body:['RUN'];
        if(pickItem.plan.includes('START')&&pickItem.line?.start&&STORY_THINGS[pickItem.line.start]){end=Math.max(end,X+ahead()+12);place(pickItem.line.start,pickItem.line.start==='start'?20:96,{name:pickItem.line.start})}
        if(pickItem.plan.includes('FINISH')&&pickItem.line?.finish&&STORY_THINGS[pickItem.line.finish]){end=Math.max(end,X+ahead()+12);place(pickItem.line.finish,96,{name:pickItem.line.finish})}
        if(pickItem.name==='eclipse')eclipse=1;
        else if(ROCKETS.includes(pickItem.name)){ship=pickItem.name;put(X+ahead()-40,STORY_THINGS[ship],{sky:true,flat:true,up:1,hold:true,distant:true,age:950,lives:true})}
        else if(['catcher','capsule'].includes(pickItem.name)){ship=pickItem.name==='capsule'?'falcon':'starship';put(X+ahead()-40,STORY_THINGS[pickItem.name],{sky:true,flat:true,up:1,hold:true,distant:true,age:0,lives:true})}
        else if(pickItem.sky){const v=SKY[pickItem.name];put(X-heroX-30,STORY_THINGS[pickItem.name],{name:pickItem.name,sky:true,up:1,hold:true,flat:true,fly:true,v})}
      }else{single=null;plan=['RUN']}
    }else if(!plan.length&&single)plan=[...single.plan];
    else if(!plan.length){plan=round();line_=plan.line;goalKm=plan.goalKm||10;paceSec=plan.paceSec||360;runMood=plan.mood||'pannen';if(isCity(line_.after||line_.before||[]))cities=1;if(line_.after)outlook(line_.after);weather=plan.includes('SNOW')?'winter':plan.includes('WET')?'rain':plan.includes('SUN')?'sun':'mixed';const g=typeof COMBOS!=='undefined'&&COMBOS.runningGag?COMBOS.runningGag(weather,random):null;gag=g?{...g,seen:0,nextKm:2.1+random()*1.2}:null}
    const what=plan.shift(),f=FIGS[what];
    told.push(what);scene++;
    end=Math.max(end,X+(running?ahead()+12:110));
    if(!f)return EVENTS[what]();
    // One to five in a row.
    // The way is closed: rolling through below the beam, as many times as it is long.
    if(what==='somersault'){
      const turns=2+Math.floor(random()*2),long=turns*40-24;
      makeRoom(long+130);
      const from=end+44;
      put(from,closure(long),{front:true});
      now={rush:f,x:from-14,ms:RUSH[what]*turns};end=from+long+100;return;
    }
    if(what==='cartwheel'){now={rush:f,x:X+20,ms:RUSH[what]*(1+Math.floor(random()*5))};return}
    // Half a cartwheel up, stay there for a while, and the other half down again.
    if(what==='handstand'){
      const wheel=FIGS.cartwheel,half=wheel.time/2;
      now={stop:wheel,x:free(X+30),ms:half*2+2300,during(t){if(t>=half&&t<half+2300)become(f);else if(t>=half+2300&&fig!==wheel){become(wheel);figTime=half}}};
      return;
    }
    if(what==='rain'&&weather!=='rain')raining=11000;
    if(RUSH[what]){now={rush:f,x:what==='cup'?spot+32:X+20,ms:RUSH[what]};return}
    if(OVER[what]){
      // Barriers come in twos or threes, as in a hurdle race, and so do bales of hay. The farmer stands behind those with the tractor.
      const field=what==='bales',row=field?2:what==='barrier'?2+Math.floor(random()*2):1,gap=98;
      if(field)makeRoom(row*gap+130);else makeRoom(row*gap+40);
      const from=end+(row>1?30:10);
      for(let i=0;i<row;i++)put(from+i*gap,f.floor);
      now={over:f,x:from,range:OVER[what],more:row-1,gap};end=from+(row-1)*gap+60;
      if(field){put(end+30,STORY_THINGS.tractor);person(end+72,'farmer',{left:true});end+=100}
      return;
    }
    // At home somebody has been waiting.
    if(what==='kiss'){
      // Afterwards she goes back into the house.
      const wife=person(X+63,'wife',{left:true}),door=X-8;
      now={stop:f,x:X+44,ms:3600,during(t){if(t>3400&&!wife.v){wife.f=FIGS.walk;wife.v=-52;wife.until=door}}};
      return;
    }
    // First the fright, then the finger on the button.
    if(NOTICE.includes(what)&&what!=='forgotStart'){
      now={stop:f,x:told.at(-2)==='GAP'?X:free(X+70),ms:3100,during(t){if(t>1700&&fig!==FIGS.press)become(FIGS.press)}};
      return;
    }
    // Room for two: whoever stops for a chat does not stand inside somebody else, not even behind the way.
    if(what==='talk'){
      let x=free(X+70,80);
      for(let i=0,q;i<8&&(q=things.find(o=>stays(o)&&o.x>x-24&&o.x<x+84));i++)x=free(q.x+75,80);
      now={stop:f,x,ms:3600};person(x+34,'listen',{left:true});return;
    }
    // Behind the curtain only the head can be seen.
    if(what==='shower'||what==='showerOpen'||what==='showerGarden'){
      const x=free(X+80,70),prop=what==='shower'?STORY_THINGS.curtain:what==='showerOpen'?STORY_THINGS.showerWalkin:STORY_THINGS.gardenShower;
      put(x,prop,{front:what==='shower',back:what!=='shower',cabin:true});end=Math.max(end,x+80);now={stop:f,x,ms:4600};return;
    }
    // First sit down on the table, then swing the legs up and lie down. Afterwards the same way back.
    if(what==='massage'){
      const x=free(X+80,90);
      put(x,f.floor,{own:true});const masseur=person(x+6,'masseur',{back:true,rest:FIGS.masseurWaits,busy:0});end=Math.max(end,x+80);
      now={stop:FIGS.tableSit,x,ms:8600,slow:650,during(t){
        become(t<1100||t>7700?FIGS.tableSit:t<2000||t>6900?FIGS.tableTurn:f);
        // Waves the hero nearer and starts only when somebody lies there.
        masseur.busy=smooth((t-2650)/400)*(1-smooth((t-6450)/400));
      }};
      return;
    }
    // What stands on the ground comes along with the world. At a place just passed on the way the hero stops beside it.
    const beside=told.length>1&&told.at(-2) in(BESIDE[what]||{});
    // In a hurry: the bush or the tree is close by, with nobody around.
    const hurry=told.at(-2)==='urgent';
    const x=hurry?free(X+110,125):beside?spot+BESIDE[what][told.at(-2)]:what==='drink'&&told.at(-2)==='banana'||NOTICE.includes(what)&&told.at(-2)==='GAP'?X:!told[1]?X:running?free(f.floor?end:X+70):free(X+(['bed','eat','draw'].includes(what)?70:48),what==='house'?82:62);
    if(f.floor||beside)end=Math.max(end,x+(hurry?150:70));
    if(what==='behindBush'){put(x,f.air.replace(/<g data-do="follow".*?<\/g>/,''),{front:true});now={stop:{...f,air:''},x,ms:4200};end=Math.max(end,x+150);return}
    now={stop:f,x,slow:what==='bed'?650:0,ms:LONG[what]||3000};
    // No shower is left standing where the house is: it has gone before the house grows.
    if(what==='house')for(const it of things)if(it.cabin)it.gone=true;
    if(f.floor)put(what==='house'?x-14:x,f.floor,{own:true,home:what==='house',up:what==='house'&&things.some(it=>it.cabin)?-1.2:0});
    // Seasonal home decoration (Christmas tree in Dec, New Year rocket, Easter/spring flowers, autumn pumpkin) at home before start and beside the house after finish.
    const homeDecorId=({christmas:'xmas',newyear:'silvesterRakete',easter:what==='house'?'easterWell':'flowerPot',spring:'flowerPot',summer:what==='house'?'flowerPot':'',autumn:'pumpkin'})[currentSeason()];
    if(homeDecorId&&STORY_THINGS[homeDecorId]&&!single&&!playlist&&(what==='house'||part==='before'&&told.length===1)){
      put(what==='house'?x+28:x-46,STORY_THINGS[homeDecorId],{back:true,own:true,minor:true,name:homeDecorId,up:what==='house'&&things.some(it=>it.cabin)?-1.2:0});
    }
  }
  // Changes from one figure to the next without a jump.
  const become=(f,withAir)=>{
    if(fig===f&&!withAir)return;
    from=pose;mix=0;fig=f;figTime=0;
    draw(withAir?f.air:'',effects);
  };
  function begin(){
    for(const it of things)it.g.remove();
    things=[];hills=[];done=[];missed=[];streets=[];region=[];marks=[];showered.clear();nextFlight=9000+random()*14000;alone=0;lampOn=lamp=0;lonely=0;red=null;launch=random()<.7?2+random()*6:0;eclipse=eclipses=cities=0;eclipseAt=random()<.6?3.2+random()*3:0;rockets=0;landing=landings=0;resting=new Set([...PEOPLE.run,...SIGHTS].filter(name=>(BIG.has(name.toLowerCase())||moves(name)&&!DRIVE[name]&&!ROAM[name])&&random()<.42));run=seconds=0;lost=repaired=false;lap=lapTime=0;laps=[];record=null;plan=[];told=[];met=[];now=null;
    X=0;end=0;grove=200;tip=-heroX-10;tipOn=1;up=0;upTo=1;speed=0;lift=0;running=false;visible=true;part='before';react=null;goalKm=10;paceSec=360;runMood='pannen';gag=null;
    gait=FIGS.walk;become(gait);from=null;opening=0;closing=0;arrived=false;snowing=0;snow=0;raining=0;wet=0;sunny=0;hatOn=0;night=0;
    if(!single)return;
    line_=single.line||LINES[0];
    // One motif alone: no opening, no rockets but the one that is wanted, and the right one on top of every bag.
    weather=single.weather;opening=opened;nextFlight=single.sky?3000:Infinity;launch=landing=eclipseAt=0;
    for(const [bag,name] of Object.entries(single.bags||{}))bags.set(bag,Array(9).fill(name));
    if(single.name==='eclipse')eclipseAt=.62;else if(ROCKETS.includes(single.name))launch=.62;else if(['catcher','capsule'].includes(single.name)){landing=.62;ship=single.name==='capsule'?'falcon':'starship'}
  }
  // How a motif can be seen: the plan of a short run, its weather and what has to come out of which bag. Null for what is only a part of others.
  let single=null,playlist=null;
  const ROCKETS=['starship','falcon','falconShip','ariane6','longMarch','electron'];
  const LANDS=[...REGIONS,...WARM,...WINTER,STREETS].flat(),WAYS=Object.values(RUN).flat(),STANDING=[['COFFEE'],['SHOES'],['load'],['shower'],['showerOpen'],['showerGarden'],['forgotStop'],['house','kiss'],['house','LAUNDRY'],...AFTER.home.map(what=>['house',what]),...[...Object.values(BEFORE).flat(),...AFTER.cool,...NOTICE,...WEAR].map(what=>[what]),...AFTER.finish,...AFTER.rest,...AFTER.outside];
  function alone_(name){
    const rules=STORY_RULES[name]||{},short=list=>list.filter(what=>what.includes(name)).sort((a,b)=>a.length-b.length)[0];
    if(rules.shown)return alone_(rules.shown);
    const kind=list=>(rules.weather||['mixed','sun','rain','winter'].filter(kind=>!list||!list.some(what=>UNFIT[kind].has(what))))[0];
    const run=(what,more)=>{const weather=more?.weather||(kind(what)==='mixed'?'sun':kind(what));return {name,weather:what.some(it=>UNFIT[weather].has(it))?kind(what):weather,plan:['START','RECORD',...({sun:['SUN'],rain:['WET'],winter:['SNOW']}[weather]||[]),...(more?.night?['NIGHT']:[]),...what,'RUN','END'],...more}};
    if(name==='RUN')return run(['RUN']);
    if(name==='eclipse')return run(['RUN','RUN'],{weather:'sun'});
    if(typeof COMBOS!=='undefined'&&COMBOS.CLUSTERS?.some(c=>c.id===name)){
      const c=COMBOS.CLUSTERS.find(it=>it.id===name);
      return run(['SHOW'],{cluster:c.id,weather:c.weather?.[0]||'sun'});
    }
    if([...ROCKETS,'catcher','capsule'].includes(name))return run(['RUN','RUN','RUN','RUN'],{bags:{rockets:name}});
    const line=LINES.find(it=>it.start!=='start'&&it.start===name||it.finish===name);
    if(line)return run(line.start===name?['RUN']:['FINISH'],{line});
    if(rules.sky)return run(['RUN'],{sky:true,bags:{sky:name}});
    if(LANDS.includes(name)||rules.half)return run(['RUN','RUN'],{land:name,weather:[...REGIONS,STREETS].flat().includes(name)?'sun':WINTER.flat().includes(name)&&!WARM.flat().includes(name)?'winter':'sun'});
    if(rules.leap&&!rules.sights)return run(['LEAP'],{bags:{leap:name}});
    if(rules.jump)return run(['LEAP'],{bags:{jumps:name}});
    if(rules.vault)return run(['STONE','VAULT'],{bags:{vault:name}});
    if(rules.runner)return {...run(['SHOW'],{bags:{runners:name}}),name:'OVERTAKER'};
    const way=short(WAYS)||rules.rush&&[name]||(rules.drone||rules.pram||rules.ten)&&[name];
    if(way)return run([...way]);
    if(rules.people||rules.sights||rules.dark)return run(['SHOW'],{night:!rules.people&&!rules.sights});
    const still=short(STANDING);
    return still?{name,weather:'mixed',plan:[...still,'END']}:null;
  }

  // ---- The mark gets up ----
  // Five strokes in the order of LIMBS: torso, two legs, two arms. The dot is the head.
  // First it is only the mark. Then it wakes up, waves, and runs over to its story.
  const WAKE=2600,CHANGE=3600,CHANGED=5400,OFF=6700,PACE_OUT=.135;
  // At the end it waves, runs back the same way and turns into the letter again.
  const FAREWELL=1500,TURN=350,BACK=1700,REST=250;
  let opened=OFF+3500,closing=0,closed=9000;
  // Without a mark the figure comes in from the left and leaves to the right, that far from its place.
  const aside=()=>logo?0:opening<opened?(opening-opened)*PACE_OUT/SCALE:Math.max(0,closing-FAREWELL)*PACE_OUT/SCALE;
  function drawOpening(){
    if(!logo){opened=(heroX+40)*SCALE/PACE_OUT;closed=FAREWELL+(width-heroX+60)*SCALE/PACE_OUT;return}
    const t=opening,c=closing,on=t<opened+600||c>0;
    prologue.style.display=on?'':'none';
    if(!on){logo.style.opacity=1;logo.style.transform='';return}
    const box=prologue.parentElement.getBoundingClientRect(),l=logo.parentElement.getBoundingClientRect(),place=strip.getBoundingClientRect(),size=logo.clientWidth||36,left=l.left-box.left+(l.width-size)/2,top=l.top-box.top+(l.height-size)/2;
    const zero=place.top-box.top+(60.5+SKY_EXTRA)*SCALE,home=left+size/2,goal=place.left-box.left+heroX*SCALE,way=(goal-home)/PACE_OUT,there_=FAREWELL+way;
    opened=OFF+way;closed=there_+TURN+BACK+REST;
    // How far the figure is, how much it is one, how much it runs and which way it looks.
    const x=c?Math.max(home,goal-Math.max(0,c-FAREWELL)*PACE_OUT):Math.min(goal,home+Math.max(0,t-OFF)*PACE_OUT);
    const q=c?1-smooth((c-there_-TURN)/BACK):smooth((t-CHANGE)/(CHANGED-CHANGE));
    const go=c?smooth((c-FAREWELL)/300)*(1-smooth((c-there_)/TURN)):smooth((t-OFF)/350);
    const side=c?1-2*smooth((c-FAREWELL+150)/300)+2*smooth((c-there_)/TURN):1;
    // When the figure has left, a new letter grows in the empty place. It makes room when the figure comes back.
    const grow=c?1-smooth((c-there_+900)/700):smooth((t-OFF-700)/900);
    logo.style.opacity=grow?1:0;
    logo.style.transform=grow&&grow<1?`translateY(${(1-grow)*30}px) scaleY(${.1+.9*grow})`:'';
    // Awake: first the dot looks around, then the strokes let go of each other.
    const wave=poseAt(FIGS.wave,c||Math.max(0,t-CHANGED)),jog=poseAt(FIGS.jog,Math.max(0,c?c-FAREWELL:t-OFF)),k=size/100;
    const now=wave.map((p,i)=>p.map((v,d)=>v+(jog[i][d]-v)*go)),mixed=(a,b)=>a.map((v,d)=>v+(b[d]-v)*q);
    const there=p=>[x+p[0]*side*SCALE,zero+p[1]*SCALE],here=p=>[left+p[0]*k,top+p[1]*k];
    const hop=q>0&&q<1?-Math.sin(q*Math.PI)*7:0;
    letter.setAttribute('d',strokes(start.strokes.map((l,i)=>l.map((p,j)=>{const m=mixed(here(p),there(now[LIMBS[i][Math.min(j,LIMBS[i].length-1)]]));return [m[0],m[1]+hop]}))));
    letter.setAttribute('stroke-width',(start.weight*k+(3.6*SCALE-start.weight*k)*q).toFixed(2));
    const look=!c&&t>WAKE&&t<CHANGE?-Math.abs(Math.sin((t-WAKE)/(CHANGE-WAKE)*Math.PI*2))*3:0,dot=mixed(here(start.dot),there(now[0]));
    letterDot.setAttribute('cx',dot[0].toFixed(1));letterDot.setAttribute('cy',(dot[1]+look+hop*1.6).toFixed(1));letterDot.setAttribute('r',(start.radius*k+(5*SCALE-start.radius*k)*q).toFixed(2));
    // The line runs ahead, below the name and on into the strip. On the way back it follows and is gone in the end.
    const lead=c?26-40*smooth((c-there_)/TURN):26*smooth((t-OFF+500)/500),end=x+lead,floor=zero+GROUND*SCALE,line=c?c<there_+TURN:t>OFF-500;
    letter.style.opacity=letterDot.style.opacity=c?1:t<opened?1:0;
    threadDot.style.opacity=line&&(c||t<opened)?1:0;
    thread.setAttribute('d',line?`M${home-14} ${floor}H${end.toFixed(1)}`:'M-99 0h0');
    thread.style.opacity=c?1:1-smooth((t-opened)/600);
    threadDot.setAttribute('cx',end.toFixed(1));threadDot.setAttribute('cy',floor);
  }

  // ---- Time ----
  const ECLIPSE=15000;
  const toward=(value,goal,most)=>value+Math.max(-most,Math.min(most,goal-value));
  function step(dt){
    opening+=dt;
    if(opening<opened){
      if(!logo){up=1;pose=poseAt(FIGS.jog,opening);tip=X+aside()+26/SCALE}
      return;
    }
    // It arrives as it left the mark, still running.
    if(!arrived){arrived=true;up=1;tip=26/SCALE;pose=poseAt(FIGS.jog,logo?opened-OFF:opened);from=pose;mix=0;speed=PACE_OUT*1000/SCALE}
    time+=dt;figTime+=dt;setStones();
    snowing=Math.max(0,snowing-dt);snow=toward(snow,snowing?1:0,dt/1500);raining=Math.max(0,raining-dt);wet=toward(wet,raining?1:0,dt/900);if(sunny)sunny=Math.min(1,sunny+dt/1500);
    // When a passing shower ends, passersby fold their umbrellas away.
    if(!wet)for(const it of things)if(it.f&&/Wet$/.test(it.f.name)&&FIGS[it.f.name.replace(/Wet$/,'')]){it.f=FIGS[it.f.name.replace(/Wet$/,'')];draw(it.f.floor+it.f.air,it.extra)}
    hatOn=toward(hatOn,(weather==='winter'||weather==='sun')&&(running||part==='before'&&told.slice(0,-1).some(what=>WEAR.includes(what)))?1:0,dt/300);dusk=toward(dusk,night,dt/2600);lamp=toward(lamp,lampOn,dt/260);
    while(!now)next();
    const [,slope,size]=heightAt(X),act=now;
    let want=gait===FIGS.run?100:gait===FIGS.jog?62:30;
    if(running){want=timing(dt);if(want>86)gait=FIGS.run;else if(want<74)gait=FIGS.jog}
    if(slope>0)want=30;else if(slope<0)want=70;
    let own=false;
    if(act.stop){
      // Hops onto the stone instead of walking into it.
      if(act.hop&&!act.t&&act.x-X<13){own=true;become(act.stop,true)}
      if(!act.t&&act.x-X<=.6){act.t=1;become(act.stop,act.stop!==FIGS.jog)}
      if(act.t){own=true;want=speed=0;if(up>.98)act.t+=dt;act.during?.(act.t);if(act.t>act.ms){visible=true;now=null;own=false;gait=pace()}}
      else want=Math.min(want,Math.max(14,(act.x-X)*3.2));
    }else if(act.pass!==undefined){if(X>=act.pass){now=null;act.then()}}
    else if(act.end){
      own=true;want=speed=0;act.t+=dt;
      if(single&&act.t>1300&&!things.length)return begin();
      if(!act.t0){act.t0=1;become(FIGS.wave)}
      // As soon as the stage is empty, the figure goes home into the mark, or away.
      if(closing||act.t>1300&&Math.abs(tip-X-26/SCALE)<1){
        closing+=dt;
        if(!logo&&closing>FAREWELL&&fig!==FIGS.jog)become(FIGS.jog);
        if(closing>=closed)return begin();
      }
    }
    else if(act.over){
      own=X-act.x>act.range[0];
      if(X-act.x>act.range[1]){if(act.more){act.more--;act.x+=act.gap}else now=null;own=false}else if(own){
        if(fig!==act.over)become(act.over,act.over.once||Boolean(act.over.air));
        want=act.gap?115:60;
        // Some jumps go along with the way: hands on the stone when the hero is above it.
        if(act.over.once){const n=act.over.keys.length,[a,b]=act.range;figTime=Math.max(0,Math.min(1,(X-act.x-a)/(b-a)))*act.over.time*(n-1)/n}
      }
      if(act.hit&&X>act.x-7){act.hit();act.hit=null}
    }else if(act.rush){
      if(!act.t&&X>=act.x){act.t=1;become(act.rush,!act.group);if(act.rush===FIGS.music)fig={...FIGS.jog,air:FIGS.music.air}}
      if(act.t){
        own=true;act.t+=dt;want=SPEED[act.rush.name]||62;
        // The dog comes from behind and gives up again.
        if(act.rush===FIGS.chased||act.rush===FIGS.haunted)effects.setAttribute('transform',`translate(${(-150*Math.max(0,1-act.t/900)-190*Math.max(0,(act.t-act.ms+700)/700)).toFixed(1)} 0)`);
        // The drone comes from behind, films for a while and flies ahead.
        if(DRONES.includes(act.rush.name))effects.setAttribute('transform',`translate(${(-170*Math.max(0,1-act.t/1500)**2+420*Math.max(0,(act.t-act.ms+1300)/1300)**2).toFixed(1)} 0)`);
        // This one keeps company for a while and then runs ahead.
        if(act.rush===FIGS.withDog)effects.setAttribute('transform',`translate(${(-190*Math.max(0,1-act.t/1300)+230*Math.max(0,(act.t-act.ms+1000)/1000)).toFixed(1)} 0)`);
        if(act.t>act.ms){now=null;own=false;effects.removeAttribute('transform');
          // Somebody else takes the pram and goes ahead with it.
          if(PRAMS.includes(act.rush.name))person(X+20,act.rush.name,{v:125}).up=1;
          for(const it of things)if(it.group)it.gone=true}
      }
    }
    speed+=(want*(.45+.55*size)-speed)*Math.min(1,dt/160);
    X+=speed*dt/1000;count(dt);
    // Running without the watch: this piece will be missing.
    if(running&&!record){const last=missed.at(-1);if(last?.open)last.b=X;else missed.push({a:X,b:X,open:true})}
    else if(missed.at(-1)?.open){missed.at(-1).b=X;missed.at(-1).open=false}
    const [height,rise]=heightAt(X);
    if(!own){
      if(react&&(react.left-=dt)<=0)react=null;
      if(!react&&running&&!rise&&Math.abs(lift)<2&&typeof COMBOS!=='undefined'){
        const hit=things.find(o=>!o.reacted&&!o.gone&&!o.land&&o.up>.6&&Math.abs(o.x-X)<(o.sky?90:52)&&COMBOS.react(nameOf(o)));
        if(hit){hit.reacted=true;const poseName=COMBOS.react(nameOf(hit));if(FIGS[poseName])react={fig:FIGS[poseName],left:1050}}
      }
      const nextFig=rise>0?FIGS.uphill:rise<0?FIGS.downhill:react?react.fig:gait;
      become(nextFig,Boolean(react&&nextFig===react.fig&&fig!==nextFig&&nextFig.air));
    }else react=null;
    mix=Math.min(1,mix+dt/(now?.slow||280));
    const q=smooth(mix),next_=poseAt(fig,figTime);
    pose=from&&mix<1?next_.map((p,i)=>p.map((v,d)=>from[i][d]+(v-from[i][d])*q)):next_;
    // The poses for up and down bring half a step of height themselves.
    lift+=((height<0?height:Math.max(0,height-(rise?8.5:0)))-lift)*Math.min(1,dt/90);
    // Whoever is slow does not stay in front of a hero who has stopped.
    const stay=now?.stop&&now.t;
    wait(dt);
    for(const it of things)if(it.distant)it.x+=speed*dt/1000*.72;
    // An aeroplane passes the runner at the same pace, whether the runner stands or hurries.
    for(const it of things)if(it.fly)it.x+=speed*dt/1000;
    // Parachutists, paragliders and hang gliders descend from high up and touch down gently in view ahead of the runner.
    for(const it of things)if(it.drop){
      if(it.dropY>0){
        it.x+=speed*dt/1000*.85;
        it.dropY=Math.max(0,it.dropY-it.dropV*dt/1000);
        if(it.dropY===0){it.v=0;it.landed=1}
      }else if(it.landed)it.landed=Math.min(1000,it.landed+dt);
    }
    // Whoever overtakes really gets past, however fast the hero runs.
    const past=v=>v>60&&v<200?Math.max(v,speed+58):v;
    for(const it of things)if(it.ola)it.busy=smooth(1.25-Math.abs(it.x-X-14)/36);
    // Whoever has run away over the end of the line does not wait there to be met again.
    for(const it of things)if(!it.hold&&it.x>tip+4&&it.v>FAST&&(it.passed||=it.up>.5))it.gone=true;
    for(const it of things){if(it.x<=it.until){it.gone=true;it.up=0}if(it.lives&&(it.distant||it.x<tip-30))it.age+=dt;// What stands further ahead sets off when the way has got there.
      it.x+=it.held||it.rests||!it.hold&&!it.up&&it.x>tip+4?0:(stay&&it.f&&it.v>0&&it.v<40&&Math.abs(it.x-X)<52?it.v+45:it.act||it.hold?it.v:past(it.v))*dt/1000;if(!it.hold||it.gone)it.up=toward(it.up,!it.gone&&it.x<=tip+4?1:0,dt/420)}
    // Sprinters take off from the blocks, accelerate into a run and finish in a full sprint.
    for(const it of things)if(it.sprint&&!it.held&&!red&&it.up>.8&&(it.sprint.at>0||it.x-X<260)){
      const sp=it.sprint;sp.at+=dt;
      if(sp.stage===0&&sp.at>=sp.wait){sp.stage=1;it.f=FIGS.runNumber;draw(it.f.floor+it.f.air,it.extra)}
      if(sp.stage===1){it.v=Math.min(125,65+(sp.at-sp.wait)/8);if(sp.at>=sp.wait+700){sp.stage=2;it.f=FIGS.sprint;draw(it.f.floor+it.f.air,it.extra);it.v=190}}
    }
    for(const it of things)if(it.act){
      const what=it.act[0],long=TAKES[what]||0;it.at+=dt;
      if(what==='come'&&it.x>X-heroX*.55)it.at=long;
      const q=long?Math.min(1,it.at/long):1,bow=Math.sin(q*Math.PI),keep=smooth(Math.min(q,1-q)*4);let turn='',high=0;it.face=1;
      if(what==='wheelie')turn=`rotate(${(-40*keep).toFixed(1)} -14 0)`;
      else if(what==='stoppie')turn=`rotate(${(34*keep).toFixed(1)} 14 0)`;
      else if(what==='hop')high=9*Math.abs(Math.sin(q*Math.PI*2));
      else if(what==='flip'){high=9*bow;turn=`rotate(${(-360*smooth(q)).toFixed(1)} 0 -23)`}
      // Turns round, rides back for a while and turns again. The spin goes on the rear wheel, twice.
      else if(what==='turn')it.face=1-2*smooth(Math.min(q,1-q)*7);
      else if(what==='spin'){it.face=Math.cos(q*Math.PI*4);turn=`rotate(${(-34*keep).toFixed(1)} -14 0)`}
      // Stays near the hero for the show and then rides off.
      it.v=speed+(what==='come'?95:what==='turn'?10+55*it.face:what?24:100);
      it.inner.setAttribute('transform',`translate(0 ${(-high).toFixed(1)}) scale(${(Math.abs(it.face)<.05?.05:it.face).toFixed(2)} 1) ${turn}`);
      if(it.at>=long&&it.act.length){it.act.shift();it.at=0}
    }
    // A boat needs water. At the shore it turns round and paddles back.
    for(const it of things)if(it.shore){
      const [a,b]=it.shore;
      it.way??=1;it.face??=1;
      if(it.x>=b)it.way=-1;else if(it.x<=a)it.way=1;
      it.x=Math.max(a,Math.min(b,it.x));
      it.face=toward(it.face,it.way,dt/350);it.v=34*it.face;
      it.inner.setAttribute('transform',`scale(${(it.face||.01).toFixed(2)} 1)`);
    }
    const goal=tipOn?X+ahead():X+aside()+26/SCALE;
    tip+=Math.max(-dt*.55,Math.min(dt*.45,goal-tip));
    if(tip>=X||!upTo)up=toward(up,upTo,dt/450);
    if(up<.98&&upTo)figTime=Math.min(figTime,1);
    fill(dt);visit(dt);
    // Once on a run at most a rocket starts far away, where there is a gap in the landscape.
    if(launch&&running&&weather!=='rain'&&X>marks[0]+KILOMETRE*launch){
      // The landscape waits until it has the sky to itself. Far away as it is, it stays in view for long.
      const x=X+ahead()-60,edge=X+width-heroX+30;
      grove=Math.max(grove,edge+10);
      if(!red&&!things.some(o=>(o.land||o.grove)&&o.x+(o.half||20)>x-45)){ship=pick('rockets',ROCKETS);put(x,STORY_THINGS[ship],{sky:true,flat:true,up:1,hold:true,distant:true,age:950,lives:true});launch=0;rockets++;grove=edge+430;nextFlight=Math.max(nextFlight,14000);
        // The ship needs its time in space. Reusable rockets return later for a landing.
        const back=(X-marks[0])/KILOMETRE+1.2+random()*.8;if(back<goalKm-.8&&(ship==='starship'||ship==='falcon'||ship==='falconShip'))landing=back;
      }
    }
    if(landing&&running&&X>marks[0]+KILOMETRE*landing){
      const x=X+ahead()-60,edge=X+width-heroX+30;
      grove=Math.max(grove,edge+10);
      if(!red&&!things.some(o=>(o.land||o.grove)&&o.x+(o.half||20)>x-45)){const isFalcon=ship==='falcon'||ship==='falconShip';put(x,STORY_THINGS[isFalcon?'capsule':'catcher'],{sky:true,flat:true,up:1,hold:true,distant:true,age:0,lives:true});landing=0;landings++;grove=edge+(isFalcon?380:330);nextFlight=Math.max(nextFlight,12000)}
    }
    // On a sunny day the sun may go dark for a moment, once on a run at most.
    if(eclipseAt&&running&&weather==='sun'&&!night&&X>marks[0]+KILOMETRE*eclipseAt){eclipse=1;eclipseAt=0;eclipses++}
    if(eclipse&&(eclipse+=dt)>ECLIPSE)eclipse=0;
    // Flashes once somebody comes past.
    for(const it of things)if(it.trap&&!it.lives&&X>it.x-46){it.lives=true;it.age=1}
    // Now and then something flies past high above, in one direction or the other. Not in the snow, and not at the finish.
    if(!playlist&&running&&!snowing&&weather!=='rain'&&marks.length<goalKm-1&&(nextFlight-=dt)<0){
      const realistic=!!activeTheme()?.realistic;
      const skyPool=Object.keys(SKY).filter(k=>(!night||!DAYLIGHT.includes(k))&&(!realistic||!isFictional(k)));
      if(skyPool.length){
        const name=skyPool.length===Object.keys(SKY).length?pick('sky',skyPool):skyPool[Math.floor(random()*skyPool.length)],back=random()<.4,v=SKY[name];
        const dropMode=STORY_RULES[name].drop,top=STORY_RULES[name].deep,html=back?mirrored(STORY_THINGS[name]):STORY_THINGS[name];
        const liftSky=SKY_EXTRA>0?SKY_EXTRA*(.15+random()*.62):0;
        if(dropMode){
          // Descend from the top of the sky in 5-7s and land gently right ahead of the runner inside the visible viewport.
          const startY=64+(SKY_EXTRA>0?SKY_EXTRA*(.7+random()*.24):0),span=Math.max(120,width-heroX);
          const dropV=startY/(5+random()*2.2);
          const drift=dropMode==='chute'||dropMode==='balloon'?(back?-1:1)*(4+random()*5):dropMode==='glide'?(back?-1:1)*(14+random()*6):(back?-1:1)*(24+random()*10);
          const spawnX=dropMode==='chute'||dropMode==='balloon'?X+span*(.45+random()*.35):dropMode==='glide'?(back?X+span*(.68+random()*.24):X+span*(.18+random()*.24)):(back?X+span*(.78+random()*.18):X+span*(.04+random()*.2));
          put(spawnX,html,{name,sky:true,up:1,hold:true,flat:true,drop:dropMode,dropY:startY,dropV,back,landed:0,v:drift,shift:random()*6000});
        }else if(top){
          // Close by it is large, far away small, pale and slow. With extra sky, aircraft soar much higher overhead.
          const [size,strength,pace,high]=pick('distance',DISTANCES);
          put(back?X+width-heroX+90:X-heroX-50,`<g transform="translate(0 ${(-high-liftSky-top*size).toFixed(1)}) scale(${size})" opacity="${strength}">${html}</g>`,{name,sky:true,up:1,hold:true,flat:true,fly:true,v:back?-(v+30)*pace:v*pace});
        }else put(back?X+width-heroX+90:X-heroX-50,liftSky?`<g transform="translate(0 ${(-liftSky).toFixed(1)})">${html}</g>`:html,{name,sky:true,up:1,hold:true,flat:true,fly:!back,v:back?-v*.6:v});
      }
      nextFlight=26000+random()*22000;
    }
    // The landscape behind, piece after piece with a gap in between. Only a town stands close together.
    const edge=X+width-heroX+30;
    if(edge>grove){
      if(!streets.length&&!region.length){
        const themedLands=activeTheme()?.lands?.filter(n=>n in STORY_THINGS);
        if(playlist?.lands.length)region=[playlist.lands[playlist.nextLand++%playlist.lands.length]];
        else if(single?.land)region=[single.land];
        else if(themedLands?.length)region=[themedLands[Math.floor(random()*themedLands.length)]];else{
        const kind=weather==='winter'?'WINTER':weather==='rain'||random()<(weather==='sun'?.4:.7)?'REGIONS':'WARM',places={WINTER,REGIONS,WARM}[kind];
        // One group of cities per run at most: the others wait in their own bag for the next runs, and woods and villages keep their place.
        const abroad=!cities&&random()<.25&&places.some(isCity),place=pick(kind+(abroad?' city':''),places.filter(place=>isCity(place)===abroad));
        if(abroad)cities++;
        region=place.length>3?[...some('region '+place[0]+place[1],place,3)]:[...place];
        }
      }
      let name=streets.shift()||region.shift();
      if(name==='CITY'){streets=STREETS.map(()=>pick('street',STREETS));name=streets.shift()}
      const half=HALF[name]||(STREETS.includes(name)?56:30),x=Math.max(edge,grove)+half,trees=things.find(o=>o.grove&&Math.abs(o.x-x)<half+44);
      // Behind the trees at the way it tries again, never nearer to the piece before.
      if(trees){grove=Math.max(grove+10,trees.x+45);(STREETS.includes(name)?streets:region).unshift(name)}
      else{
        if((running||x>width)&&!now?.end&&!told.includes('FINISH'))put(x,name==='billboard'?STORY_THINGS.billboard+pick('posters',POSTERS):STORY_THINGS[name],{back:true,land:true,name,half});
        // Nothing is shown yet, but what belongs to the gate at the start is not lost.
        else if(line_.after?.includes(name)&&!told.includes('FINISH')&&!running)region.unshift(name);
        grove=x+half+(streets.length?2:170+random()*200);
      }
    }
  }
  function paint(){
    showWatch();
    drawOpening();
    const left=X-heroX;
    things=things.filter(it=>{
      if(it.x<left-Math.max(120,it.half||0)||it.v>0&&it.x>left+width+60||it.gone&&it.up<=0){it.g.remove();return false}
      if(it.drop){
        const [gh,,gs]=heightAt(it.x),dy=-(gh+it.dropY);
        const dir=it.back?-1:1;
        let rot=0;
        if(it.dropY>0){
          if(it.drop==='glider'){
            const flare=it.dropY<18?1-it.dropY/18:0;
            rot=dir*(7-19*smooth(flare));
          }else if(it.drop==='balloon'){
            rot=Math.sin(time/750+(it.shift||0))*2.5*Math.min(1,it.dropY/14);
          }else{
            rot=Math.sin(time/480+(it.shift||0))*(it.drop==='chute'?7.5:5)*Math.min(1,it.dropY/14);
          }
        }
        const burner=it.g.querySelector('[data-burner]');
        if(burner)burner.setAttribute('opacity',it.dropY>4&&Math.sin(time/950+(it.shift||0))>.68?'.92':'0');
        const sc=gs+(1-gs)*smooth(Math.min(1,it.dropY/48));
        it.g.setAttribute('transform',`translate(${(it.x-left).toFixed(1)} ${dy.toFixed(1)})`+(Math.abs(sc-1)>.001?` scale(${sc.toFixed(3)})`:'')+(Math.abs(rot)>.1?` rotate(${rot.toFixed(1)} 0 -16)`:''));
        if(it.landed){
          const q=smooth(it.landed/900);
          const chute=it.g.querySelector('[data-chute]');
          if(chute)chute.setAttribute('transform',`translate(${(-10*q).toFixed(1)} ${(22*q).toFixed(1)}) scale(${(1+.12*q).toFixed(2)} ${(1-.78*q).toFixed(2)})`);
          const wing=it.g.querySelector('[data-wing]');
          if(wing)wing.setAttribute('transform',`rotate(${(10*q).toFixed(1)} 0 -4)`);
        }
        return true;
      }
      // Everything grows out of the line. Above the ground it cannot come from below, there it gets bigger.
      const [height,,size]=it.flat||it.land||it.name==='senke'?[0,0,1]:heightAt(it.x),high=height>1||FRONT_EXTRA>0,k=size*(high?smooth(it.up):1);
      it.g.setAttribute('transform',`translate(${(it.x-left+(it.shake||0)).toFixed(1)} ${(-height+(high?0:(1-it.up)**2*RISE)).toFixed(1)})`+(Math.abs(k-1)>.001?` scale(${k.toFixed(3)})`:''));
      if(it.grove)it.g.style.opacity=size<.72?(0.62+0.38*(size/.72)).toFixed(2):'';
      if(it.f){
        if(it.g.dataset.motif!==it.f.name)it.g.dataset.motif=it.f.name;
        const at=time+it.shift,t=it.reverse?it.f.time-at%it.f.time:at,own=poseAt(it.f,t),calm=it.calm&&ON_FOOT.includes(it.f.name),rest=calm?poseAt(it.f.name==='joggling'?FIGS.juggler:FIGS.listen,time):it.rest&&poseAt(it.rest,t),busy=calm?1-it.calm:it.busy,joints=rest?rest.map((p,i)=>p.map((v,d)=>v+(own[i][d]-v)*busy)):own;
        it.body.setAttribute('d',bodyPath(joints));
        it.head.setAttribute('cx',joints[0][0].toFixed(1));it.head.setAttribute('cy',joints[0][1].toFixed(1));
        // Whoever juggles keeps the balls in the air, also while waiting.
        animate(it.extra,joints,calm&&it.f.name==='joggling'?time:t);
      }else animate(it.g,pose,it.age??time+(it.shift||0));
      return true;
    });
    // Grey is the way ahead, blue what the watch has recorded, pink dots what it has missed.
    const way=(a,b)=>{
      a=Math.max(a,left-20);b=Math.min(b,left+width+20,tip);
      if(b<=a)return '';
      const xs=[a,b];
      for(const h of hills)for(let d=0;d<=h.length;d+=h.bridge||h.far?10:1)if((h.bridge||h.far||(h.dip?[0,60,120,180]:[0,56,86,142]).includes(d))&&h.x+d>a&&h.x+d<b)xs.push(h.x+d);
      // An area instead of a stroke, so that it gets thinner in the distance.
      const edge=xs.sort((m,n)=>m-n).map(x=>{const [height,,size]=heightAt(x);return [(x-left).toFixed(1),GROUND-height,1.7*size]});
      return 'M'+edge.map(([x,y,w])=>x+' '+(y-w).toFixed(1)).join('L')+'L'+edge.reverse().map(([x,y,w])=>x+' '+(y+w).toFixed(1)).join('L')+'Z';
    };
    // Where somebody ran without the watch there is no line, only pink dots for what is missing.
    missed=missed.filter(m=>m.b>left-30);
    let at=left-20,line='',dots='';
    for(const {a,b} of missed)if(b-a>6){
      line+=way(at,a);at=b;
      for(let x=Math.ceil((a+4)/9)*9;x<b-2;x+=9)if(x>left-20){const [height,,size]=heightAt(x),r=2*size;dots+=`M${(x-left-r).toFixed(1)} ${(GROUND-height).toFixed(1)}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`}
    }
    ground.setAttribute('d',!(closing&&logo)&&line+way(at,tip)||'M-99 0h0');
    missing.setAttribute('d',!(closing&&logo)&&dots||'M-99 0h0');
    tipDot.style.opacity=closing&&logo?0:1;
    tipDot.setAttribute('cx',(tip-left).toFixed(1));tipDot.setAttribute('cy',(GROUND-heightAt(tip)[0]).toFixed(1));
    done=done.filter(r=>r.b>left-30);hills=hills.filter(h=>h.x+h.length>left-60);
    const all=record?[...done,{a:record.a,b:X}]:done;
    while(recorded.children.length<all.length)recorded.append(piece('path',{fill:'#3a45d6'}));
    while(recorded.children.length>all.length)recorded.lastChild.remove();
    all.forEach((r,i)=>recorded.children[i].setAttribute('d',way(r.a,r.b)||'M-99 0h0'));
    body.setAttribute('d',bodyPath(pose));
    head.setAttribute('cx',pose[0][0].toFixed(1));head.setAttribute('cy',pose[0][1].toFixed(1));
    hero.dataset.role='hero';hero.dataset.motif=react?.upper?react.fig.name:fig.name;
    hero.setAttribute('transform',`translate(${(heroX+aside()).toFixed(1)} ${(-lift+(FRONT_EXTRA?0:(1-up)**2*RISE)).toFixed(1)}) scale(${(heightAt(X)[2]*(FRONT_EXTRA?smooth(up):1)).toFixed(3)})`);
    const dip=hills.some(h=>h.dip&&h.x<left+width+40&&h.x+h.length>left-40)?22:hills.some(h=>h.far&&h.far.some(s=>s>1)&&h.x<left+width+40&&h.x+h.length>left-40)?14:0,cam=Math.max(0,-lift-FRONT_EXTRA);
    clipRect.setAttribute('height',(92.6+SKY_EXTRA+FRONT_EXTRA+dip).toFixed(1));
    svg.setAttribute('viewBox',`0 ${(VIEW_TOP+cam).toFixed(1)} ${width} ${VIEW_HEIGHT}`);
    hero.style.opacity=visible&&(!logo||opening>=opened&&!closing)?1:0;
    effects.style.opacity=mix;
    animate(effects,pose,time);
    // The sky darkens for the eclipse as it does at night.
    const part_=eclipse/ECLIPSE,cover=eclipse?smooth((part_-.32)/.1)*smooth((.68-part_)/.1):0,gloom=Math.max(dusk,.85*cover);
    // Night: light lines on dark ground, neon clothes and a lamp on the head.
    if(gloom!==shown){
      shown=gloom;
      const mixed=(day,late)=>`color-mix(in srgb,${late} ${(gloom*100).toFixed(0)}%,${day})`;
      for(const [day,[name,late]] of Object.entries(COLOURS))gloom?svg.style.setProperty('--'+name,mixed(day,late)):svg.style.removeProperty('--'+name);
      body.style.stroke=gloom?mixed('#20242f','#e6ff3d'):'var(--ink,#20242f)';
      dark.setAttribute('opacity',gloom);stars.setAttribute('opacity',gloom);
    }
    beam.setAttribute('opacity',(running?Math.max(gloom*.38,lamp*(.6-.22*gloom)):0).toFixed(2));
    beam.setAttribute('transform',`translate(${pose[0][0].toFixed(1)} ${pose[0][1].toFixed(1)})`);
    // The hat sits on the head, whichever way that points.
    hats.setAttribute('opacity',hatOn.toFixed(2));
    if(hatOn){
      const [[hx,hy],[nx,ny]]=pose;wool.style.display=weather==='winter'?'':'none';cap.style.display=weather==='sun'?'':'none';
      hats.setAttribute('transform',`translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${(Math.atan2(hx-nx,ny-hy)*180/Math.PI*.8).toFixed(1)})`);
    }
    const sunY=-44-SKY_EXTRA*.58;
    sun.setAttribute('opacity',(sunny*(1-dusk)).toFixed(2));
    if(sunny)sun.setAttribute('transform',`translate(${(width*.86).toFixed(1)} ${sunY.toFixed(1)}) rotate(${(time/90%360).toFixed(1)})`);
    shade.setAttribute('opacity',eclipse?1:0);ring.setAttribute('opacity',cover.toFixed(2));
    if(eclipse)for(const e of [shade,ring])e.setAttribute('transform',`translate(${(width*.86+(e===shade?44*(.5-part_)*(Math.abs(part_-.5)<.12?.25:1):0)).toFixed(1)} ${sunY.toFixed(1)})`);
    drops.setAttribute('opacity',(wet*(weather==='rain'?.72+.28*Math.sin(time/5200):1)).toFixed(2));
    if(wet){
      let d='';
      const fallH=66+SKY_EXTRA;
      for(let i=0;i<width/13;i++){
        const fall=(time/(620+i%4*90)+i*.618)%1,x=((i*61.7-X-fall*16)%(width+20)+width+20)%(width+20)-10;
        d+=`M${x.toFixed(1)} ${(fall*fallH-fallH).toFixed(1)}l-1.8 6`;
      }
      drops.setAttribute('d',d);
    }
    flakes.setAttribute('opacity',(snow*(.7+.3*Math.sin(time/6100))).toFixed(2));
    if(snow){const snowH=64+SKY_EXTRA;[...flakes.children].forEach((e,i)=>{
      const fall=(time/(2600+i%5*500)+i*.618)%1,x=((i*97.3-X*.8+Math.sin(time/900+i)*5)%(width+20)+width+20)%(width+20)-10;
      e.setAttribute('cx',x.toFixed(1));e.setAttribute('cy',(fall*snowH-snowH+2).toFixed(1));
    })}
  }

  // ---- Playing ----
  let playing=!calm,frame=0,before=0,seen=false;
  // Everything in the picture by its name, for reactions and tools. The landscape and the sky are part of it.
  const nameOf=o=>o.f?.name||o.name||Object.keys(STORY_THINGS).find(k=>STORY_THINGS[k].length>30&&o.src===STORY_THINGS[k])||'';
  const cover_=()=>eclipse>0;
  const near_=()=>[...new Set([fig.name,...(eclipse>ECLIPSE*.35&&eclipse<ECLIPSE*.65?['eclipse']:[]),...things.filter(o=>o.up>.8&&o.x>X-heroX*.5&&o.x<X+ahead()*.8).map(nameOf)])];
  const advance=ms=>{for(let i=0;i<ms;i+=16)step(16);paint();return {told:[...told],line:[line_.start,line_.finish],near:near_(),rockets,landings,ship,eclipses,eclipse:cover_(),figure:fig.name,moved:figTime,crowd:crowd(),who:[...new Map(things.filter(o=>!o.land&&!o.sky&&!o.stone&&!o.gone&&!o.minor&&o.x>X-heroX&&o.x<X+width-heroX).map(o=>[o.scene,(o.f?.name||o.name||Object.keys(STORY_THINGS).find(k=>STORY_THINGS[k].length>30&&o.src===STORY_THINGS[k])||'?')+(Math.abs(o.v)>FAST?'>':'')])).values()].join(' '),crossed:(()=>{const all=things.filter(o=>stays(o)&&!o.minor&&o.up>.5&&o.x>X-heroX*.8&&o.x<X+ahead());return all.flatMap(a=>all.filter(b=>b.scene>a.scene&&Math.abs(a.x-b.x)<(a.f&&b.f?18:30)).map(b=>[a,b].map(o=>o.f?.name||o.name||o.g.innerHTML.length).join('+')))})(),flying:things.filter(o=>o.fly).map(o=>[o.g.dataset.n||=String(++flights),o.x-X]),beside:things.some(o=>o.home&&o.up>.05)&&things.some(o=>o.cabin&&o.up>.05),waiting:things.filter(o=>o.held).length,scene:things.map(o=>o.land?o.name:'').join(' '),stuck:things.some(o=>(o.sky||o.air)&&o.held),umbrellas:things.some(o=>/Wet$/.test(o.f?.name)),wet:wet>0,falling:snow>0||wet>0,watch:(watch?.textContent||''),run,seconds,paused:watch?.classList.contains('paused'),marks:[...marks],laps:[...laps],red:!!red,moving:red?things.filter(o=>!o.sky&&!o.air&&!o.land&&!o.shore&&!o.held&&o.up>.5&&Math.abs(o.v)>3&&(o.v>0?o.x<red.left+20&&o.x>red.left-20:o.x>red.right-10&&o.x<red.right+20)).length:0,strangers:part==='after'&&now&&X>marks[0]+KILOMETRE*goalKm+60?things.filter(o=>!o.gone&&o.way_).length:0,land:things.filter(o=>o.land&&!o.gone).length,packed:things.some(o=>o.land&&things.some(q=>q!==o&&(q.land?Math.abs(q.x-o.x)<o.half+q.half+(STREETS.includes(o.name)&&STREETS.includes(q.name)?0:165):q.grove&&Math.abs(q.x-o.x)<o.half+20))),weather,goalKm,paceSec,mood:runMood,season:currentSeason(),misfit:[...things.filter(o=>o.land&&(weather==='winter'||weather==='rain')&&WARM.flat().includes(o.name)&&!REGIONS.flat().includes(o.name)).map(o=>o.name),...met.filter(what=>part==='run'&&UNFIT[weather].has(what)&&!showered.has(what))].join(),company:!!now?.t&&now.pass===undefined||told.at(-1)==='urgent'||things.some(o=>!o.land&&!o.sky&&!o.grove&&!o.stone&&!o.flat&&Math.abs(o.x-X)<240),crowded:things.some(o=>o.stone&&things.some(q=>q!==o&&!q.land&&!q.v&&!q.flat&&!q.grove&&Math.abs(q.x-o.x)<22)),met:[...met],now:now?.stop?.name||now?.rush?.name||'',X,part,running,blocked:!!now?.stop&&!!now.t&&(things.some(o=>o.street&&X>o.x+o.street[0]-4&&X<o.x+o.street[1]+4)||hills.some(h=>!h.far&&X>h.x&&X<h.x+h.length)),things:things.length}};
  const loop=at=>{
    const dt=Math.min(50,at-before);
    before=at;
    if(dt>0){step(dt);paint()}
    frame=requestAnimationFrame(loop);
  };
  function play(){
    cancelAnimationFrame(frame);frame=0;
    strip.ariaLabel=strip.title=label(playing);
    if(playing&&strip.clientWidth){before=performance.now();frame=requestAnimationFrame(loop)}
    // The mark is never left halfway when nobody sees the story.
    if(logo&&!strip.clientWidth){logo.style.opacity='';logo.style.transform=''}
  }
  // A number asked for before the strip has its size counts from then on.
  let wanted;
  const restart=number=>{if(!seen)wanted=number;seed=number;bags=new Map();single=null;playlist=null;begin();paint()};
  // Plays one motif again and again, until restart. Says whether there is anything to be seen of it.
  const show=name=>{const it=alone_(name);if(!it)return false;seed=1;bags=new Map();playlist=null;single={...it,asked:name};begin();paint();return true};
  // Continuous mix strip: keeps running without restarting from zero, shows newly added motifs right away and loops the active selection.
  const mix_=({lands=[],actions=[],added}={})=>{
    const resolve=name=>{const it=alone_(name);return it?{...it,asked:name}:null};
    const items=actions.map(resolve).filter(Boolean);
    const addedItem=added?resolve(added):null;
    if(added&&!addedItem&&!lands.includes(added))return false;
    if(!lands.length&&!items.length){playlist=null;single=null;restart(1);return true}
    const fresh=!playlist;
    if(fresh){
      seed=1;bags=new Map();single=null;
      playlist={lands:[...lands],actions:items,nextLand:0,nextAction:0,urgent:[]};
      begin();
      opening=opened;running=true;part='run';gait=FIGS.jog;become(gait);up=1;marks=[X-1300];launch=landing=eclipseAt=0;nextFlight=Infinity;
    }else{
      playlist.lands=[...lands];playlist.actions=items;
      playlist.urgent=playlist.urgent.filter(it=>items.some(a=>a.asked===it.asked));
    }
    if(addedItem)applyMixWeather(addedItem);
    else if(lands.length&&!items.length)applyMixWeather({weather:'sun',night:false});
    if(added&&lands.includes(added)){
      streets=[];region=[];
      const half=HALF[added]||30,nearEdge=X+width-heroX+20,gap=STREETS.includes(added)?0:170;
      const rightMost=things.reduce((max,o)=>!o.gone&&(o.land||o.grove)?Math.max(max,o.x+(o.land?o.half+(STREETS.includes(o.name)&&STREETS.includes(added)?0:170):24)):max,nearEdge);
      const at=Math.max(nearEdge,rightMost)+half;
      if(!things.some(o=>o.land&&o.name===added&&o.x>X-40&&o.x<at+half)){
        put(at,STORY_THINGS[added],{land:true,half,name:added});
        grove=Math.max(grove,at+half+gap);
      }
    }else if(addedItem){
      playlist.urgent.unshift(addedItem);
      plan=[];
      if(now?.pass&&now.pass>X+24)now.pass=X+16;
      end=Math.min(end,X+ahead()+12);
    }
    paint();
    return true;
  };
  strip.onclick=()=>{playing=!playing;play()};
  // Nothing moves while the page hides the strip.
  new ResizeObserver(()=>{
    if(strip.clientWidth){
      HEIGHT=strip.clientHeight||BASE_HEIGHT;SCALE=HEIGHT/VIEW_HEIGHT;
      width=strip.clientWidth/SCALE;heroX=width*.42;
      thread.setAttribute('stroke-width',(3.4*SCALE).toFixed(2));
      svg.setAttribute('viewBox',`0 ${VIEW_TOP} ${width} ${VIEW_HEIGHT}`);
      if(!seen){seen=true;if(playlist)paint();else if(single)show(single.asked);else restart(wanted??Math.floor(Math.random()*1e9));if(calm)advance(15000)}
      paint();
    }
    play();
  }).observe(strip);
  // Only for the tests and tools of this repository, not for pages.
  const inside={FIGS,poseAt,bodyPath,draw,animate,piece,line,EVENTS,REGIE,PEOPLE,SIGHTS,DARK,WIDE,HALF,LEAPS,JUMPS,VAULTS,NOTICE,WEAR,TEN,DRONES,PRAMS,canShow:name=>Boolean(alone_(name))};
  return {inside,advance,restart,show,mix:mix_,round,get playing(){return playing},get moving(){return !!frame}};
}
