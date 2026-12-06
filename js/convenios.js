/* Convenios de la UASD: dibuja la sección del observatorio a partir de data/convenios-publico.js
   (solo cifras agregadas; los nombres de las instituciones quedan en el panel interno). */
(function(){
  "use strict";
  const C=window.CONVENIOS_PUB; if(!C || !document.getElementById("convKpis")) return;
  const $=id=>document.getElementById(id);
  const el=(t,c,x)=>{const e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e;};
  const nf=n=>Number(n).toLocaleString("es-DO");
  const tip=$("tip");
  function hover(node,text){ if(!tip) return;
    node.addEventListener("pointermove",e=>{tip.textContent=text; tip.hidden=false; tip.style.left=Math.min(e.clientX+12,innerWidth-270)+"px"; tip.style.top=(e.clientY+14)+"px";});
    node.addEventListener("pointerleave",()=>tip.hidden=true); }

  const top=C.porPais.filter(p=>!/Organismos/.test(p.k)).slice(0,3);
  const empate=top.length>1 && top[0].n===top[1].n;
  $("convLede").textContent=`Entre ${C.desde} y ${C.corte}, el Consejo Universitario aprobó ${nf(C.total)} convenios: ${nf(C.internacionales)} con instituciones de ${C.paises} países y organismos internacionales, y ${nf(C.nacionales)} con instituciones dominicanas. `+
    (empate?`${top[0].k} y ${top[1].k} encabezan la lista con ${top[0].n} convenios cada uno, seguidos de ${top[2].k} (${top[2].n}).`
           :`${top[0].k} encabeza la lista con ${top[0].n} convenios, seguido de ${top[1].k} (${top[1].n}) y ${top[2].k} (${top[2].n}).`);

  [[nf(C.total),`convenios aprobados (${C.desde}–${C.hasta})`,`actualizado a ${C.corte}`],
   [nf(C.internacionales),"convenios internacionales",`${Math.round(C.internacionales*100/C.total)} % del total`],
   [String(C.paises),"países con convenios","además de organismos internacionales"],
   [nf(C.nacionales),"convenios nacionales","con instituciones dominicanas"]]
  .forEach(([v,l,s])=>{const d=el("div","kpi"); d.append(el("div","v",v),el("div","l",l),el("div","s",s)); $("convKpis").append(d);});

  // Columnas apiladas por año: internacionales (abajo) y nacionales (arriba)
  const B=$("convAnios"), X=$("convAniosX");
  const tot=d=>d.internacional+d.nacional+d.otros, max=Math.max(...C.porAnio.map(tot));
  C.porAnio.forEach(d=>{
    const c=el("div","col"), st=el("div","stack");
    [["nacional","var(--s-in)"],["internacional","var(--s-out)"]].forEach(([k,color],i)=>{
      if(!d[k]) return; const b=el("div","b"+(i===0||!d.nacional?" top":"")); b.style.height=(d[k]/max*100)+"%"; b.style.background=color; st.append(b); });
    c.append(st); const t=el("div","tot",nf(tot(d))); t.style.position="absolute"; t.style.bottom=(tot(d)/max*100)+"%"; c.append(t);
    hover(c,`${d.anio}${d.anio===C.hasta?" (hasta "+C.corte+")":""}: ${nf(tot(d))} convenios (${d.internacional} internacionales, ${d.nacional} nacionales${d.otros?", "+d.otros+" sin clasificar":""})`);
    B.append(c); X.append(el("span",null,String(d.anio)));
  });

  function barras(boxId,rows,color){
    const Bx=$(boxId), m=Math.max(...rows.map(r=>r.n));
    rows.forEach(r=>{const row=el("div","hb"); row.append(el("span","name",r.k)); const tr=el("div","track");
      const s=el("span","seg1"); s.style.width=(r.n/m*100)+"%"; s.style.background=color; tr.append(s);
      row.append(tr, el("span","val",nf(r.n))); hover(row,`${r.k}: ${nf(r.n)} convenio${r.n===1?"":"s"}`); Bx.append(row);});
  }
  barras("convPaises",C.porPais,"var(--accent)");
  barras("convTipos",C.porTipo,"var(--s-in)");

  $("convFuente").textContent=`Fuente: resoluciones del Consejo Universitario de la UASD, ${C.desde}–${C.hasta}, categoría «Convenios y cooperación internacional». Datos actualizados a ${C.corte}. Cuenta los convenios aprobados, ratificados o refrendados por el Consejo; no indica si siguen vigentes. Puerto Rico se muestra aparte de Estados Unidos. ${C.total-C.internacionales-C.nacionales} convenios sin país identificado en el acta se cuentan solo en el total.`;
})();
