{
const $=i=>document.getElementById(i), m=$('m'), dlg=$('dlg');
const h=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ds=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const mas=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ds(d)};
const hoy=()=>ds(new Date());
const masM=(s,n)=>{const d=pd(s),x=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);d.setDate(Math.min(x,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return ds(d)};
const PLAZOS=[['1 semana',()=>mas(hoy(),7)],['1 mes',()=>masM(hoy(),1)],['3 meses',()=>masM(hoy(),3)],['6 meses',()=>masM(hoy(),6)],['1 año',()=>masM(hoy(),12)],['2 años',()=>masM(hoy(),24)],['5 años',()=>masM(hoy(),60)],['10 años',()=>masM(hoy(),120)],['Sin fecha',()=>'']];
const falta=f=>{const n=entre(hoy(),f),v=(k,a,b)=>k===1?'falta 1 '+a:'faltan '+k+' '+b;return n<60?v(n,'día','días'):n<700?v(Math.round(n/30.44),'mes','meses'):v(Math.round(n/365.25),'año','años')};
const vence=(f,q)=>`<p class="s" style="margin-top:6px">${!f?'Sin fecha límite':f<hoy()?`<span class="late">Venció el ${h(lindo(f))}.</span> Poné otra fecha: la irreal era la fecha, no ${q}.`:f===hoy()?'Es hoy':`${h(lindo(f))}, ${falta(f)}`}</p>`;
const entre=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const lindo=s=>pd(s).toLocaleDateString('es',{day:'numeric',month:'long',...(s.slice(0,4)!==hoy().slice(0,4)&&{year:'numeric'})});
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const ls={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};

// ---------- Datos: un documento por cosa anotada, en el espacio privado del usuario ----------
const COLS=['objetivos','metas','tareas','habitos','dias','registro','frases','recordatorios'];
const S=Object.fromEntries(COLS.map(c=>[c,{}])); S.config={};
let db=null,base='',estado='cargando',colas={},pend=new Set();
const doc=(c,id)=>c==='config'?db.doc(base+'/config'):db.doc(base+'/lists/'+c+'/'+id);
function guardar(c,id,v){            // v null = borrar
  if(c==='config')S.config=v;else if(v)S[c][id]=v;else delete S[c][id];
  if(estado==='local'){const ok=ls.set('ham-datos',S);if(!ok)aviso('No se pudo guardar en este dispositivo');return ok}
  const k=c+'/'+id;
  colas[k]=(colas[k]||Promise.resolve()).then(async()=>{
    const f=()=>v?doc(c,id).set(v):doc(c,id).delete();
    try{await f();return true}catch(e){
      try{if(e?.code!=='unavailable')throw e;await new Promise(r=>setTimeout(r,900+Math.random()*600));await f();return true}
      catch{aviso('No se pudo guardar. Revisá tu conexión y probá de nuevo.');return false}}
  });
  return colas[k];
}
function local(){estado='local';const d=ls.get('ham-datos',{});for(const c of[...COLS,'config'])S[c]=d[c]||{};pinta()}
async function conectar(){
  if(!window.claude?.use)return local();
  const t=setTimeout(()=>{if(estado==='cargando'){estado='lento';pinta()}},10000);
  try{
    const[d,u]=await Promise.all([claude.use('db'),claude.use('user')]);
    const uid=d&&u?await u.id():null;
    if(!uid){clearTimeout(t);return local()}
    db=d;base='data/users/'+uid;
  }catch{clearTimeout(t);return local()}
  const falta=new Set(['config',...COLS,'tareas2']);
  const err=()=>{clearTimeout(t);estado='error';pinta()};
  const listo=(k,s)=>{if(!s.metadata.fromCache)falta.delete(k);if(!falta.size&&estado!=='listo'){clearTimeout(t);estado='listo';pinta()}else if(estado==='listo')luego()};
  db.doc(base+'/config').onSnapshot(s=>{S.config=s.data()||{};listo('config',s)},err);
  const L=c=>db.collection(base+'/lists/'+c), pone=c=>s=>{S[c]=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));listo(c,s)};
  for(const c of['objetivos','metas','habitos','frases','recordatorios'])L(c).onSnapshot(pone(c),err);
  L('dias').orderBy('fecha','desc').limit(400).onSnapshot(pone('dias'),err);
  L('registro').orderBy('fecha','desc').limit(500).onSnapshot(pone('registro'),err);
  const partes=[{},{}],une=(i,k)=>s=>{partes[i]=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));S.tareas={...partes[0],...partes[1]};listo(k,s)};
  L('tareas').where('hecha','==',false).onSnapshot(une(0,'tareas'),err);
  L('tareas').where('fecha','>=',mas(hoy(),-370)).onSnapshot(une(1,'tareas2'),err);
}
const abierto=()=>estado==='listo'||estado==='local';

// ---------- Modo día y noche ----------
const MODOS={auto:['Automático','Claro de 7 a 19 y oscuro el resto del día.'],dia:['Día','Siempre claro.'],noche:['Noche','Siempre negro y celeste.']};
const modo=()=>MODOS[S.config.tema]?S.config.tema:abierto()?'auto':ls.get('ham-tema','auto');
const esDia=()=>{const k=modo(),x=new Date().getHours();return k==='dia'||k!=='noche'&&x>=7&&x<19};
function tema(){const d=esDia()?'dia':'noche',e=document.documentElement,v=e.dataset.tema;e.dataset.tema=d;if(v&&v!==d&&abierto())luego();if(abierto()&&ls.get('ham-tema','auto')!==modo())ls.set('ham-tema',modo())}
setInterval(tema,60000);

// ---------- Copia de las notas ----------
// INST: versión instalable, sin cuenta; todo queda en el teléfono
const INST=!!window.INSTALABLE, enPantalla=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const copiaTxt=()=>JSON.stringify({app:'ham',version:1,fecha:hoy(),datos:S});
// La copia legible que va a la app Notas del iPhone
function notaTxt(){
  const H=hoy(),L=[],sec=(t,l)=>{if(l.length)L.push('',t.toUpperCase(),...l)},hace=f=>f>mas(H,-7)&&f<=H;
  L.push('Frog, '+pd(H).toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric'}));
  sec('Mis objetivos',objs().filter(x=>!x.logrado).map(x=>'• '+x.texto+(x.limite?' (para el '+lindo(x.limite)+')':'')));
  sec('Mis metas',metas().filter(x=>!x.lograda).flatMap(x=>['• '+x.texto+(x.limite?' (para el '+lindo(x.limite)+')':''),...(x.pasos||[]).map(p=>'   '+(p.ok?'✓ ':'– ')+p.t)]));
  sec('Lo que tengo que hacer',tareas(t=>!t.hecha&&PESO[t.imp]<4).sort((a,b)=>a.fecha<b.fecha?-1:a.fecha>b.fecha?1:0).map(t=>'• '+lindo(t.fecha)+(t.hora?' a las '+t.hora:'')+': '+t.texto));
  sec('Mis hábitos',habs().filter(x=>!x.formado).map(x=>'• '+x.texto+': '+(x.dias||[]).length+' de 30 días'));
  sec('Lo que hice esta semana',tareas(t=>t.hecha&&hace(t.fecha)).map(t=>'✓ '+t.texto));
  sec('Mis notas de la semana',['objetivos','metas','habitos'].flatMap(c=>Object.values(S[c]).flatMap(x=>(x.notas||[]).filter(q=>hace(q.f)).map(q=>'• '+x.texto+': '+q.t))));
  sec('Mis cierres de la semana',Object.values(S.dias).filter(d=>hace(d.fecha)&&(d.aprendi||d.progreso)).sort((a,b)=>a.fecha<b.fecha?-1:1).flatMap(d=>['• '+lindo(d.fecha),...(d.aprendi?['   Aprendí: '+d.aprendi]:[]),...(d.progreso?['   Avancé: '+d.progreso]:[])]));
  sec('Mis reflexiones de la semana',Object.values(S.registro).filter(x=>x.tipo==='pregunta'&&hace(x.fecha)&&x.r?.[0]).map(x=>'• '+x.r[0][0]+'\n   '+x.r[0][1]));
  return L.join('\n');
}
const ATAJO='shortcuts://run-shortcut?name=Frog%20copia';
const paqueteTxt=()=>JSON.stringify({archivo:'Frog '+hoy()+'.txt',copia:copiaTxt(),nota:notaTxt()});
const hayNotas=()=>COLS.some(c=>Object.keys(S[c]).length);
const FECHA=/^\d{4}-\d{2}-\d{2}$/;
// Suma lo de la copia a lo que ya hay; si algo está en los dos lados, queda lo de la copia
function recuperar(txt){
  let d;try{d=JSON.parse(txt);if(typeof d?.copia==='string')d=JSON.parse(d.copia)}catch{return -1}
  if(d?.app!=='ham'||!d.datos||typeof d.datos!=='object')return -1;
  const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),pide=['tareas','dias','registro'],antes=JSON.stringify(S);let n=0;
  for(const c of COLS)for(const[id,x]of Object.entries(obj(d.datos[c])?d.datos[c]:{})){
    if(!/^[\w-]{1,60}$/.test(id)||!obj(x)||pide.includes(c)&&!FECHA.test(x.fecha)||c==='habitos'&&!FECHA.test(x.inicio))continue;
    if('imp'in x&&!PESO.hasOwnProperty(x.imp))x.imp='B';if(x.limite&&!FECHA.test(x.limite))x.limite='';
    if(c==='habitos')x.dias=(Array.isArray(x.dias)?x.dias:[]).filter(f=>FECHA.test(f)).sort();
    if('notas'in x)x.notas=(Array.isArray(x.notas)?x.notas:[]).filter(q=>obj(q)&&FECHA.test(q.f)&&/^[\w-]{1,60}$/.test(q.id));
    S[c][id]=c==='dias'?{...S[c][id],...x}:x;n++}
  if(obj(d.datos.config))S.config={...S.config,...d.datos.config};
  if(!ls.set('ham-datos',S)){const v=JSON.parse(antes);for(const k in v)S[k]=v[k];return -2}
  return n;
}

