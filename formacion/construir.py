#!/usr/bin/env python3
"""Genera las páginas de «Formación abierta» a partir de datos/contenidos_modulos.json.
Uso, desde la raíz del repositorio:  python3 formacion/construir.py
La cabecera y el pie se toman de index.html para que siempre coincidan con el portal."""
import json,re,sys,html
from pathlib import Path
sys.dont_write_bytecode=True
import traducir
RAIZ=Path(__file__).resolve().parent.parent; CURSO=RAIZ/'formacion'/'erasmus-cbhe'
D=json.loads((CURSO/'datos'/'contenidos_modulos.json').read_text(encoding='utf-8'))
E=html.escape
PORTAL=(RAIZ/'index.html').read_text(encoding='utf-8')
MODS=D['modulos']; C=D['curso']
# Idiomas del curso completo: el español y los que tengan traducción publicada (carpeta en/, it/…)
IDIOMAS={'es':'','en':'en/','it':'it/'}
NOMBRE=dict(es='Español',en='English',it='Italiano')
if 'it' in IDIOMAS:
    # Mientras no haya versiones en inglés e italiano, estos textos dicen solo «en español»
    for l,r in dict(es=[('Curso abierto y gratuito en español','Curso abierto y gratuito en español, inglés e italiano'),('"Idioma", "Español"','"Idioma", "Español, inglés e italiano. Voz de los videos y guías en español"')],
        en=[('taught in Spanish,','available in Spanish, English and Italian,'),('free, open online course in Spanish','free, open online course in Spanish, English and Italian'),('"Language", "Spanish"','"Language", "Spanish, English and Italian. Video narration and guides in Spanish"'),('Access the course (in Spanish)','Access the course')],
        it=[('Corso aperto di RIUDICC-UASD, in spagnolo,','Corso aperto di RIUDICC-UASD, in spagnolo, inglese e italiano,'),('del corso online in spagnolo,','del corso online in spagnolo, inglese e italiano,'),('"Lingua", "Spagnolo"','"Lingua", "Spagnolo, inglese e italiano. Voce dei video e guide in spagnolo"'),('Accedere al corso (in spagnolo)','Accedere al corso')]).items():
        t=json.dumps(D['acerca'][l],ensure_ascii=False)
        for a,b in r:
            if a not in t: sys.exit(f'No encuentro «{a}» en acerca/{l}')
            t=t.replace(a,b)
        D['acerca'][l]=json.loads(t)
EN_ES='en español'+(', inglés e italiano' if 'it' in IDIOMAS else ' e inglés')
def boton(arch,lang):
    # arch: nombre de la página del curso, o {idioma: página} si cada idioma tiene su archivo
    v=arch if isinstance(arch,dict) else {l:r+arch for l,r in IDIOMAS.items()}
    if len(v)<2: return ''
    o=''.join(f'<option value="{u}" lang="{l}"{" selected" if l==lang else ""}>{l.upper()}</option>' for l,u in v.items())
    return re.search(r'<div class="idioma" id="idiomas">.*?</svg>',PORTAL,re.S)[0].replace(' id="idiomas"','')+f'<select aria-label="Idioma de esta página" autocomplete="off" onchange="try{{localStorage.setItem(&#39;riudicc.idioma&#39;,this.selectedOptions[0].lang)}}catch(e){{}}location.href=this.value+location.hash">{o}</select></div>'
def alternas(arch):
    limpia=lambda u:u.removesuffix('.html').removesuffix('index')
    return '' if len(IDIOMAS)<2 else ''.join(f'<link rel="alternate" hreflang="{l}" href="{URL}{limpia(r+arch)}">\n' for l,r in IDIOMAS.items())

def partes(pre):
    def rutas(s): return re.sub(r'(src|href)="(?!https?:|mailto:|#|/|\.\.)([^"]+)"',lambda m:f'{m[1]}="{pre}{m[2]}"',s)
    franja=rutas(re.search(r'<div class="uasd-band">.*?</div>\s*</div>',PORTAL,re.S)[0])
    pie=rutas(re.search(r'<footer class="site">.*?</footer>',PORTAL,re.S)[0])
    pie=re.sub(r'\s*<p>Actualizado: <span id="actualizado"></span></p>','',pie)
    # El menú sale de index.html, para que sea el mismo en todas las páginas
    menu=re.search(r'<header class="topbar">.*?</header>',PORTAL,re.S)[0].replace('href="#','href="index.html#')
    menu=re.sub(r'<div class="idioma" id="idiomas">.*?</div>','',menu,flags=re.S)  # solo la portada está traducida
    pie=pie.replace('\n  <p id="idiomaNota" hidden></p>','')
    menu=rutas(menu).replace(f'<a href="{pre}formacion/index.html">',f'<a href="{pre}formacion/index.html" class="on">')
    return franja,menu,pie

FA=('Formación abierta','../index.html'); CU=('Curso Erasmus+','index.html')
def migas(*x): return '<div class="bajo"><nav class="migas" aria-label="Ruta de navegación"><ol>'+''.join(f'<li><a href="{h}">{E(t)}</a></li>' if h else f'<li aria-current="page">{E(t)}</li>' for t,h in x)+'</ol></nav></div>'

def pagina(titulo,desc,cuerpo,pre,js=True,datos=None,ruta_m=(),lang='es',cabeza='',arch=None):
    f,m,p=partes(pre)
    if arch: m=m.replace('<div class="ajustes">','<div class="ajustes">'+boton(arch,lang),1)
    if isinstance(arch,str):
        if 'rel="canonical"' not in cabeza: cabeza+=f'<link rel="canonical" href="{URL}{arch.removesuffix(".html")}">\n'
        cabeza+=alternas(arch)
    dj=f'<script type="application/json" class="datos">{json.dumps(datos,ensure_ascii=False).replace("<","\\u003c")}</script>' if datos else ''
    return f'''<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<script src="{pre}js/tema.js"></script>
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(titulo)}</title>
<meta name="description" content="{E(desc)}">
<link rel="icon" type="image/png" href="{pre}img/uasd-escudo.png">
<link rel="stylesheet" href="{pre}css/estilos.css">
<link rel="stylesheet" href="{pre}css/sobrio.css">
<link rel="stylesheet" href="{pre}css/navegacion.css">
<link rel="stylesheet" href="{pre}css/formacion.css">
{cabeza}</head>
<body class="fa">
<a class="saltar" href="#contenido">Saltar al contenido</a>
{f}
{m}
{migas(('Inicio',pre+'index.html'),*ruta_m)}
{cuerpo}
{p}
{dj}{f'<script src="{pre}js/formacion.js"></script>' if js else ''}
</body>
</html>
'''

def pistas(mp4):
    # Subtítulos en videos/subtitulos/<video>.<idioma>.vtt; se activan en el idioma de la página
    b=mp4.replace('videos/','videos/subtitulos/').removesuffix('.mp4'); t=''
    for l,n in NOMBRE.items():
        if not (CURSO/f'{b}.{l}.vtt').exists(): sys.exit(f'Faltan los subtítulos {b}.{l}.vtt')
        t+=f'<track kind="{"captions" if l=="es" else "subtitles"}" src="{b}.{l}.vtt" srclang="{l}" label="{n}"{" default" if l=="es" else ""}>'
    return t

def video(v,titulo,cartel):
    # Los videos se sirven desde el portal, con 25 MB como máximo por archivo (Cloudflare Pages).
    f=CURSO/v['mp4']
    if not f.exists() or f.stat().st_size>25*1048576: sys.exit(f"Falta {v['mp4']} o pasa de 25 MB.")
    return f'''<div class="video"><video src="{v['mp4']}" poster="{cartel}" controls controlslist="nodownload" playsinline preload="none" aria-label="Video: {E(titulo)}">{pistas(v['mp4'])}</video><button type="button" class="play" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg><span>Reproducir video <small>{v['dur']} min</small></span></button></div>'''

def preguntas(qs,clave,linea=False):
    s=''
    for i,q in enumerate(qs):
        op=''.join(f'<label><input type="radio" id="{clave}-{i}-{j}" name="{clave}-{i}" value="{j}"><span>{E(o["t"])}</span></label>' for j,o in enumerate(q['o']))
        s+=f'<form class="preg{" fila" if linea else ""}" data-q="{clave}" data-i="{i}"><fieldset><legend>{E(q["p"])}</legend><div class="ops">{op}</div></fieldset><div class="pie-q"><button type="submit" class="b2">Comprobar</button><button type="reset" class="b3" hidden>Intentar otra vez</button></div><div class="resp" role="status" aria-live="polite"></div></form>'
    return f'<div class="pregs">{s}</div>'

