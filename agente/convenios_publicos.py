"""Genera data/convenios-publico.js (portal) a partir de interno/convenios.js (panel RI).

El portal solo recibe cifras agregadas: totales, convenios por año, por país y por tipo.
No incluye nombres de instituciones, números de resolución, sesiones ni páginas de las actas.
Uso:  python3 agente/convenios_publicos.py
Ejecutarlo cada vez que se actualice interno/convenios.js con actas nuevas.
"""
import json, re, pathlib
from collections import Counter

RAIZ = pathlib.Path(__file__).resolve().parent.parent
src = (RAIZ / "interno" / "convenios.js").read_text(encoding="utf8")
C = json.loads(re.search(r"window\.CONVENIOS\s*=\s*(\[.*\])\s*;?\s*$", src, re.S).group(1))

MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
         "septiembre", "octubre", "noviembre", "diciembre"]
ultima = max(c["fecha"] for c in C)
corte = f"{MESES[int(ultima[5:7]) - 1]} de {ultima[:4]}"
anios = sorted({c["anio"] for c in C})

NO_PAIS = {"Organismo internacional", "Unión Europea", "Por identificar"}
intl = [c for c in C if c["ambito"] == "Internacional"]
def etiqueta(p):
    return "Organismos internacionales y UE" if p in ("Organismo internacional", "Unión Europea") else p
por_pais = Counter(etiqueta(c["pais"]) for c in intl if c["pais"] != "Por identificar")

datos = {
    "corte": corte,
    "desde": anios[0],
    "hasta": anios[-1],
    "total": len(C),
    "internacionales": len(intl),
    "nacionales": sum(c["ambito"] == "Nacional" for c in C),
    "paises": len({c["pais"] for c in intl} - NO_PAIS),
    "porAnio": [{"anio": a,
                 "internacional": sum(c["anio"] == a and c["ambito"] == "Internacional" for c in C),
                 "nacional": sum(c["anio"] == a and c["ambito"] == "Nacional" for c in C),
                 "otros": sum(c["anio"] == a and c["ambito"] not in ("Internacional", "Nacional") for c in C)}
                for a in anios],
    "porPais": [{"k": k, "n": n} for k, n in sorted(por_pais.items(), key=lambda x: (-x[1], x[0]))],
    "porTipo": [{"k": k, "n": n} for k, n in Counter(c["tipo"] for c in C).most_common()],
}
hdr = ("/* Convenios de la UASD · versión pública para el observatorio (solo cifras agregadas).\n"
       "   Generado con agente/convenios_publicos.py desde interno/convenios.js. No editar a mano. */\n")
(RAIZ / "data" / "convenios-publico.js").write_text(
    hdr + "window.CONVENIOS_PUB = " + json.dumps(datos, ensure_ascii=False, indent=1) + ";\n", encoding="utf8")
print(f"Corte: {corte} · {datos['total']} convenios · {datos['internacionales']} internacionales en {datos['paises']} países")
