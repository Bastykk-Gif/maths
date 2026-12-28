// Musique orchestrale en boucle + bruitages.
let want=null,ctx,mus,sfx,rev,cur=null,META={};const buf={},pend={};
export const vol={m:.55,s:.8};
const SF='swing1 swing2 swing3 spin roll hit pop boing shoot shock bridge hurt step glass talk ui bell0 bell1 bell2 bell3 tick gong good bad solve chest fanfare heal roar power jump coin land break'.split(' ');
const get=n=>pend[n]||(pend[n]=fetch('a/'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((ok,ko)=>ctx.decodeAudioData(b,ok,ko))).then(b=>buf[n]=b).catch(()=>{delete pend[n];return null}));
export async function init(){
  if(ctx){ctx.resume&&ctx.resume();return}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  try{ctx=new C()}catch(e){return}
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-10;comp.ratio.value=5;comp.connect(ctx.destination);
  mus=ctx.createGain();sfx=ctx.createGain();mus.gain.value=vol.m;sfx.gain.value=vol.s;mus.connect(comp);sfx.connect(comp);
  ctx.resume&&ctx.resume();MP=fetch('a/meta.json').then(r=>r.json()).then(m=>META=m).catch(()=>{});SF.forEach(get);if(want){const n=want;want=null;music(n)}
}
export function setVol(){if(!ctx)return;mus.gain.setTargetAtTime(vol.m,ctx.currentTime,.1);sfx.gain.setTargetAtTime(vol.s,ctx.currentTime,.05)}
export function duck(k,t=.3){if(ctx&&cur&&cur.g)cur.g.gain.setTargetAtTime(k,ctx.currentTime,t)}
let MP=null,mid=0;
export async function music(n){
  if(want===n)return;want=n;if(!ctx)return;const id=++mid;
  const b=n&&(buf[n]||await get(n));await MP;if(id!==mid)return;
  if(cur){const o=cur;o.g.gain.setTargetAtTime(0,ctx.currentTime,.45);setTimeout(()=>{try{o.s.stop()}catch(e){}},2500);if(o.n!==n&&!SF.includes(o.n)){delete buf[o.n];delete pend[o.n]}cur=null}
  if(!b)return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=true;s.loopStart=.2;s.loopEnd=.2+(META[n]||b.duration-.45);g.gain.value=0;g.gain.setTargetAtTime(1,ctx.currentTime,.4);s.connect(g);g.connect(mus);s.start(0,.2);cur={s,g,n};
}
export const restart=()=>{const n=want;if(cur&&cur.n===n)return;want=null;music(n)};
export function play(n,{v=1,r=1,pan=0}={}){if(!ctx||!buf[n]||ctx.state!=='running')return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf[n];s.playbackRate.value=r;g.gain.value=v;s.connect(g);if(ctx.createStereoPanner&&pan){const p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(sfx)}else g.connect(sfx);s.start()}
export const suspend=b=>{if(ctx)b?ctx.suspend():ctx.resume()};
export const state=()=>({ctx:ctx&&ctx.state,want,cur:cur&&cur.n,n:Object.keys(buf).length});
