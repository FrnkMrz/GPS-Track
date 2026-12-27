// Terrain heights from open Terrarium tiles. Only the numbers of coarse tiles leave the browser, never the track.
// Tile source and decoding follow OpenFireMapV2, src/js/water-supply/elevation.js at 5f2a3ec (MIT).
const TERRAIN='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/',TERRAIN_ZOOM=12,TILE=256,MAX_TILES=60;
const terrarium=(r,g,b)=>r*256+g+b/256-32768;
// The four grid cells around a point with their weights. Cell values belong to the middle of a cell.
function cells([lat,lon]){
  const size=TILE*2**TERRAIN_ZOOM,r=lat*Math.PI/180;
  const x=(lon+180)/360*size-.5,y=(1-Math.asinh(Math.tan(r))/Math.PI)/2*size-.5;
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
  return [[i,j,(1-u)*(1-v)],[i+1,j,u*(1-v)],[i,j+1,(1-u)*v],[i+1,j+1,u*v]]
    .map(([a,b,weight])=>({key:Math.floor(a/TILE)+'/'+Math.floor(b/TILE),offset:((b%TILE)*TILE+a%TILE)*4,weight}));
}
const heightAt=(tiles,point)=>cells(point).reduce((sum,c)=>{
  const d=tiles.get(c.key);
  return sum+c.weight*terrarium(d[c.offset],d[c.offset+1],d[c.offset+2]);
},0);
// Measured heights stay. Terrain and device often differ by some metres, so the terrain is shifted to meet them.
// breaks: points that begin a new segment. Across a break only the measured height on the same side counts.
function fillHeights(along,measured,terrain,breaks=new Set()){
  let segment=0;
  const segments=along.map((_,i)=>breaks.has(i)?++segment:segment);
  const known=measured.flatMap((h,i)=>h===null?[]:[i]);
  const shift=i=>measured[i]-terrain[i];
  let next=0;
  return measured.map((h,i)=>{
    if(h!==null)return h;
    while(next<known.length&&known[next]<i)next++;
    let a=known[next-1],b=known[next];
    const here=k=>segments[k]===segments[i];
    if(here(a)||here(b)){if(!here(a))a=undefined;if(!here(b))b=undefined}
    let by=0;
    if(a!==undefined&&b!==undefined)by=shift(a)+(shift(b)-shift(a))*(along[b]>along[a]?(along[i]-along[a])/(along[b]-along[a]):1);
    else if(a!==undefined||b!==undefined)by=shift(a??b);
    return Math.round((terrain[i]+by)*10)/10;
  });
}
// Ups and downs below 3 m are noise of the device or the grid.
// breaks: points that begin a new segment. The way there is unknown.
function climb(heights,breaks=new Set()){
  let from=heights[0],up=0,down=0;
  for(const [i,h] of heights.entries()){
    if(breaks.has(i))from=h;
    if(Math.abs(h-from)<3)continue;
    if(h>from)up+=h-from;else down+=from-h;
    from=h;
  }
  return {up:Math.round(up),down:Math.round(down)};
}
// Points whose terrain is needed: those without a height, and the measured ones right beside them.
const lacking=measured=>measured.flatMap((h,i)=>h===null||measured[i-1]===null||measured[i+1]===null?[i]:[]);
const terrainTiles=new Map();
async function loadTile(key){
  const response=await fetch(TERRAIN+TERRAIN_ZOOM+'/'+key+'.png',{referrerPolicy:'no-referrer',credentials:'omit',signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw Error();
  const image=await createImageBitmap(await response.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'});
  if(image.width!==TILE||image.height!==TILE)throw Error();
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=TILE;
  const context=canvas.getContext('2d',{willReadFrequently:true});
  context.drawImage(image,0,0);
  terrainTiles.set(key,context.getImageData(0,0,TILE,TILE).data);
}
async function terrainHeights(points){
  const keys=[...new Set(points.flatMap(p=>cells(p).map(c=>c.key)))].filter(k=>!terrainTiles.has(k));
  if(keys.length>MAX_TILES)throw Error();
  await Promise.all(keys.map(loadTile));
  return points.map(p=>heightAt(terrainTiles,p));
}
