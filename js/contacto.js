/* Contacto: arma un correo al micro-observatorio con lo que escribe la persona.
   No guarda nada en el sitio: el mensaje sale del programa de correo de quien escribe. */
(function(){
  "use strict";
  const S=window.SITIO||{}, $=id=>document.getElementById(id);
  const F=$("cForm"); if(!F || !S.correo) return;
  const motivo=$("cMotivo"), becaL=$("cBecaL");
  const ajustar=()=>{ becaL.hidden = ![0,2].includes(motivo.selectedIndex); };
  motivo.addEventListener("change",ajustar); ajustar();


  F.addEventListener("submit",e=>{
    e.preventDefault();
    const msg=$("cMensaje").value.trim(), err=$("cErr");
    if(!msg){ err.textContent="Escribe tu mensaje antes de continuar."; $("cMensaje").focus(); return; }
    err.textContent="";
    const beca=$("cBeca").value.trim(), nombre=$("cNombre").value.trim(), perfil=$("cPerfil").value;
    const tipo=motivo.value;
    const ASUNTOS=["Información sobre: "+(beca||"becas y convocatorias"),"Duda o pregunta al micro-observatorio",
      "Propuesta de convocatoria"+(beca?": "+beca:""),"Movilidad para el micro-observatorio","Sugerencia para el portal RIUDICC · UASD"];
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
