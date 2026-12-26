const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
 for(const width of [1200,375,320]){
  const page=await browser.newPage({viewport:{width,height:780}});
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
  await tap(coords[1]);
  await tap(coords[0]);
  assert(await page.evaluate(()=>parts.length===5&&parts[3].free&&parts[4].line.length>70));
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
  assert.deepEqual(errors,[]);
  console.log(width,'OK',km);
  await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
