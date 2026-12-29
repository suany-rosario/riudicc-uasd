/* Aula de Formación abierta. Todo ocurre en el navegador, salvo la encuesta final, que se envía a Tally. */
(function(){
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
 const nuevo=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 document.documentElement.classList.add('js');
 // Textos: el español es la clave; js/formacion-<idioma>.js trae las traducciones
 const X=window.FORMACION||{t:{}}, _=(k,...a)=>(X.t[k]||k).replace(/\{(\d)\}/g,(m,i)=>a[i]);
 const K='riudicc.cbhe.';
 const lee=k=>{try{return JSON.parse(localStorage.getItem(K+k))||{}}catch(e){return {}}};
 const pon=(k,v)=>{try{localStorage.setItem(K+k,JSON.stringify(v));return true}catch(e){return false}};
 const quita=k=>{try{localStorage.removeItem(K+k)}catch(e){}};
 const copia=async(t,dice)=>{try{await navigator.clipboard.writeText(t);dice(_('Copiado. Pégalo en un documento o en un correo para ti.'))}catch(e){dice(_('No se pudo copiar. Selecciona el texto y cópialo a mano.'))}};
 // Imprime solo el texto indicado; el navegador permite guardarlo en PDF
 const imprime=t=>{const d=nuevo('div','imp'),[h,s,...r]=t.split('\n');d.append(nuevo('h1','',h),nuevo('p','',s),nuevo('pre','',r.join('\n').trim()));document.body.append(d);document.body.classList.add('imprime');
  const fin=()=>{d.remove();document.body.classList.remove('imprime');removeEventListener('afterprint',fin)};addEventListener('afterprint',fin);print()};
 const baja=(t,n,dice)=>{const a=nuevo('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain;charset=utf-8'}));a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);dice(_('Descarga iniciada.'))};
 const CURSO=_('Cómo participar en proyectos Erasmus+ CBHE (RIUDICC-UASD)');

 const W={
 // Inicio: glosario interactivo
 galaxia(w,D){const f=$('.def',w), bs=$$('.est button',w);
  const elige=b=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));const a=nuevo('a','',_('Lo verás en el Módulo {0}',b.dataset.m));a.href='modulo-'+b.dataset.m+'.html';if($('[data-vista]'))a.href='#modulo-'+b.dataset.m;f.replaceChildren(nuevo('strong','',b.dataset.t),nuevo('p','',D.glosario[b.dataset.t]),a)};
  bs.forEach(b=>b.addEventListener('click',()=>elige(b))); elige(bs[0])},

 // Módulo 1: países que pueden participar
 mapa(w,D){const s=$('select',w), f=$('.ficha-s',w), ps=$$('.mapa [data-c]',w), gs=$$('.ley button',w), G=D.mapa.grupos;
  const ficha=(t,x)=>{const d=nuevo('div');d.append(nuevo('b','',t),x);return d};
  const pais=c=>{const g=G.find(x=>x.p[c]);if(!g)return;ps.forEach(p=>{p.classList.toggle('sel',p.dataset.c===c);p.classList.remove('baja')});gs.forEach(b=>b.setAttribute('aria-pressed',false));s.value=c;f.replaceChildren(ficha(g.p[c],g.n+'. '+g.t+(D.mapa.nota[c]?' '+D.mapa.nota[c]:'')))};
  const grupo=id=>{const g=G.find(x=>x.id===id);gs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===id));ps.forEach(p=>{p.classList.remove('sel');p.classList.toggle('baja',!g.p[p.dataset.c])});s.value='';f.replaceChildren(ficha(_('{0}, {1} países',g.n,Object.keys(g.p).length),Object.values(g.p).join(', ')+'.'))};
  s.addEventListener('change',()=>pais(s.value)); ps.forEach(p=>p.addEventListener('click',()=>pais(p.dataset.c))); gs.forEach(b=>b.addEventListener('click',()=>grupo(b.dataset.g))); pais('DOM')},

 // Módulo 3: momentos del registro
 momentos(w){const b=$$('.via button',w), p=$$('.mom',w), ir=i=>{b.forEach((x,j)=>{x.setAttribute('aria-pressed',j===i);x.classList.toggle('ya',j<i)});p.forEach((x,j)=>x.hidden=j!==i)};b.forEach((x,i)=>x.addEventListener('click',()=>ir(i)));ir(0)},

 // Módulo 4: calendario y criterios
 calendario(w){const h=new Date(), c=new Date(w.dataset.cierre), n=Math.ceil((c-h)/864e5), li=$$('.cal li',w);
  $('.faltan',w).textContent=n>1?_('Quedan {0} días para el cierre.',n):n===1?_('Queda un día para el cierre.'):_('El plazo ya cerró. Consulta la próxima convocatoria en el portal europeo.');
  let a=0;li.forEach((l,i)=>{if(new Date(l.dataset.d)<=h)a=i});li.forEach((l,i)=>{l.classList.toggle('ya',i<a);if(i===a){l.classList.add('hoy');l.setAttribute('aria-current','step')}})},
 criterios(w,D){const b=$$('.cri button',w), f=$('.ficha-s',w), ir=i=>{const c=D.criterios[i],d=nuevo('div');b.forEach((x,j)=>x.setAttribute('aria-pressed',j===i));d.append(nuevo('b','',_('{0}: hasta {1} puntos, mínimo {2}',c.n,c.m,c.m/2)),c.t);f.replaceChildren(d)};b.forEach((x,i)=>x.addEventListener('click',()=>ir(i)));ir(0)},

 // Módulo 5: contribución estimada
 calc(w,D){const s=$('select',w), t=$('input',w), f=$('.ficha-s',w), e=n=>_('{0} €',Math.round(n).toLocaleString(X.num||'en-US'));
  const va=()=>{const L=D.limites.find(x=>x.n===+s.value), n=+t.value, d=(a,x)=>{const y=nuevo('div');y.append(nuevo('b','',a),x);return y};
   if(!(n>0)){f.replaceChildren(d(_('Falta el coste'),_('Escribe un número mayor que cero.')));return}
   const p=n*D.tasa/100, c=Math.min(p,L.b); $('.reparto i',w).style.width=c/n*100+'%';
   f.replaceChildren(d(_('Podría cubrir la Unión Europea'),e(c)),d(_('Tendría que aportar el consorcio'),e(n-c)),d(_('Qué significa'),p>L.b?_('El {0} % pasa del máximo del Strand {1}. El resto lo pondría el consorcio.',D.tasa,L.n):p<L.a?_('La subvención quedaría por debajo del mínimo del Strand {0} ({1}). Revisa el alcance o la línea.',L.n,e(L.a)):_('La subvención entra en el rango del Strand {0}. Cada coste debe justificarse por tarea y por beneficiario.',L.n)))};
  s.addEventListener('change',va);t.addEventListener('input',va);s.value='2';va()},

 // Módulo 1: las tres líneas
 strands(cp,D){const fi=$('.ficha-s',cp), gl=$('#globoAro',cp), P={1:[204,252],2:[151,204],3:[82,164]};
  const elige=n=>{const t=D.strands[n-1];
   $$('.bts button',cp).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===n));
   $$('.aro',cp).forEach(a=>a.classList.toggle('on',+a.dataset.n===n));
   gl.style.transform='translate('+P[n][0]+'px,'+P[n][1]+'px)';
   fi.replaceChildren(...[['Qué busca',t.busca],['Hasta dónde llega',t.alcance],['Quién interviene',t.quien],['Pregunta para decidir',t.preg],['Ejemplo ficticio',t.ej]].map(([a,x])=>{const d=nuevo('div');d.append(nuevo('b','',_(a)),x);return d}))};
  $$('.bts button',cp).forEach(b=>b.addEventListener('click',()=>elige(+b.dataset.n))); elige(1)},

 // Módulo 2: composición de un consorcio
 socios(w,D){const ul=$('.reglas',w), v=$('.veredicto',w);
  const pinta=()=>{$$('.cielo2 [data-id]',w).forEach(g=>g.classList.toggle('on',!!$('#uni-'+g.dataset.id,w).checked));const s=$$('input:checked',w).map(i=>D.socios.find(x=>x.id===i.value)), ies=s.filter(x=>!x.aso);
   const pais=z=>{const o={};ies.filter(x=>(x.z==='ue')===(z==='ue')).forEach(x=>o[x.p]=(o[x.p]||0)+1);return o};
   const ue=pais('ue'), al=pais('al'), nue=ies.filter(x=>x.z==='ue').length, nal=ies.length-nue, dos=Object.values(al).filter(n=>n>1).length;
   const tiene=c=>s.some(x=>x.c===c), falta=[['accesibilidad','accesibilidad digital'],['docencia','formación docente'],['evaluacion','evaluación']].filter(c=>!tiene(c[0])).map(c=>_(c[1]));
   const txt=o=>Object.entries(o).map(([p,n])=>p+' ('+n+')').join(', ')||_('ninguno todavía');
   const R=[[Object.keys(ue).length>1,_('Dos países de la Unión Europea o asociados, con una IES cada uno'),_('Tienes: {0}.',txt(ue))],[dos>1,_('Dos países de América Latina o el Caribe, con dos IES cada uno'),_('Tienes: {0}.',txt(al))],[nal>=nue,_('Tantas instituciones de nuestra región como europeas, o más'),_('{0} de la región y {1} de Europa.',nal,nue)],[!falta.length,_('Las tres capacidades necesarias'),falta.length?_('Falta: {0}.',falta.join(', ')):_('Cubiertas.')]];
   ul.replaceChildren(...R.map(([ok,t,x])=>{const l=nuevo('li',ok?'si':'no');l.append(nuevo('b','',_(ok?'Se cumple: {0}':'Falta: {0}',t)),nuevo('span','',x));return l}));
   const reg=new Set(ies.filter(x=>x.z!=='ue').map(x=>x.z)).size>1, aso=s.some(x=>x.aso);
   v.textContent=(R.every(r=>r[0])?_('La composición funciona como ejemplo. En la vida real faltaría confirmar que cada institución es elegible, que quiere participar y que tiene autorización.'):_('Sigue probando: añade o quita instituciones.'))+(reg?' '+_('Al unir América Latina y el Caribe, el proyecto sería interregional y tendría que justificar por qué conviene a cada región.'):'')+(aso?' '+_('La Red Acceso para Todos puede ser socio asociado, pero no cuenta para el mínimo.'):'')};
  w.addEventListener('change',pinta); pinta()},

 // Módulo 3: papeles
 roles(w,D){const fi=$('.ficha-s',w), bs=$$('.nodos button',w);
  const elige=id=>{const r=D.roles.find(x=>x.id===id);
   bs.forEach(b=>{b.setAttribute('aria-pressed',b.dataset.id===id);const t=r.r[b.dataset.id]||'';b.classList.toggle('rel',!!t);$('em',b).textContent=t});
   const f=(a,x)=>{const d=nuevo('div');d.append(nuevo('b','',a),x);return d};
   fi.replaceChildren(f(r.s,r.h),f(_('Acude a este papel para'),r.t),f(_('Se relaciona con'),Object.entries(r.r).map(([k,t])=>D.roles.find(x=>x.id===k).s+': '+t).join('. ')+'.'))};
  bs.forEach(b=>b.addEventListener('click',()=>elige(b.dataset.id))); elige('lear')},

 // Módulo 4: cadena de coherencia
 cadena(w,D){const li=$$('.cadena li',w), v=$('.veredicto',w), P=D.cadena.pasos;
  w.addEventListener('change',e=>{const l=e.target.closest('li'); if(!l)return; const o=P[+l.dataset.i].o[+e.target.value], r=$('.resp',l);
   l.classList.toggle('une',!!o[2]);l.classList.toggle('rompe',!o[2]);r.classList.toggle('si',!!o[2]);r.replaceChildren(nuevo('b','',_(o[2]?'Encaja':'La cadena se abre')),o[1]);
   const n=li.filter(x=>x.classList.contains('une')).length, h=li.filter(x=>$('input:checked',x)).length;
   v.textContent=n===5?_('Cadena completa: cada eslabón responde al anterior. Es lo que buscan los criterios de pertinencia y de diseño.'):h===5?_(n===1?'Has elegido los cinco eslabones y {0} encaja. Cambia los que abren la cadena.':'Has elegido los cinco eslabones y {0} encajan. Cambia los que abren la cadena.',n):''})},

 // Bitácora y nota conceptual
 bitacora(bi){const m=bi.dataset.m, cs=$$('[data-b]',bi), ch=$('.guarda',bi), es=$$('.est',bi).pop(), tit=$('h3',bi).textContent;
  const dice=t=>{es.textContent=t}, todo=lee('bitacora');
  if(todo[m]){cs.forEach(c=>{c.value=todo[m][c.dataset.b]||''});ch.checked=true}
  const guarda=()=>{const t=lee('bitacora');t[m]={};cs.forEach(c=>t[m][c.dataset.b]=c.value);return pon('bitacora',t)};
  const olvida=()=>{const t=lee('bitacora');delete t[m];Object.keys(t).length?pon('bitacora',t):quita('bitacora')};
  const texto=()=>tit+'\n'+CURSO+'\n\n'+cs.map(c=>$('label[for="'+c.id+'"]',bi).textContent+'\n'+(c.value.trim()||_('(sin responder)'))).join('\n\n')+'\n';
  bi.addEventListener('input',e=>{if(e.target!==ch&&ch.checked)guarda()});
  ch.addEventListener('change',()=>{if(ch.checked)dice(_(guarda()?'Guardado en este navegador.':'Este navegador no permite guardar. Copia tu página para conservarla.'));else{olvida();dice(_('Ya no se guarda. Lo escrito sigue aquí hasta que cierres la página.'))}});
  const nec=$('#b1-necesidad',bi), pi=nec&&$('#b1-necesidad-p',bi);
  // La pista no cambia en pleno clic, para que la casilla no se mueva
  if(nec){const mal=()=>(X.sol||/^\s*(comprar|crear|hacer|organizar|desarrollar|implementar|realizar|construir|dise[ñn]ar|una plataforma|un taller|talleres|equipos)\b/i).test(nec.value);nec.addEventListener('input',()=>{if(!mal())pi.textContent=''});nec.addEventListener('change',()=>setTimeout(()=>{pi.textContent=mal()?_('Esto suena más a una solución. ¿Qué problema resolvería? Escribe primero lo que ocurre hoy.'):''},300))}
  $$('[data-a]',bi).forEach(b=>b.addEventListener('click',()=>{const a=b.dataset.a;
   if(a==='copiar')copia(texto(),dice);
   if(a==='imprimir')imprime(texto());
   if(a==='bajar')baja(texto(),'bitacora-'+m+'.txt',dice);
   if(a==='traer'){const t=lee('bitacora');let n=0;cs.forEach(c=>{if(c.value.trim())return;const x=(c.dataset.de||'').split(' ').filter(Boolean).map(r=>{const[p,k]=r.split('.');return((t[p]||{})[k]||'').trim()}).filter(Boolean).join('\n');if(x){c.value=x;n++}});
     const f=t['modulo-3'], pe=$('[data-b=pendientes]',bi), no={pic:'PIC de la universidad',lear:'LEAR o unidad que gestiona el registro',firmas:'ruta interna de firmas',consentimiento:'consentimiento escrito de los socios',finanzas:'consulta con finanzas'};
     if(f&&pe){const x=Object.keys(no).filter(k=>f[k]==='Por verificar'||f[k]===_('Por verificar')).map(k=>_(no[k]));const l=_('Por verificar en la institución: {0}.',x.join(', '));if(x.length&&!pe.value.includes(l)){pe.value=(pe.value?pe.value+'\n':'')+l;n++}}
     if(ch.checked)guarda();
     $('.traido',bi).textContent=n?_('Listo. Revisa cada apartado y completa los que siguen vacíos: {0}.',cs.filter(c=>!c.value.trim()).map(c=>$('label[for="'+c.id+'"]',bi).textContent.toLowerCase()).join(', ')):_('No encontré respuestas nuevas guardadas en este navegador. Puedes escribir directamente.')}
   if(a==='borrar'){if(b.dataset.s){cs.forEach(c=>c.value='');olvida();ch.checked=false;if(pi)pi.textContent='';b.textContent=_('Borrar');delete b.dataset.s;dice(_('Página borrada.'))}else{b.dataset.s=1;b.textContent=_('Sí, borrar todo');setTimeout(()=>{if(b.dataset.s){delete b.dataset.s;b.textContent=_('Borrar')}},5000)}}
  }))},

 // Módulo 5: autorrevisión
 rubrica(f){const v=$('.veredicto',f), fs=$$('fieldset',f);
  f.addEventListener('change',()=>{const r=fs.map(x=>({n:$('legend',x).textContent,m:x.dataset.m,v:$('input:checked',x)&&+$('input:checked',x).value})), h=r.filter(x=>x.v!=null);
   if(h.length<4){v.textContent=_('Te quedan {0} de 4 criterios.',4-h.length);return}
   const p=r.filter(x=>x.v===0), q=r.filter(x=>x.v===1);
   v.textContent=p.length?_('Empieza por {0}.',p.map(x=>_('{0} (vuelve al Módulo {1})',x.n.toLowerCase(),x.m)).join(_(' y '))):q.length?_('Vas bien. Antes de compartirla, repasa {0}.',q.map(x=>x.n.toLowerCase()).join(_(' y '))):_('Según tu propia revisión, la nota está lista para conversar. Confirma los requisitos en las fuentes oficiales.')})},

 // Cierre
 todo(w,D){const es=$('.est',w), dice=t=>{es.textContent=t};
  const texto=()=>{const t=lee('bitacora'), p=D.bit.filter(x=>t[x.m]);return p.length?_('Bitácora')+'\n'+CURSO+'\n\n'+p.map(x=>x.t+'\n\n'+x.c.map(([k,q])=>q+'\n'+((t[x.m][k]||'').trim()||_('(sin responder)'))).join('\n\n')).join('\n\n----------\n\n')+'\n':''};
  $$('[data-a]',w).forEach(b=>b.addEventListener('click',()=>{const x=texto();if(!x){dice(_('No hay páginas guardadas en este navegador. Se guardan solo si marcaste «Guardar en este navegador».'));return}b.dataset.a==='copiar'?copia(x,dice):b.dataset.a==='imprimir'?imprime(x):baja(x,'bitacora-erasmus-cbhe.txt',dice)}))},
 // Encuesta en Tally: su script ajusta la altura; si no carga, el formulario se abre igual
 encuesta(f){const ya=()=>{if(!f.src)f.src=f.dataset.tallySrc}, t=document.createElement('script');
  t.src='https://tally.so/widgets/embed.js';t.onload=()=>window.Tally?window.Tally.loadEmbeds():ya();t.onerror=ya;document.body.append(t)}
 };

 function aula(R){
  const nodo=$('script.datos',R), D=nodo?JSON.parse(nodo.textContent):{};
  $$('[data-w]',R).forEach(w=>W[w.dataset.w](w,D));

  // Video: el botón grande desaparece al empezar y quedan los controles del reproductor
  $$('.video',R).forEach(v=>{const b=$('.play',v),m=$('video',v); if(!b||!m)return;
   b.hidden=false;m.controls=false; const ya=()=>{m.controls=true;b.hidden=true};
   b.addEventListener('click',()=>{ya();m.play().catch(()=>{});m.focus()}); m.addEventListener('play',ya)});

  // Preguntas con explicación
  $$('.preg',R).forEach(f=>{
   const q=D.q[f.dataset.q][+f.dataset.i], r=$('.resp',f), otra=$('[type=reset]',f), ir=$('[type=submit]',f);
   const limpia=()=>{$$('label',f).forEach(l=>l.classList.remove('si','no'));r.replaceChildren();r.classList.remove('si')};
   f.addEventListener('submit',e=>{e.preventDefault();limpia();
    const m=$('input:checked',f); if(!m){r.textContent=_('Elige una respuesta para ver la explicación.');return}
    const j=+m.value, bien=j===q.ok;
    m.closest('label').classList.add(bien?'si':'no'); r.classList.toggle('si',bien);
    r.append(nuevo('b','',_(bien?'Correcto':'Todavía no')),q.o[j].f); otra.hidden=false; ir.hidden=true; });
   f.addEventListener('reset',()=>{limpia();otra.hidden=true;ir.hidden=false;const i=$('input',f);if(i)i.focus()});
   f.addEventListener('change',()=>{limpia();otra.hidden=true;ir.hidden=false});
  });
  $$('form',R).forEach(f=>{if(!f.classList.contains('preg'))f.addEventListener('submit',e=>e.preventDefault())});

  // «Hacer el diagnóstico inicial» abre el diagnóstico
  const dg=$('#diagnostico details',R); if(dg)$$('a[href="#diagnostico"]',R).forEach(a=>a.addEventListener('click',()=>{dg.open=true}));

  // Los cinco pasos de la portada: abiertos en pantallas grandes, plegados en el teléfono
  const pl=$$('.pleg',R), mq=matchMedia('(max-width:600px)');
  if(pl.length){const aj=()=>pl.forEach(d=>{d.open=!mq.matches}); aj(); mq.addEventListener('change',aj)}

  // Aviso de vigencia de los datos anuales
  $$('.vig',R).forEach(p=>{if(new Date()>new Date(p.dataset.cierre)){const [a,b]=p.children;a.hidden=true;b.hidden=false;p.classList.add('pasada')}});

  // Menú del curso en el móvil
  const lat=$('.lat',R); if(lat){const b=$('.abre',lat); b.addEventListener('click',()=>b.setAttribute('aria-expanded',lat.classList.toggle('ab')))}

  // Pasos del módulo: marca el que se está leyendo
  const et=$$('.etapas a',R);
  if(et.length&&'IntersectionObserver' in window){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)et.forEach(a=>{if(a.getAttribute('href')==='#'+e.target.id){a.setAttribute('aria-current','true');const c=a.parentNode;c.scrollLeft=a.offsetLeft-c.offsetLeft-16}else a.removeAttribute('aria-current')})}),{rootMargin:'-30% 0px -65%'});$$('.etapa',R).forEach(p=>o.observe(p))}
 }
 const vistas=$$('[data-vista]'); (vistas.length?vistas:[document]).forEach(aula);

 // Módulos terminados
 const pinta=()=>{const h=lee('hechos');$$('.lat [data-mod]').forEach(l=>{const y=!!h[l.dataset.mod];l.classList.toggle('ok',y);const s=$('small',l);s.textContent=s.textContent.split(', ')[0]+(y?', '+_('terminado'):'')});
  $$('.hecho').forEach(b=>{const y=!!h[b.dataset.m];b.setAttribute('aria-pressed',y);b.textContent=_(y?'Módulo terminado':'Marcar el módulo como terminado')})};
 $$('.hecho').forEach(b=>b.addEventListener('click',()=>{const h=lee('hechos');h[b.dataset.m]?delete h[b.dataset.m]:h[b.dataset.m]=1;pon('hechos',h);pinta()})); pinta();
})();
