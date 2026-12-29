import * as Au from './audio.js?v=48dce47e';
export const $=i=>document.getElementById(i);
const show=(e,k)=>$(e).classList.toggle('hide',!k);
export const vis=show;
/* sauvegarde */
const KEY='quete-des-heures-2';
export const fresh=()=>({max:0,wi:0,step:0,bonus:{},look:{sk:0,fa:0,ha:1,pa:0,pu:0},secs:10,mins:0,maxhp:3,stats:{},m:.55,s:.8,chrono:30,name:'',started:false,done:false,run:1,t:0,tw:0,ts:[0,0,0,0,0,0],bt:[],s0:null});
export let save=fresh();export const nm=t=>t.replace(/\{N\}/g,save.name||'Tim');
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s){save=Object.assign(fresh(),s);if(s.started&&s.t===undefined)save.run=0}}catch(e){}
/* records : gardés à part, une nouvelle partie ne les efface pas */
export let top={runs:[],w:[]};try{const s=JSON.parse(localStorage.getItem(KEY+'-top')||'null');if(s&&s.runs)top=s}catch(e){}
top.w=Array.from({length:6},(_,k)=>[].concat(top.w&&top.w[k]||[]).filter(o=>o&&o.t>0).slice(0,3));
export const keepTop=()=>{try{localStorage.setItem(KEY+'-top',JSON.stringify(top))}catch(e){}};
export const clearTop=()=>{top.runs=[];top.w=[[],[],[],[],[],[]];keepTop()};
export const hms=t=>{t=Math.round(t);const h=Math.floor(t/3600),m=Math.floor(t/60)%60,s=t%60,p=n=>String(n).padStart(2,'0');return(h?h+' h '+p(m)+' min '+p(s)+' s':m?m+' min '+p(s)+' s':s+' s').replace(/ /g,'\u00a0')};
const tot=()=>Object.values(save.stats).reduce((a,s)=>[a[0]+s[0],a[1]+s[1]],[0,0]);
/* fin d'un monde : renvoie le temps et dit si c'est un record */
export function worldDone(k){const t=save.tw0=save.tw;if(!save.bt.includes(k))save.bt.push(k);save.tw=0;const L=top.w[k],o=L[0],me={n:save.name||'Tim',t};let rk=0;if(t>5){L.push(me);L.sort((a,b)=>a.t-b.t);rk=L.indexOf(me)+1;L.length=Math.min(L.length,3);if(rk>3)rk=0;keepTop()}store();return{t,rk,best:rk===1,first:!o,old:o&&o.t}}
/* fin du jeu : la partie entre au tableau si les six mondes ont été battus d'affilée */
export function runDone(){if(save.run!==1||save.bt.length<6)return save.run=2,store(),null;const[a,n]=tot(),z=save.s0||[0,0],r={n:save.name||'Tim',t:save.t,a:Math.max(0,a-z[0]),q:Math.max(0,n-z[1]),d:Date.now()};top.runs.push(r);top.runs.sort((x,y)=>x.t-y.t);top.runs.length=Math.min(top.runs.length,10);save.run=2;store();keepTop();return r}
let tk=0;export function tick(d,k){if(save.run===1){save.t+=d;save.ts[k]+=d}save.tw+=d;tk+=d;if(tk>4){tk=0;store()}const e=$('tm');if(top.runs.length&&save.run===1){const b=top.runs[0].t,s=hms(save.t)+'  /  '+hms(b);if(e.dataset.s!==s){e.dataset.s=s;e.textContent='⏱ '+s;e.className=save.t<b?'':'late'}}else if(e.textContent){e.textContent='';e.dataset.s=''}}
export const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}window.claude?.hot?.snapshot?.(()=>save)};
export function resetSave(keep={}){Object.assign(save,fresh(),keep);save.s0=tot();store()}
export function stat(sk,ok){const s=save.stats[sk]||(save.stats[sk]=[0,0]);s[1]++;if(ok)s[0]++;store()}
/* cœurs */
let lastH='';
export function hearts(hp,max){const k=hp+'/'+max;if(k===lastH)return;lastH=k;let h='';for(let i=0;i<max;i++){const f=hp-i;h+=`<svg viewBox="0 0 24 24"><defs><clipPath id="hc${i}"><rect x="0" y="0" width="${f>=1?24:f>0?12:0}" height="24"/></clipPath></defs><path d="M12 21C5 15.5 2 12 2 8a5.2 5.2 0 0 1 10-2 5.2 5.2 0 0 1 10 2c0 4-3 7.500-10 13Z" fill="#2a1a38" stroke="#fff" stroke-width="1.6"/><path clip-path="url(#hc${i})" d="M12 20C5.500 15 3 11.500 3 8a4.300 4.300 0 0 1 9-1.500A4.300 4.300 0 0 1 21 8c0 3.500-2.500 7-9 12Z" fill="#ff3d5e"/></svg>`}$('hearts').innerHTML=h;$('hearts').style.setProperty('--n',max)}
export const tot_=()=>save.secs+save.mins*60;
export function secs(){const t=tot_();$('qa').disabled=t<=10&&!(Q.cur&&Q.cur.paid);$('qn').disabled=t<=5;$('sn').parentNode.classList.toggle('low',t<=5);$('sn').textContent=save.secs+' / 60 s'+(save.mins?'  ·  '+save.mins+' min':'');$('ring').style.setProperty('--k',save.secs/60*100+'%')}
/* Tic, la petite horloge ailée, dit toutes les aides dans une bulle */
export const TIC='<svg class="tq" viewBox="0 0 64 64" aria-hidden="true"><g fill="#dff4ff" stroke="#8fc8ea" stroke-width="2"><ellipse cx="11" cy="25" rx="11" ry="6" transform="rotate(24 11 25)"/><ellipse cx="53" cy="25" rx="11" ry="6" transform="rotate(-24 53 25)"/></g><g fill="#c98a1c">'+Array.from({length:10},(_,i)=>`<rect x="28.500" y="12" width="7" height="9" rx="1.500" transform="rotate(${i*36} 32 35)"/>`).join('')+'</g><circle cx="32" cy="35" r="19" fill="#f2b632"/><circle cx="32" cy="35" r="14.500" fill="#ffe58a"/><g fill="#fff" stroke="#c98a1c"><circle cx="26.500" cy="33" r="5"/><circle cx="37.500" cy="33" r="5"/></g><g fill="#222"><circle cx="27.300" cy="33.500" r="2.500"/><circle cx="38.300" cy="33.500" r="2.500"/></g><path d="M27 41q5 4 10 0" fill="none" stroke="#8a4d10" stroke-width="2" stroke-linecap="round"/></svg>';
let tt;export const B_={who:null,on:false,n:0,end:0};
export function toast(t,d=3,who=null){const e=$('toast');t=nm(t).replace(/ ([!?:;])/g,'\u00a0$1');d=Math.max(d,1.1+t.length*.045);e.innerHTML='<i class="tl_"></i>'+(who?'':TIC)+'<div><b></b><span></span></div>';e.querySelector('b').textContent=who?who.nom:'Tic';e.querySelector('span').textContent=t;B_.who=who;B_.on=true;B_.n++;B_.end=performance.now()+d*1000;e.classList.toggle('pnj',!!who);e.classList.add('on');e.style.animation='none';e.offsetWidth;e.style.animation='';if(!who){Au.play('talk',{r:1.9,v:.5});setTimeout(()=>Au.play('talk',{r:2.2,v:.4}),90)}clearTimeout(tt);tt=setTimeout(()=>{e.classList.remove('on');B_.on=false},d*1000)}
/* voix */
export function speak(t){try{const S=window.speechSynthesis;if(!S)return;S.cancel();const u=new SpeechSynthesisUtterance(t.replace(/(\d+) h (\d+)/g,'$1 heure $2').replace(/ h\b/g,' heure').replace(/\bmin\b/g,'minutes').replace(/\+ \?/g,'plus combien').replace(/=/g,'égale').replace(/ s\b/g,' secondes'));u.lang='fr-FR';u.rate=.95;const v=S.getVoices().find(v=>/^fr/i.test(v.lang));if(v)u.voice=v;S.speak(u)}catch(e){}}
/* question */
export const Q={cur:null,onNew:null,pay:null,used:false,
  clock(k){const b=$('qc');b.style.display=k===null?'none':'block';if(k!==null){b.firstChild.style.width=k*100+'%';b.firstChild.style.background=k<.2?'#e0304a':k<.5?'#f59a1a':'#2fa35a'}},
  show(q,done,n,onNew){if(q===this.cur&&!$('q').classList.contains('hide')&&onNew===undefined){this.pips(done,n);show('qh',0);return}this.onShow&&this.onShow(q,done||0);this.cur=q;this.onNew=onNew;this.used=!!q.paid;$('q').classList.remove('ok');$('qt').textContent=q.t;this.pips(done,n);show('qh',0);show('qn',!!onNew);show('qa',!!q.hint);secs();if(q.paid)this.indice();const e=$('q');e.classList.remove('hide');e.style.animation='none';e.offsetWidth;e.style.animation=''},
  pips(done,n){$('qp').innerHTML=n>1?Array.from({length:n},(_,i)=>`<i class="${i<done?'on':''}"></i>`).join(''):''},
  right(done,n){this.pips(done,n);show('qh',0);$('q').classList.add('ok')},
  indice(){if(!this.cur||!this.cur.hint)return;if(!this.used){if(this.pay&&!this.pay())return;this.used=this.cur.paid=true}if(B_.on&&!B_.who){clearTimeout(tt);$('toast').classList.remove('on');B_.on=false}$('qh').innerHTML=TIC+'<div><b class="tn">Tic</b> '+this.cur.hint+'</div>';Au.play('talk',{r:1.9,v:.5});show('qh',1)},
  corr(pre=''){if(!this.cur)return;$('qh').innerHTML=(pre?'<b>'+pre+'</b> ':'')+(this.cur.a?'Réponse : <b>'+this.cur.a+'</b><br>':'')+(this.cur.a?this.cur.tip.replace('>?<','>'+this.cur.a+'<').replace('Blanc : ?','Blanc : '+this.cur.a):this.cur.tip);show('qh',1)},
  hide(){this.cur=null;show('q',0);show('qh',0)}};
