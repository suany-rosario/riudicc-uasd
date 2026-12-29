/* Testimonios de movilidad (index.html#testimonios), desde data/testimonios.js */
(function(){
  "use strict";
  const T=window.TESTIMONIOS||[], L=document.getElementById("tmList");
  if(!L) return;
  const S=document.getElementById("testimonios");
  if(!T.length){ if(S) S.hidden=true; const n=document.querySelector('.nav a[href="#testimonios"]'); if(n) n.remove(); return; }
  const el=(tag,cls,txt)=>{const e=document.createElement(tag); if(cls) e.className=cls; if(txt!=null) e.textContent=txt; return e;};
  T.forEach(t=>{
    const c=el("article","tm");
    if(t.foto){ const f=el("img","tm-foto"); f.src=t.foto; f.alt=t.foto_alt||t.nombre; f.loading="lazy"; f.draggable=false; f.decoding="async"; if(t.foto_posicion) f.style.objectPosition=t.foto_posicion; c.append(f); }
    const b=el("div","tm-body");
    b.append(el("span","eyebrow",t.carrera?`${t.carrera} · UASD`:"UASD"), el("h3",null,t.nombre));
    if(t.movilidad) b.append(el("p","tm-mov",t.movilidad));
    b.append(el("p","tm-frase","«"+t.texto+"»"));
    if((t.parrafos&&t.parrafos.length)||t.consejo){
      const d=el("details","tm-mas"), s=el("summary",null,"Leer su experiencia");
      d.append(s);
      (t.parrafos||[]).forEach(p=>d.append(el("p",null,p)));
      if(t.consejo){ const a=el("p","tm-consejo"); a.append(el("b",null,"Su consejo: "), document.createTextNode(t.consejo)); d.append(a); }
      b.append(d);
    }
    c.append(b); L.append(c);
  });
})();
