/* Idiomas de la página principal. Abre en español; data/idiomas.js se carga solo si se elige otro idioma.
   También funciona con un enlace directo: index.html?lang=en o it.
   El francés se retiró el 28 dic 2026; sus textos siguen en los diccionarios por si se retoma. */
(function(){
  "use strict";
  const L=["es","en","it"], K="riudicc.idioma", A=["aria-label","placeholder","alt","title"], barra=document.getElementById("idiomas");
  if(!barra) return;
  const yo=document.currentScript, DATOS=yo.src.replace(/js\/idioma\.js.*$/,"data/"), MAS=yo.dataset.mas;  // data-mas: segundo diccionario de esa página
  const sel=barra.querySelector("select"); sel.value="es";
  const PIE={en:"AI translation, pending review.",it:"Traduzione fatta con l'IA, da revisionare.",fr:"Traduction réalisée avec l'IA, en attente de révision."};
  const NOTAS={
    ofertas:{en:" The calls are in Spanish.",it:" I bandi sono in spagnolo.",fr:" Les détails de chaque bourse sont en espagnol."},
    formulario:{en:" The names of campuses and countries are in Spanish.",it:" I nomi delle sedi e dei Paesi sono in spagnolo.",fr:" Les noms des campus et des pays sont en espagnol."}
  };
  const NOTA=l=>PIE[l]?PIE[l]+((NOTAS[document.getElementById("idiomaNota").dataset.n]||{})[l]||""):"";
  const titulo=document.title;
  const MES={en:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],it:["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"],fr:["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."]};
  const ES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  let idioma="es", pat=null;
  const guard=(v)=>{ try{ if(v===undefined) return localStorage.getItem(K); v==="es"?localStorage.removeItem(K):localStorage.setItem(K,v); }catch(x){ return null; } };
  function en(s,l){
    const i=L.indexOf(l)-1; if(i<0||!window.TEXTOS||!s) return s;
    const X=window.TEXTOS, tiene=k=>Object.prototype.hasOwnProperty.call(X,k);
    if(tiene(s)) return X[s][i];
    const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/), k=m[2].replace(/\s+/g," "), listo=r=>m[1]+r+m[3];
    if(!k) return s;
    if(tiene(k)) return listo(X[k][i]);
    const f=k.match(/^(\d{1,2}) ([a-z]{3}) (\d{4})$/); if(f&&ES.includes(f[2])) return listo(`${f[1]} ${MES[l][ES.indexOf(f[2])]} ${f[3]}`);
    if(/:$/.test(k)&&tiene(k.slice(0,-1))) return listo(X[k.slice(0,-1)][i]+(l==="fr"?" :":":"));
    pat=pat||window.TEXTOS_VAR.map(p=>[new RegExp(p[0]),p]);
    for(const [re,p] of pat){ const c=k.match(re); if(c) return listo(p[i+1].replace(/\$(\d+)/g,(_,n)=>en(c[n]||"",l))); }
    return s;
  }
  window.IDIOMA={ t:s=>en(s,idioma), todas:s=>L.map(l=>en(s,l)) };

  // Guarda el original en español de cada texto para poder volver a él
  const txt=new WeakMap(), atr=new WeakMap();
  function nodo(n){ const g=txt.get(n), es=g&&g.p===n.data?g.es:n.data, p=en(es,idioma); txt.set(n,{es,p}); if(n.data!==p) n.data=p; }
  function atrs(e){ const g=atr.get(e)||{}; A.forEach(a=>{ const v=e.getAttribute(a); if(v==null) return; const h=g[a], es=h&&h.p===v?h.es:v, p=en(es,idioma); g[a]={es,p}; if(p!==v) e.setAttribute(a,p); }); atr.set(e,g); }
  const fuera=e=>!e||e.closest("script,style,#idiomas select,#idiomaNota,textarea,.t-card");
  function rama(r){
    if(r.nodeType===3){ if(!fuera(r.parentElement)) nodo(r); return; }
    if(r.nodeType!==1||fuera(r)) return;
    const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT); let n; while(n=w.nextNode()) if(!fuera(n.parentElement)) nodo(n);
    [r,...r.querySelectorAll("[aria-label],[placeholder],[alt],[title]")].forEach(e=>{ if(!e.closest(".t-card")) atrs(e); });
  }
  const mo=new MutationObserver(ms=>ms.forEach(m=>{ if(m.type==="childList") m.addedNodes.forEach(rama); else if(m.type==="characterData"){ if(!fuera(m.target.parentElement)) nodo(m.target); } else atrs(m.target); }));
  let mira=false;
  function aplica(){
    document.documentElement.lang=idioma;
    rama(document.body);
    document.querySelectorAll(".tm-frase,.tm-mas p,.conv-t,.conv-m,.dest h3,.dest p,#organismos a").forEach(e=>{ if(idioma==="es"||(txt.get(e.firstChild)||{}).es!==(e.firstChild||{}).data) e.removeAttribute("lang"); else e.lang="es"; });
    sel.value=idioma;
    const ue=document.querySelector('footer img[src*="ue-cofinanciado"]');  // emblema de la UE en cada idioma
    if(ue){ const [f,w,h]={es:["-es",350,85],en:["",761,151],it:["-it",853,151]}[idioma]; ue.width=w; ue.height=h; ue.src=DATOS.replace(/data\/$/,"img/")+"ue-cofinanciado"+f+".png"; }
    const N=document.getElementById("idiomaNota"); N.hidden=idioma==="es"; N.textContent=NOTA(idioma); document.title=en(titulo,idioma);
    if(!mira){ mira=true; mo.observe(document.body,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:A}); }
    document.dispatchEvent(new Event("idioma"));
  }
  function elige(l,recuerda){
    if(!L.includes(l)) l="es"; if(recuerda) guard(l);
    const ya=()=>{ idioma=l; aplica(); };
    if(l==="es"){ if(idioma!=="es") ya(); return; }
    if(window.TEXTOS) return ya();
    const trae=(f,luego)=>{ const s=document.createElement("script"); s.src=DATOS+f; s.onload=luego; document.body.append(s); };
    trae("idiomas.js",MAS?()=>trae(MAS,ya):ya);
  }
  sel.addEventListener("change",()=>elige(sel.value,true));
  const q=new URLSearchParams(location.search).get("lang");
  document.addEventListener("DOMContentLoaded",()=>elige(q||guard()||"es"));
})();