def peso(ruta):
    b=(CURSO/ruta).stat().st_size; return f'{b/1048576:.1f} MB' if b>1e6 else f'{b/1024:.0f} KB'

def ruta():
    s=''
    for m in MODS:
        dentro=f'''<img src="img/tramo-{m['n']}.webp" alt="" width="816" height="690"><span class="tx"><small>Módulo {m['n']} · {m['min']} min</small><strong>{E(m['titulo'])}</strong><span>Al finalizar tendrás: {E(m['llevas'][0].lower()+m['llevas'][1:])}.</span></span>'''
        s+='<li>'+(f'<a href="{m["slug"]}.html">{dentro}</a>' if m['listo'] else f'<div class="montaje">{dentro}</div>')+'</li>'
    return f'<ol class="ruta">{s}</ol>'

GLOBO='''<svg hidden width="0" height="0" aria-hidden="true"><symbol id="gl" viewBox="63.5 12.6 91.5 106"><g > <path fill="#CEE3ED" d="M87.3,64.7c0,0,14.3,12.3,37.7,13.9c0,0-5.6,9.4-6.4,15.5l-19.2,0.1L87.3,64.7z"/> <g> <path fill="var(--g2)" d="M99.6,114.3c0,2.2,1.3,3.3,3.4,3.3c1.6,0,11.2-0.1,12.6-0.1c1.5,0,2-1.3,2.1-2.9 c-10.5-1.4-15.9-5.4-18.1-7.4C99.6,109.6,99.6,113.1,99.6,114.3z"/> <path fill="var(--g1)" d="M117.7,104.9H99.6c0,0.1,0,1.1,0,2.3c2.2,2.1,7.6,6.1,18.1,7.4c0-0.1,0-0.2,0-0.3 C117.7,112.6,117.7,104.9,117.7,104.9z"/> </g> <rect x="99.9" y="95.8" fill="#ECF7FA" width="0.7" height="9.2"/> <rect x="102.6" y="95.8" fill="#ECF7FA" width="0.7" height="9.2"/> <rect x="114.4" y="95.8" fill="#ECF7FA" width="0.7" height="9.2"/> <rect x="117.1" y="95.8" fill="#ECF7FA" width="0.7" height="9.2"/> <g> <path fill="var(--g1)" d="M115.6,94.3c-3.4,0.5-6.8,0.2-10.1,0.2c-0.7,0-0.2-1-0.6-1.4c-1.5-6.8-2.9-13.6-4.4-20.4 c-1.5-8.1-3-16.2-3.5-24.5c-0.4-6.8,0-13.3,3.4-19.4c0.2-0.3,0.4-0.7,0.6-1c0.8-1,1.6-2.1,2.5-3c4.2-4.3,9.9-4.2,13.9,0.3 c0.8,0.9,2.2,2.4,2.8,3.7c0.7,1.7,1.6,3.3,2.1,5.1c1.8,5.8,1.4,11.7,1,17.6c-0.4,5.2-1.2,10.4-2.3,15.5 c-0.7,3.5-1.4,7.1-2,10.6c-1,4.9-2,9.7-3,14.6C115.8,92.9,115.7,93.6,115.6,94.3z"/> <path fill="var(--g1)" d="M78.6,66c-1.2-2.4-2.4-4.8-3.6-7.2c-0.6-1.7-1.1-3.4-1.7-5.1c-0.3-1.9-0.5-3.8-0.8-5.7 c0.1-1.4,0.1-2.7,0.2-4.1c0.3-1.3,0.6-2.5,0.9-3.8c1-2.3,1.9-4.6,4.2-6.1c1.5-1,3.1-1.3,4.9-1.1c-0.7,0.8-1.7,1.5-2.2,2.5 c-3,5.4-2.8,11.1-0.8,16.8c2.8,8.1,7.1,15.5,11.5,22.9c1.1,1.8,1.9,3.9,3.6,5.4c2.4,4.4,4.1,9.1,4.9,14.1 c-0.1,0-0.1,0.1-0.2,0.1C95.6,89.8,91.8,85,88,80.2c-1.2-1.7-2.4-3.4-3.6-5C82.5,72.1,80.5,69.1,78.6,66z"/> <path fill="var(--g1)" d="M145.8,52.3c-2.2,9.3-13.8,25.8-14.1,26.2c-4,5-8.1,10.1-12.1,15.1c-0.2,0.3-1.1,0.8-1.6,0.7 c0.9-2.8,1.7-5.7,3.2-8.3c0.7,0,1.2-0.7,1.4-1.1c6-9.3,11.9-18.7,16.2-29c1.7-4,3.1-8,2.7-12.6c-0.3-4-1.2-7.5-4.2-10.4 c2.7-0.2,5.5,2,7,5.5c0.2,0.5,0.5,1.1,0.7,1.6c1.1,3.2,0.9,6.5,0.9,9.8C146,50.8,145.9,51.6,145.8,52.3z"/> <path fill="#EDF9FF" d="M120.2,28.9c-0.6-0.9-0.5-1,0.1-1.4c5.5-3.9,8.5-3.8,13.3,0.4c0.9,1.7,2.1,3.2,2.7,5.1 c2.3,5.9,1.7,11.9,0.2,17.8c-2.4,9.8-6.9,18.8-11.5,27.8c-1.3-0.1-2.6-0.2-3.9-0.3c2.1-7.3,4.5-14.4,5.9-21.9 c1.2-6.6,2.9-13.3,0.1-19.9C125.7,33.1,124.2,29.9,120.2,28.9z"/> <path fill="#EDF9FF" d="M100.9,27.9c-0.2,0.3-0.4,0.7-0.6,1c-1.1-0.1-2,0.3-2.9,0.9c-2.4,1.7-3.6,4.2-4.7,6.8 c-2.7,6.7-1.1,13.3,0.2,20c0.9,4.8,2.3,9.4,3.4,14.1c-0.9-0.5-1.7-1.1-2.7-1.5c-1.9-1-3.2-2.8-5.3-3.5 c-0.5-1.2-1.1-2.4-1.5-3.6c-3.2-9.4-6.5-18.9-2.9-29c1.2-2.5,2.5-5,4.7-6.9C93.3,23.3,97.3,24.5,100.9,27.9z"/> <path fill="var(--g2)" d="M125,78.6c4.6-8.9,9.1-17.9,11.5-27.8c1.4-5.9,2.1-11.9-0.2-17.8c0.4,0,0.8,0,1.2,0 c2.9,2.9,3.8,6.4,4.2,10.4c0.3,4.5-1.1,8.6-2.7,12.6c-4.3,10.3-10.2,19.7-16.2,29c-0.3,0.4-0.9,1.1-1.6,1.4 C122.2,83.9,123.9,81,125,78.6z"/> <path fill="var(--g2)" d="M84,32.9c-3.7,10.1-0.3,19.6,2.9,29c0.4,1.2,1,2.4,1.5,3.6c0.1,0.4,0.2,0.8,0.4,1.2c2,4.5,4,9.1,5.9,13.6 c-1.7-1.4-2.5-3.5-3.6-5.4c-4.4-7.3-8.7-14.7-11.5-22.9c-2-5.6-2.1-11.3,0.8-16.8c0.5-0.9,1.4-1.7,2.2-2.5 C83.1,33,83.6,32.9,84,32.9z"/> <path fill="#D5F2FE" d="M120.2,28.9c4,1,5.5,4.2,6.9,7.6c2.7,6.7,1.1,13.3-0.1,19.9c-1.4,7.4-3.8,14.6-5.9,21.9 c-0.1,0-0.2,0-0.3,0c-0.7-0.1-1.5,0.3-1.9-0.7c0.7-3.5,1.3-7.1,2-10.6c1-5.1,1.9-10.3,2.3-15.5c0.4-5.9,0.8-11.8-1-17.6 C121.8,32.2,120.9,30.6,120.2,28.9z"/> <path fill="#ACE4FD" d="M119,77.7c0.4,0.9,1.2,0.6,1.9,0.7c-1.5,4.5-3,9-4.5,13.5c-0.1,0.2-0.3,0.2-0.4,0.4 C117,87.4,118,82.5,119,77.7z"/> <path fill="#ACE4FD" d="M104.3,94.5c-1.6-4.7-3.1-9.4-4.7-14c-1-3.1-2.2-6.1-2.8-9.4c1.2,0.6,2.4,1.1,3.6,1.7 c1.5,6.8,2.9,13.6,4.4,20.4C104.5,93.6,105.4,94.4,104.3,94.5z"/> <path fill="#D5F2FE" d="M100.5,72.8c-1.2-0.6-2.4-1.1-3.6-1.7c-0.2-0.2-0.3-0.3-0.5-0.5c-1.2-4.7-2.5-9.4-3.4-14.1 c-1.3-6.6-2.9-13.3-0.2-20c1.1-2.6,2.3-5.1,4.7-6.8c0.9-0.6,1.8-1,2.9-0.9C97,34.9,96.6,41.5,97,48.3 C97.5,56.5,99,64.6,100.5,72.8z"/> </g> <polygon fill="var(--g2)" points="117.9,95.8 99.8,95.8 98.9,94 118.6,94 "/> </g> </symbol></svg>'''
def resumen(m,d):
    r=d['resumen']; n=len(r['globos']); pts=[((i+.5)*1000/n,156-18*x['alto']) for i,x in enumerate(r['globos'])]
    via=f'M{pts[0][0]:.0f} {pts[0][1]}'+''.join(f'C{(a[0]+b[0])/2:.0f} {a[1]} {(a[0]+b[0])/2:.0f} {b[1]} {b[0]:.0f} {b[1]}' for a,b in zip(pts,pts[1:]))
    li=''.join(f'<li class="k{i+1}" style="--y:{x["alto"]}"><svg aria-hidden="true" viewBox="0 0 91.5 106"><use href="#gl"/></svg><div><strong>{E(x["t"])}</strong><span>{E(x["x"])}</span></div></li>' for i,x in enumerate(r['globos']))
    return f'''<section class="banda" id="resumen" aria-labelledby="res" style="--n:{n}">{GLOBO}<h2 id="res"><small>En resumen</small> {E(r['titulo'])}</h2><div class="escena"><svg class="cerros" aria-hidden="true" viewBox="0 0 1000 200" preserveAspectRatio="none"><path fill="#4F97C8" d="M0 110C120 40 210 60 330 105S560 60 700 90S900 20 1000 70V200H0z"/><path fill="#0B4A86" d="M0 140C160 90 260 130 420 135S720 95 1000 125V200H0z"/><path fill="#9EC438" d="M0 158C200 140 330 165 520 158S820 140 1000 160V200H0z"/><path fill="#29235B" d="M0 182C220 168 420 190 600 182S880 172 1000 184V201H0z"/></svg><svg class="via-r" aria-hidden="true" viewBox="0 0 1000 196" preserveAspectRatio="none"><path d="{via}"/></svg><ol>{li}</ol></div></section>'''
