#!/usr/bin/env python3
"""Genera las páginas de «Formación abierta» a partir de datos/contenidos_modulos.json.
Uso, desde la raíz del repositorio:  python3 formacion/construir.py
La cabecera y el pie se toman de index.html para que siempre coincidan con el portal."""
import json,re,sys,html
from pathlib import Path
RAIZ=Path(__file__).resolve().parent.parent; CURSO=RAIZ/'formacion'/'erasmus-cbhe'
D=json.loads((CURSO/'datos'/'contenidos_modulos.json').read_text(encoding='utf-8'))
E=html.escape
PORTAL=(RAIZ/'index.html').read_text(encoding='utf-8')
MODS=D['modulos']; C=D['curso']

def partes(pre):
    def rutas(s): return re.sub(r'(src|href)="(?!https?:|mailto:|#|/|\.\.)([^"]+)"',lambda m:f'{m[1]}="{pre}{m[2]}"',s)
    franja=rutas(re.search(r'<div class="uasd-band">.*?</div>\s*</div>',PORTAL,re.S)[0])
    pie=rutas(re.search(r'<footer class="site">.*?</footer>',PORTAL,re.S)[0])
    pie=pie.replace('<span data-correo></span>','<a href="mailto:srosario64@uasd.edu.do">srosario64@uasd.edu.do</a>').replace(' · Actualizado: <span id="actualizado"></span>','')
    menu=f'''<header class="topbar"><div class="in"><a class="brand brand-txt" href="{pre}index.html"><b>RIUDICC</b><span>UASD</span></a>
<nav class="nav" aria-label="Secciones del portal"><a href="{pre}index.html#riudicc">Qué es RIUDICC</a><a href="{pre}tablon.html">Convocatorias</a><a class="on" href="{pre}formacion/index.html">Formación abierta</a><a href="{pre}index.html#contacto">Contacto</a><a href="{pre}index.html#observatorio" class="cta">Observatorio</a></nav></div></header>'''
    return franja,menu,pie

def pagina(titulo,desc,cuerpo,pre,js=True,datos=None):
    f,m,p=partes(pre)
    dj=f'<script type="application/json" id="datos">{json.dumps(datos,ensure_ascii=False).replace("<","\\u003c")}</script>' if datos else ''
    return f'''<!doctype html>
<html lang="es" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(titulo)}</title>
<meta name="description" content="{E(desc)}">
<link rel="icon" type="image/png" href="{pre}img/uasd-escudo.png">
<link rel="stylesheet" href="{pre}css/estilos.css">
<link rel="stylesheet" href="{pre}css/sobrio.css">
<link rel="stylesheet" href="{pre}css/formacion.css">
</head>
<body class="fa">
<a class="saltar" href="#contenido">Saltar al contenido</a>
{f}
{m}
{cuerpo}
{p}
{dj}{f'<script src="{pre}js/formacion.js"></script>' if js else ''}
</body>
</html>
'''

def video(v,titulo,cartel):
    # Reproductor propio: el video se sirve desde el portal, sin YouTube. Máximo 25 MB por archivo (Cloudflare Pages).
    f=CURSO/v['mp4']
    if not f.exists(): FALTAN.append(v['mp4'])
    elif f.stat().st_size>25*1048576: sys.exit(f"{v['mp4']} pasa de 25 MB: comprímelo antes de publicar.")
    return f'''<div class="video"><video src="{v['mp4']}" poster="{cartel}" controls controlslist="nodownload" playsinline preload="none" aria-label="Video: {E(titulo)}"></video><button type="button" class="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg><span>Reproducir video <small>{v['dur']} min</small></span></button></div>'''
FALTAN=[]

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
        dentro=f'''<img src="img/tramo-{m['n']}.webp" alt="" width="816" height="690"><span class="tx"><small>Módulo {m['n']} · {m['min']} min</small><strong>{E(m['titulo'])}</strong><span>Te llevas: {E(m['llevas'][0].lower()+m['llevas'][1:])}.</span></span>'''
        s+='<li>'+(f'<a href="{m["slug"]}.html">{dentro}</a>' if m['listo'] else f'<div class="montaje">{dentro}</div>')+'</li>'
    return f'<ol class="ruta">{s}</ol>'

PASOS=[('mira','Mira','Un video de unos tres minutos y tres preguntas para confirmar lo principal.'),('comprende','Comprende','Una síntesis, la guía en PDF y enlaces de la Comisión Europea.'),('explora','Explora','Una infografía que cambia con lo que eliges.'),('aplica','Aplica','Un caso para decidir y una página de tu bitácora.'),('comprueba','Comprueba','Una autoevaluación con explicación en cada respuesta.')]

