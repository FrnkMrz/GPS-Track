// A02: official aerial images of 19 areas. The centre of the map decides whose service is asked, for the whole view.
// Services and borders after OpenFireMapV2 (src/js/config.js and aerial-regions.js, state ac6ce88, MIT), rewritten. Origin and licences: README.md.
const CC_BY=['CC BY 4.0','https://creativecommons.org/licenses/by/4.0/deed.de'],DL_BY=['dl-de/by-2-0','https://www.govdata.de/dl-de/by-2-0'],DL_ZERO=['dl-de/zero-2-0','https://www.govdata.de/dl-de/zero-2-0'];
// Some terms ask for the year in which the data was fetched.
const YEAR=new Date().getFullYear();
// server and layer for a WMS, tiles for a finished set of tiles. name stands in the credit on every screen, more follows after a tap on a phone.
const AERIALS={
  BY:{tiles:'https://wmtsod1.bayernwolke.de/wmts/by_dop/smerc/{z}/{x}/{y}',most:18,before:'Datenquellen: ',name:'Bayerische Vermessungsverwaltung',link:'https://geodaten.bayern.de/opengeodata/',more:', Europäische Union, enthält Copernicus Sentinel-2 Daten 2018, verarbeitet durch das Bundesamt für Kartographie und Geodäsie (BKG)',licence:CC_BY},
  BW:{server:'owsproxy.lgl-bw.de/owsproxy/ows/WMS_LGL-BW_ATKIS_DOP_20_C',layer:'IMAGES_DOP_20_RGB',name:'LGL-BW ('+YEAR+')',link:'https://www.lgl-bw.de/',licence:DL_BY},
  BB:{server:'isk.geobasis-bb.de/mapproxy/dop20c/service/wms',layer:'bebb_dop20c',name:'GeoBasis-DE/LGB',more:', © Geoportal Berlin',licence:DL_BY},
  MV:{server:'www.geodaten-mv.de/dienste/adv_dop',layer:'mv_dop',name:'GeoBasis-DE/M-V '+YEAR,licence:CC_BY},
  NW:{server:'www.wms.nrw.de/geobasis/wms_nw_dop',layer:'nw_dop_rgb',name:'Geobasis NRW',licence:DL_ZERO},
  RP:{server:'geo4.service24.rlp.de/wms/rp_dop20.fcgi',layer:'rp_dop20',name:'GeoBasis-DE / LVermGeoRP ('+YEAR+')',link:'https://lvermgeo.rlp.de/',licence:DL_BY},
  SN:{server:'geodienste.sachsen.de/wms_geosn_dop-rgb/guest',layer:'sn_dop_020',name:'GeoSN',licence:DL_BY},
  TH:{server:'www.geoproxy.geoportal-th.de/geoproxy/services/DOP',layer:'th_dop',name:'GDI-Th',licence:CC_BY},
  HB:{server:'geodienste.bremen.de/wms_dop_lb',layer:'dop10_2025_HB',name:'Landesamt GeoInformation Bremen',licence:CC_BY},
  BHV:{server:'geodienste.bremen.de/wms_dop_lb',layer:'dop10_2025_BHV',name:'Landesamt GeoInformation Bremen',licence:CC_BY},
  // Only the open images of 2026. Those of 2023 have other rights.
  HH:{server:'geodienste.hamburg.de/wms_dop_zeitreihe_unbelaubt',layer:'dop_zeitreihe_unbelaubt&TIME=2026',name:'Freie und Hansestadt Hamburg, Landesbetrieb Geoinformation und Vermessung (LGV)',licence:DL_BY},
  NI:{server:'opendata.lgln.niedersachsen.de/doorman/noauth/dop_wms',layer:'ni_dop20',name:'LGLN ('+YEAR+')',licence:CC_BY},
  SL:{server:'geoportal.saarland.de/freewms/truedop',layer:'sl_dop20_rgb',name:'GeoBasis DE/LVGL-SL ('+YEAR+')',licence:DL_BY},
  ST:{server:'www.geodatenportal.sachsen-anhalt.de/wss/service/ST_LVermGeo_DOP_WMS_OpenData/guest',layer:'lsa_lvermgeo_dop20_2',name:'GeoBasis-DE / LVermGeo ST',licence:DL_BY},
  SH:{server:'dienste.gdi-sh.de/WMS_SH_DOP20col_OpenGBD',layer:'sh_dop20_rgb',name:'GeoBasis-DE/LVermGeo SH',licence:CC_BY},
  // The service leaves its images white below level 16. Its use is free of any condition, the source is named all the same.
  HE:{server:'www.gds-srv.hessen.de/cgi-bin/lika-services/ogc-free-images.ows',layer:'he_dop20_rgb',name:'Hessische Verwaltung für Bodenmanagement und Geoinformation',least:16},
  AUT:{tiles:'https://maps.wien.gv.at/basemap/bmaporthofoto30cm/normal/google3857/{z}/{y}/{x}.jpeg',sign:'Datenquelle: ',name:'basemap.at',link:'https://basemap.at/',licence:CC_BY},
  CHE:{tiles:'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/3857/{z}/{x}/{y}.jpeg',name:'swisstopo',link:'https://www.swisstopo.admin.ch/'},
  LI:{server:'service.geo.llv.li/service/wms',layer:'li.abi.orthophoto2022',sign:'Plangrundlage: © ',name:'Liechtensteinische Landesverwaltung',licence:CC_BY}
};
// Farther out one image would show several areas, of which only one is there.
const AERIAL_FROM=11,AERIAL_MOST=19;
function aerialTile(area,z,x,y){
  const {tiles,server,layer}=AERIALS[area];
  if(tiles)return tiles.replace('{z}',z).replace('{x}',x).replace('{y}',y);
  const n=2**z,size=2*Math.PI*6378137/n,box=[x-n/2,n/2-y-1,x+1-n/2,n/2-y].map(v=>v*size);
  return 'https://'+server+'?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS='+layer+'&STYLES=&SRS=EPSG:3857&BBOX='+box+'&WIDTH=256&HEIGHT=256&FORMAT=image/jpeg';
}
// aerial.json: per area its polygons, each with its outer ring and its holes. A ring is latitude, longitude and then the steps, in 1/10000 degree.
function readBorders(json){
  return Object.entries(json).map(([area,polygons])=>[area,polygons.map(rings=>rings.map(flat=>{
    const ring=[];
    let lat=0,lon=0;
    for(let i=0;i<flat.length;i+=2)ring.push([lat+=flat[i],lon+=flat[i+1]]);
    return ring;
  }))]);
}
// Hesse lies between German states only, Liechtenstein between Switzerland and Austria. What is left in their frame belongs to them.
const AREA_FRAMES={HE:[49.39,7.77,51.66,10.24],LI:[47.04,9.47,47.28,9.64]};
function areaAt(borders,lat,lon){
  const y=lat*1e4,x=lon*1e4;
  const inside=ring=>{
    let odd=false;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[c,d]=ring[j];
      if(a>y!==c>y&&x<(d-b)*(y-a)/(c-a)+b)odd=!odd;
    }
    return odd;
  };
  for(const [area,polygons] of borders)if(polygons.some(rings=>rings.filter(inside).length%2))return area;
  return Object.keys(AREA_FRAMES).find(area=>{const [south,west,north,east]=AREA_FRAMES[area];return lat>south&&lat<north&&lon>west&&lon<east})||null;
}
// The credit as plain text for the sheet.
const aerialSource=area=>{const {sign='© ',before='',name,more='',licence}=AERIALS[area];return sign+before+name+more+(licence?', '+licence[0]:'')};
