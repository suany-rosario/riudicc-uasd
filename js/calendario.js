/* Calendario de becas anuales: lee data/calendario.js */
(function(){
  "use strict";
  const C=window.CALENDARIO||{programas:[]}, S=window.SITIO||{};
  const $=id=>document.getElementById(id);
  const el=(t,c,x)=>{const e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e;};
  const CORTO=["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
  const LARGO=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  const mesHoy=new Date().getMonth()+1;
  let filtro=0; /* 0 = todos los meses */
  document.querySelectorAll("[data-correo]").forEach(n=>{ if(!S.correo) return; n.textContent=S.correo; if(n.tagName==="A") n.href="mailto:"+S.correo; });

  const progs=(C.programas||[]).filter(p=>/^https:\/\//.test(p.enlace||""));
  /* Meses que faltan para que vuelva a abrir (0 si suele estar abierta este mes) */
  const espera=p=>{ const m=p.meses||[]; if(!m.length) return 99; if(m.includes(mesHoy)) return 0; return Math.min(...m.map(x=>(x-mesHoy+12)%12)); };
  const proximo=p=>{ const m=p.meses||[]; let mejor=null,d=99; m.forEach(x=>{ const k=(x-mesHoy+12)%12; if(k<d){d=k;mejor=x;} }); return mejor; };

  function barra(p){
    const b=el("div","cal-barra"); b.setAttribute("aria-hidden","true");
    for(let m=1;m<=12;m++){ const s=el("span",(p.meses||[]).includes(m)?"on":""); if(m===mesHoy) s.classList.add("hoy"); s.title=LARGO[m-1]; b.append(el("i",null,CORTO[m-1][0]),s); }
    return b;
  }
  function tarjeta(p){
    const c=el("article","t-card cal-card"); c.lang="es"; const e=espera(p);
    const top=el("div","t-top"); top.append(el("span","t-tipo",p.destino));
    const st=el("span","cal-estado");
    if(e===0){ st.textContent="Suele estar abierta ahora"; st.classList.add("ahora"); }
    else if(e<=2){ st.textContent="Suele abrir en "+LARGO[proximo(p)-1]; st.classList.add("pronto"); }
    else if(e<99){ st.textContent="Suele abrir en "+LARGO[proximo(p)-1]; }
    else st.textContent="Fechas variables";
    top.append(st);
    const es=e=>{ e.lang="es"; return e; }, h=es(el("h3",null,p.titulo));
    const meta=es(el("p","t-meta",[p.entidad,p.nivel].filter(Boolean).join(" · ")));
    const meses=(p.meses||[]).length ? el("p","sr","Suele estar abierta en: "+p.meses.map(m=>LARGO[m-1]).join(", ")+".") : null;
    c.append(top,h,meta,barra(p)); if(meses) c.append(meses);
    if(p.nota) c.append(es(el("p","nota-parcial",p.nota)));
    const cu=el("p","t-cubre"); cu.append(el("b",null,"Último ciclo: "),es(el("span",null,p.cuando))); c.append(cu);
    if(p.preparar){ const d=el("details","t-desc"); d.append(el("summary",null,"Qué preparar con tiempo"), es(el("p",null,p.preparar))); c.append(d); }
    const acts=el("div","t-acts2"); const a=el("a","btn primary","Página oficial ↗"); a.href=p.enlace; a.target="_blank"; a.rel="noopener noreferrer"; acts.append(a); c.append(acts);
    return c;
  }
  function meses(){
    const M=$("calMeses"); M.textContent="";
    const todos=el("button","cal-mes todos"); todos.type="button"; todos.setAttribute("aria-pressed",String(filtro===0)); todos.append(el("b",null,"Todo el año"),el("small",null,progs.length+" programas")); todos.dataset.m="0"; M.append(todos);
    for(let m=1;m<=12;m++){
      const n=progs.filter(p=>(p.meses||[]).includes(m)).length;
      const b=el("button","cal-mes"); b.type="button"; b.dataset.m=String(m); b.setAttribute("aria-pressed",String(filtro===m));
      b.setAttribute("aria-label",`${LARGO[m-1]}: ${n} ${n===1?"programa abierto":"programas abiertos"}`+(m===mesHoy?" (mes actual)":""));
      if(m===mesHoy) b.classList.add("hoy");
      b.append(el("b",null,CORTO[m-1]),el("small",null,String(n)));
      const lleno=el("span","cal-nivel"); lleno.style.setProperty("--n",String(Math.min(1,n/6))); b.append(lleno);
      M.append(b);
    }
  }
  function render(){
    meses();
    const lista=progs.filter(p=>!filtro || (p.meses||[]).includes(filtro))
      .sort((a,b)=>espera(a)-espera(b) || a.titulo.localeCompare(b.titulo,"es"));
    const L=$("calLista"); L.textContent="";
    $("calCuenta").textContent = filtro
      ? `${lista.length} ${lista.length===1?"programa suele estar abierto":"programas suelen estar abiertos"} en ${LARGO[filtro-1]}`
      : `${lista.length} programas · ordenados por los que abren antes`;
    if(!lista.length){ const v=el("div","t-vacio"); v.append(el("p",null,"Ningún programa suele abrir en este mes.")); L.append(v); return; }
    lista.forEach(p=>L.append(tarjeta(p)));
  }
  $("calMeses").addEventListener("click",e=>{ const b=e.target.closest("button[data-m]"); if(!b) return; const m=Number(b.dataset.m); filtro=(filtro===m?0:m); render(); });
  if(C.revisado && $("calRevisado")){ const [y,m,d]=C.revisado.split("-").map(Number); $("calRevisado").textContent=`Fechas revisadas el ${d} de ${LARGO[m-1]} de ${y}.`; }
  render();
})();
