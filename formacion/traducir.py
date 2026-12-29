#!/usr/bin/env python3
"""Crea las páginas del curso en otros idiomas a partir de las páginas en español.
construir.py ya lo ejecuta. Por separado:  python3 formacion/traducir.py en
Las traducciones están en erasmus-cbhe/datos/<idioma>.json: {"texto en español": "traducción"}.
Si un texto en español cambia, el programa avisa de que falta su traducción y lo deja en español."""
import json,re,sys
from pathlib import Path
from bs4 import BeautifulSoup,NavigableString,Tag,Comment
RAIZ=Path(__file__).resolve().parent.parent; CURSO=RAIZ/'formacion'/'erasmus-cbhe'
PORTAL='https://riudicc-uasd.pages.dev/'; URL=PORTAL+'formacion/erasmus-cbhe/'
PAG=['index','modulo-1','modulo-2','modulo-3','modulo-4','modulo-5','cierre']
ATR=['aria-label','alt','title','placeholder']; FUERA={'script','style','svg'}
NOSON={'id','slug','z','c','col','cierre','d','m','w'}   # claves de datos que no son texto
hay=lambda t:bool(re.search(r'[A-Za-zÀ-ÿ]{2}',t)); lim=lambda t:re.sub(r'\s+',' ',t).strip()

class Dic:
    def __init__(s,d): s.d=d; s.falta={}; s.reglas=[]; s.usa=set()
    def __call__(s,t,donde=''):
        k=lim(t)
        if not hay(k) or k in('ES','EN','IT'): return t
        s.usa.add(k)
        if k in s.d: return s.d[k]
        for a,b in s.reglas:
            if re.fullmatch(a,k): return re.sub(a,b,k)
        s.falta.setdefault(k,donde); return t

def segmento(e,T,p):
    for x in list(e.children):
        if isinstance(x,Comment): x.extract()
    dirt=[x for x in e.children if type(x) is NavigableString and lim(x)]
    if dirt:
        hijos=[x for x in e.children if isinstance(x,Tag)]
        if any(lim(h.get_text()) and h.name not in('small','svg') for h in hijos) and all(h.name in('a','b','strong','i','em','cite','span','br','code') for h in hijos):
            t=T(e.decode_contents(),p); n=BeautifulSoup(t,'html.parser')
            e.clear(); [e.append(y) for y in list(n.contents)]; return
        for x in dirt:
            a=re.match(r'\s*',x)[0]; z=re.search(r'\s*$',x)[0]; x.replace_with(NavigableString(a+T(str(x),p)+z))
    for h in list(e.children):
        if isinstance(h,Tag) and h.name not in FUERA: segmento(h,T,p)

def datos(x,T,p,k=''):
    if isinstance(x,dict): return {(T(a,p) if k=='glosario' else a):datos(b,T,p,a) for a,b in x.items()}
    if isinstance(x,list): return [datos(b,T,p,k) for b in x]
    return T(x,p) if isinstance(x,str) and k not in NOSON else x

MIN=[(r'Módulo (\d) · (\d+) minutos',r'Module \1 · \2 minutes'),(r'Módulo (\d) · (\d+) min',r'Module \1 · \2 min'),(r'Video, ([\d:]+) min, Módulo (\d)',r'Video, \1 min, Module \2'),(r'Resumen, Módulo (\d)',r'Summary, Module \1'),(r'Módulo (\d)',r'Module \1'),(r'Video, ([\d:]+) min',r'Video, \1 min'),(r'([\d:]+) min',r'\1 min')]
def carga(l):
    d=json.loads((CURSO/'datos'/f'{l}.json').read_text(encoding='utf-8')); T=Dic(d)
    T.reglas=MIN if l=='en' else [(a,b.replace('Module','Modulo').replace('Summary','Riassunto').replace('minutes','minuti')) for a,b in MIN]
    return T

def atributos(b,T,n):
    for e in b.find_all(True):
        for a in ATR:
            if e.has_attr(a) and e[a]: e[a]=T(e[a],n)
        if e.name=='button' and e.has_attr('data-t'): e['data-t']=T(e['data-t'],n)

def emblema(s,l):
    for i in s.select('img[src*="ue-cofinanciado-es"]'):
        i['src']=i['src'].replace('ue-cofinanciado-es',dict(en='ue-cofinanciado',it='ue-cofinanciado-it')[l]); i['width'],i['height']=dict(en=(761,151),it=(853,151))[l]

def portada(s,l,pre):   # la portada del portal se abre en el mismo idioma
    for a in s.select('.topbar a[href],.migas a[href]'):
        if a['href'].startswith(pre+'index.html'): a['href']=a['href'].replace('index.html','index.html?lang='+l,1)

def marco(h,l,idiomas=()):
    """Traduce cabecera, ruta y pie de una página cuyo contenido ya está en otro idioma."""
    T=carga(l); s=BeautifulSoup(h,'html.parser'); m=s.main; hueco=s.new_tag('hr'); m.replace_with(hueco)
    segmento(s.body,T,'marco'); atributos(s.body,T,'marco'); emblema(s,l); portada(s,l,'../../'); hueco.replace_with(m)
    if l in idiomas:
        for a in s.select('a[href="index.html"]'): a['href']=f'{l}/index.html'
    if T.falta: print(l,'faltan en el marco:',list(T.falta))
    return str(s)
