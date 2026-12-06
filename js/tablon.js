/* Tablón de movilidad RIUDICC: lee las ofertas aprobadas de la hoja de Google (SITIO.tablonEndpoint)
   Sin endpoint, usa data/ofertas.js. */
(function(){
  "use strict";
  const S=window.SITIO||{}, EP=(S.tablonEndpoint||"").trim();
  const $=id=>document.getElementById(id);
  const el=(t,c,x)=>{const e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e;};
  const TIPOS=["Beca","Intercambio semestral","Curso corto","Estancia de investigación","Profesor visitante","COIL / movilidad virtual","Pasantía"];
  const NIVELES=["Grado","Postgrado","Docentes","Investigadores","Personal administrativo","Todos"];
  const MODALIDADES=["Presencial","Virtual","Híbrida"];
  const MESES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  const hoy=new Date(); const hoyISO=`${hoy.getFullYear()}-${String(hoy.getMonth()+1).padStart(2,"0")}-${String(hoy.getDate()).padStart(2,"0")}`;
  const fecha=s=>{ if(!/^\d{4}-\d{2}-\d{2}$/.test(s||"")) return ""; const [y,m,d]=s.split("-").map(Number); return `${d} ${MESES[m-1]} ${y}`; };
  const dias=s=>Math.round((Date.parse(s+"T12:00:00")-Date.parse(hoyISO+"T12:00:00"))/864e5);
  document.querySelectorAll("[data-correo]").forEach(n=>{ if(!S.correo) return; n.textContent=S.correo; if(n.tagName==="A") n.href="mailto:"+S.correo; });

  let ofertas=(window.OFERTAS||[]).slice(), fuente="copia";
  TIPOS.forEach(t=>$("tTipo").add(new Option(t,t)));
  NIVELES.forEach(t=>$("tNivel").add(new Option(t,t)));

  /* ---------- Lista ---------- */
  function render(){
    const q=$("tBuscar").value.trim().toLowerCase(), tipo=$("tTipo").value, nivel=$("tNivel").value, origen=$("tOrigen").value, inc=$("tInc").checked, venc=$("tVenc").checked;
    const lista=ofertas.filter(o=>{
      const vencida=o.fecha_limite && o.fecha_limite<hoyISO;
      if(vencida && !venc) return false;
      if(tipo && o.tipo!==tipo) return false;
      if(nivel && o.nivel!==nivel && o.nivel!=="Todos") return false;
      if(origen==="becatufuturo"){ if(o.portal!=="becatufuturo") return false; }
      else if(origen && (o.tipo_registro||"oferta")!==origen) return false;
      if(inc && !o.apoyos_inclusion) return false;
      if(q){ const h=[o.titulo,o.entidad,o.pais,o.area,o.tipo,o.descripcion].join(" ").toLowerCase(); if(!h.includes(q)) return false; }
      return true;
    }).sort((a,b)=>(a.fecha_limite||"9999")<(b.fecha_limite||"9999")?-1:1);
    $("tAvisoBTF").hidden = origen!=="becatufuturo";
    const L=$("tLista"); L.textContent="";
    const ocultas=ofertas.filter(o=>o.fecha_limite && o.fecha_limite<hoyISO).length;
    $("tCuenta").textContent=`${lista.length} ${lista.length===1?"oferta":"ofertas"}`+(!venc&&ocultas?` · ${ocultas} vencida${ocultas>1?"s":""} oculta${ocultas>1?"s":""}`:"");
    if(!lista.length){ const v=el("div","t-vacio"); v.append(el("p",null,"No hay ofertas con estos filtros."), el("p",null,"Prueba con otros filtros o escríbenos desde Contacto.")); L.append(v); return; }
    lista.forEach(o=>L.append(tarjeta(o)));
  }
  function tarjeta(o){
    const c=el("article","t-card"); const vencida=o.fecha_limite && o.fecha_limite<hoyISO;
    if(vencida) c.classList.add("vencida");
    const top=el("div","t-top");
    top.append(el("span","t-tipo",o.tipo||"Oferta"));
    if(o.portal==="becatufuturo") top.append(el("span","t-src btf","Beca Tu Futuro"));
    else top.append(el("span","t-src "+((o.tipo_registro||"oferta")==="convocatoria"?"ext":"red"),(o.tipo_registro||"oferta")==="convocatoria"?"Convocatoria externa":"Oferta de la red"));
    if(o.apoyos_inclusion) top.append(el("span","t-inc","Apoyos de inclusión"));
    const plazo=el("div","t-plazo");
    if(o.fecha_limite){ const d=dias(o.fecha_limite); plazo.append(el("b",null,fecha(o.fecha_limite))); plazo.append(el("span",null, vencida?"Cerrada":(d===0?"Cierra hoy":(d===1?"Cierra mañana":`Cierra en ${d} días`)))); if(!vencida&&d<=7) plazo.classList.add("pronto"); }
    else plazo.append(el("span",null,"Plazo variable"));
    const h=el("h3",null,o.titulo);
    const meta=el("p","t-meta",[o.entidad,o.pais,o.nivel,o.modalidad].filter(Boolean).join(" · "));
    c.append(top,plazo,h,meta);
    if(o.cubre){ const p=el("p","t-cubre"); p.append(el("b",null,"Cubre: "),o.cubre); c.append(p); }
    if(o.plazas){ const p=el("p","t-cubre"); p.append(el("b",null,"Becas disponibles: "),o.plazas); c.append(p); }
    if(o.descripcion){ const d=el("details","t-desc"); d.append(el("summary",null,"Requisitos y detalles"), el("p",null,o.descripcion)); if(o.area) d.append(el("p","t-meta","Área: "+o.area)); if(o.contacto) d.append(el("p","t-meta","Contacto: "+o.contacto)); c.append(d); }
    const acts=el("div","t-acts2");
    if(/^https?:\/\//.test(o.enlace||"")){ const a=el("a","btn primary",o.portal==="becatufuturo"?"Postular en becas.gob.do ↗":"Ver convocatoria oficial ↗"); a.href=o.enlace; a.target="_blank"; a.rel="noopener noreferrer"; acts.append(a); }
    c.append(acts);
    return c;
  }
  /* Enlace directo a la sección: tablon.html?fuente=becatufuturo (o #becatufuturo) */
  try{ const f=new URLSearchParams(location.search).get("fuente")||location.hash.slice(1); if(f==="becatufuturo") $("tOrigen").value=f; }catch(e){}
  $("tIrBTF").addEventListener("click",ev=>{ ev.preventDefault(); $("tOrigen").value="becatufuturo"; render(); try{ history.replaceState(null,"","?fuente=becatufuturo"); }catch(e){} $("tAvisoBTF").scrollIntoView({behavior:"smooth",block:"start"}); });
  ["tBuscar","tTipo","tNivel","tOrigen","tInc","tVenc"].forEach(id=>$(id).addEventListener(id==="tBuscar"?"input":"change",render));

  function estado(){
    const E=$("tEstado");
    E.textContent = fuente==="hoja" ? "Ofertas al día desde la hoja del tablón." : (EP ? "No se pudo leer la hoja; se muestra la última copia guardada." : "Ofertas revisadas por el micro-observatorio UASD.");
  }
  render(); estado();
  if(EP){
    fetch(EP,{method:"GET"}).then(r=>r.json()).then(d=>{ if(d&&d.ok&&Array.isArray(d.ofertas)){ ofertas=d.ofertas; fuente="hoja"; render(); } estado(); }).catch(()=>estado());
  }

})();
