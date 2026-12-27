# Sitio RIUDICC · UASD

Sitio web del micro-observatorio de movilidad académica de la Universidad Autónoma de
Santo Domingo (UASD) en la red RIUDICC, proyecto Erasmus+ n.º 101178033.

Es un **sitio estático**: solo HTML, CSS y JavaScript, sin base de datos, sin WordPress
y sin herramientas de compilación. Se puede alojar en cualquier servidor web
(Cloudflare Pages, GitHub Pages, Netlify o un servidor Apache/Nginx de la universidad)
copiando la carpeta tal cual.

> Estado: sitio en desarrollo. No es todavía un sitio oficial de la UASD.

## Páginas

| Archivo | Qué es |
| --- | --- |
| `index.html` | Portada: qué es RIUDICC, la UASD en la red, próximas convocatorias, el **observatorio** (panorama UNESCO + la UASD en cifras) y **contacto** (información, dudas, propuestas de convocatorias, movilidades y sugerencias; arma un correo al micro-observatorio). |
| `interno/index.html` | **Panel de Relaciones Internacionales** (piloto): convenios, registro de movilidad y proyectos internacionales. No se indexa en buscadores; se protegerá con Cloudflare Access. |
| `data/testimonios.js` | **Testimonios** de estudiantes de la UASD (sección `#testimonios` de la portada; fotos en `img/testimonios/`). Copia de los publicados con permiso en la Comunidad RIUDICC. |
| `tablon.html` | **Convocatorias** (el tablón): becas, intercambios, cursos y estancias a los que pueden acceder estudiantes de la República Dominicana, más las ofertas de la red, con filtros, un enlace a Contacto y formulario para proponer ofertas. |
| `formacion/` | **Formación abierta**: catálogo de cursos y aula del curso Erasmus+ CBHE. Se edita `formacion/erasmus-cbhe/datos/contenidos_modulos.json` y se regenera con `python3 formacion/construir.py` (también si cambian la cabecera o el pie de `index.html`). |
| `formulario.html` | Formulario anónimo de **registro de movilidad**. **Sin enlazar** desde el portal hasta que se conecte a su hoja de Google (`formularioEndpoint`). |

## Estructura

```
index.html, tablon.html, formulario.html
css/
  estilos.css            estilos comunes (colores, tipografía, cabecera, pie)
  formulario.css         estilos de formularios
  tablon.css             estilos del tablón
js/
  portal.js              dibuja la portada a partir de data/
  panorama.js            panorama UNESCO de los países de la red
  cifras.js              sección «La UASD en cifras»
  tablon.js              lista y filtros del tablón
  formulario.js          formulario de registro de movilidad
data/                    ← lo que se edita para actualizar el contenido
  contenido.js           textos, enlaces, correo, destacados, organismos de becas
  ofertas.js             convocatorias y ofertas del tablón (las actualiza el agente)
  panorama.js            datos UNESCO por país (reales)
  uasd-cifras.js         estadísticas oficiales de la UASD (matrícula, docentes…)
  opciones-formulario.js listas del formulario (Plantilla 13 del MESCyT)
img/                     logos (UE, RIUDICC, UASD)
agente/
  INSTRUCCIONES.md       cómo trabaja el agente de convocatorias y qué fuentes vigila
  validar_ofertas.py     comprueba que data/ofertas.js esté bien antes de publicar
```

## Cómo actualizar el contenido

- **Textos, enlaces, correo y destacados:** `data/contenido.js`.
- **Convocatorias del tablón:** `data/ofertas.js`. Las vencidas se ocultan solas.
  La portada muestra automáticamente las 5 próximas en cerrar.
- **Convenios en el observatorio:** `data/convenios-publico.js` (solo cifras agregadas por año, país y tipo). Se regenera con `python3 agente/convenios_publicos.py` cada vez que se actualiza `interno/convenios.js`; la fecha de corte se calcula sola.
- **Registro de movilidad, convenios y proyectos:** en `interno/` (`movilidades.js`, `convenios.js`,
  `proyectos.js`). El registro de movilidad no se publica en el portal, solo en el panel.

Fechas siempre en formato `AAAA-MM-DD`.

## Ver el sitio en tu computadora

Abre `index.html` con doble clic en el navegador. Para probarlo como en internet,
desde esta carpeta:

```
python3 -m http.server 8000
```

y abre http://localhost:8000

## Publicar (GitHub + Cloudflare Pages)

1. Crear un repositorio en GitHub (por ejemplo `riudicc-uasd`) y subir esta carpeta.
2. En Cloudflare: *Workers & Pages → Create → Pages → Connect to Git*, elegir el repositorio.
   - Framework preset: **None**
   - Build command: *(vacío)*
   - Build output directory: `/`
3. Cada cambio que se guarde en GitHub se publica solo en unos segundos.
4. Dominio: en *Custom domains*, añadir el dominio propio o el subdominio que asigne
   la UASD (por ejemplo `riudicc.uasd.edu.do`; TI solo debe crear un registro CNAME).

## Agente de convocatorias

Un agente de IA revisa cada semana las fuentes listadas en `agente/INSTRUCCIONES.md`,
añade las convocatorias nuevas a `data/ofertas.js` y abre una **solicitud de cambio
(pull request)** en GitHub. Nada se publica hasta que una persona del equipo la revisa
y la aprueba.

## Conexiones opcionales (pendientes)

- `SITIO.formularioEndpoint` y `SITIO.tablonEndpoint` en `data/contenido.js`: dirección
  de una aplicación de Google Apps Script que guarda las respuestas del formulario y las
  propuestas del tablón en una hoja de Google. El formulario de propuestas se quitó del tablón el 3 dic 2026
  y el de movilidad quedó sin enlazar: ninguno se muestra mientras no guarde. Mientras estén vacías, ambos formularios
  funcionan en **modo vista previa** y no guardan nada.

## Protección de datos

- El formulario de movilidad no pide nombre ni cédula y solo se publican cifras
  agregadas (Ley 172-13 de la República Dominicana).
- No publicar en el sitio listas de participantes ni datos personales.

## Créditos y visibilidad Erasmus+

Proyecto cofinanciado por el programa Erasmus+ de la Unión Europea (RIUDICC, 101178033).
El pie de página incluye el emblema de la UE y el descargo de responsabilidad
obligatorio; no deben quitarse.

Datos de panorama: Instituto de Estadística de la UNESCO (UIS), vía Our World in Data.
