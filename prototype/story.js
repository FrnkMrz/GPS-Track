// A01: a silent story in the header, as long as no track is there and the header has room. The M of the logo turns into a figure that prepares, runs, stops here and there and goes home to bed.
// Every round is put together anew. What happens belongs to its part of the day: before the run, on the way or after it.
const story=(()=>{
  const strip=$('story'),logo=document.querySelector('#about svg');
  // The colours have names, so that night can fall. By day everything is as in figures.js.
  const COLOURS={'#20242f':['ink','#eef0ff'],white:['paper','#1c2242'],'#3a45d6':['blue','#97a0ff'],'#d6006e':['pink','#ff5fa8'],'#dfe2ea':['far','#3c456f'],'#c3c7d0':['way','#7780a8'],'#cfd8f7':['water','#2c3a7a']};
  const tint=e=>{
    for(const key of ['fill','stroke']){const colour=COLOURS[e.getAttribute(key)];if(colour)e.style[key]=`var(--${colour[0]},${e.getAttribute(key)})`}
    return e;
  };
  const piece=(name,attributes)=>tint(svgPart(name,attributes));
  // Only our own constants from story-figures.js are read here.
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
    }
  };
  // The same seed tells the same story. From every bag everything comes once before anything comes again.
  let seed=0,bags=new Map();
  const random=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const pick=(bag,list)=>{
    let left=bags.get(bag);
    if(!left?.length){left=[...list];for(let i=left.length;i-->1;){const j=Math.floor(random()*(i+1));[left[i],left[j]]=[left[j],left[i]]}bags.set(bag,left)}
    return left.pop();
  };

  // Several different ones: four or five before the run, two or three after it.
  const some=(bag,list,least)=>{const all=new Set(),count=least+Math.floor(random()*2);while(all.size<count)all.add(pick(bag,list));return [...all]};

  // ---- What may happen when ----
  // There is far more than one round shows, so that there is always something new to discover. Chance decides, but only within what belongs together: a cup needs a water station, whoever drank has to go some time later and then finds a tree, a bush or a toilet at once, and the satellites are looked for before the run only.
  const BEFORE={
    plan:['think','draw','heights','desk'],
    warm:['lunge','toes','thigh','yoga','bend','squat','arms','jack','sideLunge','knees','legSwing'],
    start:['press','forgotStart','satellite'],
    people:['lunge','toes','yoga','thigh','squat','jack','bend','arms','sideLunge','knees','legSwing','satellite','press','wave']
  };
  const DEPTHS=[[.42],[1.36],[.7,1.2],[.26],[.6,1.34],[1.36,.4],[.7,.3,.8],[.4,.8,.28],[1.3,.75,1.36],[.55,.9,.5,1.25],[1.2,.62,1.1,.35],[.34,.62,.3]],GENTLE=[[.74,1.14],[1.16,.7],[.66,.95,.72],[.6]];
  // CITY is a whole row of streets, one close to the next.
  // The landscape changes from region to region, so that what stands next to each other belongs together.
  const REGIONS=[
    ['oak','cottage','village','barn','pasture','fields','apple','hedge','cloud'],['wood','mountains','pine','birches','cloud','cottage'],['willow','pond','poplars','shrubs','bush','broom'],
    ['windfarm','pylon','solarfarm','fields','tree','cloud'],['tree','cottage','autumn','shrubs','village','oak'],['pasture','barn','tree','willow'],['railway','tree','barn'],['CITY']
  ],WARM=[['palms','pool','cactus','palm'],['soccer','tennis','padel','pingpong','skatepark']],WINTER=[['pine','cottage','mountains','wood','cloud'],['village','birches','pine','barn','cloud'],['mountains','pine','wood'],['railway','pine','cottage'],['CITY']];
  // Every run has its weather from beginning to end, and only what belongs to it happens on the way.
  const WEATHER=['sun','rain','winter','mixed'];
  const FROST=['SKIER','SNOWMAN','XMAS','SLED','PENGUINS','IGLOO','PLOUGH','ICE','SNOWBALL','MULLED'];
  const FINE=['deckchair','kite','BEER','PLAYGROUND','BANANA','WEDDING','FRISBEE','HAY','bales','butterflies','beehive','hotAir','tent','KAYAK','fountainJets','FLOWERS','painter','gardener','hoop','balloons','SKATER','SKATEBOARD','SCOOTER','WHEELIE','RACE','FAIR','ROCK','DEMO'];
  const GREEN=['frog','snail','hedgehog','mole','ducks','goose','angler','farmer','cow','sheep','scarecrow','dogTree','puddle','rain','fountain','fountainMarket','fountainWell','fountainTrough','KIDS','lifter','rope','caravan','ufo','gnome','tractor','BROKEN'];
  const UNFIT={sun:new Set([...FROST,'rain','freeze','rainbow']),rain:new Set([...FROST,...FINE]),winter:new Set([...FINE,...GREEN,'rainbow']),mixed:new Set(FROST)};
  // Chooses from the bag until it finds something that goes with the weather.
  const choose=(bag,list,weather)=>{let it;do it=pick(bag,list);while([it].flat().some(what=>UNFIT[weather].has(what)));return it};
  // Half the width of what is wider than a tree.
  const HALF={pasture:98,windfarm:94,solarfarm:86,wood:56,village:58,mountains:92,fields:72,shrubs:44,cactus:48,soccer:84,tennis:84,padel:84,pingpong:62,skatepark:68,pool:76,railway:345,palms:54,hedge:48};
  const STREETS=['gables','towers','townhall','shops','crane','dome','towers','gables'];
  const RUN={
    // At first there is only running, with a jump at most.
    easy:[['puddle'],['WARNING','trip','limp'],['HILL'],['log'],['barrier']],
    faster:[['sprint','spent'],['drone'],['drone','stitch'],['chased','spent'],['watch','sprint'],['sprint','stitch']],
    // The watch is stopped at the red light. Sometimes nobody thinks of it when it turns green.
    light:[['LIGHT'],['RED','STOP','GREEN','RECORD'],['RED','STOP','GREEN','GAP','forgotStart','RECORD']],
    jump:[['puddle','log'],['bales'],['bales','RUN','log'],['barrier','RUN','log'],['WARNING','trip','limp','blister'],['rain','puddle','freeze'],['WARNING','trip','limp','lace']],
    place:[['CROSSING'],['BARRIER','STOP','TRAIN','GAP','forgotStart','RECORD'],['BRIDGE'],['BARRIER','STOP','TRAIN','RECORD'],['SIGNPOST','map'],['BAKERY','banana'],['CHURCH','watch'],['BRIDGE','bench'],['SNACK','sausage'],['CROWD'],['bales'],['WEDDING','photo'],['TUNNEL'],['TUNNEL']],
    snow:[['SKIER','SNOWMAN','XMAS','FAR'],['XMAS','FAR','SKIER','freeze'],['FAR','SNOWMAN','XMAS']],
    water:[['WATER','drink'],['WATER','cup'],['WATER','banana','drink']],
    photo:[['FLOWERS','photo'],['phone'],['phoneCall'],['phoneSearch'],['phoneDeep'],['FLOWERS','photo'],['music'],['withDog'],['withDog','wave'],['pram']],
    relief:[['urgent','behindTree'],['urgent','behindBush'],['urgent','TOILET']],
// Whoever stands there, is overtaken, overtakes or comes the other way.
    people:['pram','dog','hike','read','bench','phone','phoneCall','phoneSearch','phoneDeep','phoneWalk','photo','PAIR','behindBush','RUNNER','JOGGER','BACKWARDS','wave','BUS','SKATER','SKATEBOARD','SCOOTER','SUPERHERO','BANANA','poles','rollator','astronaut','CYCLIST','RACE','WHEELIE','lace','juggler','balloons','angler','gardener','painter','hoop','kite','lifter','rope','trumpet','BAND','deckchair','handstand','farmer','KIDS','SNOWBALL','SLED','ICE','PENGUINS','SNOWBALL','SLED','ICE','PLAYGROUND','CHASE','TEAM','TEAM'],
    // Animals, vehicles and what the landscape has to offer.
    sights:['cat','hedgehog','ducks','goose','cow','sheep','rabbit','frog','butterflies','fox','snail','hotAir','plane','windmill','turbine','tent','scarecrow','fountain','fountainJets','fountainMarket','fountainWell','fountainTrough','postbox','PENGUINS','IGLOO','PLOUGH','MULLED','SNOWMAN','XMAS','hydrant','dogTree','snack','castle','lighthouse','beehive','ufo','HAY','FRISBEE','rainbow','gnome','mole','tractor','car','omnibus','caravan','truck','fire','WORKS','BROKEN','KAYAK','ROCK','DEMO','WEDDING','BEER','FAIR','deer','boars'],
    // After dark there are others about.
    dark:['lamp','bats','owl','deer','boars','fox','hedgehog','cat','ufo','tent','lighthouse','FAIR','BEER','fire','truck','car','omnibus','hydrant']
  };
  // Sooner or later it strikes the hero that the watch stands still, each time in another way.
  const NOTICE=['forgotStart','slapHead','hammerWatch','pressRunning','lookBack','freakOut'];
  const HALTS=['drink','map','banana','watch','bench','sausage','photo','phone','phoneCall','phoneSearch','phoneDeep','freeze','lace','blister','spent','stitch','wave','CROSSING','behindTree','behindBush','TOILET'];
  const AFTER={
    cool:['toes','thigh','bend','lunge','yoga','squat','sideLunge'],
    finish:[['selfie'],['won'],['cheer'],['BAND','dance']],
    rest:[['SNACK','sausage'],['WATER','drink'],['shower'],['shower','massage'],['massage'],['flat'],['WATER','drink','talk'],['WATER','banana']],
    // Not everybody goes home at once.
    outside:[['deckchair'],['bench'],['WATER','drink','deckchair'],['SNACK','sausage','bench'],['deckchair','read']],
    home:['eat','bed','read','eat','bed'],
    people:['clap','wave','spent','sign','photo','bell']
  };
  // From the first idea to the evening at home. The run has ten kilometres, and something happens on each.
  function round(){
    const weather=pick('weather',WEATHER),choice=(bag,list)=>choose(bag,list,weather),snowy=weather==='winter',fine=weather!=='rain'&&!snowy;
    const start=pick('start',BEFORE.start),light=pick('light',RUN.light).flatMap(what=>['LIGHT','GREEN'].includes(what)&&random()<.35?[what,'ZEBRA']:[what]),stopLate=random()<.3;
    const effort=pick('effort',['HILL','faster','jump','FAR']),middle=[light,effort==='HILL'?['HILL',...(random()<.5?['cheer']:[])]:effort==='FAR'?['FAR']:choice(effort,RUN[effort]),snowy?pick('snow',RUN.snow):['FAR'],choice('photo',RUN.photo),choice('place',RUN.place)];
    for(let i=middle.length;i-->1;){const j=Math.floor(random()*(i+1));[middle[i],middle[j]]=[middle[j],middle[i]]}
    // Water comes in the first half, what follows from it at least two kilometres later.
    const water=choice('water',RUN.water),at=Math.floor(random()*3);
    middle.splice(at,0,water);
    const relief=water.includes('drink')?choice('relief',RUN.relief):choice('place',RUN.place);
    middle.splice(at+3+Math.floor(random()*2),0,relief);
    const kilometres=[['FAR','RUN'],[...choice('easy',RUN.easy)],...middle.slice(0,7).map(what=>[...what]),['talk','GROUP']];
    // Wherever the hero stands, the watch may have been stopped and forgotten, but no more than twice on a run.
    let lapses=2-middle.filter(what=>what.includes('GAP')).length;
    for(const what of kilometres.slice(2,9))if(lapses>0&&HALTS.includes(what.at(-1))&&!what.includes('STOP')&&random()<.3){what.push('STOP','GAP','forgotStart','RECORD');lapses--}
    // A chat makes forgetful, too.
    if(lapses>0&&random()<.4)kilometres[9]=['talk','STOP','GAP','forgotStart','RECORD','GROUP'];
    // Puddles where it rains all day, and a shower now and then where the weather is mixed.
    const dry=[2,3,4,5,6,7,8].filter(i=>!kilometres[i].includes('TUNNEL')&&kilometres[i+1][0]!=='urgent');
    const wetter=()=>kilometres[dry.splice(Math.floor(random()*dry.length),1)[0]];
    if(weather==='rain')for(let i=0;i<2&&dry.length;i++)wetter().push('puddle');
    else if(weather==='mixed'&&random()<.6&&dry.length&&!kilometres.flat().includes('rain'))wetter().push('rain','puddle');
    // The longer it takes, the more there is to see. Nobody stands around where somebody is in a hurry.
    const about=i=>i<2||kilometres[i+1]?.[0]==='urgent'?[]:i<5?[i%2?'PEOPLE':'SIGHT']:['PEOPLE','SIGHT'];
    // Whatever the watch has missed is put right at the computer in the evening.
    const missed=start==='forgotStart'||kilometres.some(what=>what.includes('GAP'))||stopLate;
    // On every run, for the sheer joy of it: cartwheels, and somewhere else a somersault or a handstand.
    const wheel=2+Math.floor(random()*6),trick=2+(wheel-1+Math.floor(random()*5))%6,joy=pick('joy',['somersault','handstand']);
    // The way winds into the depth once more, somewhere else than in the middle of something.
    const wind=3+Math.floor(random()*6);
    // Now and then the run begins before sunrise, or it gets dark towards the end.
    const hour=pick('hour',['day','morning','day','evening','day']),bright=2+Math.floor(random()*2),late=7+Math.floor(random()*2);
    return [
      ...(hour==='morning'?['NIGHT']:[]),pick('plan',BEFORE.plan),...(random()<.7?['WARDROBE']:[]),...(random()<.6?['load']:[]),...some('warm',BEFORE.warm,4),
      ...(start==='forgotStart'?['START','PEOPLE','forgotStart','RECORD']:[start,'START','RECORD']),{sun:'SUN',rain:'WET',winter:'SNOW',mixed:'RUN'}[weather],
      ...kilometres.flatMap((what,i)=>[...(hour==='evening'&&i===late?['NIGHT']:hour==='morning'&&i===bright?['DAY']:[]),...what,...(i<9?['STONE']:[]),...(i===wheel?['cartwheel']:i===trick?[joy]:[]),...(i===wind&&kilometres[i+1]?.[0]!=='urgent'&&!what.includes('FAR')?['FAR']:[]),...about(i)]),'CROWD','sprint',
      ...(stopLate?['FINISH',...pick('finish',AFTER.finish),'forgotStop','STOP']:['FINISH','STOP',...pick('finish',AFTER.finish)]),...(random()<.65?some('cool',AFTER.cool,2):[]),
      'PEOPLE',...choice('rest',AFTER.rest),...(!fine||random()<.5?['house',...(random()<.5?['kiss']:[]),...(missed?['draw']:[]),pick('home',AFTER.home)]:[...(missed?['draw']:[]),...choice('outside',AFTER.outside)]),'END'
    ].filter((what,i,all)=>what!==all[i-1]).map(what=>what==='forgotStart'?pick('notice',NOTICE):what);
  }

  // ---- The stage ----
  // One unit is a little more than a pixel. The hero stays at the same place, the world passes.
  const SCALE=1.05,HEIGHT=71,GROUND=2.6,RISE=66;
  let width=600,heroX=250;
  const svg=piece('svg',{'aria-hidden':'true'}),clip=piece('clipPath',{id:'storyFloor'}),world=piece('g',{'clip-path':'url(#storyFloor)'}),ground=piece('path',{fill:'#c3c7d0'}),recorded=piece('g',{}),missing=piece('path',{class:'missed',fill:'#d6006e'}),tipDot=piece('circle',{r:4.2,fill:'#d6006e'});
  const stage=piece('g',{'clip-path':'url(#storyFloor)'}),hero=piece('g',{}),effects=piece('g',{}),body=line('#20242f',3.6),head=piece('circle',{r:5,fill:'#d6006e'});
  clip.append(piece('rect',{x:-50,y:-90,width:4000,height:92.6}));
  hero.append(body,head,effects);stage.append(hero);
  // In front of the hero: a bush to sit behind, a hill to run through.
  const land=piece('g',{});
  world.append(land);
  const front=piece('g',{'clip-path':'url(#storyFloor)'});
  const flakes=piece('g',{opacity:0,fill:'#8fa3d8'});
  for(let i=0;i<46;i++)flakes.append(piece('circle',{r:1+i%3*.35}));
  const drops=piece('path',{opacity:0,stroke:'#6f86dd','stroke-width':1.5,'stroke-linecap':'round',fill:'none'});
  const dark=piece('rect',{x:-50,y:-90,width:4000,height:140,fill:'white',opacity:0}),stars=piece('g',{opacity:0,fill:'#f2c230'}),beam=svgPart('path',{fill:'#ffe873',d:'M4-1 74-17V21Z',opacity:0});
  for(let i=0;i<40;i++)stars.append(piece('circle',{cx:i*61.8%1240,cy:-57+i*23.7%34,r:.6+i%3*.3}));
  hero.prepend(beam);
  // A woolly hat in winter, a cap in the sun.
  const hats=piece('g',{opacity:0}),wool=draw('<path d="M-5.6-1Q-5.8-7.4 0-7.6T5.6-1Z" fill="#3640d6"/><path d="M-5.8-1.2H5.8" stroke="white" stroke-width="2.4" stroke-linecap="round"/><circle cx="0" cy="-9" r="2.2" fill="white" stroke="#3640d6" stroke-width="1"/>',piece('g',{})),cap=draw('<path d="M-5.2-1.4Q-5.4-6.8 0-6.8T5.2-1.4H10.5" fill="#f2c230" stroke="#20242f" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"/>',piece('g',{}));
  hats.append(wool,cap);hero.append(hats);
  const sun=draw('<circle r="7" fill="#f8d45c"/><path d="M0-11V-14M0 11V14M11 0H14M-11 0H-14M7.8-7.8 9.9-9.900M-7.8 7.8-9.9 9.9M7.8 7.8 9.9 9.9M-7.8-7.8-9.9-9.9" stroke="#f8d45c" stroke-width="2.2" stroke-linecap="round"/>'.replace('.900','.9'),piece('g',{opacity:0}));
  svg.append(clip,dark,stars,sun,world,ground,recorded,missing,tipDot,stage,front,flakes,drops);strip.append(svg);
  // The beginning takes place left of the strip: over the logo and past the name.
  const prologue=piece('svg',{'aria-hidden':'true',class:'story-logo'}),thread=line('#c3c7d0',3.4*SCALE),threadDot=piece('circle',{r:4.4,fill:'#d6006e'}),letter=line('#20242f',5.2),letterDot=piece('circle',{fill:'#d6006e'});
  prologue.append(thread,letter,letterDot,threadDot);strip.before(prologue);

  // ---- Things and people ----
  let things=[],hills=[],X=0,end=0,tip=0,tipOn=1,up=0,upTo=1,now=null,plan=[],record=null,done=[],missed=[],streets=[],region=[],marks=[],lampOn=0,lamp=0,nextFlight=0,running=false,gait=FIGS.walk,fig=FIGS.walk,figTime=0,time=0,speed=0,lift=0,mix=1,from=null,pose=poseAt(FIGS.walk,0),grove=0,part='before',visible=true,opening=0,arrived=false,told=[],met=[];
  const put=(x,html,more={})=>{
    const g=piece('g',{}),thing={x,g,v:0,up:0,...more};
    draw(html,g);
    if(thing.land||thing.sky)land.append(g);else if(thing.back)land.after(g);else(thing.front?front:world).append(g);
    things.push(thing);
    return thing;
  };
  const person=(x,name,{left=false,size=1,...more}={})=>{
    const f=FIGS[name],thing=put(x,'',{f,shift:random()*2000,...more}),inner=piece('g',{transform:`scale(${left?-size:size} ${size})`}),extra=piece('g',{});
    if(more.back&&thing.g.previousSibling)things.findLast(o=>o.back&&!o.land&&o!==thing)?.g.after(thing.g);
    thing.body=line('#20242f',3.6);thing.head=piece('circle',{r:5,fill:'#d6006e'});thing.extra=draw(f.floor+f.air,extra);
    thing.inner=inner;inner.append(thing.body,thing.head,extra);thing.g.append(inner);
    return thing;
  };
  // A place where nobody stands, and nobody slow will come along while the hero stays there.
  const free=(x,room=46)=>{
    for(let i=0;i<40;i++){
      const soon=Math.max(0,x-X)/55,near=things.map(o=>[o,o.x+o.v*soon,o.x+o.v*(soon+4)].map((v,k)=>k?v:o)).find(([o,a,b])=>!o.back&&Math.abs(o.v)<40&&x>Math.min(a,b)-room&&x<Math.max(a,b)+room);
      if(near){x=Math.max(near[1],near[2])+room+1;continue}
      // Nobody stops on the zebra crossing, on the tracks, on a bridge or on a slope, but behind it.
      const busy=[...things.filter(o=>o.street).map(o=>[o.x+o.street[0],o.x+o.street[1]]),...hills.filter(h=>!h.far).map(h=>[h.x,h.x+h.length])].find(([a,b])=>x>a-30&&x<b+30);
      if(!busy)return x;
      x=busy[1]+31;
    }
    return x;
  };
  // What the one with the green bicycle can do, always several of them and in another order.
  const TRICKS=['wheelie','stoppie','hop','flip','turn','spin'],TAKES={come:6000,ride:500,wheelie:1700,stoppie:1300,hop:1100,flip:1100,turn:3200,spin:1000};
  const behind=(name,v,size=1,back=0)=>person(X-heroX-30-back,name,{v,size});
  const ONES={
    PAIR:x=>{person(x-16,'talk');person(x+16,'listen',{left:true})},
    BUS:x=>{put(x-4,STORY_THINGS.bus);person(x+18,'phone',{left:true})},
    // Who is faster comes from behind, who is slower gets overtaken.
    SKATER:x=>random()<.6?person(X-heroX*.8,'skate',{v:135}):person(x+90,'skate',{v:-70,left:true}),
    SKATEBOARD:()=>behind('skateboard',118),SCOOTER:()=>behind('scooter',108,.8),SUPERHERO:()=>behind('hero',125),BANANA:x=>person(x+90,'bananaRunner',{v:-48,left:true}),BACKWARDS:x=>person(x,'jog',{v:22,left:true}),
    CYCLIST:()=>behind('cyclist',150),WHEELIE:()=>{const it=behind('trick',130);it.act=['come',...some('trick',TRICKS,2+Math.floor(random()*4)).flatMap(what=>random()<.5?[what]:[what,'ride'])];it.at=0;it.face=1},RACE:()=>{for(let i=0;i<5;i++)behind('racer',190+i%2*8,1,i*48)},
    KIDS:x=>{person(x-6,'kid',{size:.68});put(x+4,STORY_THINGS.ball);person(x+58,'kid',{size:.68,left:true})},
    PLAYGROUND:x=>{person(x-10,'swing',{size:.85});put(x+42,STORY_THINGS.slide)},
    // Only in winter.
    SLED:()=>{const it=put(X-heroX-40,STORY_THINGS.sled,{v:128})},
    SNOWBALL:x=>{person(x,'snowball',{shift:0,size:.8});const other=person(x+77,'snowball',{left:true,size:.8,shift:2600});other.extra.replaceChildren();other.extra.moving=[]},
    ICE:x=>{put(x+40,STORY_THINGS.ice,{back:true});person(x+20,'skate',{v:34,back:true,shore:[x-4,x+84]})},
    PENGUINS:x=>put(x+20,STORY_THINGS.penguins,{v:-7}),
    CHASE:()=>[0,26,48].forEach((back,i)=>behind(i%2?'jogWoman':'jog',96,.62,back)),
    // The running group, this time the other way.
    TEAM:x=>{for(const [i,name] of ['jog','jogWoman','jog','jogWoman','jog'].entries())person(x+80+i*34,name,{v:-50,left:true,size:[1,.94,1.04,.88,1][i]})},
    BAND:x=>{person(x-14,'drummer',{left:true});person(x+18,'trumpet',{left:true})},
    CROWD:x=>{
      put(x+30,STORY_THINGS.barrier);
      for(const [i,name] of ['clap','sign','bell'].entries())person(x+4+i*26,name,{left:i>0,size:i===1&&random()<.5?.75:1,crowd:true});
    },
    RUNNER:()=>person(X-heroX*.6,'jogWoman',{v:92}),
    JOGGER:x=>person(x+90,'jog',{v:-52,left:true})
  };
  const PACE={phoneWalk:15,pram:14,dog:12,hike:13,poles:18,rollator:7,astronaut:16},FACING=['wave','clap','sign','bell','juggler','balloons','hoop','trumpet','lifter','rope','farmer','cheer','photo','map','listen'];
  // How fast a sight moves, to the left with a minus. Vehicles come from behind or towards the hero.
  const DRIVE={car:210,omnibus:125,caravan:150,truck:140,fire:260,tractor:84},ROAM={boars:13,hedgehog:4,ducks:11,goose:15,rabbit:85,fox:-60,snail:1.5,frog:9,hotAir:-9,plane:70};
  const mirrored=html=>'<g transform="scale(-1 1)">'+html+'</g>';
  const SIGHTS={
    WORKS:x=>{put(x-26,STORY_THINGS.fence);person(x+6,'worker');put(x+58,STORY_THINGS.digger);return 170},
    BROKEN:x=>{put(x+16,STORY_THINGS.tractor);put(x+16,STORY_THINGS.smoke);person(x-28,'farmer');return 120},
    PENGUINS:x=>{ONES.PENGUINS(x);return 90},IGLOO:x=>{put(x+16,STORY_THINGS.igloo);return 80},PLOUGH:()=>{put(X-heroX-60,STORY_THINGS.plough,{v:118,ride:true,back:true});return 30},MULLED:x=>{put(x+20,STORY_THINGS.mulled);return 90},SNOWMAN:x=>{put(x,STORY_THINGS.snowman);return 60},XMAS:x=>{put(x+8,STORY_THINGS.xmas);return 80},
    KAYAK:x=>{put(x+110,STORY_THINGS.stream,{back:true,room:140});person(x+30,'kayak',{v:34,back:true,shore:[x+8,x+212]});return 270},
    // Bales lie where the tractor has just been.
    ufo:x=>{put(x+20,`<g data-do="lifted">${STORY_THINGS.sheep}</g>${STORY_THINGS.ufo}`,{back:true,age:0,lives:true});return 110},
    HAY:x=>{put(x,STORY_THINGS.hay);put(x+52,STORY_THINGS.tractor);person(x+92,'farmer',{left:true});return 140},
    FRISBEE:x=>{person(x,'frisbee',{shift:0});const other=person(x+96,'frisbee',{left:true,shift:2600});other.extra.replaceChildren();other.extra.moving=[];return 150},
    DEMO:x=>{for(let i=0;i<4;i++)person(x+i*27,i===3?'drummer':'protest',{v:-13,left:true});return 150},
    WEDDING:x=>{put(x+4,STORY_THINGS.church,{back:true});person(x+46,'bride');person(x+76,'groom',{left:true});put(x+61,STORY_THINGS.heart);return 150},
    BEER:x=>{put(x+24,STORY_THINGS.chestnut,{back:true});person(x,'toast');put(x+24,STORY_THINGS.beer);person(x+48,'toast',{left:true});return 130},
    FAIR:x=>{put(x+12,STORY_THINGS.ferris,{back:true});put(x+58,STORY_THINGS.stall,{back:true});person(x+92,'balloons',{left:true});return 170},
    ROCK:x=>{put(x+10,STORY_THINGS.rock,{back:true});person(x-1,'climber',{back:true});return 130}
  };
  const sight=x=>{
    const name=night?fitting('dark',RUN.dark):fitting('sights',RUN.sights);
    met.push(name);
    if(SIGHTS[name])return SIGHTS[name](x);
    const html=STORY_THINGS[name];
    if(DRIVE[name]){
      const left=random()<.4;
      put(left?x+110:X-heroX-60,left?mirrored(html):html,{v:left?-DRIVE[name]*.6:DRIVE[name],ride:true,back:true});
      return 30;
    }
    const v=ROAM[name]||0;
    put(v>50?X-heroX-40:x,v<-20||name==='cow'&&random()<.5?mirrored(html):html,{v,ride:!!v,back:true});
    return 95;
  };
  // Nobody sunbathes or paints in the dark.
  const DAYLIGHT=['deckchair','kite','painter','gardener','PLAYGROUND','KIDS','balloons','read'];
  const fitting=(bag,list)=>{let name;do name=choose(bag,list,raining&&weather==='mixed'?'rain':weather);while(night&&DAYLIGHT.includes(name));return name};
  const somebody=x=>{const name=fitting('people '+part,{before:BEFORE,run:RUN,after:AFTER}[part].people);met.push(name);if(ONES[name])ONES[name](x);else person(x,name,{v:PACE[name]||0,left:FACING.includes(name)})};
  // Height above the ground, the slope and the size: a hill has straight sides, a bridge is an arch, and now and then the way leads into the distance and back.
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const BEND=[150,230];
  const heightAt=x=>{
    for(const h of hills){
      const d=x-h.x;
      if(d<=0||d>=h.length)continue;
      if(h.bridge)return [17*Math.sin(d/h.length*Math.PI),0,1];
      if(h.far){
        // From one depth to the next in waves, nowhere straight.
        const all=[1,...h.far,1],i=Math.min(all.length-2,Math.floor(d/h.bend)),q=(1-Math.cos((d/h.bend-i)*Math.PI))/2,size=all[i]+(all[i+1]-all[i])*q;
        return [Math.max(0,1-size)*43,0,size];
      }
      if(d<56)return [d*.3,1,1];
      if(d<86)return [16.8,0,1];
      return [(h.length-d)*.3,-1,1];
    }
    return [0,0,1];
  };

  // ---- The next event ----
  const ahead=()=>(width-heroX)*.78;
  const RUSH={rain:4200,music:4600,cup:3200,chased:3600,sprint:2600,withDog:6500,pram:6000,cartwheel:1300,somersault:900,limp:5200,pressRunning:2600,drone:7000},OVER={puddle:[-32,16],log:[-40,13],barrier:[-50,16],bales:[-46,16],trip:[-6,26]},LONG=['behindTree','think','draw','load','read'];
  const pace=()=>running?random()<.35?FIGS.run:FIGS.jog:FIGS.walk;
  // Every kilometre is equally long, whatever happens on it. Only a tunnel, a road or somebody standing there moves a stone a little.
  const KILOMETRE=740;
  const putStone=x=>{
    const s=put(x,STORY_THINGS.stone),n=piece('text',{y:-6,'text-anchor':'middle','font-size':9,'font-weight':700,fill:'#20242f'});
    n.textContent=marks.length;s.stone=true;s.g.append(n);marks.push(x);
  };
  function setStones(){
    while(running&&marks.length&&marks.length<10&&marks[0]+KILOMETRE*marks.length<X+ahead()+40){
      const due=marks[0]+KILOMETRE*marks.length;let x=due;
      const wide=things.find(o=>o.wide&&Math.abs(o.x-x)<120);
      x=free(wide?wide.x+121:x,40);if(!wide&&x-due>190)x=due;
      putStone(x);
      if(end>x-60&&end<x+34)end=x+34;
    }
  }
  // What cannot take a stone in its middle gets it before or behind, whichever is nearer.
  const makeRoom=(length,half=length/2)=>{
    const next=marks[0]+KILOMETRE*marks.length;
    if(!running||marks.length>9||next<end||next>end+half||end+14-marks.at(-1)<KILOMETRE*.75)return;
    putStone(end+14);end+=34;
  };
  // The trunk lies on its own branches, with the roots on one side and the crown on the other.
  const fallenTree=long=>`<path d="M4-25 1 1M${long-4}-25 ${long-1} 1M${long-5}-25 ${long-11} 1" fill="none" stroke="#20242f" stroke-width="3" stroke-linecap="round"/><path d="M-6-28-15-37M-6-26-17-27M-6-24-13-17" fill="none" stroke="#20242f" stroke-width="3" stroke-linecap="round"/><path d="M-7-33H${long+4}V-24H-7Q-10-28-7-33Z" fill="#c58a4a" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/><path d="M0-30H${(long*.4).toFixed(0)}M${(long*.3).toFixed(0)}-27H${(long*.8).toFixed(0)}" stroke="#20242f" stroke-width="1.1" stroke-linecap="round"/><path d="M${long+2}-20q-7-6-1-11-3-10 7-11 4-8 12-3 10-2 10 8 7 5 1 11 1 8-8 7-5 6-11 2-8 3-10-3Z" fill="#2f7d4f" stroke="#20242f" stroke-width="2" stroke-linejoin="round"/>`;
  const place=(name,room=60,more)=>{if(!more?.street)makeRoom(room+20,room+20);const x=spot=end+room/2;put(x,STORY_THINGS[name],more);end+=room;return x};
  function setLight(thing,on){for(const e of thing.g.querySelectorAll('[data-light]'))e.style.opacity=on.includes(e.dataset.light)?1:.22}
  function setArm(thing,open){const e=thing.g.querySelector('[data-arm]'),[x,y]=e.dataset.arm.split(',');e.setAttribute('transform',`translate(${x} ${y}) rotate(${(-78*open).toFixed(1)})`)}
  const lights=()=>{const x=place('light',34),light=things.at(-1);setLight(light,['red']);zebra=place('zebra',76,{back:true,street:[-38,38]});return [x-24,light]};
  const turnGreen=(light,t)=>setLight(light,t<2300?['red']:t<2900?['red','amber']:['green']);
  const clear=(x,length)=>{things=things.filter(it=>{const gone=it.back&&!it.up&&it.x>x-20&&it.x<x+length+20;if(gone)it.g.remove();return !gone})};
  let spot=0,waiting=null,zebra=0,snowing=0,snow=0,raining=0,wet=0,weather='mixed',sunny=0,hatOn=0,night=0,dusk=0,shown=-1;
  // A level crossing: the barrier is down, the train comes and goes, the barrier opens.
  let gate=null,train=null;
  const barrier=()=>{
    const x=place('crossing',64,{street:[-20,62]});
    gate=things.at(-1);train=put(x+40,STORY_THINGS.train,{up:0,hold:true,back:true});setArm(gate,0);
    // Whatever comes next stands well behind the barrier.
    end+=70;
    return x;
  };
  const passing=since=>t=>{t+=since;const q=Math.max(0,Math.min(1,(t-900)/700,(3300-t)/500));train.up=q;train.shake=q>.9?Math.sin(t/28)*.7:0;setArm(gate,Math.max(0,Math.min(1,(t-3700)/700)))};
  const EVENTS={
    PEOPLE(){makeRoom(110,110);somebody(end+20);end+=95},
    RUN(){now={pass:X+520,then(){}}},
    BAND(){makeRoom(110,110);spot=end+20;ONES.BAND(spot);end+=80},
    SIGHT(){makeRoom(130,130);end+=sight(end+30)},
    // The couple stands in front of the church, so that there is a picture to take.
    WEDDING(){makeRoom(170);spot=end+50;person(spot,'bride');person(spot+30,'groom',{left:true});put(spot+15,STORY_THINGS.heart);put(spot+74,STORY_THINGS.church,{back:true});end+=180},
    XMAS(){makeRoom(90,90);put(end+30,STORY_THINGS.xmas);end+=78},
    SNOWMAN(){put(end+20,STORY_THINGS.snowman);end+=70},
    CROWD(){makeRoom(130,130);ONES.CROWD(end+16);end+=120},
    // The kilometre goes on until its stone, however little has happened in it.
    STONE(){end=Math.max(end,marks[0]+KILOMETRE*told.filter(what=>what==='STONE').length-30)},
    START(){const x=place('start',20);marks=[x];now={pass:x,then(){running=true;part='run';gait=FIGS.jog}}},
    RECORD(){record={a:X}},
    STOP(){if(record)done.push({a:record.a,b:X});record=null},
    FINISH(){end=Math.max(end,marks[0]+KILOMETRE*10-15);const x=place('finish',30);
      // The landscape stays behind: from here on only what happens at the finish counts.
      things=things.filter(it=>{const later=it.land&&it.x>x-90&&!it.up;if(later)it.g.remove();return !later});
      now={pass:x,then(){for(const it of things)if(it.land)it.gone=true;running=false;part='after';gait=FIGS.walk}}},
    HILL(){makeRoom(176);const x=end+10,length=142;hills.push({x,length});now={pass:x+length+6,then(){}};end=x+length+24},
    BRIDGE(){makeRoom(144);const x=end+10,length=110;hills.push({x,length,bridge:true});clear(x,length);put(x+length/2,STORY_THINGS.river,{flat:true});now={pass:x+length+6,then(){}};end=x+length+24},
    // In on one side, out on the other. No satellites in there: the watch loses the way, and the blue line gets a gap.
    TUNNEL(){
      makeRoom(240);
      const x=end+110;
      clear(x-110,220);put(x,STORY_THINGS.mouth,{back:true,wide:true});put(x,STORY_THINGS.hill,{front:true,wide:true});end=x+130;
      // The lamp on the head goes on before it gets dark, and off again a little after the end.
      now={pass:x-92,then(){lampOn=1;now={pass:x-68,then(){EVENTS.STOP();now={pass:x+68,then(){EVENTS.RECORD();now={pass:x+165,then(){lampOn=0}}}}}}}};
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
    TOILET(){const x=free(X+110,125),hut=put(x,STORY_THINGS.toilet);end=Math.max(end,x+150);now={stop:FIGS.listen,x,ms:4200,during(t){visible=t<500||t>3500;hut.shake=t>900&&t<3000&&t%900<350?Math.sin(t/30):0}}},
    // Into the distance, where everything gets smaller and higher up, or towards the reader, where it gets bigger.
    FAR(){
      const x=end+10,first=!told.slice(0,-1).includes('FAR'),far=first?pick('gentle',GENTLE):pick('depth',DEPTHS),bend=BEND[0]+random()*(BEND[1]-BEND[0]),length=(far.length+1)*bend;
      hills.push({x,length,far,bend});
      for(let d=150;d<length-110;d+=130)if(!things.some(o=>o.land&&Math.abs(o.x-x-d)<o.half+44))put(x+d,STORY_THINGS[weather==='winter'?pick('white',['pine','pine','tree']):pick('grove',['tree','bush','pine','shrubs','tree','broom'])],{back:true,grove:true});
      now={pass:x+length+6,then(){}};end=x+length+24;
    },
    // Off without the watch. It takes a while until that is noticed.
    GAP(){now={pass:X+150,then(){}}},
    SNOW(){snowing=Infinity},WET(){raining=Infinity},SUN(){sunny=.01},
    SLED(){ONES.SLED();end+=30},
    NIGHT(){night=1},
    DAY(){night=0},
    SKIER(){person(X-heroX*.8,'ski',{v:112});person(end+70,'ski',{v:-46,left:true});end+=60;now={pass:X+110,then(){}}},
    // They stand along the way. What happens there comes next.
    WATER(){place('water',70)},WARNING(){place('warning',40)},SIGNPOST(){place('signpost',56)},BAKERY(){place('bakery',74)},SNACK(){place('snack',84)},CHURCH(){place('church',60,{back:true})},FLOWERS(){place('flowers',66)},
    GROUP(){
      for(const [away,size,name,shift] of [[-78,.88,'jog',250],[-40,1,'jogWoman',420],[42,.94,'jog',90],[80,1.04,'jogWoman',610]])person(X+away,name,{v:62,size,shift,group:true});
      now={rush:FIGS.jog,group:true,x:X,ms:6500};
    },
    END(){tipOn=0;night=snowing=raining=0;for(const it of things)it.gone=true;now={end:true,t:0}}
  };
  // After a kilometre and a half nobody runs alone for long: wherever a piece of the way stays empty, somebody or something turns up.
  let lonely=0;
  const company=o=>!o.land&&!o.sky&&!o.grove&&!o.flat&&Math.abs(o.v)<40;
  function fill(dt){
    if((lonely-=dt)>0||!running||!marks.length||X<marks[0]+KILOMETRE*1.1||told.at(-1)==='urgent'||plan[0]==='urgent'||told.includes('FINISH'))return;
    const limit=Math.min(Math.max(end,now?.pass||0)-90,X+ahead()+60),due=marks.length<10?marks[0]+KILOMETRE*marks.length:0;
    for(let x=X+170;x<limit;x+=30){
      if(Math.abs(x+30-due)<100||things.some(o=>company(o)&&Math.abs(o.x-x-30)<(o.stone?75:o.wide?330:210)||o.street&&Math.abs(o.x-x-30)<190)||hills.some(h=>!h.far&&x+90>h.x&&x-30<h.x+h.length))continue;
      const before=things.length;
      if(limit-x>300&&random()<.5)sight(x+20);else somebody(x+20);
      // Whoever only rushes past is no company for long.
      lonely=things.slice(before).some(company)?500:2600;
      return;
    }
    lonely=300;
  }
  function next(){
    if(!plan.length){plan=round();weather=plan.includes('SNOW')?'winter':plan.includes('WET')?'rain':plan.includes('SUN')?'sun':'mixed'}
    const what=plan.shift(),f=FIGS[what];
    told.push(what);
    end=Math.max(end,X+(running?ahead()+12:110));
    if(!f)return EVENTS[what]();
    // One to five in a row.
    // A tree has fallen across the way: rolling through below it, as many times as it is long.
    if(what==='somersault'){
      const turns=2+Math.floor(random()*3),long=turns*40-42;
      makeRoom(long+70,long+70);
      const from=end+24;
      put(from,fallenTree(long),{front:true});
      now={rush:f,x:from-16,ms:RUSH[what]*turns};end=from+long+56;return;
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
      if(field)makeRoom(row*gap+130);else makeRoom(row*gap,Math.min(row*gap,190));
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
    if(what==='talk'){const x=free(X+70);now={stop:f,x,ms:3600};person(x+34,'listen',{left:true});return}
    // Behind the curtain only the head can be seen.
    if(what==='shower'){const x=free(X+80,70);put(x,STORY_THINGS.curtain,{front:true});end=Math.max(end,x+80);now={stop:f,x,ms:5200};return}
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
    const beside={dance:'BAND',drink:'WATER',banana:told.at(-2)==='WATER'?'WATER':'BAKERY',photo:told.at(-2)==='WEDDING'?'WEDDING':'FLOWERS',map:'SIGNPOST',sausage:'SNACK',watch:'CHURCH'}[what]===told.at(-2)&&told.length>1;
    // In a hurry: the bush or the tree is close by, with nobody around.
    const hurry=told.at(-2)==='urgent';
    const x=hurry?free(X+110,125):beside?spot+({dance:58,photo:told.at(-2)==='WEDDING'?-42:-29,drink:36,sausage:46,map:24,watch:0,banana:42}[what]):what==='drink'&&told.at(-2)==='banana'||NOTICE.includes(what)&&told.at(-2)==='GAP'?X:!told[1]?X:running?free(f.floor?end:X+70):free(X+(['bed','eat','draw'].includes(what)?70:48),what==='house'?82:62);
    if(f.floor||beside)end=Math.max(end,x+(hurry?150:70));
    if(what==='behindBush'){put(x,f.air.replace(/<g data-do="follow".*?<\/g>/,''),{front:true});now={stop:{...f,air:''},x,ms:4200};end=Math.max(end,x+150);return}
    now={stop:f,x,slow:what==='bed'?650:0,ms:what==='house'?1500:what==='bed'||what==='eat'?7000:LONG.includes(what)?4200:BEFORE.warm.includes(what)?2600:3000};
    if(f.floor)put(what==='house'?x-14:x,f.floor,{own:true});
  }
  // Changes from one figure to the next without a jump.
  const become=(f,withAir)=>{
    if(fig===f&&!withAir)return;
    from=pose;mix=0;fig=f;figTime=0;
    draw(withAir?f.air:'',effects);
  };
  function begin(){
    for(const it of things)it.g.remove();
    things=[];hills=[];done=[];missed=[];streets=[];region=[];marks=[];nextFlight=9000+random()*14000;lampOn=lamp=0;lonely=0;record=null;plan=[];told=[];met=[];now=null;
    X=0;end=0;grove=200;tip=-heroX-10;tipOn=1;up=0;upTo=1;speed=0;lift=0;running=false;visible=true;part='before';
    gait=FIGS.walk;become(gait);from=null;opening=0;closing=0;arrived=false;snowing=0;snow=0;raining=0;wet=0;sunny=0;hatOn=0;night=0;
  }

  // ---- The M gets up ----
  // The letter as five strokes in the order of LIMBS: the outer strokes become legs, the first diagonal the torso, the second one the arms. The dot is the head.
  const LETTER=[[[32,25],[51.5,72]],[[32,25],[20,52],[10,77]],[[86,47],[88,62],[90,77]],[[51.5,72],[58,62],[65.5,50]],[[51.5,72],[58,62],[65.5,50]]];
  // First it is only the logo. Then it wakes up, waves, and runs over to its story.
  const WAKE=2600,CHANGE=3600,CHANGED=5400,OFF=6700,PACE_OUT=.135;
  // At the end it waves, runs back the same way and turns into the letter again.
  const FAREWELL=1500,TURN=350,BACK=1700,REST=250;
  let opened=OFF+3500,closing=0,closed=9000;
  function drawOpening(){
    const t=opening,c=closing,on=t<opened+600||c>0;
    prologue.style.display=on?'':'none';
    if(!on){logo.style.opacity=1;logo.style.transform='';return}
    const box=prologue.parentElement.getBoundingClientRect(),l=logo.parentElement.getBoundingClientRect(),place=strip.getBoundingClientRect(),size=logo.clientWidth||36,left=l.left-box.left+(l.width-size)/2,top=l.top-box.top+(l.height-size)/2;
    const zero=place.top-box.top+60.5*SCALE,home=left+size/2,goal=place.left-box.left+heroX*SCALE,way=(goal-home)/PACE_OUT,there_=FAREWELL+way;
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
    letter.setAttribute('d',strokes(LETTER.map((l,i)=>l.map((p,j)=>{const m=mixed(here(p),there(now[LIMBS[i][Math.min(j,LIMBS[i].length-1)]]));return [m[0],m[1]+hop]}))));
    letter.setAttribute('stroke-width',(14.5*k+(3.6*SCALE-14.5*k)*q).toFixed(2));
    const look=!c&&t>WAKE&&t<CHANGE?-Math.abs(Math.sin((t-WAKE)/(CHANGE-WAKE)*Math.PI*2))*3:0,dot=mixed(here([78,23]),there(now[0]));
    letterDot.setAttribute('cx',dot[0].toFixed(1));letterDot.setAttribute('cy',(dot[1]+look+hop*1.6).toFixed(1));letterDot.setAttribute('r',(11.5*k+(5*SCALE-11.5*k)*q).toFixed(2));
    // The line runs ahead, below the name and on into the strip. On the way back it follows and is gone in the end.
    const lead=c?26-40*smooth((c-there_)/TURN):26*smooth((t-OFF+500)/500),end=x+lead,floor=zero+GROUND*SCALE,line=c?c<there_+TURN:t>OFF-500;
    letter.style.opacity=letterDot.style.opacity=c?1:t<opened?1:0;
    threadDot.style.opacity=line&&(c||t<opened)?1:0;
    thread.setAttribute('d',line?`M${home-14} ${floor}H${end.toFixed(1)}`:'M-99 0h0');
    thread.style.opacity=c?1:1-smooth((t-opened)/600);
    threadDot.setAttribute('cx',end.toFixed(1));threadDot.setAttribute('cy',floor);
  }

  // ---- Time ----
  const toward=(value,goal,most)=>value+Math.max(-most,Math.min(most,goal-value));
  function step(dt){
    opening+=dt;
    if(opening<opened)return;
    // It arrives as it left the logo, still running.
    if(!arrived){arrived=true;up=1;tip=26/SCALE;pose=poseAt(FIGS.jog,opened-OFF);from=pose;mix=0;speed=PACE_OUT*1000/SCALE}
    time+=dt;figTime+=dt;setStones();
    snowing=Math.max(0,snowing-dt);snow=toward(snow,snowing?1:0,dt/1500);raining=Math.max(0,raining-dt);wet=toward(wet,raining?1:0,dt/900);if(sunny)sunny=Math.min(1,sunny+dt/1500);
    hatOn=toward(hatOn,(weather==='winter'||weather==='sun')&&(running||part==='before'&&told.includes('WARDROBE')&&told.at(-1)!=='WARDROBE')?1:0,dt/300);dusk=toward(dusk,night,dt/2600);lamp=toward(lamp,lampOn,dt/260);
    while(!now)next();
    const [,slope,size]=heightAt(X),act=now;
    let want=gait===FIGS.run?100:gait===FIGS.jog?62:30;
    if(slope>0)want=30;else if(slope<0)want=70;
    let own=false;
    if(act.stop){
      if(!act.t&&act.x-X<=.6){act.t=1;become(act.stop,act.stop!==FIGS.jog)}
      if(act.t){own=true;want=speed=0;if(up>.98)act.t+=dt;act.during?.(act.t);if(act.t>act.ms){visible=true;now=null;own=false;gait=pace()}}
      else want=Math.min(want,Math.max(14,(act.x-X)*3.2));
    }else if(act.pass!==undefined){if(X>=act.pass){now=null;act.then()}}
    else if(act.end){
      own=true;want=speed=0;act.t+=dt;
      if(!act.t0){act.t0=1;become(FIGS.wave)}
      // As soon as the stage is empty, the figure goes home into the logo.
      if(act.t>1300&&Math.abs(tip-X-26/SCALE)<1){
        closing+=dt;
        if(closing>=closed)return begin();
      }
    }
    else if(act.over){
      own=X-act.x>act.range[0];
      if(X-act.x>act.range[1]){if(act.more){act.more--;act.x+=act.gap}else now=null;own=false}else if(own){become(act.over);want=act.gap?115:60}
    }else if(act.rush){
      if(!act.t&&X>=act.x){act.t=1;become(act.rush,!act.group);if(act.rush===FIGS.music)fig={...FIGS.jog,air:FIGS.music.air}}
      if(act.t){
        own=true;act.t+=dt;want={withDog:78,pram:58,chased:130,sprint:130,cup:95,cartwheel:70,somersault:44,limp:34,drone:92}[act.rush.name]||62;
        // The dog comes from behind and gives up again.
        if(act.rush===FIGS.chased)effects.setAttribute('transform',`translate(${(-150*Math.max(0,1-act.t/900)-190*Math.max(0,(act.t-act.ms+700)/700)).toFixed(1)} 0)`);
        // The drone comes from behind, films for a while and flies ahead.
        if(act.rush===FIGS.drone)effects.setAttribute('transform',`translate(${(-170*Math.max(0,1-act.t/1500)**2+420*Math.max(0,(act.t-act.ms+1300)/1300)**2).toFixed(1)} 0)`);
        // This one keeps company for a while and then runs ahead.
        if(act.rush===FIGS.withDog)effects.setAttribute('transform',`translate(${(-190*Math.max(0,1-act.t/1300)+230*Math.max(0,(act.t-act.ms+1000)/1000)).toFixed(1)} 0)`);
        if(act.t>act.ms){now=null;own=false;effects.removeAttribute('transform');
          // Somebody else takes the pram and goes ahead with it.
          if(act.rush===FIGS.pram)person(X+20,'pram',{v:125}).up=1;
          for(const it of things)if(it.group)it.gone=true}
      }
    }
    speed+=(want*(.45+.55*size)-speed)*Math.min(1,dt/160);
    X+=speed*dt/1000;
    // Running without the watch: this piece will be missing.
    if(running&&!record){const last=missed.at(-1);if(last?.open)last.b=X;else missed.push({a:X,b:X,open:true})}
    else if(missed.at(-1)?.open){missed.at(-1).b=X;missed.at(-1).open=false}
    const [height,rise]=heightAt(X);
    if(!own)become(rise>0?FIGS.uphill:rise<0?FIGS.downhill:gait);
    mix=Math.min(1,mix+dt/(now?.slow||280));
    const q=smooth(mix),next_=poseAt(fig,figTime);
    pose=from&&mix<1?next_.map((p,i)=>p.map((v,d)=>from[i][d]+(v-from[i][d])*q)):next_;
    // The poses for up and down bring half a step of height themselves.
    lift+=(Math.max(0,height-(rise?8.5:0))-lift)*Math.min(1,dt/90);
    // Whoever is slow does not stay in front of a hero who has stopped.
    const stay=now?.stop&&now.t;
    for(const it of things){if(it.x<=it.until){it.gone=true;it.up=0}if(it.lives&&it.x<tip-30)it.age+=dt;it.x+=(stay&&it.f&&it.v>0&&it.v<40&&Math.abs(it.x-X)<52?it.v+45:it.v)*dt/1000;if(!it.hold||it.gone)it.up=toward(it.up,!it.gone&&it.x<=tip+4?1:0,dt/420)}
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
    const goal=tipOn?X+ahead():X+26/SCALE;
    tip+=Math.max(-dt*.55,Math.min(dt*.45,goal-tip));
    if(tip>=X||!upTo)up=toward(up,upTo,dt/450);
    if(up<.98&&upTo)figTime=Math.min(figTime,1);
    fill(dt);
    // Now and then something flies past high above, in one direction or the other. Not in the snow, and not at the finish.
    if(running&&!snowing&&weather!=='rain'&&marks.length<9&&(nextFlight-=dt)<0){
      const name=pick('sky',['glider','jet','heli']),back=random()<.4,v={glider:26,jet:120,heli:62}[name];
      put(back?X+width-heroX+90:X-heroX-50,back?mirrored(STORY_THINGS[name]):STORY_THINGS[name],{sky:true,up:1,hold:true,flat:true,v:back?-v*.6:v+58});
      nextFlight=26000+random()*22000;
    }
    // The landscape behind, piece after piece with a gap in between. Only a town stands close together.
    const edge=X+width-heroX+30;
    if(edge>grove){
      if(!streets.length&&!region.length){
        const kind=weather==='winter'?'WINTER':weather==='rain'||random()<(weather==='sun'?.4:.7)?'REGIONS':'WARM',place=pick(kind,{WINTER,REGIONS,WARM}[kind]);
        region=place.length>3?[...some('region '+place[0]+place[1],place,3)]:[...place];
      }
      let name=streets.shift()||region.shift();
      if(name==='CITY'){streets=STREETS.map(()=>pick('street',STREETS));name=streets.shift()}
      const half=HALF[name]||(STREETS.includes(name)?56:30),x=Math.max(edge,grove)+half,trees=things.find(o=>o.grove&&Math.abs(o.x-x)<half+44);
      // Behind the trees at the way it tries again, never nearer to the piece before.
      if(trees){grove=Math.max(grove+10,trees.x+45);(STREETS.includes(name)?streets:region).unshift(name)}
      else{
        if((running||x>width)&&!now?.end&&!told.includes('FINISH'))put(x,STORY_THINGS[name],{back:true,land:true,name,half});
        grove=x+half+(streets.length?2:170+random()*200);
      }
    }
  }
  function paint(){
    drawOpening();
    const left=X-heroX;
    things=things.filter(it=>{
      if(it.x<left-Math.max(120,it.half||0)||it.v>0&&it.x>left+width+60||it.gone&&it.up<=0){it.g.remove();return false}
      // Everything grows out of the line. Above the ground it cannot come from below, there it gets bigger.
      const [height,,size]=it.flat?[0,0,1]:heightAt(it.x),high=height>1,k=size*(high?smooth(it.up):1);
      it.g.setAttribute('transform',`translate(${(it.x-left+(it.shake||0)).toFixed(1)} ${(-height+(high?0:(1-it.up)**2*RISE)).toFixed(1)})`+(k<1?` scale(${k.toFixed(3)})`:''));
      if(it.f){
        const t=time+it.shift,own=poseAt(it.f,t),rest=it.rest&&poseAt(it.rest,t),joints=rest?rest.map((p,i)=>p.map((v,d)=>v+(own[i][d]-v)*it.busy)):own;
        it.body.setAttribute('d',bodyPath(joints));
        it.head.setAttribute('cx',joints[0][0].toFixed(1));it.head.setAttribute('cy',joints[0][1].toFixed(1));
        animate(it.extra,joints,t);
      }else animate(it.g,pose,it.age??time);
      return true;
    });
    // Grey is the way ahead, blue what the watch has recorded, pink dots what it has missed.
    const way=(a,b)=>{
      a=Math.max(a,left-20);b=Math.min(b,left+width+20,tip);
      if(b<=a)return '';
      const xs=[a,b];
      for(const h of hills)for(let d=0;d<=h.length;d+=h.bridge||h.far?10:1)if((h.bridge||h.far||[0,56,86,142].includes(d))&&h.x+d>a&&h.x+d<b)xs.push(h.x+d);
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
    ground.setAttribute('d',!closing&&line+way(at,tip)||'M-99 0h0');
    missing.setAttribute('d',!closing&&dots||'M-99 0h0');
    tipDot.style.opacity=closing?0:1;
    tipDot.setAttribute('cx',(tip-left).toFixed(1));tipDot.setAttribute('cy',(GROUND-heightAt(tip)[0]).toFixed(1));
    done=done.filter(r=>r.b>left-30);hills=hills.filter(h=>h.x+h.length>left-60);
    const all=record?[...done,{a:record.a,b:X}]:done;
    while(recorded.children.length<all.length)recorded.append(piece('path',{fill:'#3a45d6'}));
    while(recorded.children.length>all.length)recorded.lastChild.remove();
    all.forEach((r,i)=>recorded.children[i].setAttribute('d',way(r.a,r.b)||'M-99 0h0'));
    body.setAttribute('d',bodyPath(pose));
    head.setAttribute('cx',pose[0][0].toFixed(1));head.setAttribute('cy',pose[0][1].toFixed(1));
    hero.setAttribute('transform',`translate(${heroX.toFixed(1)} ${(-lift+(1-up)**2*RISE).toFixed(1)}) scale(${heightAt(X)[2].toFixed(3)})`);
    hero.style.opacity=visible&&opening>=opened&&!closing?1:0;
    effects.style.opacity=mix;
    animate(effects,pose,time);
    // Night: light lines on dark ground, neon clothes and a lamp on the head.
    if(dusk!==shown){
      shown=dusk;
      const mixed=(day,late)=>`color-mix(in srgb,${late} ${(dusk*100).toFixed(0)}%,${day})`;
      for(const [day,[name,late]] of Object.entries(COLOURS))dusk?svg.style.setProperty('--'+name,mixed(day,late)):svg.style.removeProperty('--'+name);
      body.style.stroke=dusk?mixed('#20242f','#e6ff3d'):'var(--ink,#20242f)';
      dark.setAttribute('opacity',dusk);stars.setAttribute('opacity',dusk);
    }
    beam.setAttribute('opacity',(running?Math.max(dusk*.38,lamp*(.6-.22*dusk)):0).toFixed(2));
    beam.setAttribute('transform',`translate(${pose[0][0].toFixed(1)} ${pose[0][1].toFixed(1)})`);
    // The hat sits on the head, whichever way that points.
    hats.setAttribute('opacity',hatOn.toFixed(2));
    if(hatOn){
      const [[hx,hy],[nx,ny]]=pose;wool.style.display=weather==='winter'?'':'none';cap.style.display=weather==='sun'?'':'none';
      hats.setAttribute('transform',`translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${(Math.atan2(hx-nx,ny-hy)*180/Math.PI*.8).toFixed(1)})`);
    }
    sun.setAttribute('opacity',(sunny*(1-dusk)).toFixed(2));
    if(sunny)sun.setAttribute('transform',`translate(${(width*.86).toFixed(1)} -44) rotate(${(time/90%360).toFixed(1)})`);
    drops.setAttribute('opacity',(wet*(weather==='rain'?.72+.28*Math.sin(time/5200):1)).toFixed(2));
    if(wet){
      let d='';
      for(let i=0;i<width/13;i++){
        const fall=(time/(620+i%4*90)+i*.618)%1,x=((i*61.7-X-fall*16)%(width+20)+width+20)%(width+20)-10;
        d+=`M${x.toFixed(1)} ${(fall*66-66).toFixed(1)}l-1.8 6`;
      }
      drops.setAttribute('d',d);
    }
    flakes.setAttribute('opacity',(snow*(.7+.3*Math.sin(time/6100))).toFixed(2));
    if(snow)[...flakes.children].forEach((e,i)=>{
      const fall=(time/(2600+i%5*500)+i*.618)%1,x=((i*97.3-X*.8+Math.sin(time/900+i)*5)%(width+20)+width+20)%(width+20)-10;
      e.setAttribute('cx',x.toFixed(1));e.setAttribute('cy',(fall*64-62).toFixed(1));
    });
  }

  // ---- Playing ----
  let playing=!calm,frame=0,before=0,seen=false;
  const advance=ms=>{for(let i=0;i<ms;i+=16)step(16);paint();return {told:[...told],marks:[...marks],land:things.filter(o=>o.land&&!o.gone).length,packed:things.some(o=>o.land&&things.some(q=>q!==o&&(q.land?Math.abs(q.x-o.x)<o.half+q.half+(STREETS.includes(o.name)&&STREETS.includes(q.name)?0:165):q.grove&&Math.abs(q.x-o.x)<o.half+20))),weather,misfit:[...things.filter(o=>o.land&&(weather==='winter'||weather==='rain')&&WARM.flat().includes(o.name)).map(o=>o.name),...met.filter(what=>part==='run'&&UNFIT[weather].has(what))].join(),company:!!now?.t&&now.pass===undefined||things.some(o=>!o.land&&!o.sky&&!o.grove&&!o.stone&&!o.flat&&Math.abs(o.x-X)<240),crowded:things.some(o=>o.stone&&things.some(q=>q!==o&&!q.land&&!q.v&&!q.flat&&!q.grove&&Math.abs(q.x-o.x)<22)),met:[...met],now:now?.stop?.name||now?.rush?.name||'',X,part,running,blocked:!!now?.stop&&!!now.t&&(things.some(o=>o.street&&X>o.x+o.street[0]-4&&X<o.x+o.street[1]+4)||hills.some(h=>!h.far&&X>h.x&&X<h.x+h.length)),things:things.length}};
  const loop=at=>{
    const dt=Math.min(50,at-before);
    before=at;
    if(dt>0){step(dt);paint()}
    frame=requestAnimationFrame(loop);
  };
  function play(){
    cancelAnimationFrame(frame);frame=0;
    strip.ariaLabel=strip.title=playing?say`Geschichte anhalten`:say`Geschichte weitererzählen`;
    if(playing&&strip.clientWidth){before=performance.now();frame=requestAnimationFrame(loop)}
    // The logo is never left halfway when nobody sees the story.
    if(!strip.clientWidth){logo.style.opacity='';logo.style.transform=''}
  }
  const restart=number=>{seed=number;bags=new Map();begin();paint()};
  strip.onclick=()=>{playing=!playing;play()};
  // Hidden as soon as a track is there or the header gets narrow, see style.css. Then nothing moves either.
  new ResizeObserver(()=>{
    if(strip.clientWidth){
      width=strip.clientWidth/SCALE;heroX=width*.42;
      svg.setAttribute('viewBox',`0 -60.5 ${width} ${HEIGHT/SCALE}`);
      if(!seen){seen=true;restart(Math.floor(Math.random()*1e9));if(calm)advance(15000)}
      paint();
    }
    play();
  }).observe(strip);
  return {advance,restart,round,get playing(){return playing},get moving(){return !!frame}};
})();