def pagina(n,T,l):
    s=BeautifulSoup((CURSO/f'{n}.html').read_text(encoding='utf-8'),'html.parser')
    s.html['lang']=l
    for x in s.select('[data-solo]'):
        if x['data-solo']!=l: x.decompose()
    s.title.string=T(s.title.string,n)
    for m in s.select('meta[name=description],meta[property="og:title"],meta[property="og:description"]'): m['content']=T(m['content'],n)
    segmento(s.body,T,n)
    for e in s.body.find_all(True):
        for a in ATR:
            if e.has_attr(a) and e[a]: e[a]=T(e[a],n)
        if e.name=='button' and e.has_attr('data-t'): e['data-t']=T(e['data-t'],n)
    for t in s.body.select('svg text,svg title'):
        if t.string: t.string=T(t.string,n)
    j=s.select_one('script.datos')
    if j: j.string=json.dumps(datos(json.loads(j.string),T,n),ensure_ascii=False).replace('<','\\u003c')
    return s

AVISO=dict(en='Video narrated in Spanish, with English subtitles.',it='Video narrato in spagnolo, con sottotitoli in italiano.')
NOTA=dict(en='Translated from Spanish with AI assistance.',it='Tradotto dallo spagnolo con l’aiuto dell’IA.')
FICHA=dict(en='about.html',it='informazioni.html')
def escribe(l):
    """Crea <idioma>/index.html, modulo-1.html… con las rutas y los metadatos de cada idioma."""
    T=carga(l); O=CURSO/l; O.mkdir(exist_ok=True); suyas={f'{n}.html' for n in PAG}
    for n in PAG:
        s=pagina(n,T,l); emblema(s,l)
        for a in s.select('a[href="acerca.html"]'): a['href']=FICHA[l]
        for e in s.find_all(True):
            for k in('src','href','poster'):
                v=e.get(k)
                if not v or re.match(r'https?:|mailto:|#|/|data:',v): continue
                if v.split('#')[0] in suyas and e.name=='a' : continue
                e[k]='../'+v
        # Guías y plantillas: las páginas en otros idiomas usan la versión en inglés (el PIF ya es bilingüe)
        for a in s.select('a[href^="../materiales/"]'):
            v=a['href'].split('/')[-1]; f=CURSO/'materiales'/'en'/v
            if f.exists():
                a['href']='../materiales/en/'+v; b=f.stat().st_size; q=f'{b/1048576:.1f} MB' if b>1e6 else f'{b/1024:.0f} KB'
                x=[y for y in a.find_all(string=re.compile(r'\d (KB|MB)'))] or ([a.next_sibling] if isinstance(a.next_sibling,NavigableString) and re.search(r'\d (KB|MB)',a.next_sibling) else [])
                for y in x: y.replace_with(NavigableString(re.sub(r'[\d.]+ (KB|MB)',q,str(y))))
        portada(s,l,'../../../')
        for t in s.select('video track'):   # subtítulos activos en el idioma de la página
            t.attrs.pop('default',None)
            if t['srclang']==l: t['default']=''
        for o in s.select('.idioma option'):
            v=o['value']
            if o['lang']==l: o['selected']=''; o['value']=f'{n}.html'
            else:
                o.attrs.pop('selected',None); o['value']=('../' if o['lang']=='es' else f"../{o['lang']}/")+f'{n}.html'
        f=s.select_one('script[src$="js/formacion.js"]')
        if f: t=s.new_tag('script',src=f['src'].replace('formacion.js',f'formacion-{l}.js')); f.insert_before(t)
        for v in s.select('main .video')[:1]:
            q=s.new_tag('p',**{'class':'aviso'}); q.string=AVISO[l]; v.insert_after(q)
        q=s.new_tag('p'); q.string=NOTA[l]; s.select_one('.cred').append(q)
        cab(s,n,l)
        (O/f'{n}.html').write_text(str(s),encoding='utf-8')
    if T.falta: print(l,'faltan',len(T.falta),list(T.falta.items())[:40])

def cab(s,n,l):
    d=URL+f'{l}/'+('' if n=='index' else n)
    s.select_one('link[rel=canonical]')['href']=d
    m=s.select_one('meta[property="og:locale"]')
    if m: m['content']=dict(en='en_GB',it='it_IT')[l]
    j=s.select_one('script[type="application/ld+json"]')
    if j:
        x=json.loads(j.string); x['name'],x['alternateName']=s.select_one('meta[property="og:title"]')['content'],x['name']
        x.update(description=s.select_one('meta[name=description]')['content'],url=URL+f'{l}/',inLanguage=l); j.string=json.dumps(x,ensure_ascii=False)
if __name__=='__main__':
    for l in sys.argv[1:]: escribe(l)
