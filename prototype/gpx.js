// Reading and writing GPX elements. What the file holds besides the track goes along, program code does not.
const GPX='http://www.topografix.com/GPX/1/1';
// Elements without a namespace may not stand inside extensions, so they get this one.
const BARE='https://missingmile.openfiremap.org/gpx/ohne-namensraum';
// Formats that a browser opening the file would run or load. Other data of the W3C, such as RDF or positions, is harmless and stays.
const ACTIVE=['1999/xhtml','2000/svg','1998/Math/MathML','1999/XSL/Transform','2001/XInclude','2003/XInclude','2001/xml-events','2002/xforms','ns/xbl'].map(n=>'http://www.w3.org/'+n)
  .concat('http://www.mozilla.org/xbl','http://www.mozilla.org/keymaster/gatekeeper/there.is.only.xul');
const active=ns=>ACTIVE.includes(ns);
const harmful=e=>active(e.namespaceURI)||/^script$/i.test(e.localName);
const childrenOf=(node,...tags)=>[...node?.children||[]].filter(c=>tags.includes(c.localName));
function clean(node){
  for(const e of [...node.querySelectorAll('*')])if(harmful(e))e.remove();
  for(const e of [node,...node.querySelectorAll('*')])for(const a of [...e.attributes])
    if(/^on/i.test(a.localName)||/^\s*(javascript|vbscript|data):/i.test(a.value)||active(a.namespaceURI))e.removeAttributeNode(a);
  return node;
}
// The fields of GPX 1.1 in the order of its schema.
const POINT_TAGS='ele time magvar geoidheight name cmt desc src link sym type fix sat hdop vdop pdop ageofdgpsdata dgpsid'.split(' ');
const ROUTE_TAGS='name cmt desc src link number type'.split(' ');
const META_TAGS='name desc author copyright link time keywords'.split(' ');
// The same element under the namespace of GPX 1.1, with everything inside.
function renew(source,doc,ns=GPX){
  const own=source.namespaceURI,copy=doc.createElementNS(ns,source.localName);
  for(const a of source.attributes)if(a.name!=='xmlns'&&a.prefix!=='xmlns')copy.setAttributeNS(a.namespaceURI,a.name,a.value);
  for(const c of source.childNodes){
    if(c.nodeType===3||c.nodeType===4)copy.append(c.data);
    else if(c.nodeType===1)copy.append(c.namespaceURI===own?renew(c,doc,ns):doc.importNode(c,true));
  }
  return copy;
}
// A copy as GPX 1.1. GPX 1.0 has the same values under another namespace. What GPX 1.1 does not know, such as speed, moves to the extensions.
function adopt(source,doc,tags,nested=''){
  if(source.namespaceURI===GPX)return clean(doc.importNode(source,true));
  const copy=doc.createElementNS(GPX,source.localName),own=[...source.children].filter(c=>c.namespaceURI===source.namespaceURI);
  for(const a of source.attributes)if(!a.prefix&&a.name!=='xmlns')copy.setAttribute(a.name,a.value);
  // Only links, authors and the like have elements inside.
  const known=c=>own.includes(c)&&tags.includes(c.localName)&&(!c.children.length||/^(link|author|copyright)$/.test(c.localName));
  for(const tag of tags)for(const c of own)if(c.localName===tag&&known(c))copy.append(renew(c,doc));
  const parts=own.filter(c=>c.localName===nested);
  const rest=[...source.children].filter(c=>!known(c)&&!parts.includes(c)).flatMap(c=>own.includes(c)&&c.localName==='extensions'?[...c.children]:[c]);
  if(rest.length){
    const extensions=copy.appendChild(doc.createElementNS(GPX,'extensions'));
    for(const c of rest)extensions.append(c.namespaceURI?doc.importNode(c,true):renew(c,doc,BARE));
  }
  for(const c of parts)copy.append(adopt(c,doc,POINT_TAGS));
  return clean(copy);
}
// Files name their encoding themselves. Old programs write another one than they say, that shows in UTF-8.
function decode(buffer){
  const bytes=new Uint8Array(buffer),read=(name,fatal)=>new TextDecoder(name,{fatal}).decode(buffer);
  if(bytes[0]===0xff&&bytes[1]===0xfe)return read('utf-16le');
  if(bytes[0]===0xfe&&bytes[1]===0xff)return read('utf-16be');
  const named=/^\s*<\?xml[^>]*?encoding\s*=\s*["']([\w.:-]+)["']/.exec(new TextDecoder('latin1').decode(bytes.subarray(0,300)))?.[1]||'utf-8';
  if(!/^utf-?8$/i.test(named))return read(named);
  try{return read('utf-8',true)}catch{return read('windows-1252')}
}
// A reason to show the user. Every other error gets the general message.
class FileProblem extends Error{}
const MAX_BYTES=5000000,MAX_POINTS=20000;
function readGpx(buffer){
  const foreign=kind=>new FileProblem(kind+'-Dateien kann die App noch nicht öffnen. Exportiere die Aufzeichnung als GPX.');
  // The name of a file can be wrong, so its content counts.
  const begin=new TextDecoder('latin1').decode(new Uint8Array(buffer,0,Math.min(12,buffer.byteLength)));
  if(begin.slice(8)==='.FIT')throw foreign('FIT');
  if(begin.startsWith('PK'))throw foreign('ZIP- und KMZ');
  const xml=decode(buffer);
  if(/<!DOCTYPE/i.test(xml))throw Error();
  const doc=new DOMParser().parseFromString(xml,'application/xml'),root=doc.documentElement;
  if(doc.querySelector('parsererror'))throw new FileProblem('Die Datei ist beschädigt oder keine GPX-Datei. Deine Strecke bleibt unverändert.');
  if(root.localName==='TrainingCenterDatabase')throw foreign('TCX');
  if(root.localName==='kml')throw foreign('KML');
  const segments=[...doc.querySelectorAll('trkseg')].filter(s=>s.querySelector('trkpt'));
  if(new Set(segments.map(s=>s.parentNode)).size>1)throw new FileProblem('Diese Datei enthält mehrere Tracks. Öffnen lassen sich Dateien mit genau einem Track.');
  if(!segments.length){
    const only=childrenOf(root,'rte').length?'eine geplante Route':childrenOf(root,'wpt').length?'Wegpunkte':null;
    if(only)throw new FileProblem('Diese Datei enthält nur '+only+'. Öffne eine GPX-Datei mit einer Trackaufzeichnung.');
  }
  return {root,segments};
}
// What the file holds besides the track, for the summary before saving.
function besides(root){
  const n=tag=>childrenOf(root,tag).length,list=[];
  if(n('wpt'))list.push(n('wpt')===1?'1 Wegpunkt':n('wpt')+' Wegpunkte');
  if(n('rte'))list.push(n('rte')===1?'1 Route':n('rte')+' Routen');
  return list.join(', ');
}
// What cannot go along. Totals of a track or a segment would be wrong after a change.
const TOTALS=/(^|Track|Segment|Lap)(Stats|Statistics)/i;
function losses(root){
  const track=root.querySelector('trkseg')?.parentNode,list=[];
  if(childrenOf(track,'trkseg').some(s=>childrenOf(s,'extensions').length)||childrenOf(track,'extensions').some(e=>[...e.children].some(c=>TOTALS.test(c.localName))))list.push('Gespeicherte Summen und Zusatzdaten ganzer Abschnitte fallen weg.');
  if([root,...root.querySelectorAll('*')].some(harmful))list.push('Eingebetteter Programmcode fällt weg.');
  return list;
}
// GPX 1.0 writes a link as two texts.
function oldLink(source,doc){
  const link=doc.createElementNS(GPX,'link'),text=childrenOf(source,'urlname')[0]?.textContent.trim();
  link.setAttribute('href',childrenOf(source,'url')[0].textContent.trim());
  if(text)link.appendChild(doc.createElementNS(GPX,'text')).textContent=text;
  return clean(link);
}
// Head of the new file: metadata, waypoints and routes. first: the new start time, begun: the old one.
function writeHead(root,source,{name,oldName,first,begun}){
  const doc=root.ownerDocument;
  for(const m of childrenOf(source,'metadata').slice(0,1)){
    const copy=root.appendChild(adopt(m,doc,META_TAGS));
    // The area is no longer right after a change.
    for(const c of childrenOf(copy,'bounds'))c.remove();
    for(const c of childrenOf(copy,'name'))if(oldName&&c.textContent.trim()===oldName)c.textContent=name;
    // Many programs put the start here. A course has no times at all.
    for(const c of childrenOf(copy,'time'))if(first===null)c.remove();else if(parseTime(c.textContent)===begun)c.textContent=first;
    if(first===null)for(const c of childrenOf(copy,'extensions'))c.remove();
    if(!copy.children.length)copy.remove();
  }
  // GPX 1.0 has these fields directly below the root.
  const text=tag=>childrenOf(source,tag)[0]?.textContent.trim(),old=source.namespaceURI!==GPX&&!childrenOf(source,'metadata').length;
  if(old&&['name','desc','author','url','time','keywords'].some(text)){
    const head=root.appendChild(doc.createElementNS(GPX,'metadata')),add=(parent,tag,value)=>{const e=parent.appendChild(doc.createElementNS(GPX,tag));if(value)e.textContent=value;return e};
    for(const tag of ['name','desc'])if(text(tag))add(head,tag,tag==='name'&&text(tag)===oldName?name:text(tag));
    if(text('author'))add(add(head,'author'),'name',text('author'));
    if(text('url'))head.append(oldLink(source,doc));
    if(text('time')&&first!==null)add(head,'time',parseTime(text('time'))===begun?first:text('time'));
    if(text('keywords'))add(head,'keywords',text('keywords'));
  }
  for(const [tag,tags,nested] of [['wpt',POINT_TAGS],['rte',ROUTE_TAGS,'rtept']])for(const c of childrenOf(source,tag)){
    const copy=root.appendChild(adopt(c,doc,tags,nested));
    if(first===null)for(const e of [copy,...copy.children])for(const t of childrenOf(e,'time','extensions'))t.remove();
  }
}
// The fields of the track itself. fixed: those the user or the app decides.
function writeTrack(trk,source,fixed,extended){
  const doc=trk.ownerDocument;
  const fields=source?[...source.children].filter(c=>c.namespaceURI===source.namespaceURI):[];
  for(const tag of ROUTE_TAGS){
    if(tag in fixed){
      if(fixed[tag])trk.appendChild(doc.createElementNS(GPX,tag)).textContent=fixed[tag];
    }else for(const c of fields.filter(c=>c.localName===tag))trk.append(clean(renew(c,doc)));
    if(tag==='link'&&fields.some(c=>c.localName==='url'))trk.append(oldLink(source,doc));
  }
  if(extended)writeExtensions(trk,source);
}
// Of a track or the whole file.
function writeExtensions(target,source){
  const doc=target.ownerDocument;
  const inside=[...source?.children||[]].filter(c=>c.localName==='extensions').flatMap(e=>[...e.children]).filter(c=>!TOTALS.test(c.localName)&&!harmful(c));
  if(!inside.length)return;
  const extensions=target.appendChild(doc.createElementNS(GPX,'extensions'));
  for(const c of inside)extensions.append(c.namespaceURI?doc.importNode(c,true):renew(c,doc,BARE));
  clean(extensions);
}
