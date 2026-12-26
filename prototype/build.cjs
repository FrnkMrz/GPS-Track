// Bundles the OpenFireMap base map into prototype/dist. The rest of the demo needs no build.
const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild');
const at=file=>path.join(__dirname,file);
Promise.all([
  esbuild.build({entryPoints:{basemap:at('basemap/index.js')},alias:{leaflet:at('basemap/leaflet.cjs')},outdir:at('dist'),bundle:true,minify:true,format:'esm',target:'es2022',legalComments:'linked'}),
  esbuild.build({entryPoints:[require.resolve('maplibre-gl/package.json').replace('package.json','dist/maplibre-gl-worker.mjs')],outfile:at('dist/maplibre-worker.mjs'),bundle:true,minify:true,format:'esm',target:'es2022',legalComments:'linked'})
]).then(()=>{
  // The bundle contains these packages, so their licences travel with it.
  const texts=['maplibre-gl','@maplibre/maplibre-gl-leaflet','pmtiles','fflate','@mapbox/vector-tile','@mapbox/point-geometry','pbf'].map(name=>{
    const dir=path.join(__dirname,'../node_modules',name),file=fs.readdirSync(dir).find(f=>/^licen[cs]e/i.test(f));
    const {version,license}=JSON.parse(fs.readFileSync(path.join(dir,'package.json')));
    return name+' '+version+' ('+license+')\n\n'+(file?fs.readFileSync(path.join(dir,file),'utf8'):'Lizenztext: https://github.com/protomaps/PMTiles');
  });
  fs.writeFileSync(at('dist/LICENSES.txt'),texts.join('\n\n----\n\n'));
}).catch(e=>{console.error(e.message);process.exit(1)});
