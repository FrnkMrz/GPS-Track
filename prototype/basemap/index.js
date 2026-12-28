// OpenFireMap base map as a Leaflet layer. Bundled by build.cjs, loaded on demand by app.js.
import {Protocol} from 'pmtiles';
import {VectorTile} from '@mapbox/vector-tile';
import {PbfReader} from 'pbf';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import '@maplibre/maplibre-gl-leaflet';
import {openBasemapArchive} from './basemap-source.js';
import {buildFireStyle,COLORS} from './basemap-style.js';
import {rasterizeIcons} from './basemap-icons.js';
import {drawWays} from './ways.mjs';

// Almost neutral land, so that ways and track stand out.
Object.assign(COLORS,{forest:'#e0e3d5',green:'#e9ebe0',farmland:'#f1eee4',cemetery:'#e4e6db',wetland:'#dde5e6',path:'#6b5a40',track:'#70511c'});

// Signs and numbers made for fire crews and drivers. Stations, churches and level crossings stay, they help to find the way.
const HIDDEN=/^(housenumbers|oneway-arrows|poi-(?!station$|church$).*)$/;
const ICONS=['poi-station','poi-church','level-crossing'];
const EDGED=['paths','tracks'];
// Runners need paths and tracks more than roads, so these are drawn wider than in OpenFireMap.
function adaptStyle(style){
  style.layers=style.layers.filter(layer=>!HIDDEN.test(layer.id));
  for(const layer of style.layers){
    if(!/^((tunnel|bridge)-)?(paths|tracks)$/.test(layer.id))continue;
    layer.paint['line-width']=layer.paint['line-width'].map((v,i)=>i>3&&i%2===0?v*1.7:v);
  }
  // A light edge, visible only above an image, keeps them readable on dark forest.
  style.layers=style.layers.flatMap(layer=>!EDGED.includes(layer.id)?[layer]:[{...layer,id:layer.id+'-edge',paint:{
    'line-color':'#ffffff','line-opacity':0,'line-width':layer.paint['line-width'].map((v,i)=>i>3&&i%2===0?v+2:v)
  }},layer]);
  return style;
}

