// Stick figures in the style of the logo: dark round strokes, and a head like the dot in the logo. Used wherever MissingMile may smile (docs/styleguide.md).
// Every figure stands with its feet at 0,0, looks to the right and is about 42 units high.
const FIGURES={
  run:{head:[7,-36],body:'M4-28 0-15 9-13 7-3 11-3M0-15-5-7-14-9M4-27 10-20 16-25M4-27-5-25-8-17',air:'M-17-24h-7M-18-17h-10M-17-10h-6'},
  // The same runner slower and faster.
  jog:{head:[3,-37],body:'M2-29 0-15 7-9 3-1 6-1M0-15-3-7-10-4M2-27 7-21 12-24M2-27-4-22-1-17',air:'M-14-22h-5'},
  sprint:{head:[12,-33],body:'M8-26 0-14 12-14 14-4 18-4M0-14-9-10-18-14M8-25 15-18 21-23M8-25-2-25-7-18',air:'M-15-27h-11M-20-20h-15M-24-10h-11M-13-4h-13'},
  walk:{head:[6,-33],body:'M3-26-1-14 4-7 5 0M-1-14-4-7-9 0M3-25 5-13M3-25 1-12',drops:'M13-38l3-3M15-32h4'},
  lunge:{head:[3,-31],body:'M2-23 0-11 11-10 11 0M0-11-9-6-17 0M2-22 12-14M2-22-6-13'},
  quad:{head:[0,-37],body:'M0-29V0M0-15 3-5-8-9M0-27-9-19-8-9M0-27 11-31'},
  toes:{head:[14,-10],body:'M11-18 0-21-4 0M0-21 3 0M11-18 9-2'},
  chat:{head:[0,-37],body:'M0-29V-15L-5 0M0-15 5 0M0-27 8-21 13-26M0-27-7-20-3-14'},
  listen:{head:[0,-37],body:'M0-29V-15L-5 0M0-15 5 0M0-27 7-21 1-16M0-27-7-21-1-16'},
  photo:{head:[-1,-36],body:'M0-28V-15L-6 0M0-15 5 0M0-26 6-22 11-30M0-26 3-20 10-28',solid:'M8-37h3l1.5-2h4l1.5 2h2v9H8Z'},
  cheer:{head:[0,-39],body:'M0-31V-18L-7-12-5-4M0-18 7-12 5-4M0-30-10-40M0-30 10-40'},
  spent:{head:[13,-22],body:'M7-25-7-18-3-9-6 0M-7-18 1-9-1 0M7-25 2-10',drops:'M21-28l3-4M23-21h5M20-13l3 4'},
  lie:{head:[-18,-6],body:'M-11-3H5L11-13 16 0M5-3 19-1M-9-4-4-11 1-5',air:'M-22-18q3-4 0-8M-14-20q3-4 0-8'}
};
const svgPart=(name,values)=>{
  const part=document.createElementNS('http://www.w3.org/2000/svg',name);
  for(const key in values)part.setAttribute(key,values[key]);
  return part;
};
function stickFigure(name,x,y,left=false){
  const {head,body,air,drops,solid}=FIGURES[name],line={fill:'none','stroke-linecap':'round','stroke-linejoin':'round'};
  const figure=svgPart('g',{'data-figure':name,transform:`translate(${x} ${y})`+(left?' scale(-1 1)':'')});
  if(air)figure.append(svgPart('path',{...line,d:air,stroke:'#8b90a0','stroke-width':2.2}));
  if(drops)figure.append(svgPart('path',{...line,d:drops,stroke:'#3a45d6','stroke-width':2.4}));
  figure.append(svgPart('path',{...line,d:body,stroke:'#20242f','stroke-width':3.6}));
  if(solid)figure.append(svgPart('path',{d:solid,fill:'#20242f'}));
  figure.append(svgPart('circle',{cx:head[0],cy:head[1],r:5,fill:'#d6006e'}));
  return figure;
}
