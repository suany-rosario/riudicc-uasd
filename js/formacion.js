/* Aula de Formación abierta. Todo ocurre en el navegador: no se envía ningún dato. */
(function(){
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
 document.documentElement.classList.add('js');
 const nodo=$('#datos'), D=nodo?JSON.parse(nodo.textContent):{};
 const K='riudicc.cbhe.';
 const lee=k=>{try{return JSON.parse(localStorage.getItem(K+k))||{}}catch(e){return {}}};
 const pon=(k,v)=>{try{localStorage.setItem(K+k,JSON.stringify(v));return true}catch(e){return false}};
 const quita=k=>{try{localStorage.removeItem(K+k)}catch(e){}};

 // Video: YouTube solo se carga cuando la persona lo pide
 $$('.video').forEach(v=>{const b=$('button',v); if(b) b.addEventListener('click',()=>{
  const f=document.createElement('iframe');
  f.src='https://www.youtube-nocookie.com/embed/'+v.dataset.video+'?autoplay=1&rel=0&hl=es';
  f.title='Video: '+v.dataset.titulo; f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen=true;
  f.referrerPolicy='strict-origin-when-cross-origin'; v.replaceChildren(f); f.focus();
 })});

 // Preguntas con explicación
 $$('.preg').forEach(f=>{
  const q=D.q[f.dataset.q][+f.dataset.i], r=$('.resp',f), otra=$('[type=reset]',f), ir=$('[type=submit]',f);
  const limpia=()=>{$$('label',f).forEach(l=>l.classList.remove('si','no'));r.replaceChildren();r.classList.remove('si')};
  f.addEventListener('submit',e=>{e.preventDefault();limpia();
   const m=$('input:checked',f); if(!m){r.textContent='Elige una respuesta para ver la explicación.';return}
   const j=+m.value, bien=j===q.ok, b=document.createElement('b');
   m.closest('label').classList.add(bien?'si':'no'); r.classList.toggle('si',bien);
   b.textContent=bien?'Correcto':'Todavía no'; r.append(b,q.o[j].f); otra.hidden=false; ir.hidden=true; });
  f.addEventListener('reset',()=>{limpia();otra.hidden=true;ir.hidden=false;const i=$('input',f);if(i)i.focus()});
  f.addEventListener('change',()=>{limpia();otra.hidden=true;ir.hidden=false});
 });

 // «Ver qué sé ya» abre el diagnóstico
 const dg=$('#diagnostico details'); if(dg)$$('a[href="#diagnostico"]').forEach(a=>a.addEventListener('click',()=>{dg.open=true}));

 // Menú del curso en el móvil
 const lat=$('.lat'); if(lat){const b=$('.abre',lat); b.addEventListener('click',()=>b.setAttribute('aria-expanded',lat.classList.toggle('ab')))}

 // Pasos del módulo: marca el que se está leyendo
 const et=$$('.etapas a');
 if(et.length&&'IntersectionObserver' in window){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)et.forEach(a=>{const y=a.getAttribute('href')==='#'+e.target.id;if(y){a.setAttribute('aria-current','true');const c=a.parentNode;c.scrollLeft=a.offsetLeft-c.offsetLeft-16}else a.removeAttribute('aria-current')})}),{rootMargin:'-30% 0px -65%'});$$('.etapa').forEach(p=>o.observe(p))}

 // Comparador de las tres líneas
 const cp=$('#comparador'); if(cp){const fi=$('.ficha-s',cp), gl=$('#globoAro'), P={1:[204,252],2:[151,204],3:[82,164]};
  const elige=n=>{const t=D.strands[n-1];
   $$('.bts button',cp).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===n));
   $$('.aro',cp).forEach(a=>a.classList.toggle('on',+a.dataset.n===n));
   gl.style.transform='translate('+P[n][0]+'px,'+P[n][1]+'px)';
   fi.replaceChildren(...[['Qué busca',t.busca],['Hasta dónde llega',t.alcance],['Quién interviene',t.quien],['Pregunta para decidir',t.preg],['Ejemplo ficticio',t.ej]].map(([a,x])=>{const d=document.createElement('div'),b=document.createElement('b');b.textContent=a;d.append(b,x);return d}))};
  $$('.bts button',cp).forEach(b=>b.addEventListener('click',()=>elige(+b.dataset.n))); elige(1)}

 // Bitácora
 const bi=$('#bitacora'); if(bi){const m=bi.dataset.m, cs=$$('[data-b]',bi), ch=$('#guardaBit'), es=$('.est',bi);
  const dice=t=>{es.textContent=t};
  const todo=lee('bitacora'); if(todo[m]){cs.forEach(c=>{c.value=todo[m][c.dataset.b]||''});ch.checked=true}
  const guarda=()=>{const t=lee('bitacora');t[m]={};cs.forEach(c=>t[m][c.dataset.b]=c.value);return pon('bitacora',t)};
  const olvida=()=>{const t=lee('bitacora');delete t[m];Object.keys(t).length?pon('bitacora',t):quita('bitacora')};
  const texto=()=>$('h3',bi).textContent+'\nCómo participar en proyectos Erasmus+ (RIUDICC-UASD)\n\n'+cs.map(c=>$('label[for="'+c.id+'"]',bi).textContent+'\n'+(c.value.trim()||'(sin responder)')).join('\n\n')+'\n';
  bi.addEventListener('input',e=>{if(e.target!==ch&&ch.checked)guarda()});
  ch.addEventListener('change',()=>{if(ch.checked)dice(guarda()?'Guardado en este navegador.':'Este navegador no permite guardar. Copia tu página para conservarla.');else{olvida();dice('Ya no se guarda. Lo escrito sigue aquí hasta que cierres la página.')}});
  const nec=$('[data-b=necesidad]',bi), pi=nec&&$('#'+nec.id+'-p');
  if(nec)nec.addEventListener('change',()=>{pi.textContent=/^\s*(comprar|crear|hacer|organizar|desarrollar|implementar|realizar|construir|dise[ñn]ar|una plataforma|un taller|talleres|equipos)\b/i.test(nec.value)?'Esto suena más a una solución. ¿Qué problema resolvería? Escribe primero lo que ocurre hoy.':''});
  $$('[data-a]',bi).forEach(b=>b.addEventListener('click',async()=>{
   if(b.dataset.a==='copiar'){try{await navigator.clipboard.writeText(texto());dice('Copiada. Pégala en un documento o en un correo para ti.')}catch(e){dice('No se pudo copiar. Selecciona el texto y cópialo a mano.')}}
   if(b.dataset.a==='bajar'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([texto()],{type:'text/plain;charset=utf-8'}));a.download='bitacora-'+m+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);dice('Descarga iniciada.')}
   if(b.dataset.a==='borrar'){if(b.dataset.s){cs.forEach(c=>c.value='');olvida();ch.checked=false;if(pi)pi.textContent='';b.textContent='Borrar';delete b.dataset.s;dice('Página borrada.')}else{b.dataset.s=1;b.textContent='Sí, borrar todo';setTimeout(()=>{if(b.dataset.s){delete b.dataset.s;b.textContent='Borrar'}},5000)}}
  }))}

 // Módulos terminados
 const pinta=()=>{const h=lee('hechos');$$('.lat [data-mod]').forEach(l=>{const y=!!h[l.dataset.mod];l.classList.toggle('ok',y);const s=$('small',l);s.textContent=s.textContent.replace(/, terminado$/,'')+(y?', terminado':'')});
  const b=$('#hecho'); if(b){const y=!!h[b.dataset.m];b.setAttribute('aria-pressed',y);b.textContent=y?'Módulo terminado':'Marcar el módulo como terminado'}};
 const he=$('#hecho'); if(he)he.addEventListener('click',()=>{const h=lee('hechos');h[he.dataset.m]?delete h[he.dataset.m]:h[he.dataset.m]=1;pon('hechos',h);pinta()}); pinta();
})();
