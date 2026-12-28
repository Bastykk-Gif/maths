// Questions sur les durées, de la plus facile à la plus dure.
export const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
export const pick=a=>a[R(0,a.length-1)];
export const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=R(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const p2=n=>String(n).padStart(2,'0');
export const hm=m=>{m=((m%1440)+1440)%1440;return Math.floor(m/60)+' h '+p2(m%60)};
export const du=m=>m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+p2(m%60)+' min':'');

/* ---- aides dessinées ---- */
export function frise(a,b,hide){
  const pts=[a],n=Math.ceil((a+1)/60)*60;
  if(n<b){pts.push(n);const l=b-(b%60);if(l>n&&l<b)pts.push(l)}
  pts.push(b);
  const W=400,x=i=>42+i*(W-84)/(pts.length-1);
  let s=`<svg viewBox="0 0 ${W} 92"><line x1="26" y1="60" x2="${W-26}" y2="60" stroke="#6b5533" stroke-width="5" stroke-linecap="round"/>`;
  pts.forEach((p,i)=>{
    const h=(hide==='fin'&&i===pts.length-1)||(hide==='debut'&&i===0);
    s+=`<circle cx="${x(i)}" cy="60" r="8" fill="${p%60?'#2b6fd6':'#e08a00'}" stroke="#fff" stroke-width="2"/><text x="${x(i)}" y="86" text-anchor="middle" font-size="17" font-weight="700" fill="#2a2116">${h?'?':hm(p)}</text>`;
    if(i){const q=(x(i-1)+x(i))/2;s+=`<path d="M${x(i-1)} 50 Q ${q} 4 ${x(i)} 50" fill="none" stroke="#d9480f" stroke-width="4"/><text x="${q}" y="20" text-anchor="middle" font-size="17" font-weight="800" fill="#d9480f">${hide==='duree'?'?':'+ '+du(p-pts[i-1])}</text>`}
  });
  return s+'</svg>';
}
function blocs(h,m,unit='min',per=60,big='1 h'){
  const n=h+(m?1:0),w=Math.min(86,380/n);let s=`<svg viewBox="0 0 400 66">`;
  for(let i=0;i<n;i++){const last=i===h,x=(400-n*w)/2+i*w;s+=`<rect x="${x+3}" y="4" width="${w-6}" height="56" rx="10" fill="${last?'#8fd19e':'#ffd166'}" stroke="#6b5533" stroke-width="2"/><text x="${x+w/2}" y="28" text-anchor="middle" font-size="16" font-weight="800" fill="#2a2116">${last?'reste':big}</text><text x="${x+w/2}" y="50" text-anchor="middle" font-size="15" fill="#2a2116">${last?m:per} ${unit}</text>`}
  return s+'</svg>';
}
function anneau(m){ // une heure en cercle, m minutes remplies
  const a=m/60*2*Math.PI,l=a>Math.PI?1:0,X=60+46*Math.sin(a),Y=60-46*Math.cos(a);
  let s=`<svg viewBox="0 0 300 120"><circle cx="60" cy="60" r="52" fill="#fff" stroke="#6b5533" stroke-width="4"/><path d="M60 60 L60 14 A46 46 0 ${l} 1 ${X} ${Y} Z" fill="#ffd166"/>`;
  for(let i=0;i<12;i++){const b=i*Math.PI/6;s+=`<line x1="${60+44*Math.sin(b)}" y1="${60-44*Math.cos(b)}" x2="${60+50*Math.sin(b)}" y2="${60-50*Math.cos(b)}" stroke="#6b5533" stroke-width="3"/>`}
  return s+`<text x="130" y="52" font-size="18" font-weight="800" fill="#b07800">Jaune : ${m} min</text><text x="130" y="80" font-size="18" font-weight="800" fill="#2a2116">Blanc : ?</text></svg>`;
}
const HINT={unites:'Pense à la grande aiguille : combien de petits traits pour un tour complet ?',memeheure:'On ne change pas d\'heure. Ajoute seulement les minutes.',heures:'Les minutes ne bougent pas. Compte seulement les heures.',dureemm:'C\'est la même heure au début et à la fin. Compare seulement les minutes.',sansret:'Deux étapes : d\'abord les heures, puis les minutes.',hversmin:'1 h = 60 min. Change chaque heure en minutes, puis ajoute le reste.',minversh:'Fais des paquets de 60. Un paquet, c\'est 1 h. Ce qui reste, ce sont les minutes.',secondes:'1 min = 60 s. Compte 60 pour chaque minute.',compl:'1 h = 60 min. Combien manque-t-il pour arriver à 60 ?',passage:'Attention, tu passes une heure ! Saute d\'abord jusqu\'à l\'heure ronde.',passage2:'Ajoute d\'abord les heures. Puis saute jusqu\'à l\'heure ronde.',dureepass:'Fais deux bonds : jusqu\'à l\'heure ronde, puis jusqu\'à la fin.',jours:'Combien ça fait pour 1 ? Ensuite, répète.',avant:'Ici, on recule dans le temps. Il faut enlever la durée.',problemes:'Que cherche-t-on : une heure ou une durée ? Dessine une ligne du temps dans ta tête.',comparer:'Mets tout en minutes avant de comparer. 1 h = 60 min.',poids:'Prends un gros poids, puis cherche ce qui manque.'};
const Q=(skill,t,a,wrong,tip,extra={})=>{
  const w=[];for(const x of wrong)if(x!==a&&!w.includes(x))w.push(x);
  return{skill,t,a,wrong:w.slice(0,2),tip,hint:HINT[skill],...extra};
};
// valeur en minutes -> étiquettes fausses crédibles
const near=(v,f,ds)=>shuffle(ds).map(d=>v+d).filter(x=>x>0&&x!==v).map(f);
const H=()=>R(8,16);