CRED='''<section class="cred" id="creditos"><h2>Créditos</h2><p>Coordinación editorial, diseño académico, desarrollo y presentación: <strong>Suany Rosario</strong>, RIUDICC-UASD. Su imagen y su voz se recrearon digitalmente con HeyGen. ChatGPT, Claude y Gemini asistieron en la elaboración del curso.</p>
<p>Es una propuesta de formación abierta de RIUDICC-UASD, basada en fuentes oficiales de acceso público y con casos ficticios. No otorga certificado ni garantiza financiación. Para participar en una convocatoria rigen la Guía del programa y los documentos oficiales vigentes.</p>
<p>Comentarios y sugerencias: <a href="mailto:srosario64@uasd.edu.do">srosario64@uasd.edu.do</a></p></section>'''

def inicio():
    tot=sum(m['min'] for m in MODS); pri=next(m for m in MODS if m['listo'])
    pasos=''.join(f'<li><strong>{n}</strong><span>{t}</span></li>' for _,n,t in PASOS)
    glo=''.join(f'<div><dt>{E(a)}</dt><dd>{E(b)}</dd></div>' for a,b in D['glosario'])
    c=f'''<main id="contenido" class="inicio">
<section class="hero-c"><div class="lim"><div><p class="miga"><a href="../index.html">Formación abierta</a></p><h1>{E(C['titulo'])}</h1>
<p class="ent">Aprende a encontrar socios, preparar a tu universidad y escribir tu primera nota conceptual para CBHE, la acción de Erasmus+ que fortalece universidades.</p>
<p class="datos">Cinco módulos · {tot} minutos en total · gratis, sin registro y a tu ritmo</p>
<p class="acc"><a class="b1" href="{pri['slug']}.html">Comenzar el Módulo {pri['n']}</a><a class="b2" href="#diagnostico">Ver qué sé ya</a></p></div>
<div>{video(C['bienvenida'],'Bienvenida al curso','img/cartel-0.webp')}</div></div></section>
<section class="tramo" aria-labelledby="hRuta"><h2 id="hRuta" class="sr-only">Los cinco módulos</h2>{ruta()}</section>
<section class="lim sec"><h2>Cada módulo sigue el mismo camino</h2><ol class="pasos">{pasos}</ol><p class="nota">Puedes saltarte pasos, repetirlos o usar solo la guía. Nada se califica ni se envía.</p></section>
<section class="franja" id="diagnostico"><div class="lim sec"><h2>Antes de empezar: ¿qué sabes ya?</h2><p class="ent2">Cinco preguntas voluntarias, una por módulo. Te dicen por dónde empezar y, al final del curso, te servirán para comparar.</p><details class="mas"><summary>Responder las cinco preguntas</summary>{preguntas(D['diagnostico'],'dx')}</details></div></section>
<section class="lim sec dos"><div><h2>Para quién es</h2><p>Docentes, investigadores y personal de gestión de universidades de América Latina y el Caribe que quieren participar en un proyecto Erasmus+ y no saben por dónde empezar. No hace falta experiencia previa.</p></div><div><h2>Qué necesitas</h2><p>Un navegador y una idea, aunque sea pequeña. Si aún no la tienes, puedes trabajar con el caso ficticio de la Universidad Horizonte del Caribe. No escribas datos personales, bancarios ni confidenciales.</p></div></section>
<section class="lim sec" id="glosario"><h2>Siglas y términos</h2><dl class="glo">{glo}</dl></section>
<div class="lim">{CRED}</div>
</main>'''
    return pagina(C['titulo']+' | RIUDICC-UASD','Curso abierto y gratuito de autoaprendizaje sobre proyectos Erasmus+ CBHE: cinco módulos con video, guía, actividades y autoevaluación.',c,'../../',True,dict(q=dict(dx=D['diagnostico'])))

def lateral(act):
    li=''.join(f'<li class="{"act" if m["slug"]==act else ""}" data-mod="{m["slug"]}" style="--c:{m["color"]}">'+(f'<a href="{m["slug"]}.html"{" aria-current=page" if m["slug"]==act else ""}>' if m['listo'] else '<span class="montaje">')+f'<i>{m["n"]}</i><span>{E(m["corto"])}<small>{m["min"]} min</small></span>'+('</a>' if m['listo'] else '</span>')+'</li>' for m in MODS)
    return f'''<aside class="lat"><button type="button" class="abre" aria-expanded="false" aria-controls="menuCurso">Módulos del curso</button><nav id="menuCurso" aria-label="Módulos del curso"><a class="vuelve" href="index.html">{E(C['titulo'])}</a><ol>{li}</ol><a class="vuelve" href="index.html#glosario">Siglas y términos</a></nav></aside>'''