const blur=e=>{e.currentTarget.blur();$('c').focus({preventScroll:true})};
$('qs').onclick=e=>{Q.cur&&speak(Q.cur.t);blur(e)};$('qa').onclick=e=>{Q.indice();blur(e)};$('qn').onclick=e=>{if(Q.onNew&&(!Q.swap||Q.swap()))Q.onNew();blur(e)};
export function boss(name,k){show('boss',name!==null);if(name)$('bn').textContent=name;if(k!==undefined)document.querySelector('#bar i').style.width=k*100+'%'}
export function card(t,s){if(t===null)return $('card').classList.remove('on');const nb=x=>nm(x).replace(/ ([!?:;/])/g,'\u00a0$1').replace(/\/ /g,'/\u00a0'),c=$('ct');c.style.fontSize='';c.textContent=nb(t);$('cs').textContent=nb(s||'');$('cs').style.display=s?'':'none';$('card').classList.add('on');const m=innerWidth-28;if(c.scrollWidth>m)c.style.fontSize=Math.floor(parseFloat(getComputedStyle(c).fontSize)*m/c.scrollWidth*.97)+'px'}
export const fade=k=>$('fade').style.opacity=k;
export const cine=k=>{$('cine').classList.toggle('on',!!k);document.body.classList.toggle('cin',!!k);$('hud').classList.toggle('off',!!k)};
/* dialogues */
export const D={on:false,full:'',n:0,t:0,go:false,
  start(who,t){this.on=true;this.full=t=nm(t);this.n=0;this.t=0;this.go=false;$('dn').textContent=who;$('dt').textContent='';(document.body.classList.add('dit'),show('dlg',1))},
  next(){if(!this.on)return;if(this.n<this.full.length){this.n=this.full.length;$('dt').textContent=this.full}else this.go=true},
  upd(d){if(!this.on||this.n>=this.full.length)return;this.t+=d*46;const k=Math.min(this.full.length,Math.floor(this.t));if(k>this.n){if(Math.floor(k/3)>Math.floor(this.n/3))Au.play('talk',{r:.9+Math.random()*.35,v:.7});this.n=k;$('dt').textContent=this.full.slice(0,k)}},
  end(){this.on=false;(document.body.classList.remove('dit'),show('dlg',0))}};
