/* Aula de Formación abierta. Todo ocurre en el navegador: no se envía ningún dato. */
(function(){
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
 const nuevo=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 document.documentElement.classList.add('js');
 const K='riudicc.cbhe.';
 const lee=k=>{try{return JSON.parse(localStorage.getItem(K+k))||{}}catch(e){return {}}};
 const pon=(k,v)=>{try{localStorage.setItem(K+k,JSON.stringify(v));return true}catch(e){return false}};
 const quita=k=>{try{localStorage.removeItem(K+k)}catch(e){}};
 const copia=async(t,dice)=>{try{await navigator.clipboard.writeText(t);dice('Copiado. Pégalo en un documento o en un correo para ti.')}catch(e){dice('No se pudo copiar. Selecciona el texto y cópialo a mano.')}};
 const baja=(t,n,dice)=>{const a=nuevo('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain;charset=utf-8'}));a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);dice('Descarga iniciada.')};
 const CURSO='Cómo participar en proyectos Erasmus+ (RIUDICC-UASD)';

 const W={
 // Módulo 1: las tres líneas
 strands(cp,D){const fi=$('.ficha-s',cp), gl=$('#globoAro',cp), P={1:[204,252],2:[151,204],3:[82,164]};
  const elige=n=>{const t=D.strands[n-1];
   $$('.bts button',cp).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===n));
   $$('.aro',cp).forEach(a=>a.classList.toggle('on',+a.dataset.n===n));
   gl.style.transform='translate('+P[n][0]+'px,'+P[n][1]+'px)';
   fi.replaceChildren(...[['Qué busca',t.busca],['Hasta dónde llega',t.alcance],['Quién interviene',t.quien],['Pregunta para decidir',t.preg],['Ejemplo ficticio',t.ej]].map(([a,x])=>{const d=nuevo('div');d.append(nuevo('b','',a),x);return d}))};
  $$('.bts button',cp).forEach(b=>b.addEventListener('click',()=>elige(+b.dataset.n))); elige(1)},

 // Módulo 2: composición de un consorcio
 socios(w,D){const ul=$('.reglas',w), v=$('.veredicto',w);
  const pinta=()=>{const s=$$('input:checked',w).map(i=>D.socios.find(x=>x.id===i.value)), ies=s.filter(x=>!x.aso);
   const pais=z=>{const o={};ies.filter(x=>(x.z==='ue')===(z==='ue')).forEach(x=>o[x.p]=(o[x.p]||0)+1);return o};
   const ue=pais('ue'), al=pais('al'), nue=ies.filter(x=>x.z==='ue').length, nal=ies.length-nue, dos=Object.values(al).filter(n=>n>1).length;
   const tiene=c=>s.some(x=>x.c===c), falta=[['accesibilidad','accesibilidad digital'],['docencia','formación docente'],['evaluacion','evaluación']].filter(c=>!tiene(c[0])).map(c=>c[1]);
   const txt=o=>Object.entries(o).map(([p,n])=>p+' ('+n+')').join(', ')||'ninguno todavía';
   const R=[[Object.keys(ue).length>1,'Dos países de la Unión Europea o asociados, con una IES cada uno','Tienes: '+txt(ue)+'.'],[dos>1,'Dos países de América Latina o el Caribe, con dos IES cada uno','Tienes: '+txt(al)+'.'],[nal>=nue,'Tantas instituciones de nuestra región como europeas, o más',nal+' de la región y '+nue+' de Europa.'],[!falta.length,'Las tres capacidades necesarias',falta.length?'Falta: '+falta.join(', ')+'.':'Cubiertas.']];
   ul.replaceChildren(...R.map(([ok,t,x])=>{const l=nuevo('li',ok?'si':'no');l.append(nuevo('b','',(ok?'Se cumple: ':'Falta: ')+t),nuevo('span','',x));return l}));
   const reg=new Set(ies.filter(x=>x.z!=='ue').map(x=>x.z)).size>1, aso=s.some(x=>x.aso);
   v.textContent=(R.every(r=>r[0])?'La composición funciona como ejemplo. En la vida real faltaría confirmar que cada institución es elegible, que quiere participar y que tiene autorización.':'Sigue probando: añade o quita instituciones.')+(reg?' Al unir América Latina y el Caribe, el proyecto sería interregional y tendría que justificar por qué conviene a cada región.':'')+(aso?' La Red Acceso para Todos puede ser socio asociado, pero no cuenta para el mínimo.':'')};
  w.addEventListener('change',pinta); pinta()},

 // Módulo 3: papeles
 roles(w,D){const fi=$('.ficha-s',w), bs=$$('.nodos button',w);
  const elige=id=>{const r=D.roles.find(x=>x.id===id);
   bs.forEach(b=>{b.setAttribute('aria-pressed',b.dataset.id===id);const t=r.r[b.dataset.id]||'';b.classList.toggle('rel',!!t);$('em',b).textContent=t});
   const f=(a,x)=>{const d=nuevo('div');d.append(nuevo('b','',a),x);return d};
   fi.replaceChildren(f(r.s,r.h),f('Acude a este papel para',r.t),f('Se relaciona con',Object.entries(r.r).map(([k,t])=>D.roles.find(x=>x.id===k).s+': '+t).join('. ')+'.'))};
  bs.forEach(b=>b.addEventListener('click',()=>elige(b.dataset.id))); elige('lear')},

 // Módulo 4: cadena de coherencia
 cadena(w,D){const li=$$('.cadena li',w), v=$('.veredicto',w), P=D.cadena.pasos;
  w.addEventListener('change',e=>{const l=e.target.closest('li'); if(!l)return; const o=P[+l.dataset.i].o[+e.target.value], r=$('.resp',l);
   l.classList.toggle('une',!!o[2]);l.classList.toggle('rompe',!o[2]);r.classList.toggle('si',!!o[2]);r.replaceChildren(nuevo('b','',o[2]?'Encaja':'La cadena se abre'),o[1]);
   const n=li.filter(x=>x.classList.contains('une')).length, h=li.filter(x=>$('input:checked',x)).length;
   v.textContent=n===5?'Cadena completa: cada eslabón responde al anterior. Es lo que buscan los criterios de pertinencia y de diseño.':h===5?'Has elegido los cinco eslabones y '+n+(n===1?' encaja':' encajan')+'. Cambia los que abren la cadena.':''})},

 // Bitácora y nota conceptual
 bitacora(bi){const m=bi.dataset.m, cs=$$('[data-b]',bi), ch=$('.guarda',bi), es=$$('.est',bi).pop(), tit=$('h3',bi).textContent;
  const dice=t=>{es.textContent=t}, todo=lee('bitacora');
  if(todo[m]){cs.forEach(c=>{c.value=todo[m][c.dataset.b]||''});ch.checked=true}
  const guarda=()=>{const t=lee('bitacora');t[m]={};cs.forEach(c=>t[m][c.dataset.b]=c.value);return pon('bitacora',t)};
  const olvida=()=>{const t=lee('bitacora');delete t[m];Object.keys(t).length?pon('bitacora',t):quita('bitacora')};
  const texto=()=>tit+'\n'+CURSO+'\n\n'+cs.map(c=>$('label[for="'+c.id+'"]',bi).textContent+'\n'+(c.value.trim()||'(sin responder)')).join('\n\n')+'\n';
  bi.addEventListener('input',e=>{if(e.target!==ch&&ch.checked)guarda()});
  ch.addEventListener('change',()=>{if(ch.checked)dice(guarda()?'Guardado en este navegador.':'Este navegador no permite guardar. Copia tu página para conservarla.');else{olvida();dice('Ya no se guarda. Lo escrito sigue aquí hasta que cierres la página.')}});
  const nec=$('#b1-necesidad',bi), pi=nec&&$('#b1-necesidad-p',bi);
  if(nec)nec.addEventListener('change',()=>{pi.textContent=/^\s*(comprar|crear|hacer|organizar|desarrollar|implementar|realizar|construir|dise[ñn]ar|una plataforma|un taller|talleres|equipos)\b/i.test(nec.value)?'Esto suena más a una solución. ¿Qué problema resolvería? Escribe primero lo que ocurre hoy.':''});
  $$('[data-a]',bi).forEach(b=>b.addEventListener('click',()=>{const a=b.dataset.a;
   if(a==='copiar')copia(texto(),dice);
   if(a==='bajar')baja(texto(),'bitacora-'+m+'.txt',dice);
   if(a==='traer'){const t=lee('bitacora');let n=0;cs.forEach(c=>{if(c.value.trim())return;const x=(c.dataset.de||'').split(' ').filter(Boolean).map(r=>{const[p,k]=r.split('.');return((t[p]||{})[k]||'').trim()}).filter(Boolean).join('\n');if(x){c.value=x;n++}});
     const f=t['modulo-3'], pe=$('[data-b=pendientes]',bi), no={pic:'PIC de la universidad',lear:'LEAR o unidad que gestiona el registro',firmas:'ruta interna de firmas',consentimiento:'consentimiento escrito de los socios',finanzas:'consulta con finanzas'};
     if(f&&pe){const x=Object.keys(no).filter(k=>f[k]==='Por verificar').map(k=>no[k]);const l='Por verificar en la institución: '+x.join(', ')+'.';if(x.length&&!pe.value.includes(l)){pe.value=(pe.value?pe.value+'\n':'')+l;n++}}
     if(ch.checked)guarda();
     $('.traido',bi).textContent=n?'Listo. Revisa cada apartado y completa los que siguen vacíos: '+cs.filter(c=>!c.value.trim()).map(c=>$('label[for="'+c.id+'"]',bi).textContent.toLowerCase()).join(', ')+'.':'No encontré respuestas nuevas guardadas en este navegador. Puedes escribir directamente.'}
   if(a==='borrar'){if(b.dataset.s){cs.forEach(c=>c.value='');olvida();ch.checked=false;if(pi)pi.textContent='';b.textContent='Borrar';delete b.dataset.s;dice('Página borrada.')}else{b.dataset.s=1;b.textContent='Sí, borrar todo';setTimeout(()=>{if(b.dataset.s){delete b.dataset.s;b.textContent='Borrar'}},5000)}}
  }))},

 // Módulo 5: autorrevisión
 rubrica(f){const v=$('.veredicto',f), fs=$$('fieldset',f);
  f.addEventListener('change',()=>{const r=fs.map(x=>({n:$('legend',x).textContent,m:x.dataset.m,v:$('input:checked',x)&&+$('input:checked',x).value})), h=r.filter(x=>x.v!=null);
   if(h.length<4){v.textContent='Te quedan '+(4-h.length)+' de 4 criterios.';return}
   const p=r.filter(x=>x.v===0), q=r.filter(x=>x.v===1);
   v.textContent=p.length?'Empieza por '+p.map(x=>x.n.toLowerCase()+' (vuelve al Módulo '+x.m+')').join(' y ')+'.':q.length?'Vas bien. Antes de compartirla, repasa '+q.map(x=>x.n.toLowerCase()).join(' y ')+'.':'Según tu propia revisión, la nota está lista para conversar. Confirma los requisitos en las fuentes oficiales.'})},

 // Cierre
 todo(w,D){const es=$('.est',w), dice=t=>{es.textContent=t};
  const texto=()=>{const t=lee('bitacora'), p=D.bit.filter(x=>t[x.m]);return p.length?'Bitácora\n'+CURSO+'\n\n'+p.map(x=>x.t+'\n\n'+x.c.map(([k,q])=>q+'\n'+((t[x.m][k]||'').trim()||'(sin responder)')).join('\n\n')).join('\n\n----------\n\n')+'\n':''};
  $$('[data-a]',w).forEach(b=>b.addEventListener('click',()=>{const x=texto();if(!x){dice('No hay páginas guardadas en este navegador. Se guardan solo si marcaste «Guardar en este navegador».');return}b.dataset.a==='copiar'?copia(x,dice):baja(x,'bitacora-erasmus-cbhe.txt',dice)}))},
 encuesta(f){const es=$('.est',f), dice=t=>{es.textContent=t};
  const texto=()=>{const r=$$('fieldset',f).map(x=>[$('legend',x).textContent,$('input:checked',x)]), c=$('textarea',f).value.trim();return r.some(x=>x[1])||c?r.map(([a,b])=>a+': '+(b?b.value+' de 5':'sin responder')).join('\n')+(c?'\n\nQué mejoraría: '+c:''):''};
  $$('[data-a]',f).forEach(b=>b.addEventListener('click',()=>{const x=texto();if(!x){dice('Responde al menos una pregunta.');return}
   if(b.dataset.a==='copiar')copia(x,dice);else{location.href='mailto:srosario64@uasd.edu.do?subject='+encodeURIComponent('Encuesta del curso Erasmus+ CBHE')+'&body='+encodeURIComponent(x);dice('Si tu programa de correo no se abre, usa «Copiar mis respuestas» y envíalas a srosario64@uasd.edu.do.')}}))}
 };

 function aula(R){
  const nodo=$('script.datos',R), D=nodo?JSON.parse(nodo.textContent):{};
  $$('[data-w]',R).forEach(w=>W[w.dataset.w](w,D));

  // Copia propia del video, para quien no pueda cargar YouTube
  $$('.respaldo button',R).forEach(b=>b.addEventListener('click',()=>{const c=b.closest('.respaldo').previousElementSibling, v=nuevo('video');v.src=c.dataset.mp4;v.poster=c.dataset.cartel;v.controls=true;v.playsInline=true;v.setAttribute('aria-label',$('iframe',c).title);c.replaceChildren(v);b.closest('.respaldo').textContent='Estás viendo la copia del portal.';v.focus();v.play().catch(()=>{})}));

  // Preguntas con explicación
  $$('.preg',R).forEach(f=>{
   const q=D.q[f.dataset.q][+f.dataset.i], r=$('.resp',f), otra=$('[type=reset]',f), ir=$('[type=submit]',f);
   const limpia=()=>{$$('label',f).forEach(l=>l.classList.remove('si','no'));r.replaceChildren();r.classList.remove('si')};
   f.addEventListener('submit',e=>{e.preventDefault();limpia();
    const m=$('input:checked',f); if(!m){r.textContent='Elige una respuesta para ver la explicación.';return}
    const j=+m.value, bien=j===q.ok;
    m.closest('label').classList.add(bien?'si':'no'); r.classList.toggle('si',bien);
    r.append(nuevo('b','',bien?'Correcto':'Todavía no'),q.o[j].f); otra.hidden=false; ir.hidden=true; });
   f.addEventListener('reset',()=>{limpia();otra.hidden=true;ir.hidden=false;const i=$('input',f);if(i)i.focus()});
   f.addEventListener('change',()=>{limpia();otra.hidden=true;ir.hidden=false});
  });
  $$('form',R).forEach(f=>{if(!f.classList.contains('preg'))f.addEventListener('submit',e=>e.preventDefault())});

  // «Ver qué sé ya» abre el diagnóstico
  const dg=$('#diagnostico details',R); if(dg)$$('a[href="#diagnostico"]',R).forEach(a=>a.addEventListener('click',()=>{dg.open=true}));

  // Menú del curso en el móvil
  const lat=$('.lat',R); if(lat){const b=$('.abre',lat); b.addEventListener('click',()=>b.setAttribute('aria-expanded',lat.classList.toggle('ab')))}

  // Pasos del módulo: marca el que se está leyendo
  const et=$$('.etapas a',R);
  if(et.length&&'IntersectionObserver' in window){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)et.forEach(a=>{if(a.getAttribute('href')==='#'+e.target.id){a.setAttribute('aria-current','true');const c=a.parentNode;c.scrollLeft=a.offsetLeft-c.offsetLeft-16}else a.removeAttribute('aria-current')})}),{rootMargin:'-30% 0px -65%'});$$('.etapa',R).forEach(p=>o.observe(p))}
 }
 const vistas=$$('[data-vista]'); (vistas.length?vistas:[document]).forEach(aula);

 // Módulos terminados
 const pinta=()=>{const h=lee('hechos');$$('.lat [data-mod]').forEach(l=>{const y=!!h[l.dataset.mod];l.classList.toggle('ok',y);const s=$('small',l);s.textContent=s.textContent.replace(/, terminado$/,'')+(y?', terminado':'')});
  $$('.hecho').forEach(b=>{const y=!!h[b.dataset.m];b.setAttribute('aria-pressed',y);b.textContent=y?'Módulo terminado':'Marcar el módulo como terminado'})};
 $$('.hecho').forEach(b=>b.addEventListener('click',()=>{const h=lee('hechos');h[b.dataset.m]?delete h[b.dataset.m]:h[b.dataset.m]=1;pon('hechos',h);pinta()})); pinta();
})();