PASOS=[('mira','Mira','Observa el video, de unos tres minutos, o lee su transcripción.'),('comprende','Comprende','Lee la explicación y consulta la guía y los recursos oficiales.'),('explora','Explora','Responde tres preguntas y explora la infografía interactiva.'),('aplica','Aplica','Resuelve el caso y registra tus avances en la bitácora.'),('comprueba','Comprueba','Completa la autoevaluación y lee la explicación de cada respuesta.')]

def cred(largo=False):
    bio='''<h2>Sobre la autora</h2><p><strong>Suany Rosario</strong> es docente investigadora de la Universidad Autónoma de Santo Domingo y tiene experiencia en proyectos de cooperación internacional. Participa en RIUDICC, donde impulsa este portal y su formación abierta.</p>''' if largo else ''
    return f'''<section class="cred" id="creditos">{bio}<h2>Créditos</h2><p><a href="acerca.html">Información académica</a> · <a href="about.html" lang="en" hreflang="en">Academic information</a> · <a href="informazioni.html" lang="it" hreflang="it">Informazioni accademiche</a></p><p>Autora: <strong>Suany Rosario</strong>, RIUDICC-UASD. Versión 1.1 (piloto), diciembre de 2026.</p>
<p>Dirección, recopilación de datos, coordinación editorial, diseño académico, desarrollo y presentación: Suany Rosario. Presenta el curso con un avatar digital de su imagen y su voz, creado en HeyGen. La autora contó con el apoyo de recursos de inteligencia artificial generativa.</p>
<p><strong>Cómo citar:</strong> Rosario, S. (2026). <cite>Cómo participar en proyectos Erasmus+ CBHE</cite> (versión 1.1) [Curso en línea]. RIUDICC-UASD. https://riudicc-uasd.pages.dev/formacion/erasmus-cbhe/</p>
<h2 id="licencia">Licencia</h2><p>Los textos, guías, plantillas y actividades originales de este curso se publican con licencia <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="license noopener">Creative Commons Atribución 4.0 Internacional (CC BY 4.0)</a>. Puedes copiarlos, compartirlos, traducirlos y adaptarlos si citas a la autora, enlazas la licencia e indicas los cambios, sin dar a entender que la autora o RIUDICC avalan tu versión.</p><p>Quedan fuera los logos institucionales, el emblema de la Unión Europea y los documentos enlazados de otras entidades. La licencia no autoriza a usar la imagen ni la voz de la autora para crear contenido nuevo. La versión oficial es la publicada en este portal.</p>
<p>Es una propuesta de formación abierta de RIUDICC-UASD, basada en fuentes oficiales de acceso público y con casos ficticios. No otorga certificado ni garantiza financiación. Para participar en una convocatoria rigen la Guía del programa y los documentos oficiales vigentes.</p>
<details class="mas"><summary>Privacidad</summary><p>El curso no pide registro. Lo que escribes en la bitácora se queda en tu navegador y solo se guarda si lo marcas. También se guardan ahí los módulos que marcas como terminados y el modo claro u oscuro que elijas.</p><p>La encuesta final es voluntaria y no pide tu nombre. Las respuestas se guardan en Tally, un servicio externo, y se usan para mejorar el curso.</p></details>
<p>Comentarios y sugerencias: <a href="mailto:srosario64@uasd.edu.do">srosario64@uasd.edu.do</a></p></section>'''

def rapida():
    d=[(m,D['detalle'][m['slug']]['video']['dur']) for m in MODS]; t=round(sum(int(a)*60+int(b) for _,x in d for a,b in [x.split(':')])/60)
    li=''.join(f'<li style="--c:{m["color"]}"><strong>{m["n"]}. {E(m["corto"])}</strong><span><a href="{m["slug"]}.html#mira" aria-label="Video, {x} min, Módulo {m["n"]}">Video, {x} min</a><a href="{m["slug"]}.html#resumen" aria-label="Resumen, Módulo {m["n"]}">Resumen</a></span></li>' for m,x in d)
    return f'''<section class="lim" id="ruta-rapida"><details class="mas rap"><summary>Ruta breve: {t} minutos de video y cinco resúmenes</summary><p>Para conocer lo fundamental. Las actividades y las guías te esperan en cada módulo.</p><ol>{li}</ol></details></section>'''

def inicio():
    pri=next(m for m in MODS if m['listo'])
    pasos=''.join(f'<li><strong>{n}</strong><span>{t}</span></li>' for _,n,t in PASOS)
    glo=''.join(f'<div><dt>{E(a)}</dt><dd>{E(b)}</dd></div>' for a,b in D['glosario'])
    c=f'''<main id="contenido" class="inicio">
<section class="hero-c"><div class="lim"><div><h1>{E(C['titulo'])}</h1>
<p class="ent">Aprende a identificar oportunidades, buscar socios, preparar a tu universidad y elaborar tu primera nota conceptual para CBHE, la acción de Erasmus+ que desarrolla capacidades en la educación superior.</p>
<p class="datos">Curso {EN_ES} · cinco módulos · cada uno de {min(m['min'] for m in MODS)} a {max(m['min'] for m in MODS)} minutos · gratis, sin registro y a tu ritmo</p>
<p class="datos">Edición {A['ano']}. Se actualiza cada año, con la nueva convocatoria. <a href="acerca.html">Información académica</a></p>
<p class="acc"><a class="b1" href="{pri['slug']}.html">Comenzar el Módulo {pri['n']} · {pri['min']} minutos</a></p><p><a href="#diagnostico">Hacer el diagnóstico inicial</a></p></div>
<div>{video(C['bienvenida'],'Bienvenida al curso','img/cartel-0.webp')}<details class="mas"><summary>Leer la transcripción</summary>{''.join(f'<p>{E(x)}</p>' for x in C['guion'])}</details></div></div></section>
<section class="tramo lim" aria-labelledby="hRuta"><h2 id="hRuta" class="sr-only">Ruta de aprendizaje</h2>{ruta()}</section>
{rapida()}
<section class="lim" id="resultados"><details class="mas rap"><summary>Qué sabrás hacer al terminar y cuánto tiempo lleva</summary><ul class="res">{''.join(f'<li>{E(x)}</li>' for x in D['curso_resultados'])}</ul><p>El curso completo lleva unas {round(sum(m['min'] for m in MODS)/60)} horas. Redactar tu nota con calma puede llevarte más tiempo.</p></details></section>
<section class="lim sec" id="glosario"><h2>Glosario</h2><p class="ent2">PIC, LEAR, PIF, EU Login… Toca una sigla o un término para saber qué significa y en qué módulo aparece.</p>{galaxia()}<details class="mas"><summary>Ver todos los términos en una lista</summary><dl class="glo">{glo}</dl></details></section>
<section class="lim sec"><details class="pleg" open><summary><h2>Cómo trabajar en cada módulo</h2></summary><ol class="pasos">{pasos}</ol><p class="nota">Puedes saltarte pasos, repetirlos o usar solo la guía. Las actividades son de autoevaluación y no llevan nota.</p></details></section>
<section class="franja" id="diagnostico"><div class="lim sec"><h2>Diagnóstico inicial</h2><p class="ent2">Cinco preguntas voluntarias, una por módulo. Te dicen por dónde empezar y, al final del curso, te servirán para comparar.</p><details class="mas"><summary>Responder las cinco preguntas</summary>{preguntas(D['diagnostico'],'dx')}</details></div></section>
<section class="lim sec dos"><div><h2>¿A quién se dirige?</h2><p>Docentes, investigadores y personal de gestión de universidades de América Latina y el Caribe que quieren participar en un proyecto Erasmus+ y no saben por dónde empezar. No hace falta experiencia previa.</p></div><div><h2>¿Qué necesitas?</h2><p>Un navegador y una idea, aunque sea pequeña. Si aún no la tienes, puedes trabajar con el caso ficticio de la Universidad Horizonte del Caribe. No escribas datos personales, bancarios ni confidenciales.</p></div></section>
<div class="lim">{cred(True)}</div>
</main>'''
    return pagina(C['titulo']+' | RIUDICC-UASD',DESC,c,'../../',True,dict(q=dict(dx=D['diagnostico']),glosario=dict((a,b) for a,b in D['glosario'])),(FA,('Curso Erasmus+',None)),'es',metadatos('es','index.html'),'index.html')

