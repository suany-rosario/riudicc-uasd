/* Contacto: arma un correo al micro-observatorio con lo que escribe la persona.
   No guarda nada en el sitio: el mensaje sale del programa de correo de quien escribe. */
(function(){
  "use strict";
  const S=window.SITIO||{}, $=id=>document.getElementById(id);
  const F=$("cForm"); if(!F || !S.correo) return;
  const motivo=$("cMotivo"), becaL=$("cBecaL");
  const msgEl=$("cMensaje");
  const GUIAS={3:"Cuéntanos tu movilidad:\n- Tipo (congreso, estancia, curso, intercambio, visitante recibido…):\n- Institución y país:\n- Fechas:\n- Facultad o dependencia UASD:\n- Con qué apoyo (beca, convenio, fondos propios…):"};
  // El motivo y el perfil viajan en español aunque la página se vea en otro idioma
  F.querySelectorAll("option").forEach(o=>{ if(!o.hasAttribute("value")) o.value=o.text; });
  const T=x=>window.IDIOMA?IDIOMA.t(x):x, esGuia=v=>Object.values(GUIAS).some(g=>v===g||(window.IDIOMA&&IDIOMA.todas(g).includes(v)));
  const ajustar=()=>{ becaL.hidden = ![0,2].includes(motivo.selectedIndex);
    const g=GUIAS[motivo.selectedIndex]; if(g && !msgEl.value.trim()) msgEl.value=T(g);
    if(!g && esGuia(msgEl.value)) msgEl.value=""; };
  // Botones y enlaces que llegan con un motivo ya elegido («Registra tu movilidad»)
  const elegir=i=>{ motivo.selectedIndex=i; ajustar(); };
  document.addEventListener("click",e=>{ const a=e.target.closest("a[data-motivo]"); if(a) elegir(+a.dataset.motivo); });
  const desdeHash=()=>{ const m=location.hash.match(/^#contacto\?motivo=(\d)/); if(m){ elegir(+m[1]); document.getElementById("contacto").scrollIntoView(); } };
  window.addEventListener("hashchange",desdeHash); desdeHash();
  motivo.addEventListener("change",ajustar); ajustar();
  document.addEventListener("idioma",()=>{ if(esGuia(msgEl.value)){ msgEl.value=""; ajustar(); } });


  F.addEventListener("submit",e=>{
    e.preventDefault();
    const msg=$("cMensaje").value.trim(), err=$("cErr");
    if(!msg || esGuia(msg)){ err.textContent="Escribe tu mensaje antes de continuar."; $("cMensaje").focus(); return; }
    err.textContent="";
    const beca=$("cBeca").value.trim(), nombre=$("cNombre").value.trim(), perfil=$("cPerfil").value;
    const tipo=motivo.value;
    const ASUNTOS=["Información sobre: "+(beca||"becas y convocatorias"),"Duda o pregunta al micro-observatorio",
      "Propuesta de convocatoria"+(beca?": "+beca:""),"Registro de movilidad para el micro-observatorio","Sugerencia para el portal RIUDICC · UASD"];
    const asunto=ASUNTOS[motivo.selectedIndex]||"Consulta al micro-observatorio";
    const cuerpo=[ "Motivo: "+tipo, beca&&[0,2].includes(motivo.selectedIndex)?"Beca o convocatoria: "+beca:"", nombre?"Nombre: "+nombre:"", perfil?"Soy: "+perfil:"", "", msg ]
      .filter((x,i)=>x!==""||i===4).join("\n");
    location.href=`mailto:${S.correo}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
  });

  const C=$("cCopiar");
  if(C) C.addEventListener("click",async()=>{
    try{ await navigator.clipboard.writeText(S.correo); C.textContent="Correo copiado ✓"; }
    catch(e){ C.textContent=S.correo; }
    setTimeout(()=>{ C.textContent="Copiar el correo"; },2500);
  });
})();
