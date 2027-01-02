// Language and units. Both follow the browser until somebody chooses at the lower edge of the map.
// German stands in the code and in index.html, the other languages in texts-en.js, texts-fr.js and texts-it.js. check.cjs reports a missing one.
const TEXTS={en:ENGLISH,fr:FRENCH,it:ITALIAN},LANGUAGES=['de',...Object.keys(TEXTS)];
const VIEW_KEY='missingmile-ansicht';
// Plain function without page access, checked by check.cjs. Miles where road signs show them.
function browserView(tag){
  let locale;
  try{locale=new Intl.Locale(tag).maximize()}catch{locale=new Intl.Locale('en')}
  return {language:LANGUAGES.includes(locale.language)?locale.language:'en',units:['US','GB','LR'].includes(locale.region)?'mi':'km'};
}
let {language,units}=browserView(navigator.language),storyOn=true;
// Only what was chosen is stored. What is undefined goes, and with the last choice the whole entry.
function keepView(change){
  try{
    let kept;
    try{kept=JSON.parse(localStorage.getItem(VIEW_KEY))}catch{}
    const view=JSON.stringify({...(kept&&typeof kept==='object'&&!Array.isArray(kept)?kept:{}),...change});
    if(view==='{}')localStorage.removeItem(VIEW_KEY);else localStorage.setItem(VIEW_KEY,view);
  }catch{}
}
try{
  // Only known values are taken over.
  const chosen=JSON.parse(localStorage.getItem(VIEW_KEY));
  if(LANGUAGES.includes(chosen?.language))language=chosen.language;
  if(['km','mi'].includes(chosen?.units))units=chosen.units;
  if(chosen?.story===false)storyOn=false;
}catch{}
// say`Lücke ${n}` gives the text in the chosen language. Its other forms have {} at the same place, or {1}, {2} in another order.
function say(parts,...values){
  const german=typeof parts==='string'?parts:parts.join('{}');
  let next=0;
  return (TEXTS[language]?.[german]??german).replace(/\{(\d?)\}/g,(_,n)=>values[n?n-1:next++]);
}
const MILE=1609.344,FOOT=.3048;
const perUnit=()=>units==='mi'?MILE:1000;
// The number alone, for the large display. far adds the unit.
const km=meters=>(meters/perUnit()).toFixed(2).replace('.',language==='en'?'.':',');
const far=meters=>km(meters)+' '+units;
// Short distances. Feet are rounded, since a threshold of 30 m is no exact number of feet.
const near=meters=>units==='mi'?(meters<15?Math.round(meters/FOOT):Math.round(meters/FOOT/10)*10)+' ft':Math.round(meters)+' m';
const height=meters=>units==='mi'?Math.round(meters/FOOT)+' ft':meters+' m';
const pace=(ms,meters)=>formatDuration(ms/meters*perUnit())+' min/'+units;
// The fixed texts of the page: every piece of text and every label, with its German original.
let fixedTexts=null;
function translatePage(){
  if(!fixedTexts){
    fixedTexts=[];
    const foreign=e=>e.closest('[lang]')!==document.documentElement||e.closest('script,style,.leaflet-control-container');
    const walker=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT);
    for(let node;node=walker.nextNode();)if(/\p{L}/u.test(node.data)&&!foreign(node.parentElement)){
      const current=node,[,before,text,after]=/^(\s*)([^]*?)(\s*)$/.exec(node.data);
      fixedTexts.push([text,value=>{current.data=before+value+after}]);
    }
    for(const name of ['aria-label','title','placeholder','alt'])for(const e of document.querySelectorAll('['+name+']'))if(!foreign(e)){
      fixedTexts.push([e.getAttribute(name),value=>e.setAttribute(name,value)]);
    }
  }
  document.documentElement.lang=language;
  for(const [german,write] of fixedTexts)write(say(german));
  const privacy=document.querySelector('#start a[href^="datenschutz/"]');
  if(privacy)privacy.setAttribute('href','datenschutz/'+(language==='de'?'':'#'+language));
  document.getElementById('unit').textContent=units;
}