// ---------- Vistas ----------
let tab='hoy',dia=0,salto=0,filtro='todas',vista='metas',lib='habla',cok=null,tm,sel=hoy(),mes=hoy().slice(0,8)+'01',bor={t:'',h:'',i:'B'},mente='recordar';
const HUB=[['recordar','Recordatorios'],['preguntas','Preguntas'],['frases','Frases'],['libro','Libros']],enHub=t=>HUB.some(x=>x[0]===t);
const hub=()=>`<div class="seg hub">${HUB.map(([k,t])=>`<button data-a="ir" data-id="${k}" aria-pressed="${k===tab}">${t}</button>`).join('')}</div>`;
const TABS=[['hoy','Hoy','M4 12l5 5L20 6'],['agenda','Calendario','M4 6h16v14H4zM4 10h16M8 3v4M16 3v4'],['metas','Metas','M6 21V4M6 5h12l-3 4 3 4H6'],['habitos','Hábitos','M4 12a8 8 0 1 1 3 6.2M4 20v-4h4M12 8v4l3 2'],['mente','Mente','M12 6c-2-2-5-2-8-1v13c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1zM12 6v13']];
const corazon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20z"/></svg>';
const propias=()=>Object.entries(S.frases).sort((a,b)=>a[0]<b[0]?1:-1).map(([id,f])=>[f.texto,f.autor||'Mía',id]);
const mezcla=(()=>{const g=[DEL_LIBRO,BIBLIA,MOTIVACION,FRASES_SAPO],r=[];for(let i=0;i<40;i++)for(const x of g)if(x[i])r.push(x[i]);return r})();
const frase=()=>{const t=[...mezcla,...propias().reverse()];return t[(Math.floor(pd(hoy())/864e5)+salto)%t.length]};
const fav=q=>`<button class="fav" data-a="fav" data-id="${h(q[0])}" aria-pressed="${(S.config.favs||[]).includes(q[0])}" aria-label="Guardar en favoritas">${corazon}</button>`;
const PESO={A:0,B:1,C:2,D:3,E:4}, IMP={A:'Muy importante',B:'Importante',C:'Puede esperar',D:'Delegar',E:'Eliminar'};
const ABC={A:'Tengo que hacerla. Si no, hay consecuencias serias.',B:'Debería hacerla. Si no, molesta un poco.',C:'Estaría bueno. Si no la hago, no pasa nada.',D:'La puede hacer otra persona.',E:'Ya no hace falta.'};
const objs=()=>Object.entries(S.objetivos).map(([id,x])=>({id,...x})).sort((a,b)=>PESO[a.imp]-PESO[b.imp]||(a.id<b.id?-1:1));
const sapoDe=f=>{const id=S.dias[f]?.sapo,t=S.tareas[id];return t&&t.fecha===f?{id,...t}:null};
const comidos=()=>new Set(Object.values(S.dias).filter(d=>d.comido).map(d=>d.fecha));
const siguiente=f=>{const s=sapoDe(f);return s&&!s.hecha?s:tareas(t=>!t.hecha&&t.fecha===f&&PESO[t.imp]<3)[0]};
const SAPO=ok=>`<svg class="sapo" viewBox="0 0 120 92" aria-hidden="true"><path fill="#a6defa" d="M14 60C8 30 26 26 32 25 30 8 54 6 55 22h10C66 6 90 8 88 25c6 1 24 5 18 35-5 24-28 30-46 30S19 84 14 60z"/><path fill="#6fb9de" d="M16 66c9 14 26 18 44 18s35-4 44-18c-7 19-27 24-44 24s-37-5-44-24z"/>${ok?'<path d="M36 24q7 7 14 0M70 24q7 7 14 0" fill="none" stroke="#07090b" stroke-width="4" stroke-linecap="round"/>':'<circle cx="43" cy="23" r="8.500" fill="#fff"/><circle cx="77" cy="23" r="8.500" fill="#fff"/><circle cx="45" cy="24" r="4.500" fill="#07090b"/><circle cx="75" cy="24" r="4.500" fill="#07090b"/>'}<path d="M26 54q34 ${ok?26:14} 68 0" fill="none" stroke="#07090b" stroke-width="4" stroke-linecap="round"/><path d="M55 41h.1M65 41h.1" stroke="#07090b" stroke-width="4" stroke-linecap="round"/></svg>`;
function cardSapo(f){const t=sapoDe(f),m=f>hoy(),n=racha(comidos());
  if(!t)return `<div class="main frog">${SAPO(0)}<h2>${m?'¿Cuál va a ser tu sapo de mañana?':'¿Cuál es tu sapo de hoy?'}</h2><p>La tarea más importante, esa que más ganas tenés de patear. Va primera, antes de mirar el celular.</p><button class="b" style="margin-top:14px" data-a="sapo" data-id="${f}">Elegir mi sapo</button></div>`;
  return `<div class="main frog">${SAPO(t.hecha)}<p class="s">${t.hecha?'¡Te lo comiste!':m?'Tu sapo de mañana':'Tu sapo de hoy'}</p><h2>${h(t.texto)}</h2>${t.metaId&&S.metas[t.metaId]?`<p class="s">Meta: ${h(S.metas[t.metaId].texto)}</p>`:''}
  ${t.hecha?`<p>Lo más difícil del día ya está hecho.</p><button class="lk" data-a="hecha" data-id="${t.id}">Desmarcar</button>`:`<div class="row" style="margin-top:14px">${m?'':`<button class="b" data-a="hecha" data-id="${t.id}">Me lo comí</button><button class="b2" data-a="reloj" data-n="25" data-id="${h(t.texto)}">Empezar 25 minutos</button>`}<button class="lk" data-a="sapo" data-id="${f}">Cambiar</button></div>`}
  ${n&&!m?`<p class="s" style="margin-top:10px">Racha: ${n===1?'1 sapo':n+' sapos seguidos'}</p>`:''}</div>`}
const metas=()=>Object.entries(S.metas).map(([id,x])=>({id,...x})).sort((a,b)=>(b.id===S.config.principal)-(a.id===S.config.principal)||PESO[a.imp]-PESO[b.imp]||(a.limite||'9')
  .localeCompare(b.limite||'9')||(a.id<b.id?-1:1));
const principal=()=>{const x=S.metas[S.config.principal];return x&&!x.lograda?{id:S.config.principal,...x}:null};
const tareas=f=>Object.entries(S.tareas).map(([id,x])=>({id,...x})).filter(f).sort((a,b)=>a.hecha-b.hecha||PESO[a.imp]-PESO[b.imp]||(a.id<b.id?-1:1));
function racha(set,f=hoy()){let n=0;if(!set.has(f))f=mas(f,-1);while(set.has(f)){n++;f=mas(f,-1)}return n}
const avances=()=>new Set(Object.values(S.dias).filter(d=>d.avance).map(d=>d.fecha));
const dias=n=>n+(n===1?' día':' días');

