// OpenFireMap base map as a Leaflet layer. Bundled by build.cjs, loaded on demand by app.js.
import {Protocol} from 'pmtiles';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import '@maplibre/maplibre-gl-leaflet';
import {openBasemapArchive} from './basemap-source.js';
import {buildFireStyle,COLORS} from './basemap-style.js';
import {rasterizeIcons} from './basemap-icons.js';

// Almost neutral land, so that ways and track stand out.
Object.assign(COLORS,{forest:'#e0e3d5',green:'#e9ebe0',farmland:'#f1eee4',cemetery:'#e4e6db',wetland:'#dde5e6',path:'#6b5a40',track:'#70511c'});

// Runners need paths and tracks more than roads, so these are drawn wider than in OpenFireMap.
function emphasizePaths(style){
  for(const layer of style.layers){
    if(!/^((tunnel|bridge)-)?(paths|tracks)$/.test(layer.id))continue;
    layer.paint['line-width']=layer.paint['line-width'].map((v,i)=>i>3&&i%2===0?v*1.7:v);
  }
  return style;
}

const HOST='https://pipeline.openfiremap.org';
const here=file=>new URL(file,import.meta.url).href;

// Resolves to {layer, bounds}. Rejects if the map cannot be reached, so the caller can use another one.
export async function createOpenFireMap(){
  if(!document.createElement('canvas').getContext('webgl2'))throw Error('WebGL fehlt');
  const response=await fetch(HOST+'/basemap/de.json',{signal:AbortSignal.timeout(30000)});
  if(!response.ok)throw Error('Manifest '+response.status);
  const {file}=await response.json();
  if(!/^(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.pmtiles$/i.test(file))throw Error('Manifest ungültig');
  const url=HOST+'/'+file,archive=openBasemapArchive(url);
  const [header,icons]=await Promise.all([archive.getHeader(),rasterizeIcons()]);
  document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:here('basemap.css')}));
  maplibregl.setWorkerUrl(here('maplibre-worker.mjs'));
  const protocol=new Protocol();
  protocol.add(archive);
  maplibregl.addProtocol('pmtiles',protocol.tile);
  const layer=window.L.maplibreGL({
    style:emphasizePaths(buildFireStyle({pmtilesUrl:url,glyphsUrl:here('../fonts/')+'{fontstack}/{range}.pbf',hillshade:false})),
    attributionControl:{customAttribution:'<a href="https://openfiremap.org">OpenFireMap</a> · <a href="https://protomaps.com">© Protomaps</a>'},
    interactive:false
  });
  layer.on('add',()=>{
    const gl=layer.getMaplibreMap();
    // Reported once the failed request has settled. The archive has already retried by then.
    gl.on('error',e=>{if(e.sourceId)setTimeout(()=>layer.fire('tileerror',{reason:e.error?.message}))});
    // Before the first tile is drawn, so that no sign is missing.
    gl.once('style.load',()=>icons.forEach((icon,id)=>gl.addImage(id,icon.data,{pixelRatio:icon.pixelRatio})));
  });
  return {layer,bounds:[[header.minLat,header.minLon],[header.maxLat,header.maxLon]]};
}
