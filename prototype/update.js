// A19: a page left open, above all the app on the home screen, says when a newer version is online. It never reloads by itself.
// The website carries its own number, see site.cjs. The demo has none and asks nothing.
let ownVersion=document.querySelector('meta[name=version]').content,lastLook=Date.now(),declined='';
const LOOK_PAUSE=60*1000,LOOK_EVERY=30*60*1000;
async function lookForUpdate(){
  if(!ownVersion||document.hidden||Date.now()-lastLook<LOOK_PAUSE)return;
  lastLook=Date.now();
  try{
    const response=await fetch('version.json',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(10000)});
    const {version}=await response.json();
    if(!response.ok||typeof version!=='string'||!version||version===declined)return;
    // Called back in the meantime: then there is nothing new any more.
    $('update').dataset.version=version;
    $('update').hidden=version===ownVersion;
  }catch{}
}
document.addEventListener('visibilitychange',lookForUpdate);
addEventListener('pageshow',lookForUpdate);
setInterval(lookForUpdate,LOOK_EVERY);
$('updateNow').onclick=async()=>{
  // Phones do not ask before leaving a page, so the question is asked here.
  if(dirty&&!await ask(say`Neue Version laden? Deine Strecke ist noch nicht gespeichert und geht verloren.`,say`Neu laden`))return;
  dirty=false;
  location.reload();
};
$('updateLater').onclick=()=>{
  declined=$('update').dataset.version;
  $('update').hidden=true;
  $('map').focus({preventScroll:true});
};
