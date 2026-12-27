/* Modo claro u oscuro. Por defecto sigue el ajuste del dispositivo; el botón lo cambia y lo recuerda
   en este navegador. Si la elección coincide con el dispositivo, vuelve a seguirlo. */
(function(){
  "use strict";
  const R=document.documentElement, K="riudicc.tema", mq=matchMedia("(prefers-color-scheme: dark)");
  let e=null; try{ e=localStorage.getItem(K); }catch(x){}
  if(e==="light"||e==="dark") R.dataset.theme=e;
  const oscuro=()=>R.dataset.theme?R.dataset.theme==="dark":mq.matches;
  const pinta=()=>document.querySelectorAll(".tema").forEach(b=>{ const o=oscuro(), t=o?"Cambiar a modo claro":"Cambiar a modo oscuro";
    b.hidden=false; b.classList.toggle("osc",o); b.setAttribute("aria-label",t); b.title=t; });
  document.addEventListener("DOMContentLoaded",()=>{ pinta();
    document.addEventListener("click",ev=>{ if(!ev.target.closest(".tema")) return; const n=oscuro()?"light":"dark", igual=(n==="dark")===mq.matches;
      if(igual) delete R.dataset.theme; else R.dataset.theme=n;
      try{ igual?localStorage.removeItem(K):localStorage.setItem(K,n); }catch(x){} pinta(); }); });
  mq.addEventListener("change",pinta);
})();