const HOST='https://pipeline.openfiremap.org';
const FILE=/^(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.pmtiles$/i;
const here=file=>new URL(file,import.meta.url).href;

// One archive for the drawn map and the ways to follow. After a failure the next call starts afresh.
let opening=null;
function openArchive(){
  return opening??=(async()=>{
    const response=await fetch(HOST+'/basemap/de.json',{signal:AbortSignal.timeout(30000)});
    if(!response.ok)throw Error('Manifest '+response.status);
    const {file}=await response.json();
    if(!FILE.test(file))throw Error('Manifest ungültig');
    const url=HOST+'/'+file,archive=openBasemapArchive(url),header=await archive.getHeader();
    return {url,archive,bounds:[[header.minLat,header.minLon],[header.maxLat,header.maxLon]]};
  })().catch(e=>{opening=null;throw e});
}
// The details of the ways. They only make the map better, so a failure is no error: null, and the next map asks again.
let details=null;
function openDetails(){
  return details??=(async()=>{
    const response=await fetch(HOST+'/basemap/ways.json',{signal:AbortSignal.timeout(30000)});
    const {file,coverage}=await response.json();
    if(!response.ok||!FILE.test(file)||coverage?.type!=='MultiPolygon')throw Error('Wege ungültig');
    const url=HOST+'/'+file,archive=openBasemapArchive(url);
    await archive.getHeader();
    return {url,archive,coverage};
  })().catch(()=>details=null);
}
export const wayBounds=async()=>(await openArchive()).bounds;
// The ways of one tile at zoom 15, in tile units of 4096. Empty where the map has no tile.
export async function readWays(x,y,signal){
  const {archive}=await openArchive();
  let tile;
  try{tile=await archive.getZxy(15,x,y,signal)}
  catch(e){opening=null;throw e}
  const roads=tile&&new VectorTile(new PbfReader(new Uint8Array(tile.data))).layers.roads;
  return Array.from({length:roads?.length??0},(_,i)=>{
    const way=roads.feature(i),{kind_detail,access,is_bridge,is_tunnel}=way.properties,unit=4096/way.extent;
    return {kind_detail,access,is_bridge,is_tunnel,lines:way.type===2?way.loadGeometry().map(line=>line.map(p=>[p.x*unit,p.y*unit])):[]};
  });
}

const styleFor=url=>adaptStyle(buildFireStyle({pmtilesUrl:url,glyphsUrl:here('../fonts/')+'{fontstack}/{range}.pbf',hillshade:false}));
const fillsOf=style=>style.layers.filter(l=>l.type==='fill').map(l=>[l.id,l.paint['fill-opacity']??1]);
function fadeLand(gl,fills,land,ways){
  for(const [id,full] of fills)gl.setPaintProperty(id,'fill-opacity',typeof full==='number'?full*land:full.map((v,i)=>i>3&&i%2===0?v*land:v));
  for(const id of ways?[...EDGED,'ways']:EDGED)gl.setPaintProperty(id+'-edge','line-opacity',(1-land)*.8);
}
// One picture of the map for the page to print (A20), as a canvas. Only after createOpenFireMap, which prepares worker and archive.
// size: pixels of the whole world, ratio: how much finer than the screen. A map of its own, so the one on the screen stays as it is.
// It is kept for the next page: browsers allow 16 maps with WebGL and then take the oldest away, the one on the screen.
// Safari goes on counting a map that was removed, although MapLibre gives its context back (WEBGL_lose_context).
let sheetMap=null,drawing=Promise.resolve();
export function drawOpenFireMap(view){
  // One after the other. A cancelled page may still be drawn when the next one is asked for.
  const picture=drawing.then(()=>drawPicture(view));
  drawing=picture.catch(()=>{});
  return picture;
}
async function drawPicture({center:[lat,lon],size,width,height,land,ratio}){
  const [{url},icons,found]=await Promise.all([openArchive(),rasterizeIcons(false,ICONS),openDetails()]);
  const style=styleFor(url),lost=()=>sheetMap.gl.painter.context.gl.isContextLost();
  // A phone may take the map away while the page is in the background.
  if(sheetMap&&lost()){sheetMap.gl.remove();sheetMap=null}
  const box=sheetMap?.box||document.createElement('div');
  Object.assign(box.style,{position:'fixed',left:'-9999px',top:'0',width:width+'px',height:height+'px'});
  document.body.append(box);
  let removeWays=null,timer,listeners=[];
  try{
    sheetMap??={box,gl:new maplibregl.Map({container:box,interactive:false,trackResize:false,attributionControl:false,fadeDuration:0,canvasContextAttributes:{preserveDrawingBuffer:true}})};
    const {gl}=sheetMap;
    // Also takes over the new size of the box.
    gl.setPixelRatio(ratio);
    gl.jumpTo({center:[lon,lat],zoom:Math.log2(size/512)});
    await new Promise((done,fail)=>{
      const on=(type,act)=>listeners.push(gl.on(type,act));
      timer=setTimeout(()=>fail(Error('Zeit abgelaufen')),45000);
      on('error',e=>{
        if(e.sourceId==='ways'){removeWays?.();removeWays=null}
        else fail(e.error||Error('Karte'));
      });
      on('webglcontextlost',()=>fail(Error('WebGL verloren')));
      on('style.load',()=>{
        icons.forEach((icon,id)=>gl.addImage(id,icon.data,{pixelRatio:icon.pixelRatio}));
        if(found){protocolOf(found.archive);removeWays=drawWays(gl,found)}
        if(land<1)fadeLand(gl,fillsOf(style),land,!!removeWays);
        on('idle',done);
      });
      // Everything of the page before is gone, so that nothing of it can show.
      gl.setStyle(style,{diff:false});
    });
    const picture=Object.assign(document.createElement('canvas'),{width:gl.getCanvas().width,height:gl.getCanvas().height});
    picture.getContext('2d').drawImage(gl.getCanvas(),0,0);
    return picture;
  }finally{
    clearTimeout(timer);
    listeners.forEach(l=>l.unsubscribe());
    if(sheetMap&&lost()){sheetMap.gl.remove();sheetMap=null}
    else if(sheetMap){
      // Only a tiny empty map stays, as a phone has little memory.
      removeWays?.();
      sheetMap.gl.setStyle(null);
      Object.assign(box.style,{width:'1px',height:'1px'});
      sheetMap.gl.setPixelRatio(1);
    }
    box.remove();
  }
}
// The archives MapLibre may read. One protocol for every map on the page.
let protocol=null;
function protocolOf(archive){
  if(!protocol){protocol=new Protocol();maplibregl.addProtocol('pmtiles',protocol.tile)}
  protocol.add(archive);
}

// Resolves to {layer, bounds, setLand}. Rejects if the map cannot be reached, so the caller can use another one.
export async function createOpenFireMap(){
  if(!document.createElement('canvas').getContext('webgl2'))throw Error('WebGL fehlt');
  openDetails();
  const [{url,archive,bounds},icons]=await Promise.all([openArchive(),rasterizeIcons(false,ICONS)]);
  document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:here('basemap.css')}));
  maplibregl.setWorkerUrl(here('maplibre-worker.mjs'));
  protocolOf(archive);
  const style=styleFor(url),fills=fillsOf(style);
  // Fades all areas so that an image below shows through. Lines and names stay.
  let land=1,ready=false,removeWays=null;
  const fade=()=>fadeLand(layer.getMaplibreMap(),fills,land,!!removeWays);
  const layer=window.L.maplibreGL({
    style,
    attributionControl:{customAttribution:'<a href="https://openfiremap.org">OpenFireMap</a> · <a href="https://protomaps.com">© Protomaps</a>'},
    interactive:false
  });
  layer.on('add',()=>{
    const gl=layer.getMaplibreMap();
    ready=false;
    removeWays=null;
    // Reported once the failed request has settled. The archive has already retried by then.
    gl.on('error',e=>{
      // Without the details the map goes on with its own ways.
      if(e.sourceId==='ways'){removeWays?.();removeWays=null;details=null}
      else if(e.sourceId)setTimeout(()=>layer.fire('tileerror',{reason:e.error?.message}));
    });
    // Before the first tile is drawn, so that no sign is missing.
    gl.once('style.load',()=>{
      icons.forEach((icon,id)=>gl.addImage(id,icon.data,{pixelRatio:icon.pixelRatio}));
      ready=true;
      if(land<1)fade();
      openDetails().then(found=>{
        if(!found||!ready||gl!==layer.getMaplibreMap())return;
        protocolOf(found.archive);
        removeWays=drawWays(gl,found);
        if(land<1)fade();
      });
    });
  });
  layer.on('remove',()=>{ready=false});
  return {layer,setLand(value){if(value===land)return;land=value;if(ready)fade()},bounds};
}