def lateral(act):
    li=''.join(f'<li class="{"act" if m["slug"]==act else ""}" data-mod="{m["slug"]}" style="--c:{m["color"]}">'+(f'<a href="{m["slug"]}.html"{" aria-current=page" if m["slug"]==act else ""}>' if m['listo'] else '<span class="montaje">')+f'<i>{m["n"]}</i><span>{E(m["corto"])}<small>{m["min"]} min</small></span>'+('</a>' if m['listo'] else '</span>')+'</li>' for m in MODS)
    return f'''<aside class="lat"><button type="button" class="abre" aria-expanded="false" aria-controls="menuCurso">Módulos del curso</button><nav id="menuCurso" aria-label="Módulos del curso"><a class="vuelve" href="index.html">{E(C['titulo'])}</a><ol>{li}</ol><a class="vuelve" href="cierre.html"{" aria-current=page" if act=="cierre" else ""}>Cierre y recursos</a><a class="vuelve" href="index.html#glosario">Glosario</a><a class="vuelve" href="acerca.html">Información académica</a></nav></aside>'''

def aros(st):
    # tres arcos concéntricos: el cambio crece del equipo al sistema
    s=''
    for t in reversed(st):
        r={1:92,2:172,3:252}[t['n']]
        s+=f'<path class="aro" data-n="{t["n"]}" d="M{300-r} 290a{r} {r} 0 0 1 {2*r} 0z" fill="{t["col"]}"/>'
    s+=''.join(f'<text x="300" y="{y}" text-anchor="middle">{x}</text>' for y,x in((74,'El sistema de un país'),(156,'La institución'),(246,'Equipos que'),(270,'empiezan')))
    return f'<svg class="aros" viewBox="0 0 600 300" role="img" aria-label="Tres arcos, uno dentro de otro: el Strand 1 llega a equipos que empiezan, el Strand 2 a la institución y el Strand 3 al sistema de un país.">{s}<path d="M20 291H580" stroke="#29235B" stroke-width="4" stroke-linecap="round"/><g id="globoAro"><image href="img/globo.svg" x="-28" y="-70" width="56" height="70"/></g></svg>'

def explora_1(d):
    return strands1(d)+mapa()
def strands1(d):
    st=d['strands']
    bt=''.join(f'<button type="button" data-n="{t["n"]}" aria-pressed="false" style="--c:{t["col"]}"><b>Strand {t["n"]}</b>{E(t["nom"])}</button>' for t in st)
    filas=[('Qué busca','busca'),('Hasta dónde llega','alcance'),('Quién interviene','quien'),('Pregunta para decidir','preg'),('Ejemplo ficticio','ej')]
    tab='<table><caption class="sr-only">Comparación de las tres líneas de CBHE</caption><thead><tr><td></td>'+''.join(f'<th scope="col">Strand {t["n"]}. {E(t["nom"])}</th>' for t in st)+'</tr></thead><tbody>'+''.join(f'<tr><th scope="row">{a}</th>'+''.join(f'<td>{E(t[k])}</td>' for t in st)+'</tr>' for a,k in filas)+'</tbody></table>'
    return f'''<h3>¿Hasta dónde llega el cambio?</h3><p>Elige una línea y mira cómo crece su alcance.</p>
<div class="comp" data-w="strands"><div class="bts" role="group" aria-label="Líneas de CBHE">{bt}</div>{aros(st)}<div class="ficha-s" aria-live="polite"></div></div>
<details class="mas"><summary>Comparar las tres líneas en una tabla</summary><div class="desl" tabindex="0" role="region" aria-label="Tabla comparativa">{tab}</div></details>
<p class="aviso">Esta comparación sirve para orientarte. Antes de decidir, comprueba las condiciones en la Guía vigente.</p>'''

def cielo2(d):
    P=dict(h=(500,190),r=(150,70),p=(110,190),c=(190,300),n=(420,320),b=(850,90),k=(890,215),m=(640,60),a=(690,320)); s=''; l=''
    for x in d['socios']:
        a,b=P[x['id']]; c={'ue':'#6CC5EE','car':'#F5C549','lat':'#F08D86'}[x['z']]
        if x['id']!='h': l+=f'<path data-id="{x["id"]}" d="M500 190L{a} {b}" stroke="{c}"/>'
        s+=f'<g data-id="{x["id"]}"><circle cx="{a}" cy="{b}" r="{22 if x["id"]=="h" else 13}" fill="{c}"/><text x="{a}" y="{b+(44 if x["id"]=="h" else 34)}">{E(x["n"].replace("Universidad ","").replace(" del Caribe",""))}</text></g>'
    polvo=''.join(f'<circle cx="{(i*193)%1000}" cy="{(i*89+17)%390}" r="{.8+(i%4)*.5}"/>' for i in range(80))
    return f'<svg class="cielo2" viewBox="0 0 1000 390" aria-hidden="true"><rect width="1000" height="390" rx="16" fill="#1D1846"/><g fill="#fff" opacity=".5">{polvo}</g>{l}{s}</svg>'

def explora_2(d):
    zonas=[('ue','Unión Europea o países asociados'),('al','América Latina y el Caribe')]
    s=''
    for z,t in zonas:
        for_=[x for x in d['socios'] if (x['z']=='ue')==(z=='ue')]
        s+=f'<fieldset><legend>{t}</legend>'+''.join(f'<label class="uni"><input type="checkbox" id="uni-{x["id"]}" value="{x["id"]}"{" checked disabled" if x.get("fijo") else ""}><span><strong>{E(x["n"])}</strong><small>{E(x["p"])}{" · asociación, no es IES" if x.get("aso") else ""}{" · tu punto de partida" if x.get("fijo") else ""}</small>{E(x["a"])}</span></label>' for x in for_)+'</fieldset>'
    return f'''<h3>Arma un consorcio</h3><p>La Universidad Horizonte del Caribe quiere que sus recursos digitales sean accesibles. Le faltan tres capacidades: accesibilidad digital, formación docente y evaluación. Elige con quién se aliaría y mira qué condiciones se cumplen.</p>
<div class="comp" data-w="socios"><div class="unis">{s}</div>{cielo2(d)}<div class="tablero" aria-live="polite"><h4>Tu consorcio</h4><ul class="reglas"></ul><p class="veredicto"></p></div></div>
<p class="aviso">Las instituciones son ficticias. Las condiciones siguen el mínimo ordinario de la Guía 2027 para proyectos multinacionales en América Latina y el Caribe. Compruébalas en la Guía vigente, que también recoge excepciones.</p>{caribe(2)}'''

