const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
 for(const width of [1200,375,320]){
  const page=await browser.newPage({hasTouch:true,viewport:{width,height:780}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',d=>d.accept());
  await page.goto(pathToFileURL(__dirname+'/index.html').href);
  await page.waitForFunction(()=>document.querySelectorAll('.leaflet-tile-loaded').length>2);
  assert.equal(await page.textContent('#km'),'1,72');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const coords=await page.evaluate(()=>parts.map(p=>p.line.at(-1)));
  async function tap(p){
    const [x,y]=await page.evaluate(p=>{
      const c=map.latLngToContainerPoint(p);
      return [c.x,c.y+document.querySelector('header').offsetHeight];
    },p);
    await page.mouse.click(x,y);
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
  await page.click('#run');
  await page.click('#overlay');
  await page.click('#newTrack');
  await page.click('#example');
  await page.click('#undo');
  await tap(coords[1]);
  assert(await page.evaluate(()=>parts[1].line.length>70));
  await page.click('#sat');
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
  assert.deepEqual(errors,[]);
  console.log(width,'OK',km);
  await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
