import {DAY, wrap, localMinute, lightAt} from './light.mjs';
const $=id=>document.getElementById(id);
const range=$('time'), live=$('live'), play=$('play'), full=$('fullscreen');
let mode='live', minute=localMinute(), previous=0, lastRender=-Infinity, frame=0;
const set=(id,attr,value)=>$(id).setAttribute(attr,String(value));
function render(value) {
  const l=lightAt(value);
  const stops={'wall-top':l.wall,'wall-bottom':l.wallBottom,'left-dark':l.leftDark,'left-light':l.leftLight,'floor-top':l.floor,'floor-bottom':l.floorBottom,'sky-top':l.skyTop,'sky-bottom':l.skyBottom,'glow-color':l.light,'beam-color':l.light,'beam-end':l.light};
  for(const [id,color] of Object.entries(stops)) set(id,'stop-color',color);
  set('right-wall','fill',l.right); set('ceiling','fill',l.ceiling);
  set('window-jamb','fill',l.leftLight); set('window-sill','fill',l.wallBottom);
  set('plinth-top','fill',l.wallBottom); set('plinth-front','fill',l.right); set('plinth-side','fill',l.leftDark);
  set('wall-glow','opacity',l.strength*.7);
  set('sunlight','opacity',l.strength); set('stars','opacity',l.night*.85);
  set('celestial','cx',l.night>.5?480:l.orbX);
  set('celestial','cy',l.night>.5?172:l.orbY);
  set('celestial','r',l.night>.5?13:23);
  set('celestial','fill',l.light); set('celestial','opacity',.45+l.strength*.55);
  set('light-patch','points',l.points); set('light-core','points',l.points);
  set('cross-shadow','d',l.shadow);
  range.value=String(Math.floor(wrap(value)));
  range.setAttribute('aria-valuetext',l.phase);
  if($('phase').textContent!==l.phase) $('phase').textContent=l.phase;
}
function changeMode(next) {
  mode=next;
  const isLive=mode==='live', playing=mode==='play';
  $('mode-label').dataset.mode=isLive?'live':'preview';
  // Preserve the indicator dot while replacing its text.
  $('mode-label').lastChild.textContent=isLive?' Local time':' Preview';
  $('mode-hint').textContent=isLive?'Following your clock':playing?'A day in one minute':'Exploring the light';
  live.setAttribute('aria-pressed',String(isLive));
  play.setAttribute('aria-pressed',String(playing));
  $('play-label').textContent=playing?'Pause the day':'Play the day';
  $('play-icon').textContent=playing?'Ⅱ':'▷';
  previous=0;
  if(isLive) minute=localMinute();
  render(minute);
}
function tick(now) {
  if(mode==='play') {
    if(previous) minute=wrap(minute+Math.min(now-previous,100)*DAY/60000);
    previous=now;
    if(now-lastRender>=33){render(minute);lastRender=now;}
  } else if(mode==='live' && now-lastRender>=1000) {
    minute=localMinute();render(minute);lastRender=now;
  }
  frame=requestAnimationFrame(tick);
}
range.addEventListener('input',()=>{minute=Number(range.value);changeMode('preview');});
live.addEventListener('click',()=>changeMode('live'));
play.addEventListener('click',()=>changeMode(mode==='play'?'preview':'play'));
if(!document.documentElement.requestFullscreen || !document.fullscreenEnabled) full.hidden=true;
else {
  full.addEventListener('click',async()=>{
    try {
      if(document.fullscreenElement) await document.exitFullscreen();
      else await document.querySelector('.scene').requestFullscreen();
    } catch { full.title='Fullscreen is not available in this browser'; }
  });
  $('exit-fullscreen').addEventListener('click',()=>{if(document.fullscreenElement) document.exitFullscreen().catch(()=>{});});
  document.addEventListener('fullscreenchange',()=>full.setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen'));
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(frame);previous=0;}
  else {if(mode==='live'){minute=localMinute();render(minute);}frame=requestAnimationFrame(tick);}
});
changeMode('live');
frame=requestAnimationFrame(tick);