def aros(st):
    # tres arcos concéntricos: el cambio crece del equipo al sistema
    s=''
    for t in reversed(st):
        r={1:92,2:172,3:252}[t['n']]
        s+=f'<path class="aro" data-n="{t["n"]}" d="M{300-r} 290a{r} {r} 0 0 1 {2*r} 0z" fill="{t["col"]}"/>'
    s+=''.join(f'<text x="300" y="{y}" text-anchor="middle">{x}</text>' for y,x in((74,'El sistema de un país'),(156,'La institución'),(246,'Equipos que'),(270,'empiezan')))
    return f'<svg class="aros" viewBox="0 0 600 300" role="img" aria-label="Tres arcos, uno dentro de otro: el Strand 1 llega a equipos que empiezan, el Strand 2 a la institución y el Strand 3 al sistema de un país.">{s}<path d="M20 291H580" stroke="#29235B" stroke-width="4" stroke-linecap="round"/><g id="globoAro"><image href="img/globo.svg" x="-28" y="-70" width="56" height="70"/></g></svg>'

def explora_1(d):
    st=d['strands']
    bt=''.join(f'<button type="button" data-n="{t["n"]}" aria-pressed="false" style="--c:{t["col"]}"><b>Strand {t["n"]}</b>{E(t["nom"])}</button>' for t in st)
    filas=[('Qué busca','busca'),('Hasta dónde llega','alcance'),('Quién interviene','quien'),('Pregunta para decidir','preg'),('Ejemplo ficticio','ej')]
    tab='<table><caption class="sr-only">Comparación de las tres líneas de CBHE</caption><thead><tr><td></td>'+''.join(f'<th scope="col">Strand {t["n"]}. {E(t["nom"])}</th>' for t in st)+'</tr></thead><tbody>'+''.join(f'<tr><th scope="row">{a}</th>'+''.join(f'<td>{E(t[k])}</td>' for t in st)+'</tr>' for a,k in filas)+'</tbody></table>'
    return f'''<h3>¿Hasta dónde llega el cambio?</h3><p>Elige una línea y mira cómo crece su alcance.</p>
<div class="comp" id="comparador"><div class="bts" role="group" aria-label="Líneas de CBHE">{bt}</div>{aros(st)}<div class="ficha-s" aria-live="polite"></div></div>
<details class="mas"><summary>Comparar las tres líneas en una tabla</summary><div class="desl" tabindex="0" role="region" aria-label="Tabla comparativa">{tab}</div></details>
<p class="aviso">Esta comparación sirve para orientarte. Antes de decidir, comprueba las condiciones en la Guía vigente.</p>'''
EXPLORA={'modulo-1':explora_1}

def bitacora(m,campos):
    s=''
    for k,p,a,f in campos:
        i=f'b{m["n"]}-{k}'
        s+=f'<div class="cam"><label for="{i}">{E(p)}</label>'
        if isinstance(a,list): s+=f'<select id="{i}" data-b="{k}"><option value="">Elige una opción</option>'+''.join(f'<option>{E(x)}</option>' for x in a)+'</select>'
        else: s+=f'<p class="ayu" id="{i}-a">{E(a)}</p><textarea id="{i}" data-b="{k}" rows="{f}" aria-describedby="{i}-a"></textarea>'
        s+=(f'<p class="pista" id="{i}-p" role="status" aria-live="polite"></p>' if k=='necesidad' else '')+'</div>'
    return f'''<section class="bit" id="bitacora" data-m="{m['slug']}" aria-labelledby="hBit"><div class="bit-t"><h3 id="hBit">Tu bitácora, página {m['n']} de 5</h3><p>Al final del curso, tus cinco páginas se convierten en el borrador de una nota conceptual.</p></div>
<form>{s}<label class="che"><input type="checkbox" id="guardaBit"><span>Guardar en este navegador <small>Tus respuestas no salen de tu dispositivo. Se pierden si borras los datos del navegador.</small></span></label>
<div class="pie-q"><button type="button" class="b1" data-a="copiar">Copiar mi página</button><button type="button" class="b2" data-a="bajar">Descargar (.txt)</button><button type="button" class="b3" data-a="borrar">Borrar</button></div><p class="est" role="status" aria-live="polite"></p></form></section>'''