def explora_3(d): return roles3(d)+momentos(d)
def roles3(d):
    s=''
    for g,t,x in(('i','En la institución','Valen para toda la universidad.'),('p','En cada proyecto','Se asignan cuando hay un proyecto concreto.')):
        s+=f'<div class="nivel"><h4>{t}</h4><p>{x}</p><div class="nodos" role="group" aria-label="{t}">'+''.join(f'<button type="button" data-id="{r["id"]}" aria-pressed="false"><strong>{E(r["s"])}</strong><span>{E(r["n"])}</span><em></em></button>' for r in d['roles'] if r['g']==g)+'</div></div>'
    return f'''<h3>Quién hace qué</h3><p>Elige un papel. Verás qué hace y con cuáles se relaciona.</p><div class="comp" data-w="roles">{s}<div class="ficha-s una" aria-live="polite"></div></div>
<details class="mas"><summary>Leer todos los papeles</summary><dl class="lista">{''.join(f'<div><dt>{E(r["s"])}</dt><dd>{E(r["h"])}</dd></div>' for r in d['roles'])}</dl></details>
<p class="aviso">Una misma persona puede tener varios papeles si está autorizada.</p>'''

def explora_4(d): return cadena4(d)+anual4()
def cadena4(d):
    c=d['cadena']; s=''
    for i,p in enumerate(c['pasos']):
        s+=f'<li data-i="{i}"><fieldset><legend>{E(p["n"])}</legend><div class="ops">'+''.join(f'<label><input type="radio" id="cad-{i}-{j}" name="cad-{i}" value="{j}"><span>{E(o[0])}</span></label>' for j,o in enumerate(p['o']))+'</div></fieldset><p class="resp" role="status" aria-live="polite"></p></li>'
    return f'''<h3>Une la cadena</h3><p>Parte de la necesidad y elige en cada eslabón lo que mejor responde al anterior. Si no encaja, la cadena se abre.</p><div class="comp" data-w="cadena"><p class="nec"><strong>Necesidad</strong>{E(c["nec"])}</p><ol class="cadena">{s}</ol><p class="veredicto" role="status" aria-live="polite"></p></div>'''

def ejemplo5(d):
    x=d['ejemplo']; s=''
    for c in x['campos']:
        q=''
        if 'socios' in c: q='<ul class="soc">'+''.join(f'<li><strong>{E(a)}</strong> <span>{E(b)}</span> {E(e)}. <em>{E(z)}</em></li>' for a,b,e,z in c['socios'])+'</ul>'
        if 'plan' in c: q='<ul class="soc">'+''.join(f'<li><strong>{a}. {E(b)}</strong> <span>{E(r)}</span> {E(e)}. <em>{n:,} €</em></li>' for a,b,r,e,n in c['plan'])+f'<li><strong>Total estimado: {sum(z[4] for z in c["plan"]):,} €</strong></li></ul>'
        s+=f'<section><h5>{E(c["n"])}</h5>{q}{"".join(f"<p>{E(t)}</p>" for t in c.get("t",[]))}<p class="com"><b>Por qué funciona</b> {E(c["c"])}</p></section>'
    li=lambda k:'<ul>'+''.join(f'<li>{E(t)}</li>' for t in x[k])+'</ul>'
    return f'''<details class="mas ej"><summary>Leer la nota completa, con comentarios</summary><div class="hoja"><h4>{E(x['titulo'])}</h4><p class="nota">Universidad Horizonte del Caribe. {E(x['fecha'])}. Las instituciones y los datos son ficticios.</p>{s}</div></details>
<p><a href="{x['pdf']}" target="_blank" rel="noopener">Abrir la nota comentada en PDF ({peso(x['pdf'])})</a></p>
<h3>El mismo párrafo, antes y después</h3><div class="ad"><div class="an"><h4>Antes</h4><blockquote>{E(x['antes'])}</blockquote><b>Qué falla</b>{li('falla')}</div><div class="de"><h4>Después</h4><blockquote>{E(x['despues'])}</blockquote><b>Qué cambió</b>{li('cambia')}</div></div>'''
def explora_5(d): return partes5(d)+ejemplo5(d)+calc()
def partes5(d):
    s=''.join(f'<li><details{" open" if i==0 else ""}><summary>{E(p["n"])}</summary><p class="preg-n">{E(p["q"])}</p><p><b>Ejemplo ficticio</b> {E(p["e"])}</p><p><b>Error frecuente</b> {E(p["w"])}</p></details></li>' for i,p in enumerate(d['partes']))
    return f'<h3>Una nota conceptual por dentro</h3><p>Abre cada parte de esta nota y mira qué pregunta responde. El ejemplo es de la Universidad Horizonte del Caribe, que no existe.</p><div class="comp"><div class="hoja"><h4>Recursos digitales para todos</h4><ol>{s}</ol></div></div>'
A=D['anual']
def vigencia():
    # Pasado el cierre, js/formacion.js muestra el segundo texto
    return f'<p class="vig" data-cierre="{A["cierre"]}"><span>Edición {A["ano"]}. Los datos se consultaron en {A["visto"]} y se actualizan cada año, con la nueva convocatoria. Antes de usarlos en una propuesta, comprueba la versión vigente.</span><span hidden>La convocatoria {A["ano"]} ya cerró. Estos datos sirven para practicar y se actualizarán cuando se publique la siguiente. Para una propuesta, consulta la <a href="https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/opportunities/calls-for-proposals" target="_blank" rel="noopener">convocatoria vigente</a>.</span></p>'
def fuente(f): return f'<p class="aviso">Fuente: <a href="{E(f[1])}" target="_blank" rel="noopener">{E(f[0])}</a>. Consultada en {A["visto"]}. Comprueba siempre la versión vigente.</p>'

def mapa():
    # Contornos de data/mundo.js, el mapa que ya usa el observatorio del portal
    m=json.loads(re.search(r'window\.MUNDO=(\{.*\})',(RAIZ/'data'/'mundo.js').read_text(encoding='utf-8'),re.S)[1])
    de={c:g for g in A['grupos'] for c,_ in g['p']}; nom={c:n for g in A['grupos'] for c,n in g['p']}
    fondo=''; act=''
    for p in m['paises']:
        n=[float(x) for x in re.findall(r'M(-?[\d.]+)',p['d'])]
        if min(n)>680: continue
        if p['id'] in de: act+=f'<path data-c="{p["id"]}" d="{p["d"]}" fill="{de[p["id"]]["c"]}"><title>{E(nom[p["id"]])}</title></path>'
        else: fondo+=p['d']
    ops=''.join(f'<optgroup label="{E(g["n"])}">'+''.join(f'<option value="{c}">{E(n)}</option>' for c,n in g['p'])+'</optgroup>' for g in A['grupos'])
    ley=''.join(f'<li><button type="button" data-g="{g["id"]}" aria-pressed="false"><i style="background:{g["c"]}"></i>{E(g["n"])} <b>{len(g["p"])}</b></button></li>' for g in A['grupos'])
    return f'''<h3>¿Quién puede participar en {A['ano']}?</h3><p>Toca un país o búscalo en la lista. Verás a qué grupo pertenece y qué significa para formar un consorcio.</p>
<div class="comp" data-w="mapa"><div class="cam"><label for="pais">Buscar un país</label><select id="pais"><option value="">Elige un país</option>{ops}</select></div>
<svg class="mapa" viewBox="30 0 630 441" role="img" aria-label="Mapa de América y Europa con los países de la Unión Europea, los asociados, América Latina y el Caribe"><path class="otros" d="{fondo}"/><g>{act}</g></svg>
<ul class="ley" aria-label="Resaltar un grupo">{ley}</ul><div class="ficha-s una" aria-live="polite"></div></div>
{caribe(1)}{fuente(A['fuente_paises'])}'''

def caribe(n): c=A['caribe']; return f'<div class="ojo"><h4>{E(c["titulo"])}</h4>{c[str(n)]}</div>'

def momentos(d):
    b=''.join(f'<button type="button" data-i="{i}" aria-pressed="false"><b>{i+1}</b>{E(x["n"])}</button>' for i,x in enumerate(d['momentos']))
    p=''.join(f'<div class="mom" data-i="{i}"><h4>{E(x["n"])}</h4><ul>{"".join(f"<li>{E(y)}</li>" for y in x["x"])}</ul><p><strong>Recuerda:</strong> {E(x["r"])}</p></div>' for i,x in enumerate(d['momentos']))
    return f'<h3>El recorrido de tu universidad</h3><p>Qué ocurre con los registros en cada momento. Avanza por la ruta.</p><div class="comp" data-w="momentos"><div class="via" role="group" aria-label="Momentos">{b}</div>{p}</div>'

