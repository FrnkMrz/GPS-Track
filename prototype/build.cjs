// Bundles the OpenFireMap base map and the QR codes into prototype/dist. The rest of the demo needs no build.
const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild');
const at=file=>path.join(__dirname,file);
Promise.all([
  esbuild.build({entryPoints:{basemap:at('basemap/index.js'),qr:at('basemap/qr.js')},alias:{leaflet:at('basemap/leaflet.cjs')},outdir:at('dist'),bundle:true,minify:true,format:'esm',target:'es2022',legalComments:'linked',metafile:true}),
  esbuild.build({entryPoints:[require.resolve('maplibre-gl/package.json').replace('package.json','dist/maplibre-gl-worker.mjs')],outfile:at('dist/maplibre-worker.mjs'),bundle:true,minify:true,format:'esm',target:'es2022',legalComments:'linked',metafile:true})
]).then(built=>{
  // Every package in the bundles travels with its full licence. A package without one stops the build.
  const inputs=built.flatMap(b=>Object.keys(b.metafile.inputs));
  const names=[...new Set(inputs.flatMap(f=>f.match(/.*node_modules\/((?:@[^/]+\/)?[^/]+)/)?.[1]??[]))].sort();
  const texts=names.map(name=>{
    const dir=path.join(__dirname,'../node_modules',name),file=fs.readdirSync(dir).find(f=>/^licen[cs]e/i.test(f));
    const {version,license}=JSON.parse(fs.readFileSync(path.join(dir,'package.json')));
    const text=file?path.join(dir,file):at('basemap/LICENSE-'+name.replace('/','-')+'.txt');
    if(!fs.existsSync(text))throw Error('Lizenztext fehlt: '+name);
    return name+' '+version+' ('+license+')\n\n'+fs.readFileSync(text,'utf8');
  });
  // Include project notices even when only the web directory is deployed.
  for(const name of ['LICENSE','TRADEMARKS.md']){
    fs.copyFileSync(at('../'+name),at('dist/'+name+'.txt'));
  }
  for(const name of ['basemap/LICENSE','vendor/LICENSE','vendor/strichlauf/LICENSE-ZEICHNUNGEN.txt','fonts/OFL.txt']){
    texts.push(name+'\n\n'+fs.readFileSync(at(name),'utf8'));
  }
  fs.writeFileSync(at('dist/LICENSES.txt'),texts.join('\n\n----\n\n'));
}).catch(e=>{console.error(e.message);process.exit(1)});
