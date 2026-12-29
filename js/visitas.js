/* Contador de visitas del portal y del curso (GoatCounter), sin cookies.
   Es un contador propio, distinto del que usa el sitio de la comunidad.
   Solo cuenta en el portal publicado, no en vistas previas ni copias. */
(function(){
  var CUENTA='https://riudicc-uasd.goatcounter.com/count', SITIO='riudicc-uasd.pages.dev';
  if(location.hostname!==SITIO) return;
  window.goatcounter={path:function(){
    return location.pathname.replace(/index\.html$/,'').replace(/\.html$/,'');
  }};
  var s=document.createElement('script');
  s.async=true; s.src='https://gc.zgo.at/count.js'; s.setAttribute('data-goatcounter',CUENTA);
  document.head.appendChild(s);
})();