$('dlg').onclick=()=>D.next();
/* cadran à régler */
export function clockPanel({add,ok,quit}){const p=$('panel');p.innerHTML='<div class="r" id="cdl"><span>Fais tourner les aiguilles</span><span><b style="color:#d9480f">■</b> heures &nbsp;<b style="color:#1f5fc4">■</b> minutes</span></div><div class="r"><button class="no">Quitter</button><button class="ok">Valider ✔</button></div>';show('panel',1);document.body.classList.add('pan');p.querySelector('.ok').onclick=ok;p.querySelector('.no').onclick=quit;
  return{key(e){const d={ArrowRight:5,ArrowLeft:-5,ArrowUp:60,ArrowDown:-60,KeyD:5,KeyA:-5,KeyW:60,KeyS:-60}[e.code];if(d)return add(d);if(e.code==='Enter'||e.code==='Space')ok();if(e.code==='Escape')quit()},f(){}}}
/* cadenas à chiffres */
export function lockPanel({fields,ok,quit}){const p=$('panel');p.innerHTML='<div class="r">'+fields.map(u=>`<input inputmode="none" readonly aria-label="${u}"><span style="font-size:22px">${u}</span>`).join('')+'</div><div id="pad">'+['1','2','3','4','5','⌫','6','7','8','9','0','➡'].map(k=>`<button>${k}</button>`).join('')+'</div><div class="r"><button class="no">Quitter</button><button class="ok">Valider ✔</button></div>';show('panel',1);document.body.classList.add('pan');const I=[...p.querySelectorAll('input')];let s=0;const mx=fields.length>1?2:4;const sel=i=>{s=i;I.forEach((e,k)=>e.classList.toggle('sel',k===i))};sel(0);I.forEach((e,i)=>e.onpointerdown=()=>sel(i));
  const type=k=>{if(k==='⌫')I[s].value=I[s].value.slice(0,-1);else if(k==='➡')sel((s+1)%I.length);else{if(I[s].value.length>=mx){if(s<I.length-1)sel(s+1);else I[s].value=''}I[s].value+=k;if(mx===2&&s===0&&(I[0].value.length===2||(fields[0]==='h'&&+k>2)))sel(1)}Au.play('ui',{v:.5})};p.querySelectorAll('#pad button').forEach(b=>b.onclick=()=>type(b.textContent));const go=()=>{if(I.some(e=>e.value==='')){const v=I.findIndex(e=>e.value==='');sel(v);return toast('Il manque les '+(fields[v]==='h'?'heures':fields[v]==='min'?'minutes':fields[v])+' !')};ok(I.map(e=>+e.value),()=>{I.forEach(e=>e.value='');sel(0)})};p.querySelector('.ok').onclick=go;p.querySelector('.no').onclick=quit;
  return{key(e){const m=/^(?:Digit|Numpad)(\d)$/.exec(e.code);if(m)type(m[1]);else if(/^\d$/.test(e.key))type(e.key);else if(e.code==='Backspace')type('⌫');else if(e.code==='Tab'||e.code==='ArrowRight'){e.preventDefault();type('➡')}else if(e.code==='Enter'||e.code==='NumpadEnter')go();else if(e.code==='Escape')quit()}}}