const DSEM=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const habs=()=>Object.entries(S.habitos).map(([id,x])=>({id,...x})).sort((a,b)=>a.id<b.id?-1:1);
const toca=(x,f)=>!x.sem?.length||x.sem.includes(pd(f).getDay());
const cuando=x=>[x.cuando,x.hora&&'a las '+x.hora,x.lugar].filter(Boolean).join(', ');
// La racha de un hábito no se corta en los días que no toca
function rachaH(x){const st=new Set(x.dias||[]),min=(x.dias||[])[0];let n=0,f=hoy();if(!min)return 0;if(!st.has(f))f=mas(f,-1);while(f>=min){if(st.has(f))n++;else if(toca(x,f))break;f=mas(f,-1)}return n}
const ETAPAS=[[7,'Etapa 1: arrancar','Que sea ridículamente fácil. Con la versión de 2 minutos alcanza para marcar el día.'],[21,'Etapa 2: sostener','Ya arrancaste. Hacelo siempre en el mismo momento, aunque no tengas ganas.'],[30,'Etapa 3: afirmar','Falta poco. Si te sale fácil, hacé un poquito más.']];
const diaL=f=>{const n=entre(hoy(),f),t=pd(f).toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long',...(f.slice(0,4)!==hoy().slice(0,4)&&{year:'numeric'})});return n===0?'Hoy, '+t:n===1?'Mañana, '+t:n===2?'Pasado mañana, '+t:t.replace(/^./,c=>c.toUpperCase())};
const nDia=()=>Math.floor(pd(hoy())/864e5);
const recs=()=>[...Object.entries(S.recordatorios).map(([k,x])=>({k,t:x.texto,d:x.detalle,mio:1})),...RECORDAR.map(([k,t,d,r,q])=>({k,t,d,r,q}))];
const fijado=k=>(S.config.fijos||[]).includes(k);
const recHoy=()=>{const l=recs(),f=l.filter(x=>fijado(x.k));return f.length?f:[l[nDia()%l.length]]};
const pregHoy=()=>DEL_DIA[(nDia()+145)%DEL_DIA.length];
const respDe=q=>Object.entries(S.registro).filter(([,x])=>x.tipo==='pregunta'&&x.r?.[0]?.[0]===q).map(([id,x])=>({id,f:x.fecha,a:x.r[0][1]})).sort((a,b)=>a.f<b.f?1:-1);
function cardPreg(enHoy){const q=pregHoy(),x=respDe(q).find(y=>y.f===hoy());
  return `<div class="main pdia"><p class="lab">Pregunta del día</p><h2>${h(q)}</h2>${x?`<p style="white-space:pre-line;overflow-wrap:anywhere">${h(x.a)}</p>`:''}<div class="row" style="margin-top:14px;gap:18px">${!abierto()?'':x?`<button class="lk" data-a="responder" data-id="${h(q)}" data-n="${x.id}">Editar mi respuesta</button>`:`<button class="b" data-a="responder" data-id="${h(q)}">Responder</button>`}${enHoy?'<button class="lk" data-a="ira" data-id="respuestas">Mis respuestas</button>':''}</div><p class="s" style="margin-top:10px">${x?'Mañana te espera otra.':'Cambia todos los días.'}</p></div>`}

function tarea(t){
  const sub=[t.hora?'A las '+t.hora:'',t.metaId&&S.metas[t.metaId]?'Meta: '+S.metas[t.metaId].texto:'',t.promesa?'Se lo prometí a '+t.promesa:'',t.premio?(t.hecha?'Ganaste: ':'Premio: ')+t.premio:''].filter(Boolean);
  return `<div class="it ${t.hecha?'d':''}"><button class="ck" data-a="hecha" data-id="${t.id}" aria-pressed="${!!t.hecha}" aria-label="Marcar ${h(t.texto)}"></button><button class="x" data-a="ed-tarea" data-id="${t.id}"><b>${h(t.texto)}</b>${sub.map(s=>`<div class="s">${h(s)}</div>`).join('')}</button><span class="pr p${t.imp}" title="${IMP[t.imp]}">${t.imp}</span></div>`}

const V={
hoy(){
  const q=frase(),H=hoy(),f=mas(H,dia),p=principal(),d=S.dias[H]||{};
  const cab=`<div class="band"><div class="w"><div class="top"><img src="logo-sapo.png" alt="" width="44" height="44"><span>${h(new Date().toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase()))}</span>${abierto()?`<button class="modo" data-a="modo" aria-label="Cambiar modo día o noche"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${esDia()?'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600L19 19M5 19l1.400-1.400M17.600 6.400L19 5':'M20 14A8.500 8.500 0 0 1 10 4a8.500 8.500 0 1 0 10 10z'}"/></svg>${esDia()?'Día':'Noche'}</button>`:''}</div>
  <h1 class="sr">Hoy</h1><blockquote class="q ${q[0].length>90?'l':''}"><mark>${h(q[0])}</mark></blockquote><p class="by">${h(q[1])}</p>
  <div class="row" style="margin-top:12px"><button class="lk" data-a="otra">Otra frase</button>${abierto()?fav(q):''}</div></div></div>`;
  if(!abierto())return cab+`<div class="w">${espera()}</div>`;
  const sp=sapoDe(f),ts=tareas(t=>t.fecha===f&&t.id!==sp?.id),pe=dia?[]:tareas(t=>!t.hecha&&t.fecha<H),alta=ts.filter(t=>PESO[t.imp]<2),baja=ts.filter(t=>t.imp==='C'),dele=ts.filter(t=>t.imp==='D'),elim=ts.filter(t=>t.imp==='E'),faltan=alta.some(t=>!t.hecha)||!!(sp&&!sp.hecha),prim=sp&&!sp.hecha?null:siguiente(f),pr=PRINCIPIOS[Math.floor(pd(H)/864e5)%PRINCIPIOS.length],ob=p&&S.objetivos[p.objetivoId];
  const paso=p&&(p.pasos||[]).find(x=>!x.ok),r=racha(avances()),habHoy=dia?[]:habs().filter(x=>!x.formado&&toca(x,H));
  return cab+`<div class="w">${espera()}${avisoInst()}${cardPreg(1)}
  <section><div class="row sp"><h2>${dia?'Mañana':'Mi día'}</h2><div class="seg"><button data-a="dia" data-id="0" aria-pressed="${!dia}">Hoy</button><button data-a="dia" data-id="1" aria-pressed="${!!dia}">Mañana</button></div></div>
  ${dia?'<p class="s" style="margin-bottom:12px">Dejá la lista armada esta noche y mañana arrancás sin pensar.</p>':''}${cardSapo(f)}<h3 style="margin:24px 0 12px">${sp?'Después del sapo':'Lista de tareas'}</h3>
  ${pe.length?`<div class="av row sp" style="margin:0 0 14px"><span>${pe.length===1?'Quedó 1 tarea':'Quedaron '+pe.length+' tareas'} de días anteriores</span><button class="lk" data-a="traer">Pasar a hoy</button></div>`:''}
  ${alta.map(tarea).join('')||(ts.length?'':'<p class="s" style="padding:0 0 8px">Todavía no hay nada más anotado.</p>')}
  ${baja.length?`<details ${faltan?'':'open'}><summary>Puede esperar (${baja.length})</summary>${faltan?'<p class="s" style="padding-bottom:8px">Procrastinación creativa: esto no se toca hasta terminar lo de arriba.</p>':''}${baja.map(tarea).join('')}</details>`:''}
  ${dele.length?`<details open><summary>Para delegar (${dele.length})</summary>${dele.map(tarea).join('')}</details>`:''}
  ${elim.length?`<details open><summary>Para eliminar (${elim.length})</summary>${elim.map(tarea).join('')}<button class="lk" data-a="limpiar" data-id="${f}">Eliminar todas</button></details>`:''}
  <div class="row" style="margin-top:14px"><button class="b" data-a="nv-tarea">Agregar tarea</button><button class="b2" data-a="ir" data-id="agenda">Ver calendario</button>${!dia&&prim?`<button class="b2" data-a="reloj" data-n="10" data-id="${h(prim.texto)}">10 minutos con la primera</button>`:''}</div></section>
  ${habHoy.length?`<section><h2 style="margin-bottom:12px">Mis hábitos de hoy</h2>${habHoy.map(x=>{const ok=(x.dias||[]).includes(H),n=rachaH(x);return `<div class="it"><button class="ck" data-a="hab" data-id="${x.id}" data-f="${H}" aria-pressed="${ok}" aria-label="Marcar ${h(x.texto)}"></button><div class="x"><b>${h(x.texto)}</b>${cuando(x)?`<div class="s">${h(cuando(x))}</div>`:''}<div class="s">${ok?'Hecho. ':''}${n?'Racha de '+dias(n):'Hoy arranca tu racha'}</div>${!ok&&x.mini?`<button class="lk" data-a="reloj" data-n="2" data-id="${h(x.mini)}">Hacer la versión de 2 minutos</button>`:''}</div></div>`}).join('')}</section>`:''}
  <section>  ${p?`<div class="main" style="margin-top:0"><p class="s">Tu meta más importante</p><h2>${h(p.texto)}</h2>${ob?`<p class="s">Objetivo: ${h(ob.texto)}</p>`:''}<p>${paso?'Próximo paso: '+h(paso.t):'Anotale los pasos para saber qué sigue.'}</p>
    <div class="row" style="margin-top:16px"><button class="ck" data-a="avance" aria-pressed="${!!d.avance}" aria-labelledby="avl"></button><span id="avl" style="flex:1;font-weight:600">Hoy hice algo por esta meta${r?`<br><span class="s" style="font-weight:500">Llevás ${dias(r)} sin cortar</span>`:''}</span></div></div>`
  :`<div class="main" style="margin-top:0"><h2>¿Cuál es tu meta más importante?</h2><p>Escribí diez metas para los próximos doce meses y elegí la que más cambiaría tu vida.</p><button class="b" style="margin-top:14px" data-a="ir" data-id="metas">Ir a mis metas</button></div>`}</section>
  <section><h2 style="margin-bottom:12px">Para tener presente</h2>
  ${recHoy().map(x=>`<div class="it"><div class="x"><span class="s">${fijado(x.k)?'Tu recordatorio':'Recordatorio de hoy'}</span><br><b>${h(x.t)}</b>${x.r?`<div class="hand">${h(x.r)}</div>`:x.d?`<p>${h(x.d)}</p>`:''}</div></div>`).join('')}
  <div class="it"><div class="x"><span class="s">Principio para practicar</span><br><b>${pr[0]}</b><p>${pr[1]}</p>${pr[2]?`<button class="lk" data-a="${pr[2][0]==='metas'?'nv-obj':'ira'}" data-id="${pr[2][0]}">${pr[2][1]}</button>`:''}</div></div>
  <button class="lk" data-a="ir" data-id="recordar">Ver todos los recordatorios</button></section>
  <section><div class="row sp"><h2>¿Qué te está frenando?</h2></div><div class="g2">
  <button data-a="freno" data-id="enojo">Tengo bronca<span>Soy responsable</span></button><button data-a="freno" data-id="miedo">Tengo miedo<span>Hacer lo que asusta</span></button>
  <button data-a="freno" data-id="procrastino">Lo estoy pateando<span>Encontrar la causa</span></button><button data-a="freno" data-id="rendirme">Quiero rendirme<span>Soy imparable</span></button></div></section>
  <section><h2>Cierre del día</h2>
  <label for="ap">¿Qué aprendí hoy?<span class="s">Irme a dormir más inteligente que cuando me desperté.</span><textarea id="ap" data-dia="aprendi">${h(d.aprendi)}</textarea></label>
  <label for="pg">¿Cómo avancé hacia mi meta?<textarea id="pg" data-dia="progreso">${h(d.progreso)}</textarea></label>
  <div class="row" style="margin-top:14px;gap:18px"><button class="b" data-a="cierre">Guardar cierre</button><button class="lk" data-a="ira" data-id="registro">Ver mis cierres</button></div><p class="s" id="cok" role="status" style="margin-top:10px">${cok?.f===hoy()?cok.t:'También se guarda solo mientras escribís.'}</p></section>
  <section class="row" style="gap:4px 22px">${INST&&enPantalla()?'':'<button class="lk" data-a="instalar">Poner la app en mi celular</button>'}<button class="lk" data-a="notas">${INST?'Copia de mis notas':'Pasar mis notas a la app instalable'}</button></section></div>`;
},
metas(){
  const ms=metas(),act=ms.filter(x=>!x.lograda),log=ms.filter(x=>x.lograda),p=principal(),c=S.config.plan||{};
  return `<div class="band"><div class="w"><h1>${vista==='objetivos'?'Mis objetivos':'Mis metas'}</h1><p style="margin-top:8px">${vista==='objetivos'?'El objetivo es hacia dónde vas: lo grande que querés para tu vida.':'La meta es el resultado concreto, con fecha, que te acerca a tu objetivo.'}</p></div></div><div class="w"><div class="seg" style="margin-top:18px">${[['objetivos','Objetivos'],['metas','Metas']].map(([k,t])=>`<button data-a="vista" data-id="${k}" aria-pressed="${k===vista}">${t}</button>`).join('')}</div>${espera()}
  ${abierto()?(vista==='objetivos'?verObjs():`<section style="margin-top:22px"><div class="row sp"><strong>${act.length} de 10 escritas</strong><button class="b" data-a="nv-meta">Agregar meta</button></div>
  ${act.length>1?`<button class="b2" style="width:100%;margin-bottom:16px" data-a="clave">${p?'Cambiar mi meta principal':'Elegir mi meta principal'}</button>`:''}
  ${act.map(x=>{const ps=x.pasos||[],ok=ps.filter(s=>s.ok).length;return `<article class="meta">
   <div class="row sp" style="align-items:flex-start;flex-wrap:nowrap"><div>${x.id===S.config.principal?'<span class="tag" style="margin-bottom:8px">Meta principal</span>':''}<h3>${h(x.texto)}</h3></div><span class="pr p${x.imp}" title="${IMP[x.imp]}">${x.imp}</span></div>
   ${S.objetivos[x.objetivoId]?`<p class="s" style="margin-top:6px">Objetivo: ${h(S.objetivos[x.objetivoId].texto)}</p>`:''}${x.porque?`<p style="margin-top:6px;overflow-wrap:anywhere">Porque ${h(x.porque)}</p>`:''}
   ${vence(x.limite,'la meta')}
   ${ps.length?`<div class="bar"><i style="width:${ok/ps.length*100}%"></i></div><p class="s">${ok} de ${ps.length} pasos</p>`:''}
   ${ps.map((s,i)=>`<div class="it ${s.ok?'d':''}"><button class="ck" data-a="paso-ok" data-id="${x.id}" data-n="${i}" aria-pressed="${!!s.ok}" aria-label="Marcar ${h(s.t)}"></button><button class="x" data-a="ed-paso" data-id="${x.id}" data-n="${i}"><b>${h(s.t)}</b></button>${s.ok?'':`<button class="lk" style="min-height:36px" data-a="paso-hoy" data-id="${x.id}" data-n="${i}">A hoy</button>`}</div>`).join('')}
   <div class="row" style="margin-top:10px;gap:18px"><button class="lk" data-a="nv-paso" data-id="${x.id}">Agregar paso</button><button class="lk" data-a="ed-meta" data-id="${x.id}">Editar</button><button class="lk" data-a="lograda" data-id="${x.id}">¡La logré!</button></div></article>`}).join('')||'<p class="s" style="padding:14px 0">Escribí la primera. Que sea tan clara que un chico de seis años la entienda.</p>'}
  ${log.length?`<details open><summary>Metas logradas (${log.length})</summary>${log.map(x=>`<div class="it"><div class="x"><mark>${h(x.texto)}</mark><div class="s">${h(lindo(x.lograda))}</div></div><button class="lk" data-a="lograda" data-id="${x.id}">Reabrir</button></div>`).join('')}</details>`:''}</section>`)+`
  <section id="plan"><h2>Mi plan personal</h2><p class="s" style="margin-top:6px">Las preguntas de los dos libros. Se guarda solo mientras escribís.</p>
  ${PLAN.map(([k,t,q])=>`<label for="pl-${k}">${t}<span class="s">${q}</span><textarea id="pl-${k}" data-plan="${k}">${h(c[k])}</textarea></label>`).join('')}</section>`:''}</div>`;
},
habitos(){
  const hs=habs(),act=hs.filter(x=>!x.formado),fin=hs.filter(x=>x.formado),H=hoy(),nuevo=act.find(x=>(x.dias||[]).length<30);
  return `<div class="band"><div class="w"><h1>Mis hábitos</h1><p style="margin-top:8px">Uno por vez, todos los días, durante un mes. Chiquito y fácil, hasta que salga solo.</p></div></div><div class="w">${espera()}${abierto()?`
  ${act.map(x=>{const id=x.id,st=new Set(x.dias||[]),pas=entre(x.inicio,H),ini=pas>29?mas(H,-29):x.inicio,r=rachaH(x),n=st.size,hoyOk=st.has(H);
  let ay=mas(H,-1),k=0;while(k++<7&&!toca(x,ay))ay=mas(ay,-1);const cor=ay>=x.inicio&&!st.has(ay)&&!hoyOk;
  const et=n>=30?null:ETAPAS.find(e=>n<e[0]),pl=[['Mi porqué',x.porque],['Cuándo y dónde',cuando(x)],['Días',x.sem?.length?[1,2,3,4,5,6,0].filter(i=>x.sem.includes(i)).map(i=>DSEM[i]).join(', '):''],['Versión de 2 minutos',x.mini],['Dejo preparado',x.prep],['Si pasa esto',x.obst],['Entonces hago esto',x.plan],['Mi premio',x.premio],['Se lo prometí a',x.promesa],['Alguien que ya lo tiene',x.como]].filter(y=>y[1]);
  return `<section class="meta" style="margin-top:22px"><div class="row sp" style="flex-wrap:nowrap;align-items:flex-start"><div><h2 style="overflow-wrap:anywhere">${h(x.texto)}</h2>${cuando(x)?`<p class="s" style="margin-top:4px">${h(cuando(x))}</p>`:''}</div>${toca(x,H)?`<button class="ck" data-a="hab" data-id="${id}" data-f="${H}" aria-pressed="${hoyOk}" aria-label="Hecho hoy"></button>`:'<span class="s" style="flex:none">Hoy descansás</span>'}</div>
  <div class="bar" style="margin-top:14px"><i style="width:${Math.min(100,n/30*100)}%"></i></div><p><b>${n} de 30 días</b> <span class="s">${r?'Racha de '+dias(r):'Hoy arranca tu racha'}</span></p>
  ${n>=30?`<div class="av"><b>Llegaste a 30 días.</b> Si ya te sale solo, pasalo a tus hábitos logrados y sumá el próximo.<br><button class="lk" data-a="hab-fin" data-id="${id}">Ya es parte de mí</button></div>`
  :cor?`<div class="av"><b>Se cortó, y pasa.</b> Lo que cuenta es no faltar dos veces seguidas.${x.plan?' Tu plan: '+h(x.plan)+'.':''}</div>`:`<div class="av"><b>${et[1]}.</b> ${et[2]}</div>`}
  ${!hoyOk&&toca(x,H)&&x.mini?`<button class="b2" style="margin-top:12px" data-a="reloj" data-n="2" data-id="${h(x.mini)}">Arrancar con 2 minutos</button>`:''}
  <div class="dots">${Array.from({length:30},(_,i)=>{const f=mas(ini,i);return `<button data-a="hab" data-id="${id}" data-f="${f}" class="${st.has(f)?'on':toca(x,f)?'':'no'} ${f===H?'hoy':''}" ${f>H?'disabled':''} aria-pressed="${st.has(f)}" aria-label="${h(lindo(f))}">${pd(f).getDate()}</button>`}).join('')}</div>
  ${pl.length>1?`<details data-k="pl${id}"><summary>Mi plan para lograrlo</summary><dl class="pl">${pl.map(y=>`<div><dt>${y[0]}</dt><dd>${h(y[1])}</dd></div>`).join('')}</dl></details>`:`<div class="av">Todavía no tiene un plan. Con uno es mucho más fácil sostenerlo.<br><button class="lk" data-a="ed-hab" data-id="${id}">Armar mi plan</button></div>`}
  <button class="lk" data-a="ed-hab" data-id="${id}">Editar</button></section>`}).join('')}
  <section><h2>Sumar un hábito a mi vida</h2><p class="s" style="margin-top:6px">${nuevo?'Todavía estás formando “'+h(nuevo.texto)+'”. Es más fácil si primero llegás a los 30 días, pero vos decidís.':'Elegí uno y te ayudo a armar el plan en cinco pasos cortos. Ya viene completado: cambiá lo que quieras.'}</p>
  <button class="b" style="margin:14px 0 18px" data-a="nv-hab">Crear el mío paso a paso</button>
  ${HABITOS.map((c,i)=>`<details data-k="hc${i}" ${!i&&!act.length?'open':''}><summary>${c[0]}</summary>${c[1].map((x,j)=>`<div class="it"><div class="x"><b>${x[0]}</b><div class="s">Empezás con: ${x[2].charAt(0).toLowerCase()+x[2].slice(1)}</div></div><button class="lk" data-a="nv-hab" data-id="${i}-${j}" aria-label="Elegir ${x[0]}">Elegir</button></div>`).join('')}</details>`).join('')}</section>
  <section><details data-k="cf"><summary>Cómo se forma un hábito</summary><ol style="padding-inline-start:22px;margin:4px 0 14px;display:grid;gap:9px"><li><b>Elegí uno solo.</b> Si querés cambiar todo junto, no cambia nada.</li><li><b>Pegalo a algo que ya hacés.</b> “Después del café, leo.”</li><li><b>Hacelo tan chico que no puedas decir que no.</b> Dos minutos alcanzan para empezar.</li><li><b>Dejá todo preparado.</b> Lo que está a mano, se hace.</li><li><b>No faltes dos veces seguidas.</b> Un día se le escapa a cualquiera.</li><li><b>Festejá cada vez.</b> Marcalo y date un premio.</li></ol><p class="s" style="padding-bottom:12px">Con ideas de Brian Tracy y de Hábitos atómicos, de James Clear.</p></details></section>
  ${fin.length?`<section><h2 style="margin-bottom:10px">Hábitos logrados</h2>${fin.map(x=>`<div class="it"><div class="x"><mark>${h(x.texto)}</mark><div class="s">${dias((x.dias||[]).length)} en total</div></div><button class="lk" data-a="hab-fin" data-id="${x.id}">Retomar</button></div>`).join('')}</section>`:''}`:''}</div>`;
},
agenda(){
  const H=hoy(),a=pd(mes),hueco=(a.getDay()+6)%7,ini=mas(mes,-hueco),filas=Math.ceil((hueco+new Date(a.getFullYear(),a.getMonth()+1,0).getDate())/7),porDia={},ven={};
  for(const t of tareas(t=>PESO[t.imp]<4))(porDia[t.fecha]??=[]).push(t);
  for(const[c,q,l]of[['metas','lograda','Meta'],['objetivos','logrado','Objetivo']])for(const[id,x]of Object.entries(S[c]))if(x.limite&&!x[q])(ven[x.limite]??=[]).push({id,l,t:x.texto,a:c==='metas'?'ed-meta':'ed-obj'});
  const orden=l=>[...(l||[])].sort((x,y)=>x.hecha-y.hecha||(x.hora||'99').localeCompare(y.hora||'99')),ts=orden(porDia[sel]),sp=sapoDe(sel);
  const prox=Object.keys({...porDia,...ven}).filter(f=>f>H&&f!==sel&&((porDia[f]||[]).some(t=>!t.hecha)||ven[f])).sort().slice(0,7);
  return `<div class="band"><div class="w"><h1>Calendario</h1><p style="margin-top:8px">Tocá un día y anotá lo que tenés que hacer.</p></div></div><div class="w">${espera()}${abierto()?`
  <div class="row sp" style="margin-top:18px"><h2>${h(a.toLocaleDateString('es',{month:'long',year:'numeric'}).replace(/^./,c=>c.toUpperCase()))}</h2><div class="row"><button class="fl" data-a="mes" data-n="-1" aria-label="Mes anterior">‹</button><button class="fl" data-a="mes" data-n="1" aria-label="Mes siguiente">›</button></div></div>
  <div class="cal">${['L','M','M','J','V','S','D'].map(x=>`<span aria-hidden="true">${x}</span>`).join('')}${Array.from({length:filas*7},(_,i)=>{const f=mas(ini,i),l=(porDia[f]||[]).filter(t=>!t.hecha).length,v=ven[f]?.length;return `<button data-a="dsel" data-id="${f}" class="${f.slice(0,7)!==mes.slice(0,7)?'fu':''} ${f===H?'hoy':''}" aria-pressed="${f===sel}" aria-label="${h(lindo(f))}${l?', '+l+(l===1?' tarea':' tareas'):''}${v?', vence una meta':''}">${pd(f).getDate()}<i>${'<u></u>'.repeat(Math.min(3,l))}${v?'<u class="m"></u>':''}</i></button>`}).join('')}</div>
  <p class="s" style="margin-top:8px">Puntito: tareas pendientes. Cuadradito: vence una meta u objetivo.</p>
  <section style="margin-top:24px"><div class="scroll" style="margin-top:0;margin-bottom:8px">${[['Hoy',0],['Mañana',1],['Pasado mañana',2]].map(([t,n])=>`<button class="chip" data-a="dsel" data-id="${mas(H,n)}" aria-pressed="${sel===mas(H,n)}">${t}</button>`).join('')}</div>
  <h2>${h(diaL(sel))}</h2>
  <form class="rap" id="rap"><label for="rat">¿Qué tenés que hacer?<input id="rat" data-bor="t" value="${h(bor.t)}" maxlength="200" autocomplete="off" enterkeyhint="done"></label><div class="g2"><label for="rah">Hora, si tiene<input id="rah" data-bor="h" type="time" value="${h(bor.h)}"></label><label for="rai">Importancia<select id="rai" data-bor="i">${['A','B','C'].map(k=>`<option value="${k}" ${k===bor.i?'selected':''}>${k}: ${IMP[k]}</option>`).join('')}</select></label></div><div class="row" style="margin-top:14px;gap:18px"><button class="b">Anotar</button><button type="button" class="lk" data-a="nv-tarea" data-id="${sel}">Más opciones</button></div></form>
  ${(ven[sel]||[]).map(x=>`<div class="it"><button class="x" data-a="${x.a}" data-id="${x.id}"><span class="s">Fecha límite de tu ${x.l.toLowerCase()}</span><br><b>${h(x.t)}</b></button></div>`).join('')}
  ${ts.map(t=>(t.id===sp?.id?'<p class="hand" style="padding-top:8px">Tu sapo del día</p>':'')+tarea(t)).join('')||'<p class="s">No hay nada anotado para este día.</p>'}
  ${sel>=H&&sel<=mas(H,1)&&!sp?`<button class="lk" data-a="sapo" data-id="${sel}">Elegir el sapo de ${sel===H?'hoy':'mañana'}</button>`:''}</section>
  ${prox.length?`<section><h2 style="margin-bottom:12px">Lo que viene</h2>${prox.map(f=>`<div class="it"><button class="x" data-a="dsel" data-id="${f}"><span class="s">${h(diaL(f))}</span>${orden(porDia[f]).filter(t=>!t.hecha).map(t=>`<br><b>${t.hora?h(t.hora)+' ':''}${h(t.texto)}</b>`).join('')}${(ven[f]||[]).map(x=>`<br><b>Vence: ${h(x.t)}</b>`).join('')}</button></div>`).join('')}</section>`:''}`:''}</div>`;
},
recordar(){
  return `<div class="band"><div class="w"><h1>Recordatorios</h1><p style="margin-top:8px">Lo que no te podés olvidar de los libros. Fijá los que necesites y los ves todos los días en Hoy.</p></div></div><div class="w">${hub()}${espera()}
  <section style="margin-top:24px"><h2>Cuidá tus palabras</h2><p class="s" style="margin-top:6px">El libro pide eliminar el lenguaje de fracaso. Cambiá una frase por la otra.</p><ul class="dg">${PALABRAS.map(x=>`<li><s>${x[0]}</s><b>${x[1]}</b></li>`).join('')}</ul></section>
  <section><div class="row sp"><h2>Para recordar</h2>${abierto()?'<button class="b" data-a="nv-rec">Agregar el mío</button>':''}</div>
  ${recs().sort((a,b)=>fijado(b.k)-fijado(a.k)).map(x=>`<article class="rec"><h3>${h(x.t)}</h3>${x.d?`<p style="overflow-wrap:anywhere;white-space:pre-line">${h(x.d)}</p>`:''}${x.r?`<div class="hand">${h(x.r)}</div>`:''}${x.q?`<p><mark>${h(x.q)}</mark></p>`:''}${abierto()?`<div class="row" style="margin-top:12px;gap:18px"><button class="chip" data-a="fijar" data-id="${x.k}" aria-pressed="${fijado(x.k)}">${fijado(x.k)?'Fijado en Hoy':'Fijar en Hoy'}</button>${x.mio?`<button class="lk" data-a="ed-rec" data-id="${x.k}">Editar</button>`:''}</div>`:''}</article>`).join('')}</section></div>`;
},
preguntas(){
  const rs=Object.entries(S.registro).filter(([,x])=>x.tipo==='pregunta'&&x.r?.[0]).map(([id,x])=>({id,f:x.fecha,q:x.r[0][0],a:x.r[0][1]})).sort((a,b)=>a.f===b.f?(a.id<b.id?1:-1):a.f<b.f?1:-1),n=q=>rs.filter(x=>x.q===q).length;
  return `<div class="band"><div class="w"><h1>Para reflexionar</h1><p style="margin-top:8px">Una pregunta por día alcanza. Contestala con sinceridad, es sólo para vos.</p></div></div><div class="w">${hub()}${espera()}
  ${cardPreg()}
  <section><h2 style="margin-bottom:10px">Más preguntas por tema</h2>${PREGUNTAS.map((g,i)=>`<details data-k="pg${i}"><summary>${g[0]}</summary>${g[1].map(q=>`<div class="it"><button class="x" data-a="responder" data-id="${h(q)}"><b>${h(q)}</b>${n(q)?`<div class="s">Respondida ${n(q)===1?'una vez':n(q)+' veces'}</div>`:''}</button></div>`).join('')}</details>`).join('')}</section>
  ${abierto()?`<section id="respuestas"><h2 style="margin-bottom:10px">Mis respuestas</h2>${rs.map(x=>`<div class="it"><button class="x" data-a="responder" data-id="${h(x.q)}" data-n="${x.id}"><span class="s">${h(lindo(x.f))}</span><br><b>${h(x.q)}</b><p style="margin-top:4px;white-space:pre-line">${h(x.a)}</p></button></div>`).join('')||'<p class="s">Acá vas a poder releer lo que contestes.</p>'}</section>`:''}</div>`;
},
frases(){
  const L={todas:[...propias(),...mezcla],favoritas:[...propias(),...mezcla].filter(q=>(S.config.favs||[]).includes(q[0])),biblia:BIBLIA,libro:DEL_LIBRO,sapo:FRASES_SAPO,motivacion:MOTIVACION,mias:propias()};
  const N={todas:'Todas',favoritas:'Favoritas',biblia:'Biblia',libro:'Habla menos',sapo:'El sapo',motivacion:'Otros autores',mias:'Mías'};
  return `<div class="band"><div class="w"><h1>Frases</h1></div></div><div class="w">${hub()}<div class="scroll" id="chips">${Object.keys(N).map(k=>`<button class="chip" data-a="filtro" data-id="${k}" aria-pressed="${k===filtro}">${N[k]}</button>`).join('')}</div>${espera()}
  ${abierto()?'<button class="b" style="margin:16px 0 20px" data-a="nv-frase">Agregar una frase mía</button>':''}
  ${L[filtro].map(q=>`<div class="fr"><div>${h(q[0])}<p class="s">${h(q[1])}${q[2]?` <button class="lk" style="min-height:32px;margin-inline-start:10px" data-a="ed-frase" data-id="${q[2]}">Editar</button>`:''}</p></div>${abierto()?fav(q):''}</div>`).join('')||`<p class="s">${filtro==='mias'?'Acá van a aparecer las frases que agregues.':'Tocá el corazón de una frase para tenerla acá.'}</p>`}
  <p class="s" style="padding-top:20px">Biblia: Reina-Valera 1909. Las frases de otros autores están traducidas.</p></div>`;
},
libro(){
  const reg=[...Object.values(S.dias).filter(d=>d.aprendi||d.progreso).map(d=>({fecha:d.fecha,t:'Cierre del día',r:[['Aprendí',d.aprendi],['Avancé',d.progreso]]})),...Object.entries(S.registro).map(([id,x])=>({id,fecha:x.fecha,t:x.tipo==='pregunta'?'Reflexión':FR[x.tipo]?.t||'',r:x.r||[]}))].map(x=>({...x,r:x.r.filter(y=>y[1])})).sort((a,b)=>a.fecha<b.fecha?1:-1);
  return `<div class="band"><div class="w"><h1>${lib==='sapo'?'Tragate ese sapo':'Lo que resalté'}</h1><p style="margin-top:8px">${lib==='sapo'?'Los 21 principios de Brian Tracy, resumidos para practicarlos':'Habla menos, actúa más, de Brian Tracy'}</p></div></div><div class="w">${hub()}<div class="seg" style="margin:14px 0 16px">${[['habla','Habla menos'],['sapo','El sapo']].map(([k,t])=>`<button data-a="lib" data-id="${k}" aria-pressed="${k===lib}">${t}</button>`).join('')}</div>
  ${lib==='sapo'?`<ol class="prin">${PRINCIPIOS.map(x=>`<li><h3>${x[0]}</h3><p>${x[1]}</p></li>`).join('')}</ol>`:CAPITULOS.map(c=>`<details class="cap" ${c.imp?'open':''}><summary><div>${c.imp?'<div class="hand">CAPÍTULO MUY IMPORTANTE</div>':''}<span class="s">${c.n}</span><h3>${c.t}</h3></div></summary>
  ${c.nota?`<p class="n"><span class="hand">* ${c.nota[0]}:</span> ${c.nota[1]}</p>`:''}<ul>${c.r.map(x=>`<li><mark>${h(x)}</mark></li>`).join('')}</ul>${c.pasos?`<h3 style="font-size:17px">${c.pasos[0]}</h3><ol>${c.pasos[1].map(x=>`<li>${x}</li>`).join('')}</ol>`:''}${c.ir?`<button class="b2" style="margin-bottom:20px" data-a="ir" data-id="${c.ir[0]}">${c.ir[1]}</button>`:''}</details>`).join('')}
  ${abierto()?`<section id="registro"><h2>Mi registro</h2><p class="s" style="margin:6px 0 12px">Lo que fuiste escribiendo en los cierres y cuando algo te frenó.</p>${reg.map(x=>`<div class="it"><div class="x"><span class="s">${h(lindo(x.fecha))}</span><br><b>${h(x.t)}</b>${x.r.map(y=>`<p style="margin-top:4px;white-space:pre-line"><span class="s">${h(y[0])}:</span> ${h(y[1])}</p>`).join('')}</div>${x.id?`<button class="lk" data-a="br-reg" data-id="${x.id}">Borrar</button>`:''}</div>`).join('')||'<p class="s">Todavía está vacío.</p>'}</section>`:''}</div>`;
}};
function verObjs(){const os=objs(),act=os.filter(x=>!x.logrado),log=os.filter(x=>x.logrado),ms=metas();
  return `<section style="margin-top:22px"><div class="row sp"><strong>${act.length===1?'1 objetivo':act.length+' objetivos'}</strong><button class="b" data-a="nv-obj">Agregar objetivo</button></div>
  ${act.map(x=>{const l=ms.filter(y=>y.objetivoId===x.id),ok=l.filter(y=>y.lograda).length;return `<article class="meta"><div class="row sp" style="align-items:flex-start;flex-wrap:nowrap"><div><span class="tag" style="margin-bottom:8px">${h(x.area)}</span><h3>${h(x.texto)}</h3></div><span class="pr p${x.imp}" title="${IMP[x.imp]}">${x.imp}</span></div>
  ${x.porque?`<p style="margin-top:6px;overflow-wrap:anywhere">Porque ${h(x.porque)}</p>`:''}
  ${vence(x.limite,'el objetivo')}
  ${l.length?`<div class="bar"><i style="width:${ok/l.length*100}%"></i></div><p class="s">${ok} de ${l.length===1?'1 meta lograda':l.length+' metas logradas'}</p>${l.map(y=>`<div class="it ${y.lograda?'d':''}"><button class="x" data-a="ed-meta" data-id="${y.id}"><b>${h(y.texto)}</b><div class="s">${y.lograda?'Lograda':y.limite?h(lindo(y.limite)):'Sin fecha límite'}</div></button><span class="pr p${y.imp}">${y.imp}</span></div>`).join('')}`:'<p class="s" style="margin-top:8px">Todavía es un deseo. Agregale una meta con fecha para que empiece a pasar.</p>'}
  <div class="row" style="margin-top:10px;gap:18px"><button class="lk" data-a="nv-meta" data-id="${x.id}">Agregar meta</button><button class="lk" data-a="ed-obj" data-id="${x.id}">Editar</button><button class="lk" data-a="cumplido" data-id="${x.id}">¡Lo cumplí!</button></div></article>`}).join('')||'<p class="s" style="padding:14px 0">Empezá por uno. ¿Qué es lo que realmente querés?</p>'}
  ${log.length?`<details open><summary>Objetivos cumplidos (${log.length})</summary>${log.map(x=>`<div class="it"><div class="x"><mark>${h(x.texto)}</mark><div class="s">${h(lindo(x.logrado))}</div></div><button class="lk" data-a="cumplido" data-id="${x.id}">Reabrir</button></div>`).join('')}</details>`:''}</section>`}
function avisoInst(){if(!INST)return'';
  if(!enPantalla())return`<div class="av"><b>Primero agregala a tu pantalla de inicio.</b> Lo que anotes acá, en el navegador, no pasa solo a la app.<br><button class="lk" data-a="instalar">Ver cómo</button></div>`;
  const c=ls.get('ham-copia','');return hayNotas()&&(!c||entre(c,hoy())>=7)?`<div class="av"><b>Toca la copia de la semana.</b> ${c?'Tu última copia es del '+h(lindo(c))+'.':'Todavía no guardaste una copia de tus notas.'} Viven sólo en este teléfono.<br><button class="b" style="margin-top:10px" data-a="${ls.get('ham-atajo2',0)?'semanal':'notas'}">Guardar mi copia</button></div>`:''}
function espera(){return estado==='local'?(window.claude?'<p class="av">Ahora se está guardando sólo en este dispositivo. Entrá con tu cuenta de Claude para tener todo en el celular y la compu.</p>':''):abierto()?'':`<p class="av">${{cargando:'Cargando lo tuyo…',lento:'Está tardando en conectar. Sigo intentando.',error:'No se pudo conectar con tus datos. Cerrá la app y volvé a abrirla.'}[estado]}</p>`}

let ultimo='';const clave=d=>d.dataset.k||d.querySelector('summary').textContent.replace(/\d+/g,'');
function pinta(){
  clearTimeout(tm);tema();
  const x=V[tab](); $('nav').innerHTML=TABS.map(([k,t,p])=>`<button data-a="ir" data-id="${k}" ${k===tab||k==='mente'&&enHub(tab)?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>${t}</button>`).join('');
  if(x===ultimo)return;
  const op=[...m.querySelectorAll('details')].map(d=>[clave(d),d.open]),sc=$('chips')?.scrollLeft,mismo=m.dataset.tab===tab;
  m.innerHTML=ultimo=x;m.dataset.tab=tab;
  if(mismo){for(const d of m.querySelectorAll('details')){const o=op.find(y=>y[0]===clave(d));if(o)d.open=o[1]}if($('chips'))$('chips').scrollLeft=sc||0}
}
// Un cambio que llega de afuera nunca pisa el campo donde se está escribiendo
function luego(){clearTimeout(tm);tm=setTimeout(()=>{if(m.contains(document.activeElement)&&document.activeElement.matches('textarea,input')){tm=setTimeout(luego,1000);return}if(pend.size)return luego();pinta()},300)}
m.addEventListener('focusout',luego);
function ir(t,sinHash){if(t==='mente')t=mente;if(!V[t])t='hoy';if(enHub(t))mente=t;soltar();tab=t;if(!sinHash&&location.hash!=='#'+t)location.hash=t;pinta();scrollTo(0,0)}
addEventListener('hashchange',()=>{const t=location.hash.slice(1);if(t&&t!==tab)ir(t,1)});
let tt;function aviso(t){$('toast').textContent=t;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,3200)}

// ---------- Textos que se guardan solos ----------
const esperas={};
function escribe(e){const k=e.dataset.dia||e.dataset.plan;if(!k)return;const v=e.value,f=e._f||hoy();pend.delete(e.id);clearTimeout(esperas[e.id]);
  if(e.dataset.dia){const d=S.dias[f]||{fecha:f};if((d[k]||'')!==v)guardar('dias',f,{...d,[k]:v})}
  else if((S.config.plan?.[k]||'')!==v)guardar('config','',{...S.config,plan:{...S.config.plan,[k]:v}})}
function soltar(){for(const e of m.querySelectorAll('[data-dia],[data-plan]'))if(pend.has(e.id))escribe(e)}
m.addEventListener('input',e=>{const x=e.target;if(!x.dataset.dia&&!x.dataset.plan)return;x._f??=hoy();pend.add(x.id);clearTimeout(esperas[x.id]);esperas[x.id]=setTimeout(()=>escribe(x),800)});
m.addEventListener('change',e=>{if(pend.has(e.target.id))escribe(e.target)});
addEventListener('pagehide',soltar);

// ---------- Hojas (formularios) ----------
const imps=(v='B',L='ABC')=>`<fieldset style="border:0;padding:0;margin:18px 0 0"><legend style="font-weight:600;padding:0">Importancia</legend>${[...L].map(k=>`<label class="op" for="imp${k}"><input type="radio" name="imp" id="imp${k}" value="${k}" ${k===v?'checked':''}><span>${k}: ${IMP[k]}${L.length>3?`<span class="s">${ABC[k]}</span>`:''}</span></label>`).join('')}</fieldset>`;
const campo=(id,t,v='',ay='',at='')=>`<label for="${id}">${t}${ay?`<span class="s">${ay}</span>`:''}<input id="${id}" name="${id}" value="${h(v)}" autocomplete="off" ${at}></label>`;
const plazo=(v='',ay='')=>`<fieldset class="plz"><legend>¿En cuánto tiempo?</legend><div>${PLAZOS.map(([t,f],i)=>`<button type="button" data-a="plazo" data-id="${i}" aria-pressed="${f()===v}">${t}</button>`).join('')}</div></fieldset>`+campo('limite','O elegí la fecha exacta',v,ay,'type="date"');
const area=(id,t,ay='')=>`<label for="${id}">${t}${ay?`<span class="s">${ay}</span>`:''}<textarea id="${id}" name="${id}"></textarea></label>`;
const selMeta=v=>{const l=metas().filter(x=>!x.lograda||x.id===v);return l.length?`<label for="metaId">¿Es para una meta?<select id="metaId" name="metaId"><option value="">No</option>${l.map(x=>`<option value="${x.id}" ${x.id===v?'selected':''}>${h(x.texto)}</option>`).join('')}</select></label>`:''};
const selObj=v=>{const l=objs().filter(x=>!x.logrado||x.id===v);return l.length?`<label for="objetivoId">¿A qué objetivo te acerca?<select id="objetivoId" name="objetivoId"><option value="">A ninguno todavía</option>${l.map(x=>`<option value="${x.id}" ${x.id===v?'selected':''}>${h(x.texto)}</option>`).join('')}</select></label>`:''};
const FR={
 enojo:{t:'Soy responsable',p:'No se puede decir “soy responsable” y seguir enojado al mismo tiempo. Decilo en voz alta y tocá cada vez.',tap:'¡Soy responsable!',f:[['a','¿Qué pasó?'],['b','¿En qué fui responsable yo?','Todas las cosas que hiciste o dejaste de hacer.'],['c','¿Qué aprendo antes de soltarlo?']],n:['Pasó','Mi parte','Aprendo'],fin:'Guardar y soltarlo'},
 miedo:{t:'Hacer lo que asusta',p:'Si avanzás hacia lo que te da miedo, se achica. Si te alejás, crece.',f:[['a','¿A qué le tengo miedo?'],['b','¿Qué es lo peor que puede pasar, de verdad?']],ac:'¿Qué voy a hacer hoy para ir hacia eso?',n:['Miedo','Lo peor'],fin:'Voy a hacerlo'},
 rendirme:{t:'Soy imparable',p:'No hay fracaso, hay experiencias de aprendizaje. Repetilo hasta creerlo.',tap:'Sin importar lo que suceda, nunca me rendiré',f:[['a','¿Qué salió mal?'],['b','¿Qué aprendí de esta experiencia?']],ac:'¿Cómo lo vuelvo a intentar hoy?',n:['Salió mal','Aprendí'],fin:'Volver a intentarlo'},
 procrastino:{t:'¿Qué me detiene?',n:[]}};
const LINK='https://claude.ai/artifact/JUL7Q6EuKwLK3f7aj8S7uF';
const HOJAS={
 notas(){return INST?{t:'Copia de mis notas',b:'Listo',ok(){},c:`<p style="margin-top:8px">Una vez por semana alcanza. No necesita ningún atajo.</p>
  <button type="button" class="b" style="width:100%;margin-top:14px" data-a="exportar">Guardar en iCloud</button><p class="s" style="margin-top:6px">Elegí “Guardar en Archivos” y después iCloud Drive. Sirve para recuperar todo.</p>
  <button type="button" class="b2" style="width:100%;margin-top:16px" data-a="a-notas">Mandar a Notas</button><p class="s" style="margin-top:6px">Elegí Notas. Es una copia para leer.</p>
  <details style="margin-top:20px" data-k="atj"><summary>Hacer las dos cosas con un atajo</summary>${ls.get('ham-atajo2',0)?'<button type="button" class="b2" style="width:100%" data-a="semanal">Usar el atajo</button><button type="button" class="lk" data-a="sin-atajo">Volver a instalarlo</button>':'<p class="s">Si ya tenías uno que daba error, borralo en la app Atajos.</p><ol class="guia"><li>Tocá <a href="Frog%20copia.shortcut" target="_blank" rel="noopener">Bajar el atajo</a>, abrilo y elegí “Agregar atajo”.</li><li>Fijate que se llame exactamente “Frog copia”. Si no, cambiale el nombre.</li></ol><button type="button" class="b2" style="width:100%;margin:12px 0" data-a="con-atajo">Ya lo agregué</button>'}</details>
  <h3 style="margin-top:28px">Traer una copia</h3><p class="s" style="margin-top:4px">Se suma a lo que ya tenés. Si algo está repetido, queda lo de la copia.</p><label for="cpf">Elegí el archivo<input type="file" id="cpf" accept=".json,.txt,application/json,text/plain"></label><label for="cpt">O pegá acá lo que copiaste de la otra app<textarea id="cpt" autocapitalize="off" autocorrect="off" spellcheck="false" style="max-height:120px;field-sizing:fixed"></textarea></label><button type="button" class="b2" style="width:100%;margin-top:14px" data-a="importar">Traer mis notas</button>`}
 :{t:'Pasar mis notas',b:'Listo',ok(){},c:`<ol class="guia" style="margin-top:14px"><li>Tocá el botón de abajo para copiar todo lo que anotaste.</li><li>Si todavía no la instalaste, abrí en Safari <a href="https://remediosancestrales.github.io/mi-sapo/" target="_blank" rel="noopener" style="overflow-wrap:anywhere">remediosancestrales.github.io/mi-sapo</a>, tocá Compartir y “Agregar a inicio”.</li><li>Abrila desde el sapo de tu pantalla de inicio.</li><li>En Hoy, abajo de todo, tocá “Copia de mis notas”.</li><li>Pegalo en el cuadro y tocá “Traer mis notas”.</li></ol><button type="button" class="b" style="width:100%;margin-top:18px" data-a="exportar">Copiar mis notas</button><p class="s" style="margin-top:12px">Acá no se borra nada. Desde ese momento, cada app sigue por su lado.</p>`}},
 semanal(){return{t:'¿Se guardó la copia?',b:'Sí, se guardó',c:`<p style="margin-top:8px">El atajo “Frog copia” tiene que avisarte cuando termina. La primera vez, el iPhone te va a pedir permisos: tocá Permitir.</p><p class="s" style="margin-top:12px">Si no se abrió, <a href="${ATAJO}">abrí el atajo desde acá</a>. Si dice que no existe, cancelá y volvé a instalarlo desde “Copia de mis notas”.</p>`,ok(){ls.set('ham-copia',hoy());aviso('Listo. La próxima, en una semana.')}}},
 instalar(){if(INST)return{t:'Agregar a mi pantalla de inicio',b:'Listo',ok(){},c:`<img class="logo" src="logo-sapo.png" alt="Logo: un sapo celeste sobre fondo negro" width="150" height="150"><h3 style="margin-top:20px">iPhone</h3><ol class="guia"><li>Abrí esta página en Safari.</li><li>Tocá Compartir, el cuadrado con la flecha hacia arriba.</li><li>Elegí “Agregar a inicio” y tocá Agregar.</li><li>Entrá desde el sapo una vez con internet. Después funciona sin conexión.</li></ol><h3 style="margin-top:20px">Android</h3><ol class="guia"><li>Abrila en Chrome, tocá el menú ⋮ y elegí “Instalar app” o “Agregar a la pantalla principal”.</li></ol>`};return{t:'Poner la app en mi celular',b:'Listo',ok(){},c:`<img class="logo" src="logo-sapo.png" alt="Logo: un sapo celeste sobre fondo negro" width="150" height="150"><p class="s" style="text-align:center">Mantené el dedo sobre el sapo para guardar la imagen.</p>
  <button type="button" class="b2" style="width:100%;margin-top:14px" data-a="copiar">Copiar el link de la app</button>
  <h3 style="margin-top:24px">iPhone</h3><ol class="guia"><li>Guardá la imagen del sapo en Fotos y copiá el link.</li><li>Abrí la app Atajos, tocá + y agregá la acción “Abrir URL”. Pegá el link ahí.</li><li>Tocá el nombre del atajo, arriba, y elegí “Agregar a pantalla de inicio”.</li><li>Tocá el ícono, elegí la foto del sapo, ponele nombre y tocá Agregar.</li></ol>
  <h3 style="margin-top:20px">Android</h3><ol class="guia"><li>Abrí el link en Chrome y entrá con tu cuenta de Claude.</li><li>Tocá el menú ⋮ y elegí “Agregar a la pantalla principal”.</li><li>Chrome pone su propio ícono. Para que sea el sapo, usá una app de accesos directos que te deje elegir la imagen.</li></ol>`}},
 modo(){return{t:'Colores de la app',c:`<div style="margin-top:14px">${Object.entries(MODOS).map(([k,x])=>`<label class="op" for="mo-${k}"><input type="radio" name="modo" id="mo-${k}" value="${k}" ${k===modo()?'checked':''}><span>${x[0]}<span class="s">${x[1]}</span></span></label>`).join('')}</div>`,ok(d){guardar('config','',{...S.config,tema:d.modo})}}},
 objetivo(id){const x=S.objetivos[id]||{imp:'A'};return{t:id?'Editar objetivo':'Nuevo objetivo',c:campo('texto','¿Qué querés de verdad?',x.texto,'Pensá en grande: cómo querés que sea tu vida.','required maxlength="200"')+campo('porque','¿Por qué? Porque…',x.porque)+`<label for="area">¿De qué parte de tu vida es?<select id="area" name="area">${AREAS.map(a=>`<option ${a===x.area?'selected':''}>${a}</option>`).join('')}</select></label>`+imps(x.imp)+plazo(x.limite),
  ok(d){guardar('objetivos',id||nid(),{...S.objetivos[id],texto:d.texto.trim(),porque:d.porque.trim(),area:d.area,imp:d.imp,limite:d.limite})},borra:id&&(()=>guardar('objetivos',id,null))}},
 sapo(f){const l=tareas(t=>t.fecha===f&&!t.hecha&&PESO[t.imp]<3),a=sapoDe(f)?.id;return{t:'Elegir mi sapo',c:`<p style="margin-top:8px">Si ${f>hoy()?'mañana':'hoy'} pudieras terminar una sola cosa, ¿cuál tendría el mayor impacto? Si dudás entre dos, elegí la más fea.</p><div style="margin-top:12px">${l.map(t=>`<label class="op" for="s${t.id}"><input type="radio" name="p" id="s${t.id}" value="${t.id}" ${t.id===a?'checked':''}><span>${h(t.texto)}</span></label>`).join('')}</div>`+campo('nueva',l.length?'O escribí otra':'¿Qué tarea es?','','','maxlength="200"'),b:'Éste es mi sapo',
  ok(d){let id=d.p;const n=d.nueva.trim();if(n){id=nid();guardar('tareas',id,{texto:n,imp:'A',fecha:f,hecha:false,metaId:'',premio:'',promesa:''})}else if(!S.tareas[id]){aviso('Elegí una tarea o escribila');return false}else if(S.tareas[id].imp!=='A')guardar('tareas',id,{...S.tareas[id],imp:'A'});
   guardar('dias',f,{...(S.dias[f]||{fecha:f}),sapo:id,comido:false})}}},
 tarea(id,f,txt,hs,im){const x=S.tareas[id]||{fecha:f||mas(hoy(),dia),imp:im||'A',texto:txt,hora:hs};return{t:id?'Editar tarea':'Nueva tarea',c:campo('texto','¿Qué vas a hacer?',x.texto,'Si es muy grande, anotá sólo la primera rebanada.','required maxlength="200"')+imps(x.imp,'ABCDE')+campo('fecha','¿Cuándo?',x.fecha,'','type="date" required')+campo('hora','¿A qué hora?',x.hora,'Si no tiene hora, dejalo vacío.','type="time"')+selMeta(x.metaId)+`<details style="margin-top:18px" ${x.premio||x.promesa?'open':''}><summary>Para darte envión</summary>${campo('premio','Mi recompensa cuando la termine',x.premio)}${campo('promesa','Se lo prometo a',x.promesa)}</details>`,
  ok(d){guardar('tareas',id||nid(),{hecha:false,...S.tareas[id],texto:d.texto.trim(),imp:d.imp,fecha:d.fecha,hora:d.hora||'',metaId:d.metaId||'',premio:d.premio.trim(),promesa:d.promesa.trim()})},borra:id&&(()=>guardar('tareas',id,null))}},
 meta(id,o){const x=S.metas[id]||{imp:'A',objetivoId:o};return{t:id?'Editar meta':'Nueva meta',c:campo('texto','¿Qué querés lograr, exactamente?',x.texto,'Concreta y medible. “Ser exitoso” es un deseo, no una meta.','required maxlength="200"')+campo('porque','¿Por qué? Porque…',x.porque)+selObj(x.objetivoId)+imps(x.imp)+plazo(x.limite)+(id?'':area('pasos','¿Qué hay que hacer para lograrla?','Un paso por renglón, en orden.')),
  ok(d){const n=id||nid();guardar('metas',n,{pasos:[],...S.metas[id],texto:d.texto.trim(),porque:d.porque.trim(),imp:d.imp,limite:d.limite,objetivoId:d.objetivoId||'',...(!id&&{pasos:d.pasos.split('\n').map(s=>s.trim()).filter(Boolean).map(t=>({t,ok:false}))})});
   if(!id&&!principal())guardar('config','',{...S.config,principal:n})},borra:id&&(()=>guardar('metas',id,null))}},
 paso(id,n){const x=S.metas[id];if(!x)return null;const ps=x.pasos||[],s=ps[n];return{t:s?'Editar paso':'Nuevo paso',c:campo('texto','¿Qué hay que hacer?',s?.t,'','required maxlength="200"')+(ps.length>1||!s&&ps.length?`<label for="pos">¿En qué orden va?<select id="pos" name="pos">${Array.from({length:ps.length+(s?0:1)},(_,i)=>`<option value="${i}" ${i===(s?+n:ps.length)?'selected':''}>${i+1}</option>`).join('')}</select></label>`:''),
  ok(d){const y=S.metas[id],l=[...(y.pasos||[])];if(s)l.splice(n,1);l.splice(d.pos===undefined?l.length:+d.pos,0,{ok:false,...s,t:d.texto.trim()});guardar('metas',id,{...y,pasos:l})},borra:s&&(()=>{const y=S.metas[id];guardar('metas',id,{...y,pasos:y.pasos.filter((_,i)=>i!=n)})})}},
 clave(){return{t:'La pregunta clave',c:`<p style="margin-top:8px">Si pudieras lograr una sola en las próximas 24 horas, ¿cuál tendría el mayor impacto positivo en tu vida?</p><div style="margin-top:14px">${metas().filter(x=>!x.lograda).map(x=>`<label class="op" for="k${x.id}"><input type="radio" name="p" id="k${x.id}" value="${x.id}" required ${x.id===S.config.principal?'checked':''}><span>${h(x.texto)}</span></label>`).join('')}</div>`,b:'Ésta es mi meta principal',ok(d){guardar('config','',{...S.config,principal:d.p})}}},
 habito(id,_,sug){const y=sug&&HABITOS[+sug.split('-')[0]]?.[1][+sug.split('-')[1]],x=S.habitos[id]||(y?{texto:y[0],cuando:y[1],mini:y[2],prep:y[3],obst:y[4],plan:y[5]}:{}),
  P=(t,ay,c)=>`<div class="wz"><h3>${t}</h3><p class="s">${ay}</p>${c}</div>`;
  return{t:id?'Editar hábito':'Nuevo hábito',wz:id?0:5,b:id?'Guardar':'Siguiente',c:
  P('Qué y por qué','Uno solo, bien concreto.',campo('texto','¿Qué hábito querés sumar?',x.texto,'','required maxlength="120"')+campo('porque','¿Por qué lo querés en tu vida?',x.porque,'Cuando no tengas ganas, esto te va a mover.')+campo('como','¿Cómo se comporta alguien que ya lo tiene?',x.como,'Actuá como si ya fueras esa persona.'))
  +P('Cuándo y dónde','Pegalo a algo que ya hacés todos los días y no vas a depender de acordarte.',campo('cuando','¿Después de qué lo vas a hacer?',x.cuando,'Por ejemplo: después de desayunar.')+campo('lugar','¿Dónde?',x.lugar)+campo('hora','¿A qué hora, más o menos?',x.hora,'','type="time"')+`<fieldset class="sem"><legend>¿Qué días?</legend><div>${[1,2,3,4,5,6,0].map(i=>`<label for="sem${i}"><input type="checkbox" id="sem${i}" name="sem${i}" aria-label="${DSEM[i]}" ${!x.sem?.length||x.sem.includes(i)?'checked':''}>${DSEM[i][0].toUpperCase()}</label>`).join('')}</div></fieldset>`)
  +P('Hacelo fácil','Los días malos hacés sólo esto, y cuenta igual.',campo('mini','¿Cuál es la versión de 2 minutos?',x.mini,'Si es leer 20 minutos, es leer una página.')+campo('prep','¿Qué podés dejar preparado?',x.prep,'Lo que está a mano, se hace.'))
  +P('Adelantate al problema','Decidilo ahora y no lo vas a tener que pensar en el momento.',campo('obst','¿Qué te puede frenar?',x.obst)+campo('plan','Si pasa eso, ¿qué vas a hacer?',x.plan))
  +P('Premio y compromiso','Lo que se festeja, se repite.',campo('premio','¿Cómo te vas a premiar?',x.premio,'Algo chico cada semana, o algo lindo al llegar a los 30 días.')+campo('promesa','¿A quién se lo vas a prometer?',x.promesa)+(id?'':'<div class="av" id="resu"></div>')),
  ok(d){const k=['texto','porque','como','cuando','lugar','hora','mini','prep','obst','plan','premio','promesa'],s=[0,1,2,3,4,5,6].filter(i=>d['sem'+i]);
   guardar('habitos',id||nid(),{inicio:hoy(),dias:[],...S.habitos[id],...Object.fromEntries(k.map(c=>[c,(d[c]||'').trim()])),sem:s.length===7?[]:s});if(!id)aviso('Listo. Ya lo tenés en Hoy.')},borra:id&&(()=>guardar('habitos',id,null))}},
 pregunta(q,id){const x=S.registro[id],an=respDe(q).find(y=>y.id!==id);return{t:h(q),c:(an?`<div class="av"><b>El ${h(lindo(an.f))} respondiste:</b><br><span style="white-space:pre-line;overflow-wrap:anywhere">${h(an.a)}</span></div>`:'')+area('resp','Mi respuesta','Escribí sin corregirte.'),llena:{resp:x?.r[0][1]||''},
  ok(d){const v=d.resp.trim();if(!v){aviso('Escribí algo primero');return false}Promise.resolve(guardar('registro',id||nid(),{tipo:'pregunta',fecha:hoy(),...x,r:[[q,v]]})).then(o=>o&&aviso('Respuesta guardada'))},borra:x&&(()=>guardar('registro',id,null))}},
 recordatorio(id){const x=S.recordatorios[id]||{};return{t:id?'Editar recordatorio':'Nuevo recordatorio',c:campo('texto','¿Qué no te querés olvidar?',x.texto,'','required maxlength="160"')+area('detalle','Algo más, si querés'),llena:{detalle:x.detalle||''},
  ok(d){const n=id||nid();guardar('recordatorios',n,{texto:d.texto.trim(),detalle:d.detalle.trim()});if(!id)guardar('config','',{...S.config,fijos:[...(S.config.fijos||[]),n]})},borra:id&&(()=>{guardar('recordatorios',id,null);if(fijado(id))guardar('config','',{...S.config,fijos:S.config.fijos.filter(k=>k!==id)})})}},
 frase(id){const x=S.frases[id]||{};return{t:id?'Editar frase':'Nueva frase',c:area('texto','La frase')+campo('autor','¿De quién es?',x.autor),llena:{texto:x.texto||''},ok(d){if(d.texto.trim())guardar('frases',id||nid(),{texto:d.texto.trim(),autor:d.autor.trim()})},borra:id&&(()=>guardar('frases',id,null))}},
 freno(k){const f=FR[k];if(k==='procrastino')return{t:f.t,c:`<p style="margin-top:8px">Todos procrastinan. Elegí qué te está pasando ahora.</p><div style="margin-top:12px">${FACTORES.map((x,i)=>`<label class="op" for="fa${i}"><input type="radio" name="fa" id="fa${i}" value="${i}" required><span>${x[0]}<span class="s">${x[1]}</span><em><mark>${x[2]}</mark></em></span></label>`).join('')}</div>`,b:'Arrancar 5 minutos ahora',
   ok(d){const x=FACTORES[d.fa];guardar('registro',nid(),{tipo:k,fecha:hoy(),r:[['Me frenaba',x[0]]]});const p=siguiente(hoy());reloj(5,p?p.texto:x[2])}};
  return{t:f.t,c:`<p style="margin-top:8px">${f.p}</p>${f.tap?`<button type="button" class="tap" data-a="tap" data-n="0">${f.tap}<small>Tocá 10 veces</small></button>`:''}${f.f.map(x=>area(...x)).join('')}${f.ac?campo('ac',f.ac,'','Se agrega a tu lista de hoy como tarea A.'):''}`,b:f.fin,
   ok(d){const r=f.f.map((x,i)=>[f.n[i],(d[x[0]]||'').trim()]);if(d.ac?.trim()){r.push(['Voy a',d.ac.trim()]);guardar('tareas',nid(),{texto:d.ac.trim(),imp:'A',fecha:hoy(),hecha:false,metaId:'',premio:'',promesa:''})}if(r.some(x=>x[1])){guardar('registro',nid(),{tipo:k,fecha:hoy(),r});aviso(d.ac?.trim()?'Ya está en tu lista de hoy':'Guardado. Ahora soltalo.')}}}}
};
let hoja=null;
function abre(...a){const x=HOJAS[a[0]](...a.slice(1));if(!x)return;hoja={a,x};
  dlg.innerHTML=`<form><h2 id="dt">${x.t}</h2>${x.wz?'<p class="s" id="wn" role="status" style="margin-top:6px"></p><div class="bar"><i id="wb"></i></div>':''}${x.c}<div class="acc"><button class="b">${x.b||'Guardar'}</button><button type="button" class="b2" data-a="cerrar">Cancelar</button>${x.wz?'<button type="button" class="lk" data-a="atras" id="wa" style="width:100%">Volver al paso anterior</button>':''}${x.borra?'<button type="button" class="lk" data-a="borrar" style="width:100%">Borrar</button>':''}</div></form>`;
  for(const k in x.llena||{})$(k).value=x.llena[k];
  if(x.wz)pasoWz(1);
  if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function pasoWz(n){const t=hoja.x.wz;hoja.p=n;dlg.querySelectorAll('.wz').forEach((e,i)=>e.hidden=i!==n-1);$('wn').textContent=`Paso ${n} de ${t}`;$('wb').style.width=n/t*100+'%';$('wa').hidden=n===1;dlg.querySelector('.acc .b').textContent=n===t?'Empezar hoy':'Siguiente';dlg.scrollTop=0;
  if(n===t){const v=k=>$(k).value.trim();$('resu').innerHTML=`<b>Tu plan</b><br>${h([v('cuando'),v('texto')].filter(Boolean).join(': '))}.${v('mini')?`<br>En un día malo: ${h(v('mini'))}.`:''}${v('obst')&&v('plan')?`<br>Si aparece “${h(v('obst'))}”: ${h(v('plan'))}.`:''}`}}
const cierra=()=>{dlg.close();hoja=null;dlg.innerHTML='';pinta()};
dlg.addEventListener('close',()=>{if(dlg.open)return;hoja=null;dlg.innerHTML='';pinta()});
dlg.addEventListener('click',e=>{if(e.target===dlg&&![...dlg.querySelectorAll('input:not([type=radio]),textarea')].some(i=>i.value!==i.defaultValue))cierra()});
dlg.addEventListener('input',e=>{if(e.target.id==='limite')for(const x of dlg.querySelectorAll('[data-a=plazo]'))x.setAttribute('aria-pressed',PLAZOS[x.dataset.id][1]()===e.target.value)});
dlg.addEventListener('submit',e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));if(typeof d.texto==='string'&&!d.texto.trim())return aviso('Falta escribirlo');if(hoja.x.wz&&hoja.p<hoja.x.wz)return pasoWz(hoja.p+1);if(hoja.x.ok(d)===false)return;cierra()});

// ---------- Reloj ----------
let rel=ls.get('ham-reloj',null),ri;
function reloj(n,t){rel={fin:Date.now()+n*6e4,t};ls.set('ham-reloj',rel);tic()}
function tic(){clearInterval(ri);if(rel&&rel.fin<Date.now()-36e5)rel=null;$('reloj').hidden=!rel;document.body.style.paddingBottom=rel?'160px':'';if(!rel)return;
  const f=()=>{const s=Math.max(0,Math.ceil((rel.fin-Date.now())/1e3));$('rt').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');$('rx').textContent=s?rel.t:'¡Listo! Ya arrancaste. ¿Seguís?';if(!s){clearInterval(ri);navigator.vibrate?.([200,100,200])}};f();ri=setInterval(f,500)}

// ---------- Acciones ----------
const A={
 ir:d=>ir(d.id), otra(){salto++;pinta()}, dia(d){dia=+d.id;pinta()}, filtro(d,b){filtro=d.id;pinta();document.querySelector('[data-a="'+b.dataset.a+'"][aria-pressed=true]')?.scrollIntoView({inline:'center',block:'nearest'})},
 fav(d){const f=S.config.favs||[];guardar('config','',{...S.config,favs:f.includes(d.id)?f.filter(x=>x!==d.id):[...f,d.id]});pinta()},
 hecha(d){const t=S.tareas[d.id],ok=!t.hecha;guardar('tareas',d.id,{...t,hecha:ok,...(ok&&t.fecha<hoy()&&{fecha:hoy()})});if(ok&&t.metaId&&t.metaId===S.config.principal)av(true);
  if(ok&&rel?.t===t.texto)A.parar();
  const es=t.fecha>=hoy()&&S.dias[t.fecha]?.sapo===d.id;if(es)guardar('dias',t.fecha,{...S.dias[t.fecha],comido:ok});
  if(ok&&t.pasoDe){const x=S.metas[t.metaId];if(x)guardar('metas',t.metaId,{...x,pasos:(x.pasos||[]).map(s=>s.t===t.pasoDe?{...s,ok:true}:s)})}
  if(ok)aviso(t.premio?(es?'¡Sapo comido!':'¡Hecha!')+' Te ganaste: '+t.premio:es?'¡Sapo comido! Lo demás es más fácil.':'¡Hecha!');pinta()},
 traer(){for(const t of tareas(t=>!t.hecha&&t.fecha<hoy())){const{id,...x}=t;guardar('tareas',id,{...x,fecha:hoy()})}pinta()},
 avance(){av(!S.dias[hoy()]?.avance);pinta()},
 'nv-tarea':d=>d.id?(abre('tarea',undefined,d.id,bor.t,bor.h,bor.i),bor={t:'',h:'',i:'B'}):abre('tarea'),'ed-tarea':d=>abre('tarea',d.id),'nv-meta':d=>abre('meta',undefined,d.id),'ed-meta':d=>abre('meta',d.id),clave:()=>abre('clave'),
 'nv-paso':d=>abre('paso',d.id),'ed-paso':d=>abre('paso',d.id,d.n),'nv-hab':d=>abre('habito',undefined,undefined,d.id||''),'ed-hab':d=>abre('habito',d.id),'nv-frase':()=>abre('frase'),'ed-frase':d=>abre('frase',d.id),freno:d=>abre('freno',d.id),
 'paso-ok'(d){const x=S.metas[d.id],ok=!x.pasos[d.n].ok;guardar('metas',d.id,{...x,pasos:x.pasos.map((s,i)=>i==d.n?{...s,ok}:s)});if(ok&&d.id===S.config.principal)av(true);pinta()},
 'paso-hoy'(d){const x=S.metas[d.id],t=x.pasos[d.n].t;if(tareas(y=>!y.hecha&&y.metaId===d.id&&y.pasoDe===t).length)return aviso('Ya está en tu lista');guardar('tareas',nid(),{texto:t,imp:x.imp,fecha:hoy(),hecha:false,metaId:d.id,pasoDe:t,premio:'',promesa:''});aviso('Agregado a tu lista de hoy')},
 mes(d){mes=masM(mes,+d.n);pinta()}, dsel(d){sel=d.id;mes=sel.slice(0,8)+'01';pinta();const f=$('rap').getBoundingClientRect();if(f.top<0||f.top>innerHeight-280)$('rap').previousElementSibling.scrollIntoView({block:'start'})},
 notas:()=>abre('notas'),
 'con-atajo'(){ls.set('ham-atajo2',1);abre('notas')},'sin-atajo'(){ls.set('ham-atajo2',0);abre('notas')},
 async semanal(){soltar();if(!hayNotas())return aviso('Todavía no hay nada para guardar');
  try{await navigator.clipboard.writeText(paqueteTxt())}catch{return aviso('No se pudo copiar. Probá de nuevo.')}
  abre('semanal');location.href=ATAJO},
 async 'a-notas'(d,b){soltar();if(!hayNotas())return aviso('Todavía no hay nada para mandar');const t=notaTxt();
  if(navigator.share){try{await navigator.share({text:t});b.textContent='Listo'}catch(e){if(e.name!=='AbortError')aviso('No se pudo abrir. Probá de nuevo.')}return}
  try{await navigator.clipboard.writeText(t);b.textContent='Copiado. Pegalo en Notas'}catch{aviso('No se pudo copiar')}},
 async exportar(d,b){soltar();const t=copiaTxt(),n='frog-'+hoy()+'.json';
  if(!INST){try{await navigator.clipboard.writeText(t);b.textContent='Copiado. Ahora pegalo en la otra app'}catch{const a=document.createElement('textarea');a.readOnly=true;a.value=t;a.setAttribute('aria-label','Mis notas para copiar');b.replaceWith(a);a.focus();a.select();aviso('Copiá este texto a mano')}return}
  const f=new File([t],n,{type:'application/json'});
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch(e){if(e.name!=='AbortError')aviso('No se pudo guardar la copia');return}}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}
  ls.set('ham-copia',hoy());b.textContent='Copia guardada'},
 async importar(){const f=$('cpf').files[0],t=f?await f.text():$('cpt').value.trim();if(!t)return aviso('Elegí un archivo o pegá el texto');
  const n=recuperar(t);if(n===-1)return aviso('Eso no es una copia de esta app. Fijate que esté completa.');if(n===-2)return aviso('No hay lugar para guardarlo en este teléfono');
  cierra();aviso(n===1?'Listo, se trajo 1 anotación':'Listo, se trajeron '+n+' anotaciones')},
 modo:()=>abre('modo'),instalar:()=>abre('instalar'),async copiar(d,b){try{await navigator.clipboard.writeText(LINK);b.textContent='Link copiado'}catch{b.outerHTML=`<p class="av" style="overflow-wrap:anywhere;user-select:all;-webkit-user-select:all">${LINK}</p>`}},atras:()=>pasoWz(hoja.p-1),responder:d=>abre('pregunta',d.id,d.n),'nv-rec':()=>abre('recordatorio'),'ed-rec':d=>abre('recordatorio',d.id),
 fijar(d){const f=S.config.fijos||[];guardar('config','',{...S.config,fijos:f.includes(d.id)?f.filter(k=>k!==d.id):[...f,d.id]});aviso(f.includes(d.id)?'Ya no está fijado':'Lo vas a ver todos los días en Hoy');pinta()},
 'hab-fin'(d){const x=S.habitos[d.id];guardar('habitos',d.id,{...x,formado:x.formado?'':hoy()});if(!x.formado)aviso('¡Hábito logrado! Ya es parte de vos.');pinta()},
 plazo(d,b){$('limite').value=PLAZOS[d.id][1]();for(const x of dlg.querySelectorAll('[data-a=plazo]'))x.setAttribute('aria-pressed',x===b)},
 async cierre(d,b){const f=hoy(),x=S.dias[f];if(!x?.aprendi?.trim()&&!x?.progreso?.trim())return aviso('Escribí algo primero');
  b.disabled=true;const ok=await Promise.race([guardar('dias',f,{...x}),new Promise(r=>setTimeout(r,8000,null))]);b.disabled=false;
  if(ok===null)return aviso('Todavía no se pudo guardar. Revisá tu conexión y no cierres la app.');
  if(ok){aviso('Cierre guardado');cok={f,t:'Guardado a las '+new Date().toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit'})+'. Lo encontrás en “Ver mis cierres”.'};const c=$('cok');if(c)c.textContent=cok.t}},
 vista(d){vista=d.id;pinta()}, lib(d){lib=d.id;pinta()}, sapo:d=>abre('sapo',d.id),
 'nv-obj':()=>abre('objetivo'),'ed-obj':d=>abre('objetivo',d.id),
 cumplido(d){const x=S.objetivos[d.id];guardar('objetivos',d.id,{...x,logrado:x.logrado?'':hoy()});if(!x.logrado)aviso('¡Objetivo cumplido!');pinta()},
 ira(d){if(d.id==='manana'){dia=1;pinta();scrollTo(0,0)}else if(d.id==='respuestas'){ir('preguntas');$('respuestas')?.scrollIntoView()}else if(d.id==='registro'){ir('libro');$('registro')?.scrollIntoView()}else{ir('metas');$('plan')?.scrollIntoView()}},
 limpiar(d,b){if(b.dataset.s){for(const t of tareas(t=>t.fecha===d.id&&t.imp==='E'))guardar('tareas',t.id,null);pinta()}else{b.dataset.s=1;b.textContent='Tocá de nuevo para eliminarlas'}},
 lograda(d){const x=S.metas[d.id];guardar('metas',d.id,{...x,lograda:x.lograda?'':hoy()});if(!x.lograda)aviso('¡Meta lograda! Elegí la próxima.');pinta()},
 hab(d){const x=S.habitos[d.id],l=x.dias||[];guardar('habitos',d.id,{...x,dias:l.includes(d.f)?l.filter(f=>f!==d.f):[...l,d.f].sort()});pinta()},
 'br-reg'(d,b){if(b.dataset.s){guardar('registro',d.id,null);pinta()}else{b.dataset.s=1;b.textContent='¿Seguro?'}},
 reloj:d=>reloj(+d.n,d.id),parar(){rel=null;ls.set('ham-reloj',null);tic()},
 tap(d,b){const n=+d.n+1;b.dataset.n=n;b.querySelector('small').textContent=n<10?`${n} de 10`:'Eso es. ¿Cómo te sentís ahora?';navigator.vibrate?.(15)},
 cerrar:cierra,borrar(d,b){if(b.dataset.s){hoja.x.borra();cierra()}else{b.dataset.s=1;b.textContent='Tocá de nuevo para borrar'}}
};
m.addEventListener('input',e=>{const k=e.target.dataset.bor;if(k)bor[k]=e.target.value});
m.addEventListener('submit',e=>{e.preventDefault();const t=bor.t.trim();if(!t){$('rat').focus();return aviso('Escribí qué tenés que hacer')}
  guardar('tareas',nid(),{texto:t,imp:bor.i,fecha:sel,hora:bor.h,hecha:false,metaId:'',premio:'',promesa:''});bor={t:'',h:'',i:bor.i};pinta();aviso('Anotado para '+(sel===hoy()?'hoy':sel===mas(hoy(),1)?'mañana':'el '+lindo(sel)))});
function av(v){const f=hoy();guardar('dias',f,{...(S.dias[f]||{fecha:f}),avance:v})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;if(m.contains(b))soltar();A[b.dataset.a](b.dataset,b)});
let ult=hoy();document.addEventListener('visibilitychange',()=>{if(document.hidden)soltar();else if(tema(),ult!==hoy()){ult=hoy();salto=0;dia=0;sel=ult;mes=ult.slice(0,8)+'01';pinta()}});

function arranca(d){
  tab=V[location.hash.slice(1)]?location.hash.slice(1):d?.tab||'hoy';if(d?.bor){bor=d.bor;sel=d.sel;mes=sel.slice(0,8)+'01'}if(enHub(tab))mente=tab;pinta();tic();
  const fin=()=>{if(d?.hoja&&abierto()){const x=d.hoja;d=null;try{abre(...x.a);for(const[k,v]of Object.entries(x.v)){const e=$(k);if(e)/radio|checkbox/.test(e.type)?e.checked=v:e.value=v}if(x.p)pasoWz(x.p)}catch{}}else if(d?.hoja&&estado!=='error')setTimeout(fin,300)};fin();
}
const hot=window.claude?.hot;
hot?.snapshot?.(()=>{soltar();return{tab,bor,sel,hoja:hoja&&{p:hoja.p,a:hoja.a.map(x=>x??null),v:Object.fromEntries([...dlg.querySelectorAll('[id]')].filter(e=>e.matches('input,textarea,select')).map(e=>[e.id,/radio|checkbox/.test(e.type)?e.checked:e.value]))}}});
// Cuando llega una versión nueva, se pone sola si no hay nada a medio escribir
if(INST&&navigator.serviceWorker?.controller)navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!hoja&&!bor.t&&!pend.size)location.reload()});
conectar();
hot?.ready?hot.ready(arranca):arranca(hot?.data);
}
