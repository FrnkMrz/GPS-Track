// Files for the import tests in Garmin Connect, Komoot and Google My Maps (docs/import-test.md).
// The page itself opens an invented run and saves it, so the files are what a user would get. Nothing is loaded from the net.
// The course is a computed curve at Tempelhofer Feld, Berlin. It follows no real path.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.join(__dirname,'../../prototype'),out=process.argv[2]||path.join(__dirname,'dateien');
const M_LAT=111194.93,LAT0=52.4735,LON0=13.4015,M_LON=M_LAT*Math.cos(LAT0*Math.PI/180);
const STEP=5,SPEED=1000/360,MIN=60; // one point every 5 s at 6:00 min/km
const curve=Array.from({length:40001},(_,i)=>[1100*Math.cos(i/40000*2*Math.PI),560*Math.sin(i/40000*2*Math.PI)]);
const points=[];
for(let i=1,done=0,t=0;t<=30*MIN;t+=STEP){
  let d;
  while(done+(d=Math.hypot(curve[i][0]-curve[i-1][0],curve[i][1]-curve[i-1][1]))<t*SPEED){done+=d;i++}
  const f=(t*SPEED-done)/d,at=k=>curve[i-1][k]+f*(curve[i][k]-curve[i-1][k]);
  points.push({t,lat:(LAT0+at(1)/M_LAT).toFixed(7),lon:(LON0+at(0)/M_LON).toFixed(7)});
}
// Two hills of 20 m each, clearly more than the flat field has. So the climb in the account comes from the file or not.
const height=p=>(50+10*(1-Math.cos(p.t/(30*MIN)*4*Math.PI))).toFixed(1);
const pulse=p=>140+Math.round(8*Math.sin(p.t/150)),steps=p=>84+Math.round(2*Math.sin(p.t/90));
const source=(name,base,lines)=>`<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="MissingMile Test" xmlns="http://www.topografix.com/GPX/1/1" xmlns:gpxtpx="http://www.garmin.com/xmlschemas/TrackPointExtension/v1"><trk><name>${name}</name><type>running</type>${lines.map(l=>'<trkseg>'+l.map(p=>
  `<trkpt lat="${p.lat}" lon="${p.lon}"><ele>${height(p)}</ele>`+(base?`<time>${new Date(base+p.t*1000).toISOString()}</time><extensions><gpxtpx:TrackPointExtension><gpxtpx:hr>${pulse(p)}</gpxtpx:hr><gpxtpx:cad>${steps(p)}</gpxtpx:cad></gpxtpx:TrackPointExtension></extensions>`:'')+'</trkpt>').join('')+'</trkseg>').join('')}</trk></gpx>`;
const slice=(from,to)=>points.filter(p=>p.t>=from*MIN&&p.t<=to*MIN);
const run=[slice(5,12),slice(18,30)];
// Every run has its own day, so none is a duplicate of another one. The Garmin test (#2) uses 1 to 6 December.
const files=[
  ...['gpx','fit','tcx','kml','kmz'].map(format=>({format,kind:'course',name:'MM Strecke '+format.toUpperCase()+' Prüfrunde',base:0,lines:[points]})),
  ...['gpx','fit','tcx'].map((format,i)=>({format,kind:'activity',name:'MM Lauf '+format.toUpperCase()+' Prüfrunde',base:Date.UTC(2026,11,8+i,7),lines:run}))
];
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((q,r)=>{
  const file=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){r.writeHead(404);return r.end()}
  r.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
  r.end(fs.readFileSync(file));
});
(async()=>{
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const home='http://127.0.0.1:'+server.address().port+'/',browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  try{
    const page=await browser.newPage({locale:'de-DE',timezoneId:'Europe/Berlin'});
    page.setDefaultTimeout(10000);
    page.on('dialog',d=>d.accept());
    await page.route('**/*',r=>r.request().url().startsWith(home)?r.continue():r.abort());
    // Fixed, because courses carry the moment they were saved.
    await page.clock.setFixedTime(new Date('2026-12-28T11:00:00Z'));
    fs.mkdirSync(out,{recursive:true});
    for(const {format,kind,name,base,lines} of files){
      await page.goto(home);
      await page.setInputFiles('#file',{name:'quelle.gpx',mimeType:'application/gpx+xml',buffer:Buffer.from(source(name,base,lines))});
      // The hint may already speak of the missing background map.
      await page.waitForFunction(n=>parts.flatMap(p=>p.gap?[]:p.line).length>=n,lines.flat().length);
      await page.click('#save');
      await page.selectOption('#format',format);
      if(await page.isVisible('#kinds'))await page.locator('input[value='+kind+']').check();
      // All heights are in the source, so this loads nothing.
      if(kind==='course'){await page.check('#heights');await page.waitForFunction(()=>!track.loading&&track.heights)}
      await page.fill('#trackName',name);
      const [download]=await Promise.all([page.waitForEvent('download'),page.click('#download')]);
      const title=(kind==='course'?'strecke-':'lauf-')+format+'.'+format;
      await download.saveAs(path.join(out,title));
      console.log(title,fs.statSync(path.join(out,title)).size,'Byte');
    }
  }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