def anual4():
    cal=''.join(f'<li data-d="{x["d"]}"><b>{E(x["q"])}</b><strong>{E(x["n"])}</strong><span>{E(x["t"])}</span></li>' for x in A['calendario'])
    cri=''.join(f'<button type="button" data-i="{i}" aria-pressed="false" style="flex:{x["m"]};--c:{x["c"]}"><b>{x["m"]}</b><span>{E(x["n"])}</span></button>' for i,x in enumerate(A['criterios']))
    mx=max(x['e'] for x in A['presupuesto']); f=lambda n:f'{n:,}'
    pre=''.join(f'<li><strong>{E(x["n"])}</strong><div class="bar"><i style="width:{max(x["e"]/mx*100,1.5):.1f}%"></i></div><span>{f(x["e"])} €, para unos {sum(x["p"])} proyectos ({", ".join(f"{n} de Strand {k+1}" for k,n in enumerate(x["p"]) if n)})</span></li>'.replace('para unos 1 proyectos','para un proyecto').replace('(1 de Strand 1)','(Strand 1)') for x in A['presupuesto'])
    return f'''<h3>La convocatoria {A['ano']}, de principio a fin</h3><div class="comp" data-w="calendario" data-cierre="{A['cierre']}"><p class="faltan" role="status"></p><ol class="cal">{cal}</ol></div>
<h3>Dónde están los 100 puntos</h3><p>El ancho de cada bloque equivale a sus puntos. Toca uno.</p><div class="comp" data-w="criterios"><div class="cri" role="group" aria-label="Criterios de evaluación">{cri}</div><div class="ficha-s una" aria-live="polite"></div><p>Hacen falta al menos <strong>60 puntos</strong> en total y la mitad en cada criterio.</p></div>
<h3>Cuánto dinero hay para nuestra región</h3><div class="comp"><ul class="pre">{pre}</ul><p>Es un presupuesto indicativo y puede ampliarse. Los proyectos que unen varias regiones se presentan en un tema aparte.</p></div>{caribe(4)}{fuente(A['fuente_eacea'])}'''

def calc():
    st=''.join(f'<option value="{x["n"]}">Strand {x["n"]}: de {x["a"]:,} a {x["b"]:,} €</option>' for x in A['strands'])
    return f'''<h3>¿Cuánto podría cubrir la subvención?</h3><p>Prueba con un presupuesto ficticio. La Unión Europea cubre hasta el {A['tasa']} % del coste, sin pasar del máximo de cada línea.</p>
<div class="comp" data-w="calc"><div class="dosc"><div class="cam"><label for="cs">Línea</label><select id="cs">{st}</select></div><div class="cam"><label for="ct">Coste total del proyecto, en euros</label><input id="ct" type="number" inputmode="numeric" min="50000" max="2000000" step="10000" value="500000"></div></div>
<div class="reparto" aria-hidden="true"><i></i><u></u></div><div class="ficha-s" aria-live="polite"></div></div><p class="aviso">Cálculo orientativo de {A['ano']}. La autoridad que concede la subvención fija el importe final.</p>{fuente(A['fuente_eacea'])}'''

def galaxia():
    # Los términos salen en el orden de los módulos; el color indica el módulo
    est=''.join(f'<button type="button" data-t="{E(e)}" data-m="{k["n"]}" aria-pressed="false" style="--c:{k["c"]}"><i></i>{E(e)}</button>' for k in D['galaxia'] for e in k['e'])
    return f'''<div class="gal" data-w="galaxia"><div class="cielo"><div class="est" role="group" aria-label="Términos del curso">{est}</div></div><div class="def" aria-live="polite"></div></div>'''

EXPLORA={'modulo-1':explora_1,'modulo-2':explora_2,'modulo-3':explora_3,'modulo-4':explora_4,'modulo-5':explora_5}

def botones(txt): return f'<div class="pie-q"><button type="button" class="b1" data-a="copiar">{txt}</button><button type="button" class="b2" data-a="imprimir">Imprimir o guardar en PDF</button><button type="button" class="b2" data-a="bajar">Descargar (.txt)</button><button type="button" class="b3" data-a="borrar">Borrar</button></div><p class="est" role="status" aria-live="polite"></p>'
def guardar(i):
    para='que tu nota aparezca en el cierre' if i=='g5' else 'que tus respuestas pasen al Módulo 5'
    return f'<label class="che"><input type="checkbox" class="guarda" id="{i}"><span>Guardar en este navegador <small>Márcalo para {para}. No salen de tu dispositivo y se pierden si borras los datos del navegador.</small></span></label>'

def bitacora(m,campos):
    s=''
    for k,p,a,f in campos:
        i=f'b{m["n"]}-{k}'
        s+=f'<div class="cam"><label for="{i}">{E(p)}</label>'
        if isinstance(a,list): s+=f'<select id="{i}" data-b="{k}"><option value="">Elige una opción</option>'+''.join(f'<option>{E(x)}</option>' for x in a)+'</select>'
        else: s+=f'<p class="ayu" id="{i}-a">{E(a)}</p><textarea id="{i}" data-b="{k}" rows="{f}" aria-describedby="{i}-a"></textarea>'
        s+=(f'<p class="pista" id="{i}-p" role="status" aria-live="polite"></p>' if k=='necesidad' else '')+'</div>'
    return f'''<section class="bit" data-w="bitacora" data-m="{m['slug']}" aria-labelledby="hBit{m['n']}"><div class="bit-t"><h3 id="hBit{m['n']}">Tu bitácora, página {m['n']} de 5</h3><p>En el Módulo 5, tus respuestas se convierten en el borrador de una nota conceptual.</p></div>
<form>{s}{guardar(f"g{m['n']}")}{botones('Copiar mi página')}</form></section>'''

def nota5(m,d):
    s=''.join(f'<div class="cam"><label for="b5-{k}">{E(t)}</label><textarea id="b5-{k}" data-b="{k}" data-de="{" ".join(de)}" rows="{r}"></textarea></div>' for k,t,r,de in d['nota'])
    ni=['Por desarrollar','En revisión','Listo para conversar']
    ru=''.join(f'<fieldset data-m="{c["m"]}"><legend>{E(c["n"])}</legend><p class="ayu">Pesa {c["w"]} de 100 puntos en la evaluación de CBHE.</p><div class="ops">'+''.join(f'<label><input type="radio" id="ru-{i}-{j}" name="ru-{i}" value="{j}"><span><strong>{x}</strong> {E(c["niv"][j])}</span></label>' for j,x in enumerate(ni))+'</div></fieldset>' for i,c in enumerate(d['rubrica']))
    return f'''<p>Aquí se juntan tus páginas. Trae lo que guardaste, corrígelo y completa lo que falte. Si no guardaste nada, escribe directamente o usa la plantilla.</p>
<section class="bit" data-w="bitacora" data-m="{m['slug']}" aria-labelledby="hBit5"><div class="bit-t"><h3 id="hBit5">Tu nota conceptual, página 5 de 5</h3><p>Una idea preliminar para conversar. No es una solicitud ni la valida nadie.</p></div>
<form><div class="pie-q"><button type="button" class="b2" data-a="traer">Traer mis respuestas</button></div><p class="est traido" role="status" aria-live="polite"></p>{s}{guardar('g5')}{botones('Copiar mi nota')}</form></section>
<h3>Revísala antes de compartirla</h3><p>Los cuatro criterios de evaluación de CBHE, en forma de autorrevisión. Elige en cada uno la frase que mejor describe tu nota. Es una herramienta del curso, no la escala oficial.</p><details class="mas"><summary>Ver cómo quedaría la nota de ejemplo</summary><ul class="val">{''.join(f'<li><strong>{E(c["n"])}: {ni[v].lower()}.</strong> {E(t)}</li>' for c,(v,t) in zip(d['rubrica'],d['ejemplo']['valora']))}</ul></details><form class="rub" data-w="rubrica">{ru}<p class="veredicto" role="status" aria-live="polite"></p></form>'''