export const closePanel=()=>{show('panel',0);document.body.classList.remove('pan')};

/* écran de chargement */
const TIPS=['1 heure = 60 minutes. 1 minute = 60 secondes.','Une demi-heure, c\'est 30 minutes. Un quart d\'heure, c\'est 15.','Les coffres secrets donnent un cœur de plus.','La grande aiguille montre les minutes.','Roule pour passer à travers les attaques.','Lève ton bouclier : il renvoie les boules des monstres.','Bouclier levé pile au bon moment : le monstre est sonné !','Bloqué ? Un indice coûte 10 secondes.','Pour dépasser l\'heure, va d\'abord jusqu\'à 60.','Chaque monde bat son propre record.','De 100 à 60, il y a 40 : 100 min, c\'est 1 h 40.'];
let lk=0,lt_=Math.floor(Math.random()*TIPS.length);
export const LD={
  on(t,i,p=0){lk=p;$('ldt').textContent=t;$('ldi').textContent=i;$('ldp').textContent=TIPS[lt_=(lt_+1)%TIPS.length];const b=$('ldb');b.style.transition='none';b.style.width=p*100+'%';b.offsetWidth;b.style.transition='';this.set(p);$('ld').classList.add('on')},
  set(p){lk=Math.max(lk,Math.min(1,p));$('ldb').style.width=lk*100+'%';$('ldn').textContent='Chargement\u00a0: '+Math.round(lk*100)+'\u00a0%'},
  off(){$('ld').classList.remove('on')}};
