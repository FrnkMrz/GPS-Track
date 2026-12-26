const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const tile=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==','base64');
const gpx=points=>({name:'test.gpx',mimeType:'application/gpx+xml',buffer:Buffer.from('<gpx version="1.1" creator="Test" xmlns="http://www.topografix.com/GPX/1/1"><trk><trkseg>'+points.map(([a,b])=>'<trkpt lat="'+a+'" lon="'+b+'"/>').join('')+'</trkseg></trk></gpx>')});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
 const run=async (width,bavaria)=>{
  const page=await browser.newPage({hasTouch:true,viewport:{width,height:780}});
  const errors=[],hosts=new Set();
  if(bavaria)await page.addInitScript(()=>{window.showBavarianMaps=true});
  page.on('pageerror',e=>errors.push(e.message));
  let accept=true,dialogs=[];
  page.on('dialog',d=>{dialogs.push(d.type()+' '+d.message());return accept?d.accept():d.dismiss()});
  // Only local files and simulated map tiles. Everything else fails the test.
  await page.route('**/*',r=>{
    const url=new URL(r.request().url());
    if(url.protocol==='file:')return r.continue();
    hosts.add(url.hostname);
    if(url.hostname===(bavaria?'wmtsod1.bayernwolke.de':'tile.openstreetmap.org'))return r.fulfill({contentType:'image/png',body:tile});
    errors.push('Unerwarteter Netzzugriff '+url.origin);
    return r.abort();
  });
  await page.goto(pathToFileURL(__dirname+'/index.html').href);
  await page.waitForFunction(()=>document.querySelectorAll('.leaflet-tile-loaded').length>2);
  assert.equal(await page.textContent('#km'),'1,72');
  // A02: bigger roads are wider at every zoom level.
  assert(await page.evaluate(()=>[14,16,18].every(z=>{
    map.setZoom(z,{animate:false});
    const [a,b,c]=waySizes.map(s=>s.line.options.weight);
    return a<b&&b<c;
  })));
  await page.evaluate(()=>fit());
  // A02: the background is toned down, the Bavarian running map is not.
  const filter=()=>page.evaluate(()=>getComputedStyle(base.getContainer()).filter);
  assert.notEqual(await filter(),'none');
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
  async function repairs(){
    // A04: a recording that ends beside a path continues along the path.
    await page.click('#newTrack');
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
    assert.deepEqual(joined[2].line[0],track.at(-1));
    assert.deepEqual(joined[1].line,track);
    assert.match(await hint(),/lag \d+ m neben dem Weg/);
    // A05: close the loop exactly at the measured start, then continue on the path.
    await page.click('#loop');
    const loop=JSON.parse(await state());
    assert(!loop[3].free&&loop[3].line.length>10);
    assert.deepEqual(loop[3].line.at(-1),track[0]);
    assert(await page.locator('#loop').isHidden());
    await tap(await page.evaluate(()=>route(snap([49.554,11.354]),snap([49.559,11.365]))[55]));
    assert.equal(await page.evaluate(()=>parts[4].free),false);
    for(let i=0;i<3;i++)await page.click('#undo');
    assert.equal(await state(),opened);
    // A05: a measured point moves only after confirmation.
    await page.click('#free');
    accept=false;dialogs=[];
    await dragLast(0,-45);
    assert.equal(dialogs.length,1);
    assert.equal(await state(),opened);
    accept=true;
    await dragLast(0,-45);
    assert.notEqual(await state(),opened);
    await page.click('#undo');
    assert.equal(await state(),opened);
    // A05: free mode closes with a straight line.
    await page.click('#loop');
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
    assert.equal(await state(),far);
    assert.match(await hint(),/über 30 m/);
    await page.click('#loop');
    assert.equal(await state(),far);
  }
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
  assert.equal(await page.locator('#maps').isVisible(),bavaria);
  if(bavaria){
    await page.click('#run');
    assert.equal(await filter(),'none');
  }
  await page.click('#overlay');
  assert(await page.evaluate(()=>wayLayers.every(l=>!map.hasLayer(l))));
  await page.click('#newTrack');
  await page.click('#example');
  await page.click('#undo');
  await tap(coords[1]);
  assert(await page.evaluate(()=>parts[1].line.length>70));
  if(bavaria)await page.click('#sat');
  await page.click('#free');
  await tap([49.556,11.362]);
  assert(await page.evaluate(()=>parts.at(-1).free&&parts.at(-1).line.length===2));
  await page.click('#magnet');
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
  const event=page.waitForEvent('download');
  await page.click('#save');
  const bytes=fs.readFileSync(await (await event).path());
  await page.setInputFiles('#file',{name:'test.gpx',mimeType:'application/gpx+xml',buffer:bytes});
  await page.waitForFunction(()=>document.querySelector('#hint').textContent.includes('geladen'));
  assert.equal(await page.textContent('#km'),km);
  await page.click('#newTrack');
  await page.click('#free');
  await page.focus('#map');
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(()=>map.distance(map.getCenter(),parts[0].line[0])>10);
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.anchor').count(),2);
  await repairs();
  assert.deepEqual(errors,[]);
  assert.equal(hosts.size,1);
  console.log(width,bavaria?'Bayern':'OSM','OK',km);
  await page.close();
 };
 await Promise.all([[1200,false],[375,false],[320,false],[1200,true]].map(args=>run(...args)));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