/* ---- compétences ---- */
export const SKILLS={
  unites:'Unités (1 h = 60 min...)',
  memeheure:'Ajouter des minutes sans changer d\'heure',
  heures:'Ajouter des heures entières',
  dureemm:'Durée dans la même heure',
  sansret:'Ajouter heures et minutes, sans dépasser 60',
  hversmin:'Convertir des heures en minutes',
  minversh:'Convertir des minutes en heures',
  secondes:'Minutes et secondes',
  compl:'Compléter jusqu\'à 1 h',
  passage:'Ajouter en passant à l\'heure suivante',
  passage2:'Ajouter une grande durée',
  dureepass:'Durée qui passe une heure ronde',
  jours:'Jours, semaines, années',
  avant:'Trouver l\'heure de début',
  problemes:'Petits problèmes',
  comparer:'Comparer et ranger des durées'
};
let lastU=-1,lastA=R(0,8);
/* activité, pronom, fin au plus tôt, fin au plus tard, durées possibles */
const ACT=[['Le goûter','Il',16*60+20,17*60+10,[10,15,20]],['La récré du matin','Elle',10*60+10,10*60+45,[10,15,20]],['Le petit-déjeuner','Il',7*60+20,8*60+10,[10,15,20,25]],['Le repas de midi','Il',12*60+35,13*60+20,[25,30,35,40]],['L\'histoire du soir','Elle',20*60+20,20*60+55,[10,15,20]],['Le bain','Il',18*60+40,19*60+20,[10,15,20]],['La leçon de musique','Elle',17*60+15,18*60+30,[30,40,45]],['La balade du chien','Elle',17*60+40,18*60+50,[15,20,25,30]],['Le match du mercredi','Il',15*60+10,16*60+45,[30,40,45]],['Le dessin animé','Il',17*60+20,18*60+30,[20,25,30]]];
export const G={
  unites(){
    const L=[
      ['1 h = combien de minutes ?','60 min',['100 min','30 min'],'La grande aiguille fait un tour complet : 60 minutes.'+blocs(1,0)],
      ['1 min = combien de secondes ?','60 s',['100 s','10 s'],'Dans 1 minute, il y a 60 secondes. Comme les minutes dans une heure !'],
      ['Une demi-heure, c\'est...','30 min',['50 min','15 min'],'La moitié de 60, c\'est 30.'+anneau(30)],
      ['Un quart d\'heure, c\'est...','15 min',['25 min','40 min'],'On coupe 60 en 4 parts : 15, 30, 45, 60.'+anneau(15)],
      ['1 jour = combien d\'heures ?','24 h',['12 h','60 h'],'Le jour et la nuit ensemble : 24 heures.'],
      ['Qu\'est-ce qui dure 1 seconde ?','Un clin d\'œil',['Un film','Une récré'],'Une seconde, c\'est tout petit : le temps de dire "Tic".'],
      ['Qu\'est-ce qui dure environ 1 h 30 ?','Un film',['Un éternuement','Une année'],'Une heure et demie, c\'est la durée d\'un film ou d\'un match de foot.']];
    let i;do i=R(0,L.length-1);while(i===lastU);lastU=i;const l=L[i];return Q('unites',l[0],l[1],l[2],l[3],{hint:['Regarde la grande aiguille : combien de minutes pour un tour ?','C\'est comme les minutes dans une heure.','Coupe une heure en deux.','Coupe une heure en quatre parts égales.','Compte le jour ET la nuit.','Une seconde, c\'est le temps de dire Tic.','1 h 30, c\'est plus long qu\'un repas, mais plus court qu\'une journée.'][i]});
  },
  memeheure(){
    const h=H(),m=pick([0,5,10,15,20,30]),d=pick([5,10,15,20,25].filter(x=>m+x<60)),s=h*60+m,e=s+d;
    return Q('memeheure',`Il est ${hm(s)}. Quelle heure sera-t-il dans ${d} min ?`,hm(e),[hm(e+60),...near(e,hm,[10,5,-5].filter(x=>(m+d+x)<60&&e+x!==s))],`L'heure ne bouge pas. Ajoute juste les minutes : ${m} + ${d}.`+frise(s,e,'fin'),{s,e});
  },
  heures(){
    const h=H(),m=pick([0,10,15,20,30,45]),k=R(1,4),s=h*60+m,e=s+k*60;
    return Q('heures',`Il est ${hm(s)}. Quelle heure sera-t-il dans ${k} h ?`,hm(e),[hm(s+k),hm(e+60),hm(e-60)],`Les minutes ne bougent pas. Ajoute juste les heures : ${h} + ${k}.`,{s,e});
  },
  dureemm(){
    const h=H(),m=pick([0,5,10,15,20,30]),d=pick([10,15,20,25,30,35].filter(x=>m+x<60)),s=h*60+m,e=s+d;
    return Q('dureemm',`De ${hm(s)} à ${hm(e)}, combien de temps ?`,du(d),near(d,du,[10,5,-5,15]).concat(du(m+d)),`C'est la même heure. Regarde les minutes : de ${m} à ${m+d}.`+frise(s,e,'duree'),{s,e,d});
  },
  sansret(){
    const h=H(),m=pick([0,5,10,15,20]),k=R(1,3),x=pick([10,15,20,30]),s=h*60+m,e=s+k*60+x;
    return Q('sansret',`Il est ${hm(s)}. Quelle heure sera-t-il dans ${du(k*60+x)} ?`,hm(e),[hm(s+x),hm(s+k*60),hm(e+10)],`D'abord les heures : ${h} + ${k}. Puis les minutes : ${m} + ${x}.`,{s,e});
  },
  hversmin(lv=1){
    const h=R(1,lv>1?4:3),m=h===1||(lv>0&&Math.random()<.7)?pick([5,10,15,20,30,40,45]):0,v=h*60+m;
    return Q('hversmin',`${du(v)}, c'est combien de minutes ?`,v+' min',[h*100+m+' min',...near(v,x=>x+' min',[60,-10,10,-60]),],`Chaque heure vaut 60 min. ${Array(h).fill(60).join(' + ')}${m?' + '+m:''}`+blocs(h,m));
  },
  minversh(lv=1){
    const h=R(1,lv>1?3:2),m=pick([0,5,10,15,20,30,40,45]),v=h*60+m;
    return Q('minversh',`${v} min, c'est combien ?`,du(v),[v>=100?du(Math.floor(v/100)*60+Math.min(59,v%100||5)):du(v-60||30),...near(v,du,[10,60,-10])],`Fais des paquets de 60 min. ${v} = ${Array(h).fill(60).join(' + ')}${m?' + '+m:''}`+blocs(h,m));
  },
  secondes(){
    const m=R(1,6),x=m===1||Math.random()<.45?pick([10,15,20,30,40]):0,v=m*60+x;return Q('secondes',`${m} min${x?' '+x+' s':''} = combien de secondes ?`,v+' s',[m*100+x+' s',v+60+' s',v-10+' s'],`Chaque minute vaut 60 s. ${Array(m).fill(60).join(' + ')}${x?' + '+x:''}`+blocs(m,x,'s',60,'1 min'));
  },
  compl(){
    const m=pick([10,15,20,25,30,35,40,45,50,55]),v=60-m;
    if(Math.random()<.5)return Q('compl',`${m} min + ? = 1 h`,v+' min',[(100-m)+' min',...near(v,x=>x+' min',[10,-5,5])],`1 h = 60 min. Il manque combien pour aller de ${m} à 60 ?`+anneau(m));
    const h=H(),s=h*60+m;return Q('compl',`Il est ${hm(s)}. Dans combien de temps sera-t-il ${hm(h*60+60)} ?`,v+' min',[(100-m)+' min',...near(v,x=>x+' min',[10,-5,5])],`Une heure ronde arrive quand on atteint 60 min. De ${m} à 60 ?`+anneau(m),{s,e:s+v,d:v});
  },
  passage(){
    const h=H(),m=pick([35,40,45,50,55]),d=pick([15,20,25,30].filter(x=>m+x>60)),s=h*60+m,e=s+d;
    return Q('passage',`Il est ${hm(s)}. Quelle heure sera-t-il dans ${d} min ?`,hm(e),[hm(h*60+(m+d-60)),hm(e+10),hm(e+60)],`Saute d'abord jusqu'à ${hm((h+1)*60)}, puis ajoute ce qui reste.`+frise(s,e,'fin'),{s,e});
  },
  passage2(){
    const h=H(),m=pick([20,30,35,40,45,50]),d=60*R(1,2)+pick([20,30,40,45].filter(x=>m+x>60)),s=h*60+m,e=s+d;
    return Q('passage2',`Il est ${hm(s)}. Quelle heure sera-t-il dans ${du(d)} ?`,hm(e),[hm(e-60),hm(e+10),hm(e+60)],`Ajoute d'abord les heures : ${hm(s+60*Math.floor(d/60))}. Puis les ${d%60} min.`+frise(s+60*Math.floor(d/60),e,'fin'),{s,e});
  },
  dureepass(){
    const h=H(),m=pick([35,40,45,50,55]),d=pick([20,25,30,35,40,45].filter(x=>m+x>60)),s=h*60+m,e=s+d;
    return Q('dureepass',`De ${hm(s)} à ${hm(e)}, combien de temps ?`,du(d),[du(d+60),...near(d,du,[10,-5,15,5])],`Deux bonds : jusqu'à ${hm((h+1)*60)}, puis jusqu'à ${hm(e)}. Additionne-les.`+frise(s,e,''),{s,e,d});
  },
  jours(){
    const t=R(0,2),n=t===0?R(2,4):R(2,6);
    if(t===0)return Q('jours',`${n} jours = combien d'heures ?`,n*24+' h',[n*12+' h',n*60+' h',n*10+' h'],`1 jour = 24 h. ${Array(n).fill(24).join(' + ')}`+blocs(n,0,'h',24,'1 jour'));
    if(t===1)return Q('jours',`${n} semaines = combien de jours ?`,n*7+' jours',[n*5+' jours',n*10+' jours'],`1 semaine = 7 jours. ${Array(n).fill(7).join(' + ')}`+blocs(n,0,'jours',7,'1 sem.'));
    return Q('jours',`${n} ans = combien de mois ?`,n*12+' mois',[n*10+' mois',n*30+' mois'],`1 an = 12 mois. ${Array(n).fill(12).join(' + ')}`+blocs(n,0,'mois',12,'1 an'));
  },
  avant(){
    const [n,p,a,b,ds]=ACT[lastA=(lastA+R(1,ACT.length-1))%ACT.length];let e,d,s,g=0;do{e=a+5*R(0,(b-a)/5);d=pick(ds);s=e-d}while(g++<40&&(e%60===0?Math.random()<.5:0));
    return Q('avant',`${n} finit à ${hm(e)}. ${p} a duré ${d} min. ${p} a commencé à...`,hm(s),[hm(e+d),hm(s-10),hm(s+60===e?s-5:s+60)],`On recule dans le temps ! Pars de ${hm(e)} et enlève ${d} min.`+frise(s,e,'debut'),{s:e,e:s});
  },
  problemes(){
    const t=R(0,3);
    if(t===0){const h=R(13,17),m=pick([0,15,30,45]),d=pick([75,90,105,110]),s=h*60+m;return Q('problemes',`Le film du mercredi commence à ${hm(s)} et dure ${du(d)}. Il finit à...`,hm(s+d),[hm(s+d-60),hm(s+d+10),hm(s+60)],`D'abord 1 h, puis les ${d-60} min.`+frise(s+60,s+d,'fin'),{s,e:s+d})}
    if(t===1){const n=R(3,4),d=pick([20,30]);return Q('problemes',`Le Baron fait ${n} siestes de ${d} min. En tout, il dort...`,du(n*d),[du(n*d+30),du(n*d-10),du(n*d+60)],`${Array(n).fill(d).join(' + ')} = ${n*d} min. Puis fais des paquets de 60.`)}
    if(t===2){const s=R(9,11)*60+pick([40,45,50]),d=pick([25,30,40]);return Q('problemes',`La course part à ${hm(s)} et finit à ${hm(s+d)}. Elle a duré...`,du(d),near(d,du,[10,-5,15,60]),'Va jusqu\'à l\'heure ronde, puis termine.'+frise(s,s+d,''),{s,e:s+d,d})}
    const a=pick([70,80,90]),b=pick([10,20,30]);return Q('problemes',`Le potage cuit ${a} min. On ajoute ${b} min. Ça fait...`,du(a+b),[du(a+b-60||20),du(a+b+10),du(a+b+60)],`${a} + ${b} = ${a+b} min. Dans ${a+b}, il y a 60 et il reste ${a+b-60}.`+blocs(Math.floor((a+b)/60),(a+b)%60));
  }
};
const seen=[],seenB=[];/* jamais deux fois la même question à la suite */
const sig=q=>q.t;
export function ask(list){let q,i=0;do{const[k,lv]=[].concat(pick(list).split(':'));q=G[k](lv===undefined?1:+lv)}while(i++<60&&(q.wrong.length<2||seen.slice(i<40?-16:-4).some(s=>s.k===sig(q)||(i<25&&s.a===q.a&&seen.indexOf(s)>=seen.length-3))));seen.push({k:sig(q),a:q.a});if(seen.length>40)seen.shift();return q}

