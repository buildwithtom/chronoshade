// A deliberately stylized, location-free model of daylight.
export const DAY = 1440;
export const wrap = minute => ((minute % DAY) + DAY) % DAY;
export const localMinute = (date = new Date()) => date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
const mix = (a,b,t) => a+(b-a)*t;
const clamp = (v,min,max) => Math.max(min,Math.min(max,v));
const smooth = t => t*t*(3-2*t);
const rgb = (a,b,t) => '#' + [0,2,4].map(i => Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('');
// Each row: hour, wall, floor, sky top, sky horizon, light, strength.
const frames = [
  [0,'343d4b','252d38','101c35','4c5b75','b4c7ed',.06],
  [4,'343d4b','252d38','101c35','4c5b75','b4c7ed',.06],
  [6,'8d796d','66564b','5b779a','efab81','ffd1a3',.22],
  [8,'c7b9a2','9e8c71','6c9cbd','e9d8b8','ffe4b3',.84],
  [12,'ddd6bf','afa58d','73a8ce','e6e7d7','fff1cb',.96],
  [16,'c6ac85','9e805c','729abd','f2d2a1','ffdb92',.88],
  [18,'95705e','705044','6b769d','ed986d','ffb36e',.42],
  [20,'424458','34303c','243455','796b85','c4c5e9',.08],
  [24,'343d4b','252d38','101c35','4c5b75','b4c7ed',.06]
];
export function phaseAt(minute) {
  const h=wrap(minute)/60;
  if(h<4 || h>=22) return 'The quiet hours';
  if(h<7) return 'First light';
  if(h<11) return 'The morning unfolds';
  if(h<14) return 'The sun at its height';
  if(h<17) return 'The long afternoon';
  if(h<19) return 'The last of the gold';
  return 'The blue hour';
}
export function lightAt(minute) {
  const h=wrap(minute)/60;
  const i=frames.findIndex(row=>row[0]>h);
  const a=frames[i-1], b=frames[i];
  const t=smooth((h-a[0])/(b[0]-a[0]));
  const [wall,floor,skyTop,skyBottom,light]=[1,2,3,4,5].map(n=>rgb(a[n],b[n],t));
  const strength=mix(a[6],b[6],t);
  const progress=clamp((h-6)/12,0,1);
  const elevation=Math.max(0,Math.sin(progress*Math.PI));
  // Stylized perspective: a window's lower and upper edges project onto the floor.
  const offset=mix(240,-240,progress);
  const nearY=480+35*(1-elevation);
  const farY=nearY+100+170*(1-elevation);
  const nearX=430+offset*.45, farX=430+offset;
  const nearWidth=100, farWidth=135+45*(1-elevation);
  const corners=[[nearX-nearWidth,nearY],[nearX+nearWidth,nearY],[farX+farWidth,farY],[farX-farWidth,farY]];
  const midpoint=(p,q)=>p.map((n,j)=>(n+q[j])/2);
  const [p,q,r,s]=corners;
  const pair = point => point.map(n=>n.toFixed(1)).join(',');
  const shadow='M'+pair(midpoint(p,q))+'L'+pair(midpoint(s,r))+'M'+pair(midpoint(p,s))+'L'+pair(midpoint(q,r));
  const night=clamp((.3-strength)/.24,0,1);
  return {
    wall,floor,skyTop,skyBottom,light,strength,night,
    wallBottom:rgb(wall.slice(1),'242625',.28),
    leftDark:rgb(wall.slice(1),'14191e',.72),
    leftLight:rgb(wall.slice(1),'222625',.40),
    right:rgb(wall.slice(1),'202523',.52),
    ceiling:rgb(wall.slice(1),'202523',.59),
    floorBottom:rgb(floor.slice(1),'151b21',.45),
    points:corners.map(pair).join(' '),shadow,
    orbX:mix(348,514,progress),
    orbY:320-190*elevation,
    phase:phaseAt(minute)
  };
}
