// Puts the files of the public website into site/, and nothing else. It publishes nothing.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.join(__dirname,'..'),site=path.join(root,'site');
// Only files that git knows: a track lying around in the folder never gets online.
const tracked=execFileSync('git',['ls-files','-z','prototype'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean).map(f=>f.slice('prototype/'.length));
const files=tracked.filter(f=>!/\.cjs$|(^|\/)README\.\w+$|^basemap\/(?!LICENSE)/.test(f));
const built=['basemap.js','basemap.css','maplibre-worker.mjs','LICENSE.txt','LICENSES.txt','TRADEMARKS.md.txt'].map(f=>'dist/'+f);
fs.rmSync(site,{recursive:true,force:true});
for(const f of [...files,...built,...fs.readdirSync(path.join(__dirname,'dist')).filter(f=>f.endsWith('.LEGAL.txt')).map(f=>'dist/'+f)]){
  fs.mkdirSync(path.dirname(path.join(site,f)),{recursive:true});
  fs.copyFileSync(path.join(__dirname,f),path.join(site,f));
}
// Every file a page, style sheet or script asks for has to be there.
const missing=[],all=fs.readdirSync(site,{recursive:true}).map(String).filter(f=>fs.statSync(path.join(site,f)).isFile());
// Leaflet's own style sheet names three pictures for controls that are not used here.
for(const f of all.filter(f=>f!=='vendor/leaflet.css'&&/\.(html|css|webmanifest)$|^[\w-]+\.js$/.test(f))){
  const text=fs.readFileSync(path.join(site,f),'utf8');
  const wanted=[...text.matchAll(/(?:\b(?:src|href)="|url\(["']?|import\('|"src": *")([^"')#?]+)/g)].map(m=>m[1]).filter(w=>!/^(\w+:|\/\/)|[${}]/.test(w));
  for(const w of wanted){
    const to=path.join(site,path.dirname(f),w);
    if(!fs.existsSync(to)||fs.statSync(to).isDirectory()&&!fs.existsSync(path.join(to,'index.html')))missing.push(f+' → '+w);
  }
}
if(missing.length){console.error('Fehlt in site/:\n'+missing.join('\n'));process.exit(1)}
// The page knows its version and compares it with version.json (A19). Same files, same version.
const sum=require('node:crypto').createHash('sha256');
for(const f of all.sort()){sum.update(f+'\0');sum.update(fs.readFileSync(path.join(site,f)))}
const version=sum.digest('hex').slice(0,12),page=path.join(site,'index.html'),empty='<meta name="version" content="">',text=fs.readFileSync(page,'utf8');
if(text.split(empty).length!==2)throw Error('Versionsangabe fehlt in index.html');
fs.writeFileSync(page,text.replace(empty,'<meta name="version" content="'+version+'">'));
fs.writeFileSync(path.join(site,'version.json'),JSON.stringify({version})+'\n');
fs.writeFileSync(path.join(site,'_headers'),`/*
  X-Robots-Tag: noindex
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Content-Security-Policy: frame-ancestors 'none'
  Permissions-Policy: camera=(), geolocation=(self), microphone=()
`);
console.log('site/ mit '+(all.length+2)+' Dateien bereit, Version '+version);
