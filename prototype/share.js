// A21: "Link kopieren", the QR code for the page of sheet.js, and opening such a link.
// Printed codes carry the final address, wherever the page was drawn. A copied link leads to where it was copied.
const PRINTED='https://missingmile.de/';
// Up to this length messengers and browsers take a link without trouble, about 60 to 100 km.
const LINK_LENGTH=4000;
// The code on paper: at most 4 cm, that is 378 pixels of the page. Up to 93 cells each has four of them, or 0.42 mm. Up to 117 it has three, or 0.32 mm.
// Large cells matter more than a fine way: 20 m come first, only then smaller cells. A marathon has to fit in any case (user, 28.12.2026).
const CODE_PIXELS=378,CODE_TRIES=[...[5,7,10,14,20].map(most=>[most,93]),...[14,20,28,40].map(most=>[most,117])];
// Tracks that came out of a link, and whether somebody has decided about the code for this track.
const linked=new WeakSet();
let codeDecided=false;
// A route planned here shows no more than the page does. A recording often starts at the own front door, and a file may be one.
const planned=()=>chosen()==='course'&&(!original||linked.has(original));
$('code').oninput=()=>{codeDecided=true};
// The way between open gaps. A rest at one place is no gap, there the way goes on.
function piecesOf({points,breaks,parts}){
  const lines=[],rests=new Map(parts.filter(p=>p.gap&&p.rest).map(p=>[p.line[1],p.line[0]]));
  points.forEach((p,i)=>{if(!i||breaks.has(i)&&rests.get(p)!==points[i-1])lines.push([]);lines.at(-1).push(p)});
  return lines;
}
// The name nobody has changed says nothing and would only take room.
const linkName=name=>name===say`Strecke`?'':name;
// The finest link that is short enough, or null.
function trackLink(track,name){
  for(const most of LINK_LEVELS){
    const link=new URL('.',location).href+linkEnd(packLines(piecesOf(track),linkName(name),most),false);
    if(link.length<=LINK_LENGTH)return link;
  }
  return null;
}
// The code for the page, off is its accuracy in metres. cells is null for a track that is too long.
async function trackCode(track,name){
  const {qrCells}=await import('./dist/qr.js');
  const packed=new Map(),pieces=piecesOf(track);
  for(const [most,cellsMost] of CODE_TRIES){
    if(!packed.has(most))packed.set(most,packLines(pieces,linkName(name),most));
    const end=linkEnd(packed.get(most),true),dot=end.indexOf('.')+1;
    const cells=qrCells(PRINTED+end.slice(0,dot),end.slice(dot),cellsMost);
    if(cells)return {url:PRINTED+end,cells,off:most};
  }
  return {url:'',cells:null};
}
async function copyLink(name){
  const current=track,link=trackLink(track,name);
  if(!link){
    $('saveNote').textContent=say`Die Strecke ist zu lang für einen Link. Speichere sie als Datei und verschicke die.`;
    $('saveNote').className='error';
    return;
  }
  try{await navigator.clipboard.writeText(link)}
  catch{
    if(!$('saveDialog').open||track!==current)return;
    $('saveNote').textContent=say`Der Browser erlaubt das Kopieren nicht. Kopiere den Link hier von Hand.`;
    $('saveNote').className='error';
    $('linkField').hidden=false;
    $('linkText').value=link;
    $('linkText').focus();
    $('linkText').select();
    return;
  }
  if(!$('saveDialog').open||track!==current)return;
  $('saveDialog').close();
  // The way in the link is simplified, so unsaved changes stay unsaved.
  $('hint').textContent=say`Link kopiert. Zum Weiterbearbeiten zusätzlich als GPX speichern.`;
}
// On arrival, and when a link is put into the address line of the open page.
async function openLink(){
  const {hash}=location;
  if(hash.length<2)return;
  // Neither a reload nor a bookmark shall bring the way back.
  history.replaceState(null,'',location.pathname+location.search);
  let found;
  try{found=readLink(hash)}
  catch(e){
    if(!(e instanceof LinkProblem))console.info('Link:',e.message);
    const reason=e.newer?say`Dieser Link stammt aus einer neueren Version von MissingMile. Lade die Seite neu und öffne ihn noch einmal.`:say`Dieser Link ist unvollständig oder keine Strecke von MissingMile. Kopiere ihn vollständig oder scanne den Code noch einmal.`;
    return render(parts.length?reason+' '+say`Deine Strecke bleibt unverändert.`:reason);
  }
  for(const box of document.querySelectorAll('dialog[open]:not(#ask)'))box.close();
  const file=toGpx({name:found.name,lines:found.lines.map(line=>line.map(([lat,lon])=>({lat,lon}))),lost:()=>say`Die Strecke kommt aus einem Link und ist deshalb leicht vereinfacht.`});
  linked.add(file.root);
  await takeTrack(file,say`Strecke aus dem Link geöffnet, auf etwa ${near(found.off)} genau.`,true);
}
addEventListener('hashchange',openLink);
openLink();
