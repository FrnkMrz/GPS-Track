// A01: a silent story in the header, as long as the header has room and nobody switched it off. The M of the logo turns into a figure that prepares, runs, stops here and there and goes home to bed.
// Story and figures come from their own project, see vendor/strichlauf and docs/entwicklung.md. Scenes are only drawn there. When the strip is seen is up to style.css.
const story=strichlauf({
  strip:$('story'),watch:$('storyWatch'),calm,units:()=>units,language:()=>language,
  label:playing=>playing?say`Geschichte anhalten`:say`Geschichte weitererzählen`,
  // The strokes of the M in the order torso, legs, arms, and its dot.
  start:{mark:document.querySelector('#about svg'),strokes:[[[32,25],[51.5,72]],[[32,25],[20,52],[10,77]],[[86,47],[88,62],[90,77]],[[51.5,72],[58,62],[65.5,50]],[[51.5,72],[58,62],[65.5,50]]],dot:[78,23],weight:14.5,radius:11.5}
});
function showStory(){
  document.body.classList.toggle('storyless',!storyOn);
  $('storySwitch').ariaChecked=storyOn;
}
$('storySwitch').onclick=()=>{storyOn=!storyOn;keepView({story:storyOn?undefined:false});showStory()};
showStory();
