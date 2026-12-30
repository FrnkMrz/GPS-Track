// ENGINE=firefox or webkit runs the main paths in that browser, WebKit being what Safari is built on.
const {fit,zip,point,timer,stamp}=require('../tests/fit/erzeugen.cjs');
const engine=process.env.ENGINE||'chromium',{[engine]:launcher}=require('playwright');
// On a Mac, Safari leaves out buttons unless the option key is held, or the system setting says otherwise.
const TAB=engine==='webkit'&&process.platform==='darwin'?'Alt+Tab':'Tab';
const assert=require('node:assert/strict');
const http=require('node:http'),path=require('node:path'),fs=require('node:fs');
// Its table is wrong for codes of 109 cells: the standard says 78, not 74. Apple's reader takes those codes as they are.
const jsqr=fs.readFileSync(require.resolve('jsqr'),'utf8').replace('[6, 30, 54, 74, 102]','[6, 30, 54, 78, 102]');
assert(jsqr.includes('[6, 30, 54, 78, 102],'));
const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const tile=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==','base64');
const gpx=points=>({name:'test.gpx',mimeType:'application/gpx+xml',buffer:Buffer.from('<gpx version="1.1" creator="Test" xmlns="http://www.topografix.com/GPX/1/1"><trk><trkseg>'+points.map(([a,b])=>'<trkpt lat="'+a+'" lon="'+b+'"/>').join('')+'</trkseg></trk></gpx>')});
// Smallest valid PMTiles file: a header, an empty directory and empty metadata. Draws an empty map.
const archive=Buffer.alloc(130);
archive.write('PMTiles');archive[7]=3;
[127,1,128,2].forEach((n,i)=>archive.writeBigUInt64LE(BigInt(n),8+8*i));
archive[97]=archive[98]=archive[99]=1;archive[101]=15;
[5,45,18,56].forEach((n,i)=>archive.writeInt32LE(n*1e7,102+4*i));
archive.write('{}',128);
// The real ways around Schnaittach, see tests/wege/erzeugen.cjs.
const ways=fs.readFileSync(path.join(__dirname,'../tests/fixtures/schnaittach.pmtiles')),details=fs.readFileSync(path.join(__dirname,'../tests/fixtures/schnaittach-wege.pmtiles'));
// The empty file with one entry for all tiles. Their data lies behind the header at byte 138 and cannot be loaded.
const broken=Buffer.concat([archive.subarray(0,127),Buffer.from([1,0,0x80,0xa8,0xd6,0xb9,7,10,1]),Buffer.from('{}')]);
[127,9,136,2,0,0,138,10].forEach((n,i)=>broken.writeBigUInt64LE(BigInt(n),8+8*i));
// Terrain tile that rises by one metre per pixel to the east, starting at 300 m.
const crc=b=>{let c=~0;for(const n of b){c^=n;for(let k=0;k<8;k++)c=c>>>1^(c&1&&0xedb88320)}return ~c>>>0};
const chunk=(name,data)=>{const body=Buffer.concat([Buffer.from(name),data]),out=Buffer.alloc(body.length+8);out.writeUInt32BE(data.length);body.copy(out,4);out.writeUInt32BE(crc(body),body.length+4);return out};
const row=Buffer.alloc(769);
for(let x=0;x<256;x++){row[1+3*x]=(33068+x)>>8;row[2+3*x]=(33068+x)&255}
const terrain=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',Buffer.from([0,0,1,0,0,0,1,0,8,2,0,0,0])),chunk('IDAT',require('node:zlib').deflateSync(Buffer.concat(Array(256).fill(row)))),chunk('IEND',Buffer.alloc(0))]);
const types={'.txt':'text/plain','.webmanifest':'application/manifest+json','.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
// Files the page asked for in vain, such as a range of the map's font.
const lacking=[];
const server=http.createServer((q,r)=>{
  const file=path.join(__dirname,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));
  if(!file.startsWith(__dirname+path.sep)||!fs.existsSync(file)){if(!file.endsWith('favicon.ico'))lacking.push(q.url);r.writeHead(404);return r.end()}
  r.writeHead(200,{'Content-Type':types[path.extname(file)]?types[path.extname(file)]+'; charset=utf-8':'application/octet-stream','X-Content-Type-Options':'nosniff'});
  r.end(fs.readFileSync(file));
});
(async()=>{
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const home='http://127.0.0.1:'+server.address().port+'/';
 const browser=await launcher.launch({executablePath:engine==='chromium'?process.env.CHROMIUM:undefined,...(engine==='firefox'&&{firefoxUserPrefs:{'webgl.force-enabled':true}})});
 try{
 const run=async (width,mode)=>{
  const own=mode==='OpenFireMap',imagery='wmtsod1.bayernwolke.de';
  const page=await browser.newPage({locale:'de-DE',timezoneId:'Europe/Berlin',hasTouch:true,viewport:{width,height:780}});
  page.setDefaultTimeout(+process.env.WAIT||30000);
  const errors=[],hosts=new Set();
  let down=!own&&mode!=='OSM ohne WebGL';
  let detailsDown=false,allowOsm=false,lost=0,heightsAllowed=false,imageryReferrer='keine Anfrage';
  const regional=[];
  const terrainPaths=[],searches=[];
  let places=null;
  if(mode==='OSM ohne WebGL')await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=(get=>function(kind,...rest){return /webgl/.test(kind)?null:get.call(this,kind,...rest)})(HTMLCanvasElement.prototype.getContext)});
  // WebKit reports a repeated measurement of the credit line as an error. It is only put off to the next picture.
  page.on('pageerror',e=>{if(!/^ResizeObserver loop completed/.test(e.message))errors.push(e.message)});
  let accept=true,dialogs=[];
  page.on('dialog',d=>{dialogs.push(d.type()+' '+d.message());return accept?d.accept():d.dismiss()});
  // Only local files and simulated map tiles. Everything else fails the test.
  await page.route('**/*',async r=>{
    const url=new URL(r.request().url());
    if(url.href.startsWith(home)||url.protocol==='blob:')return r.continue();
    hosts.add(url.hostname);
    if(url.hostname==='pipeline.openfiremap.org'){
      const headers={'Access-Control-Allow-Origin':'*','Access-Control-Expose-Headers':'ETag,Content-Range'};
      const file=down?broken:ways;
      if(down&&mode==='OSM als Ersatz')return r.abort();
      if(url.pathname==='/basemap/ways.json')return detailsDown?r.fulfill({status:404,headers}):r.fulfill({headers,json:{file:'basemap/test-ways.pmtiles',coverage:{type:'MultiPolygon',coordinates:[[[[10,49],[12,49],[12,50],[10,50],[10,49]]]]}}});
      if(url.pathname==='/basemap/test-ways.pmtiles'){
        if(detailsDown)return r.fulfill({status:500,headers});
        const [from,to]=r.request().headers().range.match(/\d+/g).map(Number);
        return r.fulfill({status:206,headers:{...headers,'Content-Range':'bytes '+from+'-'+Math.min(to,details.length-1)+'/'+details.length},body:details.subarray(from,to+1)});
      }
      if(url.pathname==='/basemap/de.json')return r.fulfill({headers,json:{file:'basemap/test.pmtiles'}});
      const [,from,to]=(r.request().headers().range||'bytes=0-129').match(/(\d+)-(\d+)/).map(Number);
      if(from>=file.length){lost++;return r.fulfill({status:500,headers})}
      return r.fulfill({status:206,headers:{...headers,'Content-Range':'bytes '+from+'-'+Math.min(to,file.length-1)+'/'+file.length},body:file.subarray(from,to+1)});
    }
    if(url.hostname==='s3.amazonaws.com'&&heightsAllowed){
      terrainPaths.push(url.pathname+url.search);
      return heightsAllowed==='defekt'?r.fulfill({status:503}):r.fulfill({headers:{'Access-Control-Allow-Origin':'*'},contentType:'image/png',body:terrain});
    }
    if(url.hostname==='nominatim.openstreetmap.org'&&places){
      searches.push([url.pathname,Object.fromEntries(url.searchParams),r.request().headers().referer]);
      if(places==='langsam')await new Promise(done=>setTimeout(done,1500));
      return places==='langsam'?r.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:[{lat:'52.5',lon:'13.4',name:'Berlin',display_name:'Berlin'}]}).catch(()=>{}):places==='defekt'?r.fulfill({status:503}):r.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:places});
    }
    if(url.hostname===imagery)imageryReferrer=r.request().headers().referer;
    if(url.hostname==='tile.openstreetmap.org'&&(!own||allowOsm)||url.hostname===imagery)return r.fulfill({headers:{'Access-Control-Allow-Origin':'*'},contentType:'image/png',body:tile});
    if(/\/(wms|wms_|dop|ogc|DOP|WMS|adv_dop|truedop|guest|basemap|1\.0\.0)/.test(url.pathname)&&(url.searchParams.get('REQUEST')==='GetMap'||/orthofoto|swissimage/.test(url.pathname))){
      hosts.delete(url.hostname);
      regional.push([url.hostname,r.request().headers().referer]);
      return r.fulfill({headers:{'Access-Control-Allow-Origin':'*'},contentType:'image/png',body:tile});
    }
    errors.push('Unerwarteter Netzzugriff '+url.origin);
    return r.abort();
  });
  // A12: the page may only reach the five services. Whatever the browser blocks for that reason is a mistake.
  await page.exposeFunction('blocked',text=>errors.push('Von der Sicherheitsregel gesperrt: '+text));
  await page.addInitScript(()=>document.addEventListener('securitypolicyviolation',e=>window.expected?expected.push(e.effectiveDirective):// WebKit also reports what it blocks while an opened file is read. The files with foreign code here are meant to be blocked.
    !(e.effectiveDirective==='style-src-attr'&&/\/gpx\.js$/.test(e.sourceFile))&&blocked(e.effectiveDirective+' '+e.blockedURI)));
  // Questions appear in the page. They are answered like those of the browser.
  await page.exposeFunction('asked',text=>{dialogs.push('confirm '+text);return accept});
  await page.addInitScript(()=>{
    document.addEventListener('DOMContentLoaded',()=>{
      const box=document.querySelector('#ask');
      new MutationObserver(async()=>{
        if(!box.open||window.byHand)return;
        document.querySelector(await asked(document.querySelector('#askText').textContent)?'#askYes':'#askNo').click();
      }).observe(box,{attributes:true,attributeFilter:['open']});
    });
    // A track of 1.91 km on field ways west of Schnaittach.
    window.example=async()=>{
      const ends=[[49.542,11.318],[49.5555,11.3224]];
      await loadWays([ends]);
      const [a,b]=ends.map(snap);
      reset([{line:[a.point]},{line:route(a,b)}]);
    };
  });
  const answered=()=>page.evaluate(async()=>{await asking});
  // On a slow machine OSM tiles bridge the wait for OpenFireMap after 8 s. That is intended and no failure.
  const start=async go=>{
    const before=allowOsm;
    allowOsm=true;
    await go();
    await page.waitForFunction(own=>base&&(!own||openFireMap&&base===openFireMap.layer),own);
    allowOsm=before;if(own)hosts.delete('tile.openstreetmap.org');
  };
  // A15: the line stays open during the tests. That it folds up is checked on its own.
  await page.addInitScript(()=>document.addEventListener('DOMContentLoaded',()=>{foldAfter=1e9}));
  await start(()=>page.goto(home));
  // In a window made wider the empty map would reach beyond OpenFireMap after a moment, and the OSM tiles would rightly step in.
  const resize=async to=>{
    await page.setViewportSize(to);
    await page.evaluate(()=>{map.invalidateSize({debounceMoveend:true});home()});
  };
  await page.waitForFunction(()=>document.querySelectorAll('.leaflet-tile-loaded').length>2||(openFireMap&&base===openFireMap.layer&&base.getMaplibreMap().loaded()));
  assert.equal(await page.evaluate(()=>!!openFireMap),own);
  assert.equal(lost>0,mode==='OSM nach Ausfall');
  if(own)assert(await page.evaluate(()=>['poi-church','poi-station','level-crossing'].every(id=>base.getMaplibreMap().hasImage(id))));
  // Only what helps to find the way: no house numbers, no signs for drivers.
  if(own)assert.deepEqual(await page.evaluate(()=>base.getMaplibreMap().getStyle().layers.map(l=>l.id).filter(id=>/^poi-|housenumbers|oneway|crossings|^road-labels|^places-locality$/.test(id)).sort()),['level-crossings','places-locality','poi-church','poi-station','road-labels-major','road-labels-minor']);
  assert.match(await page.textContent('.leaflet-control-attribution'),own?/^DEENFRIT kmmi Impressum Datenschutz \| © OpenStreetMap-Mitwirkende, © Protomaps$/:/^DEENFRIT kmmi Impressum Datenschutz \| © OpenStreetMap-Mitwirkende$/);
  const externalCredits=()=>page.locator('.leaflet-control-attribution a[href^="https://"]').evaluateAll(links=>links.map(a=>({href:a.href,target:a.getAttribute('target'),rel:a.getAttribute('rel')})));
  const checkExternalCredits=async expected=>{
    const links=await externalCredits();
    assert(links.length, 'Quellenzeile enthält externe Links');
    assert(links.every(a=>a.target==='_blank'&&a.rel==='noopener noreferrer'),JSON.stringify(links));
    for(const href of expected)assert(links.some(a=>a.href===new URL(href).href),href+' fehlt in '+JSON.stringify(links));
  };
  await checkExternalCredits([own?'https://protomaps.com':'https://www.openstreetmap.org/copyright']);
  // A01: an empty map and a choice, nothing else. No ways are loaded and nothing beyond the own map is asked for.
  assert.deepEqual(await page.evaluate(()=>[parts.length,loaded.size,$('hint').textContent,map.getZoom()<10]),[0,0,'',true]);
  for(const id of ['#start','#startOpen','#startNew'])assert(await page.isVisible(id),id);
  for(const id of ['#tools','.summary','.zoom','.layers'])assert(await page.isHidden(id),id);
  assert(await page.evaluate(()=>{const b=$('start').getBoundingClientRect(),m=$('map').getBoundingClientRect();return b.left>=0&&b.right<=innerWidth&&b.top>=m.top&&b.bottom<=innerHeight+.01}));
  // D5: repairing and planning stand side by side with the same weight.
  assert.deepEqual(await page.locator('#start h3').allTextContents(),['Vergessen, Start oder Stopp zu drücken?','Neue Strecke planen']);
  // A01/A15: the start page follows the chosen language, at once and after loading again. Only the slogan stays English.
  assert.deepEqual(await page.evaluate(()=>{
    const texts=()=>[...document.querySelectorAll('#start h2,#start h3,#start p,#start button')].map(e=>e.textContent),was=language,first=texts();
    language='en';translatePage();const english=texts();language=was;translatePage();
    return [english.filter((t,i)=>t===first[i]),english.includes('Forgot to hit Start/Stop?'),texts().join()===first.join()];
  }),[[],true,true]);
  assert.deepEqual(await page.evaluate(()=>{
    language='en';translatePage();const english=[$('sheetPreview').alt,document.querySelector('#start a[href^="datenschutz/"]').getAttribute('href')];
    language='de';translatePage();return [english,[$('sheetPreview').alt,document.querySelector('#start a[href^="datenschutz/"]').getAttribute('href')]];
  }),[['Preview of the page','datenschutz/#en'],['Vorschau des Blatts','datenschutz/']]);
  // A15: the link to the privacy policy and the words while a file is dragged over the page follow every language.
  assert.deepEqual(await page.evaluate(()=>{
    document.body.classList.add('dropping');
    const all=LANGUAGES.map(l=>{language=l;translatePage();return [document.querySelector('#start a[href^="datenschutz/"]').getAttribute('href'),getComputedStyle(document.querySelector('main'),'::after').content]});
    document.body.classList.remove('dropping');language='de';translatePage();return all;
  }),[['datenschutz/','"Datei hier ablegen"'],['datenschutz/#en','"Drop the file here"'],['datenschutz/#fr','"Dépose le fichier ici"'],['datenschutz/#it','"Rilascia qui il file"']]);
  // A01: the logo explains what MissingMile is for. The large logo stays while the text scrolls.
  {
    const size=page.viewportSize();
    for(const [w,h] of [[320,256],[568,320],[375,667],[size.width,size.height]]){
      await resize({width:w,height:h});
      if(w===375)await page.locator('#about').press('Enter');else await page.click('#about');
      const look=()=>page.evaluate(()=>{const box=e=>e.getBoundingClientRect(),d=box($('aboutDialog')),l=box($('aboutDialog').querySelector('svg')),t=$('aboutText'),b=box($('aboutDialog').querySelector('button'));
        return {open:$('aboutDialog').open,top:l.top,logo:l.width>=48&&l.top>=0&&l.bottom<=box(t).top,button:b.bottom<=innerHeight&&b.height>=44,room:t.clientHeight>=60,wide:d.left>=0&&d.right<=innerWidth&&t.scrollWidth<=t.clientWidth,end:t.scrollTop+t.clientHeight>=t.scrollHeight-1}});
      // The track lies beside and between the texts, never on them, and the figures neither. Also in English and with large letters, which are wider on other systems.
      const covered=()=>page.evaluate(()=>{
        const words=[],walker=document.createTreeWalker($('aboutText'),NodeFilter.SHOW_TEXT);
        for(let n;n=walker.nextNode();)if(n.data.trim()){const r=document.createRange();r.selectNodeContents(n);words.push(...[...r.getClientRects()].map(b=>[n.data.trim().slice(0,20),b]))}
        const hits=(l,t,r,b)=>words.filter(([,w])=>l<w.right&&r>w.left&&t<w.bottom-2&&b>w.top+2).map(([t])=>t),out=[],o=$('aboutTrack').getBoundingClientRect();
        for(const path of $('aboutTrack').querySelectorAll(':scope>path')){
          const half=path.getAttribute('stroke-width')/2,length=path.getTotalLength();
          if(!(length>20))out.push('Linie ohne Länge');
          for(let i=0;i<=length;i+=4){const q=path.getPointAtLength(i);out.push(...hits(o.left+q.x-half,o.top+q.y-half,o.left+q.x+half,o.top+q.y+half))}
        }
        for(const g of $('aboutTrack').querySelectorAll('g')){
          const b=g.getBoundingClientRect();
          out.push(...hits(b.left,b.top,b.right,b.bottom));
          if(b.left<o.left||b.right>o.right||b.bottom>o.bottom)out.push('ragt hinaus '+(g.dataset.figure||g.className.baseVal));
        }
        return [...new Set(out)];
      });
      assert.deepEqual(await covered(),[],w+'x'+h);
      const spoken=await page.evaluate(()=>{const was=language;language=was==='de'?'en':'de';translatePage();drawAboutTrack();return was});
      assert.deepEqual(await covered(),[],w+'x'+h+' andere Sprache');
      await page.evaluate(was=>{language=was;translatePage();for(const e of $('aboutText').querySelectorAll('h3,p'))e.style.setProperty('font-size','30px','important');$('aboutText').style.letterSpacing='1.5px';drawAboutTrack()},spoken);
      assert.deepEqual(await covered(),[],w+'x'+h+' große Schrift');
      await page.evaluate(()=>{for(const e of $('aboutText').querySelectorAll('h3,p'))e.style.removeProperty('font-size');$('aboutText').style.letterSpacing='';drawAboutTrack()});
      assert.equal(await page.getAttribute('#aboutTrack','aria-hidden'),'true');
      const before=await look();
      assert.deepEqual({...before,top:0,end:0},{open:true,top:0,logo:true,button:true,room:true,wide:true,end:0},w+'x'+h);
      await page.keyboard.press('Tab');
      const focus=await page.evaluate(()=>{$('aboutText').focus();const s=getComputedStyle($('aboutText'));return [document.activeElement.id,$('aboutText').matches(':focus-visible'),s.outlineOffset]});
      assert.deepEqual(focus,['aboutText',true,'-3px'],w+'x'+h+' Fokusring');
      await page.evaluate(()=>{$('aboutText').scrollTop=99999});
      const after=await look();
      assert.deepEqual([after.top,after.logo,after.end],[before.top,true,true],w+'x'+h);
      await page.evaluate(axe);
      assert.deepEqual(await page.evaluate(async()=>(await axe.run('#aboutDialog',{rules:{'target-size':{enabled:true}}})).violations.map(v=>v.id)),[]);
      if(w===375)await page.keyboard.press('Escape');else await page.click('#aboutDialog button');
      assert.deepEqual(await page.evaluate(()=>[$('aboutDialog').open,document.activeElement.id]),[false,'about']);
    }
    // The gap is open at first and closes once it is seen. Next time it starts with the gap again. Without motion it is closed at once.
    {
      await resize({width:375,height:667});
      const gap=()=>page.evaluate(()=>['.mending','.first','.then'].map(q=>{const s=getComputedStyle($('aboutTrack').querySelector(q));return q==='.mending'?parseFloat(s.strokeDashoffset)>.5:s.opacity>.5}));
      for(let i=0;i<2;i++){
        await page.click('#about');
        if(!await page.evaluate(()=>calm))assert.deepEqual(await gap(),[true,true,false]);
        await page.evaluate(()=>document.querySelectorAll('.station')[2].scrollIntoView({block:'center'}));
        await page.waitForFunction(()=>getComputedStyle($('aboutTrack').querySelector('.then')).opacity==='1',null,{timeout:8000});
        assert.deepEqual(await gap(),[false,false,true]);
        await page.keyboard.press('Escape');
      }
      // Whoever warms up stands beside the start and not on the way.
      assert(await page.evaluate(()=>{const start=$('aboutTrack').querySelector('.sign').getBBox(),man=$('aboutTrack').querySelector('[data-figure=lunge]'),[,x,y]=/translate\(([\d.]+) ([\d.]+)\)/.exec(man.getAttribute('transform')).map(Number),ways=[...$('aboutTrack').querySelectorAll(':scope>path[stroke-width="5"]')];
        return ways.length===5&&x>start.x+start.width&&ways.every(p=>{for(let i=0,l=p.getTotalLength();i<=l;i+=3){const q=p.getPointAtLength(i);if(Math.abs(q.x-x)<20&&q.y>y-40&&q.y<y+8)return false}return true})}));
      // Repairing on the left and planning on the right, side by side on every screen, step by step.
      for(const w of [320,375,740,1280]){
        await resize({width:w,height:667});
        await page.click('#about');
        assert(await page.evaluate(()=>{const b=$('aboutDialog').getBoundingClientRect();return b.left>=0&&b.right<=innerWidth}),w+' ragt hinaus');
        assert.deepEqual(await page.evaluate(()=>{
          const stops=[...document.querySelectorAll('.station')].map(e=>e.getBoundingClientRect()),middle=$('aboutText').getBoundingClientRect().left+$('aboutText').clientWidth/2;
          return [stops.length,[[0,4],[1,5],[2,6],[3,7],[8,9],[10,11]].filter(([a,b])=>stops[a].top!==stops[b].top||stops[a].right>middle||stops[b].left<middle)];
        }),[12,[]],String(w));
        // Nobody runs while planning. Off they go at the very end.
        assert.deepEqual(await page.evaluate(()=>{
          const box=$('aboutTrack').getBoundingClientRect(),stops=[...document.querySelectorAll('.station')].map(e=>e.getBoundingClientRect());
          const inside=i=>[...$('aboutTrack').querySelectorAll('[data-figure]')].filter(g=>{const [,x,y]=/translate\(([\d.]+) ([\d.]+)\)/.exec(g.getAttribute('transform')).map(Number),b=stops[i];return box.left+x>b.left&&box.left+x<b.right&&box.top+y>b.top&&box.top+y<b.bottom}).map(g=>g.dataset.figure);
          return [4,5,6,7,11].map(inside);
        }),[['think'],['draw'],['heights'],['load'],['jog','run']],String(w));
        await page.keyboard.press('Escape');
      }
      // No mark around the text after a click, but with the first key, and when the keyboard has opened it.
      const ring=()=>page.evaluate(()=>[document.activeElement.id,getComputedStyle($('aboutText')).outlineStyle]);
      await page.click('#about');
      assert.deepEqual(await ring(),['aboutText','none']);
      await page.keyboard.press('ArrowDown');
      // Firefox itself shows the mark only when the focus moves on.
      assert.equal(await page.evaluate(()=>getComputedStyle($('aboutText')).outlineStyle!=='none'||!$('aboutText').matches('.quiet,:focus-visible')),true);
      await page.keyboard.press('Escape');
      await page.locator('#about').press('Enter');
      assert.deepEqual(await ring(),['aboutText','solid']);
      await page.keyboard.press('Escape');
      // The figures move while the dialog is open, unless somebody asked for less motion.
      await page.click('#about');
      const pose=(name='run')=>page.evaluate(name=>$('aboutTrack').querySelector('[data-figure='+name+'] path').getAttribute('d'),name);
      await page.evaluate(()=>{$('aboutText').scrollTop=99999});
      await page.waitForTimeout(100);
      const one=await pose(),hidden=await pose('forgot');
      await page.waitForTimeout(250);
      assert.equal(await pose()!==one,!await page.evaluate(()=>calm));
      assert.equal(await pose('forgot'),hidden);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(100);
      const still=await pose();
      await page.waitForTimeout(250);
      assert.equal(await pose(),still);
      await resize(size);
    }
    assert.match(await page.textContent('#aboutText'),/Frank März.*info@missingmile\.de/);
    const box=await page.locator('#about').boundingBox();
    assert(box.width>=44&&box.height>=44);
    // The name belongs to it: a click on any part of the brand opens the same dialog, and it stays one stop for the keyboard.
    for(const [w,h] of [[320,568],[375,667],[1280,800]]){
      await resize({width:w,height:h});
      const spots=await page.evaluate(()=>(innerWidth>365?['.brand svg','.brand h1','.brand .slogan']:['.brand svg']).map(q=>document.querySelector(q).getBoundingClientRect()).map(b=>[b.left+b.width/2,b.top+b.height/2]));
      assert.equal(spots.length,w>365?3:1);
      for(const [x,y] of spots){
        await page.mouse.click(x,y);
        assert(await page.evaluate(()=>$('aboutDialog').open),w+' '+x+' '+y);
        await page.keyboard.press('Escape');
      }
      assert.deepEqual(await page.evaluate(()=>[document.querySelectorAll('.brand :is(button,a,[tabindex])').length,document.querySelector('.brand h1').closest('button')]),[1,null]);
      // The larger area takes nothing from the button beside it.
      assert(await page.evaluate(()=>[...document.querySelectorAll('header>button')].filter(e=>e.offsetWidth).every(e=>{const b=e.getBoundingClientRect();return e.contains(document.elementFromPoint(b.left+1,b.top+b.height/2))})));
    }
    await resize(size);
    const logo=await page.locator('#about svg').boundingBox();
    assert(logo&&logo.width>=27&&logo.x>=8,JSON.stringify(logo));
  }
  assert(await page.evaluate(()=>{const [a,b]=['startOpen','startNew'].map(id=>$(id)),s=e=>getComputedStyle(e).backgroundColor;return s(a)===s(b)&&Math.abs(a.offsetWidth-b.offsetWidth)<2&&a.offsetHeight===b.offsetHeight}));
  assert.equal(await page.getByText('Prototyp').count(),0);
  // The choice never hides the legal notice, also on a phone held sideways.
  for(const [w,h] of [[812,375],[667,320],[320,568],[320,256],[width,780]]){
    await resize({width:w,height:h});
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
    const bounds=await page.evaluate(()=>{const a=$('start').getBoundingClientRect(),b=document.querySelector('.leaflet-control-attribution').getBoundingClientRect(),m=$('map').getBoundingClientRect();return{ok:a.top>=m.top&&a.bottom<=b.top&&document.documentElement.scrollWidth<=innerWidth,start:[a.top,a.bottom],map:[m.top,m.bottom],attribution:b.top,scrollWidth:document.documentElement.scrollWidth,innerWidth}});
    assert(bounds.ok,w+'x'+h+' '+JSON.stringify(bounds));
  }
  await page.evaluate(axe);
  const checked=selector=>page.evaluate(async selector=>{
    const result=await axe.run(selector?document.querySelector(selector):document,{rules:{'target-size':{enabled:true}}});
    return result.violations.flatMap(v=>v.nodes.map(n=>{
      const e=document.querySelector(n.target[0]),b=e?.getBoundingClientRect();
      return v.id+': '+n.target.join(' ')+' '+(b?`${b.width}×${b.height} bei ${b.left},${b.top} in ${innerWidth}×${innerHeight}`:'ohne Element')+' '+(n.failureSummary||'');
    }));
  },selector);
  assert.deepEqual(await checked(),[]);
  const chooser=page.waitForEvent('filechooser');
  await page.click('#startOpen');
  await (await chooser).setFiles({name:'x.gpx',mimeType:'application/gpx+xml',buffer:Buffer.from('kein GPX')});
  await page.waitForFunction(()=>/unbekanntes Format/.test($('hint').textContent));
  assert(await page.isVisible('#start')&&await page.isVisible('#hint'));
  // A01: the story in the header, only with room for it and before anything is drawn.
  {
    const size=page.viewportSize(),still=await page.evaluate(()=>calm);
    await resize({width:375,height:667});
    assert(await page.isHidden('#story'));
    await page.waitForFunction(()=>!story.moving);
    for(const w of [1000,1280]){
      await resize({width:w,height:800});
      assert(await page.isVisible('#story'),String(w));
      // The watch only where it leaves the story enough room.
      assert.equal(await page.isVisible('#storyWatch'),w>1000);
      await page.waitForFunction(still=>story.moving!==still,still);
      assert.deepEqual(await page.evaluate(()=>{
        const [a,s,n]=['about','story','newTrack'].map(id=>$(id).getBoundingClientRect());
        return [s.left>=a.right-1,s.right<=n.left+1,s.width>250,document.documentElement.scrollWidth<=innerWidth];
      }),[true,true,true,true],String(w));
    }
    assert.deepEqual(await checked(),[]);
    // With the mouse or the keyboard it stops and goes on.
    const spoken=()=>page.evaluate(()=>[story.playing,$('story').ariaLabel]);
    const says=on=>[on,on?'Geschichte anhalten':'Geschichte weitererzählen'];
    assert.deepEqual(await spoken(),says(!still));
    await page.click('#story');
    assert.deepEqual(await spoken(),says(still));
    await page.focus('#story');await page.keyboard.press('Enter');
    assert.deepEqual(await spoken(),says(!still));
    if(!still)await page.click('#story');
    // Chance only within what belongs together.
    assert.deepEqual(await page.evaluate(()=>{
      let rain=0,dark=0,snow=0,shine=0;
      const wrong=[],seen=new Set(),notice=['forgotStart','slapHead','hammerWatch','pressRunning','lookBack','freakOut'];
      for(let seed=1;seed<=300;seed++){
        story.restart(seed);
        const all=story.round(),at=what=>all.indexOf(what),go=at('START'),stop=at('FINISH');
        const check=(ok,what)=>ok||wrong.push(seed+' '+what+': '+all.join(' '));
        for(const what of all)seen.add(what);
        all.forEach((what,i)=>{
          if(['think','draw','desk','load','lunge','toes','yoga','thigh','squat','pushup','burpee','jack','bend','arms','sideLunge','knees','legSwing','satellite','press'].includes(what))check(i<go||i>stop&&!['think','desk','load','jack','arms','knees','legSwing','satellite','press'].includes(what),what+' unterwegs');
          if(['LIGHT','RED','GREEN','CROSSING','BARRIER','TRAIN','XMAS','BRIDGE','TUNNEL','SKIER','HILL','FAR','GROUP','puddle','log','barrier','bales','drone','cup','STONE','urgent','LEAP','VAULT','PANE','PANEROLL','UNDERPASS','twirl','LEMONADE','LONGJUMP','HIGHJUMP','POLEVAULT','HURDLES'].includes(what))check(i>go&&i<stop,what+' nicht beim Lauf');
          if(['selfie','won','dance','kiss','massage','shower','flat','house','bed','eat'].includes(what))check(i>stop,what+' vor dem Ziel');
          if(what==='cup')check(all[i-1]==='WATER','Becher ohne Wasser');
          if(what==='dance')check(all[i-1]==='BAND','Tanz ohne Musik');
          if(what==='NIGHT')check(i===0&&all.slice(go,stop).includes('DAY')||i>go+(stop-go)/2&&i<stop&&!all.includes('DAY'),'nur morgens oder abends dunkel');
          if(what==='sausage')check(all[i-1]==='SNACK','Wurst ohne Bude');
          if(what==='slice')check(all[i-1]==='PIZZA','Pizza ohne Bude');
          if(what==='kebab')check(all[i-1]==='DONER','Döner ohne Bude');
          if(what==='bouquet')check(all[i-1]==='FLORIST'&&!all.includes('SNOW'),'Blumen ohne Stand oder im Schnee');
          if(what==='cone')check(all[i-1]==='GELATO'&&all.includes('SUN'),'Eis ohne Sonne oder Bude');
          if(what==='straw')check(all[i-1]==='LEMONADE'&&!all.includes('WET')&&!all.includes('SNOW'),'Limonade ohne Stand oder bei Regen');
          if(what==='LEMONADE'&&all.includes('NIGHT'))check(all.slice(0,i).lastIndexOf('NIGHT')<=all.slice(0,i).lastIndexOf('DAY'),'Kind nachts am Limostand');
          if(what==='VAULT')check(all[i-1]==='STONE','Sprung ohne Kilometerstein');
          if(what==='LINE')check(!all.includes('WET')&&!all.includes('SNOW'),'Wäsche hängt im Regen');
          if(what==='COFFEE')check((i<go||i>stop)&&all.indexOf(what)===all.lastIndexOf(what),'Kaffee unterwegs oder doppelt');
          if(what==='LAUNDRY')check(['house','kiss'].includes(all[i-1]),'Waschmaschine nicht daheim');
          if(what==='haunted')check(all.slice(go,i).includes('NIGHT'),'Gespenst am hellen Tag');
          if(what==='SKIER')check(all.slice(go,i).includes('SNOW'),'Ski ohne Schnee');
          if(what==='kiss')check(all[i-1]==='house','Kuss nicht daheim');
          if(what==='drink')check(['WATER','banana'].includes(all[i-1]),'Trinken ohne Wasser');
          if(what==='urgent')check(all.slice(go,i).includes('drink')&&['behindTree','behindBush','TOILET'].includes(all[i+1]),'muss ohne Trinken oder ohne Baum');
          if(what==='TOILET')check(all[i-1]==='urgent','Häuschen ohne Grund');
          if(what==='RED')check(all.slice(i,i+3).join()==='RED,STOP,GREEN','Uhr an der Ampel');
          if(['WARDROBE','CHAIR','HAMPER','LINE','SHOES'].includes(what))check(i<go,'Umziehen unterwegs');
          if(what==='limp')check(all[i-1]==='trip','humpelt ohne Grund');
          if(what==='BARRIER')check(all.slice(i,i+3).join()==='BARRIER,STOP,TRAIN'&&['RECORD','GAP'].includes(all[i+3]),'Uhr an der Schranke');
          if(what==='XMAS')check(all.slice(go,i).includes('SNOW'),'Weihnachtsbaum ohne Schnee');
          if(what==='GAP')check(notice.includes(all[i+1])&&all[i+2]==='RECORD','vergessene Uhr');
        });
        check(all.filter(what=>what==='STONE').length===9,'zehn Kilometer');
        check(all.includes('COFFEE'),'kein Kaffee');
        check(all.filter(what=>['WARDROBE','CHAIR','HAMPER','LINE'].includes(what)).length<2,'zweimal angezogen');
        check(all.filter(what=>['LONGJUMP','HIGHJUMP','POLEVAULT','HURDLES'].includes(what)).length<(all.includes('SNOW')?1:2),'Zehnkampf doppelt oder im Schnee');
        check(all.filter(what=>what==='VAULT').length<3,'zu viele Sprünge über Steine');
        check(all.filter(what=>what==='shower').length===1&&at('shower')>stop&&(!all.includes('house')||at('shower')<at('house')-1),'nicht im Ziel geduscht');
        // Two kilometres of running, then more and more.
        const second=all.indexOf('STONE',at('STONE')+1),busy=(from,to)=>all.slice(from,to).filter(what=>['PEOPLE','SIGHT','WIDE'].includes(what)).length;
        check(all.slice(all.indexOf('RECORD')+1,second).every(what=>['RUN','STONE','SNOW','WET','SUN','puddle','log','barrier','WARNING','trip','limp','HILL','FAR'].includes(what)),'am Anfang nur laufen');
        check(busy(second,go+(stop-go)/2)<busy(go+(stop-go)/2,stop),'es wird nicht mehr');
        // The way leads into the depth from the very beginning, and again later.
        check(all.indexOf('FAR')<at('STONE')&&all.filter(what=>what==='FAR').length>1,'zu wenig Tiefe');
        const stretches=all.slice(0,go).filter(what=>['lunge','toes','yoga','thigh','squat','pushup','burpee','jack','bend','arms','sideLunge','knees','legSwing'].includes(what)),after=all.slice(stop).filter(what=>['lunge','toes','yoga','thigh','squat','pushup','bend','sideLunge'].includes(what));
        check([4,5].includes(stretches.length)&&new Set(stretches).size===stretches.length&&[0,2,3].includes(after.length)&&new Set(after).size===after.length,'Dehnen');
        check(!all.includes('GAP')||all.includes('draw')&&all.lastIndexOf('draw')>stop,'Lücke nicht repariert');
        const gaps=all.flatMap((what,i)=>what==='GAP'?[all[i-1]==='STOP'?all[i-2]:all[i-1]]:[]);
        check(gaps.length<3,'Uhr zu oft vergessen');
        rain+=all.includes('WET');dark+=all.includes('NIGHT');snow+=all.includes('SNOW');shine+=all.includes('SUN');
        // One weather from beginning to end, and only what goes with it.
        check(['WET','SNOW','SUN'].filter(what=>all.includes(what)).length<2,'zwei Wetter');
        if(all.includes('SNOW'))check(!['puddle','rain','bales','FLOWERS','WEDDING','deckchair'].some(what=>all.includes(what))&&all.includes('XMAS'),'Sommer im Winter');
        else check(all.includes('bales')&&!['SKIER','SNOWMAN','XMAS'].some(what=>all.includes(what)),'Winter im Sommer oder kein Heu');
        if(all.includes('SUN'))check(!['rain','freeze'].some(what=>all.includes(what)),'Regen bei Sonne');
        for(const what of gaps)seen.add('vergessen nach '+what);
        check(all.every((what,i)=>what!=='ZEBRA'||['LIGHT','GREEN'].includes(all[i-1])),'Rad ohne Zebrastreifen');
        check(all.filter(what=>what==='cartwheel').length===1&&at('cartwheel')>go&&at('cartwheel')<stop,'Rad');
        check(all.filter(what=>['somersault','handstand','twirl'].includes(what)).length===1,'Kunststück');
        check(all.filter(what=>what==='RECORD').length===all.filter(what=>what==='STOP').length,'Uhr');
        check(['bed','eat','read',...all.includes('house')?[]:['deckchair','bench']].includes(all.at(-2)),'Ende');
      }
      for(const what of ['LIGHT','RED','GAP','CROSSING','BRIDGE','SIGNPOST','BAKERY','CHURCH','WATER','cup','drink','TOILET','behindTree','behindBush','FLOWERS','FAR','TUNNEL','SNACK','SNOW','NIGHT','kiss','pram','withDog','eat','bed','read','satellite','somersault','handstand','log','barrier','ZEBRA','BARRIER','XMAS','deckchair','house','WARDROBE','LONGJUMP','HIGHJUMP','POLEVAULT','HURDLES','CHAIR','HAMPER','LINE','SHOES','LEAP','VAULT','PANE','PANEROLL','UNDERPASS','LEMONADE','twirl','droneParcel','droneDrink','droneParty','pramTwin','pramJog','pramDog','limp','drone','bales','WEDDING','shower','phoneCall','phoneSearch','phoneDeep','pushup','burpee','haunted','PIZZA','DONER','GELATO','FLORIST','LAUNDRY','WIDE',...notice])if(!seen.has(what))wrong.push('nie: '+what);
      // Every weather gets its turn, and so do morning and evening.
      if(Math.min(rain,snow,shine)<60||dark<90)wrong.push(['Wetter',rain,snow,shine,dark].join(' '));
      // Not only at the lights and the barrier: it may happen wherever the hero stands.
      for(const what of ['talk','drink','TOILET'])if(!seen.has('vergessen nach '+what))wrong.push('Uhr nie vergessen nach '+what);
      if([...seen].filter(what=>what.startsWith('vergessen nach ')).length<8)wrong.push('Uhr nur selten vergessen');
      return wrong.slice(0,5);
    }),[]);
    // Trying on shoes: every pose has to play, not start anew with each frame.
    if(width===1200)assert.deepEqual(await page.evaluate(()=>{
      for(let seed=1;seed<=100;seed++){
        story.restart(seed);if(!story.round().includes('SHOES'))continue;
        story.restart(seed);let s,tries=0;const best={ponder:0,cheer:0};
        do s=story.advance(16);while(s.told.at(-1)!=='SHOES'&&++tries<5000);
        while(s.told.at(-1)==='SHOES'&&++tries<6000){if(s.figure in best)best[s.figure]=Math.max(best[s.figure],s.moved);s=story.advance(16)}
        return Object.entries(best).filter(([,ms])=>ms<500).map(([name,ms])=>name+' '+ms);
      }
      return ['nie eine Schuhwahl'];
    }),[]);
    // Twelve whole runs, watched closely. They are the same in every pass, so once for each browser is enough.
    if(width===1200)assert.deepEqual(await page.evaluate(()=>{
      const wrong=new Set(),big=['bank','atm','workshop','radar','gas','firehouse','recycling','woodpile','camping','easterwell','camper','suv','slurry','nightcall','shotput','discus','javelin','sprintstart','relay','motorbike','simson','lemonade','grandparents','shellgame','yoyo','pramdog','handcart','pramjog','figureskater','windsurfer','fibre','turtle','demo','wedding','beer','fair','works','team','race','band','snack','pizza','doner','xmas','ghosts','family','laola','biketour','peloton','bikefamily','polar','snowmobile','groomer','gelato','pineapple','joggler','ironing','guide','influencer','kindergarten','drums','strings','brass','grill','trex','waiter','unicycle','stilts','bubbles','chess','surfer','kitesurfer','jam','crash','yeti','mower'];let red=0,rockets=0,landings=0,eclipses=0;const ships=new Set();
      for(let seed=1;seed<=12;seed++){
        const check=(ok,what)=>ok||wrong.add(seed+' '+what);
        story.restart(seed);let s,alone=0,most=0,after=0,met=[],line=null,held=null,flown={},sights=0,full=0,mixed=0;const whole=!story.round().includes('GAP');story.restart(seed);
        for(let i=0;i<1500;i++){
          s=story.advance(400);
          // Whoever stops does so beside the road: never on the zebra crossing, the tracks, a bridge or a slope.
          check(!s.blocked,'steht im Weg: '+s.now);
          check(!s.misfit,'passt nicht zum Wetter: '+s.misfit);
          check(!s.packed,'Hintergrund zu eng');
          // At the red light and at the barrier everybody waits.
          if(s.red)red++;
          check(!s.moving,'geht bei Rot');
          check(!s.stuck,'Flugzeug wartet');
          for(const [n,x] of s.flying){check(!(n in flown)||x>flown[n],'Flugzeug bleibt stehen');flown[n]=x}
          check(s.waiting<4,'Stau: '+s.waiting);
          // Room for everybody: seldom more than four scenes in sight, and nobody stands inside somebody else.
          if(s.part==='run'){sights++;if(s.crowd>4)full++;if(s.crossed.length)mixed++}
          check(!s.eclipse||s.weather==='sun'&&s.eclipses===1,'Sonnenfinsternis ohne Sonne oder doppelt');
          check(!s.umbrellas||s.wet,'Schirm ohne Regen');
          check(!s.falling||!s.told.includes('shower')&&!s.told.includes('house'),'Regen oder Schnee nach dem Lauf');
          check(s.part==='run'||!/\bspent\b/.test(s.who),'erschöpft im Ziel');
          // The watch counts what is recorded and stands still as long as it is stopped.
          if(s.paused){if(held)check(s.watch===held,'Uhr läuft trotz Stopp');held=s.watch}else held=null;
          if(s.part!=='after'){
            met=s.met;
            // Nobody runs alone for long: after a kilometre and a half there is always somebody or something near.
            if(s.marks.length&&s.X>s.marks[0]+2200*1.5)most=Math.max(most,alone=s.company?0:alone+.4);
          }else if(line??=s,++after>12){
            // Behind the finish there is neither landscape nor anybody from the way.
            check(!s.land,'Landschaft im Ziel');check(!s.strangers,'von der Strecke im Ziel');
            check(!s.beside,'Dusche beim Haus');
            if(s.told.at(-1)==='END')break;
          }
        }
        check(s.rockets<2&&s.landings<=s.rockets,'Raketenstart zu oft oder Landung ohne Start');landings+=s.landings;rockets+=s.rockets;eclipses+=s.eclipses;if(s.rockets)ships.add(s.ship);
        check(full<sights*.2&&mixed<sights*.02,`Gedränge ${full} und übereinander ${mixed} von ${sights}`);
        check(most<=8,'allein '+Math.round(most)+' s');
        // A kilometre is a kilometre: equally long to the unit, and about 45 seconds each.
        const far=s.marks.slice(1).map((x,i)=>Math.round(x-s.marks[i]));
        check(far.length===9&&far.every(d=>d===2200),'Kilometer '+far.join(' '));
        check(s.laps.length===10&&s.laps.every(t=>t>33&&t<56),'Zeiten '+s.laps.map(Math.round).join(' '));
        // About six minutes per kilometre, and all ten of them if the watch was never forgotten.
        check(!whole||Math.abs(line.run-10)<.15,'gezählt '+line.run);
        check(line.seconds/line.run>300&&line.seconds/line.run<420,'Tempo '+line.seconds/line.run);
        // The big scenes come once.
        const all=met.map(what=>what.toLowerCase());
        for(const what of big)check(all.filter(it=>it===what).length<2,'doppelt: '+what);
      }
      if(!red)wrong.add('nie Rot');if(!rockets)wrong.add('nie ein Raketenstart');if(!landings)wrong.add('nie eine Landung');if(!eclipses)wrong.add('nie eine Sonnenfinsternis');if(ships.size<2)wrong.add('immer dieselbe Rakete');
      return [...wrong].slice(0,12);
    }),[]);
    // Changing the unit on the way changes the whole time, not only what is still to come: about six minutes per kilometre, a good nine and a half per mile.
    assert.deepEqual(await page.evaluate(()=>{
      const before=units,pace=unit=>{
        units=unit;const [far,time]=[...document.querySelectorAll('#storyWatch>*')].map(e=>(story.advance(0),e.textContent));
        return [far.endsWith(' '+unit),time.split(':').reduce((sum,n)=>sum*60+ +n,0)/parseFloat(far.replace(',','.'))];
      };
      story.restart(1);let s;do s=story.advance(1000);while(s.run<3);
      const [km,kmPace]=pace('km'),[mi,miPace]=pace('mi');units=before;story.advance(0);
      return [km,mi,kmPace>300&&kmPace<420,Math.abs(miPace/kmPace-1.61)<.02];
    }),[true,true,true,true]);
    // Running without the watch leaves pink dots.
    assert.deepEqual(await page.evaluate(()=>{
      const dots=()=>document.querySelector('#story .missed').getAttribute('d').split('a').length>8;
      for(let seed=1;seed<40;seed++){
        story.restart(seed);let s;
        if(!story.round().includes('GAP'))continue;
        story.restart(seed);
        for(let i=0;i<2200;i++){
          s=story.advance(300);
          if(s.told.at(-2)==='GAP')return dots();
          if(s.told.at(-1)==='END')break;
        }
      }
      return 'keine Lücke';
    }),true);
    // The M rests, gets up, runs over into the strip, and a new one grows. Then whole rounds, without leaving anything behind.
    const opening=await page.evaluate(()=>{
      const logo=document.querySelector('#about svg'),look=()=>[logo.style.opacity,getComputedStyle(document.querySelector('.story-logo')).display];
      story.restart(7);const first=look();story.advance(16000);
      return [first,look(),logo.style.transform];
    });
    assert.deepEqual(opening,[['0','block'],['1','none'],'']);
    assert.deepEqual(await page.evaluate(()=>{
      const wrong=[],code=Object.keys({...STORY_FIGURES,...STORY_THINGS});
      // Many more than one round shows.
      if(code.length<150)wrong.push(code.length+' Motive');
      // A round takes about nine minutes, never eleven.
      for(const seed of [5]){
        story.restart(seed);
        let s,ends=false,most=0,time=0;
        for(;time<660&&!ends;time+=.3){s=story.advance(300);most=Math.max(most,s.things);ends=s.told.at(-1)==='END'}
        const seen=new Set([...s.met,...s.told]).size;
        if(!ends||most>70||seen<30||seen>170)wrong.push([seed,time,most,s.told.join(' ')]);
        if(/NaN|undefined/.test($('story').innerHTML+document.querySelector('.story-logo').innerHTML))wrong.push(seed+' NaN');
        // Home again: the figure is the letter it came from, and the next round begins with it.
        for(let i=0;i<100&&s.told.length;i++)s=story.advance(200);
        const letter=()=>document.querySelector('.story-logo path:nth-of-type(2)').getAttribute('d'),back=letter();
        story.restart(1);
        if(s.told.length||back!==letter()||document.querySelector('#about svg').style.opacity!=='0')wrong.push(seed+' nicht zurück im Logo');
      }
      return wrong;
    }),[]);
    if(!still)await page.click('#story');
    await resize(size);
  }
  await page.focus('#startNew');
  await page.keyboard.press('Enter');
  assert(await page.isHidden('#start')&&await page.isVisible('#tools'));
  assert.equal(await page.evaluate(()=>document.activeElement.id),'map');
  // Back to the start page as long as nothing is drawn, with the button in the place of New or with Escape.
  assert.deepEqual(await page.evaluate(()=>[$('newTrack').hidden,$('home').hidden]),[true,false]);
  await page.click('#home');
  assert(await page.isVisible('#start')&&await page.isVisible('#newTrack')&&await page.isHidden('#home')&&await page.isHidden('#tools'));
  assert.equal(await page.evaluate(()=>document.activeElement.id),'startNew');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Escape');
  assert(await page.isVisible('#start'));
  // A double click on New leads to the empty map and not back again.
  await page.dblclick('#newTrack');
  assert(await page.isHidden('#start')&&await page.isVisible('#home'));
  await page.focus('#map');
  // Far away a tap or Enter comes closer instead of setting a point somewhere.
  assert.match(await page.textContent('#hint'),/^Tippe auf deine Gegend/);
  allowOsm=true;
  for(let i=0;i<4&&await page.evaluate(()=>map.getZoom()<14);i++){
    const old=await page.evaluate(()=>map.getZoom());
    if(i)await page.keyboard.press('Enter');
    else{const b=await page.locator('#map').boundingBox();await page.mouse.click(b.x+b.width/2,b.y+b.height/3)}
    await page.waitForFunction(z=>map.getZoom()>z&&!map._animatingZoom,old);
  }
  assert.deepEqual(await page.evaluate(()=>[parts.length,map.getZoom()>=14,$('hint').textContent]),[0,true,'Setze deinen Startpunkt auf der Karte.']);
  await page.evaluate(()=>map.setView([49.549,11.32],16,{animate:false}));
  allowOsm=!own;if(own)hosts.delete('tile.openstreetmap.org');
  // A05: the question stands in the page. The safe answer has the focus, Escape means no.
  await page.evaluate(()=>{window.byHand=true;dirty=true});
  await page.focus('#home');await page.keyboard.press('Enter');
  await page.waitForFunction(()=>$('ask').open);
  assert.equal(await page.evaluate(()=>document.activeElement.id),'askNo');
  assert.deepEqual(await checked(),[]);
  await page.keyboard.press('Escape');
  await answered();
  assert.deepEqual(await page.evaluate(()=>[dirty,document.activeElement.id]),[true,'home']);
  // An answer to a question about a track that has changed meanwhile changes nothing.
  assert.equal(await page.evaluate(async()=>{const q=ask('?','Ja',parts);await new Promise(r=>setTimeout(r));const old=parts;parts=[];$('askYes').click();const a=await q;parts=old;return a}),false);
  await page.evaluate(()=>{delete window.byHand;dirty=false});
  if(down){
    // A04: without the ways nothing happens silently. Free drawing works, and the next tap tries again.
    await page.evaluate(async()=>{magnetic=false;await add([49.55,11.35]);await add([49.551,11.351]);magnetic=true;await add([49.554,11.354])});
    assert.match(await page.textContent('#hint'),/Wege konnten nicht geladen werden.*„Frei“/);
    assert.equal(await page.evaluate(()=>parts.length),2);
    down=false;
    await page.evaluate(async()=>{await add([49.554,11.354])});
    assert.deepEqual(await page.evaluate(()=>[parts.length,parts[2].free]),[3,true]);
  }
  await page.evaluate(async()=>{dirty=false;reset([]);await example()});
  await page.waitForFunction(()=>document.querySelector('#km').textContent==='1,91');
  // Edits wait for their ways and keep the order of the taps. Undo and a new track cancel them.
  assert.deepEqual(await page.evaluate(async()=>{
    const before=parts,forget=()=>{nodes.clear();edges.clear();loaded.clear();borders.clear()},counts=[];
    forget();
    const a=add([49.554,11.354]);magnetic=false;const b=add([49.5541,11.3545]);magnetic=true;
    counts.push(parts.length);await a;await b;
    counts.push(parts.length,parts.at(-1).free,parts.at(-2).free);
    $('undo').click();$('undo').click();counts.push(parts===before);
    forget();
    const c=add([49.554,11.354]);await reset([]);await c;counts.push(parts.length);
    return counts;
  }),[2,4,true,false,true,0]);
  // A tap keeps the end it was made for, even if the other end is chosen while its ways load.
  assert.deepEqual(await page.evaluate(async()=>{
    const forget=()=>{nodes.clear();edges.clear();loaded.clear();borders.clear()};
    magnetic=false;await add([49.55,11.35]);await add([49.551,11.351]);magnetic=true;
    const old=JSON.stringify(parts[1]);
    forget();
    const tap=add([49.554,11.354]);atStart=true;render();await tap;
    const result=[JSON.stringify(parts[1])===old,parts.length,atStart];
    dirty=false;reset([]);
    return result;
  }),[true,3,true]);
  // A14: 30 km without asking, up to 100 km after one confirmation. A recording does not count.
  dialogs=[];accept=false;
  const drawTo=(...lats)=>page.evaluate(async lats=>{magnetic=false;for(const lat of lats)await add([lat,11.35]);return parts.length},lats);
  const lengthHint=()=>page.textContent('#hint');
  assert.equal(await drawTo(49,49.2),2);
  assert.equal(await drawTo(49.3),2);
  assert.match(dialogs.join(),/^confirm .*30 km/);
  assert.match(await lengthHint(),/bleibt unverändert/);
  accept=true;dialogs=[];
  assert.equal(await drawTo(49.3,49.5,49.85),5);
  assert.equal(dialogs.length,1);
  assert.equal(await drawTo(49.95),5);
  assert.match(await lengthHint(),/100 km/);
  assert.equal(dialogs.length,1);
  // Moving a point can make the track too long as well. Shortening always works.
  await page.evaluate(()=>moveAnchor(4,[50,11.35]));
  assert.equal(await page.evaluate(()=>parts[4].line[1][0]),49.85);
  await page.evaluate(()=>moveAnchor(4,[49.8,11.35]));
  assert.equal(await page.evaluate(()=>parts[4].line[1][0]),49.8);
  // 120 km of recording, 1 km added. A new track asks again.
  dialogs=[];
  await page.evaluate(()=>{dirty=false;const line=[[49,11.35],[50.08,11.35]];reset([{line:[line[0]],source:true,measured:[line[0]]},{line,source:true,measured:line}],[])});
  assert.equal(await drawTo(50.09),3);
  assert.equal(dialogs.length,0);
  await page.evaluate(()=>{dirty=false;reset([])});
  assert.equal(await drawTo(49,49.3),2);
  assert.equal(dialogs.length,1);
  await page.evaluate(()=>{dirty=false;reset([])});
  // The remaining steps use the winding path at the Rothenberg.
  await page.evaluate(()=>loadWays([[[49.54,11.30],[49.57,11.38]]]));
  const rothenberg=()=>page.evaluate(()=>{
    const a=snap([49.554,11.354]),b=snap([49.559,11.365]);
    reset([{line:[a.point]},{line:route(a,b)}]);
  });
  await rothenberg();
  assert.equal(await page.textContent('#km'),'1,72');
  // A02: outside the area of OpenFireMap the OSM tiles take over, and back again.
  if(own){
    allowOsm=true;
    await page.evaluate(()=>map.setView([40.4,-3.7],12,{animate:false}));
    assert(await page.evaluate(()=>base!==openFireMap.layer));
    await page.evaluate(()=>fit());
    // At the edge the centre is still covered, the view is not.
    await page.evaluate(()=>map.setView([50,17.9],8,{animate:false}));
    assert(await page.evaluate(()=>base!==openFireMap.layer));
    await page.evaluate(()=>fit());
    assert(await page.evaluate(()=>base===openFireMap.layer));
    await page.waitForFunction(()=>base.getMaplibreMap().loaded());
    allowOsm=false;hosts.delete('tile.openstreetmap.org');
  }
  // D5: name, slogan, brand mark and adaptive favicon. Below 366 pixels only the logo fits, screen readers still get the name.
  assert.match(await page.title(),/^MissingMile/);
  assert.equal(await page.textContent('.brand'),'MissingMileFix your track. Plan the next one.');
  assert.equal(await page.getAttribute('.brand svg','aria-hidden'),'true');
  assert.match(await page.evaluate(async()=>(await fetch('favicon.svg')).headers.get('content-type')),/^image\/svg\+xml\b/);
  const manifestUrl=await page.getAttribute('link[rel=manifest]','href');
  assert.equal(manifestUrl,'manifest.webmanifest');
  const manifestResponse=await page.request.get(home+manifestUrl);
  assert.match(manifestResponse.headers()['content-type'],/^application\/manifest\+json/);
  for(const icon of (await manifestResponse.json()).icons){
    const response=await page.request.get(home+icon.src);
    assert.equal(response.status(),200);
    assert.equal(response.headers()['content-type'].split(';')[0],'image/png');
  }
  assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('.brand div')).clipPath==='none'),width>365);
  assert(await page.evaluate(()=>{
    const header=document.querySelector('header'),boxes=[...header.children].filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect());
    return header.scrollHeight<=header.offsetHeight&&boxes.every((b,i)=>b.right<=innerWidth&&(!i||b.left>=boxes[i-1].right));
  }));
  // A02: the map shows the roads itself, only the edge of the demo network is marked.
  assert.equal(await page.locator('#overlay,#loop,#example').count(),0);
  if(own)assert.deepEqual(await page.evaluate(()=>['tracks','paths'].map(id=>base.getMaplibreMap().getPaintProperty(id,'line-width').at(-1))),[5.1,3.06]);
  const beforeEdge=await page.evaluate(()=>JSON.stringify(parts));
  await page.evaluate(async()=>{await add([49.53,11.32])});
  assert.match(await page.textContent('#hint'),/Kein Weg in 30 m/);
  // Never a straight line across half of Europe.
  await page.evaluate(async()=>{await add([40.4,-3.7])});
  assert.match(await page.textContent('#hint'),/Mehr als 100 km/);
  assert.equal(await page.evaluate(()=>JSON.stringify(parts)),beforeEdge);
  // A02: OSM tiles are toned down, OpenFireMap is not.
  const filter=()=>page.evaluate(()=>getComputedStyle(base.getContainer()).filter);
  assert.equal(await filter()==='none',own);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const coords=await page.evaluate(()=>parts.map(p=>p.line.at(-1)));
  async function tap(p){
    const [x,y]=await page.evaluate(p=>{
      const c=map.latLngToContainerPoint(p);
      return [c.x,c.y+document.querySelector('header').offsetHeight];
    },p);
    await page.mouse.click(x,y);
  }
  const state=()=>page.evaluate(()=>JSON.stringify(parts));
  const hint=()=>page.textContent('#hint');
  const load=async points=>{
    await page.setInputFiles('#file',gpx(points));
    await page.waitForFunction(p=>parts.length===2&&JSON.stringify(parts[1].line)===p,JSON.stringify(points));
  };
  async function dragLast(dx,dy){
    const b=await page.locator('.anchor.last').boundingBox();
    await page.mouse.move(b.x+20,b.y+20);
    await page.mouse.down();
    await page.mouse.move(b.x+20+dx,b.y+20+dy,{steps:8});
    await page.mouse.up();
  }
  // The same with the button, for everyone who cannot drag. This also moves a recorded end.
  async function moveLast(dx,dy){
    const b=await page.locator('.anchor.last').boundingBox();
    await page.locator('.anchor.last').press('Enter');
    await page.locator('#move').press('Enter');
    await page.mouse.click(b.x+22+dx,b.y+22+dy);
  }
  async function repairs(){
    // A04: a recording that ends beside a path continues along the path.
    await page.click('#newTrack');await answered();
    const track=await page.evaluate(()=>{
      const a=snap([49.554,11.354]),b=snap([49.559,11.365]);
      return route(a,b).slice(0,20).map(([lat,lon])=>[lat+0.00005,lon+0.00003]);
    });
    await load(track);
    // A06: undo must not take the opened file apart.
    assert(await page.locator('#undo').isDisabled());
    const opened=await state();
    // Fixed zoom so the target is visible at every width.
    await page.evaluate(()=>map.setView([49.5545,11.3575],15,{animate:false}));
    const target=await page.evaluate(()=>route(snap([49.554,11.354]),snap([49.559,11.365]))[40]);
    await tap(target);
    const joined=JSON.parse(await state());
    assert.equal(joined.length,3);
    assert(!joined[2].free&&joined[2].line.length>10,'Anschluss folgt dem Weg');
    // A02: only the new part counts and is drawn as added.
    const kinds=()=>page.evaluate(()=>['recorded','added','free'].map(k=>drawing.getLayers().filter(l=>l.options.kind===k).length));
    assert.deepEqual(await kinds(),[2,3,0]);
    assert.equal(await page.locator('.anchor.recorded').count(),2);
    assert.equal(await page.textContent('#added'),'davon ergänzt '+await page.evaluate(()=>km(parts[2].line.reduce((s,p,i,l)=>i?s+map.distance(l[i-1],p):0,0)))+' km');
    assert.deepEqual(joined[2].line[0],track.at(-1));
    assert.deepEqual(joined[1].line,track);
    assert.match(await hint(),/lag \d+ m neben dem Weg/);
    const secondTarget=await page.evaluate(()=>route(snap([49.554,11.354]),snap([49.559,11.365]))[55]);
    // At 320×256 the second point may sit outside the short map viewport.
    await page.evaluate(p=>map.setView(p,15,{animate:false}),secondTarget);
    await tap(secondTarget);
    assert.equal(await page.evaluate(()=>parts[3].free),false);
    for(let i=0;i<2;i++)await page.click('#undo');
    assert.equal(await state(),opened);
    await page.evaluate(()=>map.setView([49.5545,11.3575],15,{animate:false}));
    // A05: a measured point moves only after confirmation.
    await page.click('#free');
    accept=false;dialogs=[];
    await moveLast(0,-45);await answered();
    assert.equal(dialogs.length,1);
    assert.equal(await state(),opened);
    accept=true;
    await moveLast(0,-45);await answered();
    assert.notEqual(await state(),opened);
    // A02: a moved measurement is no longer recorded, undo brings it back.
    assert.deepEqual(await kinds(),[2,0,2]);
    assert.equal(await page.locator('.anchor.recorded').count(),1);
    assert(await page.isVisible('#added'));
    await page.click('#undo');
    assert.equal(await state(),opened);
    assert.deepEqual(await kinds(),[2,0,0]);
    assert(await page.isHidden('#added'));
    // A05: the recording has no handles and cannot be removed.
    assert.equal(await page.locator('.handle').count(),0);
    await page.locator('.anchor.last').click();
    assert(await page.locator('#remove').isHidden());
    assert.equal(await state(),opened);
    // A05, A07: with no end chosen, tapping the start extends there. The recording stays as it is.
    const recorded=await page.evaluate(()=>JSON.stringify(parts[1]));
    await page.keyboard.press('Escape');
    await page.locator('.anchor').first().click();
    assert.match(await hint(),/^Start ausgewählt/);
    assert.equal(await state(),opened);
    assert.equal(await page.locator('.anchor').first().evaluate(e=>e.classList.contains('last')),true);
    assert.equal(await page.locator('.anchor.last').count(),1);
    accept=false;dialogs=[];
    const ahead=await page.evaluate(async()=>{
      const old=parts[1].line[0];
      add(snap([49.559,11.365]).point);
      const routed=parts.map(p=>p.line);
      magnetic=false;add([49.5601,11.3661]);
      const xml=parts.flatMap((p,i)=>i?p.line.slice(1):p.line);
      const recordedAnchors=document.querySelectorAll('.anchor.recorded').length;
      // The recorded start is still protected inside the longer track.
      const before=JSON.stringify(parts);
      await moveAnchor(2,[49.5561,11.3601]);
      return {old,routed,first:xml[0],kept:JSON.stringify(parts[3]),removable:removable(2),same:before===JSON.stringify(parts),count:parts.length,recordedAnchors};
    });
    assert.deepEqual(ahead.routed[1].at(-1),ahead.old);
    assert.deepEqual(ahead.routed[1][0],ahead.routed[0][0]);
    assert.deepEqual(ahead.first,[49.5601,11.3661]);
    assert.equal(ahead.kept,recorded);
    assert.deepEqual([ahead.removable,dialogs.length,ahead.same,ahead.count,ahead.recordedAnchors],[false,1,true,4,2]);
    accept=true;
    // A05: start and stop stay at the ends, whichever end is active.
    assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('.anchor')].map(e=>['start','stop','last'].filter(c=>e.classList.contains(c)).join())),['start,last','','','stop']);
    await page.click('#undo');await page.click('#undo');
    assert.equal(await state(),opened);
    // Tapping the end switches back.
    await page.locator('.anchor:not(.last)').last().click();
    assert.match(await hint(),/^Ende ausgewählt/);
    assert.equal(await page.evaluate(()=>atStart),false);
    // A04: free mode draws a straight line.
    await page.evaluate(()=>add([49.5561,11.3601]));
    assert(await page.evaluate(()=>parts[2].free&&parts[2].line.length===2));
    // A06: leaving with unsaved changes asks first.
    accept=false;dialogs=[];
    const unsaved=await state();
    await assert.rejects(page.goto('about:blank'));
    assert.match(dialogs[0],/^beforeunload/);
    assert.equal(await state(),unsaved);
    accept=true;
    // A04: no silent straight line across the country.
    await load([[53.55,10],[53.551,10.001]]);
    const far=await state();
    await page.evaluate(()=>map.setView([49.5545,11.3575],15,{animate:false}));
    await tap(target);
    await page.waitForFunction(()=>!waiting);
    assert.equal(await state(),far);
    assert.match(await hint(),/über 30 m/);
  }
  // A05: a handle inserts a point, the button removes it. Neighbouring parts stay as they are.
  const untouched=await page.evaluate(()=>JSON.stringify(parts));
  // 1.5 to 2 km long: a handle every 500 m at the latest, the one in the middle comes first.
  assert.deepEqual(await page.evaluate(()=>[Math.ceil(lineLength(parts[1].line)/500),document.querySelectorAll('.handle').length]),[4,3]);
  await page.locator('.handle').first().click();
  let cut=await page.evaluate(()=>parts);
  assert.equal(cut.length,3);
  assert.deepEqual(cut[1].line.at(-1),cut[2].line[0]);
  const old=JSON.parse(untouched)[1].line;
  assert.deepEqual([...cut[1].line.slice(0,-1),...cut[2].line.slice(1)],old,'Verlauf bleibt gleich');
  await page.locator('.anchor').nth(1).click();
  assert.equal(await page.evaluate(()=>parts.length),3);
  assert(await page.locator('#remove').isVisible());
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(()=>parts.length),2);
  assert.deepEqual(await page.evaluate(()=>[parts[1].line[0],parts[1].line.at(-1)]),[old[0],old.at(-1)]);
  assert(await page.locator('#remove').isHidden());
  await page.click('#undo');await page.click('#undo');
  assert.equal(await page.evaluate(()=>JSON.stringify(parts)),untouched);
  // Dragging the handle routes through the new point. Far from any way nothing changes.
  await page.evaluate(()=>insertAnchor(1,[49.5576,11.36519]));
  cut=await page.evaluate(()=>parts);
  assert.equal(cut.length,3);
  assert.deepEqual([cut[1].line[0],cut[2].line.at(-1)],[old[0],old.at(-1)]);
  await page.evaluate(()=>removeAnchor(0));
  assert.deepEqual(await page.evaluate(()=>parts[1].line),cut[2].line);
  await page.click('#undo');await page.click('#undo');
  // A free start stays free after its predecessor is gone: it moves off the network and reconnects.
  const free=await page.evaluate(async()=>{
    const before=[parts,past,future,dirty];
    parts=[{line:[[49.5576,11.3652]]},{line:[[49.5576,11.3652],[49.2,11]],free:true}];past=[];
    removeAnchor(0);
    moveAnchor(0,[49.21,11.01]);
    const moved=parts[0].line[0];
    await add([49.5576,11.36519]);
    const result={moved,count:parts.length,free:parts.at(-1).free};
    [parts,past,future,dirty]=before;render();
    return result;
  });
  assert.deepEqual(free,{moved:[49.21,11.01],count:2,free:true});
  // A04, A05: where a way and a free part meet, removing the point never turns the way into a straight line unasked.
  {
    const mixed=follow=>page.evaluate(follow=>{
      const a=snap([49.554,11.354]),b=snap([49.559,11.365]),line=route(a,b),end=[line.at(-1)[0]+.0001,line.at(-1)[1]+.0009];
      window.kept??=[parts,past,future,dirty];
      parts=[{line:[a.point]},{line,free:false},{line:[line.at(-1),end],free:true}];past=[];future=[];magnetic=follow;atStart=false;render();
      return {near:snap(end).offset<30,way:lineLength(line)};
    },follow);
    const now=()=>page.evaluate(()=>({count:parts.length,free:parts[1].free,points:parts[1].line.length,length:lineLength(parts[1].line),hint:$('hint').textContent}));
    const {near,way}=await mixed(true);
    assert(near);
    dialogs=[];
    await page.evaluate(()=>removeAnchor(1));
    let result=await now();
    assert.deepEqual([result.count,result.free,dialogs.length],[2,false,0]);
    assert(result.points>60&&result.length>way-60,JSON.stringify(result));
    assert.match(result.hint,/folgt hier jetzt dem Weg/);
    // Drawing freely, or far from any way, the user decides.
    for(const far of [false,true]){
      await mixed(far);
      if(far)await page.evaluate(()=>{const p=parts.at(-1).line;parts=[...parts.slice(0,-1),{line:[p[0],[49.5556,11.3580]],free:true}];render()});
      const before=await page.evaluate(()=>JSON.stringify(parts));
      accept=false;dialogs=[];
      await page.evaluate(()=>removeAnchor(1));
      assert.match(dialogs.join(),/^confirm .*gerade Linie/);
      assert.equal(await page.evaluate(()=>JSON.stringify(parts)),before);
      accept=true;
      await page.evaluate(()=>removeAnchor(1));
      result=await now();
      assert.deepEqual([result.count,result.free,result.points],[2,true,2]);
    }
    // A free point set on a road by hand is on the road. From there on the line follows it.
    const back=await page.evaluate(async()=>{
      const line=route(snap([49.554,11.354]),snap([49.559,11.365])),beside=metres=>{const p=line[30],q=line[31],k=metres/distance(p,q);return [p[0]+(q[1]-p[1])*k*.65,p[1]-(q[0]-p[0])*k/.65]};
      const run=async(from,to)=>{parts=[{line:[[from[0]+.0004,from[1]]],free:true},{line:[[from[0]+.0004,from[1]],from],free:true}];past=[];magnetic=true;atStart=false;render();const hint=$('hint').textContent;await add(to);return {hint,offset:snap(from).offset,free:parts.at(-1).free,points:parts.at(-1).line.length,starts:parts.at(-1).line[0]===from,message:$('hint').textContent}};
      return [await run(beside(5),line.at(-1)),await run([49.5556,11.3580],line.at(-1))];
    });
    assert(back[0].offset>1&&back[0].offset<=10,back[0].offset);
    assert(!back[0].free&&back[0].points>20&&back[0].starts,JSON.stringify(back[0]));
    assert.doesNotMatch(back[0].hint,/freier Abschnitt/);
    // From the meadow it stays a straight line, and a long one is named.
    assert(back[1].free&&back[1].points===2,JSON.stringify(back[1]));
    assert.match(back[1].hint,/freier Abschnitt endet/);
    assert.match(back[1].message,/0,\d\d km gerade verbunden/);
    // Drawing freely, a single point goes anywhere. Beside a way the reason is given.
    const moved=await page.evaluate(async()=>{
      const a=snap([49.554,11.354]),b=snap([49.559,11.365]),meadow=[49.5556,11.3580];
      parts=[{line:[a.point]}];past=[];magnetic=true;render();await moveAnchor(0,meadow);const kept=parts[0].line[0]===a.point;
      magnetic=false;await moveAnchor(0,meadow);const alone=[parts[0].line[0].join(),parts[0].free];
      parts=[{line:[a.point]},{line:route(a,b)}];render();const before=JSON.stringify(parts);await moveAnchor(1,meadow);
      return {kept,alone,same:before===JSON.stringify(parts),hint:$('hint').textContent};
    });
    assert.deepEqual([moved.kept,moved.alone,moved.same],[true,['49.5556,11.358',true],true]);
    assert.match(moved.hint,/angrenzende Stück folgt einem Weg/);
    await page.evaluate(()=>{[parts,past,future,dirty]=window.kept;delete window.kept;magnetic=true;render()});
  }
  await page.evaluate(async()=>{await insertAnchor(1,[49.2,11])});
  assert.equal(await page.evaluate(()=>JSON.stringify(parts)),untouched);
  const anchor=page.locator('.anchor.last');
  const before=await page.evaluate(()=>JSON.stringify(parts));
  await anchor.click();
  await anchor.tap();
  assert.equal(await page.evaluate(()=>JSON.stringify(parts)),before);
  const box=await anchor.boundingBox();
  await page.mouse.move(box.x+20,box.y+20);
  await page.mouse.down();
  const dest=await page.evaluate(()=>map.latLngToContainerPoint([49.5576,11.36519]));
  await page.mouse.move(dest.x,dest.y+await page.locator('header').evaluate(el=>el.offsetHeight),{steps:10});
  await page.mouse.up();
  assert.notEqual(await page.evaluate(()=>JSON.stringify(parts)),before);
  assert.equal(await page.locator('.anchor').count(),2);
  await page.click('#undo');
  assert.equal(await page.evaluate(()=>JSON.stringify(parts)),before);
  // A02: the aerial view is optional, requested only when switched on, and never touches the track.
  const landOpacity=()=>page.evaluate(()=>base instanceof L.TileLayer?base.options.opacity:base.getMaplibreMap().getPaintProperty('earth','fill-opacity')??1);
  assert(!hosts.has(imagery));
  assert(await page.locator('#strength').isHidden());
  await page.click('#aerial');
  await page.waitForFunction(()=>document.querySelector('.aerial .leaflet-tile-loaded'));
  assert.deepEqual(await page.evaluate(()=>[
    getComputedStyle(document.querySelector('.leaflet-control-attribution')).backgroundColor,
    getComputedStyle(document.querySelector('.leaflet-control-attribution a')).color,
    getComputedStyle($('openFile')).borderColor,getComputedStyle($('cancelSave')).borderColor,
    getComputedStyle($('findCancel')).borderColor
  ]),['rgba(255, 255, 255, 0.94)','rgb(0, 90, 130)',...Array(3).fill('rgb(138, 144, 156)')]);
  assert(hosts.has(imagery));
  assert.equal(imageryReferrer,undefined);
  assert.equal(await landOpacity(),.5);
  assert.match(await page.textContent('.leaflet-control-attribution'),/OpenStreetMap.*Bayerische Vermessungsverwaltung.*Sentinel-2.*CC BY 4\.0/);
  const aerialLinks=await page.evaluate(()=>[AERIALS.BY.link,AERIALS.BY.licence[1]]);
  await checkExternalCredits(aerialLinks);
  // On a phone the long credit of the aerial view opens with a tap, wide screens show it at once. OpenStreetMap is always named.
  {
    const read=()=>page.evaluate(()=>({text:document.querySelector('.leaflet-control-attribution').innerText,high:document.querySelector('.leaflet-control-attribution').offsetHeight,room:$('map').getBoundingClientRect().bottom-document.querySelector('.dock').getBoundingClientRect().bottom}));
    const short=await read();
    assert.match(short.text,/OpenStreetMap.*Bayerische Vermessungsverwaltung/s);
    assert.equal(/Sentinel/.test(short.text),width>720);
    assert.equal(await page.isVisible('#sources'),width<=720);
    if(width<=720){
      await page.click('#sources');
      const long=await read();
      assert.match(long.text,/Sentinel-2.*BKG.*CC BY 4\.0.*Farben verändert/s);
      assert(long.high>short.high);
      await page.waitForFunction(high=>document.querySelector('.dock').getBoundingClientRect().bottom<=document.querySelector('.leaflet-control-attribution').getBoundingClientRect().top,long.high);
      assert.deepEqual(await page.evaluate(()=>[document.activeElement.id,$('sources').ariaExpanded,$('sources').offsetHeight>=24]),['sources','true',true]);
      assert.deepEqual(await checked(),[]);
      assert.equal(await page.evaluate(()=>JSON.stringify(parts)),before);
      await page.keyboard.press('Enter');
      assert.equal((await read()).high,short.high);
    }
  }
  if(own)assert.equal(await page.evaluate(()=>base.getMaplibreMap().getPaintProperty('tracks','line-opacity')??1),1);
  await page.focus('#strength');
  // Below half the image is too faint to be useful.
  await page.keyboard.press('Home');
  assert.equal(await landOpacity(),.5);
  await page.keyboard.press('End');
  assert.equal(await landOpacity(),own?0:.3);
  if(own)assert.equal(await page.evaluate(()=>base.getMaplibreMap().getPaintProperty('tracks-edge','line-opacity')),.8);
  if(own)assert.equal(await page.evaluate(()=>base.getMaplibreMap().getPaintProperty('ways-edge','line-opacity')),.8);
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
  assert(await page.evaluate(()=>{
    const box=s=>document.querySelector(s).getBoundingClientRect(),apart=(a,b)=>a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom;
    const credit=box('.leaflet-control-attribution');
    return ['.dock','.zoom'].every(s=>apart(box(s),credit))&&apart(box('.layers'),box('.summary'))&&apart(box('.zoom'),box('.dock'))&&apart(box('.zoom'),box('.layers'))&&document.documentElement.scrollWidth<=innerWidth;
  }),'Quellenangabe verdeckt nichts');
  // One place in each of the 19 areas. The centre decides which service is asked and named, the track stays.
  {
    const old=await page.evaluate(()=>[map.getCenter(),map.getZoom()]),credit=()=>page.textContent('.leaflet-control-attribution');
    const go=(lat,lon,zoom)=>page.evaluate(([lat,lon,zoom])=>{$('hint').textContent='';map.setView([lat,lon],zoom,{animate:false})},[lat,lon,zoom]);
    const wide=allowOsm;
    allowOsm=true;
    for(const [area,lat,lon,name] of [['BW',48.776,9.183,'LGL-BW ('],['BB',52.52,13.405,'Geoportal Berlin'],['BB',52.4,13.06,'GeoBasis-DE/LGB'],['MV',53.63,11.41,'GeoBasis-DE/M-V'],['NW',51.228,6.774,'Geobasis NRW'],['RP',49.99,8.25,'LVermGeoRP ('],['SN',51.05,13.74,'GeoSN'],['TH',50.98,11.03,'GDI-Th'],['HB',53.076,8.807,'Landesamt GeoInformation Bremen'],['BHV',53.54,8.58,'Landesamt GeoInformation Bremen'],['HH',53.55,9.99,'Freie und Hansestadt Hamburg'],['NI',52.37,9.74,'LGLN ('],['SL',49.234,6.996,'LVGL-SL'],['ST',52.13,11.63,'LVermGeo ST'],['SH',54.32,10.14,'LVermGeo SH'],['HE',50.11,8.68,'Hessische Verwaltung für Bodenmanagement'],['AUT',48.208,16.374,'Datenquelle: basemap.at'],['CHE',46.948,7.447,'© swisstopo'],['LI',47.14,9.52,'Plangrundlage: © Liechtensteinische Landesverwaltung'],['BY',48.137,11.575,'Bayerische Vermessungsverwaltung']]){
      regional.length=0;
      await go(lat,lon,16);
      await page.waitForFunction(()=>document.querySelector('.aerial .leaflet-tile-loaded'));
      const [found,host]=await page.evaluate(()=>[aerialArea,new URL(aerialTile(aerialArea,16,0,0)).hostname]);
      assert.equal(found,area);
      assert(area==='BY'?!regional.length:regional.length>0,area);
      assert.deepEqual([...new Set(regional.map(String))],area==='BY'?[]:[host+','],area);
      const text=await credit();
      assert(text.includes(name)&&/OpenStreetMap/.test(text)&&/Farben verändert/.test(text),area+': '+text);
      assert.equal(await page.locator('#sources').count(),1);
      assert.equal(await landOpacity(),own?0:.3,area);
    }
    // No image: beyond the areas, too far out, and in Hesse a little earlier. The map comes back in full, and the reason is named.
    for(const [lat,lon,zoom,hint] of [[50.11,8.68,14,/Vergrößere die Karte/],[49.61,6.13,16,/gibt es kein Luftbild/],[52.52,13.405,10,/Vergrößere die Karte/]]){
      regional.length=0;
      await go(lat,lon,zoom);
      await page.waitForFunction(()=>aerial===null);
      assert.match(await page.textContent('#hint'),hint);
      assert.deepEqual([await page.locator('.aerial').count(),await page.locator('#sources').count(),await landOpacity(),regional.length],[0,0,1,0]);
    }
    // The hint goes when the image comes.
    await page.evaluate(()=>map.setView([52.52,13.405],15,{animate:false}));
    await page.waitForFunction(()=>aerialArea==='BB');
    assert.doesNotMatch(await page.textContent('#hint'),/Luftbild/);
    await page.evaluate(([c,z])=>map.setView(c,z,{animate:false}),old);
    await page.waitForFunction(()=>aerialArea==='BY');
    allowOsm=wide;
    if(own&&!allowOsm)hosts.delete('tile.openstreetmap.org');
  }
  await page.click('#aerial');
  regional.length=0;
  assert.equal(await landOpacity(),1);
  assert.equal(await page.locator('.aerial').count(),0);
  assert.deepEqual(regional,[]);
  assert.equal(await page.evaluate(()=>JSON.stringify(parts)),before);
  await page.click('#newTrack');await answered();
  assert.equal(await page.evaluate(()=>parts.length),0);
  assert.equal(await page.locator('.anchor.start,.anchor.stop').count(),0);
  await page.evaluate(async()=>{await example()});
  assert.equal(await page.textContent('#km'),'1,91');
  await rothenberg();
  await page.click('#undo');
  await tap(coords[1]);
  assert(await page.evaluate(()=>parts[1].line.length>70));
  if(width===1200)await page.click('#aerial');
  await page.click('#free');
  await tap([49.556,11.362]);
  assert(await page.evaluate(()=>parts.at(-1).free&&parts.at(-1).line.length===2));
  await page.click('#magnet');
  // This place lies on the edge of a handle by chance. Here the tap is meant for the way below it.
  await page.evaluate(()=>handles.clearLayers());
  await tap([49.556267,11.365174]);
  await tap([49.5524,11.36085]);
  assert(await page.evaluate(()=>parts.length===5&&parts[3].free&&!parts[4].free&&parts[4].line.length>15));
  const middle=await page.locator('.anchor').nth(2).boundingBox();
  const original=await page.evaluate(()=>JSON.stringify(parts));
  await page.mouse.move(middle.x+20,middle.y+20);
  await page.mouse.down();
  await page.mouse.move(middle.x+5,middle.y+38,{steps:10});
  await page.mouse.up();
  const moved=await page.evaluate(()=>JSON.stringify(parts));
  assert(moved!==original);
  assert.deepEqual(JSON.parse(moved)[4],JSON.parse(original)[4]);
  assert.deepEqual(JSON.parse(moved)[2].line[1],JSON.parse(moved)[3].line[0]);
  await page.click('#undo');
  assert.equal(await page.evaluate(()=>JSON.stringify(parts)),original);
  const km=await page.textContent('#km');
  await page.click('#undo');
  assert.notEqual(await page.textContent('#km'),km);
  await page.click('#redo');
  assert.equal(await page.textContent('#km'),km);
  const download=async()=>{
    const event=page.waitForEvent('download');
    await page.click('#download');
    const file=await event;
    // WebKit writes umlauts in two parts on a Mac, and spaces as underscores on Linux.
    const name=file.suggestedFilename().normalize();
    return {name:engine==='webkit'?name.replaceAll('_',' '):name,bytes:fs.readFileSync(await file.path())};
  };
  const value=(id,v)=>page.locator(id).fill(v);
  const points=bytes=>page.evaluate(xml=>{
    const doc=new DOMParser().parseFromString(xml,'application/xml');
    if(doc.querySelector('parsererror'))throw Error('XML defekt');
    return [...doc.getElementsByTagNameNS('http://www.topografix.com/GPX/1/1','trkpt')].map(p=>({at:[+p.getAttribute('lat'),+p.getAttribute('lon')],tags:[...p.children].map(c=>c.localName).join(),time:[...p.children].find(c=>c.localName==='time')?.textContent,text:p.textContent}));
  },bytes.toString());
  assert.equal(await page.evaluate(()=>{
    const doc=new DOMParser().parseFromString('<gpx xmlns="http://www.topografix.com/GPX/1/1"><?probe data?><trk><?inside data?><trkseg/></trk></gpx>','application/xml');
    clean(doc.documentElement);
    return doc.createTreeWalker(doc,NodeFilter.SHOW_PROCESSING_INSTRUCTION).nextNode();
  }),null,'GPX import cleanup removes processing instructions');
  // A10: a new track is saved as a course, without any time.
  await page.click('#save');
  assert(await page.evaluate(()=>document.querySelector('#saveDialog').matches(':modal')));
  assert(await page.evaluate(()=>{const b=document.querySelector('#saveDialog').getBoundingClientRect();return b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight+.01}));
  assert(await page.isHidden('#newTimes'));
  await value('#trackName','Zur A/9 & <zurück>');
  const course=await download(),bytes=course.bytes;
  assert.equal(course.name,'Zur A9 zurück.gpx');
  assert.match(bytes.toString(),/<name>Zur A\/9 &amp; &lt;zurück&gt;<\/name>/);
  assert.doesNotMatch(bytes.toString(),/<time>|<type>/);
  assert(await page.isHidden('#saveDialog'));
  // A08: an activity needs date, start and end. Escape and cancel change nothing.
  await page.click('#save');
  await page.locator('input[value=activity]').check();
  assert(await page.isVisible('#newTimes'));
  assert.match(await page.inputValue('#date'),/^\d{4}-\d\d-\d\d$/);
  assert(await page.locator('#download').isDisabled());
  await value('#date','2026-12-26');
  await value('#startTime','14:30');
  await value('#endTime','14:30');
  assert(await page.locator('#download').isDisabled());
  await value('#endTime','15:00');
  assert.match(await page.textContent('#facts'),/Dauer30:00 minTempo\d+:\d\d min\/km/);
  assert(await page.evaluate(()=>{const d=document.querySelector('#saveDialog'),b=d.getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight+.01&&d.scrollWidth<=d.clientWidth}));
  await page.keyboard.press('Escape');
  assert(await page.isHidden('#saveDialog'));
  await page.click('#save');
  await page.locator('input[value=activity]').check();
  const activity=await points((await download()).bytes),stamps=activity.map(p=>Date.parse(p.time));
  assert.equal(stamps.at(-1)-stamps[0],1800000);
  assert.equal(stamps[0],await page.evaluate(()=>new Date(2026,11,26,14,30).getTime()));
  assert(stamps.every((t,i)=>!i||t>=stamps[i-1]));
  assert.deepEqual(activity.map(p=>p.at),(await points(bytes)).map(p=>p.at));
  // A tap still waiting for its ways is part of the file. What comes later stays unsaved.
  await page.evaluate(()=>{window.kept=[parts,past,future];loaded.clear();nodes.clear();edges.clear();borders.clear();magnetic=true;add([49.5560,11.3600]);$('save').click()});
  await page.waitForFunction(()=>$('saveDialog').open);
  assert.equal(await page.evaluate(()=>track.parts===parts&&!waiting),true);
  await page.evaluate(()=>{magnetic=false;add([49.5565,11.3605])});
  await page.locator('input[value=course]').check();
  await download();
  assert.equal(await page.evaluate(()=>dirty),true);
  await page.evaluate(()=>{[parts,past,future]=window.kept;dirty=false;magnetic=true;render()});
  await page.evaluate(()=>loadWays([[[49.54,11.30],[49.57,11.38]]]));
  // Past midnight.
  await page.click('#save');
  await page.locator('input[value=activity]').check();
  await value('#startTime','23:50');await value('#endTime','00:20');
  assert.match(await page.textContent('#saveNote'),/nächsten Tag/);
  assert.match(await page.textContent('#facts'),/30:00 min/);
  await page.click('#cancelSave');
  // A07, A08: a recording keeps times, height and sensor values. Only the added ends get estimated times.
  const recordedXml='<?xml version="1.0"?><gpx version="1.1" creator="Test" xmlns="http://www.topografix.com/GPX/1/1" xmlns:x="http://www.garmin.com/xmlschemas/TrackPointExtension/v1"><trk><name>Morgenlauf</name><type>running</type><trkseg>'+
    [[49.5540,11.3540,0],[49.5545,11.3545,30],[49.5545,11.3545,60],[49.5550,11.3550,90]].map(([a,b,s])=>'<trkpt lat="'+a.toFixed(5)+'" lon="'+b.toFixed(5)+'"><ele>400.5</ele><time>'+new Date(Date.UTC(2026,11,26,7,42,s)).toISOString().replace('.000','')+'</time><extensions><x:TrackPointExtension><x:hr>14'+s/30+'</x:hr></x:TrackPointExtension></extensions></trkpt>').join('')+'</trkseg></trk></gpx>';
  // The track before may look the same. Without a comparison the test would go on with the old one.
  const openRecording=async xml=>{
    await page.evaluate(()=>{window.oldParts=parts});
    await page.setInputFiles('#file',{name:'lauf.gpx',mimeType:'application/gpx+xml',buffer:Buffer.from(xml)});
    await page.waitForFunction(()=>parts!==oldParts&&parts.length===2&&parts[1].source);
  };
  await openRecording(recordedXml);
  await page.evaluate(()=>{magnetic=false;add([49.5555,11.3555]);atStart=true;add([49.5535,11.3535])});
  await page.click('#save');
  assert(await page.locator('input[value=activity]').isChecked());
  assert.equal(await page.inputValue('#trackName'),'Morgenlauf');
  assert(await page.isHidden('#newTimes'));
  // Both ends are half as long as the recording, which took 90 seconds.
  assert.deepEqual([await page.inputValue('#beforeTime'),await page.inputValue('#afterTime')],['0:45','0:45']);
  await value('#afterTime','2:00');
  assert.equal(await page.inputValue('#newEnd'),await page.evaluate(()=>clock(Date.UTC(2026,11,26,7,45,30))));
  await value('#newStart',await page.evaluate(()=>clock(Date.UTC(2026,11,26,7,41,0))));
  assert.equal(await page.inputValue('#beforeTime'),'1:00');
  await value('#afterTime','abc');
  assert(await page.locator('#download').isDisabled());
  await value('#afterTime','2:00');
  assert(await page.evaluate(()=>{const d=document.querySelector('#saveDialog'),b=d.getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight+.01&&d.scrollWidth<=d.clientWidth}));
  const repaired=await points((await download()).bytes);
  assert.deepEqual(repaired.map(p=>p.time),['07:41:00','07:42:00','07:42:30','07:43:00','07:43:30','07:45:30'].map(t=>'2026-12-26T'+t+'Z'));
  assert.deepEqual(repaired.map(p=>p.tags),['time',...Array(4).fill('ele,time,extensions'),'time']);
  assert.deepEqual(repaired.slice(1,5).map(p=>p.text.slice(-3)),['140','141','142','143']);
  // A moved measurement keeps its time, not its height or pulse.
  await page.evaluate(()=>moveAnchor(1,[49.5539,11.3541]));
  await page.click('#save');
  const shifted=await points((await download()).bytes);
  assert.deepEqual([shifted[1].time,shifted[1].tags,shifted[1].at],['2026-12-26T07:42:00Z','time',[49.5539,11.3541]]);
  // A13: heights only on request. Measured ones stay, calculated ones meet them.
  await openRecording(recordedXml);
  await page.evaluate(()=>{magnetic=false;add([49.5555,11.3555])});
  await page.click('#save');
  assert(!await page.locator('#heights').isChecked());
  heightsAllowed='defekt';
  await page.locator('#heights').click();
  await page.waitForFunction(()=>document.querySelector('#heightError').textContent.includes('nicht geladen'));
  assert(!await page.locator('#heights').isChecked());
  assert(await page.locator('#download').isEnabled());
  // Off and on again: the failure of the first request must not undo the second one.
  assert.deepEqual(await page.evaluate(async()=>{
    const answers=[],real=terrainHeights,box=$('heights'),toggle=()=>{box.checked=!box.checked;box.onchange()};
    terrainHeights=p=>new Promise((ok,fail)=>answers.push({ok:()=>ok(p.map(()=>300)),fail}));
    toggle();toggle();toggle();
    answers[0].fail(Error('alt'));await new Promise(r=>setTimeout(r));
    const kept=[box.checked,track.loading,$('heightError').textContent];
    answers[1].ok();await new Promise(r=>setTimeout(r));
    const done=[box.checked,!!track.heights,track.loading];
    terrainHeights=real;toggle();
    return [kept,done];
  }),[[true,true,''],[true,true,false]]);
  heightsAllowed=true;
  await page.locator('#heights').check();
  await page.waitForFunction(()=>track.heights&&!document.querySelector('#download').disabled);
  assert.equal(await page.textContent('#heightError'),'');
  assert.match(await page.textContent('#facts'),/Höhenmeter0 m bergauf, 0 m bergab/);
  assert.match(await page.textContent('#heightSource'),/Copernicus/);
  assert(await page.evaluate(()=>{const d=document.querySelector('#saveDialog'),b=d.getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight+.01&&d.scrollWidth<=d.clientWidth}));
  const raised=(await download()).bytes,heightsOf=async bytes=>(await points(bytes)).map(p=>p.text.match(/^\d+(\.\d)?/)[0]);
  assert.match(raised.toString(),/<src>Höhen teilweise berechnet/);
  assert.deepEqual((await points(raised)).map(p=>p.tags),[...Array(4).fill('ele,time,extensions'),'ele,time']);
  assert.deepEqual((await page.evaluate(()=>track.heights)),[400.5,400.5,400.5,400.5,402]);
  await page.click('#save');
  assert(!await page.locator('#heights').isChecked());
  await page.locator('input[value=course]').check();
  await page.locator('#heights').check();
  await page.waitForFunction(()=>track.heights);
  const raisedCourse=(await download()).bytes;
  assert.deepEqual((await points(raisedCourse)).map(p=>p.tags),Array(5).fill('ele'));
  assert.deepEqual(await heightsOf(raisedCourse),['400.5','400.5','400.5','400.5','402']);
  // The service sees tile numbers only.
  assert(terrainPaths.length>0&&terrainPaths.every(p=>/^\/elevation-tiles-prod\/terrarium\/12\/2177\/139\d\.png$/.test(p)));
  // A12: a recording with heights that starts in Hamburg and lacks them only here must not tell about Hamburg.
  terrainPaths.length=0;
  // The wide view reaches beyond the own map, so the other one may be asked here.
  const before13=allowOsm;allowOsm=true;
  await page.evaluate(()=>{terrainTiles.clear();dirty=false});
  await openRecording(recordedXml.replace(/<trkseg>/,'<trkseg>'+[53.5,52.5,51.5,50.5].map((lat,i)=>'<trkpt lat="'+lat+'" lon="10"><ele>10</ele><time>2026-12-25T0'+(i+1)+':00:00Z</time></trkpt>').join('')));
  await page.evaluate(()=>{magnetic=false;add([49.5555,11.3555])});
  await page.click('#save');
  await page.locator('#heights').check();
  await page.waitForFunction(()=>track.heights&&!document.querySelector('#download').disabled);
  assert(terrainPaths.length>0&&terrainPaths.every(p=>/\/12\/2177\/139\d\.png$/.test(p)),terrainPaths.join());
  await page.click('#cancelSave');
  await page.evaluate(()=>{dirty=false});
  await openRecording(recordedXml);
  if(own)await page.waitForFunction(()=>base===openFireMap.layer&&base.getMaplibreMap().loaded());
  allowOsm=before13;if(own)hosts.delete('tile.openstreetmap.org');
  // A17: the profile. A recording brings its heights along, nothing is asked for.
  {
    terrainPaths.length=0;
    const label=()=>page.textContent('#profile'),lines=()=>page.evaluate(()=>drawing.getLayers().filter(l=>l.options.kind).length);
    assert.match(await label(),/^↑ \d+ m$/);
    const drawn=await lines(),high=await page.evaluate(()=>$('map').offsetHeight);
    await page.click('#profile');
    await page.waitForFunction(()=>!$('profileFacts').hidden);
    assert.match(await page.textContent('#profileFacts'),/^↑ \d+ m  ↓ \d+ m  ·  \d+\u2060–\u2060\d+\sm$/);
    assert(await page.isHidden('#profileSource'));
    assert.deepEqual(terrainPaths,[]);
    // It lies below the map, nothing covers the route, and the route is still drawn.
    assert(await page.evaluate(high=>$('map').offsetHeight<high&&$('map').getBoundingClientRect().bottom<=$('profilePanel').getBoundingClientRect().top+1&&map.getSize().y===$('map').offsetHeight,high));
    assert.equal(await lines(),drawn);
    assert.deepEqual(await checked(),[]);
    // Keyboard: the place on the map follows. Escape closes and returns to the button.
    if(await page.isVisible('#profileChart')){
      assert.equal(await page.evaluate(()=>getComputedStyle($('profileChart')).touchAction),'pan-y');
      await page.focus('#profileAt');
      await page.keyboard.press('End');
      assert.equal(await page.evaluate(()=>{const spot=document.querySelector('.profile-spot'),stop=document.querySelector('.anchor.stop'),[a,b]=[spot,stop].map(e=>e.getBoundingClientRect());return Math.abs(a.x+a.width/2-b.x-b.width/2)<4&&Math.abs(a.y+a.height/2-b.y-b.height/2)<4&&$('profileAt').ariaValueText===$('profileSpot').textContent}),true);
      // At both edges the text stays inside the profile, only the mark goes to the very end.
      for(const key of ['Home','End']){
        await page.keyboard.press(key);
        assert.deepEqual(await page.evaluate(()=>{const s=$('profileSpot').getBoundingClientRect(),c=$('profileChart').getBoundingClientRect(),m=$('profileCursor').getBoundingClientRect();return [s.left>=c.left-1&&s.right<=c.right+1,Math.min(Math.abs(m.left-c.left),Math.abs(m.left-c.right))<2,document.documentElement.scrollWidth<=innerWidth]}),[true,true,true],key);
      }
      const box=await page.locator('#profileArea').boundingBox();
      await page.mouse.move(box.x+box.width/2,box.y+20);await page.mouse.down();await page.mouse.move(box.x+1,box.y+20);await page.mouse.up();
      assert(await page.evaluate(()=>+$('profileAt').value<=+$('profileAt').max/20));
      await page.focus('#profileAt');
    }else await page.focus('#profileClose');
    await page.keyboard.press('Escape');
    assert.deepEqual(await page.evaluate(()=>[$('profilePanel').hidden,document.activeElement.id,document.querySelectorAll('.profile-spot').length,$('map').offsetHeight]),[true,'profile',0,high]);
    // A planned route has no heights. They are asked for when the profile opens, never before.
    await page.evaluate(async()=>{dirty=false;reset([]);magnetic=false;await add([49.55,11.35]);await add([49.55,11.379]);terrainTiles.clear()});
    assert.equal(await label(),'Höhenprofil');
    // Every kilometre has its stone, without the profile and without asking for heights.
    const stones=()=>page.evaluate(()=>[...document.querySelectorAll('.milestone')].map(e=>e.textContent));
    assert.deepEqual(await stones(),['1','2']);
    assert.deepEqual(terrainPaths,[]);
    await page.evaluate(()=>{$('undo').click()});
    assert.deepEqual(await stones(),[]);
    await page.evaluate(()=>{$('redo').click()});
    assert.deepEqual(await stones(),['1','2']);
    // Far away some are left out instead of covering each other, close up all are there again. They never take a tap.
    {
      const view=await page.evaluate(()=>[map.getCenter(),map.getZoom()]);
      const long=await page.evaluate(()=>{const all=[parts,past,future];parts=[{line:[[49.55,11.35]]},{line:[[49.55,11.35],[49.55,11.35+12.5*1000/distance([49.55,11.35],[49.55,12.35])]],free:true}];render();map.setView([49.55,11.43],14,{animate:false});const near=[...document.querySelectorAll('.milestone')].map(e=>e.textContent);const touch=getComputedStyle(document.querySelector('.milestone')).pointerEvents;map.setView([49.55,11.43],9,{animate:false});const far=[...document.querySelectorAll('.milestone')].map(e=>e.textContent),box=[...document.querySelectorAll('.milestone')].map(e=>e.getBoundingClientRect().left).sort((a,b)=>a-b);[parts,past,future]=all;render();return [near,far,box.every((x,i)=>!i||x-box[i-1]>=24),touch]});
      assert.deepEqual(long,[Array(12).fill(0).map((_,i)=>String(i+1)),long[1],true,'none']);
      assert(long[1].length>0&&long[1].length<12);
      await page.evaluate(([c,z])=>map.setView(c,z,{animate:false}),view);
      // They are measured like the length that is shown.
      const off=await page.evaluate(()=>{const all=parts,from=[49.55,11.35];parts=[{line:[from]},{line:[from,[50.45,11.35]],free:true}];render();map.setView([50,11.35],14,{animate:false});const out=[];map.eachLayer(l=>{if(l.options.icon?.options.className==='milestone')out.push(Math.abs(map.distance(from,l.getLatLng())-1000*l.options.icon.options.html))});parts=all;render();return [out.length,Math.max(...out)]});
      assert(off[0]===100&&off[1]<2,off.join());
      await page.evaluate(([c,z])=>map.setView(c,z,{animate:false}),view);
    }
    // A05: below a kilometre one handle in the middle, from there on at least one every 500 m, in equal pieces.
    {
      const view=await page.evaluate(()=>{window.kept05=[parts,past,future,dirty];return [map.getCenter(),map.getZoom()]});
      // A line of this length to the east, drawn freely, and the handles on it in metres from its start.
      const handled=(meters,zoom,middle)=>page.evaluate(([meters,zoom,middle])=>{
        const from=[49.55,11.35],east=m=>[49.55,11.35+m/map.distance(from,[49.55,11.36])*.01];
        parts=[{line:[from]},{line:[from,east(meters)],free:true}];past=[];future=[];
        map.setView(east(middle??meters/2),zoom,{animate:false});render();
        const out=[];
        handles.eachLayer(l=>{const e=l.getElement(),b=e.getBoundingClientRect();out.push({at:map.distance(from,l.getLatLng()),x:b.left+b.width/2,y:b.top+b.height/2,tab:e.tabIndex})});
        out.sort((a,b)=>a.at-b.at);
        const stones=[...document.querySelectorAll('.milestone')].map(e=>{const b=e.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]}),far=(a,b)=>Math.hypot(a.x-b[0],a.y-b[1]);
        return {at:out.map(o=>o.at),count:out.length,widest:Math.max(...[0,...out.map(o=>o.at),meters].map((m,i,all)=>i?m-all[i-1]:0)),tabs:out.filter(o=>o.tab>=0).length,clear:out.every((o,i)=>stones.every(s=>far(o,s)>=(zoom<13?15:21))&&(!i||far(o,[out[i-1].x,out[i-1].y])>=40))};
      },[meters,zoom,middle]);
      for(const [meters,count] of [[900,1],[1000,1],[1200,2],[4600,9]]){
        const got=await handled(meters,17);
        assert.deepEqual([got.count,got.tabs,got.clear],[count,1,true],meters+' m');
        // Moved aside for a stone it is a few metres more.
        assert(got.widest<=530,meters+' m: '+got.widest);
      }
      assert(Math.abs((await handled(900,17)).at[0]-450)<2);
      // Far away only those with room, close up all again. A stone is never covered.
      for(const zoom of [9,11,12,13,14,15]){
        const got=await handled(30000,zoom);
        assert(got.clear&&got.count<=59&&got.tabs===(got.count?1:0),zoom+': '+JSON.stringify(got));
      }
      assert.equal((await handled(30000,16)).count,59);
      // From afar the added ones leave the ways beside them free, close up they are as large as the one in the middle.
      const sizes=()=>page.evaluate(()=>[...document.querySelectorAll('.handle')].map(e=>e.offsetWidth).filter((w,i,all)=>all.indexOf(w)===i).sort());
      await handled(4600,14);
      assert.deepEqual(await sizes(),[await page.evaluate(()=>matchMedia('(pointer:coarse)').matches)?32:24,40]);
      await handled(4600,17);
      assert.deepEqual(await sizes(),[40]);
      // The longest track that can be drawn does not slow anything down.
      assert.equal((await handled(99900,16)).count,199);
      assert(await page.evaluate(()=>{const t=performance.now();for(let i=0;i<5;i++)render();return performance.now()-t<2500}));
      // A tap on the last of several inserts a point there. The way stays as it was, and undo brings it back.
      const {at}=await handled(1900,16,1425);
      assert.equal(at.length,3);
      const before=await state();
      await page.evaluate(()=>{magnetic=false});
      const last=page.locator('.handle').nth(await page.evaluate(()=>{const x=[...document.querySelectorAll('.handle')].map(e=>e.getBoundingClientRect().left);return x.indexOf(Math.max(...x))}));
      const spot=await last.boundingBox();
      await page.mouse.click(spot.x+spot.width/2,spot.y+spot.height/2);
      await page.waitForFunction(()=>parts.length===3);
      assert(await page.evaluate(m=>Math.abs(map.distance(parts[0].line[0],parts[1].line.at(-1))-m)<2&&same(parts[1].line.at(-1),parts[2].line[0]),at[2]));
      await page.evaluate(()=>undo.click());
      assert.equal(await state(),before);
      await page.evaluate(([c,z])=>{[parts,past,future,dirty]=kept05;delete window.kept05;map.setView(c,z,{animate:false});render()},view);
    }
    await page.click('#profile');
    await page.waitForFunction(()=>!$('profileFacts').hidden);
    assert.match(await label(),/^ca\. ↑ \d+ m$/);
    assert(terrainPaths.length>0&&terrainPaths.every(p=>/^\/elevation-tiles-prod\/terrarium\/12\/\d+\/\d+\.png$/.test(p)));
    assert(await page.isVisible('#profileSource')||await page.isHidden('#profileChart'));
    if(await page.isVisible('#profileChart'))assert.deepEqual(await page.evaluate(()=>[[...document.querySelectorAll('#profileMarks span')].map(e=>e.textContent),[...document.querySelectorAll('.milestone')].map(e=>e.textContent)]),[['1','2'],['1','2']]);
    // A long route on a narrow screen: a line for every kilometre, but numbers only where there is room.
    if(await page.isVisible('#profileChart')){
      await page.evaluate(()=>{window.kept17=parts;parts=[{line:[[49.55,11.35]]},{line:[[49.55,11.35],[49.55,11.35+40.5*1000/distance([49.55,11.35],[49.55,12.35])]],free:true}];render()});
      await page.waitForFunction(()=>$('profileMarks').childElementCount===40);
      assert(await page.evaluate(()=>{const b=[...document.querySelectorAll('#profileMarks span:not(.bare)')].map(e=>e.getBoundingClientRect());return b.length>2&&b.every((x,i)=>!i||x.left>=b[i-1].right)}));
      await page.evaluate(()=>{parts=kept17;delete window.kept17;render()});
      await page.waitForFunction(()=>$('profileMarks').childElementCount===2);
    }
    // Drawing goes on beside it where the tools are visible. On a phone a stray tap changes nothing.
    const count=await page.evaluate(()=>parts.length),room=await page.isVisible('#tools');
    await page.evaluate(()=>place([49.552,11.36]));
    await page.waitForFunction(()=>!waiting);
    assert.equal(await page.evaluate(()=>parts.length),count+(room?1:0));
    if(!room)assert.match(await page.textContent('#hint'),/Schließe das Höhenprofil/);
    // Neither do points, handles, gaps and keys: nothing there could be undone.
    await page.click('#profileClose');
    await page.evaluate(()=>{const at=[[49.55,11.35],[49.55,11.36],[49.55,11.37],[49.55,11.38]];dirty=false;reset([{line:[at[0]]},{line:[at[0],at[1]],free:true},{line:[at[1],at[2]],gap:true},{line:[at[2],at[3]],free:true}])});
    await page.click('#profile');
    await page.waitForFunction(()=>!$('profileFacts').hidden);
    const before17=await page.evaluate(()=>JSON.stringify(parts)),movable=()=>page.evaluate(()=>[...drawing.getLayers(),...handles.getLayers()].filter(l=>l.dragging?.enabled()).length);
    assert.equal(await movable()>0,room);
    if(!room){
      for(const kind of ['.anchor.stop','.anchor.start','.handle','.gap'])if(await page.locator(kind).count()){
        await page.evaluate(()=>{$('hint').textContent=''});
        await page.locator(kind).first().dispatchEvent('click');
        await page.waitForFunction(()=>!waiting);
        assert.match(await page.textContent('#hint'),/Schließe das Höhenprofil/,kind);
        assert.equal(await page.evaluate(()=>JSON.stringify(parts)),before17,kind);
      }
      await page.evaluate(()=>{selected=3;past.push([]);$('map').focus()});
      for(const key of ['Delete','Control+z']){await page.keyboard.press(key);assert.equal(await page.evaluate(()=>JSON.stringify(parts)),before17,key)}
      await page.evaluate(()=>{selected=null;past.pop()});
      // Turned sideways on a wide screen the tools are back, and with them the points.
      const size17=page.viewportSize();
      await page.setViewportSize({width:900,height:700});
      await page.waitForFunction(()=>drawing.getLayers().some(l=>l.dragging?.enabled()));
      await page.setViewportSize(size17);
      await page.waitForFunction(()=>!drawing.getLayers().some(l=>l.dragging?.enabled()));
    }
    // However it is closed, the points can be moved again.
    await page.click('#profileClose');
    assert(await movable()>0);
    await page.click('#profile');
    await page.waitForFunction(()=>!$('profileFacts').hidden);
    await page.click('#profileClose');
    assert(await movable()>0);
    await page.evaluate(()=>{dirty=false;reset([{line:[[49.55,11.35]]},{line:[[49.55,11.35],[49.55,11.379]],free:true}])});
    await page.click('#profile');
    await page.waitForFunction(()=>!$('profileFacts').hidden);
    // Without the service the rest keeps working.
    await page.click('#profileClose');
    await page.evaluate(()=>{window.realHeights=terrainHeights;terrainHeights=async()=>{throw Error()}});
    await page.click('#profile');
    await page.waitForFunction(()=>/konnten nicht geladen/.test($('profileNote').textContent));
    await page.evaluate(()=>{terrainHeights=realHeights;dirty=false;reset([])});
    assert(await page.isHidden('#profilePanel')&&await page.isHidden('#profile'));
    await openRecording(recordedXml);
  }
  heightsAllowed=false;hosts.delete('s3.amazonaws.com');
  // A single measured time stays fixed too. It gives no pace, so both durations have to be entered.
  await openRecording(recordedXml.replace(/<time>[^<]*07:4(?:2:00|3:00|3:30)[^<]*<\/time>/g,''));
  await page.click('#save');
  await page.locator('input[value=activity]').check();
  assert(await page.isHidden('#newTimes'));
  assert(await page.locator('#download').isDisabled());
  assert.match(await page.textContent('#facts'),/Gemessene Zeit\d\d:42:30.*Vorn ohne Zeit.*Hinten ohne Zeit/);
  await value('#beforeTime','1:00');await value('#afterTime','2:00');
  const single=await points((await download()).bytes);
  assert.deepEqual([single[0],single[1],single.at(-1)].map(p=>p.time),['07:41:30','07:42:30','07:44:30'].map(t=>'2026-12-26T'+t+'Z'));
  assert.deepEqual(single.map(p=>p.tags),Array(4).fill('ele,time,extensions'));
  // GPX 1.0 keeps its values too. Speed has no place in GPX 1.1 and moves to the extensions.
  await openRecording(recordedXml.replace('version="1.1"','version="1.0"').replace('GPX/1/1','GPX/1/0').replace(/<extensions>.*?<\/extensions>/g,'<speed>2.5</speed><hdop>1.2</hdop><sat>7</sat>'));
  await page.click('#save');
  const upgraded=await points((await download()).bytes);
  assert.deepEqual(upgraded.map(p=>p.tags),Array(4).fill('ele,time,sat,hdop,extensions'));
  assert.equal(upgraded[1].text,'400.52026-12-26T07:42:30Z71.22.5');
  assert.equal(upgraded.length,4);
  {
    // A06, A09: everything else in the file goes along, in the order of the schema. What cannot is named.
    const NS='http://www.topografix.com/GPX/1/1';
    const rich=recordedXml.replace('<trk><name>Morgenlauf</name><type>running</type>',
      '<metadata><name>Morgenlauf</name><desc>Runde</desc><author><name>Ä. Test</name></author><link href="https://example.org/a"><text>Seite</text></link><time>2026-12-26T07:42:00Z</time><bounds minlat="1" minlon="1" maxlat="2" maxlon="2"/></metadata>'+
      '<wpt lat="49.551" lon="11.351"><ele>401</ele><time>2026-12-26T07:42:10Z</time><name>Brunnen</name><sym>Water</sym></wpt><wpt lat="49.552" lon="11.352"/>'+
      '<rte><name>Plan</name><rtept lat="49.5" lon="11.3"><name>A</name></rtept></rte>'+
      '<trk><name>Morgenlauf</name><cmt>Notiz</cmt><desc>Schön</desc><src>Uhr</src><link href="javascript:alert(1)"><text>L</text></link><number>7</number><type>running</type><extensions><x:TrackStatsExtension><x:Distance>99</x:Distance></x:TrackStatsExtension><x:Farbe>Rot</x:Farbe></extensions>')
      .replace('</trk></gpx>','</trk><extensions><x:Geraet>G</x:Geraet></extensions></gpx>');
    const tree=bytes=>page.evaluate(xml=>{
      const doc=new DOMParser().parseFromString(xml,'application/xml'),show=e=>e.localName+([...e.children].length?'('+[...e.children].map(show).join(' ')+')':'');
      if(doc.querySelector('parsererror'))throw Error('XML defekt');
      doc.querySelectorAll('trkseg').forEach(s=>s.replaceChildren());
      return [...doc.documentElement.children].map(show);
    },bytes.toString());
    const file=(xml,name)=>{
      const buffer=Buffer.isBuffer(xml)?xml:Buffer.from(xml);
      name||=buffer.subarray(0,2).toString()==='PK'?'x.zip':buffer.subarray(8,12).toString()==='.FIT'?'x.fit':'x.gpx';
      const mimeType=name.endsWith('.zip')?'application/zip':name.endsWith('.fit')?'application/octet-stream':'application/gpx+xml';
      return page.setInputFiles('#file',{name,mimeType,buffer});
    };
    await page.evaluate(()=>{dirty=false});
    await openRecording(rich);
    await page.click('#save');
    assert.match(await page.textContent('#facts'),/Bleibt erhalten2 Wegpunkte, 1 Route/);
    assert.match(await page.textContent('#saveNote'),/Summen und Zusatzdaten ganzer Abschnitte fallen weg/);
    await value('#trackName','Neu');
    const kept=(await download()).bytes;
    assert.deepEqual(await tree(kept),['metadata(name desc author(name) link(text) time)','wpt(ele time name sym)','wpt','rte(name rtept(name))','trk(name cmt desc src link(text) number type extensions(Farbe) trkseg)','extensions(Geraet)']);
    assert.match(kept.toString(),/<metadata><name>Neu<\/name>/);
    assert.doesNotMatch(kept.toString(),/javascript|TrackStats/);
    // A course names no time anywhere.
    await page.click('#save');
    await page.locator('input[value=course]').check();
    const plain=(await download()).bytes;
    assert.deepEqual(await tree(plain),['metadata(name desc author(name) link(text))','wpt(ele name sym)','wpt','rte(name rtept(name))','trk(name cmt desc src link(text) number trkseg)']);
    assert.doesNotMatch(plain.toString(),/<time>/);
    // An earlier start is the start of the whole file.
    await page.evaluate(()=>{magnetic=false;atStart=true;add([49.5535,11.3535])});
    await page.click('#save');
    await page.locator('input[value=activity]').check();
    const earlier=(await download()).bytes.toString();
    assert.equal(/<metadata>.*?<time>([^<]*)/.exec(earlier)[1],/<trkseg>.*?<time>([^<]*)/.exec(earlier)[1]);
    assert.doesNotMatch(earlier,/<metadata>.*07:42:00Z.*<\/metadata>/);
    // Program code in foreign namespaces, under any prefix, does not reach the new file.
    const evil='<extensions xmlns:h="http://www.w3.org/1999/xhtml" xmlns:s="http://www.w3.org/2000/svg"><h:script>alert(1)</h:script><s:svg onload="alert(2)"/><x:a onclick="alert(3)"><h:img src="x"/><x:hr>150</x:hr></x:a><script xmlns="">alert(4)</script></extensions>';
    await page.evaluate(()=>{dirty=false});
    await openRecording(rich.replace(/<extensions><x:TrackPoint.*?<\/extensions>/g,evil).replace('<sym>Water</sym>','<sym>Water</sym>'+evil).replace('<x:Farbe>Rot</x:Farbe>','<h:script xmlns:h="http://www.w3.org/1999/xhtml">alert(5)</h:script>'));
    await page.click('#save');
    assert.match(await page.textContent('#saveNote'),/Programmcode fällt weg/);
    const safe=(await download()).bytes.toString();
    assert.doesNotMatch(safe,/alert|onload|onclick|<\w*:?script|<s:svg|<h:/);
    assert.equal((safe.match(/<x:hr>150<\/x:hr>/g)||[]).length,5);
    // Harmless data under other addresses of the W3C stays, also its attributes.
    const passive='<extensions xmlns:g="http://www.w3.org/2003/01/geo/wgs84_pos#" xmlns:r="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:l="http://www.w3.org/1999/xlink"><g:alt>400</g:alt><r:Description r:about="urn:a" l:href="https://example.org" xml:lang="de">T</r:Description></extensions>';
    await page.evaluate(()=>{dirty=false});
    await openRecording(recordedXml.replace(/<extensions>.*?<\/extensions>/g,passive));
    await page.click('#save');
    assert.doesNotMatch(await page.textContent('#saveNote'),/Programmcode/);
    const calm=(await download()).bytes.toString();
    assert.equal((calm.match(/<g:alt>400<\/g:alt><r:Description r:about="urn:a" l:href="https:\/\/example\.org" xml:lang="de">T</g)||[]).length,4);
    // No namespace at all: one level of extensions, nothing lost.
    const bare=recordedXml.replace(/ xmlns(:x)?="[^"]*"/g,'').replaceAll('x:','').replace('<type>','<link href="https://example.org"><text>T</text></link><type>');
    await page.evaluate(()=>{dirty=false});
    await openRecording(bare);
    await page.click('#save');
    const named=(await download()).bytes;
    assert.deepEqual((await points(named)).map(p=>p.tags),Array(4).fill('ele,time,extensions'));
    assert.deepEqual(await tree(named),['trk(name link(text) type trkseg)']);
    assert.doesNotMatch(named.toString(),/xmlns=""|<extensions[^>]*><extensions/);
    assert.match(named.toString(),/hr[^>]*>140</);
    // GPX 1.0 has its head directly below the root.
    await page.evaluate(()=>{dirty=false});
    await openRecording(recordedXml.replace('version="1.1"','version="1.0"').replace('GPX/1/1','GPX/1/0').replace('<trk>','<name>Morgenlauf</name><author>Test</author><url>https://example.org</url><urlname>Seite</urlname><time>2026-12-26T07:42:00Z</time><wpt lat="49.5" lon="11.3"><name>W</name></wpt><trk>').replace(/<extensions>.*?<\/extensions>/g,''));
    await page.click('#save');
    assert.deepEqual(await tree((await download()).bytes),['metadata(name author(name) link(text) time)','wpt(name)','trk(name type trkseg)']);
    // Encodings: named, wrongly named, with a byte order mark.
    const umlaut=recordedXml.replace('Morgenlauf','Größe Übung');
    for(const [name,bytes] of [['latin1',Buffer.from(umlaut.replace('?>',' encoding="ISO-8859-1"?>'),'latin1')],['falsch benannt',Buffer.from(umlaut.replace('?>',' encoding="UTF-8"?>'),'latin1')],['utf-16',Buffer.from('\ufeff'+umlaut,'utf16le')],['utf-8 mit BOM',Buffer.from('\ufeff'+umlaut)]]){
      await page.evaluate(()=>{dirty=false;reset([])});
      await file(bytes);
      await page.waitForFunction(()=>parts.length===2);
      assert.equal(await page.evaluate(()=>originalText('name')),'Größe Übung',name);
    }
    // Every reason has its own text, and the drawing stays.
    const root=inside=>'<gpx version="1.1" xmlns="'+NS+'">'+inside+'</gpx>';
    const fakeZip=Buffer.alloc(5000000);fakeZip.set(Buffer.from('PK\u0003\u0004'));
    const badLocal=zip([['lauf.gpx',Buffer.from(recordedXml)]]);badLocal.writeUInt16LE(0,2);
    let deepGeo={type:'LineString',coordinates:[[11.35,49.55],[11.351,49.551]]};
    for(let i=0;i<17;i++)deepGeo={type:'GeometryCollection',geometries:[deepGeo]};
    let importCase=0;
    const tooManyFit=fit([[0,{0:['enum',4]}],...Array.from({length:20001},(_,i)=>point([49.55+i*0.000001,11.35],Date.UTC(2026,11,26)+i*1000))]);
    const tooManyGeoJson=JSON.stringify({type:'LineString',coordinates:Array.from({length:20001},(_,i)=>[11.35+i*0.000001,49.55])});
    for(const [xml,text] of [
      [root('<wpt lat="1" lon="1"/>'),/nur Wegpunkte/],[root('<rte><rtept lat="1" lon="1"/></rte>'),/nur eine geplante Route/],
      ['<TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2"/>',/keine Strecke/],['<kml xmlns="http://www.opengis.net/kml/2.2"/>',/KML-Datei enthält keine Linie/],
      [Buffer.concat([Buffer.alloc(8,1),Buffer.from('.FIT'),Buffer.alloc(20)]),/FIT-Datei ist beschädigt/],[Buffer.from('PK\u0003\u0004 usw. und so fort'),/ZIP-Archiv lässt sich nicht lesen/],
      [fakeZip,/ZIP-Archiv lässt sich nicht lesen/],[badLocal,/ZIP-Archiv lässt sich nicht lesen/],
      [zip([['a.fit',Buffer.from('x')],['b.FIT',Buffer.from('x')]]),/mehrere Dateien/],[zip([['liesmich.txt',Buffer.from('x')]]),/keine Datei, die sich öffnen lässt/],[zip([['a.fit',Buffer.from('x')]],{locked:true}),/nicht lesen/],
      ...[true,false].map(store=>[zip([['lauf.gpx',Buffer.from(recordedXml)]],{store,damaged:true}),/ZIP-Archiv lässt sich nicht lesen/]),
      [Buffer.concat([1,2].map(n=>fit([[0,{0:['enum',6]}],point([49+n,11],Date.UTC(2026,11,26)),point([49+n,11.001],Date.UTC(2026,11,26))]))),/mehrere Strecken/],
      [zip([['gross.gpx',Buffer.alloc(6000000,32)]]),/zu groß/],[fit([[20,{253:['uint32',stamp(Date.UTC(2026,11,26))],3:['uint8',120]}]]),/keine Strecke/],
      ['{"type":"FeatureCollection","features":[{"type":"Feature","geometry":{"type":"Point","coordinates":[1,2]}}]}',/keine Linie/],['{"kaputt',/unbekanntes Format/],['[1,2]',/keine Linie/],['{"type":"LineString","coordinates":[[1,null],[1,2]]}',/lässt sich nicht öffnen/],
      [JSON.stringify(deepGeo),/beschädigt/],['{"type":"GeometryCollection","geometries":{}}',/beschädigt/],['{"type":"LineString","coordinates":{}}',/beschädigt/],
      ['<kml xmlns="http://www.opengis.net/kml/2.2">'+'<Placemark><LineString><coordinates>1,2 3,4</coordinates></LineString></Placemark>'.repeat(2)+'</kml>',/mehrere Strecken/],
      ['<!DOCTYPE kml [<!ENTITY a "b">]><kml/>',/lässt sich nicht öffnen/],
      [Buffer.alloc(5000001,32),/zu groß/],['kein XML',/beschädigt/],[root(''),/lässt sich nicht öffnen/],
      [tooManyFit,/höchstens 20\.000/],[tooManyGeoJson,/20\.001 Punkte/],
      [root('<trk><trkseg>'+'<trkpt lat="1" lon="1"/>'.repeat(20001)+'</trkseg></trk>'),/20\.001 Punkte/]
    ]){
      await page.evaluate(()=>{$('hint').textContent=''});
      await file(xml);
      await page.waitForFunction(()=>$('hint').textContent);
      assert.match(await page.textContent('#hint'),text,`Importfall ${importCase}: ${Buffer.isBuffer(xml)?xml.subarray(0,16).toString('hex'):String(xml).slice(0,48)}`);
      importCase++;
      assert.equal(await page.evaluate(()=>parts.length),2);
    }
    // Dropped on the page. The browser must not leave the app.
    const drop=(...names)=>page.evaluate(([xml,names])=>{
      const data=new DataTransfer();names.forEach(n=>data.items.add(new File([xml],n)));
      const fire=type=>{const e=new DragEvent(type,{dataTransfer:data,bubbles:true,cancelable:true});document.querySelector('#map').dispatchEvent(e);return e.defaultPrevented};
      return [fire('dragover'),document.body.className,fire('drop'),document.body.className];
    },[recordedXml,names]);
    await page.evaluate(()=>{dirty=false;reset([])});
    assert.deepEqual(await drop('a.gpx'),[true,'dropping',true,'']);
    await page.waitForFunction(()=>parts.length===2);
    assert.equal(await page.evaluate(()=>originalText('name')),'Morgenlauf');
    await drop('a.gpx','b.gpx');
    assert.match(await page.textContent('#hint'),/nur eine Datei/);
    await page.click('#save');
    assert.deepEqual(await drop('a.gpx'),[true,'',true,'']);
    await page.click('#cancelSave');
  }
  {
    // A06: close gaps inside a recording. Measured points stay, only the gap gets estimated times.
    const pt=([a,b,t])=>'<trkpt lat="'+a+'" lon="'+b+'"><ele>400</ele><time>2026-12-26T'+t+'Z</time></trkpt>';
    const withSegments=(...segments)=>'<gpx version="1.1" creator="Test" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>Lücke</name>'+segments.map(s=>'<trkseg>'+s.map(pt).join('')+'</trkseg>').join('')+'</trk></gpx>';
    const openGaps=async(xml,count)=>{
      await page.evaluate(()=>{dirty=false;reset([])});
      await page.setInputFiles('#file',{name:'luecke.gpx',mimeType:'application/gpx+xml',buffer:Buffer.from(xml)});
      await page.waitForFunction(n=>parts.length===n,count);
    };
    const segmentsOf=bytes=>(bytes.toString().match(/<trkseg[ >]/g)||[]).length;
    const early=[[49.5530,11.3530,'08:10:00'],[49.5540,11.3540,'08:20:00']],late=[[49.5590,11.3650,'08:32:00'],[49.5600,11.3660,'08:35:00']];
    await openGaps(withSegments(early,late),4);
    assert.match(await page.textContent('#hint'),/Eine Lücke gefunden/);
    assert.equal(await page.locator('.gap').count(),1);
    const gapBox=await page.locator('.gap').boundingBox();
    assert(gapBox.height>=44&&gapBox.width>=44);
    // Untouched, the gap is neither length nor added, and the file keeps its two segments.
    assert.equal(await page.evaluate(()=>{const own=[parts[1],parts[3]].reduce((n,p)=>n+lineLength(p.line),0);return $('km').textContent===km(own)&&$('added').hidden}),true);
    await page.click('#save');
    assert.match(await page.textContent('#saveNote'),/Eine Lücke ist noch offen/);
    const untouched=(await download()).bytes;
    assert.equal(segmentsOf(untouched),2);
    assert.deepEqual((await points(untouched)).map(p=>p.time),['08:10:00','08:20:00','08:32:00','08:35:00'].map(t=>'2026-12-26T'+t+'Z'));
    // Along the ways, with the keyboard. Undo opens the gap again.
    await page.locator('.gap').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>parts[2].closes);
    assert.match(await page.textContent('#hint'),/^Lücke geschlossen, 1,\d\d km/);
    assert.equal(await page.locator('.gap').count(),0);
    await page.click('#undo');
    assert.equal(await page.locator('.gap').count(),1);
    await page.click('#redo');
    await page.click('#save');
    assert.match(await page.textContent('#facts'),/Lücke1,\d\d km · \d:\d\d min\/km/);
    const pause=page.locator('#gaps input');
    assert.equal(await pause.count(),1);
    assert.equal(await page.locator('#gaps label').getAttribute('for'),await pause.getAttribute('id'));
    await pause.fill('12:00');
    assert(await page.locator('#download').isDisabled());
    assert.match(await page.textContent('#saveNote'),/länger als die Lücke/);
    await pause.fill('2');
    assert(await page.evaluate(()=>{const d=document.querySelector('#saveDialog'),b=d.getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight+.01&&d.scrollWidth<=d.clientWidth}));
    const closed=(await download()).bytes,all=await points(closed);
    assert.equal(segmentsOf(closed),1);
    assert.deepEqual(all.filter(p=>p.tags==='ele,time').map(p=>p.time.slice(11,19)),['08:10:00','08:20:00','08:22:00','08:32:00','08:35:00']);
    assert.deepEqual(all[2].at,all[1].at);
    const clocks=all.map(p=>Date.parse(p.time));
    assert(clocks.every((t,i)=>!i||t>=clocks[i-1]));
    // Equal pace after the pause: half the way is done after half of the ten minutes.
    assert.equal(await page.evaluate(({at,clocks})=>{
      const along=[0];for(let i=1;i<at.length;i++)along.push(along[i-1]+map.distance(at[i-1],at[i]));
      return at.every((_,i)=>Math.abs(clocks[i]-clocks[0]-600000*along[i]/along.at(-1))<=1);
    },{at:all.slice(2,-1).map(p=>p.at),clocks:clocks.slice(2,-1)}),true);
    // A09: the date of a recording is shown and can be changed. The times of day and everything between them stay.
    {
      await openGaps(withSegments(early,late),4);
      await page.evaluate(()=>closeGap(2));
      await page.click('#save');
      assert.equal(await page.inputValue('#recordedDate'),'2026-12-26');
      const old=await points((await download()).bytes);
      await page.click('#save');
      const shown=await page.textContent('#facts');
      await page.fill('#recordedDate','');
      assert.match(await page.textContent('#saveNote'),/^Trage ein Datum ein/);
      assert(await page.isDisabled('#download'));
      await page.fill('#recordedDate','2014-05-18');
      assert.equal(await page.textContent('#facts'),shown);
      assert.match(await page.textContent('#saveNote'),/Das Datum wird geändert, die Uhrzeiten bleiben/);
      const wanted=await page.evaluate(times=>times.map(t=>{const a=new Date(times[0]),b=new Date(a);b.setFullYear(2014,4,18);return Date.parse(t)+(b-a)}),old.map(p=>p.time));
      const moved=await points((await download()).bytes);
      assert.deepEqual(moved.map(p=>Date.parse(p.time)),wanted);
      assert.deepEqual(moved.map(p=>[p.at,p.tags]),old.map(p=>[p.at,p.tags]));
      // Where the clocks change the times of day cannot all stay. That is said, not hidden.
      const night=recorded=>'<gpx version="1.1" xmlns="http://www.topografix.com/GPX/1/1"><trk><trkseg>'+recorded.map((t,i)=>'<trkpt lat="'+(49.55+i*.001)+'" lon="11.35"><time>'+t+'</time></trkpt>').join('')+'</trkseg></trk></gpx>';
      for(const [times,date,fits] of [[['2026-03-29T00:30:00Z','2026-03-29T01:30:00Z'],'2026-04-01',false],[['2026-04-01T00:30:00Z','2026-04-01T01:30:00Z'],'2026-03-29',false],[['2026-07-01T06:30:00Z','2026-07-01T07:30:00Z'],'2026-01-05',true]]){
        await openRecording(night(times));
        await page.click('#save');
        await page.fill('#recordedDate',date);
        assert.equal(/Uhr umgestellt/.test(await page.textContent('#saveNote')),!fits,date);
        assert.equal(await page.isEnabled('#download'),fits,date);
        assert.equal(await page.getAttribute('#recordedDate','aria-invalid'),fits?'false':'true');
        await page.click('#cancelSave');
        await page.evaluate(()=>{dirty=false;reset([])});
      }
      await openGaps(withSegments(early,late),4);
      await page.evaluate(()=>closeGap(2));
      await page.click('#save');
      await page.fill('#recordedDate','2014-05-18');
      await page.click('#cancelSave');
      // Opened once more the choice is still there. A new file begins with its own date.
      await page.click('#save');
      assert.equal(await page.inputValue('#recordedDate'),'2014-05-18');
      await page.locator('input[value=course]').check();
      assert(await page.isHidden('#recordedDate'));
      await page.click('#cancelSave');
      await openGaps(withSegments(early,late),4);
      await page.click('#save');
      assert.equal(await page.inputValue('#recordedDate'),'2026-12-26');
      await page.click('#cancelSave');
    }
    // A single measured point between two gaps can neither be removed nor lose its time.
    await openGaps(withSegments(early,[[49.5560,11.3600,'08:26:00']],late),5);
    assert.equal(await page.locator('.gap').count(),2);
    await page.evaluate(async()=>{magnetic=false;await closeGap(2);await closeGap(3)});
    assert.equal(await page.evaluate(()=>[2,3].some(removable)),false);
    await page.evaluate(()=>insertAnchor(2,[49.555,11.358]));
    await page.click('#save');
    assert.equal(await page.locator('#gaps input').count(),2);
    assert.match(await page.textContent('#facts'),/Lücke 1.*Lücke 2/);
    assert.deepEqual((await points((await download()).bytes)).filter(p=>p.tags==='ele,time').map(p=>p.time.slice(11,16)),['08:10','08:20','08:26','08:32','08:35']);
    // A rest at one place is no gap, but stays a break between two segments.
    await openGaps(withSegments(early,[[49.55401,11.35401,'08:32:00'],[49.5550,11.3550,'08:40:00']]),4);
    assert.equal(await page.locator('.gap').count(),0);
    await page.click('#save');
    assert(await page.isHidden('#gaps'));
    assert.equal(segmentsOf((await download()).bytes),2);
    // Start and end stay reachable, even as single points beside a rest.
    await openGaps(withSegments([[49.55401,11.35401,'08:05:00']],[[49.5540,11.3540,'08:10:00'],[49.5550,11.3550,'08:15:00'],[49.5540,11.3540,'08:20:00']],[[49.55401,11.35402,'08:30:00']]),4);
    assert.deepEqual([await page.locator('.anchor.start').count(),await page.locator('.anchor.stop').count()],[1,1]);
    await page.locator('.anchor.start').press('Enter');
    assert.equal(await page.evaluate(async()=>{magnetic=false;await add([49.552,11.352]);return JSON.stringify(parts[0].line[0])}),'[49.552,11.352]');
    // A jump inside one segment is offered too. Left alone it is no distance, such as a ride by train. All points stay.
    const dense=(a,b,m)=>Array.from({length:8},(_,i)=>[(a+i*.00003).toFixed(5),b,'08:'+m+':0'+i]);
    await openGaps(withSegments([...dense(49.554,11.354,20),...dense(49.559,11.365,32)]),4);
    assert.equal(await page.locator('.gap').count(),1);
    await page.click('#save');
    assert.match(await page.textContent('#saveNote'),/^Ein GPS-Sprung bleibt wie in deiner Datei\./);
    const jumped=(await download()).bytes;
    assert.deepEqual([segmentsOf(jumped),(await points(jumped)).length],[1,16]);
    assert.equal(await page.evaluate(()=>track.along.at(-1)<50&&$('km').textContent===km(track.along.at(-1))),true);
    // Drawn into halfway, the jump becomes an open gap: the file must not hold a straight line nobody drew.
    await page.evaluate(()=>{magnetic=false;const j=parts.findIndex(p=>p.gap);inGap={other:parts[j].line[1],back:false};return add([49.556,11.358])});
    await page.click('#save');
    await page.locator('input[value=course]').check();
    assert.match(await page.textContent('#saveNote'),/^Eine Lücke ist noch offen/);
    assert.equal(segmentsOf((await download()).bytes),2);
    // Removed again, it is the jump of the file.
    await page.evaluate(()=>removeAnchor(2));
    await page.click('#save');
    await page.locator('input[value=activity]').check();
    assert.equal(segmentsOf((await download()).bytes),1);
    // A07, A08: a gap drawn halfway has no known time. No activity until it is closed, a course is fine.
    for(const [back,name] of [[false,'von vorn'],[true,'von hinten']]){
      await openGaps(withSegments(early,late),4);
      await page.evaluate(back=>{magnetic=false;inGap={other:parts[2].line[back?0:1],back};return add([49.5565,11.3590])},back);
      await page.click('#save');
      await page.locator('input[value=activity]').check();
      assert(await page.isDisabled('#download'),name);
      assert.match(await page.textContent('#saveNote'),/erst zum Teil gezeichnet/);
      assert.equal(await page.locator('#gaps input').count(),0,name);
      assert.equal(await page.evaluate(()=>allTimes()),null);
      // The recorded length does not include what was drawn.
      assert.equal(await page.evaluate(()=>[...document.querySelectorAll('#facts dd')][0].textContent.startsWith(km(lineLength(parts[1].line)+lineLength(parts.at(-1).line))+' km')),true,name);
      await page.locator('input[value=course]').check();
      assert.equal(segmentsOf((await download()).bytes),2);
      // Closed, everything is known again.
      await page.evaluate(()=>closeGap(parts.findIndex(p=>p.gap)));
      await page.click('#save');
      await page.locator('input[value=activity]').check();
      assert.equal(await page.locator('#gaps input').count(),1,name);
      assert.equal(segmentsOf((await download()).bytes),1);
    }
    // A07: the shortest way to close a gap: tap a point beside it, then the button. Straight, also while ways are followed.
    for(const i of [1,2])for(const key of [false,true]){
      await openGaps(withSegments(early,late),4);
      const ends=await page.evaluate(()=>parts[2].line);
      assert(await page.isHidden('#join'));
      await page.evaluate(i=>map.setView(parts[i].line.at(-1),17,{animate:false}),i);
      await page.locator('.anchor').nth(i).click();
      assert(await page.isVisible('#join'));
      assert(await page.evaluate(()=>[...document.querySelectorAll('.point button')].filter(e=>e.offsetWidth).every(e=>{const b=e.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth&&b.height>=44})));
      // White letters on a white button would pass every other check.
      assert.deepEqual(await page.evaluate(()=>{const s=getComputedStyle($('join'));return [s.color,s.backgroundColor]}),['rgb(255, 255, 255)','rgb(32, 36, 47)']);
      if(key)await page.locator('#join').press('Enter');else await page.click('#join');
      assert.deepEqual(await page.evaluate(()=>[magnetic,parts.length,parts[2].line,parts[2].free,parts[2].closes]),[true,4,ends,true,true]);
      assert(await page.isHidden('#join'));
      assert.match(await page.textContent('#hint'),/Lücke gerade verbunden/);
    }
    await page.click('#undo');
    assert.equal(await page.locator('.gap').count(),1);
    // Single recorded points at both ends lie at the gap too, and still are start and finish.
    for(const name of ['start','stop']){
      await openGaps(withSegments([[49.553,11.352,'08:00:00']],[[49.559,11.365,'08:30:00']]),2);
      await page.evaluate(()=>fit());
      await page.locator('.anchor.'+name).press('Enter');
      assert.match(await page.textContent('#hint'),name==='start'?/^Start ausgewählt/:/^Ende ausgewählt/);
      await page.click('#join');
      assert.deepEqual(await page.evaluate(()=>[parts.length,!!parts[1].gap,parts[1].line.length,parts[1].free]),[2,false,2,true],name);
    }
    // The label of a short gap never covers one of its points, whatever the direction.
    for(const [dy,dx] of [[.0004,0],[.0004,.0001],[-.0004,.0002],[0,.0005],[.0001,.0001]]){
      await openGaps(withSegments([[49.553,11.352,'08:00:00'],[49.554,11.354,'08:10:00']],[[49.554+dy,11.354+dx,'08:20:00'],[49.556,11.356,'08:30:00']]),4);
      await page.evaluate(()=>map.setView([49.554,11.354],18,{animate:false}));
      if(!await page.locator('.gap').count())continue;
      assert.deepEqual(await page.evaluate(()=>{
        const l=document.querySelector('.gap').getBoundingClientRect();
        return [...document.querySelectorAll('.anchor')].map(e=>e.getBoundingClientRect()).filter(e=>{const x=(e.left+e.right)/2,y=(e.top+e.bottom)/2;return x>l.left-10&&x<l.right+10&&y>l.top-10&&y<l.bottom+10}).length;
      }),0,dy+' '+dx);
    }
    // A07: draw into a gap from the point before it, then tap the point on the other side.
    await openGaps(withSegments(early,late),4);
    await page.locator('.anchor').nth(1).press('Enter');
    assert.match(await page.textContent('#hint'),/^Setze Punkte bis zum rosa Ring oder wähle „Verbinden“\.$/);
    assert.equal(await page.locator('.anchor.last').count(),1);
    // Two quick taps follow each other. The recording behind the gap stays the end.
    await page.evaluate(()=>Promise.all([add([49.55598,11.3577]),add([49.5562,11.3600])]));
    assert.equal(await page.evaluate(()=>parts.length===6&&parts[2].closes&&parts[3].closes&&parts[4].gap&&parts[2].line[0]===parts[1].line.at(-1)&&parts.at(-1).line.at(-1)[0]===49.56),true);
    assert.equal(await page.locator('.gap').count(),1);
    await page.click('#undo');
    assert.equal(await page.evaluate(()=>[parts.length,activeEnd().gap].join()),'5,3');
    await page.click('#redo');
    const drawn=await page.evaluate(()=>JSON.stringify(parts));
    // Removing a drawn point beside the gap makes the gap larger again.
    await page.evaluate(()=>removeAnchor(3));
    assert.equal(await page.evaluate(()=>parts.length===5&&parts[3].gap&&parts[3].line[0]===parts[2].line.at(-1)),true);
    await page.click('#undo');
    assert.equal(await page.evaluate(()=>JSON.stringify(parts)),drawn);
    await page.locator('.anchor').nth(4).press('Enter');
    await page.waitForFunction(()=>!parts.some(p=>p.gap));
    assert.equal(await page.evaluate(()=>inGap),null);
    await page.click('#save');
    assert.equal(await page.locator('#gaps input').count(),1);
    const joined=(await download()).bytes;
    assert.equal(segmentsOf(joined),1);
    assert.deepEqual((await points(joined)).filter(p=>p.tags==='ele,time').map(p=>p.time.slice(11,16)),['08:10','08:20','08:32','08:35']);
    // From a meadow far from any way straight to the point on the other side, by its marker or by a tap on its place.
    for(const byMarker of [true,false]){
      await openGaps(withSegments(early,late),4);
      await page.locator('.anchor').nth(1).press('Enter');
      const {target,offset}=await page.evaluate(async()=>{
        magnetic=false;await add([49.5556,11.3580]);magnetic=true;render();
        const other=parts[3].line[1];
        await loadWays([[other],[[49.5556,11.3580]]]);
        // The recorded point itself lies on a way here.
        if(snap(other).offset>0)other.splice(0,2,...snap(other).point);
        return {target:other,offset:snap([49.5556,11.3580]).offset};
      });
      assert(offset>30);
      if(byMarker)await page.locator('.anchor').nth(3).press('Enter');
      else await page.evaluate(p=>add(p),target);
      await page.waitForFunction(()=>!parts.some(p=>p.gap),null,{timeout:5000});
      assert.deepEqual(await page.evaluate(()=>[parts[3].free,parts[3].line.length,parts[3].line[1]===parts[4].line[0]]),[true,2,true]);
    }
    // The same backwards from the point behind the gap, freely.
    await openGaps(withSegments(early,late),4);
    await page.locator('.anchor').nth(2).press('Enter');
    await page.evaluate(async()=>{magnetic=false;await add([49.558,11.363])});
    assert.deepEqual(await page.evaluate(()=>[parts[2].gap,parts[3].line,parts[3].line[1]===parts[4].line[0]]),[true,[[49.558,11.363],[49.559,11.365]],true]);
    await page.locator('.anchor').nth(1).press('Enter');
    assert.equal(await page.evaluate(()=>parts.length===5&&!parts.some(p=>p.gap)),true);
    // Several tracks in one file are refused, the drawing stays.
    await page.setInputFiles('#file',{name:'zwei.gpx',mimeType:'application/gpx+xml',buffer:Buffer.from(withSegments(early).replace('</trk>','</trk><trk><trkseg>'+late.map(pt).join('')+'</trkseg></trk>'))});
    await page.waitForFunction(()=>$('hint').textContent.includes('mehrere Tracks'));
    assert.equal(await page.evaluate(()=>parts.length),5);
    // A07: the stop was forgotten and the ride home recorded. Out along a street and back over it, then far away.
    const at=s=>new Date(Date.UTC(2026,11,26,8,0,s)).toISOString().slice(0,19)+'Z';
    const way=[...Array.from({length:21},(_,i)=>[49.55+i*.0002,11.35]),...Array.from({length:11},(_,i)=>[49.554-i*.0002,11.35]),...Array.from({length:10},(_,i)=>[49.552,11.352+i*.002])];
    const run='<gpx version="1.1" creator="Test" xmlns="http://www.topografix.com/GPX/1/1"><trk><trkseg>'+way.map(([a,b],i)=>'<trkpt lat="'+a.toFixed(6)+'" lon="'+b.toFixed(6)+'"><time>'+at(i*10)+'</time></trkpt>').join('')+'</trkseg></trk></gpx>';
    const openRun=async()=>{
      await page.evaluate(()=>{dirty=false;reset([])});
      await page.setInputFiles('#file',{name:'lauf.gpx',mimeType:'application/gpx+xml',buffer:Buffer.from(run)});
      await page.waitForFunction(()=>parts.length===2&&parts[1].line.length===42);
    };
    const saved=async()=>{await page.click('#save');return points((await download()).bytes)};
    await openRun();
    const whole=await page.evaluate(()=>[JSON.stringify(parts),$('km').textContent]);
    await page.locator('.anchor.stop').press('Enter');
    await page.locator('#cut').press('Enter');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'cutAt');
    assert(await page.isHidden('#tools')&&await page.locator('#save').isDisabled()&&await page.locator('#cutDone').isDisabled());
    // With the arrow keys, one recorded point after the other. Nothing changes before it is confirmed.
    await page.keyboard.press('ArrowLeft');
    assert.match(await page.textContent('#hint'),/^Neues Ende um \d\d:06:40\. 0,14 km fallen weg/);
    assert.match(await page.getAttribute('#cutAt','aria-valuetext'),/06:40/);
    assert.equal(await page.evaluate(()=>JSON.stringify(parts)),whole[0]);
    await page.keyboard.press('Escape');
    assert.deepEqual(await page.evaluate(()=>[JSON.stringify(parts),$('km').textContent,cutting,document.activeElement.id]),[...whole,null,'map']);
    // A tap on the street, where the track passes twice, takes the way back: it is closer to the end.
    await page.locator('.anchor.stop').click();
    await page.click('#cut');
    await page.evaluate(()=>place([49.552,11.35]));
    assert.match(await page.textContent('#hint'),/um \d\d:05:10\./);
    // Zoomed out, many points lie close together. The one tapped counts, not a later one beside it.
    assert.deepEqual(await page.evaluate(()=>{
      const old=[map.getCenter(),map.getZoom()];
      map.setView([49.552,11.36],12,{animate:false});
      $('cutAt').value=41;
      place([49.552,11.36]);
      const at=$('cutAt').value,symbols=document.querySelectorAll('.anchor.start,.anchor.stop').length;
      map.setView(...old,{animate:false});
      $('cutAt').value=41;
      place([49.552,11.35]);
      return [at,symbols];
    }),['36',2]);
    await page.evaluate(()=>place([49.6,11.35]));
    assert.match(await page.textContent('#hint'),/näher an die Strecke/);
    assert.equal(await page.evaluate(()=>parts[1].line.length),42);
    await page.click('#cutDone');
    assert.match(await page.textContent('#hint'),/km abgeschnitten\. Rückgängig/);
    const kept=await saved();
    assert.deepEqual([kept.length,kept.at(-1).time,kept[0].time],[32,at(310),at(0)]);
    await page.click('#undo');
    assert.deepEqual(await page.evaluate(()=>[JSON.stringify(parts),$('km').textContent]),whole);
    // The start works the same way. Afterwards the track goes on from there as usual.
    await page.locator('.anchor.start').click();
    await page.click('#cut');
    await page.locator('#cutAt').fill('5');
    await page.click('#cutDone');
    assert.deepEqual(await page.evaluate(()=>[parts[0].line[0],parts[1].line.length,atStart]),[[49.551,11.35],37,true]);
    await page.evaluate(()=>{magnetic=false;return add([49.5505,11.351])});
    const later=await saved();
    // The straight line there is so long that it gets a point in between. Otherwise it would be a gap in the next program.
    assert.deepEqual([later.length,later[2].time],[39,at(50)]);
    // A07: a wrong piece in the middle. A tap on the recording sets the first place, another one the second.
    await openRun();
    const measured=await saved();
    await page.evaluate(()=>place([49.5504,11.35]));
    assert.match(await page.textContent('#hint'),/^Trennstelle gesetzt um \d\d:00:20\./);
    assert(await page.isHidden('#tools')&&await page.locator('#cutDone').isDisabled()&&await page.locator('#save').isDisabled());
    await page.evaluate(()=>place([49.5514,11.35]));
    assert.match(await page.textContent('#hint'),/^Von \d\d:00:20 bis \d\d:01:10, 0,11 km\./);
    assert.equal(await page.evaluate(()=>JSON.stringify(parts)),whole[0]);
    // A third tap moves the nearer place, the sliders do the same. The left one leads from the break to the start, the right one to the finish.
    const sliders=()=>page.evaluate(()=>['cutAt','cutTo'].map(id=>[$(id).min,$(id).value,$(id).max].map(Number)));
    await page.evaluate(()=>place([49.5512,11.35]));
    assert.deepEqual(await sliders(),[[0,2,4],[5,6,41]]);
    await page.locator('#cutAt').fill('0');
    await page.locator('#cutTo').fill('5');
    assert.deepEqual(await sliders(),[[0,0,4],[5,5,41]]);
    // The same while dragging with the mouse, all the way to the other end: it stops at the break.
    await page.locator('#cutTo').fill('20');
    {
      const b=await page.locator('#cutAt').boundingBox(),y=b.y+b.height/2;
      await page.mouse.move(b.x+8,y);await page.mouse.down();
      await page.mouse.move(b.x+b.width/2,y,{steps:4});await page.mouse.move(b.x+b.width-3,y,{steps:4});await page.mouse.up();
      assert.deepEqual(await sliders(),[[0,4,4],[5,20,41]]);
    }
    await page.locator('#cutAt').fill('3');
    await page.locator('#cutTo').fill('6');
    assert.match(await page.getAttribute('#cutTo','aria-valuetext'),/01:00/);
    await page.keyboard.press('Escape');
    assert.deepEqual(await page.evaluate(()=>[JSON.stringify(parts),$('km').textContent,cutting,$('hint').textContent]),[...whole,null,'Nichts geändert.']);
    // After one tap both sliders stand at this place. Either of them sets the other end.
    for(const [id,to,want] of [['cutAt','1',[[0,1,2],[3,3,41]]],['cutTo','9',[[0,2,2],[3,9,41]]]]){
      await page.evaluate(()=>place([49.5504,11.35]));
      assert.deepEqual(await sliders(),[[0,2,2],[3,3,41]]);
      await page.locator('#'+id).fill(to);
      assert.deepEqual(await sliders(),want);
      assert(await page.locator('#cutDone').isEnabled());
      await page.keyboard.press('Escape');
    }
    // Without a tap the left one looks for the first place along the whole track, the right one begins there.
    await page.evaluate(()=>startRange());
    await page.locator('#cutAt').fill('30');
    await page.locator('#cutAt').fill('8');
    assert.deepEqual(await sliders(),[[0,8,40],[9,9,41]]);
    assert(await page.locator('#cutDone').isDisabled());
    await page.locator('#cutTo').fill('12');
    assert.deepEqual(await sliders(),[[0,8,8],[9,12,41]]);
    await page.keyboard.press('Escape');
    // The second place may lie before the first.
    await page.evaluate(()=>{place([49.5514,11.35]);place([49.5504,11.35])});
    await page.click('#cutDone');
    assert.match(await page.textContent('#hint'),/^0,11 km herausgenommen\./);
    assert.equal(await page.locator('.gap').count(),1);
    // Open, the file has a break there and everything else as before.
    const outside=measured.filter((_,i)=>i<=2||i>=7);
    assert.deepEqual(await saved(),outside);
    // The next points draw into the gap. The measured point on the other side closes it.
    await page.evaluate(()=>{magnetic=false;return add([49.5509,11.3506])});
    assert.equal(await page.evaluate(()=>!!inGap&&parts.filter(p=>p.gap).length===1),true);
    // The place to join the recording again stands out, and a tap on it does.
    assert.equal(await page.locator('.anchor.goal').count(),1);
    assert.match(await page.locator('.anchor.goal').getAttribute('aria-label'),/wieder anschließen/);
    await page.locator('.anchor.goal').click();
    await page.waitForFunction(()=>!parts.some(p=>p.gap));
    await page.click('#save');
    assert(await page.locator('input[value=activity]').isChecked());
    const replaced=await points((await download()).bytes);
    assert.deepEqual(replaced.filter(p=>outside.some(o=>o.time===p.time&&String(o.at)===String(p.at))),outside);
    const fresh=replaced.filter(p=>!outside.some(o=>String(o.at)===String(p.at)));
    assert.equal(fresh.length,1);
    assert(fresh[0].time>at(20)&&fresh[0].time<at(70),fresh[0].time);
    for(let n=0;n<3;n++)await page.click('#undo');
    assert.deepEqual(await page.evaluate(()=>[JSON.stringify(parts),$('km').textContent]),whole);
    // PR #60 Codex finding: when the cut-out piece ends right before a short rest (< 20 m), the goal marker must still appear and close the gap.
    {
      const segA=[[49.5500,11.3500,'08:00:00'],[49.5504,11.3500,'08:00:30'],[49.5508,11.3500,'08:01:00'],[49.5512,11.3500,'08:01:30']];
      const segB=[[49.55125,11.3500,'08:02:00'],[49.5520,11.3500,'08:03:00']];
      await openGaps(withSegments(segA,segB),4);
      await page.locator('.anchor.start').click();
      await page.click('#replace');
      await page.locator('#cutAt').fill('1');
      await page.locator('#cutTo').fill('3');
      await page.click('#cutDone');
      assert.equal(await page.evaluate(()=>parts.some(p=>p.rest)),true);
      assert.equal(await page.locator('.anchor.goal').count(),1);
      await page.evaluate(()=>{magnetic=false;return add([49.5506,11.3505])});
      assert.equal(await page.locator('.anchor.goal').count(),1);
      await page.locator('.anchor.goal').press('Enter');
      await page.waitForFunction(()=>!parts.some(p=>p.gap&&!p.rest));
    }
    // Along the ways, with one tap on the gap.
    await page.evaluate(()=>{dirty=false;reset([])});
    // Recorded along a real way, with a wrong corner in the middle.
    const street=await page.evaluate(()=>{const l=route(snap([49.554,11.354]),snap([49.559,11.365]));const k=Math.floor(l.length/2);l.splice(k,0,[l[k][0]+.0006,l[k][1]]);return l});
    const wrong=street[Math.floor((street.length-1)/2)][0];
    await openRecording(withSegments(street.flatMap((p,i)=>{const q=street[i+1]||p,n=Math.max(1,Math.ceil(Math.hypot(q[0]-p[0],(q[1]-p[1])*.65)/.0002));return Array.from({length:n},(_,m)=>[p[0]+(q[0]-p[0])*m/n,p[1]+(q[1]-p[1])*m/n])}).map((p,i)=>[...p,'08:'+String(10+Math.floor(i/60)).padStart(2,'0')+':'+String(i%60).padStart(2,'0')])));
    await page.evaluate(wrong=>{magnetic=true;const l=parts[1].line,k=l.findIndex(p=>Math.abs(p[0]-wrong)<1e-6);startRange();cutting.set=2;setRange(k-5,k+5);showCut()},wrong);
    await page.click('#cutDone');
    await page.locator('.gap').press('Enter');
    await page.waitForFunction(()=>$('hint').textContent.startsWith('Lücke geschlossen'));
    assert.equal(await page.evaluate(wrong=>parts.length===4&&parts[2].closes&&!parts[2].free&&!parts.some(p=>p.line.some(q=>Math.abs(q[0]-wrong)<1e-6)),wrong),true);
    // A07: recorded beside the way, the added piece meets it further on: no step sideways, no way back. That holds at both ends and in a gap.
    {
      const way=await page.evaluate(()=>{const l=route(snap([49.554,11.354]),snap([49.559,11.365])),out=[];for(let i=1;i<l.length;i++){const n=Math.max(1,Math.round(distance(l[i-1],l[i])/8));for(let k=0;k<n;k++)out.push([0,1].map(c=>l[i-1][c]+(l[i][c]-l[i-1][c])*k/n))}return out});
      const beside=way.map(([a,b],i)=>[a+(4+Math.sin(i)*1.5)/111320,b,'08:'+String(10+Math.floor(i/60)).padStart(2,'0')+':'+String(i%60).padStart(2,'0')]);
      const third=Math.floor(way.length/3);
      // The sharpest turn where the new piece leaves the recording, in degrees.
      const turn=()=>page.evaluate(()=>{
        const angle=(a,b,c)=>{const k=scale(b[0]),u=[(b[1]-a[1])*k,(b[0]-a[0])*METER],v=[(c[1]-b[1])*k,(c[0]-b[0])*METER];return Math.acos((u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)))*180/Math.PI};
        return Math.max(...parts.flatMap((p,j)=>{
          if(j<1||p.source||p.line.length<3)return [];
          const line=p.line,own=[];
          if(recorded.has(line[0]))own.push(angle(parts[j-1].line.at(-4),line[0],line[1]),angle(line[0],line[1],line[2]));
          if(recorded.has(line.at(-1)))own.push(angle(line.at(-2),line.at(-1),parts[j+1].line[3]),angle(line.at(-3),line.at(-2),line.at(-1)));
          return own;
        }));
      });
      for(const kind of ['end','start','gap']){
        const xml=kind==='gap'?withSegments(beside.slice(0,third),beside.slice(-third)):withSegments(kind==='end'?beside.slice(0,2*third):beside.slice(third));
        await openGaps(xml,kind==='gap'?4:2);
        const measured=await page.evaluate(()=>JSON.stringify(parts.filter(p=>p.source&&p.line.length>1).map(p=>p.line)));
        await page.evaluate(([kind,goal])=>{magnetic=true;if(kind==='gap')return closeGap(2);atStart=kind==='start';return add(goal)},[kind,kind==='end'?way.at(-1):way[0]]);
        assert.equal(await page.evaluate(()=>parts.some(p=>p.gap)),false,kind);
        assert((await turn())<60,kind+' '+await turn());
        assert.equal(await page.evaluate(()=>JSON.stringify(parts.filter(p=>p.source&&p.line.length>1).map(p=>p.line))),measured);
      }
    }
    // A16: the whole recording on its ways. First a preview, then the change. Times, pulse and heights stay with their points.
    {
      const way=await page.evaluate(()=>{const l=route(snap([49.554,11.354]),snap([49.559,11.365])),out=[];for(let i=1;i<l.length;i++){const n=Math.max(1,Math.round(distance(l[i-1],l[i])/9));for(let k=0;k<n;k++)out.push([0,1].map(c=>l[i-1][c]+(l[i][c]-l[i-1][c])*k/n))}return out});
      const xml='<gpx version="1.1" creator="Test" xmlns="http://www.topografix.com/GPX/1/1" xmlns:t="http://www.garmin.com/xmlschemas/TrackPointExtension/v1"><trk><trkseg>'+way.map(([a,b],i)=>'<trkpt lat="'+(a+Math.sin(i/3)*5/111320)+'" lon="'+(b+Math.cos(i/4)*4/72200)+'"><ele>'+(400+i)+'</ele><time>'+new Date(Date.UTC(2026,11,26,8,0,i*3)).toISOString()+'</time><extensions><t:TrackPointExtension><t:hr>'+(120+i%40)+'</t:hr></t:TrackPointExtension></extensions></trkpt>').join('')+'</trkseg></trk></gpx>';
      const open=async()=>{
        await page.evaluate(()=>{dirty=false;reset([]);magnetic=true});
        await page.setInputFiles('#file',{name:'weg.gpx',mimeType:'application/gpx+xml',buffer:Buffer.from(xml)});
        await page.waitForFunction(()=>parts.length===2);
      };
      await open();
      const before=await page.evaluate(()=>JSON.stringify(parts)),whole=await saved();
      assert(await page.isHidden('#lay'));
      const preview=async()=>{
        await page.locator('.anchor.stop').press('Enter');
        await page.locator('#lay').press('Enter');
        await page.waitForFunction(()=>cutting?.lay);
      };
      await preview();
      assert.match(await page.textContent('#hint'),/^100 % auf Wegen, [\d,]+ (m|km) statt [\d,]+ (m|km)\./);
      assert.deepEqual(await page.evaluate(()=>[$('cutAt').offsetWidth,$('cutTo').offsetWidth,$('save').disabled,$('cutDone').textContent,document.activeElement.id]),[0,0,true,'Übernehmen','cutDone']);
      assert.deepEqual(await checked(),[]);
      // A tap on the map changes nothing now. Both ways out leave everything as it was.
      await page.evaluate(()=>place([49.5555,11.356]));
      await page.keyboard.press('Escape');
      assert.deepEqual(await page.evaluate(()=>[JSON.stringify(parts),cutting,$('hint').textContent]),[before,null,'Nichts geändert.']);
      await preview();
      await page.click('#cutCancel');
      assert.equal(await page.evaluate(()=>JSON.stringify(parts)),before);
      await preview();
      await page.click('#cutDone');
      assert(await page.evaluate(()=>parts.flatMap(p=>p.line).every(p=>snap(p).offset<.1)));
      // A07: laid on the ways nothing is chosen and no end is marked. A tap on the line begins a break, without a keyboard.
      {
        const marked=()=>page.evaluate(()=>[selected,document.querySelectorAll('.anchor.last,.anchor.selected').length,$('unpick').hidden,document.querySelector('.point button:not([hidden])')?.id??null]);
        const tapLine=()=>page.evaluate(()=>{const n=parts.length,l=parts.find(p=>p.source&&p.line.length>1).line;map.fire('click',{latlng:L.latLng(l[l.length>>1])});const r=[!!cutting?.range,parts.length===n];if(cutting)$('cutCancel').click();return r});
        assert.deepEqual(await marked(),[null,0,true,null]);
        assert.deepEqual(await tapLine(),[true,true]);
        for(const end of ['start','stop'])for(const way of ['button','again']){
          const anchor=page.locator('.anchor.'+end);
          await anchor.press('Enter');
          const chosen=await marked();
          assert.deepEqual(chosen.slice(1),[1,false,'unpick'],end);
          assert.deepEqual(await page.evaluate(()=>[$('unpick').offsetWidth,$('unpick').offsetHeight]),[44,44]);
          if(way==='button')await page.click('#unpick');else await anchor.press('Enter');
          assert.deepEqual(await marked(),[null,0,true,null],end+' '+way);
          assert.match(await page.textContent('#hint'),/^Tippe auf die Strecke zum Ersetzen/);
          assert.deepEqual(await tapLine(),[true,true],end+' '+way);
        }
      }
      const laid=await saved(),own=laid.filter(p=>whole.some(q=>q.time===p.time));
      assert.deepEqual(own.map(p=>[p.time,p.tags]),whole.map(p=>[p.time,p.tags]));
      assert(own.every((p,i)=>Math.hypot((p.at[0]-whole[i].at[0])*111320,(p.at[1]-whole[i].at[1])*72200)<12));
      assert(laid.every((p,i)=>!i||p.time>laid[i-1].time));
      // Bends in between: a height, but no pulse. The save dialog finds no gap there.
      assert(laid.length>whole.length&&laid.every(p=>p.tags.includes('ele')));
      await page.click('#save');
      assert.doesNotMatch(await page.textContent('#facts'),/Lücke/);
      await page.click('#cancelSave');
      // It goes on from the new end, and one step back brings the measured line.
      await page.click('#undo');
      assert.equal(await page.evaluate(()=>JSON.stringify(parts)),before);
      // A07: a piece is replaced by a straight line and its end is moved. The old time would mean a sprint there, so it goes.
      await open();
      const paced=await page.evaluate(()=>{
        const line=parts[1].line,from=line[30],to=line[70],next=takeOut(parts,[1,30],[1,70]);
        commitParts(next);
        closeGap(parts.findIndex(p=>p.gap),true);
        const j=parts.findIndex(p=>p.closes);
        return Promise.resolve(moveNow(j,[to[0]+60/111320,to[1]],true)).then(()=>[recorded.get(from).time,distance(from,to),recorded.get(to).time]);
      });
      assert(paced[1]>150);
      const replaced=await saved(),speed=replaced.slice(1).map((p,i)=>Math.hypot((p.at[0]-replaced[i].at[0])*111320,(p.at[1]-replaced[i].at[1])*72200)*1000/(Date.parse(p.time)-Date.parse(replaced[i].time)));
      assert(speed.every(v=>v<8),'Tempo '+Math.max(...speed));
      assert(replaced.every((p,i)=>!i||p.time>replaced[i-1].time));
      assert(!replaced.some(p=>Date.parse(p.time)===paced[2]));
      // Opened again, the straight line is no gap.
      await page.evaluate(()=>{dirty=false;reset([])});
      await page.setInputFiles('#file',{name:'neu.gpx',mimeType:'application/gpx+xml',buffer:Buffer.from('<gpx version="1.1" creator="Test" xmlns="http://www.topografix.com/GPX/1/1"><trk><trkseg>'+replaced.map(p=>'<trkpt lat="'+p.at[0]+'" lon="'+p.at[1]+'"><time>'+p.time+'</time></trkpt>').join('')+'</trkseg></trk></gpx>')});
      await page.waitForFunction(()=>parts.length>1);
      assert.equal(await page.evaluate(()=>parts.filter(p=>p.gap).length),0);
      // A05: pulling at the recorded end draws on along the way. The measured point stays, nothing is asked.
      await open();
      const pull=async(name,to)=>{
        const at=await page.evaluate(([name,to])=>{
          const from=name==='start'?parts[0].line[0]:parts.at(-1).line.at(-1);
          map.setView(from,17,{animate:false});
          const r=map.getContainer().getBoundingClientRect();
          return [from,to].map(p=>{const q=map.latLngToContainerPoint(p);return [q.x+r.x,q.y+r.y]});
        },[name,to]);
        await page.mouse.move(...at[0]);await page.mouse.down();await page.mouse.move(...at[1],{steps:6});await page.mouse.up();
      };
      const drop=await page.evaluate(()=>{const l=route(snap([49.554,11.354]),snap([49.559,11.365]));return l.find(p=>distance(p,l.at(-1))<90)});
      const untouched=await page.evaluate(()=>JSON.stringify(parts));
      await pull('stop',drop);
      await page.waitForFunction(()=>parts.length===3);
      assert(await page.evaluate(()=>!parts[2].free&&!parts[2].source&&!$('ask').open&&parts[2].line[0]===parts[1].line.at(-1)));
      assert.equal(await page.evaluate(()=>JSON.stringify(parts.slice(0,2))),untouched);
      await page.click('#undo');
      // A tap with a trembling hand only selects.
      await pull('stop',await page.evaluate(()=>{const p=parts.at(-1).line.at(-1);return [p[0],p[1]+.00006]}));
      assert.equal(await page.evaluate(()=>JSON.stringify(parts)),untouched);
      // A07: at the start of a file the walk after it tells the way as well, not only at the end.
      await open();
      assert.deepEqual(await page.evaluate(()=>{const real=match,seen=[];match=p=>{seen.push(p.length);return real(p)};try{for(const p of [parts[0].line[0],parts.at(-1).line.at(-1)])leave(p)}finally{match=real}return seen.map(n=>n>5)}),[true,true]);
      // A16: a piece taken out on purpose stays a gap, however close its ends are.
      await page.evaluate(()=>commitParts(takeOut(parts,[1,40],[1,41])));
      assert.deepEqual(await page.evaluate(()=>parts.filter(p=>p.gap).map(p=>p.rest)),[false]);
      await preview();
      await page.click('#cutDone');
      assert.deepEqual(await page.evaluate(()=>parts.filter(p=>p.gap).map(p=>p.rest)),[false]);
      // A gap stays open, its ends move along. Nothing near a way: nothing happens.
      await openGaps(withSegments([[49.5530,11.3530,'08:10:00'],[49.5540,11.3540,'08:20:00']],[[49.5590,11.3650,'08:32:00'],[49.5600,11.3660,'08:35:00']]),4);
      await page.evaluate(()=>{render('',parts.length-1);$('lay').click()});
      await page.waitForFunction(()=>cutting?.lay||/keine passenden/.test($('hint').textContent));
      if(await page.evaluate(()=>!!cutting)){
        await page.click('#cutDone');
        assert(await page.evaluate(()=>parts.filter(p=>p.gap).length===1&&parts.every((p,j)=>!j||p.line[0]===parts[j-1].line.at(-1))));
      }
    }
    // Once an end was chosen, a tap on the recording draws on. That is how the way back over the same street is added.
    await openRun();
    await page.locator('.anchor.stop').click();
    assert(await page.isVisible('#replace'));
    await page.evaluate(()=>{magnetic=false;return place([49.5504,11.35])});
    assert.deepEqual(await page.evaluate(()=>[parts.length,cutting]),[3,null]);
    // Then the button leads there, also with the keyboard. A tap on the start would close the round by now.
    await page.locator('.anchor.recorded:not(.start)').press('Enter');
    await page.locator('#replace').press('Enter');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'cutAt');
    assert(await page.locator('#cutDone').isDisabled());
    await page.keyboard.press('ArrowRight');
    assert(await page.locator('#cutDone').isDisabled());
    await page.locator('#cutTo').press('ArrowRight');
    assert(await page.locator('#cutDone').isEnabled());
    await page.locator('#cutDone').press('Enter');
    assert.equal(await page.evaluate(()=>parts.filter(p=>p.gap).length),1);
    // From the very start to the very end nothing would be left.
    await openRun();
    await page.evaluate(()=>startRange());
    await page.locator('#cutAt').fill('0');
    await page.locator('#cutTo').fill('41');
    assert(await page.locator('#cutDone').isDisabled());
    await page.keyboard.press('Escape');
    // Nothing recorded, nothing changes: a tap on a drawn line still draws on.
    await page.evaluate(async()=>{dirty=false;reset([]);magnetic=false;map.setView([49.55,11.35],16,{animate:false});await add([49.55,11.35]);await add([49.55,11.354]);extending=false;await place([49.55,11.352])});
    assert.deepEqual(await page.evaluate(()=>[parts.length,cutting]),[3,null]);
    await openRun();
    await page.locator('.anchor.start').click();
    await page.click('#cut');
    await page.locator('#cutAt').fill('5');
    await page.click('#cutDone');
    await page.evaluate(()=>{magnetic=false;return add([49.5505,11.351])});
    // Nothing to cut off a drawn end, that one can be removed.
    await page.locator('.anchor.start').click();
    assert(await page.isHidden('#cut')&&await page.isVisible('#remove'));
    // Issue 42: the last point before the gap has no time. The pause still lies there, not at the point before.
    const bare=[49.5555,11.3530];
    await openGaps(withSegments([early[0],bare],late).replace('<time>2026-12-26TundefinedZ</time>',''),4);
    const filled=()=>page.evaluate(()=>{const j=parts.findIndex(p=>p.gap);parts=[...parts.slice(0,j),{line:parts[j].line,free:true,closes:true},...parts.slice(j+1)]});
    await filled();
    await page.click('#save');
    await page.locator('#gaps input').fill('10:00');
    // Without the points in between that a long straight line gets.
    const set=list=>list.filter(p=>[early[0],bare,...late].some(q=>q[0]===p.at[0]&&q[1]===p.at[1])),rested=set(await points((await download()).bytes));
    const minute=p=>(Date.parse(p.time)-Date.parse(rested[0].time))/60000;
    assert.deepEqual([rested.length,rested[1].at,rested[2].at,minute(rested[3])],[5,bare,bare,22]);
    assert(minute(rested[1])<6&&Math.abs(minute(rested[2])-minute(rested[1])-10)<.001,JSON.stringify(rested));
    // Opened again, the pause is still there.
    await page.click('#save');
    assert.equal(await page.inputValue('#gaps input'),'10:00');
    await page.click('#cancelSave');
    // Issue 44: a single point beside a rest is moved away and back. From 20 m on the break is a missing way.
    const alone=[49.5530,11.3530,'08:10:00'],near=[49.553045,11.3530,'08:20:00'],more=[49.5540,11.3530,'08:25:00'];
    for(const [xml,i,g,sign] of [[withSegments([alone],[near,more]),0,1,-1],[withSegments([[49.5520,11.3530,'08:00:00'],alone],[near]),2,2,1]]){
      await openGaps(xml,3);
      const kind=()=>page.evaluate(g=>[parts[g].rest,document.querySelectorAll('.gap').length],g);
      const others=await page.evaluate(g=>JSON.stringify(parts.filter((p,j)=>j&&j!==g)),g);
      const fixed=i?alone[0]:near[0],opened=await page.evaluate(()=>JSON.stringify(parts));
      assert.deepEqual(await kind(),[true,0]);
      for(const [metres,rest] of [[500,false],[19.9,true],[500,false],[20.1,false],[5,true],[500,false]]){
        await page.evaluate(([i,lat])=>moveNow(i,[lat,11.3530]),[i,fixed+sign*metres/111194.93]);
        assert.deepEqual(await kind(),[rest,rest?0:1],i+' '+metres);
      }
      assert.equal(await page.evaluate(g=>JSON.stringify(parts.filter((p,j)=>j&&j!==g)),g),others);
      const moved=await page.evaluate(()=>JSON.stringify(parts));
      await page.click('#undo');
      assert.deepEqual(await kind(),[true,0]);
      await page.click('#redo');
      assert.deepEqual([await page.evaluate(()=>JSON.stringify(parts)),...await kind()],[moved,false,1]);
      for(let n=0;n<6;n++)await page.click('#undo');
      assert.equal(await page.evaluate(()=>JSON.stringify(parts)),opened);
    }
    // Across an open gap: the second part of the recording goes, the first stays whole.
    await openGaps(withSegments(early,late),4);
    await page.locator('.anchor.stop').click();
    await page.click('#cut');
    await page.locator('#cutAt').fill('1');
    await page.click('#cutDone');
    assert.deepEqual(await page.evaluate(()=>[parts.length,parts.some(p=>p.gap)]),[2,false]);
    assert.deepEqual((await saved()).map(p=>p.time.slice(11,16)),['08:10','08:20']);
    // From the start the same. The slider offers no end that would leave the gap hanging.
    await openGaps(withSegments(early,late),4);
    await page.locator('.anchor.start').press('Enter');
    await page.click('#cut');
    assert.equal(await page.evaluate(()=>cutting.spots.length),3);
    await page.locator('#cutAt').fill('1');
    await page.click('#cutDone');
    assert.deepEqual(await page.evaluate(()=>[parts.length,parts.some(p=>p.gap)]),[2,false]);
    assert.deepEqual((await saved()).map(p=>p.time.slice(11,16)),['08:32','08:35']);
    // Two points are the least a track can have.
    await openGaps(withSegments(early),2);
    await page.locator('.anchor.stop').click();
    assert(await page.isHidden('#cut'));
    assert.doesNotMatch(await page.textContent('#hint'),/Kürzen/);
  }
  // A08: a clock time on the wrong side of the recording is a slip, not a whole day.
  await page.evaluate(()=>{dirty=false;reset([])});
  await openRecording(recordedXml.replaceAll('Z</time>','.800Z</time>'));
  await page.evaluate(()=>{magnetic=false;add([49.5555,11.3555]);atStart=true;add([49.5535,11.3535])});
  await page.click('#save');
  for(const [duration,edge,off] of [['#beforeTime','#newStart',1000],['#afterTime','#newEnd',-1000]]){
    const at=n=>page.evaluate(([start,n])=>clock(track.times[start?track.first:track.last]+n),[edge==='#newStart',n]);
    await page.locator(edge).fill(await at(off));
    assert(await page.isDisabled('#download'),edge);
    assert.match(await page.textContent('#saveNote'),edge==='#newStart'?/neue Start liegt nach dem Beginn/:/neue Ende liegt vor dem Ende/);
    assert.equal(await page.inputValue(duration),'');
    await page.locator(edge).fill(await at(off*-60));
    assert.equal(await page.inputValue(duration),'1:00');
    assert(await page.isEnabled('#download'));
    await page.locator(duration).fill('5:00:00');
    assert.match(await page.textContent('#saveNote'),/sehr langsam/);
    await page.locator(duration).fill('1:00');
    assert.doesNotMatch(await page.textContent('#saveNote'),/sehr langsam/);
  }
  assert((await points((await download()).bytes)).every((p,i,all)=>!i||Date.parse(p.time)>Date.parse(all[i-1].time)));
  // The same for a new activity. A real run past midnight stays possible.
  await page.evaluate(()=>{dirty=false;reset([]);magnetic=false;add([49.55,11.35]);add([49.56,11.35])});
  await page.click('#save');
  await page.locator('input[value=activity]').check();
  await page.locator('#startTime').fill('10:30');await page.locator('#endTime').fill('10:20');
  assert(await page.isDisabled('#download'));
  assert.match(await page.textContent('#saveNote'),/Das Ende liegt vor dem Start/);
  await page.locator('#startTime').fill('23:50');
  await page.locator('#endTime').fill('00:20');
  assert(await page.isEnabled('#download'));
  await page.click('#cancelSave');
  // Issue 41: ways that do not arrive hold up only the taps that need them.
  {
    const hang=()=>page.evaluate(()=>{window.realLoad??=loadWays;loadWays=()=>new Promise((done,fail)=>{window.failLoad=fail;window.doneLoad=done});magnetic=true;add([49.7,11.6])});
    const sketch=()=>page.evaluate(()=>{magnetic=false;add([49.55,11.35]);add([49.551,11.35])});
    const settled=async(late=()=>failLoad(Error('spät')))=>{
      const now=()=>page.evaluate(()=>JSON.stringify([parts,$('hint').textContent,waiting]));
      const before=await now();
      await page.evaluate(late);
      await page.waitForTimeout(50);
      assert.equal(await now(),before);
    };
    await page.evaluate(()=>{dirty=false;reset([])});
    await hang();
    assert.equal(await page.evaluate(()=>waiting),1);
    await page.click('#home');await page.click('#startNew');
    await sketch();
    await page.waitForFunction(()=>parts.length===2&&!waiting,null,{timeout:2000});
    await settled();
    await page.click('#save',{timeout:2000});
    assert(await page.isVisible('#saveDialog'));
    await page.click('#cancelSave');
    // Taps on one track keep their order, undo drops what still waits.
    await hang();
    await page.evaluate(()=>{magnetic=false;add([49.552,11.35])});
    assert.deepEqual(await page.evaluate(()=>[parts.length,waiting]),[2,2]);
    await page.click('#undo');
    await page.waitForFunction(()=>!waiting,null,{timeout:2000});
    assert.equal(await page.evaluate(()=>parts.length),1);
    await settled();
    // Changing to free drawing on the same track drops what waits for ways and says so. A late answer changes nothing.
    for(const late of [()=>failLoad(Error('spät')),()=>doneLoad()]){
      await page.evaluate(()=>{dirty=false;reset([])});
      await sketch();
      await hang();
      await page.evaluate(()=>{add([49.71,11.61])});
      assert.deepEqual(await page.evaluate(()=>[parts.length,waiting]),[2,2]);
      await page.click('#free');
      assert.match(await page.textContent('#hint'),/^Letzter Schritt entfällt/);
      await page.evaluate(()=>add([49.552,11.35]));
      await page.waitForFunction(()=>parts.length===3&&!waiting,null,{timeout:2000});
      assert.deepEqual(await page.evaluate(()=>[parts[2].free,parts[2].line]),[true,[[49.551,11.35],[49.552,11.35]]]);
      await settled(late);
      await page.click('#save',{timeout:5000});
      assert(await page.isVisible('#saveDialog'));
      await page.click('#cancelSave');
      await page.click('#undo');
      assert.equal(await page.evaluate(()=>parts.length),2);
      await page.click('#redo');
      assert.deepEqual(await page.evaluate(()=>parts[2].line[1]),[49.552,11.35]);
    }
    // Several taps along ways keep their order.
    await page.evaluate(()=>{dirty=false;reset([])});
    assert.deepEqual(await page.evaluate(async()=>{
      const free=[],order=[];
      loadWays=()=>new Promise(done=>free.push(done));
      const old=addNow;
      addNow=point=>order.push(point[0]);
      for(const lat of [49.7,49.8,49.9])add([lat,11.6]);
      for(let n=0;n<3;n++){while(!free.length)await new Promise(done=>setTimeout(done,5));free.shift()()}
      while(waiting)await queue;
      addNow=old;
      return order;
    }),[49.7,49.8,49.9]);
    await sketch();
    // Another file while the ways are missing, also with a click on save that is still waiting.
    await hang();
    await page.click('#save',{timeout:2000}).catch(()=>{});
    await page.evaluate(()=>{dirty=false});
    await page.setInputFiles('#file',{name:'lauf.gpx',mimeType:'application/gpx+xml',buffer:Buffer.from(recordedXml)});
    await page.waitForFunction(()=>original&&!waiting,null,{timeout:2000});
    await settled();
    assert(await page.isHidden('#saveDialog'));
    await page.click('#save',{timeout:5000});
    assert.equal((await points((await download()).bytes)).length,4);
    await page.evaluate(()=>{loadWays=realLoad});
  }
  // Issue 45: an added way needs time. As a course without times it can always be saved.
  await page.evaluate(()=>{dirty=false;reset([])});
  await openRecording(recordedXml);
  await page.evaluate(()=>{magnetic=false;add([49.5555,11.3555]);atStart=true;add([49.5535,11.3535])});
  await page.click('#save');
  const measured=await page.evaluate(()=>track.times.filter(t=>t!==null).length);
  for(const [duration,end,edge] of [['#afterTime','#newEnd',()=>clock(track.times[track.last])],['#beforeTime','#newStart',()=>clock(track.times[track.first])]])
    for(const [field,zero] of [[duration,'0:00'],[end,await page.evaluate(edge)]]){
      const fine=await page.inputValue(field);
      await page.locator(field).fill(zero);
      assert(await page.isDisabled('#download')&&/Dauer über 0:00/.test(await page.textContent('#saveNote')),field);
      assert.equal(await page.getAttribute(duration,'aria-invalid'),'true');
      await page.locator('input[value=course]').check();
      assert(await page.isEnabled('#download'));
      await page.locator('input[value=activity]').check();
      await page.locator(field).fill(fine);
      assert(await page.isEnabled('#download'),field);
    }
  assert.equal(await page.evaluate(()=>track.times.filter(t=>t!==null).length),measured);
  await page.click('#cancelSave');
  // The same for the shortest way that can be drawn, 0.5 m, at both ends.
  {
    const timed='<gpx version="1.1" creator="Test" xmlns="http://www.topografix.com/GPX/1/1"><trk><trkseg><trkpt lat="49.55" lon="11.35"><time>2026-12-26T08:00:00Z</time></trkpt><trkpt lat="49.555" lon="11.35"><time>2026-12-26T08:10:00Z</time></trkpt></trkseg></trk></gpx>';
    for(const start of [false,true])for(const metres of [.45,.55,.78,.95,1.05]){
      await page.evaluate(()=>{dirty=false;reset([])});
      await openRecording(timed);
      const added=await page.evaluate(([start,metres])=>{magnetic=false;atStart=start;add([start?49.55-metres/111319.49:49.555+metres/111319.49,11.35]);return parts.length===3},[start,metres]);
      assert.equal(added,metres>.5,start+' '+metres);
      await page.click('#save');
      const field=start?'#beforeTime':'#afterTime',edge=start?'#newStart':'#newEnd';
      assert.equal(await page.isVisible(field),added);
      if(added){
        const fine=await page.inputValue(field);
        assert.notEqual(fine,'0:00');
        for(const [id,zero] of [[field,'0:00'],[edge,await page.evaluate(start=>clock(track.times[start?track.first:track.last]),start)]]){
          await page.locator(id).fill(zero);
          assert(await page.isDisabled('#download')&&/Dauer über 0:00/.test(await page.textContent('#saveNote')),id+' '+metres);
        }
        await page.locator('input[value=course]').check();
        assert(await page.isEnabled('#download'));
        await page.locator('input[value=activity]').check();
        await page.locator(field).fill(fine);
      }
      const times=(await points((await download()).bytes)).map(p=>Date.parse(p.time)),known=[Date.UTC(2026,11,26,8),Date.UTC(2026,11,26,8,10)];
      assert.equal(times.length,added?3:2);
      assert(times.every((t,i)=>!i||t>times[i-1])&&known.every(t=>times.includes(t)),JSON.stringify(times));
    }
  }
  // Issue 46: entries belong to one track. They stay until another one begins, and also if the change is called off.
  {
    const entries=()=>page.evaluate(()=>['trackName','date','startTime','endTime','sport'].map(id=>$(id).value).concat(chosen()));
    const draw=lat=>page.evaluate(lat=>{magnetic=false;add([lat,11.35]);add([lat+.01,11.35])},lat);
    const mine=['Lauf A','2026-12-01','07:11','07:51','hiking','activity'];
    await page.evaluate(()=>{dirty=false;reset([])});
    await draw(49.55);
    await page.click('#save');
    const fresh=await entries();
    await page.locator('input[value=activity]').check();
    for(const [i,id] of ['trackName','date','startTime','endTime'].entries())await page.locator('#'+id).fill(mine[i]);
    await page.selectOption('#sport',mine[4]);
    await page.click('#cancelSave');
    await page.click('#save');
    assert.deepEqual(await entries(),mine);
    await page.click('#cancelSave');
    accept=false;await page.click('#newTrack');await answered();accept=true;
    await page.click('#save');
    assert.deepEqual(await entries(),mine);
    await download();
    await page.click('#newTrack');await answered();
    await draw(49.56);
    await page.click('#save');
    assert.deepEqual(await entries(),fresh);
    await page.click('#cancelSave');
  }
  await openRecording(recordedXml);
  // Half a time in a hidden field does not block the course.
  await page.evaluate(()=>reset([{line:[[49.55,11.35]]},{line:[[49.55,11.35],[49.551,11.351]],free:true}]));
  await page.click('#save');
  await page.locator('input[value=activity]').check();
  await value('#startTime','');
  await page.focus('#startTime');
  await page.keyboard.press('1');
  if(engine!=='firefox')assert(await page.evaluate(()=>document.querySelector('#startTime').validity.badInput));
  await page.locator('input[value=course]').check();
  assert.equal((await points((await download()).bytes)).length,2);
  // Times running backwards block only the activity.
  await openRecording(recordedXml.replace('07:43:30','07:40:00'));
  await page.click('#save');
  assert(await page.locator('input[value=course]').isChecked());
  assert(await page.locator('#download').isEnabled());
  await page.locator('input[value=activity]').check();
  assert(await page.locator('#download').isDisabled());
  assert.match(await page.textContent('#saveNote'),/rückwärts/);
  await page.click('#cancelSave');
  await page.evaluate(()=>{dirty=false});
  await page.setInputFiles('#file',{name:'test.gpx',mimeType:'application/gpx+xml',buffer:bytes});
  await page.waitForFunction(km=>document.querySelector('#km').textContent===km&&document.querySelector('#hint').textContent.startsWith('Datei geladen'),km);
  await page.click('#newTrack');await answered();
  await page.click('#free');
  await page.focus('#map');
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(()=>map.distance(map.getCenter(),parts[0].line[0])>10);
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.anchor').count(),2);
  await repairs();
  // Accessibility: the automatic check of the page, with a selected point and with the dialog.
  // The rule blocks foreign code and foreign addresses.
  assert.deepEqual(await page.evaluate(async()=>{
    window.expected=[];
    const script=document.createElement('script');script.textContent='window.foreign=1';document.head.append(script);
    await fetch('https://example.org/').catch(()=>{});
    // A busy browser reports what it blocked a little later.
    for(let n=0;n<100&&expected.length<2;n++)await new Promise(done=>setTimeout(done,20));
    const result=[expected,!!window.foreign];delete window.expected;return result;
  }),[['script-src-elem','connect-src'],false]);
  // A18: on an empty map to the own place or to a named one. Nothing is asked for before a button is tapped.
  {
    const small=page.viewportSize(),shown=()=>page.evaluate(()=>['here','locate','find'].filter(id=>$(id).offsetWidth));
    const at=(point,zoom)=>page.waitForFunction(([p,z])=>map.distance(map.getCenter(),p)<60&&map.getZoom()===z,[point,zoom]);
    const empty=()=>page.evaluate(()=>{dirty=false;reset([]);home();render()});
    // The answer of the browser is simulated: a place with its accuracy, or an error.
    await page.evaluate(()=>{window.asks=0;Object.defineProperty(navigator,'geolocation',{configurable:true,value:{watchPosition(done,failed){asks++;const now=window.gps;window.answer=done;window.trouble=failed;if(now!=='later')setTimeout(()=>now.code?failed(now):done({coords:now}));return asks},clearWatch(id){window.cleared=id}}})});
    await page.evaluate(()=>{render()});
    assert(await page.evaluate(()=>parts.length>0));
    assert.deepEqual(await shown(),[]);
    await empty();
    assert.deepEqual([await shown(),await page.evaluate(()=>asks),searches],[['locate','find'],0,[]]);
    assert.deepEqual(await checked(),[]);
    // Refused, not found, and only roughly known.
    for(const [gps,hint] of [[{code:1},/nicht erlaubt.*„Ort suchen“/],[{code:3},/nicht bestimmen/],[{latitude:49.557,longitude:11.36,accuracy:2500},/nur auf etwa 2,50 km genau/]]){
      await page.evaluate(gps=>{window.gps=gps},gps);
      await page.click('#locate');
      await page.waitForFunction(hint=>new RegExp(hint).test($('hint').textContent),hint.source);
      assert.deepEqual(await shown(),['locate','find']);
    }
    await at([49.557,11.36],14);
    // A rough or missing first answer after the permission needs no second tap. The better one that follows counts.
    for(const first of [{latitude:49.6,longitude:11.4,accuracy:2500},{code:2},{code:3}]){
      await empty();
      await page.evaluate(gps=>{found=null;mark?.remove();showFind();window.gps=gps;window.was=asks},first);
      await page.click('#locate');
      if(first.code)await page.waitForTimeout(100);else await at([49.6,11.4],14);
      assert.deepEqual([await shown(),await page.evaluate(()=>/gesucht/.test($('hint').textContent))],[['locate','find'],!!first.code]);
      await page.evaluate(()=>answer({coords:{latitude:49.554,longitude:11.354,accuracy:20}}));
      await at([49.554,11.354],16);
      assert.deepEqual([await shown(),await page.evaluate(()=>[asks-was,cleared===asks])],[['here','find'],[1,true]]);
    }
    // A map moved by hand after the rough answer stays where it is.
    await empty();
    await page.evaluate(()=>{found=null;mark?.remove();showFind();window.gps={latitude:49.6,longitude:11.4,accuracy:2500}});
    await page.click('#locate');
    await at([49.6,11.4],14);
    await page.evaluate(()=>{map.setView([49.557,11.36],15,{animate:false});answer({coords:{latitude:48,longitude:11,accuracy:5}})});
    await at([49.557,11.36],15);
    assert(await page.evaluate(()=>cleared===asks));
    await empty();
    // Exact enough to begin right there. The first point is on the way beside it.
    await page.evaluate(()=>{window.gps={latitude:49.554,longitude:11.354,accuracy:12}});
    await page.locator('#locate').press('Enter');
    await at([49.554,11.354],16);
    assert.match(await page.textContent('#hint'),/auf etwa 12 m genau/);
    assert.equal(await page.evaluate(()=>document.activeElement.id),'here');
    assert.deepEqual(await shown(),['here','find']);
    assert.equal(await page.locator('.here-spot').count(),1);
    assert.deepEqual(await checked(),[]);
    for(const [w,h] of [[320,256],[320,568],[568,320],[640,400],[812,375],[small.width,small.height]]){
      await page.setViewportSize({width:w,height:h});
      await page.waitForFunction(()=>map.getSize().y===$('map').offsetHeight&&map.getSize().x===$('map').offsetWidth);
      assert.deepEqual(await page.evaluate(()=>{
        const boxes=[...document.querySelectorAll('header button,main button,#hint,.summary,.leaflet-control-attribution')].filter(e=>e.offsetWidth&&!e.closest('.leaflet-control-attribution button')&&e.id!=='profile').map(e=>[e.id||e.className,e.getBoundingClientRect()]),bad=[];
        boxes.forEach(([a,x],i)=>{
          if(x.left<0||x.right>innerWidth+.5||/^(here|locate|find)$/.test(a)&&x.height<43.9)bad.push(a);
          for(const [b,y] of boxes.slice(i+1))if(x.left<y.right-1&&y.left<x.right-1&&x.top<y.bottom-1&&y.top<x.bottom-1)bad.push(a+' × '+b);
        });
        return bad;
      }),[],w+'x'+h);
    }
    await page.click('#here');
    await page.waitForFunction(()=>parts.length===1);
    assert(await page.evaluate(()=>distance(parts[0].line[0],[49.554,11.354])<=30));
    assert.deepEqual([await shown(),await page.locator('.here-spot').count(),await page.evaluate(()=>document.activeElement.id)],[[],0,'map']);
    // An answer that comes after the first point moves nothing.
    await empty();
    await page.evaluate(()=>{window.gps='later'});
    await page.click('#locate');
    await page.evaluate(()=>{magnetic=false;map.setView([49.557,11.36],15,{animate:false});return add([49.557,11.36])});
    await page.evaluate(()=>answer({coords:{latitude:48,longitude:11,accuracy:5}}));
    await at([49.557,11.36],15);
    assert.equal(await page.evaluate(()=>parts.length),1);
    // The search asks only when it is told to, and nothing twice.
    await empty();
    const ask=async(text,answer)=>{places=answer;await page.fill('#findText',text);await page.press('#findText','Enter')};
    const note=text=>page.waitForFunction(text=>$('findNote').textContent===text,text);
    await page.locator('#find').press('Enter');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'findText');
    assert.deepEqual(await page.evaluate(()=>[$('findText').getAttribute('aria-describedby'),$('findText').getAttribute('aria-invalid')]),['findNote findInfo','false']);
    assert.deepEqual(await checked(),[]);
    const town={lat:'49.557',lon:'11.36',name:'Schnaittach',display_name:'Schnaittach, Landkreis Nürnberger Land, Bayern, Deutschland',boundingbox:['49.55','49.565','11.35','11.37']};
    const evil={lat:'49.554',lon:'11.354',name:'<img src=x onerror=alert(1)>',display_name:'<b>x</b>',boundingbox:['49.5539','49.5541','11.3539','11.3541']};
    await ask('ab',[town]);
    await note('Gib mindestens drei Zeichen ein.');
    assert.deepEqual(await checked('#findDialog'),[]);
    assert.deepEqual(await page.evaluate(()=>[$('findText').getAttribute('aria-invalid'),$('findNote').className]),['true','error']);
    await page.click('#findCancel');
    await page.click('#find');
    assert.deepEqual(await page.evaluate(()=>[$('findText').getAttribute('aria-invalid'),$('findNote').textContent,$('findNote').className]),['false','','']);
    assert.equal(searches.length,0);
    // Timed where it is sent. A busy machine may deliver a request late, and the next one would seem too early.
    await page.evaluate(()=>{const real=window.fetch;window.sent=[];window.fetch=(url,...rest)=>{if(String(url).startsWith(PLACES))sent.push(performance.now());return real(url,...rest)}});
    // An older search still under way shows nothing under a newer, too short one.
    await ask('Berlin','langsam');
    await note('Suche läuft …');
    assert.deepEqual(await page.evaluate(()=>[$('findText').getAttribute('aria-invalid'),$('findNote').className]),['false','']);
    await page.waitForTimeout(200);
    await ask('ab','langsam');
    await page.waitForTimeout(1800);
    assert.deepEqual(await page.evaluate(()=>[$('findNote').textContent,$('hits').childElementCount]),['Gib mindestens drei Zeichen ein.',0]);
    searches.length=0;
    await ask('Schnaittach',[town,evil]);
    await note('2 Treffer');
    assert.deepEqual(await checked('#findDialog'),[]);
    assert.deepEqual(searches[0].slice(0,2),['/search',{format:'jsonv2',limit:'5','accept-language':'de',q:'Schnaittach'}]);
    assert.equal(new URL(searches[0][2]).origin+'/',home);
    assert.deepEqual(await page.locator('#hits button').allTextContents(),['Schnaittach Landkreis Nürnberger Land, Bayern, Deutschland','<img src=x onerror=alert(1)> <b>x</b>']);
    assert.equal(await page.locator('#hits img').count(),0);
    assert.deepEqual(await checked(),[]);
    await ask('schnaittach',[town]);
    await note('2 Treffer');
    assert.equal(searches.length,1);
    await ask('Nirgendwo',[]);
    await note('Nichts gefunden. Prüfe die Schreibweise oder nimm den Ort dazu.');
    assert.equal(await page.locator('#findNote').getAttribute('class'),'');
    await ask('Schnaittach Markt','defekt');
    await note('Die Suche antwortet nicht. Versuche es später noch einmal oder verschiebe die Karte.');
    assert.equal(await page.locator('#findNote').getAttribute('class'),'error');
    // A failure is not kept, and there is at least a second between two requests.
    await ask('Schnaittach Markt',[town]);
    await note('1 Treffer');
    assert.equal(await page.locator('#findNote').getAttribute('class'),'');
    assert.equal(searches.length,4);
    const sent=await page.evaluate(()=>window.sent);
    assert(sent.length===5&&sent.every((t,i)=>!i||t-sent[i-1]>=990),sent.map(Math.round).join());
    await page.locator('#hits button').first().press('Enter');
    await page.waitForFunction(()=>!$('findDialog').open&&map.getZoom()>=14&&map.getZoom()<=16&&map.distance(map.getCenter(),[49.557,11.36])<60);
    await page.waitForFunction(()=>document.activeElement.id==='map');
    assert.deepEqual([await page.textContent('#hint'),await shown(),await page.evaluate(()=>document.activeElement.id)],['Schnaittach gefunden. Tippe auf deinen Start.',['locate','find'],'map']);
    // Cancelled: back on the button, the map stays.
    await page.locator('#find').press('Enter');
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.activeElement.id==='find');
    places=null;hosts.delete('nominatim.openstreetmap.org');
    await page.evaluate(()=>{magnetic=true;dirty=false;reset([])});
  }
  // A05: a tap on the start closes a planned round. Undo opens it again, a recording keeps its start for what was forgotten.
  if(own){
    const view=()=>page.evaluate(()=>map.setView([49.5565,11.3595],15,{animate:false}));
    const round=()=>page.evaluate(()=>({n:parts.length,closed:distance(parts[0].line[0],parts.at(-1).line.at(-1))<.5,free:!!parts.at(-1).free,nodes:parts.at(-1).line.length,joined:parts.slice(1).every((p,i)=>distance(parts[i].line.at(-1),p.line[0])<.5)}));
    const start=page.locator('.anchor.start');
    const plan=async()=>{
      await page.evaluate(()=>{dirty=false;reset([])});
      await view();
      const at=await page.evaluate(()=>[[49.554,11.354],[49.559,11.357],[49.557,11.364]].map(p=>snap(p).point));
      for(const [i,p] of at.entries()){
        await page.evaluate(point=>map.setView(point,15,{animate:false}),p);
        await tap(p);
        await page.waitForFunction(n=>parts.length===n&&!waiting,i+1);
      }
    };
    await page.evaluate(()=>loadWays([[[49.554,11.354],[49.559,11.364]]]));
    await plan();
    await page.evaluate(()=>map.fitBounds(L.latLngBounds(parts.flatMap(p=>p.line)),{padding:[50,50],maxZoom:15,animate:false}));
    assert.equal(await start.getAttribute('aria-label'),'Punkt 1 (Start), hier die Runde schließen');
    assert.match(await hint(),/Tipp auf den Start schließt die Runde/);
    const open=await state();
    await start.click();
    await page.waitForFunction(()=>parts.length===4);
    const closed=await round();
    assert.deepEqual([closed.closed,closed.free,closed.joined,closed.nodes>5],[true,false,true,true],JSON.stringify(closed));
    assert.equal(await hint(),'Runde geschlossen.');
    assert.deepEqual(await checked(),[]);
    // Closed once: no second way back. Start and finish are one point now, half and half.
    assert.deepEqual([await page.locator('.anchor').count(),await page.locator('.anchor.loop').count(),await start.getAttribute('aria-label')],[3,1,'Start und Ziel der Runde, auswählen oder verschieben, hier geht es weiter']);
    await page.locator('.anchor.start').press('Enter');
    assert.equal((await round()).n,4);
    assert.match(await hint(),/^Start und Ziel ausgewählt/);
    await page.keyboard.press('Escape');
    // It moves as a whole, the round stays closed.
    const centre=async box=>{const b=await box.boundingBox();return[b.x+b.width/2,b.y+b.height/2]};
    const pull=async(from,to)=>{await page.mouse.move(...from);await page.mouse.down();await page.mouse.move(to[0]+30,to[1]+10,{steps:4});await page.mouse.move(...to,{steps:4});await page.mouse.up()};
    const kept=await state(),spot=()=>page.evaluate(()=>parts[0].line[0].join());
    const old=await spot(),aim=await page.evaluate(()=>{const p=map.latLngToContainerPoint(snap([49.555,11.3555]).point),r=$('map').getBoundingClientRect();return[p.x+r.left,p.y+r.top]});
    await pull(await centre(start),aim);
    await page.waitForFunction(()=>$('hint').textContent==='Start und Ziel verschoben.');
    const moved=await round();
    assert.deepEqual([moved.n,moved.closed,moved.joined,await spot()!==old],[4,true,true,true],JSON.stringify(moved));
    await page.click('#undo');
    assert.equal(await state(),kept);
    // Without this point the round is open again.
    await start.press('Enter');
    await page.click('#remove');
    assert.equal(await state(),open);
    // The finish pulled onto the start snaps in and says so, and the other way round.
    for(const [from,to] of [['.stop','.start'],['.start','.stop']]){
      const [x,y]=await centre(page.locator('.anchor'+to));
      await pull(await centre(page.locator('.anchor'+from)),[x+6,y-5]);
      await page.waitForFunction(()=>$('hint').textContent==='Runde geschlossen.');
      const now=await round();
      assert.deepEqual([now.n,now.closed,now.joined,await page.locator('.anchor.loop').count()],[3,true,true,1],JSON.stringify(now));
      await page.click('#undo');
      assert.equal(await state(),open);
    }
    // The finish being chosen is no obstacle, and "Punkt versetzen" takes the start as a place.
    await page.locator('.anchor.stop').press('Enter');
    assert.match(await start.getAttribute('class'),/closes/);
    await start.click();
    await page.waitForFunction(()=>parts.length===4&&$('hint').textContent==='Runde geschlossen.');
    await page.click('#undo');
    await page.locator('.anchor.stop').press('Enter');
    await page.click('#move');
    await start.click();
    await page.waitForFunction(()=>$('hint').textContent==='Runde geschlossen.');
    assert.deepEqual([(await round()).n,(await round()).closed],[3,true]);
    await page.click('#undo');
    assert.equal(await state(),open);
    await start.click();
    await page.waitForFunction(()=>parts.length===4);
    // Back to the end, where the way goes on.
    await page.locator('.anchor.stop').press('Enter');
    await page.keyboard.press('Escape');
    await page.click('#undo');
    assert.equal(await state(),open);
    // With the keyboard, and freely in a straight line.
    await page.click('#free');
    await start.press('Enter');
    await page.waitForFunction(()=>parts.length===4);
    assert.deepEqual([(await round()).closed,(await round()).free,(await round()).nodes],[true,true,2]);
    await page.click('#undo');
    // While a point in between is chosen, the start is chosen like any point.
    await page.locator('.anchor').nth(1).press('Enter');
    await start.press('Enter');
    assert.match(await hint(),/^Start ausgewählt/);
    assert.equal(await state(),open);
    // Two points are no round yet.
    await page.evaluate(()=>{dirty=false;reset([])});
    await view();
    for(const [i,p] of (await page.evaluate(()=>[[49.554,11.354],[49.559,11.357]].map(p=>snap(p).point))).entries()){await tap(p);await page.waitForFunction(n=>parts.length===n&&!waiting,i+1)}
    await start.click();
    assert.match(await hint(),/^Start ausgewählt/);
    await load([[49.554,11.354],[49.556,11.356],[49.557,11.36]]);
    await start.press('Enter');
    assert.match(await hint(),/^Start ausgewählt/);
    await page.evaluate(()=>{dirty=false;reset([])});
  }
  // A24: arrows along the track, and two lines side by side where it goes back on the same way.
  {
    const view=(at,zoom)=>page.evaluate(([at,zoom])=>map.setView(at,zoom,{animate:false}),[at,zoom]);
    // How far the drawn lines lie beside the way they belong to, in pixels, and to which side of the walk.
    const seen=()=>page.evaluate(()=>{
      const heads=shownTrack.layers.find(l=>l.options.arrows)?.getLatLngs()??[],px=p=>map.latLngToContainerPoint(p);
      return {
        thin:shownTrack.layers.some(l=>!l.options.arrows&&l.options.weight===4.4),
        plain:shownTrack.layers.filter(l=>!l.options.arrows).length,
        heads:heads.map(([h])=>{const [a,tip,b]=h.map(px);return {y:(a.y+b.y)/2,x:tip.x,dx:tip.x-(a.x+b.x)/2,dy:tip.y-(a.y+b.y)/2}})
      };
    });
    const set=lines=>page.evaluate(lines=>{dirty=false;reset([]);commitParts(lines.map((line,i)=>({line,free:true})))},lines);
    const A=[49.555,11.352],B=[49.555,11.366],C=[49.558,11.366],D=[49.558,11.359],E=[49.552,11.359];
    // There and back: two lines, the way east below the way west, each with arrows of its own.
    await view([49.555,11.359],16);
    await set([[A],[A,B],[B,A]]);
    const saved=await page.evaluate(()=>JSON.stringify([parts,trackLength(parts)]));
    const both=await seen(),y=await page.evaluate(p=>map.latLngToContainerPoint(p).y,A);
    const east=both.heads.filter(h=>h.dx>0),west=both.heads.filter(h=>h.dx<0);
    assert(both.thin&&east.length>1&&west.length>1,JSON.stringify(both));
    assert(east.every(h=>h.y>y+2&&h.y<y+4)&&west.every(h=>h.y<y-2&&h.y>y-4),JSON.stringify([y,both.heads]));
    // Another zoom level and a place outside the view are drawn anew, the track itself stays.
    await view(B,18);
    const close=await seen(),at=await page.evaluate(p=>map.latLngToContainerPoint(p).y,A);
    assert(close.heads.length>1&&close.heads.every(h=>Math.abs(Math.abs(h.y-at)-2.9)<1),JSON.stringify([at,close.heads]));
    await view(A,18);
    assert((await seen()).heads.some(h=>h.x>0&&h.x<width));
    assert.equal(await page.evaluate(()=>JSON.stringify([parts,trackLength(parts)])),saved);
    // Of a very long straight piece only what is near the view is looked at, and the arrows keep their distance.
    const far=[49.555,11.26],off=[49.555,11.45];
    await set([[far],[far,off],[off,far]]);
    const long=await seen(),spots=await page.evaluate(()=>{
      const px=shownTrack.list.map(({line})=>line.map(p=>map.project(p,map.getZoom())));
      return sampled(px,shownTrack.view).stretches.flat().length;
    });
    assert(long.thin&&spots>200&&spots<4*(width+900),String(spots));
    const steps=long.heads.filter(h=>h.dx>0).map(h=>h.x).sort((a,b)=>a-b);
    assert(steps.length>3&&steps.slice(1).every((x,i)=>Math.abs(x-steps[i]-55)<5),JSON.stringify(steps));
    // Looking only at the view leaves out what lies outside, and nothing else.
    const same=await page.evaluate(()=>{
      const line=Array.from({length:60},(_,i)=>({x:500+i*37*Math.cos(i),y:500+i*29*Math.sin(i*1.3)}));
      const at=view=>sampled([line],view).stretches.flat().filter(p=>p.x>0&&p.x<900&&p.y>0&&p.y<700).map(p=>p.at).join();
      const all=at(L.bounds([-1e5,-1e5],[1e5,1e5]));
      return [all.split(',').length,all===at(L.bounds([0,0],[900,700]))];
    });
    assert(same[0]>500&&same[1],JSON.stringify(same));
    // A crossing stays one line, and so does the same way walked twice in one direction.
    await view([49.555,11.359],15);
    await set([[A],[A,B],[B,C],[C,D],[D,E]]);
    const cross=await seen();
    assert.deepEqual([cross.thin,cross.plain],[false,8]);
    assert(cross.heads.length>2);
    await set([[A],[A,B],[B,C],[C,A],[A,B]]);
    assert.equal((await seen()).thin,false);
    await page.evaluate(()=>{dirty=false;reset([])});
  }
  // A05: a recording becomes a round as well, once its end is chosen or drawn on. The measured points and their times stay.
  if(own){
    const doc=points=>'<gpx version="1.1" creator="Test" xmlns="http://www.topografix.com/GPX/1/1"><trk><trkseg>'+points.map((p,i)=>'<trkpt lat="'+p[0].toFixed(6)+'" lon="'+p[1].toFixed(6)+'"><time>'+new Date(Date.UTC(2026,11,1,8,0,i*5)).toISOString()+'</time></trkpt>').join('')+'</trkseg></trk></gpx>';
    const open=async points=>{
      await page.evaluate(()=>{dirty=false;reset([])});
      await page.setInputFiles('#file',{name:'runde.gpx',mimeType:'application/gpx+xml',buffer:Buffer.from(doc(points))});
      await page.waitForFunction(()=>parts.some(p=>p.source));
      // Low enough that the bar below never covers the start, whatever the font of the browser.
      await page.evaluate(()=>map.setView([49.5555,11.3595],15,{animate:false}));
    };
    const start=page.locator('.anchor.start'),stop=page.locator('.anchor.stop');
    const now=()=>page.evaluate(()=>({n:parts.length,closed:distance(parts[0].line[0],parts.at(-1).line.at(-1))<.5,free:!!parts.at(-1).free,loops:document.querySelectorAll('.anchor.loop').length,
      own:!recorded.has(parts.at(-1).line.at(-1)),measured:JSON.stringify(parts.filter(p=>p.source).map(p=>p.line.map(q=>[...q,recorded.get(q)?.time])))}));
    const closed=()=>page.waitForFunction(()=>$('hint').textContent==='Runde geschlossen.');
    const centre=async box=>{const b=await box.boundingBox();return[b.x+b.width/2,b.y+b.height/2]};
    const pull=async(from,to)=>{await page.mouse.move(...from);await page.mouse.down();await page.mouse.move(to[0]+30,to[1]+10,{steps:4});await page.mouse.move(...to,{steps:4});await page.mouse.up()};
    await page.evaluate(()=>loadWays([[[49.554,11.354],[49.559,11.364]]]));
    const way=await page.evaluate(()=>{const p=[[49.554,11.354],[49.559,11.357],[49.557,11.364]].map(p=>snap(p).point);const line=[...connect(p[0],p[1]),...connect(p[1],p[2]).slice(1)];
      // As dense as a watch records it, or the long pieces would count as gaps.
      return line.flatMap((q,i)=>{if(!i)return [q];const o=line[i-1],n=Math.ceil(map.distance(o,q)/15);return Array.from({length:n},(_,k)=>[0,1].map(d=>o[d]+(q[d]-o[d])*(k+1)/n))})});
    await open(way);
    const before=await now();
    // At first the start is only chosen, to add what was forgotten there.
    await start.click();
    assert.match(await hint(),/^Start ausgewählt/);
    await page.keyboard.press('Escape');
    // The end chosen, a tap on the start leads back to it.
    await stop.click();
    assert.match(await hint(),/tippe auf den Start, um die Runde zu schließen/);
    assert.match(await start.getAttribute('aria-label'),/hier die Runde schließen/);
    await start.click();await closed();
    const round=await now();
    assert.deepEqual(round,{...before,n:3,closed:true,free:false,loops:1,own:true});
    assert.deepEqual(await checked(),[]);
    // The sign stays on the measured point. Without the last point the round is open again.
    await pull(await centre(start),(await centre(start)).map(v=>v+60));
    await page.waitForFunction(()=>/bleiben hier/.test($('hint').textContent));
    assert.deepEqual([await now(),await page.isHidden('#move'),await page.isHidden('#remove')],[round,true,false]);
    await page.click('#remove');
    assert.deepEqual(await now(),before);
    // Drawn on first, then closed.
    await stop.click();
    await tap(await page.evaluate(()=>snap([49.555,11.362]).point));
    await page.waitForFunction(()=>parts.length===3&&!waiting);
    await start.click();await closed();
    assert.deepEqual(await now(),{...round,n:4});
    // One end pulled onto the other, also without choosing it first. Nobody is asked about moving a measured point.
    for(const [from,to] of [[stop,start],[start,stop]]){
      await open(way);
      const [x,y]=await centre(to);
      await pull(await centre(from),[x+6,y-5]);await closed();
      assert.deepEqual([await now(),await page.evaluate(()=>!!document.querySelector('dialog[open]'))],[round,false]);
    }
    await page.click('#undo');
    assert.equal((await now()).measured,before.measured);
    // Ends measured a few metres apart are joined straight, and a round that was recorded as one keeps both its ends.
    const back=[...way,...way.slice(0,-1).toReversed()];
    await open([...back.slice(0,-1),[way[0][0]+.0001,way[0][1]]]);
    await stop.press('Enter');await start.press('Enter');await closed();
    assert.deepEqual([(await now()).closed,(await now()).free,await page.evaluate(()=>parts.at(-1).line.length)],[true,true,2]);
    // That works without the ways as well.
    const real=await page.evaluateHandle(()=>loadWays);
    await page.evaluate(()=>{loadWays=()=>Promise.reject(Error('Test'))});
    const small=Array.from({length:40},(_,i)=>[49.7+.002*Math.sin(i*Math.PI/20),11.6+.002*Math.cos(i*Math.PI/20)]);
    await open([...small,[49.6999,11.602]]);
    assert(await page.evaluate(()=>missing([[parts.at(-1).line.at(-1),parts[0].line[0]]]).length));
    await stop.press('Enter');await start.press('Enter');await closed();
    assert.deepEqual([(await now()).closed,(await now()).free],[true,true]);
    await page.evaluate(real=>{loadWays=real},real);
    // Ends too far apart for a way can still be joined freely.
    await open(Array.from({length:1300},(_,i)=>[49.55+i*.00027,11.35]));
    await stop.press('Enter');
    assert.doesNotMatch(await start.getAttribute('aria-label'),/Runde schließen/);
    await page.click('#free');
    assert.match(await start.getAttribute('aria-label'),/hier die Runde schließen/);
    await start.press('Enter');await closed();
    assert.deepEqual([(await now()).closed,(await now()).free],[true,true]);
    await page.click('#magnet');
    await open(back);
    assert.deepEqual([(await now()).closed,(await now()).loops,await page.locator('.anchor').count()],[true,0,2]);
    await page.evaluate(()=>{magnetic=true;dirty=false;reset([])});
  }
  // A02: every background can be enlarged to the same level. Images are asked for up to their own last one only.
  assert.deepEqual(await page.evaluate(async()=>{
    await loadBorders();
    const own=[['BY','BB','HE'].map(area=>{const o=aerialLayer(area).options;return [o.minNativeZoom,o.maxNativeZoom,o.maxZoom].join('-')}).join(' '),map.getMaxZoom()],old=[map.getCenter(),map.getZoom()];
    map.setView([49.5565,11.3595],20,{animate:false});
    const at=[map.getZoom(),map.hasLayer(base),!(base instanceof L.TileLayer)||base.options.maxZoom>=20&&base.options.maxNativeZoom===19];
    map.setView(...old,{animate:false});
    return [...own,...at];
  }),['0-18-20 0-19-20 16-19-20',20,20,true,true]);
  // A02: on wide screens the track stands in the header and covers neither name nor buttons, with long numbers as well. Elsewhere it lies on the map.
  {
    const old=page.viewportSize();
    for(const [w,h,inside] of [[1240,700,true],[1600,900,true],[1239,700,false],[1300,620,false],[320,568,false],[667,375,false]])for(const update of [false,true]){
      await page.setViewportSize({width:w,height:h});
      const got=await page.evaluate(update=>{
        dirty=false;reset([]);
        commitParts([{line:[[49.555,11.35]],free:true},{line:[[49.555,11.35],[49.555,11.36]],free:true}]);
        const keep=['km','points','added'].map(id=>[id,$(id).textContent,$(id).hidden]);
        $('km').textContent='188,88';$('points').textContent='188 Punkte';$('added').textContent='davon ergänzt 88,88 km';$('added').hidden=false;$('profile').hidden=false;$('update').hidden=!update;nameFile('Ein sehr langer Dateiname vom Sonntagslauf durch den Wald und wieder zurück.gpx');
        const box=e=>e.getBoundingClientRect(),own=[...document.querySelectorAll('.summary>:not(small)')].filter(e=>e.offsetWidth),head=box(document.querySelector('header'));
        const others=[...document.querySelectorAll('.brand,header>button,header .group,#update,.layers')].filter(e=>e.offsetWidth),apart=(a,b)=>a.right+8<=b.left||a.left>=b.right+8||a.bottom<=b.top||a.top>=b.bottom;
        const touching=own.flatMap(a=>others.filter(b=>!apart(box(a),box(b))).map(b=>[a,b].map(e=>(e.id||e.className)+' '+Object.values(box(e).toJSON()).map(Math.round)).join(' / '))),within=own.every(a=>box(a).top>=head.top&&box(a).bottom<=head.bottom);
        const hit=box($('profile')),reached=document.elementFromPoint(hit.x+hit.width/2,hit.y+hit.height/2)?.closest('button')?.id;
        for(const [id,text,hidden] of keep){$(id).textContent=text;$(id).hidden=hidden}
        $('update').hidden=true;nameFile('');
        return [within,touching,reached,hit.height>=44];
      },update);
      assert.deepEqual(got,[inside,[],'profile',true],[w,h,update].join());
    }
    await page.setViewportSize(old);
    // A06: the name of the opened file stands beside the length. It stays if another file cannot be read, and goes with a new track.
    const xml='<gpx version="1.1" creator="Test" xmlns="http://www.topografix.com/GPX/1/1"><trk><trkseg><trkpt lat="49.555" lon="11.35"/><trkpt lat="49.556" lon="11.351"/></trkseg></trk></gpx>';
    const named=()=>page.evaluate(()=>[$('fileName').textContent,$('fileName').title,!!$('fileName').offsetWidth]),name='Lauf <b>am</b> Bärensee.gpx';
    await page.evaluate(()=>{dirty=false;reset([])});
    assert.deepEqual(await named(),['','',false]);
    await page.setInputFiles('#file',{name,mimeType:'application/gpx+xml',buffer:Buffer.from(xml)});
    await page.waitForFunction(()=>parts.length>1);
    assert.deepEqual(await named(),[name,name,true]);
    // On a phone it leaves after a moment and comes back with a tap on the box. On a wide screen it stays.
    const seen=()=>page.evaluate(()=>[$('fileName').offsetWidth>1,!!document.querySelector('.summary small').offsetWidth]);
    const gone=()=>page.waitForFunction(()=>!document.querySelector('.summary').classList.contains('naming'),null,{timeout:9000});
    await page.setViewportSize({width:375,height:760});
    await page.mouse.move(5,5);
    await page.evaluate(()=>showName());
    assert.deepEqual(await seen(),[true,false]);
    await gone();
    assert.deepEqual(await seen(),[false,true]);
    await page.click('#km');
    assert.deepEqual(await seen(),[true,false]);
    await page.setViewportSize({width:1240,height:700});
    await gone();
    assert.deepEqual(await seen(),[true,false]);
    await page.setViewportSize(old);
    await page.evaluate(()=>showName());
    await page.setInputFiles('#file',{name:'kaputt.gpx',mimeType:'application/gpx+xml',buffer:Buffer.from('<gpx')});
    await page.waitForFunction(()=>!/Datei geladen/.test($('hint').textContent));
    assert.deepEqual(await named(),[name,name,true]);
    await page.evaluate(()=>{dirty=false;reset([])});
    assert.deepEqual(await named(),['','',false]);
  }
  // A10: every format opens again with the same way, gap, times, heights and values, as far as it can hold them.
  {
    const at=s=>new Date(Date.UTC(2026,11,26,22,59,30)+s*1000).toISOString();
    const pt=(lat,s,i)=>'<trkpt lat="'+lat.toFixed(6)+'" lon="11.350001"><ele>'+(350+i/4)+'</ele><time>'+at(s)+'</time><extensions><gpxtpx:TrackPointExtension><gpxtpx:atemp>'+(3+i%2)+'</gpxtpx:atemp><gpxtpx:hr>'+(140+i)+'</gpxtpx:hr><gpxtpx:cad>'+(80+i%3)+'</gpxtpx:cad></gpxtpx:TrackPointExtension><pwr:PowerInWatts>'+(200+i)+'</pwr:PowerInWatts></extensions></trkpt>';
    const part=(from,s)=>'<trkseg>'+Array.from({length:12},(_,i)=>pt(from+i*.0002,s+i*7.5,i)).join('')+'</trkseg>';
    const run='<gpx version="1.1" creator="Test" xmlns="http://www.topografix.com/GPX/1/1" xmlns:gpxtpx="http://www.garmin.com/xmlschemas/TrackPointExtension/v1" xmlns:pwr="http://www.garmin.com/xmlschemas/PowerExtension/v1"><wpt lat="49.55" lon="11.35"><name>Quelle</name></wpt><trk><name>Müßiggang &amp; Söhne &lt;am&gt; Bach</name><type>running</type>'+part(49.55,0)+part(49.556,300)+'</trk></gpx>';
    const open=async(name,buffer)=>{
      await page.evaluate(()=>{dirty=false;reset([]);$('hint').textContent=''});
      await page.setInputFiles('#file',{name,mimeType:'application/octet-stream',buffer});
      await page.waitForFunction(()=>/^Datei geladen/.test($('hint').textContent));
    };
    const state=()=>page.evaluate(()=>parts.map(p=>({gap:!!p.gap,line:p.line.map(q=>{
      const e=recorded.get(q);
      return {at:q.map(v=>+v.toFixed(6)),time:e?.time??null,height:heightOf(e),...Object.fromEntries(Object.keys(SENSORS).map(k=>[k,e?.node?sensor(e.node,k):null]))};
    })})));
    const save=async(format,kind)=>{
      await page.click('#save');
      await page.selectOption('#format',format);
      if(kind)await page.locator('input[value='+kind+']').check();
      const note=await page.textContent('#saveNote'),facts=await page.textContent('#facts');
      return {note,facts,...await download()};
    };
    const near=(back,first)=>{
      // FIT counts whole seconds and fifths of a metre.
      const a=back.flatMap(p=>p.line),b=first.flatMap(p=>p.line);
      assert.equal(a.length,b.length);
      a.forEach((q,i)=>{assert(Math.abs(q.time-b[i].time)<=500&&Math.abs(q.height-b[i].height)<.101);q.time=b[i].time;q.height=b[i].height});
    };
    const readBack=async bytes=>{
      const parser=new (await import('fit-file-parser')).default({force:false,lengthUnit:'m',speedUnit:'m/s',mode:'list'});
      return new Promise((done,failed)=>parser.parse(bytes,(e,data)=>e?failed(Error(e)):done(data)));
    };
    const without=(state,...keys)=>state.map(p=>({...p,line:p.line.map(q=>({...q,...Object.fromEntries(keys.map(k=>[k,null]))}))}));
    await open('lauf.gpx',Buffer.from(run));
    const first=await state();
    assert.deepEqual(first.map(p=>p.gap),[false,false,true,false]);
    assert.equal(first[3].line.at(-1).power,211);
    await page.click('#save');
    assert.equal(await page.inputValue('#format'),'gpx');
    assert.match(await page.textContent('#facts'),/Bleibt erhalten1 Wegpunkt/);
    assert.deepEqual(await checked(),[]);
    await page.click('#cancelSave');
    const sensors=['pulse','steps','power','temperature'];
    for(const [format,lost,says] of [['gpx',[],null],['fit',[],/FIT speichert nicht: 1 Wegpunkt\. Beschreibungen/],['tcx',['temperature'],/TCX speichert nicht: Temperatur, 1 Wegpunkt\. Beschreibungen/],['geojson',sensors,/GeoJSON speichert nicht: Puls, Schrittfrequenz, Leistung, Temperatur, 1 Wegpunkt\./]]){
      await open('lauf.gpx',Buffer.from(run));
      const file=await save(format);
      assert.equal(file.name,'Müßiggang Söhne am Bach.'+format);
      if(says)assert.match(file.note,says);else assert.doesNotMatch(file.note,/speichert nicht/);
      assert.equal(/Bleibt erhalten/.test(file.facts),format==='gpx');
      if(format==='tcx'){
        const text=file.bytes.toString();
        // Order and mandatory fields of the schema.
        assert.match(text,/<Activity Sport="Running"><Id>2026-12-26T22:59:30Z<\/Id><Lap StartTime="2026-12-26T22:59:30Z"><TotalTimeSeconds>165<\/TotalTimeSeconds><DistanceMeters>489\.\d+<\/DistanceMeters><Calories>0<\/Calories><Intensity>Active<\/Intensity><TriggerMethod>Manual<\/TriggerMethod>/);
        assert.match(text,/<Trackpoint><Time>2026-12-26T22:59:37.500Z<\/Time><Position><LatitudeDegrees>49.5502<\/LatitudeDegrees><LongitudeDegrees>11.350001<\/LongitudeDegrees><\/Position><AltitudeMeters>350.25<\/AltitudeMeters><DistanceMeters>22\.\d+<\/DistanceMeters><HeartRateBpm><Value>141<\/Value><\/HeartRateBpm><Extensions><TPX xmlns="http:\/\/www.garmin.com\/xmlschemas\/ActivityExtension\/v2"><RunCadence>81<\/RunCadence><Watts>201<\/Watts><\/TPX><\/Extensions><\/Trackpoint>/);
        assert.equal(text.match(/<Track>/g).length,2);
      }
      if(format==='fit'){
        // Read by a program that was not written here.
        const data=await readBack(file.bytes),[session]=data.sessions,[lap]=data.laps;
        assert.deepEqual([data.file_ids[0].type,data.records.length,data.laps.length,data.sessions.length],['activity',24,1,1]);
        assert.deepEqual([session.sport,session.total_timer_time,session.total_elapsed_time,session.avg_heart_rate,session.max_heart_rate],['running',165,382.5,146,151]);
        assert.deepEqual([lap.total_timer_time,lap.total_elapsed_time,lap.max_heart_rate],[165,382.5,151]);
        assert(Math.abs(session.total_distance-489.26)<.02&&Math.abs(data.records.at(-1).distance-489.26)<.02);
        assert.deepEqual(data.events.map(e=>e.event_type),['start','stop_all','start','stop_all']);
        assert.equal(new Date(session.start_time).toISOString(),'2026-12-26T22:59:30.000Z');
        const {heart_rate,cadence,power,temperature}=data.records[1];
        assert.deepEqual([heart_rate,cadence,power,temperature],[141,81,201,4]);
      }
      await open('zurück.'+format,file.bytes);
      const back=await state();
      if(format==='fit')near(back,first);
      assert.deepEqual(back,without(first,...lost),format);
    }
    // Points on the date line stay, from both sides.
    assert.deepEqual(await page.evaluate(()=>{
      const point=lon=>({lat:-17,lon,height:null,time:null,pulse:null,steps:null,power:null,temperature:null});
      return readFit(toFit({name:'x',sport:'',lines:[[point(-180),point(180),point(-179.9999)]]},false)).points.map(p=>+p.lon.toFixed(4));
    }),[-180,-180,-179.9999]);
    // Without times there is only a course. The choice comes back with the next format.
    for(const format of ['kml','kmz']){
      await open('lauf.gpx',Buffer.from(run));
      await page.click('#save');
      await page.selectOption('#format',format);
      assert(await page.isHidden('#kinds')&&await page.isHidden('#recordedDay'));
      assert.match(await page.textContent('#saveNote'),/ohne Zeiten, Höhen und Sensorwerte\..* speichert nicht: 1 Wegpunkt\./);
      await page.selectOption('#format','tcx');
      assert(await page.isVisible('#kinds')&&await page.locator('input[value=activity]').isChecked());
      await page.click('#cancelSave');
      const file=await save(format);
      assert.equal(file.bytes.subarray(0,2).toString()==='PK',format==='kmz');
      if(format==='kml')assert.doesNotMatch(file.bytes.toString(),/altitudeMode|<when>/);
      await open('zurück.'+format,file.bytes);
      assert.deepEqual(await state(),without(first,...sensors,'time','height'),format);
      await page.click('#save');
      assert.equal(await page.inputValue('#trackName'),'Müßiggang & Söhne <am> Bach');
      await page.click('#cancelSave');
    }
    // A planned course: no times come back, also not those that TCX insists on.
    const line=[[49.55,11.35],[49.552,11.352],[49.554,11.35]];
    for(const format of ['gpx','fit','tcx','kml','kmz','geojson']){
      await page.evaluate(line=>{dirty=false;reset([{line:[line[0]]},{line:line.slice(0,2),free:true},{line:line.slice(1),free:true}])},line);
      await page.click('#save');
      await page.fill('#trackName','Über den Berg & durch das Tal');
      await page.click('#cancelSave');
      const file=await save(format);
      if(format==='fit'){
        assert.match(file.note,/^Für Garmin Connect lieber GPX oder TCX: .* FIT verlangt Zeiten\./);
        const data=await readBack(file.bytes),times=data.records.map(p=>+new Date(p.timestamp));
        assert.equal(data.file_ids[0].type,'course');
        assert(times.length===3&&times.every((t,i)=>!i||t>times[i-1]));
        assert.deepEqual(data.events.map(e=>e.event_type),['start','stop_all']);
      }
      if(format==='tcx'){
        assert.match(file.note,/^TCX verlangt Zeiten\. Eingetragen wird ein gleichmäßiges Tempo von 6:00 min\/km\.$/);
        const text=file.bytes.toString(),name=/<Course><Name>(.*?)<\/Name><Lap><TotalTimeSeconds>([\d.]+)<\/TotalTimeSeconds><DistanceMeters>([\d.]+)<\/DistanceMeters><Intensity>/.exec(text);
        assert.equal(name[1],'Über den Berg &amp;');
        assert(Math.abs(name[2]-name[3]*.36)<.1);
        const times=[...text.matchAll(/<Time>(.*?)<\/Time>/g)].map(m=>Date.parse(m[1]));
        assert(times.length===3&&times.every((t,i)=>!i||t>times[i-1]));
      }
      await open('zurück.'+format,file.bytes);
      const back=await state();
      assert.deepEqual(back.slice(1).flatMap(p=>p.line).map(q=>[q.at,q.time]),line.map(q=>[q,null]),format);
      await page.click('#save');
      assert.equal(await page.inputValue('#trackName'),'Über den Berg & durch das Tal');
      assert(await page.locator('input[value=course]').isChecked());
      await page.click('#cancelSave');
    }
    await page.evaluate(()=>{dirty=false;reset([])});
  }
  // A11: a hint leaves the map after it could be read, but not while it is still needed. Its room stays, so no button moves.
  {
    const faded=yes=>page.waitForFunction(yes=>$('hint').classList.contains('read')===yes,yes);
    await page.evaluate(()=>{hintRest=100;dirty=false;reset([{line:[[49.55,11.35]]},{line:[[49.55,11.35],[49.552,11.352]],free:true},{line:[[49.552,11.352],[49.554,11.35]],free:true}])});
    await faded(true);
    await page.waitForFunction(()=>getComputedStyle($('hint')).visibility==='hidden');
    const text=await page.textContent('#hint'),top=()=>page.evaluate(()=>$('remove').getBoundingClientRect().top);
    await page.evaluate(text=>{render(text)},text);
    await faded(false);
    await page.locator('.anchor').nth(1).click();
    const before=await top();
    await faded(true);
    assert.equal(await top(),before);
    await page.click('#move');
    await page.waitForTimeout(1500);
    await faded(false);
    await page.keyboard.press('Escape');
    await faded(true);
    await page.evaluate(()=>{hintRest=100;$('hint').textContent=''});
    await page.evaluate(async()=>{await openTrack(new File(['kein XML'],'ungueltig.gpx'))});
    await page.waitForFunction(()=>$('hint').dataset.stay==='error'&&/beschädigt/.test($('hint').textContent));
    await page.waitForTimeout(250);
    assert.deepEqual(await page.evaluate(()=>[$('hint').dataset.stay,$('hint').classList.contains('read'),getComputedStyle($('hint')).visibility]),['error',false,'visible']);
    await page.locator('#map').focus();
    await page.keyboard.press('ArrowUp');
    await page.waitForFunction(()=>$('hint').textContent.includes('Mit Eingabe'));
    await faded(true);
    assert.equal(await page.evaluate(()=>$('hint').dataset.stay),undefined);
    await page.evaluate(()=>{hintRest=6000});
  }
  // A19: a newer version says so. Nothing is asked for without an own number, in the background or twice in a minute.
  {
    let online='neu',asked=0;
    await page.route('**/version.json',r=>{asked++;return online?r.fulfill({json:{version:online}}):r.fulfill({status:500,body:'x'})});
    const look=()=>page.evaluate(()=>{lastLook=0;return lookForUpdate()}),shown=()=>page.isVisible('#update');
    await look();
    assert.deepEqual([asked,await shown()],[0,false]);
    await page.evaluate(()=>{ownVersion='alt'});
    await look();
    await page.evaluate(()=>lookForUpdate());
    assert.deepEqual([asked,await shown()],[1,true]);
    assert.deepEqual(await checked('#update'),[]);
    const small=page.viewportSize();
    for(const [w,h] of [[320,256],[320,568],[375,553],[568,320],[812,375],[small.width,small.height]]){
      await page.setViewportSize({width:w,height:h});
      await page.waitForFunction(()=>map.getSize().y===$('map').offsetHeight&&map.getSize().x===$('map').offsetWidth);
      assert.deepEqual(await page.evaluate(()=>{
        const boxes=[...document.querySelectorAll('header button,#update p,#update button,main button,#hint,.summary')].filter(e=>e.offsetWidth&&!e.closest('.leaflet-control-attribution')&&e.id!=='profile'&&!e.matches('.gap,.handle')).map(e=>[e.id||e.className||e.tagName,e.getBoundingClientRect()]),bad=[];
        boxes.forEach(([a,x],i)=>{
          if(x.left<0||x.right>innerWidth+.5)bad.push(a);
          for(const [b,y] of boxes.slice(i+1))if(x.left<y.right-1&&y.left<x.right-1&&x.top<y.bottom-1&&y.top<x.bottom-1)bad.push(a+' × '+b);
        });
        return bad;
      }),[],w+'x'+h);
    }
    // Later: not again for this version, but for the next one.
    await page.click('#updateLater');
    await look();
    assert.equal(await shown(),false);
    online='';
    await look();
    assert.equal(await shown(),false);
    online='neuer';
    await look();
    assert.equal(await shown(),true);
    // An unsaved track is never lost without a question. No keeps everything.
    accept=false;dialogs=[];
    const drawn=await page.evaluate(()=>{dirty=true;return JSON.stringify(parts)});
    await page.click('#updateNow');
    await answered();
    assert.deepEqual(dialogs,['confirm Neue Version laden? Deine Strecke ist noch nicht gespeichert und geht verloren.']);
    assert.deepEqual(await page.evaluate(()=>[JSON.stringify(parts),dirty]),[drawn,true]);
    accept=true;
    // The same version as the own one: the line goes away again.
    online='alt';
    await look();
    assert.equal(await shown(),false);
    await page.evaluate(()=>{ownVersion='';declined='';dirty=false});
    await page.unroute('**/version.json');
  }
  // A15: on a phone the line folds up by itself, the licence stays, and one tap or the keyboard brings it back. On wide screens nothing folds.
  {
    const was=page.viewportSize(),line=()=>page.evaluate(()=>[...credit.querySelectorAll('.choice,.legal a,#fold,a[href*="openstreetmap.org/copyright"]')].filter(e=>e.offsetWidth).map(e=>e.className||e.id||e.textContent));
    const all=['choice','choice','Impressum','Datenschutz'],osm='© OpenStreetMap-Mitwirkende';
    await page.setViewportSize({width:1280,height:800});
    await page.evaluate(()=>{foldAfter=0;lastTouch=0});
    await page.waitForTimeout(2300);
    assert.deepEqual(await line(),[...all,osm]);
    for(const [w,h] of [[320,568],[375,667],[667,375]]){
      await page.evaluate(()=>{foldAfter=1e9;if(folded)foldLine(false)});
      // The view fits the track again, so that no point ends up behind the controls.
      await page.setViewportSize({width:w,height:h});
      await page.evaluate(()=>{map.invalidateSize({debounceMoveend:true});fit()});
      assert.deepEqual(await line(),[...all,osm]);
      // Not while somebody touches the screen, however long that takes, nor right after it.
      const finger=type=>page.evaluate(type=>{document.body.dispatchEvent(new PointerEvent(type,{pointerId:77,bubbles:true}))},type);
      await finger('pointerdown');
      await page.evaluate(()=>{foldAfter=0});
      await page.waitForTimeout(w===320?3300:1200);
      assert.equal(await page.evaluate(()=>folded),false);
      await finger(w===667?'pointercancel':'pointerup');
      // The page itself notes both moments. Looking from outside would be too late on a slow machine.
      await page.waitForFunction(()=>folded);
      assert(await page.evaluate(()=>openSince-lastTouch)>=2000);
      assert.deepEqual(await line(),['fold',osm]);
      // Both heights at the same moment: the credit of the aerial images may arrive in between.
      const [low,high]=await page.evaluate(()=>{const now=credit.offsetHeight;document.body.classList.remove('folded');const open=credit.offsetHeight;document.body.classList.add('folded');return [now,open]});
      // On the narrowest touch screen, two 32 px target rows need 64 px; they still fold below the full line.
      assert(low<=high&&low<=68&&(w>320||low<high),w+'x'+h+' eingeklappt '+low+' offen '+high);
      await page.evaluate(()=>{foldAfter=1e9;credit.scrollIntoView({block:'end'})});
      // Large enough for a finger, and it takes nothing from its neighbours.
      assert(await page.evaluate(()=>{const b=$('fold').getBoundingClientRect(),x=b.left+b.width/2;return b.width>=44&&b.left>=0&&[b.top-13,b.bottom-2].every(y=>document.elementFromPoint(x,y)===$('fold'))}),w+'x'+h);
      assert.deepEqual(await checked(),[]);
      if(w===375)await page.locator('#fold').press('Enter');else await page.click('#fold');
      assert.deepEqual(await line(),[...all,osm]);
      // The keyboard focus moves into the line and keeps it open. Safari gives a clicked button no focus.
      if(w===375){
        assert.equal(await page.evaluate(()=>document.activeElement.dataset.language),'de');
        await page.evaluate(()=>{foldAfter=0;lastTouch=0});
        await page.waitForTimeout(2300);
        assert.equal(await page.evaluate(()=>folded),false);
        await page.evaluate(()=>{foldAfter=1e9;document.activeElement.blur()});
      }
    }
    await page.setViewportSize(was);
  }
  // A01: the help page opens from the info dialog beside the track, in German only. It is complete without a script, and the figures say nothing.
  {
    const track=await page.evaluate(()=>JSON.stringify(parts));
    await page.click('#about');
    assert.deepEqual(await page.evaluate(()=>LANGUAGES.map(l=>{const was=language;language=l;$('aboutDialog').close();$('about').click();const seen=$('helpLink').offsetWidth>0;language=was;return [l,seen]})),[['de',true],['en',false],['fr',false],['it',false]]);
    await page.evaluate(()=>{$('aboutDialog').close();$('about').click()});
    const [help]=await Promise.all([page.waitForEvent('popup'),page.click('#helpLink a')]);
    await help.waitForLoadState();
    const faults=[];help.on('pageerror',e=>faults.push(e.message));
    assert.equal(await help.title(),'Hilfe – MissingMile');
    // First the choice, then one of two ways, and a place to look things up. The address says which one is seen.
    const views=()=>help.evaluate(()=>[...document.querySelectorAll('.view')].filter(e=>e.offsetWidth).map(e=>e.id));
    assert.deepEqual(await views(),['anfang']);
    await help.click('.choice .repair');assert.deepEqual(await views(),['reparieren']);
    await help.click('.cards a[href="#luecke"]');assert.deepEqual(await views(),['reparieren']);
    await help.goBack();await help.goBack();assert.deepEqual(await views(),['anfang']);
    await help.click('.choice .plan');assert.deepEqual(await views(),['planen']);
    await help.click('#planen .other a[href="#nachschlagen"]');assert.deepEqual(await views(),['nachschlagen']);
    for(const width of [320,375,900])for(const view of ['anfang','reparieren','planen','nachschlagen']){
      await help.setViewportSize({width,height:800});
      await help.evaluate(view=>location.hash=view,view);
      assert.deepEqual(await views(),[view]);
      assert.deepEqual(await help.evaluate(()=>{
        const bad=[],box=e=>e.getBoundingClientRect();
        // Text needs room, and no scene is wider than the page.
        for(const e of document.querySelectorAll('.lead,li'))if(e.offsetWidth&&box(e).width<200)bad.push('schmal: '+e.textContent.slice(0,30));
        if(document.documentElement.scrollWidth>innerWidth)bad.push('Breite');
        for(const a of document.querySelectorAll('a[href^="#"]'))if(!document.querySelector(a.getAttribute('href')))bad.push('Ziel '+a.getAttribute('href'));
        for(const e of document.querySelectorAll('.top a,.choice a,.cards a,nav a,.more a,.other a,summary'))if(e.offsetWidth&&box(e).height<44)bad.push('klein: '+e.textContent);
        for(const svg of document.querySelectorAll('[data-items]')){
          if(svg.getAttribute('aria-hidden')!=='true')bad.push('hörbar');
          if(svg.querySelectorAll('g[transform]').length<svg.dataset.items.split(' ').length||/NaN|undefined/.test(svg.innerHTML))bad.push('Figur '+svg.dataset.items);
        }
        return bad;
      }),[],'Hilfe '+width+' '+view);
      if(width===375){
        // The policy of the page forbids foreign scripts, so axe comes in as an expression.
        await help.evaluate(fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8')+';0');
        assert.deepEqual(await help.evaluate(async()=>(await axe.run()).violations.map(v=>v.id)),[],view);
      }
    }
    // The first figure stands still for people who asked for that, and moves for others.
    const drawing=()=>help.evaluate(()=>document.querySelector('.choice [data-items]').innerHTML);
    await help.evaluate(()=>{location.hash='anfang';scrollTo(0,0)});
    await help.emulateMedia({reducedMotion:'reduce'});await help.waitForTimeout(150);
    const still=await drawing();await help.waitForTimeout(300);assert.equal(await drawing(),still);
    await help.emulateMedia({reducedMotion:'no-preference'});
    await help.waitForFunction(was=>document.querySelector('.choice [data-items]').innerHTML!==was,still);
    assert.deepEqual(faults,[]);
    await help.close();
    await page.click('#aboutDialog button');
    assert.equal(await page.evaluate(()=>JSON.stringify(parts)),track);
  }
  // A12: legal notice and privacy open beside the track, name every service, and are usable on every screen.
  for(const name of ['Impressum','Datenschutz']){
    const box=await page.locator('.legal a',{hasText:name}).boundingBox();
    assert(box.height>=24&&box.width>=24,name);
    const [side]=await Promise.all([page.waitForEvent('popup'),page.click('.legal a:text("'+name+'")')]);
    await side.waitForLoadState();
    assert.match(await side.title(),new RegExp('^'+name+' – MissingMile$'));
    assert.match(await side.textContent('main'),/Frank März/);
    // The logo stands above the text on every screen.
    assert(await side.evaluate(()=>{const l=document.querySelector('.logo img'),b=l.getBoundingClientRect();return l.complete&&l.naturalWidth>0&&b.width>=38&&b.left>=0&&b.right<=innerWidth&&b.bottom<=document.querySelector('h1').getBoundingClientRect().top}));
    if(name==='Impressum'){
      for(const file of ['LICENSE','TRADEMARKS.md','LICENSES']){
        const href='../dist/'+file+'.txt';
        assert.equal(await side.locator('a[href="'+href+'"]').count(),4);
        const response=await side.request.get(new URL(href,side.url()).href);
        assert.equal(response.status(),200);
        if(file!=='LICENSES')assert.equal(await response.text(),fs.readFileSync(path.join(__dirname,'..',file),'utf8'));
      }
    }
    if(name==='Datenschutz')for(const host of (await page.getAttribute('meta[http-equiv]','content')).match(/(?<=https:\/\/)[^ ;]+/g))assert.equal((await side.textContent('main')).split(host).length,5,host);
    assert(await side.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&getComputedStyle(document.querySelector('.legal-card')).borderRadius==='0px 0px 12px 12px'));
    // A12: the track runs around every section, in both languages. Figures and signs lie on no text, take no tap, and nobody hears of them. No script is needed.
    const size=side.viewportSize();
    for(const width of [320,375,900])for(const language of ['de','en','fr','it']){
      await side.setViewportSize({width,height:800});
      // A15: a flag shows its language alone and says so, the page stays at the top.
      await side.locator('.flags:visible [lang='+language+']').click();
      assert.deepEqual(await side.evaluate(()=>[[...document.querySelectorAll('.page')].filter(e=>e.offsetWidth).map(e=>e.id),[...document.querySelectorAll('.flags [aria-current]')].filter(e=>e.offsetWidth).map(e=>e.lang),scrollY]),[[language],[language],0]);
      // A12: the boards of the signpost lead to the map and to the other page, are big enough, and no figure stands behind their letters.
      assert.deepEqual(await side.evaluate(()=>{
        const bad=[],shown=[...document.querySelectorAll('.page')].find(e=>e.offsetWidth),links=[...shown.querySelectorAll('header a')];
        const [home,on]=shown.querySelectorAll('.board'),here=location.pathname.includes('impressum')?'impressum':'datenschutz',other=here==='impressum'?'datenschutz':'impressum';
        if(new URL(home.href).pathname!==new URL('..',location.href).pathname||new URL(on.href).pathname!==location.pathname.replace(here,other)||new URL(on.href).hash!==(shown.id==='de'?'':'#'+shown.id))bad.push('Ziel');
        for(const a of links){
          const b=a.getBoundingClientRect(),hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
          if(b.width<48||b.height<48||b.left<0||b.right>innerWidth||!a.contains(hit))bad.push(a.textContent);
          for(const c of links)if(c!==a){const d=c.getBoundingClientRect();if(b.left<d.right-1&&d.left<b.right-1&&b.top<d.bottom-1&&d.top<b.bottom-1)bad.push(a.textContent+' × '+c.textContent)}
        }
        for(const board of [home,on]){
          const range=document.createRange();range.selectNodeContents(board);const t=range.getBoundingClientRect();
          for(const part of shown.querySelectorAll('.scene svg path,.scene svg circle')){const p=part.getBoundingClientRect();if(p.width&&p.left<t.right&&t.left<p.right&&p.top<t.bottom&&t.top<p.bottom)bad.push('Figur hinter '+board.textContent)}
        }
        if([...shown.querySelectorAll('.scene svg')].some(e=>e.getAttribute('aria-hidden')!=='true'))bad.push('hörbar');
        return bad;
      }),[],name+' '+width+' '+language);
      assert.deepEqual(await side.evaluate(()=>{
        const bad=[],cards=[...document.querySelectorAll('.legal-card')].filter(e=>e.offsetWidth);
        if(cards.length!==1||document.scripts.length||document.documentElement.scrollWidth>innerWidth)bad.push('Seite');
        for(const card of cards){
          const legs=[...card.querySelectorAll('.leg')];
          if(legs.length!==card.querySelectorAll('.leg > h2,.leg > h3').length||!legs[0].querySelector('.go')||!legs.at(-1).querySelector('.halt'))bad.push('Strecke');
          const texts=[],walk=document.createTreeWalker(card,NodeFilter.SHOW_TEXT);
          while(walk.nextNode())if(walk.currentNode.data.trim()){const r=document.createRange();r.selectNodeContents(walk.currentNode);texts.push(...r.getClientRects())}
          for(const svg of card.querySelectorAll('svg')){
            if(svg.getAttribute('aria-hidden')!=='true'||getComputedStyle(svg).pointerEvents!=='none')bad.push('hörbar oder im Weg');
            for(const part of svg.querySelectorAll('path,circle')){
              const a=part.getBoundingClientRect();
            if(a.left<0||a.right>innerWidth||texts.some(b=>a.left<b.right&&b.left<a.right&&a.top<b.bottom-3&&b.top+3<a.bottom))bad.push(svg.closest('.leg').querySelector('h2,h3').textContent);
            }
          }
        }
        return bad;
      }),[],name+' '+width);
    }
    // With less motion one drawing stands still, otherwise one after the other.
    const drawings=()=>side.evaluate(()=>[...document.querySelectorAll('.runner .frames')].find(e=>e.getBoundingClientRect().width).getAnimations({subtree:true}).length);
    await side.emulateMedia({reducedMotion:'no-preference'});
    assert.equal(await drawings(),8);
    await side.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await drawings(),0);
    await side.setViewportSize(size);
    await side.evaluate(axe);
    for(const language of ['de','en','fr','it'])for(const colorScheme of ['light','dark']){
      await side.locator('.flags:visible [lang='+language+']').click();
      await side.emulateMedia({colorScheme});
      assert.deepEqual(await side.evaluate(async()=>(await axe.run({rules:{'target-size':{enabled:true}}})).violations.map(v=>v.id)),[]);
    }
    await side.close();
  }
  // A11: points are buttons with a name. The chosen one is marked, the growing end is named.
  {
    await page.evaluate(()=>{dirty=false;reset([{line:[[49.55,11.35]]},{line:[[49.55,11.35],[49.552,11.352]],free:true},{line:[[49.552,11.352],[49.554,11.35]],free:true}])});
    const buttons=()=>page.evaluate(()=>[...document.querySelectorAll('.anchor,.handle')].map(e=>[e.getAttribute('role'),e.ariaLabel,e.ariaPressed]));
    const list=await buttons();
    assert(list.length>=3&&list.every(([role,name])=>role==='button'&&/^Punkt /.test(name)),JSON.stringify(list));
    assert.deepEqual(list.filter(([,name])=>/hier geht es weiter$/.test(name)).map(([,name])=>/Ende/.test(name)),[true]);
    await page.locator('.anchor').nth(1).click();
    assert.deepEqual((await buttons()).filter(b=>b[2]==='true').map(b=>b[1]),['Punkt 2 verschieben']);
    // High contrast of the system: what is chosen still looks different.
    await page.emulateMedia({forcedColors:'active'});
    const look=ids=>page.evaluate(ids=>ids.map(s=>{const c=getComputedStyle(document.querySelector(s));return c.backgroundColor+c.borderColor}),ids);
    let [on,off]=await look(['#tools [aria-pressed=true]','#tools [aria-pressed=false]']);
    assert.notEqual(on,off);
    await page.click('#save');
    [on,off]=await look(['.pick:has(:checked)','.pick:not(:has(:checked))']);
    assert.notEqual(on,off);
    await page.emulateMedia({forcedColors:'none'});
    // Nothing is called wrong before somebody has been there.
    await page.locator('input[value=activity]').check();
    const wrong=()=>page.evaluate(()=>[...document.querySelectorAll('#saveForm [aria-invalid=true]')].map(e=>e.id));
    assert.deepEqual(await wrong(),[]);
    await page.locator('#startTime').fill('08:00');
    await page.locator('#endTime').fill('08:00');
    assert.deepEqual(await wrong(),['startTime','endTime']);
    // Typing the name says nothing new.
    const said=await page.evaluate(()=>{window.said=0;new MutationObserver(()=>said++).observe($('saveNote'),{childList:true,characterData:true,subtree:true})}).then(async()=>{await page.locator('#trackName').pressSequentially('abc');return page.evaluate(()=>said)});
    assert.equal(said,0);
    assert.equal(await page.locator('#saveForm fieldset legend').textContent(),'Speichern als');
    await page.click('#cancelSave');
    await page.evaluate(()=>{dirty=false;reset([])});
  }
  await page.evaluate(axe);
  const accessible=async selector=>assert.deepEqual(await checked(selector),[]);
  await page.evaluate(async()=>{dirty=false;reset([]);magnetic=false;await add([49.55,11.35]);await add([49.551,11.352]);await add([49.552,11.350]);fit()});
  await accessible();
  // The very first point can be selected too, moved and removed.
  await page.evaluate(async()=>{dirty=false;reset([]);magnetic=false;await add([49.55,11.35])});
  await page.locator('.anchor').press('Enter');
  assert(await page.locator('#move').isVisible()&&await page.locator('#remove').isVisible());
  await page.click('#move');
  await page.evaluate(()=>place([49.5505,11.3505]));
  assert.deepEqual(await page.evaluate(()=>parts.map(p=>p.line)),[[[49.5505,11.3505]]]);
  await page.locator('.anchor').press('Enter');
  await page.click('#remove');
  assert.equal(await page.evaluate(()=>parts.length),0);
  await page.evaluate(async()=>{dirty=false;reset([]);magnetic=false;await add([49.55,11.35]);await add([49.551,11.352]);await add([49.552,11.350]);fit()});
  // A point is moved without dragging: by tapping the new place, or with the keyboard alone.
  const focused=()=>page.evaluate(()=>document.activeElement.id);
  await page.locator('.anchor').nth(2).click();
  assert(await page.locator('#move').isVisible());
  await accessible('.dock');
  await page.click('#move');
  assert.equal(await page.getAttribute('#move','aria-pressed'),'true');
  await page.evaluate(()=>map.fire('click',{latlng:L.latLng(49.5525,11.3505)}));
  assert.deepEqual(await page.evaluate(()=>[parts.length,parts[2].line.at(-1),moving]),[3,[49.5525,11.3505],false]);
  await page.locator('.anchor').nth(1).focus();
  await page.keyboard.press('Enter');
  assert.equal(await focused(),'remove');
  await page.keyboard.press('Shift+'+TAB);
  assert.equal(await focused(),'move');
  await page.keyboard.press('Enter');
  assert.equal(await focused(),'map');
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(()=>map.distance(map.getCenter(),parts[1].line.at(-1))>10);
  await page.waitForTimeout(400);
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(()=>parts.length===3&&parts[1].line.at(-1)[1]>11.352&&Math.abs(parts[1].line.at(-1)[0]-49.551)<.0002),true);
  // The focus is never lost, Escape ends the selection.
  assert.equal(await focused(),'map');
  await page.locator('.anchor').nth(2).focus();
  await page.keyboard.press(' ');
  await page.locator('#move').press('Enter');
  await page.keyboard.press('Escape');
  assert.deepEqual([await focused(),await page.isHidden('#move'),await page.evaluate(()=>moving)],['map',true,false]);
  await page.locator('.handle').first().focus();
  await page.keyboard.press('Enter');
  assert.deepEqual([await focused(),await page.evaluate(()=>parts.length)],['map',4]);
  // A point outside the view comes into it once it is reached with the Tab key.
  await page.evaluate(()=>map.setView([49.6,11.4],16,{animate:false}));
  await page.focus('#map');
  await page.keyboard.press(''+TAB);
  assert.equal(await page.evaluate(()=>document.activeElement.classList.contains('anchor')&&map.getBounds().contains(parts[0].line[0])),true);
  await openRecording(recordedXml);
  await page.locator('.anchor.stop').click();
  await page.click('#cut');
  await accessible('.dock');
  await page.evaluate(()=>{render('',parts.length-1);$('replace').onclick()});
  await accessible('.dock');
  await page.keyboard.press('Escape');
  // With the keyboard: Safari does not give a button the focus on a click.
  await page.focus('#save');
  await page.keyboard.press('Enter');
  await page.locator('input[value=activity]').check();
  await accessible();
  await page.keyboard.press('Escape');
  assert.equal(await focused(),'save');
  // A06: a FIT file from a watch, also inside the ZIP archive of Garmin Connect. Stopped and carried on elsewhere: a gap.
  {
    const t=Date.UTC(2026,11,26,8),at=[[49.554,11.354],[49.5541,11.3541],[49.5542,11.3542],[49.55421,11.35421],[49.5550,11.3560],[49.5551,11.3561]];
    const watch=fit([[0,{0:['enum',4]}],timer(t,0),point(at[0],t),point(at[1],t+10000),point(at[2],t+20000),timer(t+21000,4),timer(t+50000,0),point(at[3],t+51000),timer(t+52000,1),timer(t+200000,0),point(at[4],t+201000),point(at[5],t+211000,{pulse:null}),[18,{5:['enum',1]}]]);
    let kept;
    for(const [name,buffer] of [['lauf.fit',watch],['1234.zip',zip([['__MACOSX/._1234_ACTIVITY.fit',Buffer.from('x')],['1234_ACTIVITY.fit',watch]])],['1234.zip',zip([['1234_ACTIVITY.fit',watch]],{store:true})]]){
      await page.evaluate(()=>{dirty=false;reset([])});
      await page.setInputFiles('#file',{name,mimeType:'application/octet-stream',buffer});
      await page.waitForFunction(()=>parts.length>1);
      assert.deepEqual(await page.evaluate(()=>[parts.map(p=>p.gap?'Lücke':p.line.length),$('hint').textContent.includes('Eine Lücke')]),[[1,4,'Lücke',2],true]);
      await page.click('#save');
      assert(await page.locator('input[value=activity]').isChecked());
      assert.match(await page.textContent('#facts')+await page.textContent('#saveNote'),/Runden und weitere Werte fallen weg/);
      const file=(await download()).bytes,list=await points(file);
      assert.deepEqual(list.map(p=>(Date.parse(p.time)-t)/1000),[0,10,20,51,201,211]);
      assert(list.every((p,i)=>Math.abs(p.at[0]-at[i][0])<1e-6&&Math.abs(p.at[1]-at[i][1])<1e-6));
      const xml=file.toString();
      assert.match(xml,/<type>running<\/type>/);
      assert.match(xml,/<ele>400\.4<\/ele><time>2026-12-26T08:00:00Z<\/time><extensions><gpxtpx:TrackPointExtension><gpxtpx:atemp>-3<\/gpxtpx:atemp><gpxtpx:hr>140<\/gpxtpx:hr><gpxtpx:cad>84<\/gpxtpx:cad><\/gpxtpx:TrackPointExtension>/);
      assert.equal(xml.match(/<gpxtpx:hr>/g).length,5);
      assert.equal(xml.match(/PowerInWatts[^>]*>250</g).length,6);
      if(kept)assert.equal(xml,kept);
      kept=xml;
    }
    // The saved file opens again just the same.
    await page.evaluate(()=>{dirty=false;reset([])});
    await page.setInputFiles('#file',{name:'neu.gpx',mimeType:'application/gpx+xml',buffer:Buffer.from(kept)});
    await page.waitForFunction(()=>parts.length===4);
    // A planned course has no times of its own.
    await page.evaluate(()=>{dirty=false;reset([])});
    await page.setInputFiles('#file',{name:'plan.fit',mimeType:'application/octet-stream',buffer:fit([[0,{0:['enum',6]}],[31,{5:['string','Feierabendrunde']}],...at.slice(0,3).map((p,i)=>point(p,t+i*1000))])});
    await page.waitForFunction(()=>parts.length===2);
    await page.click('#save');
    assert.deepEqual([await page.locator('input[value=course]').isChecked(),await page.inputValue('#trackName')],[true,'Feierabendrunde']);
    await page.click('#cancelSave');
    await page.evaluate(()=>{dirty=false});
  }
  // A06: the other formats lead to the same track, with what each of them can hold.
  {
    const at=[[49.554,11.354],[49.5541,11.3541],[49.5542,11.3542],[49.5550,11.3560],[49.5551,11.3561]],time=i=>'2026-12-26T08:0'+i+':00Z',lonLat=([a,b],h)=>[b,a,h];
    const tp=(p,i)=>'<Trackpoint><Time>'+time(i)+'</Time>'+(p?'<Position><LatitudeDegrees>'+p[0]+'</LatitudeDegrees><LongitudeDegrees>'+p[1]+'</LongitudeDegrees></Position><AltitudeMeters>'+(400+i)+'</AltitudeMeters>':'')+'<HeartRateBpm><Value>'+(140+i)+'</Value></HeartRateBpm><Extensions><x:TPX xmlns:x="http://www.garmin.com/xmlschemas/ActivityExtension/v2"><x:RunCadence>84</x:RunCadence><x:Watts>250</x:Watts></x:TPX></Extensions></Trackpoint>';
    const tcx='<TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2"><Activities><Activity Sport="Running"><Id>1</Id><Lap><Track>'+tp(at[0],0)+tp(null,1)+'</Track></Lap><Lap><Track>'+tp(at[1],1)+tp(at[2],2)+'</Track><Track>'+tp(at[3],3)+tp(at[4],4)+'</Track></Lap></Activity></Activities></TrainingCenterDatabase>';
    const kml=inside=>'<?xml version="1.0"?><kml xmlns="http://www.opengis.net/kml/2.2" xmlns:gx="http://www.google.com/kml/ext/2.2"><Document><Placemark><name>Ort</name><Point><coordinates>11,49</coordinates></Point></Placemark><Placemark><name>Größe &amp; Runde</name>'+inside+'</Placemark></Document></kml>';
    const line=kml('<MultiGeometry>'+[at.slice(0,3),at.slice(3)].map(l=>'<LineString><coordinates>\n '+l.map(p=>lonLat(p,0).join(',')).join('\n ')+' </coordinates></LineString>').join('')+'</MultiGeometry>');
    const timed=kml('<gx:MultiTrack>'+[[0,3],[3,5]].map(([a,b])=>'<gx:Track>'+at.slice(a,b).map((_,i)=>'<when>'+time(a+i)+'</when>').join('')+at.slice(a,b).map((p,i)=>'<gx:coord>'+lonLat(p,400+a+i).join(' ')+'</gx:coord>').join('')+'</gx:Track>').join('')+'</gx:MultiTrack>');
    // A track before a line, with heights above the ground.
    const track=(a,b,mode)=>'<gx:Track>'+mode+at.slice(a,b).map((_,i)=>'<when>'+time(a+i)+'</when>').join('')+at.slice(a,b).map((p,i)=>'<gx:coord>'+lonLat(p,10+i).join(' ')+'</gx:coord>').join('')+'</gx:Track>';
    const mixed=mode=>kml('<MultiGeometry>'+track(0,3,mode)+'<LineString>'+mode+'<coordinates>'+at.slice(3).map(p=>lonLat(p,20).join(',')).join(' ')+'</coordinates></LineString></MultiGeometry>');
    for(const [mode,heights] of [['<altitudeMode>relativeToGround</altitudeMode>',0],['<gx:altitudeMode>relativeToSeaFloor</gx:altitudeMode>',0],['<altitudeMode>clampToGround</altitudeMode>',0],['<gx:altitudeMode>clampToSeaFloor</gx:altitudeMode>',0],['<altitudeMode>absolute</altitudeMode>',5],['',5]]){
      await page.evaluate(()=>{dirty=false;reset([])});
      await page.setInputFiles('#file',{name:'gemischt.kml',mimeType:'application/octet-stream',buffer:Buffer.from(mixed(mode))});
      await page.waitForFunction(()=>parts.length>1);
      await page.click('#save');
      assert.equal(/nicht über dem Meer/.test(await page.textContent('#facts')+await page.textContent('#saveNote')),!heights,mode);
      await page.locator('input[value=course]').check();
      const bytes=(await download()).bytes;
      assert.deepEqual((await points(bytes)).map(p=>p.at),at,mode);
      // A course is saved without heights, so they are counted in what was opened.
      assert.equal(await page.evaluate(()=>original.getElementsByTagNameNS('*','ele').length),heights,mode);
    }
    const parts2=[at.slice(0,3),at.slice(3)],geo=JSON.stringify({type:'FeatureCollection',features:[{type:'Feature',geometry:{type:'Point',coordinates:[11,49]},properties:{}},{type:'Feature',properties:{name:'Größe & Runde',coordTimes:[[0,1,2].map(time),[3,4].map(time)]},geometry:{type:'MultiLineString',coordinates:parts2.map((l,j)=>l.map((p,i)=>lonLat(p,400+j*3+i)))}}]});
    // Carried on elsewhere with a new lap. A new lap at the usual distance is no gap.
    const laps=(...list)=>'<TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2"><Activities><Activity Sport="Running">'+list.map(l=>'<Lap><Track>'+l.map(([p,i])=>tp(p,i)).join('')+'</Track></Lap>').join('')+'</Activity></Activities></TrainingCenterDatabase>';
    for(const [far,shape] of [[.0003,[1,4]],[.01,[1,2,'Lücke',2]]]){
      const from=[49.55,11.35],to=[49.5503,11.35],on=[to[0]+far,11.35];
      await page.evaluate(()=>{dirty=false;reset([])});
      await page.setInputFiles('#file',{name:'runden.tcx',mimeType:'application/octet-stream',buffer:Buffer.from(laps([[from,0],[to,1]],[[on,2],[[on[0]+.0003,11.35],3]]))});
      await page.waitForFunction(()=>parts.length>1);
      assert.deepEqual(await page.evaluate(()=>parts.map(p=>p.gap?'Lücke':p.line.length)),shape);
    }
    for(const [name,data,times,extra] of [['lauf.tcx',tcx,true,true],['karte.kml',line,false],['karte.kmz',zip([['bilder/a.kml',Buffer.from('x')],['doc.kml',Buffer.from(line)]]),false],['spur.kml',timed,true],['weg.geojson',geo,true],['weg.zip',zip([['weg.geojson',Buffer.from(geo)]]),true],['weg2.zip',zip([['weg.json',Buffer.from(geo)]],{store:true}),true],['bom.geojson','\ufeff '+geo,true]]){
      await page.evaluate(()=>{dirty=false;reset([])});
      await page.setInputFiles('#file',{name,mimeType:'application/octet-stream',buffer:Buffer.from(data)});
      await page.waitForFunction(()=>parts.length>1);
      assert.deepEqual(await page.evaluate(()=>parts.map(p=>p.gap?'Lücke':p.line.length)),[1,3,'Lücke',2],name);
      await page.click('#save');
      assert.equal(await page.locator('input[value=activity]').isChecked(),times,name);
      assert.equal(await page.inputValue('#trackName'),extra?'Strecke':'Größe & Runde',name);
      if(times)assert.match(await page.textContent('#facts')+await page.textContent('#saveNote'),/fallen weg/,name);
      const bytes=(await download()).bytes,list=await points(bytes),xml=bytes.toString();
      assert.deepEqual(list.map(p=>p.at),at,name);
      if(times)assert.deepEqual(list.map(p=>p.time),at.map((_,i)=>time(i)),name);
      assert.equal((xml.match(/<ele>40\d<\/ele>/g)||[]).length,times?5:0,name);
      if(extra)assert.match(xml,/<type>running<\/type>.*<gpxtpx:hr>140<\/gpxtpx:hr><gpxtpx:cad>84<.*PowerInWatts[^>]*>250</s);
    }
    await page.evaluate(()=>{dirty=false});
  }
  // A04: outside the area of the tiles there are no ways. A tap still sets the point, connected straight, and says why.
  {
    allowOsm=true;
    await page.evaluate(()=>{dirty=false;reset([]);map.setView([40.405,-3.7038],15,{animate:false})});
    for(const [i,at] of [[40.405,-3.7038],[40.407,-3.708],[40.409,-3.704]].entries()){
      await page.evaluate(at=>place(at),at);
      await page.waitForFunction(n=>parts.length===n,i+1);
      assert.match(await page.textContent('#hint'),/keine Wege zum Folgen.*gerade verbunden/);
    }
    assert.deepEqual(await page.evaluate(()=>[magnetic,parts.every(p=>p.free),parts.at(-1).line]),[true,true,[[40.407,-3.708],[40.409,-3.704]]]);
    // The points stay changeable: inserted, moved, removed.
    await page.evaluate(()=>insertAnchor(1,[40.4065,-3.7050]));
    await page.evaluate(()=>moveAnchor(1,[40.4066,-3.7052]));
    assert.deepEqual(await page.evaluate(()=>[parts.length,parts[1].line[1]]),[4,[40.4066,-3.7052]]);
    await page.evaluate(()=>removeAnchor(1));
    assert.equal(await page.evaluate(()=>parts.length),3);
    // A gap in a recording from there closes straight.
    const pt=([a,b,t])=>'<trkpt lat="'+a+'" lon="'+b+'"><time>2026-12-26T'+t+'Z</time></trkpt>';
    await page.evaluate(()=>{dirty=false;reset([])});
    await page.setInputFiles('#file',{name:'madrid.gpx',mimeType:'application/gpx+xml',buffer:Buffer.from('<gpx version="1.1" creator="Test" xmlns="http://www.topografix.com/GPX/1/1"><trk><trkseg>'+[[40.405,-3.703,'08:00:00'],[40.4052,-3.7032,'08:01:00']].map(pt).join('')+'</trkseg><trkseg>'+[[40.407,-3.706,'08:05:00'],[40.4072,-3.7062,'08:06:00']].map(pt).join('')+'</trkseg></trk></gpx>')});
    await page.waitForFunction(()=>parts.some(p=>p.gap));
    await page.locator('.gap').press('Enter');
    await page.waitForFunction(()=>!parts.some(p=>p.gap));
    assert.match(await page.textContent('#hint'),/keine Wege zum Folgen/);
    assert.equal(await page.evaluate(()=>parts.filter(p=>p.free&&p.closes).length),1);
    await page.evaluate(()=>{dirty=false;reset([]);map.setView([49.55,11.35],16,{animate:false})});
    if(own)await page.waitForFunction(()=>base===openFireMap.layer&&base.getMaplibreMap().loaded());
    allowOsm=!own;if(own)hosts.delete('tile.openstreetmap.org');
  }
  // A05: the delete key removes the chosen point without asking, undo and redo have keys as well.
  {
    await page.evaluate(async()=>{dirty=false;reset([]);magnetic=false;await add([49.55,11.35]);await add([49.551,11.352]);await add([49.552,11.350]);fit()});
    const count=()=>page.evaluate(()=>parts.length),full=await page.evaluate(()=>JSON.stringify(parts));
    dialogs=[];
    await page.keyboard.press('Delete');
    assert.equal(await count(),3);
    for(const key of ['Delete','Backspace']){
      await page.locator('.anchor').nth(1).click();
      await page.keyboard.press(key);
      assert.equal(await count(),2);
      await page.keyboard.press('Control+z');
      assert.equal(await page.evaluate(()=>JSON.stringify(parts)),full);
    }
    await page.keyboard.press('Control+Shift+z');
    assert.equal(await count(),2);
    await page.keyboard.press('Meta+z');
    assert.equal(await count(),3);
    // In the save menu the keys belong to the text.
    await page.locator('.anchor').nth(1).click();
    await page.click('#save');
    await page.locator('#trackName').fill('ab');
    await page.keyboard.press('Backspace');
    await page.keyboard.press('Control+z');
    assert.equal(await count(),3);
    await page.click('#cancelSave');
    // Next to a way it may become a straight line. No question either, undo brings it back.
    await page.evaluate(()=>{const a=snap([49.554,11.354]),line=route(a,snap([49.559,11.365]));dirty=false;reset([{line:[a.point]},{line},{line:[line.at(-1),[49.5556,11.358]],free:true}])});
    await page.evaluate(()=>render('',1));
    await page.focus('#map');
    await page.keyboard.press('Delete');
    await page.waitForFunction(()=>parts.length===2);
    assert.deepEqual(dialogs,[]);
    // A measured point stays, and the reason is given.
    await openRecording(recordedXml);
    await page.locator('.anchor.stop').click();
    const kept=await page.evaluate(()=>JSON.stringify(parts));
    await page.keyboard.press('Delete');
    assert.equal(await page.evaluate(()=>JSON.stringify(parts)),kept);
    assert.match(await page.textContent('#hint'),/nicht einzeln entfernen/);
  }
  // A08, A09: a time that is estimated again after a point was moved is named before the file is saved.
  {
    const note=async(far,shift)=>{
      await openRecording(recordedXml);
      await page.evaluate(([far,shift])=>{
        const line=parts.findLast(p=>p.source&&p.line.length>2).line,old=line[1],point=[old[0]+far,old[1]];
        recorded.set(point,{time:recorded.get(old).time,node:null,displaced:true});
        line[1]=point;render();$('save').click();
        if(shift){track.shift=86400000;update()}
      },[far,shift]);
      const text=await page.textContent('#saveNote');
      await page.evaluate(()=>{$('saveDialog').close();dirty=false});
      return text;
    };
    assert.match(await note(.02),/Die Zeit eines versetzten Punkts wird neu geschätzt, alle anderen bleiben unverändert\./);
    assert.doesNotMatch(await note(.02),/aufgezeichneten Zeiten bleiben unverändert/);
    assert.match(await note(.02,true),/Das Datum wird geändert.*neu geschätzt/);
    assert.match(await note(.000001),/Die aufgezeichneten Zeiten bleiben unverändert\./);
    // The first and the last point have a measured neighbour on one side only. Their time is missing then and is asked for.
    for(const end of [0,-1]){
      await openRecording(recordedXml);
      const got=await page.evaluate(end=>{
        const old=(end?parts.at(-1):parts[0]).line.at(end),point=[old[0]+(end?.02:-.02),old[1]];
        recorded.set(point,{time:recorded.get(old).time,node:null,displaced:true});
        for(const p of parts)p.line=p.line.map(q=>q===old?point:q);
        render();$('save').click();
        return [track.guessed,track.times.at(end),!$(end?'after':'before').hidden,/neu geschätzt/.test($('saveNote').textContent)];
      },end);
      await page.evaluate(()=>{$('saveDialog').close();dirty=false});
      assert.deepEqual(got,[1,null,true,true],'Rand '+end);
    }
    // Two flat pieces at different heights with an open gap between them: no climb, neither closed nor open.
    await openRecording(recordedXml);
    await page.evaluate(()=>{
      const level=h=>(q,i)=>{const p=[49.55+h/1e5,11.35+i/1000];recorded.set(p,{time:1e12+h*1000+i*300000,node:null,height:h});return p};
      const a=[0,1,2].map(level(100)),b=[0,1,2].map(level(600));
      dirty=false;reset([{line:a,source:true,measured:a},{line:[a[2],b[0]],gap:true},{line:b,source:true,measured:b}]);
    });
    assert.equal(await page.textContent('#profile'),'↑ 0 m');
    await page.click('#profile');
    await page.waitForFunction(()=>!$('profileFacts').hidden);
    assert.match(await page.textContent('#profileFacts'),/^↑ 0 m  ↓ 0 m/);
    await page.click('#profileClose');
    await openRecording(recordedXml);
  }
  // A15: English and miles, chosen at the lower edge while a track is open. The track stays.
  const size=page.viewportSize();
  const german=async()=>page.evaluate(()=>[...[...document.querySelectorAll('header,main,dialog[open]')].map(e=>e.innerText),...[...document.querySelectorAll('[aria-label],[title]')].filter(e=>!e.closest('.leaflet-control-attribution')).map(e=>e.ariaLabel+' '+e.title)].join('\n').split('\n').filter(l=>/[äöüß„]|\\b(Punkt|Strecke|Weg|Start und)\\b/.test(l)&&!/Bayerische|© Daten/.test(l)));
  const view=async(language,units,key)=>{
    for(const [name,value] of [['language',language],['units',units]]){
      const button=page.locator('.legal [data-'+name+'='+value+']');
      // The map rewrites its credits while it loads. The button in there is a new one then, and a press may miss it.
      for(let n=0;n<5&&await button.getAttribute('aria-pressed')!=='true';n++){
        if(key)await button.press('Enter');else await button.click();
        await page.waitForTimeout(50);
      }
    }
  };
  const recorded=(a,b,from)=>'<trkseg>'+Array.from({length:9},(_,i)=>'<trkpt lat="'+(a[0]+(b[0]-a[0])*i/8)+'" lon="'+(a[1]+(b[1]-a[1])*i/8)+'"><time>'+new Date(from+i*30000).toISOString()+'</time></trkpt>').join('')+'</trkseg>';
  const t0=Date.UTC(2026,11,26,8);
  await page.evaluate(()=>{dirty=false;reset([])});
  await page.setInputFiles('#file',{name:'t.gpx',mimeType:'application/gpx+xml',buffer:Buffer.from('<gpx version="1.1" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>Run</name>'+recorded([49.55,11.35],[49.555,11.355],t0)+recorded([49.557,11.358],[49.56,11.361],t0+400000)+'</trk></gpx>')});
  await page.waitForFunction(()=>parts.length===4);
  const same=await page.evaluate(()=>{window.kept=parts;return localStorage.length});
  assert.equal(same,0);
  await view('en','mi');
  assert.deepEqual(await checked(),[]);
  // A05: the label of the gap covers no point, also not the end of a short piece behind it.
  assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('.anchor')].filter(e=>{const b=e.getBoundingClientRect(),hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return !e.contains(hit)}).map(e=>e.ariaLabel)),[]);
  assert.deepEqual(await checked(),[]);
  assert.deepEqual(await german(),[]);
  const chosen=()=>page.evaluate(()=>[...document.querySelectorAll('.choice [aria-pressed=true]')].map(e=>e.textContent));
  assert.deepEqual(await page.evaluate(()=>[document.activeElement.dataset.units,document.documentElement.lang,parts===kept,JSON.parse(localStorage.getItem('missingmile-ansicht'))]),['mi','en',true,{language:'en',units:'mi'}]);
  assert.deepEqual(await chosen(),['EN','mi']);
  // Both switches are readable and big enough everywhere, overlap nothing, and the chosen value stands out.
  for(const [w,h] of [[320,256],[320,568],[375,667],[667,375],[1280,800]]){
    await page.setViewportSize({width:w,height:h});
    await page.waitForFunction(()=>map.getSize().x===$('map').offsetWidth&&map.getSize().y===$('map').offsetHeight);
    assert.deepEqual(await page.evaluate(()=>{
      // The lowest screens scroll.
      credit.scrollIntoView({block:'end'});
      const line=credit.getBoundingClientRect(),all=[...credit.querySelectorAll('a,button')].filter(e=>e.offsetWidth),bad=[];
      // A link that breaks into a second line has a box for each.
      const boxes=all.flatMap(e=>[...e.getClientRects()].map(r=>[e.textContent,r]));
      for(const e of credit.querySelectorAll('.choice button')){
        const b=e.getBoundingClientRect(),hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
        if(b.width<(innerWidth>365?30:24)||b.height<24||e.scrollWidth>e.offsetWidth||b.left<0||b.right>innerWidth||b.top<line.top||b.bottom>line.bottom||hit!==e)bad.push(e.textContent);
      }
      // A15: they come first, at the far left of the line, before the legal links and the licence.
      const first=credit.querySelector('.choice button').getBoundingClientRect();
      if(all[0].dataset.language!=='de'||boxes.some(([,r])=>r.top<first.bottom-2&&r.left<first.left-1||r.bottom<first.top+2))bad.push('Reihenfolge');
      // Plain letters without a box, the chosen one bold and underlined.
      const look=v=>{const s=getComputedStyle(credit.querySelector('[data-units='+v+']'));return [s.backgroundColor,s.fontWeight,s.textDecorationLine].join(' ')};
      if(look('mi')!=='rgba(0, 0, 0, 0) 700 underline'||look('km')!=='rgba(0, 0, 0, 0) 400 none')bad.push(look('mi')+' · '+look('km'));
      boxes.forEach(([a,x],i)=>{for(const [b,y] of boxes.slice(i+1))if(x.left<y.right-1&&y.left<x.right-1&&x.top<y.bottom-1&&y.top<x.bottom-1)bad.push(a+' × '+b)});
      return bad;
    }),[],w+'x'+h);
  }
  await page.evaluate(()=>scrollTo(0,0));
  await page.setViewportSize(size);
  assert.deepEqual(await page.evaluate(()=>fixedTexts.map(([t])=>t).filter(t=>!(t in ENGLISH))),['MissingMile','km','Mapzen Terrain Tiles','MissingMile','info@missingmile.de','Mapzen Terrain Tiles']);
  assert.match(await page.textContent('.summary'),/ROUTE\s*t\.gpx\s*\d\.\d\d mi/);
  assert.match(await page.textContent('.gap'),/^Gap (\d\.\d\d mi|\d+ ft)$/);
  await page.locator('.anchor.stop').press('Enter');
  assert.match(await page.textContent('#hint'),/^Finish selected\. Draw on, or tap the start to close the loop\.$/);
  assert.deepEqual(await german(),[]);
  await page.click('#cut');
  assert.match(await page.textContent('#hint'),/^Tap the last correct point/);
  assert.deepEqual(await german(),[]);
  await page.click('#cutCancel');
  await page.evaluate(async()=>{magnetic=false;await closeGap(2);atStart=false;await add([49.558,11.362])});
  await page.click('#save');
  assert.match(await page.textContent('#facts'),/Recorded\d\.\d\d mi · \d\d:\d\d to \d\d:\d\d.*min\/mi/);
  assert.match(await page.textContent('#saveNote'),/Suggested from your pace \([\d:]+ min\/mi\)/);
  assert.deepEqual(await german(),[]);
  assert.deepEqual(await checked(),[]);
  await page.click('#cancelSave');
  // English words are as long as they are. The most crowded state fits on small phones too.
  for(const [w,h] of [[320,568],[375,667],[640,400]]){
    await page.setViewportSize({width:w,height:h});
    // Letters are wider on other systems.
    await page.evaluate(()=>{dirty=false;fit();render('',0);$('join').hidden=true;$('cut').hidden=$('replace').hidden=$('move').hidden=false;$('tools').style.letterSpacing='.8px'});
    await page.waitForTimeout(100);
    assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('header button,main button,#hint,.leaflet-control-attribution')].filter(e=>e.offsetWidth).filter(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.right>innerWidth+1||e.scrollWidth>e.clientWidth+1}).map(e=>e.id||e.className)),[],w+'x'+h);
  }
  await page.evaluate(()=>{$('tools').style.letterSpacing=''});
  await page.setViewportSize(size);
  // Kept for the next visit, together with the texts that are written while it runs.
  await page.evaluate(()=>{dirty=false});
  await start(()=>page.reload());
  assert.deepEqual(await page.evaluate(()=>[document.documentElement.lang,document.title,$('startNew').textContent.trim(),$('unit').textContent]),['en','MissingMile · Repair a recording, plan a route','Plan a route','mi']);
  assert.deepEqual(await german(),[]);
  // French and Italian: nothing stays German, and the words fit where it is tightest.
  for(const [name,title,units] of [['fr','Oublié d’appuyer sur Start ou Stop\u00a0?','km'],['it','Hai dimenticato di premere Start o Stop?','km']]){
    await view(name,units);
    assert.deepEqual(await page.evaluate(()=>[document.documentElement.lang,JSON.parse(localStorage.getItem('missingmile-ansicht')).language]),[name,name]);
    assert((await page.textContent('#start')).includes(title),name);
    assert.deepEqual(await german(),[],name);
    await page.evaluate(axe);
    assert.deepEqual(await checked(),[],name);
    for(const [w,h] of [[320,568],[375,667],[768,700]]){
      await resize({width:w,height:h});
      for(const drawing of [false,true]){
        await page.evaluate(drawing=>{if(!drawing)return;$('startNew').click();reset([{line:[[49.55,11.35]]},{line:[[49.55,11.35],[49.556,11.356]],free:true}]);dirty=false;fit();render('',0);$('join').hidden=true;$('cut').hidden=$('replace').hidden=$('move').hidden=false;$('tools').style.letterSpacing='.8px'},drawing);
        await page.waitForTimeout(100);
        assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('header button,main button,#hint,.leaflet-control-attribution')].filter(e=>e.offsetWidth).filter(e=>{const b=e.getBoundingClientRect();return b.left<-1||b.right>innerWidth+1||e.scrollWidth>e.clientWidth+1}).map(e=>e.id||e.className)),[],name+' '+w+' '+drawing);
        if(drawing)assert.deepEqual(await german(),[],name);
      }
      await page.evaluate(()=>{$('tools').style.letterSpacing='';dirty=false});
      await start(()=>page.reload());
    }
    await resize(size);
  }
  // The credit is written anew once the map is there.
  // And back, with the keyboard. A broken entry in the storage does no harm.
  await view('de','km',true);
  assert.deepEqual(await page.evaluate(()=>[document.documentElement.lang,$('startNew').textContent.trim(),$('unit').textContent,document.title]),['de','Strecke planen','km','MissingMile · Aufzeichnung reparieren, Strecke planen']);
  for(const bad of ['{','null','{"language":"xx","units":3}']){
    await page.evaluate(bad=>localStorage.setItem('missingmile-ansicht',bad),bad);
    await start(()=>page.reload());
    assert.deepEqual(await page.evaluate(()=>[language,units]),['de','km'],bad);
  }
  await page.evaluate(()=>{localStorage.clear();map.setView([49.55,11.35],15,{animate:false})});
  await openRecording(recordedXml);
  // A20: the A4 page as PDF and picture. It is no copy of the track, asks nobody for heights unasked and leaves no map behind.
  {
    await page.evaluate(()=>{window.realRelease=release;release=()=>{window.wayWaitEnded=true}});
    const asked=terrainPaths.length,maps=()=>page.evaluate(()=>document.querySelectorAll('.maplibregl-canvas').length),before=await maps();
    // Some browsers here call themselves a phone that can share. That way comes last.
    await page.evaluate(()=>{dirty=true;window.realPass=canPass;canPass=()=>false});
    await page.click('#save');
    await page.fill('#trackName','Runde „Süd“ & (zurück)');
    await page.selectOption('#format','pdf');
    assert.match(await page.textContent('#saveNote'),/Ein Blatt in A4 .*GPX speichern/);
    assert.equal(await page.textContent('#download'),'Datei herunterladen');
    const fetchFile=async()=>{
      const [file]=await Promise.all([page.waitForEvent('download'),page.click('#download')]);
      return {name:file.suggestedFilename().normalize('NFC').replace(/_/g,' '),bytes:fs.readFileSync(await file.path())};
    };
    const pdf=await fetchFile(),text=pdf.bytes.toString('latin1');
    assert.equal(pdf.name,'Runde Süd zurück.pdf');
    assert(text.startsWith('%PDF-1.7')&&text.trimEnd().endsWith('%%EOF')&&text.includes('/MediaBox[0 0 595.28 841.89]')&&text.includes('/Width 1985/Height 2808'));
    const subject=Buffer.from(/\/Subject<FEFF([0-9a-f]+)>/.exec(text)[1],'hex').swap16().toString('utf16le');
    assert.match(subject,/^Aufgezeichneter Lauf\. .*Länge: .* km.*Dauer: .*Tempo: .*Karte: © OpenStreetMap-Mitwirkende/);
    // The map may have come back since the start of the run.
    assert.equal(/OpenFireMap/.test(subject),await page.evaluate(()=>!!openFireMap));
    assert.equal(await page.evaluate(()=>dirty),true,'Ein Blatt ersetzt keine gespeicherte Strecke');
    assert.match(await page.textContent('#hint'),/^Blatt heruntergeladen/);
    // The picture has the size of the page. Below the name lies the map with the track on it.
    await page.click('#save');
    await page.locator('input[value=course]').check();
    await page.selectOption('#format','png');
    const png=await fetchFile();
    assert.deepEqual([png.bytes.readUInt32BE(16),png.bytes.readUInt32BE(20)],[1985,2808]);
    const colours=await page.evaluate(async data=>{
      const image=new Image();
      image.src='data:image/png;base64,'+data;
      await image.decode();
      const c=Object.assign(document.createElement('canvas'),{width:1985,height:2808}).getContext('2d');
      c.drawImage(image,0,0);
      const d=c.getImageData(100,700,1785,1500).data,seen=new Set();
      let pink=0;
      for(let i=0;i<d.length;i+=4){if(d[i]===214&&!d[i+1]&&d[i+2]===110)pink++;seen.add(d[i]<<16|d[i+1]<<8|d[i+2])}
      return {pink,seen:seen.size};
    },png.bytes.toString('base64'));
    assert(colours.pink>500&&(!own||colours.seen>50),JSON.stringify(colours));
    assert.equal(terrainPaths.length,asked);
    // The aerial image comes with its credit. White images show nothing, so there is no credit either.
    assert.deepEqual(await page.evaluate(async()=>{
      const text=async()=>{const {canvas,text}=await drawSheet({track,times:null,name:'x',aerial:{strength:50}});freeCanvas(canvas);return /Luftbild: © .*CC BY 4\.0, Farben verändert/.test(text)};
      const seen=await text(),real=aerialTile,white=Object.assign(document.createElement('canvas'),{width:1,height:1}),c=white.getContext('2d');
      c.fillStyle='white';c.fillRect(0,0,1,1);
      aerialTile=()=>white.toDataURL();
      const blank=await text();
      aerialTile=real;
      return [seen,blank];
    }),[true,false]);
    // The sheet asks the service of its own middle, whatever the map shows. A way across half a country gets no image.
    regional.length=0;
    const wide=allowOsm;
    allowOsm=true;
    assert.deepEqual(await page.evaluate(async()=>{
      const out=[],kept=parts;
      for(const line of [[[51.05,13.74],[51.055,13.75]],[[49.61,6.13],[49.615,6.14]],[[48.5,9],[52.5,13]]]){
        parts=[{line:[line[0]]},{line}];
        const track=collect();
        parts=kept;
        const {canvas,text}=await drawSheet({track,times:null,name:'x',aerial:{strength:50}});
        freeCanvas(canvas);
        out.push(text.match(/Luftbild: .*?Farben verändert/s)?.[0].replace(/\s+/g,' ')||'');
      }
      return out;
    }),['Luftbild: © GeoSN, dl-de/by-2-0, Farben verändert','','']);
    assert.deepEqual([...new Set(regional.map(String))],['geodienste.sachsen.de,']);
    allowOsm=wide;
    if(own&&!allowOsm)hosts.delete('tile.openstreetmap.org');
    assert.equal(await maps(),before);
    // Many pages in one visit. Browsers allow 16 maps with WebGL and then take the oldest away, which is the one on the screen.
    if(own&&width===1200){
      const many=await page.evaluate(async()=>{
        const gl=base.getMaplibreMap(),view=()=>[gl.getCenter().toArray(),gl.getZoom(),gl.getCanvas().width].join(),was=view(),{drawOpenFireMap}=await module();
        let lost=0;
        gl.on('webglcontextlost',()=>lost++);
        const draw=async(center,land,width=300)=>{
          const canvas=await drawOpenFireMap({center,size:256*2**15,width,height:200,land,ratio:1}),d=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
          const out={size:[canvas.width,canvas.height].join(),d,colours:new Set(new Uint32Array(d.buffer)).size};
          freeCanvas(canvas);
          return out;
        };
        const far=(a,b)=>a.size===b.size?a.d.reduce((n,v,i)=>n+(Math.abs(v-b.d[i])>8),0)/a.d.length:1;
        const here=[49.55,11.35],there=[49.56,11.33],first=await draw(here,1),other=await draw(there,.3,240);
        // Two at once, as after cancelling one page and asking for the next. Each gets its own.
        const [again,beside]=await Promise.all([draw(here,1),draw(there,.3,240)]);
        for(let i=0;i<16;i++)await draw([49.55+i*.0005,11.34],i%2?1:.5,250+i);
        const last=await draw(here,1);
        // One that fails leaves nothing behind for the next.
        const failed=await draw([NaN,0],1).then(()=>false,()=>true),after=await draw(here,1);
        return {colours:[first,other].every(p=>p.colours>50),sizes:[first.size,other.size],differ:far(first,{...other,size:first.size})>.05,
          same:[far(first,again),far(other,beside),far(first,last),far(first,after)].map(v=>v<.01),failed,lost,gone:gl.painter.context.gl.isContextLost(),still:view()===was};
      });
      assert.deepEqual(many,{colours:true,sizes:['300,200','240,200'],differ:true,same:[true,true,true,true],failed:true,lost:0,gone:false,still:true});
      // And a whole page after all of them.
      assert.match(await page.evaluate(async()=>{const {canvas,text}=await drawSheet({track,times:null,name:'x'});freeCanvas(canvas);return text}),/OpenFireMap/);
      assert.equal(await maps(),before);
    }
    // Without a map there is no page, and the menu stays open with a reason.
    await page.click('#save');
    await page.evaluate(()=>{window.realSheet=drawSheet;drawSheet=async()=>{throw Error('Test')}});
    await page.click('#download');
    await page.waitForFunction(()=>$('saveNote').className==='error'&&/Blatt konnte nicht/.test($('saveNote').textContent)&&!$('download').disabled);
    // Cancelled while it is drawn: no file comes, and nothing else opens.
    await page.evaluate(()=>{drawSheet=()=>new Promise(done=>{window.drawn=()=>done({canvas:Object.assign(document.createElement('canvas'),{width:9,height:9}),text:''})})});
    await page.click('#download');
    assert.deepEqual(await page.evaluate(()=>[$('download').disabled,$('saveNote').textContent]),[true,'Blatt wird gezeichnet …']);
    await page.click('#cancelSave');
    await page.evaluate(()=>{$('hint').textContent='unberührt';drawn()});
    await page.waitForTimeout(150);
    assert.deepEqual(await page.evaluate(()=>[$('hint').textContent,$('sheetDialog').open]),['unberührt',false]);
    // A phone shows the page first and passes it on after a fresh tap.
    await page.evaluate(()=>{drawSheet=realSheet;canPass=()=>true;Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.passed=data.files.map(f=>[f.name,f.type,f.size>10000])}})});
    await page.click('#save');
    assert.equal(await page.textContent('#download'),'Blatt erstellen');
    await page.click('#download');
    await page.waitForFunction(()=>$('sheetDialog').open&&$('sheetPreview').complete&&$('sheetPreview').naturalWidth===1985);
    await page.evaluate(axe);
    assert.deepEqual(await checked('#sheetDialog'),[]);
    assert.deepEqual(await page.evaluate(()=>{const box=$('sheetDialog').getBoundingClientRect();return [box.left>-1&&box.right<innerWidth+1&&box.top>=0&&box.bottom<innerHeight+1||[box.left,box.right,box.top,box.bottom,innerWidth,innerHeight].join(),$('sheetDialog').scrollHeight<=$('sheetDialog').clientHeight,[...$('sheetDialog').querySelectorAll('button')].every(b=>b.offsetHeight>=44)]}),[true,true,true]);
    await page.click('#sheetShare');
    assert.deepEqual(await page.evaluate(()=>passed),[['Runde Süd zurück.png','image/png',true]]);
    await page.click('#sheetClose');
    // Freeing the canvases must not end the wait for ways, which has a similar name in app.js.
    assert.equal(await page.evaluate(()=>{release=realRelease;return !window.wayWaitEnded}),true);
    await page.evaluate(()=>{canPass=realPass;delete navigator.share;dirty=false});
  }
  // A21: the way as a link and as a QR code. What the page shows is read back by a program that was not written here.
  {
    // The module hands itself over to whoever asks for it, here the page.
    await page.evaluate('(()=>{const module={exports:{}},exports=module.exports;'+jsqr+';window.jsQR=module.exports.default||module.exports})()');
    await page.evaluate(()=>{window.realPass=canPass;canPass=()=>false;dirty=false});
    const say=()=>page.textContent('#saveNote'),box=()=>page.locator('#code').isChecked();
    // A recording: off, also as a route without times. The hint stands beside the choice.
    await page.click('#save');
    await page.selectOption('#format','gpx');
    assert(await page.isHidden('#codeOption')&&await page.isHidden('#codeInfo'));
    await page.selectOption('#format','pdf');
    assert(await page.isVisible('#codeOption'));
    assert.match(await page.textContent('#codeInfo'),/kennt damit den genauen Weg, oft auch deinen Wohnort/);
    await page.locator('input[value=activity]').check();
    assert.equal(await box(),false);
    await page.locator('input[value=course]').check();
    assert.equal(await box(),false);
    await page.click('#cancelSave');
    // Planned here: on, but not for a run with times. Whoever has decided is not overruled.
    // Drawn without the ways, which are missing on the replacement maps.
    await page.evaluate(()=>{dirty=false;const line=Array.from({length:60},(_,i)=>[49.545+i*2e-4,11.35+Math.sin(i/6)*.002]);reset([{line:[line[0]]},{line}])});
    await page.click('#save');
    await page.selectOption('#format','pdf');
    assert.equal(await box(),true);
    await page.locator('input[value=activity]').check();
    assert.equal(await box(),false);
    await page.locator('input[value=course]').check();
    assert.equal(await box(),true);
    await page.evaluate(axe);
    assert.deepEqual(await checked(),[]);
    assert(await page.evaluate(()=>{const d=$('saveDialog');return d.scrollWidth<=d.clientWidth}));
    await page.fill('#trackName','Müßige Runde');
    const [file]=await Promise.all([page.waitForEvent('download'),page.click('#download')]),pdf=fs.readFileSync(await file.path()),text=pdf.toString('latin1');
    // In the PDF the code can be clicked, and it survives being a JPEG.
    const url=/\/URI\((https:\/\/missingmile\.de\/#t1\.\d+)\)/.exec(text)[1],from=pdf.indexOf('stream\n',pdf.indexOf('/DCTDecode'))+7;
    const jpeg=pdf.subarray(from,from+ +/\/DCTDecode\/Length (\d+)/.exec(text)[1]);
    assert.equal(await page.evaluate(async data=>{
      const image=new Image();
      image.src='data:image/jpeg;base64,'+data;
      await image.decode();
      const c=Object.assign(document.createElement('canvas'),{width:1985,height:2808}).getContext('2d');
      c.drawImage(image,0,0);
      return jsQR(c.getImageData(0,0,1985,2808).data,1985,2808)?.data;
    },jpeg.toString('base64')),url);
    assert.deepEqual(await page.evaluate(url=>{
      const {name,lines}=readLink(new URL(url).hash),line=track.points,off=p=>Math.min(...lines[0].slice(1).map((b,i)=>{
        const a=lines[0][i],k=Math.cos(p[0]*Math.PI/180),[x,y,u,v]=[(a[1]-p[1])*k,a[0]-p[0],(b[1]-a[1])*k,b[0]-a[0]],t=Math.max(0,Math.min(1,-(x*u+y*v)/(u*u+v*v)));
        return Math.hypot(x+t*u,y+t*v)*111319.49;
      }));
      return [name,lines.length,line.every(p=>off(p)<=5.1)];
    },url),['Müßige Runde',1,true]);
    // Taken off, the choice stays for this track and the page has no code.
    await page.click('#save');
    await page.selectOption('#format','png');
    await page.locator('#code').uncheck();
    await page.locator('input[value=activity]').check();
    await page.locator('input[value=course]').check();
    assert.equal(await box(),false);
    await page.evaluate(()=>{window.realSheet=drawSheet;drawSheet=async options=>{window.given=options.code;throw Error('Test')}});
    await page.click('#download');
    await page.waitForFunction(()=>$('saveNote').className==='error');
    assert.equal(await page.evaluate(()=>{drawSheet=realSheet;return given}),null);
    await page.click('#cancelSave');
    // Every kind of page: the code can be read, nothing lies in the white around it, and the map is as large as without it.
    // What the page looks like does not depend on the window. The widest one checks it, on both kinds of map.
    if(width===1200){
    const pages=await page.evaluate(async()=>{
      const before=parts,out={},url=OSM_TILES.address,grey=Object.assign(document.createElement('canvas'),{width:1,height:1}),paint=grey.getContext('2d');
      // The map adds nothing to what is checked here. So only one page is drawn on the own map, the others on plain grey, which is faster.
      paint.fillStyle='#ddd';paint.fillRect(0,0,1,1);
      OSM_TILES.address=()=>grey.toDataURL();
      const look=async(name,line,{heights=true,gap=false,language:tongue='de',aerial=null,measure=false,ownMap=false}={})=>{
        line=line.map(p=>[...p]);
        if(heights)line.forEach((p,i)=>recorded.set(p,{time:null,height:400+Math.round(60*Math.sin(i/line.length*9))}));
        const half=line.length>>1;
        parts=gap?[{line:line.slice(0,1)},{line:line.slice(0,half)},{line:[line[half-1],line[half]],gap:true,joined:false,rest:false},{line:line.slice(half)}]:[{line:line.slice(0,1)},{line}];
        language=tongue;
        try{
          const track=collect(),code=await trackCode(track,name),plain=await drawSheet({track,times:null,name,aerial,ownMap}),{canvas,link,map,text}=await drawSheet({track,times:null,name,code,aerial,ownMap});
          freeCanvas(plain.canvas);
          const sizes=[plain.map,map].map(Math.round);
          if(!link){freeCanvas(canvas);return {cells:null,sizes,says:/Ohne QR-Code: Die Strecke ist dafür zu lang/.test(text)}}
          const [x,y,w]=link.box.map(v=>Math.round(v*SHEET.scale)),n=code.cells.length,quiet=Math.min(28,Math.ceil(4*w/n)),d=canvas.getContext('2d').getImageData(x-quiet,y-quiet,w+2*quiet,w+2*quiet);
          let dirt=0;
          for(let j=0;j<d.height;j++)for(let i=0;i<d.width;i++)if(i<quiet||j<quiet||i>=w+quiet||j>=w+quiet){const at=4*(j*d.width+i);if(d.data[at]+d.data[at+1]+d.data[at+2]<750)dirt++}
          const read=jsQR(d.data,d.width,d.height)?.data,found=read&&readLink(new URL(read).hash);
          freeCanvas(canvas);
          // How far the opened way is from the one on the page, and how much shorter.
          let far=0;
          if(measure){
            const m=111319.49,kx=m*Math.cos(line[0][0]*Math.PI/180),[back]=found.lines;
            // Every point against the whole way that was opened.
            const flat=back.map(p=>[p[1]*kx,p[0]*m]);
            for(const p of line){
              const x=p[1]*kx,y=p[0]*m;
              let best=Infinity;
              for(let i=1;i<flat.length;i++){
                const [a,b]=flat[i-1],u=flat[i][0]-a,v=flat[i][1]-b,t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)));
                best=Math.min(best,(a+t*u-x)**2+(b+t*v-y)**2);
              }
              far=Math.max(far,Math.sqrt(best));
            }
          }
          return {cells:n,cell:w/n,off:found?.off,far,km:lineLength(line)/1000,shorter:found?1-lineLength(found.lines[0])/lineLength(line):1,dirt,same:read===code.url,name:found?.name,lines:found?.lines.length,sizes,inside:x+w<=(SHEET.width-SHEET.margin)*SHEET.scale+1&&y+w<SHEET.height*SHEET.scale};
        }finally{parts=before;language='de'}
      };
      const way=(n,bend)=>Array.from({length:n},(_,i)=>[49.545+Math.sin(i/bend)*.003+i*2e-6,11.32+i*3e-5+Math.cos(i/bend*.7)*.001]);
      // 43 km, invented: step in metres, how much it bends, and the error of the reception, which drifts as with a real watch.
      let seed=11;
      const chance=()=>(seed=seed*16807%2147483647)/2147483647,noise=()=>Math.sqrt(-2*Math.log(chance()))*Math.cos(6.28318*chance());
      const marathon=(step,bend,metres)=>{
        let lat=49.5,lon=11.3,to=0,turn=0,off=[0,0];
        const f=Math.exp(-step/60),g=Math.sqrt(1-f*f);
        return Array.from({length:Math.ceil(43400/step)+1},()=>{
          turn=turn*.93+(chance()-.5)*bend;to+=turn;lat+=Math.sin(to)*step/111319;lon+=Math.cos(to)*step/72300;
          off=off.map(v=>f*v+g*metres*noise());
          return [lat+off[0]/111319,lon+off[1]/72300];
        });
      };
      const long='Runde um den See und zurück durch den Wald nach Hause, dann noch einmal rundherum';
      out.kurz=await look('Süd',way(300,20),{ownMap:true});
      out.lücke=await look('Mit Lücke',way(300,20),{gap:true});
      out['ohne Höhen']=await look('Runde Süd',way(300,20),{heights:false});
      out['ohne Höhen, langer Name']=await look(long.slice(0,80),way(300,20),{heights:false,gap:true});
      out['langer Name']=await look(long.slice(0,80),way(300,20));
      out.winzig=await look('',way(2,20));
      out.weit=await look('Weit',way(3000,14));
      out.luftbild=await look('Aerial',way(300,20),{language:'en',aerial:{strength:50}});
      out['43 km']=await look('Marathon',marathon(12,.1,0),{measure:true});
      out['43 km kurvig']=await look('Marathon',marathon(12,.25,0),{measure:true});
      out['43 km GPS 3 m']=await look('Marathon',marathon(3,.05,3),{measure:true});
      out['43 km GPS 6 m']=await look('Marathon',marathon(3,.05,6),{measure:true});
      out['zu lang']=await look('Zu lang',way(18000,2));
      out['zu lang ohne Höhen']=await look('Zu lang',way(18000,2),{heights:false});
      OSM_TILES.address=url;
      return out;
    });
    console.log(engine,'QR-Codes',Object.entries(pages).map(([k,v])=>k+' '+v.cells+(v.cells?' Felder zu '+(v.cell/240*25.4).toFixed(2)+' mm'+(v.far?', '+v.off+' m genau, gemessen '+v.far.toFixed(1)+' m, '+(v.shorter*100).toFixed(1)+' % kürzer als '+v.km.toFixed(1)+' km':''):'')).join(', '));
    for(const [what,p] of Object.entries(pages)){
      const told=what+' '+JSON.stringify(p),tooLong=/zu lang/.test(what);
      // The line that says why there is no code takes its place from the map.
      assert(Math.abs(p.sizes[0]-p.sizes[1])<=(tooLong?14:1),told);
      if(tooLong){assert(p.cells===null&&p.says,told);continue}
      assert(p.same&&!p.dirt&&p.inside&&p.cell>=3&&p.cell%1===0&&p.cells<=117,told);
      assert.equal(p.lines,/lücke|langer Name/.test(what)&&what!=='langer Name'?2:1,told);
    }
    assert.deepEqual([pages.kurz.name,pages.winzig.name,pages['langer Name'].name],['Süd','','Runde um den See und zurück durch den Wald nach Hause, dann noch einmal rundherum'.slice(0,80)]);
    for(const [what,p] of Object.entries(pages).filter(([k])=>/43 km/.test(k)))assert(p.km>=43&&p.cells&&p.far<=p.off+.1&&p.off<=28,what+' '+JSON.stringify(p));
    // Without noise the length hardly changes. Noise itself makes a recording longer than the way was.
    assert(pages['43 km'].shorter<.03&&pages['43 km kurvig'].shorter<.05,JSON.stringify(pages));
    }
    // "Link kopieren": the same way for a messenger. It is no copy of the track, so changes stay unsaved.
    await page.evaluate(()=>{dirty=true;Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{if(window.refused)throw Error('Test');window.copied=text}}})});
    await page.click('#save');
    await page.selectOption('#format','link');
    assert.equal(await page.textContent('#download'),'Link kopieren');
    assert(await page.isHidden('#kinds')&&await page.isHidden('#heightOption')&&await page.isHidden('#codeOption')&&await page.isHidden('#linkField'));
    assert.match(await say(),/^Der Link enthält den Weg leicht vereinfacht, .*Wohnort\.$/);
    await page.fill('#trackName','Zum Verschicken');
    await page.click('#download');
    await page.waitForFunction(()=>/^Link kopiert/.test($('hint').textContent));
    const link=await page.evaluate(()=>copied);
    assert(link.startsWith(home+'#t1-')&&/^[0-9a-z]+$/.test(link.split('-').pop()),link);
    assert.deepEqual(await page.evaluate(()=>[dirty,$('saveDialog').open]),[true,false]);
    // Not allowed to copy: the link stands there to be copied by hand.
    await page.click('#save');
    await page.evaluate(()=>{window.refused=true});
    await page.click('#download');
    await page.waitForFunction(()=>!$('linkField').hidden);
    assert.deepEqual(await page.evaluate(()=>[$('linkText').value===copied,document.activeElement.id,$('linkText').selectionEnd-$('linkText').selectionStart]),[true,'linkText',link.length]);
    assert.match(await say(),/Kopiere den Link hier von Hand/);
    assert.deepEqual(await checked(),[]);
    // Too long, with a way out.
    await page.evaluate(()=>{window.realPack=packLines;packLines=()=>new Uint8Array(9000).fill(1)});
    await page.click('#download');
    assert.match(await say(),/zu lang für einen Link\. Speichere sie als Datei/);
    await page.evaluate(()=>{packLines=realPack});
    await page.click('#cancelSave');
    // Opening. An unsaved track is replaced only after a yes, a broken link changes nothing, and the way does not stay in the address.
    const now=()=>page.evaluate(()=>JSON.stringify(parts.map(p=>p.line)));
    const follow=async hash=>{await page.evaluate(hash=>{$('hint').textContent='';location.hash=hash},hash);await page.waitForFunction(()=>!location.hash);await answered()};
    await page.evaluate(()=>{window.sent=parts});
    const mine=await now(),end=link.slice(link.indexOf('#'));
    accept=false;dialogs=[];
    await follow(end);
    assert.deepEqual(dialogs,['confirm Ungespeicherte Strecke verwerfen?']);
    assert.equal(await now(),mine);
    accept=true;
    for(const [hash,reason] of [[end.slice(0,-3),/unvollständig oder keine Strecke/],['#impressum',/unvollständig oder keine Strecke/],['#t2-abc',/neueren Version/]]){
      dialogs=[];
      await follow(hash);
      await page.waitForFunction(()=>$('hint').textContent);
      assert.match(await page.textContent('#hint'),reason);
      assert.match(await page.textContent('#hint'),/Deine Strecke bleibt unverändert\.$/);
      assert.deepEqual([await now(),dialogs.length,await page.evaluate(()=>dirty)],[mine,0,true]);
    }
    // With the save dialog open as well. The name comes along, and the code is on: the way was given away before.
    await page.click('#save');
    await follow(end);
    await page.waitForFunction(()=>/^Strecke aus dem Link geöffnet/.test($('hint').textContent));
    assert.deepEqual(await page.evaluate(()=>[parts.length>1,parts.some(p=>p.gap),dirty,$('saveDialog').open,Math.abs(trackLength(parts)/trackLength(sent)-1)<.02]),[true,false,false,false,true]);
    await page.click('#save');
    assert.equal(await page.inputValue('#trackName'),'Zum Verschicken');
    assert.match(await say(),/^Die Datei enthält keine Zeiten\. Die Strecke kommt aus einem Link/);
    await page.selectOption('#format','pdf');
    assert.equal(await box(),true);
    await page.click('#cancelSave');
    // An open gap of 13 m stays one, a rest at one place does not become one.
    assert.deepEqual(await page.evaluate(()=>{
      const line=(lat,n)=>Array.from({length:n},(_,i)=>[lat+i*1e-3,11.35]),a=line(49.55,3),b=line(49.55212,3),c=line(49.55424,3),before=parts;
      parts=[{line:[a[0]]},{line:a},{line:[a[2],b[0]],gap:true,joined:false,rest:false},{line:b},{line:[b[2],c[0]],gap:true,joined:false,rest:true},{line:c}];
      const pieces=piecesOf(collect()).map(l=>l.length);
      window.shortGap=linkEnd(packLines(piecesOf(collect()),'',5),false);
      parts=before;
      return pieces;
    }),[3,6]);
    await follow(await page.evaluate(()=>shortGap));
    await page.waitForFunction(()=>/Eine Lücke gefunden/.test($('hint').textContent));
    // A gap stays a gap.
    await page.evaluate(()=>{$('hint').textContent=''});
    await follow(await page.evaluate(()=>linkEnd(packLines([[[49.55,11.35],[49.551,11.351]],[[49.553,11.352],[49.554,11.353]]],'',5),true)));
    await page.waitForFunction(()=>/Eine Lücke gefunden/.test($('hint').textContent));
    assert.deepEqual(await page.evaluate(()=>[parts.filter(p=>p.gap&&!p.rest).length,originalText('name')]),[1,'']);
    await page.evaluate(()=>{delete navigator.clipboard;delete window.refused;map.setView([49.55,11.35],15,{animate:false})});
    await page.evaluate(()=>{canPass=realPass;dirty=false});
    await openRecording(recordedXml);
  }
  // A23: tracks and paths are drawn by what they are like. Without those details the map keeps its own ways and stays the map.
  if(own){
    await page.waitForFunction(()=>base.getMaplibreMap().getLayer('ways-solid')&&base.getMaplibreMap().loaded());
    const seen=()=>page.evaluate(()=>{
      const gl=base.getMaplibreMap(),drawn=layers=>gl.queryRenderedFeatures({layers:layers.filter(id=>gl.getLayer(id))});
      return {grades:[...new Set(drawn(['ways-solid','ways-dashed']).map(f=>f.properties.grade))].filter(Boolean).length,old:drawn(['tracks','paths']).filter(f=>f.properties.kind!=='other'&&!/pedestrian|corridor|platform|pier/.test(f.properties.kind_detail)).length,own:base===openFireMap.layer};
    });
    const before=await seen();
    assert(before.grades>1,JSON.stringify(before));
    assert.deepEqual([before.old,before.own],[0,true]);
    // Without a closed surface no track is a closed line, that would look like a road.
    assert.deepEqual(await page.evaluate(()=>{const gl=base.getMaplibreMap(),tracks=id=>gl.queryRenderedFeatures({layers:[id]}).filter(f=>f.properties.kind==='track').length;return [tracks('ways-solid'),tracks('ways-dashed')>0,!!gl.getLayer('ways-casing')]}),[0,true,false]);
    // With one it is drawn exactly like a service road, whatever its grade, and below the larger roads.
    // A small screen may show none, so the map goes to one.
    const shown=await page.evaluate(()=>{
      const back=[map.getCenter(),map.getZoom()],[found]=base.getMaplibreMap().querySourceFeatures('ways',{sourceLayer:'ways',filter:['all',['==',['get','kind'],'track'],['==',['get','sealed'],true]]});
      const {type,coordinates}=found.geometry,line=type==='LineString'?coordinates:coordinates[0],[lng,lat]=line[line.length>>1];
      map.setView([lat,lng],15,{animate:false});
      return back;
    });
    await page.waitForFunction(()=>base.getMaplibreMap().loaded()&&base.getMaplibreMap().queryRenderedFeatures({layers:['ways-road-fill']}).length);
    assert.deepEqual(await page.evaluate(()=>{
      const gl=base.getMaplibreMap(),all=gl.getStyle().layers,at=id=>all.findIndex(l=>l.id===id),look=id=>JSON.stringify([all[at(id)].paint,all[at(id)].layout]);
      const drawn=gl.queryRenderedFeatures({layers:['ways-road-fill']}),broken=gl.queryRenderedFeatures({layers:['ways-dashed']});
      return [drawn.length>0,drawn.every(f=>f.properties.kind==='track'&&f.properties.sealed===true),broken.some(f=>f.properties.kind==='track'&&f.properties.sealed),
        ['road','bridge','tunnel'].every(p=>['casing','fill'].every(q=>look('ways-'+p+'-'+q)===look(p+'-'+q+'-service')&&at('ways-'+p+'-'+q)===at(p+'-'+q+'-service')+1)),at('ways-road-fill')<at('road-fill-tertiary')];
    }),[true,true,false,true,true]);
    // On a bridge nothing of the base map's own way bridge shows around it. Other tracks and paths keep theirs.
    const visit=async(at,layer)=>{
      await page.evaluate(at=>map.setView(at,17,{animate:false}),at);
      await page.waitForFunction(layer=>base.getMaplibreMap().loaded()&&base.getMaplibreMap().queryRenderedFeatures({layers:[layer]}).length,layer);
      return page.evaluate(()=>base.getMaplibreMap().queryRenderedFeatures().map(f=>[f.layer.id,f.properties.kind_detail||f.properties.kind,!!f.properties.sealed,f.properties.access]));
    };
    const onBridge=await visit([49.55995,11.32584],'ways-bridge-fill');
    // The base map has that bridge as well, or this would prove nothing.
    assert(await page.evaluate(()=>{const gl=base.getMaplibreMap(),layer=gl.getStyle().layers.find(l=>l.id==='bridge-paths-fill');return gl.querySourceFeatures(layer.source,{sourceLayer:'roads',filter:['all',['==',['get','kind_detail'],'track'],['==',['get','is_bridge'],true]]}).length>0}));
    assert.deepEqual(onBridge.filter(([id,kind,sealed])=>/^(ways-)?bridge-paths-(casing|fill)$/.test(id)&&(sealed||kind==='track'&&!id.startsWith('ways-'))),[]);
    const open=await visit([49.55304,11.34412],'ways-bridge-paths-fill');
    assert(open.some(([id])=>id==='ways-bridge-paths-casing')&&open.some(([id])=>id==='ways-bridge-dashed'),'Brücke eines Feldwegs');
    // A02/A23 (#4): the tile calls this street "other". It must use only the residential layers.
    const checkLivingStreet=async()=>{
      const street=await visit([49.54157,11.33622],'road-fill-minor');
      const layers=detail=>[...new Set(street.filter(([,kind,,access])=>kind===detail&&!access).map(([id])=>id))].sort();
      assert.deepEqual(layers('residential'),['road-casing-minor','road-fill-minor']);
      assert.deepEqual(layers('living_street'),layers('residential'),'Verkehrsberuhigte Straße in Schnaittach');
    };
    await checkLivingStreet();
    await page.evaluate(([at,zoom])=>map.setView(at,zoom,{animate:false}),shown);
    await page.waitForFunction(()=>base.getMaplibreMap().loaded());
    // Underpasses and bridges stay above the roads and rails they cross, open ways below. As in the base map.
    const order=await page.evaluate(()=>base.getMaplibreMap().getStyle().layers.map(l=>l.id)),at=id=>order.indexOf(id);
    assert(at('ways-solid')>0&&at('ways-solid')<at('tunnel-ways-walls'),order.join());
    for(const place of ['tunnel','bridge'])for(const name of ['dashed','solid'])assert(at('ways-'+place+'-'+name)>at(place+'-paths')&&at('ways-'+place+'-'+name)<=at(place+'-paths')+2,place+name);
    detailsDown=true;
    await page.evaluate(()=>base.getMaplibreMap().fire('error',{sourceId:'ways',error:Error('weg')}));
    await page.waitForFunction(()=>base.getMaplibreMap().loaded()&&base.getMaplibreMap().queryRenderedFeatures({layers:['tracks','paths']}).length);
    assert.deepEqual([(await seen()).grades,(await seen()).own],[0,true]);
    await checkLivingStreet();
    await page.evaluate(([at,zoom])=>map.setView(at,zoom,{animate:false}),shown);
    await page.waitForFunction(()=>base.getMaplibreMap().loaded());
    detailsDown=false;
  }
  // Installed on a phone: the map reaches the lower edge, everything to read or tap stays above the home bar. Only Chromium can pretend to have one.
  if(engine==='chromium'){
    const phone=await page.context().newCDPSession(page),bar=34;
    await page.setViewportSize({width:393,height:852});
    await phone.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:59,bottom:bar,left:0,right:0}});
    await page.waitForFunction(()=>document.querySelector('header').getBoundingClientRect().top===59&&map.getSize().y===$('map').offsetHeight);
    // iOS blurs the upper edge of the installed app unless the header is anchored there with a background of its own.
    assert.deepEqual(await page.evaluate(()=>{const c=getComputedStyle(document.querySelector('header'));return [c.position,c.backgroundColor]}),['sticky','rgb(255, 255, 255)']);
    const lowest=s=>page.evaluate(s=>Math.max(...[...document.querySelectorAll(s)].filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect().bottom)),s);
    assert.equal(await lowest('#map'),852);
    assert(await lowest('.leaflet-control-attribution a,.choice button')<=852-bar+3);
    // Only the inset changes here, not the text of the credit. The controls must follow all the same.
    const clear=()=>page.waitForFunction(()=>{const top=document.querySelector('.leaflet-control-attribution').getBoundingClientRect().top;return ['.dock','.zoom'].every(s=>document.querySelector(s).getBoundingClientRect().bottom<=top)},null,{timeout:10000});
    await clear();
    for(const bottom of [0,60,bar]){
      await phone.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:59,bottom,left:0,right:0}});
      await page.waitForFunction(b=>parseFloat(getComputedStyle(document.querySelector('.leaflet-control-attribution')).paddingBottom)===b,bottom);
      await clear();
      assert.equal(await page.evaluate(()=>getComputedStyle(document.body).getPropertyValue('--credit')),await page.evaluate(()=>document.querySelector('.leaflet-control-attribution').offsetHeight+'px'));
    }
    await page.click('#profile');
    await page.waitForFunction(()=>!$('profileFacts').hidden);
    assert(await lowest('#profileClose,#profileChart,#profileSource')<=852-bar);
    await page.click('#profileClose');
    await clear();
    await page.click('#save');
    assert(await lowest('#saveDialog button')<=852-bar);
    await page.evaluate(()=>$('saveDialog').close());
    await phone.send('Emulation.setSafeAreaInsetsOverride',{insets:{}});
    await phone.detach();
  }
  // Strong magnification and phones in landscape: nothing covers a control.
  for(const [w,h] of [[320,256],[320,568],[375,667],[568,320],[640,400],[812,375]]){
    await page.setViewportSize({width:w,height:h});
    await page.evaluate(()=>{dirty=false;fit();render('Kein Weg in 30 m. Tippe näher am Weg oder wähle „Frei“.',1)});
    await page.waitForTimeout(100);
    // The controls stand above the credits, whose new height arrives a moment after the resize. On a busy computer that takes longer.
    await page.waitForFunction(()=>document.body.style.getPropertyValue('--credit')===credit.offsetHeight+'px'&&map.getSize().x===$('map').offsetWidth);
    for(const cut of ['','Profil','Ende','cut','replace']){
    if(cut==='Profil'){
      await page.evaluate(()=>$('profile').click());
      await page.waitForFunction(()=>!$('profileFacts').hidden&&map.getSize().y===$('map').offsetHeight);
      // The panel ends inside the page, the map keeps some room.
      assert.deepEqual(await page.evaluate(()=>[$('profilePanel').getBoundingClientRect().bottom<=innerHeight+1,$('map').offsetHeight>=90,document.documentElement.scrollWidth<=innerWidth]),[true,true,true],w+'x'+h+' Profil '+await page.evaluate(()=>$('map').offsetHeight));
    }else if(cut)await page.evaluate(id=>{render('',0);if($('replace').hidden)throw Error('Knopf fehlt');if(id!=='Ende')$(id).onclick()},cut);
    // Fonts differ from phone to phone. The five buttons also fit into two rows with much wider letters.
    if(cut==='Ende')assert(await page.evaluate(()=>{const row=document.querySelector('.point');row.style.letterSpacing='1.5px';const b=[...row.children].filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect());row.style.letterSpacing='';return b.length===5&&new Set(b.map(x=>x.top)).size<=2&&b.every(x=>x.left>=0&&x.right<=innerWidth&&x.height<=48)}),w+'x'+h+' breite Schrift');
    assert.deepEqual(await page.evaluate(()=>{
      const boxes=[...document.querySelectorAll('header button,main button,#cutAt,#cutTo,#hint,.summary,.leaflet-control-attribution')].filter(e=>e.offsetWidth&&!e.closest('.leaflet-control-attribution button')&&e.id!=='profile').map(e=>[e.id||e.className,e.getBoundingClientRect()]);
      return boxes.flatMap(([a,p],i)=>[...boxes.slice(i+1).filter(([,q])=>p.left<q.right-1&&q.left<p.right-1&&p.top<q.bottom-1&&q.top<p.bottom-1).map(([b])=>a+' / '+b),...(p.left<-1||p.right>innerWidth+1?[a+' seitlich abgeschnitten '+p.left+' bis '+p.right+' von '+innerWidth]:[])]);
    }),[],w+'x'+h+' '+cut);
    if(cut==='Profil')await page.evaluate(()=>$('profileClose').click());
    }
  }
  await page.setViewportSize(size);
  assert.deepEqual(errors,[]);
  assert.deepEqual(lacking,[]);
  assert.deepEqual([...hosts].sort(),own?['pipeline.openfiremap.org',imagery]:['pipeline.openfiremap.org','tile.openstreetmap.org',imagery]);
  console.log(engine,width,mode,'OK',km);
  await page.close();
 };
 // A15: without a choice the page follows the browser.
 for(const [locale,...expected] of [['en-US','en','mi','EN · mi'],['sv-SE','en','km','EN · km'],['de-AT','de','km','DE · km'],['fr-CH','fr','km','FR · km'],['it-IT','it','km','IT · km']]){
  const guest=await browser.newPage({locale});
  await guest.route(u=>!u.href.startsWith(home),r=>r.abort());
  await guest.goto(home);
  assert.deepEqual(await guest.evaluate(()=>[document.documentElement.lang,units,[...document.querySelectorAll('.choice [aria-pressed=true]')].map(e=>e.textContent).join(' · '),localStorage.length]),[...expected,0],locale);
  await guest.close();
 }
 // A21: a link opens on arrival, a broken one leaves the choice standing with a reason.
 for(const [hash,count,says] of [['#t1-ox53ubvjhvx8asrc3zcbz9yn220ae9kmhqd9f3og9594o90akw7jfnjo',1,/^Strecke aus dem Link geöffnet, auf etwa 5 m genau\. Eine Lücke gefunden/],['#t1-kaputt',0,/^Dieser Link ist unvollständig oder keine Strecke von MissingMile\. .*noch einmal\.$/]]){
  const guest=await browser.newPage({locale:'de-DE'});
  // Without any map its own message would take the place of the one looked for here.
  await guest.route(u=>!u.href.startsWith(home),r=>/tile\.openstreetmap/.test(r.request().url())?r.fulfill({headers:{'Access-Control-Allow-Origin':'*'},contentType:'image/png',body:tile}):r.abort());
  const asked=[];
  guest.on('request',r=>asked.push(r.url()));
  await guest.goto(home+hash);
  await guest.waitForFunction(()=>$('hint').textContent);
  assert.match(await guest.textContent('#hint'),says);
  assert.deepEqual(await guest.evaluate(()=>[parts.filter(p=>p.gap).length,location.hash,starting]),[count,'',!count]);
  if(count)assert(await guest.evaluate(()=>map.getBounds().contains([49.5525,11.353])&&map.getZoom()>12));
  // The way goes to nobody.
  assert(asked.every(u=>!u.includes('ox53u')),asked.join());
  await guest.close();
 }
 // Without a graphics card a browser may lack WebGL. Then the replacement map is tested, and the output says so.
 const probe=await browser.newPage(),drawn=await probe.evaluate(()=>!!document.createElement('canvas').getContext('webgl2'));
 await probe.close();
 if(!drawn)console.log(engine+': kein WebGL auf diesem Rechner, geprüft wird die Ersatzkarte');
 // SHARD=1/2 runs every second pass, starting with the first, SHARD=1/3 every third. Without it all of them run.
 const [shard,shards]=(process.env.SHARD||'1/1').split('/').map(Number);
 if(!(shard>=1&&shard<=shards&&shards<=3))throw Error('SHARD ungültig');
 const map=drawn?'OpenFireMap':'OSM ohne WebGL';
 await Promise.all((engine==='chromium'?[[1200,'OpenFireMap'],[375,'OpenFireMap'],[320,'OpenFireMap'],[375,'OSM als Ersatz'],[375,'OSM nach Ausfall'],[1200,'OSM ohne WebGL']]:[[1200,map],[375,map]]).filter((_,i)=>i%shards===shard-1).map(args=>run(...args)));
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
