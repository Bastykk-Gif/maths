// Records partagés entre tous les joueurs (Firestore, sans compte). Sur claude.ai : records de l'appareil seulement.
const CFG=/claude/.test(location.hostname)?null:{p:'quete-des-heures'};
const B=CFG&&`https://firestore.googleapis.com/v1/projects/${CFG.p}/databases/(default)/documents`;
const val=v=>v===undefined?undefined:v.stringValue!==undefined?v.stringValue:+(v.integerValue??v.doubleValue??0);
const wait=(p,ms=9000)=>Promise.race([p,new Promise((_,k)=>setTimeout(()=>k(new Error('lent')),ms))]);
export const on=!!CFG;
export const C={runs:null,w:[],err:false};
async function best(tab,n){const r=await wait(fetch(`${B}/quete/${tab}:runQuery`,{method:'POST',body:JSON.stringify({structuredQuery:{from:[{collectionId:'scores'}],orderBy:[{field:{fieldPath:'t'},direction:'ASCENDING'}],limit:n}})}));if(!r.ok)throw new Error(r.status);return(await r.json()).filter(x=>x.document).map(x=>{const f=x.document.fields;return{n:String(val(f.n)||'?').slice(0,12),t:val(f.t),a:val(f.a),q:val(f.q)}})}
export async function pull(){if(!on)return;try{const[r,...w]=await Promise.all([best('partie',10),...[0,1,2,3,4,5].map(k=>best('m'+k,1))]);C.runs=r;C.w=w.map(x=>x[0]);C.err=false}catch(e){C.err=true}}
/* envoi ; en cas de coupure, le score attend et repart la fois suivante */
const KEY='quete-attente';let Q=[];try{Q=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(Q.slice(-20)))}catch(e){}};
async function put(tab,o){const id=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(36).padStart(2,'0')).join('').slice(0,20),name=`projects/${CFG.p}/databases/(default)/documents/quete/${tab}/scores/${id}`,f={n:{stringValue:o.n},t:{integerValue:String(Math.round(o.t))}};if(tab==='partie'){f.a={integerValue:String(o.a)};f.q={integerValue:String(o.q)}}
  const r=await wait(fetch(`${B}:commit`,{method:'POST',body:JSON.stringify({writes:[{update:{name,fields:f},updateTransforms:[{fieldPath:'d',setToServerValue:'REQUEST_TIME'}],currentDocument:{exists:false}}]})}));if(!r.ok&&r.status!==400&&r.status!==403)throw new Error(r.status)}
let busy=null;async function flush(){while(Q.length){try{await put(...Q[0])}catch(e){break}Q.shift();keep()}}
export function push(tab,o){if(!on)return Promise.resolve();Q.push([tab,{n:o.n,t:o.t,a:o.a,q:o.q}]);keep();return busy=(busy||Promise.resolve()).then(flush)}
if(on&&Q.length)busy=flush();