def modulo(m):
    d=D['detalle'][m['slug']]; q=dict(v=d['breves'],c=d['caso']['items'],a=d['quiz'])
    sig=next((x for x in MODS if x['n']==m['n']+1),None)
    nav=''.join(f'<a href="#{i}">{n}</a>' for i,n,_ in PASOS)
    enl=''.join(f'<li><a href="{E(u)}" target="_blank" rel="noopener"><strong>{E(t)}</strong><span>{E(x)}</span></a></li>' for t,x,u in d['enlaces'])
    c=f'''<div class="aula">{lateral(m['slug'])}
<main id="contenido" class="mod" style="--c:{m['color']}">
<header class="cab"><div><p>Módulo {m['n']} · {m['min']} minutos</p><h1>{E(m['titulo'])}</h1><p class="obj">{E(d['objetivo'])}</p></div><img src="img/tramo-{m['n']}.webp" alt="" width="816" height="690"></header>
<nav class="etapas" aria-label="Pasos del módulo">{nav}</nav>
<section id="mira" class="etapa"><h2>Mira</h2>{video(d['video'],m['titulo'],f"img/cartel-{m['n']}.webp")}
<details class="mas"><summary>Leer la transcripción</summary>{''.join(f'<p>{E(x)}</p>' for x in d['guion'])}</details>
<h3>¿Te quedaste con lo principal?</h3>{preguntas(d['breves'],'v')}</section>
<section id="comprende" class="etapa"><h2>Comprende</h2><div class="prosa">{''.join(f'<p>{x}</p>' for x in d['sintesis'])}</div>
<a class="guia" href="{d['guia'][0]}" target="_blank" rel="noopener"><img src="img/portada-{m['n']}.webp" alt="" width="240" height="311"><span><strong>Guía de autoaprendizaje del Módulo {m['n']}</strong><span>PDF, {d['guia'][1]} ({peso(d['guia'][0])})</span><em>Abrir la guía</em></span></a>
<h3>En la Comisión Europea</h3><ul class="enl">{enl}</ul></section>
<section id="explora" class="etapa"><h2>Explora</h2>{EXPLORA[m['slug']](d)}</section>
<section id="aplica" class="etapa"><h2>Aplica</h2><h3>Tres ideas, tres decisiones</h3><p>{E(d['caso']['intro'])}</p>{preguntas(d['caso']['items'],'c',True)}{bitacora(m,d['bitacora'])}</section>
<section id="comprueba" class="etapa"><h2>Comprueba</h2><p>Seis situaciones para poner a prueba tu criterio. Sin tiempo ni nota: puedes repetirlas cuantas veces quieras.</p>{preguntas(d['quiz'],'a')}</section>
<section class="fin"><h2>Lo que te llevas</h2><ul>{''.join(f'<li>{E(x)}</li>' for x in d['cierre'])}</ul><div class="pie-q"><button type="button" class="b1" id="hecho" data-m="{m['slug']}" aria-pressed="false">Marcar el módulo como terminado</button>{f'<a class="b2" href="{sig["slug"]}.html">Ir al Módulo {sig["n"]}</a>' if sig and sig['listo'] else ''}</div>{f'<p>Después: <strong>{E(sig["titulo"])}</strong></p>' if sig else ''}</section>
{CRED}</main></div>'''
    return pagina(f'Módulo {m["n"]}: {m["titulo"]}',d['objetivo'],c,'../../',True,dict(q=q,strands=d.get('strands')))

def catalogo():
    c=f'''<main id="contenido" class="inicio"><section class="lim sec"><h1>Formación abierta</h1><p class="ent">Cursos gratuitos de RIUDICC-UASD para aprender a tu ritmo, sin registro.</p>
<a class="curso" href="erasmus-cbhe/index.html"><img src="erasmus-cbhe/img/cartel-0.webp" alt="" width="1280" height="720"><span><strong>{E(C['titulo'])}</strong><span>Cinco módulos y {sum(m['min'] for m in MODS)} minutos para pasar de una idea a una nota conceptual CBHE.</span><em>Ver el curso</em></span></a></section></main>'''
    return pagina('Formación abierta | RIUDICC-UASD','Cursos abiertos y gratuitos de RIUDICC-UASD.',c,'../',False)

if __name__=='__main__':
    (RAIZ/'formacion'/'index.html').write_text(catalogo(),encoding='utf-8')
    (CURSO/'index.html').write_text(inicio(),encoding='utf-8')
    for m in MODS:
        if m['listo']: (CURSO/f'{m["slug"]}.html').write_text(modulo(m),encoding='utf-8')
    if FALTAN: print('No publicar todavía. Faltan videos:',', '.join(FALTAN))
    print('Páginas generadas:',2+sum(m['listo'] for m in MODS))
