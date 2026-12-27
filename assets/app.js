// Explorador de casos: dibuja sobre el diagrama el camino de cada animal
const A='M167 317H348V577H530', SI='M530 577H1288', REC='M712 577V854H1288V577', REV='M1288 577H1682',
      NO='M530 577V317H2046', SUELTA='M1682 577V854H2242V317H2432', SANT='M1682 577V317H2046';
const S0='M41 216H163', CIR='M163 216V81H568V216', MAT='M163 216V351H568V216', REP='M163 216H568', S1='M568 216H702';
const recup=f=>[A,SI,REC,REV,f];
const CASOS={
 aguila:{n:'Águila real',c:152,t:184,cam:'Cirugía y material a la vez',ped:'PO813152 · 4 unidades × 7,50 € = 30,00 €',fin:'Animal liberado',m:recup(SUELTA),s:[S0,CIR,MAT,S1],
  x:'El pedido lo resuelve el servicio web al momento, pero el subproceso espera a que acabe la cirugía, y la revisión espera a que el cuidador prepare el recinto.'},
 erizo:{n:'Erizo común',c:153,t:309,cam:'No se puede recuperar',ped:'Sin pedido',fin:'En santuario',m:[A,NO],s:null,
  x:'Es el camino más corto: tras la valoración se avisa del traslado al ciudadano y el caso termina. El tratamiento no llega a empezar.'},
 lince:{n:'Lince ibérico',c:154,t:351,cam:'Solo reposo',ped:'Sin pedido',fin:'En santuario',m:recup(SANT),s:[S0,REP,S1],
  x:'No necesita cirugía ni material, así que el subproceso sale por la opción por defecto. En la revisión no se le considera apto y va al santuario.'},
 buho:{n:'Búho real',c:155,t:408,cam:'Solo cirugía',ped:'Sin pedido',fin:'Animal liberado',m:recup(SUELTA),s:[S0,CIR,S1],
  x:'Se activa únicamente la rama de la operación. Al no hacer falta material, el coste queda a cero.'},
 nutria:{n:'Nutria',c:157,t:470,cam:'Solo material',ped:'PO968157 · 19,20 €',fin:'Animal liberado',m:recup(SUELTA),s:[S0,MAT,S1],
  x:'El tratamiento se completa sin que nadie intervenga: la tarea de servicio hace el pedido y guarda el número que devuelve el proveedor.'}};
const $=s=>document.querySelector(s), via=(d,w)=>`<path class="via" pathLength="1" stroke-width="${w}" d="${d}"/>`;
function ver(k){const c=CASOS[k];
 document.querySelectorAll('.elige button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));
 $('#via').innerHTML=c.m.map(d=>via(d,17)).join(''); $('#subvia').innerHTML=(c.s||[]).map(d=>via(d,9)).join('');
 $('.sub').classList.toggle('no',!c.s); $('#subpie').textContent=c.s?'Dentro del subproceso «Tratamiento veterinario».':'El subproceso no se ejecuta en este caso.';
 $('#f-n').textContent=`${c.n}, caso ${c.c}`; $('#f-x').textContent=c.x; $('#f-c').textContent=c.cam; $('#f-p').textContent=c.ped; $('#f-f').textContent=c.fin; $('#f-v').dataset.t=c.t; $('#f-v').textContent='Ver este caso en el vídeo ('+Math.floor(c.t/60)+':'+String(c.t%60).padStart(2,'0')+')'}
document.querySelectorAll('.elige button').forEach(b=>b.onclick=()=>ver(b.dataset.k));
document.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;const v=$('video');v.currentTime=+b.dataset.t;v.scrollIntoView({block:'center'});v.play().catch(()=>{})});
ver('aguila');