/* question pour la grande horloge : il faut une heure d'arrivée */
export function askClock(list){let q,i=0;do q=ask(list);while(q.e===undefined&&i++<40);const back=q.skill==='avant';return{...q,start:q.s,target:q.e,back}}

/* balance : choisir des poids pour faire pile la durée */
export function balance(lv){
  const T=lv>=3?90:60;let sol,g0=0;
  do{const three=lv>=3||Math.random()<(lv===1?.4:.55),st=5;if(three){const a=st*R(1,Math.floor(T*.55/st)),b=st*R(1,Math.floor((T-a)/st)-1||1);sol=[a,b,T-a-b]}else{const a=st*R(1,T/st-1);sol=[a,T-a]}sol.sort((a,b)=>b-a)}while(g0++<80&&(sol.some(x=>x<5||x>55)||new Set(sol).size<sol.length||seenB.includes(sol.join())));seenB.push(sol.join());if(seenB.length>6)seenB.shift();
  const w=[...sol];let g=0;while(w.length<5&&g++<99){const x=pick([5,10,15,20,25,30,35,40,45,50]);if(!w.includes(x))w.push(x)}
  return{skill:'compl',hint:HINT.poids,target:T,w:shuffle(w),t:`Choisis des poids pour faire pile ${du(T)} !`,tip:`Une solution : <b>${sol.map(x=>x+' min').join(' + ')}</b> = ${T} min.`};
}
export function order(lv){
  let v;if(lv===1)v=shuffle([5,10,15,20,30,40,45,50,55]).slice(0,4).map(x=>[x,x+' min']);
  else{const a=pick([20,30,40]),b=pick([65,70,75,80]),c=pick([95,100,110]);v=[[a,a+' min'],[60,'1 h'],[b,b+' min'],lv>2?[c,du(c)]:[120,'2 h']]}
  const s=[...v].sort((a,b)=>a[0]-b[0]);
  return{skill:'comparer',hint:HINT.comparer,items:shuffle(v),t:'Allume les feux de la durée la plus courte à la plus longue !',tip:'Mets tout en minutes : 1 h = 60 min, 2 h = 120 min.<br>Le bon ordre : <b>'+s.map(x=>x[1]).join(', ')+'</b>.'};
}
/* fiche papier */
export function sheet(levels){
  let q='',k='';
  levels.forEach(([name,l])=>{q+=`<div class="b"><h2>${name}</h2>`;k+=`<h2>${name}</h2><ol>`;const seen=new Set;for(let i=0;i<4;i++){let x,g=0;do x=ask(l);while(seen.has(x.t)&&g++<20);seen.add(x.t);q+=`<p>${x.t} &nbsp; ............................</p>`;k+=`<li>${x.a}</li>`}q+='</div>';k+='</ol>'});
  return `<div style="font:14px/1.6 Arial,sans-serif;color:#000;background:#fff;padding:8px 14px;text-align:left"><style>h1{font-size:20px;color:#000;margin:0}h2{font-size:15px;margin:10px 0 2px;color:#000}.b{page-break-inside:avoid}p{margin:4px 0}ol{margin:2px 0}</style><h1>La Quête des Heures</h1><p>Rappel : 1 h = 60 min, 1 min = 60 s, 1 jour = 24 h</p>${q}<div class="html2pdf__page-break"></div><h1>Corrigé</h1>${k}</div>`;
}