def modulo(m):
    d=D['detalle'][m['slug']]; k=f"m{m['n']}"; caso=d.get('caso')
    q={k+'v':d['breves'],k+'a':d['quiz']}
    if caso: q[k+'c']=caso['items']
    sig=next((x for x in MODS if x['n']==m['n']+1),None)
    nav=''.join(f'<a href="#{i}">{n}</a>' for i,n,_ in PASOS)
    enl=''.join(f'<li><a href="{E(u)}" target="_blank" rel="noopener"><strong>{E(t)}</strong><span>{E(x)}</span></a></li>' for t,x,u in d['enlaces'])
    pla=''.join(f'<li><strong>{E(t)}</strong><span>{E(x)}</span><p><a href="{a}" target="_blank" rel="noopener">PDF para rellenar ({peso(a)})</a><a href="{b}" download>Word editable ({peso(b)})</a></p></li>' for t,x,a,b in d.get('plantillas',[]))
    if pla: pla=f'<h3>Para trabajar</h3><ul class="pla">{pla}</ul>'
    if caso: apl=f'<h3>{E(caso.get("titulo","Tres ideas, tres decisiones"))}</h3><p>{E(caso["intro"])}</p>{preguntas(caso["items"],k+"c",max(len(o["t"]) for x in caso["items"] for o in x["o"])<28)}{bitacora(m,d["bitacora"])}'
    else: apl=nota5(m,d)
    n=len(d['quiz']); cu={6:'Seis situaciones',10:'Diez situaciones sobre todo el curso'}[n]
    c=f'''<div class="aula">{lateral(m['slug'])}
<main id="contenido" class="mod" style="--c:{m['color']}">
<header class="cab"><div><p>Módulo {m['n']} · {m['min']} minutos</p><h1>{E(m['titulo'])}</h1><p class="obj">{E(d['objetivo'])}</p></div><img src="img/tramo-{m['n']}.webp" alt="" width="816" height="690"></header>
<nav class="etapas" aria-label="Pasos del módulo">{nav}</nav>
<section id="mira" class="etapa"><h2>Mira</h2>{video(d['video'],m['titulo'],f"img/cartel-{m['n']}.webp")}
<details class="mas"><summary>Leer la transcripción</summary>{''.join(f'<p>{E(x)}</p>' for x in d['guion'])}</details></section>
<section id="comprende" class="etapa"><h2>Comprende</h2><div class="prosa">{''.join(f'<p>{x}</p>' for x in d['sintesis'])}</div>
<p class="aglo"><a href="index.html#glosario">¿Una sigla que no conoces? Abre el glosario interactivo</a></p>
<a class="guia" href="{d['guia'][0]}" target="_blank" rel="noopener"><img src="img/portada-{m['n']}.webp" alt="" width="240" height="311"><span><strong>Guía de autoaprendizaje del Módulo {m['n']}</strong><span>PDF, {d['guia'][1]} ({peso(d['guia'][0])})</span><em>Abrir la guía</em></span></a>{pla}
<h3>En la Comisión Europea</h3><ul class="enl">{enl}</ul></section>
{resumen(m,d)}
<section id="explora" class="etapa"><h2>Explora</h2>{vigencia() if m["n"]!=3 else ""}<h3>¿Te quedaste con lo principal?</h3>{preguntas(d['breves'],k+'v')}{EXPLORA[m['slug']](d)}</section>
<section id="aplica" class="etapa"><h2>Aplica</h2>{apl}</section>
<section id="comprueba" class="etapa"><h2>Comprueba</h2><p>{cu} para poner a prueba tu criterio. Sin tiempo ni nota: puedes repetirlas cuantas veces quieras.</p>{preguntas(d['quiz'],k+'a')}</section>
<section class="fin"><h2>Lo que te llevas</h2><ul>{''.join(f'<li>{E(x)}</li>' for x in d['cierre'])}</ul><div class="pie-q"><button type="button" class="b1 hecho" data-m="{m['slug']}" aria-pressed="false">Marcar el módulo como terminado</button><a class="b2" href="{sig['slug'] if sig else 'cierre'}.html">{f'Ir al Módulo {sig["n"]}' if sig else 'Ir al cierre'}</a></div><p>Después: <strong>{E(sig['titulo']) if sig else 'cierre y recursos del curso'}</strong></p></section>
{cred()}</main></div>'''
    return pagina(f'Módulo {m["n"]}: {m["titulo"]} | Curso Erasmus+ CBHE',d['objetivo'],c,'../../',True,dict(q=q,**{x:d[x] for x in('strands','socios','roles','cadena') if x in d},**({'mapa':dict(grupos=[dict(x,p=dict((c,n) for c,n in x['p'])) for x in A['grupos']],nota=A['nota'])} if m['n']==1 else {}),**({'criterios':A['criterios']} if m['n']==4 else {}),**({'limites':A['strands'],'tasa':A['tasa']} if m['n']==5 else {})),(FA,CU,(f'Módulo {m["n"]}',None)),arch=m['slug']+'.html')

def cierre():
    bib=''
    for m in MODS:
        d=D['detalle'][m['slug']]; g=d['guia'][0]
        li=f'<li><a href="{g}" target="_blank" rel="noopener">Guía del Módulo {m["n"]}</a> PDF, {peso(g)}</li>'+''.join(f'<li>{E(t)}: <a href="{a}" target="_blank" rel="noopener" aria-label="{E(t)}, PDF">PDF</a> y <a href="{b}" download aria-label="{E(t)}, Word">Word</a></li>' for t,_,a,b in d.get('plantillas',[]))+(f'<li><a href="{d["ejemplo"]["pdf"]}" target="_blank" rel="noopener">Nota conceptual de ejemplo, comentada</a> PDF, {peso(d["ejemplo"]["pdf"])}</li>' if 'ejemplo' in d else '')+''.join(f'<li><a href="{E(u)}" target="_blank" rel="noopener">{E(t)}</a></li>' for t,_,u in d['enlaces']+([[A['fuente_eacea'][0],'',A['fuente_eacea'][1]]] if m['n']==4 else []))
        bib+=f'<details class="mas"><summary>Módulo {m["n"]}. {E(m["titulo"])}</summary><ul class="bib">{li}</ul></details>'
    c=f'''<div class="aula">{lateral('cierre')}
<main id="contenido" class="mod" style="--c:#6CC5EE">
<header class="cab"><div><p>Cierre del curso</p><h1>Ya tienes una idea y un siguiente paso</h1><p class="obj">Comprueba cuánto has avanzado, guarda tu bitácora y cuéntanos cómo te fue.</p></div><img src="img/tramo-5.webp" alt="" width="816" height="690"></header>
<section class="etapa" id="salida"><h2>¿Qué cambió desde el principio?</h2><p>Cinco preguntas, una por módulo, como en el diagnóstico inicial. Compara cómo respondes ahora.</p>{preguntas(D['salida'],'sal')}</section>
<section class="etapa" id="mibitacora"><h2>Tu bitácora completa</h2><p>Reúne en un solo archivo las páginas que guardaste en este navegador.</p><div data-w="todo"><div class="pie-q"><button type="button" class="b1" data-a="copiar">Copiar todo</button><button type="button" class="b2" data-a="imprimir">Imprimir o guardar en PDF</button><button type="button" class="b2" data-a="bajar">Descargar (.txt)</button></div><p class="est" role="status" aria-live="polite"></p></div></section>
<section class="etapa" id="encuesta"><h2>¿Cómo te fue?</h2><p>Cuéntanos qué te pareció el curso. Son cinco valoraciones del 1 al 5 y dos preguntas opcionales. No te pedimos el nombre, y tus respuestas se usarán para mejorar el curso.</p><iframe class="tally" data-w="encuesta" data-tally-src="https://tally.so/embed/{D['encuesta']}?alignLeft=1&amp;hideTitle=1&amp;transparentBackground=1&amp;dynamicHeight=1" height="1180" title="Encuesta del curso" loading="lazy"></iframe><p class="nota">¿No se ve la encuesta? <a href="https://tally.so/r/{D['encuesta']}" target="_blank" rel="noopener">Ábrela en otra pestaña</a>.</p></section>
<section class="etapa" id="recursos"><h2>Todos los recursos</h2><p>Guías, plantillas y páginas oficiales del curso.</p>{bib}</section>
{cred(True)}</main></div>'''
    return pagina('Cierre y recursos | Curso Erasmus+ CBHE','Diagnóstico de salida, bitácora, encuesta y recursos del curso Erasmus+ CBHE.',c,'../../',True,dict(q=dict(sal=D['salida']),bit=[dict(m=m['slug'],t=f'Página {m["n"]}. {m["titulo"]}',c=[[k,p] for k,p,*_ in (D['detalle'][m['slug']].get('bitacora') or D['detalle'][m['slug']]['nota'])]) for m in MODS]),(FA,CU,('Cierre',None)),arch='cierre.html')

