// A01: puts the stick figures onto the help page. The page says everything in words, this only decorates.
// data-items holds "name,x" for every figure or thing, with a third value 1 for one that looks to the left.
{
  const LIMBS=[[1,2],[2,7,8],[2,9,10],[1,3,4],[1,5,6]],calm=matchMedia('(prefers-reduced-motion: reduce)'),all=[],seen=new Set();
  function add(svg,name,x,left){
    const known=STORY_FIGURES[name],g=svgPart('g',{transform:`translate(${x} 0)${left?' scale(-1 1)':''}`});
    // Only our own constants are read here.
    const markup=known?(known.floor||'')+'<path class="b"/><circle r="5" fill="#d6006e"/>'+(known.air||''):STORY_THINGS[name];
    g.append(...document.importNode(new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">'+markup+'</svg>','image/svg+xml').documentElement,true).childNodes);
    const body=known&&g.querySelectorAll('path.b')[(known.floor||'').split('class="b"').length-1],head=body&&body.nextElementSibling;
    for(const e of g.querySelectorAll('[class]')){
      const [fill,stroke,width]=FIGURE_LOOK[e.getAttribute('class')];
      for(const [key,value] of Object.entries({fill,stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'}))if(!e.hasAttribute(key))e.setAttribute(key,value);
      e.removeAttribute('class');
    }
    svg.append(g);
    const it={svg,body,head,time:known?.time,poses:known?.poses.map(p=>p.split(' ').map(q=>q.split(',').map(Number))),parts:[...g.querySelectorAll('[data-do]')]};
    all.push(it);draw(it,400);
  }
  function draw({body,head,time,poses,parts},t){
    let joints;
    if(poses){
      const n=poses.length,q=t%time/time*n,i=Math.floor(q),s=n>2?q-i:(1-Math.cos((q-i)*Math.PI))/2;
      joints=poses[i].map((p,k)=>p.map((v,d)=>+(v+(poses[(i+1)%n][k][d]-v)*s).toFixed(2)));
      body.setAttribute('d',LIMBS.map(l=>'M'+l.map(k=>joints[k].join(' ')).join('L')).join(''));
      head.setAttribute('cx',joints[0][0]);head.setAttribute('cy',joints[0][1]);
    }
    for(const e of parts){
      const {do:how,j,from='0,0',p=0,x,y,r}=e.dataset;
      if(how==='follow'){const [a,b]=from.split(',');e.setAttribute('transform',`translate(${joints[j][0]-a} ${joints[j][1]-b})`)}
      if(how==='pulse'){const q=(t/1500-p+1)%1;e.style.opacity=q<.5?1-q*1.4:.15}
      if(how==='spin')e.setAttribute('transform',`translate(${x} ${y}) rotate(${(t*3.42/r%360).toFixed(1)})`);
      if(how==='bob')e.setAttribute('transform',`translate(0 ${(-Math.abs(Math.sin(t/160))*2).toFixed(2)})`);
    }
  }
  for(const svg of document.querySelectorAll('[data-items]'))for(const item of svg.dataset.items.split(' ')){const [name,x,left]=item.split(',');add(svg,name,+x,left)}
  // Only what is in view moves, about 30 times a second, and nothing for people who asked for less motion.
  const watch=new IntersectionObserver(entries=>{for(const e of entries)e.isIntersecting?seen.add(e.target):seen.delete(e.target)});
  for(const svg of document.querySelectorAll('[data-items]'))watch.observe(svg);
  let last=0;
  requestAnimationFrame(function go(t){
    if(t-last>30&&!calm.matches){last=t;for(const it of all)if(seen.has(it.svg))draw(it,t)}
    requestAnimationFrame(go);
  });
}