URL='https://riudicc-uasd.pages.dev/formacion/erasmus-cbhe/'
DESC='Curso abierto y gratuito de autoaprendizaje sobre proyectos Erasmus+ CBHE: cinco módulos con video, guía, actividades y autoevaluación.'
def metadatos(l,arch):
    # Descripción para buscadores y catálogos de recursos educativos (schema.org)
    x=D['acerca'][l]; ini=arch=='index.html'; T=C['titulo'] if ini else x['meta']['t'].split(' | RIUDICC')[0]; de=DESC if ini else x['meta']['d']; sin=lambda a:a.removesuffix('.html')
    j={'@context':'https://schema.org','@type':['Course','LearningResource'],'name':C['titulo'],'alternateName':D['acerca']['en']['titulo'],'description':DESC if l=='es' else x['meta']['d'],'url':URL,'inLanguage':list(IDIOMAS) if len(IDIOMAS)>1 else 'es','version':'1.1','datePublished':'2026-12-27','dateModified':'2026-12-28','license':'https://creativecommons.org/licenses/by/4.0/','isAccessibleForFree':True,'learningResourceType':'Online course','educationalLevel':'Higher education','timeRequired':'PT3H','teaches':x['res_l'],'keywords':['Erasmus+','CBHE','Capacity Building in Higher Education','América Latina y el Caribe'],'author':{'@type':'Person','name':'Suany Rosario','affiliation':{'@type':'CollegeOrUniversity','name':'Universidad Autónoma de Santo Domingo'}},'provider':{'@type':'Organization','name':'RIUDICC-UASD','url':'https://riudicc-uasd.pages.dev/'},'funder':{'@type':'Organization','name':'European Union'},'hasCourseInstance':{'@type':'CourseInstance','courseMode':'online','courseWorkload':'PT3H'}}
    alt='' if arch=='index.html' else ''.join(f'<link rel="alternate" hreflang="{k}" href="{URL}{sin(v["arch"])}">\n' for k,v in D['acerca'].items())
    return f'<link rel="canonical" href="{URL}{"" if ini else sin(arch)}">\n{alt}<meta property="og:title" content="{E(T)}">\n<meta property="og:description" content="{E(de)}">\n<meta property="og:image" content="{URL}img/cartel-0.webp">\n<meta property="og:locale" content="{dict(es="es_ES",en="en_GB",it="it_IT")[l]}">\n<script type="application/ld+json">{json.dumps(j,ensure_ascii=False)}</script>\n'

CITA='Rosario, S. (2026). <cite>Cómo participar en proyectos Erasmus+ CBHE</cite> (versión 1.1) [Curso en línea]. RIUDICC-UASD. https://riudicc-uasd.pages.dev/formacion/erasmus-cbhe/'
def acerca(l):
    # Ficha del curso: datos, diseño, recursos, fuentes, licencia y autoría
    x=D['acerca'][l]; li=lambda z:'<ul>'+''.join(f'<li>{E(t)}</li>' for t in z)+'</ul>'; T=x['th']
    idi=''.join(f'<li><a href="{v["arch"]}" lang="{k}" hreflang="{k}"{" aria-current=page" if k==l else ""}>{n}</a></li>' for (k,v),n in zip(D['acerca'].items(),('Español','English','Italiano')))
    caja=lambda t,c:f'<div class="caja"><h3>{t}</h3>{c}</div>'
    filas=''.join(f'<tr><th scope="row"><b>{n}. {E(m)}</b>{E(r)}</th><td data-t="{T[1]}"><span class="dur">{M["min"]} min</span></td><td data-t="{T[2]}">{E(a)}</td><td data-t="{T[3]}">{E(b)}</td></tr>' for n,(m,r,(a,b),M) in enumerate(zip(x['mod_l'],x['res_l'],x['coh']['f'],MODS),1))
    c=f'''<main id="contenido" class="acerca"><div class="lim">
<ul class="idi">{idi}</ul>
<section class="tar pres"><p class="ceja">{x['ceja']}</p><h1>{E(x['titulo'])}</h1><p class="ent">{E(x['ent'])}</p>
<dl class="dat">{''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a,b in x['dat'])}</dl>
<p class="acc"><a class="b1" href="index.html">{x['ir']}</a><button type="button" class="b2" data-imp>{x['imp']}</button></p></section>
<section class="tar"><h2>{x['dis']}</h2><p>{x['dis_p']}</p><ol class="sec5">{''.join(f'<li><small>{x["paso"]} {n}</small><strong>{a}</strong><span>{b}</span></li>' for n,(a,b) in enumerate(x['pas'],1))}</ol>
<table class="coh" aria-label="{E(x['res'])}"><thead><tr>{''.join(f'<th scope="col">{t}</th>' for t in T)}</tr></thead><tbody>{filas}</tbody></table></section>
<section class="tar"><h2>{x['rec']}</h2><div class="par">{''.join(caja(a,li(b)) for a,b in x['rc'])}</div></section>
<section class="tar"><h2>{x['fa']}</h2><p>{x['bl'][1][1]}</p><p>{x['act_p'][0]}</p><div class="par">{caja(x['cambia'],li(x['cambia_l']))}{caja(x['dura'],li(x['dura_l']))}</div><p class="ojo">{E(x['act_f'])}</p></section>
<section class="tar"><h2>{x['lic']}</h2><div class="caja lic"><p>{x['lic_p']}</p></div><div class="par">{caja(x['priv'][0],f"<p>{x['priv'][1]}</p>")}{caja(x['ver'][0],f'<p>{x["ver"][1]}</p><p><a href="mailto:srosario64@uasd.edu.do">srosario64@uasd.edu.do</a></p>')}</div>
<div class="caja"><h3>{x['cit']}</h3><p class="cita">{CITA}</p><p class="acc"><button type="button" class="b2" data-cop="{x['copd']}">{x['cop']}</button><span class="est" role="status" aria-live="polite"></span></p></div></section>
<section class="tar"><h2>{x['autora']['h']}</h2><p>{x['autora']['p']}</p>{li(x['autora']['li'])}<p>{x['autora']['z']}</p><p>{x['bl'][0][1]}</p></section>{f'<p class="nota">{x["nota"]}</p>' if x['nota'] else ''}</div>
<script>(function(m){{m.querySelector('[data-imp]').onclick=function(){{print()}};var b=m.querySelector('[data-cop]');b.onclick=function(){{var c=m.querySelector('.cita'),e=m.querySelector('.est'),ok=function(){{e.textContent=b.dataset.cop}},s=function(){{var r=document.createRange();r.selectNodeContents(c);getSelection().removeAllRanges();getSelection().addRange(r);try{{if(document.execCommand('copy'))ok()}}catch(x){{}}}};navigator.clipboard?navigator.clipboard.writeText(c.textContent).then(ok,s):s()}}}})(document.currentScript.parentNode)</script></main>'''
    return pagina(x['meta']['t'],x['meta']['d'],c,'../../',False,None,(FA,CU,(x['mi'],None)),l,metadatos(l,x['arch']),{k:v['arch'] for k,v in D['acerca'].items()})

def catalogo():
    c=f'''<main id="contenido" class="inicio"><section class="lim sec"><h1>Formación abierta</h1><p class="ent">Cursos gratuitos de RIUDICC-UASD para aprender a tu ritmo, sin registro.</p>
<a class="curso" href="erasmus-cbhe/index.html"><img src="erasmus-cbhe/img/cartel-0.webp" alt="" width="1280" height="720"><span><strong>{E(C['titulo'])}</strong><span>Curso {EN_ES}. Cinco módulos para pasar de una idea a una nota conceptual CBHE.</span><em>Ver el curso</em></span></a><p id="idiomaNota" hidden></p></section></main>
<script>document.addEventListener('idioma',function(){{var l=document.documentElement.lang,a=document.querySelector('a.curso');a.href='erasmus-cbhe/'+(({{en:'en/',it:'it/'}})[l]||'')+'index.html'}})</script>'''
    return pagina('Formación abierta | RIUDICC-UASD','Cursos abiertos y gratuitos de RIUDICC-UASD.',c,'../',False,None,(('Formación abierta',None),)).replace('<div class="ajustes">','<div class="ajustes">'+re.search(r'<div class="idioma" id="idiomas">.*?</select></div>',PORTAL,re.S)[0],1).replace('</body>','<script src="../js/idioma.js" data-mas="idiomas-paginas.js"></script>\n</body>')

if __name__=='__main__':
    (RAIZ/'formacion'/'index.html').write_text(catalogo(),encoding='utf-8')
    (CURSO/'index.html').write_text(inicio(),encoding='utf-8')
    for m in MODS:
        if m['listo']: (CURSO/f'{m["slug"]}.html').write_text(modulo(m),encoding='utf-8')
    (CURSO/'cierre.html').write_text(cierre(),encoding='utf-8')
    for l,x in D['acerca'].items(): (CURSO/x['arch']).write_text(acerca(l) if l=='es' else traducir.marco(acerca(l),l,IDIOMAS),encoding='utf-8')
    for l in IDIOMAS:
        if l!='es': traducir.escribe(l)
    print('Páginas generadas:',6+sum(m['listo'] for m in MODS))
