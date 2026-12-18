/* Calendario de becas anuales (portal RIUDICC · UASD)
   Programas que abren cada año y a los que pueden postular personas de la República Dominicana.
   - "meses": meses en que la convocatoria suele estar abierta (1 = enero ... 12 = diciembre).
     Déjalo vacío [] si el calendario varía demasiado.
   - "cuando": fechas del último ciclo, tal como las publicó la fuente oficial.
   - "preparar": lo que conviene tener listo antes de que abra.
   - "enlace": página oficial (debe empezar por https://).
   Revisa las fechas cada vez que el programa publique su nueva convocatoria y actualiza "revisado".
   Lo que va después del signo igual y antes del ";" final es JSON válido. */
window.CALENDARIO={
 "revisado": "2026-12-17",
 "programas": [
  {
   "id": "mescyt-internacionales",
   "titulo": "Becas Internacionales del MESCyT",
   "entidad": "Ministerio de Educación Superior, Ciencia y Tecnología (MESCyT)",
   "destino": "Varios países",
   "nivel": "Grado y postgrado",
   "meses": [
    1,
    2
   ],
   "cuando": "En 2026 estuvo abierta del 30 de enero al 19 de febrero, con unas 1,800 becas de postgrado en el extranjero.",
   "preparar": "Índice mínimo de 80/100 o 3/4, récord de notas y título, cédula y pasaporte, currículum de 2 páginas, carta de propósitos y certificado de idioma si el programa no es en español.",
   "enlace": "https://mescyt.gob.do/becas/internacionales/"
  },
  {
   "id": "fundacion-carolina",
   "titulo": "Becas de la Fundación Carolina",
   "entidad": "Fundación Carolina (España)",
   "destino": "España",
   "nivel": "Postgrado, doctorado y estancias",
   "meses": [
    1,
    2,
    3,
    4
   ],
   "cuando": "En 2026 abrió el 12 de enero. Postgrado cerró el 2 de marzo y doctorado, estancias cortas y movilidad de profesorado el 9 de abril.",
   "preparar": "Elegir el máster o programa en el catálogo de la Fundación, tener el título y el expediente académico. La solicitud es en línea.",
   "enlace": "https://www.fundacioncarolina.es/"
  },
  {
   "id": "fulbright-rd",
   "titulo": "Becas Fulbright para maestría y doctorado en EE. UU.",
   "entidad": "Embajada de Estados Unidos en Santo Domingo (con el MESCyT)",
   "destino": "Estados Unidos",
   "nivel": "Postgrado y profesores universitarios",
   "meses": [
    1,
    2,
    3,
    4,
    5
   ],
   "cuando": "La última convocatoria (candidatos independientes, MESCyT y profesores universitarios) estuvo abierta hasta mayo de 2026.",
   "preparar": "Título de grado con índice mínimo de 3.0, inglés fluido oral y escrito, y compromiso de volver al país dos años al terminar. Los profesores necesitan la nominación de su universidad.",
   "enlace": "https://do.usembassy.gov/es/programa-fulbright/"
  },
  {
   "id": "global-ugrad",
   "titulo": "Global UGRAD: un semestre en una universidad de EE. UU.",
   "entidad": "Departamento de Estado de EE. UU. · Embajada en Santo Domingo",
   "destino": "Estados Unidos",
   "nivel": "Grado",
   "meses": [
    12,
    1
   ],
   "cuando": "La convocatoria 2027-2028 cierra el 11 de enero de 2027.",
   "preparar": "Estar matriculado a tiempo completo en una carrera de grado, tener buen índice y nivel de inglés, y experiencia de liderazgo o servicio comunitario.",
   "enlace": "https://do.usembassy.gov/es/programa-global-de-intercambio-para-estudiantes-universitarios-global-ugrad/"
  },
  {
   "id": "gks-postgrado",
   "titulo": "Global Korea Scholarship (GKS): maestría y doctorado",
   "entidad": "Gobierno de Corea (NIIED) · Embajada de Corea",
   "destino": "Corea del Sur",
   "nivel": "Postgrado",
   "meses": [
    2,
    3
   ],
   "cuando": "En 2026 la guía salió en febrero y las embajadas recibieron solicitudes hasta el 25 de febrero. República Dominicana tuvo 4 plazas por la vía de la embajada.",
   "preparar": "Título y notas, cartas de recomendación, plan de estudios y documentos apostillados. La solicitud se sube en studyinkorea.go.kr.",
   "enlace": "https://studyinkorea.go.kr/ko/plan/scholarship.do?tab=gks-tab1"
  },
  {
   "id": "gks-grado",
   "titulo": "Global Korea Scholarship (GKS): carrera de grado",
   "entidad": "Gobierno de Corea (NIIED) · Embajada de Corea",
   "destino": "Corea del Sur",
   "nivel": "Grado",
   "meses": [
    9,
    10
   ],
   "cuando": "La Embajada de Corea en República Dominicana publicó la convocatoria 2027 el 11 de septiembre de 2026.",
   "preparar": "Bachillerato terminado (o por terminar) con buenas notas y documentos apostillados. Incluye un año de coreano antes de la carrera.",
   "enlace": "https://studyinkorea.go.kr/ko/plan/scholarship.do?tab=gks-tab1"
  },
  {
   "id": "mext-japon",
   "titulo": "Becas MEXT del Gobierno de Japón",
   "entidad": "Ministerio de Educación de Japón (MEXT) · Embajada de Japón",
   "destino": "Japón",
   "nivel": "Grado, postgrado y formación técnica",
   "meses": [
    4,
    5,
    6
   ],
   "cuando": "Para empezar en 2027, las embajadas de la región abrieron en abril de 2026 y cerraron entre mayo y junio.",
   "preparar": "Notas altas, buen inglés o japonés y, para postgrado, un plan de investigación. Hay examen escrito y entrevista en la embajada.",
   "enlace": "https://www.studyinjapan.go.jp/en/planning/scholarships/mext-scholarships/examination.html"
  },
  {
   "id": "china-csc",
   "titulo": "Becas del Gobierno de China",
   "entidad": "Consejo de Becas de China (CSC)",
   "destino": "China",
   "nivel": "Grado y postgrado",
   "meses": [
    11,
    12,
    1,
    2,
    3
   ],
   "cuando": "Depende de la vía. Para 2027-2028, varias embajadas de China en la región abrieron en noviembre de 2026, y muchas universidades chinas reciben solicitudes directas entre noviembre y marzo.",
   "preparar": "Carta de preadmisión de una universidad china, certificado de inglés (IELTS o TOEFL) o de chino (HSK), y examen médico. Límite de edad: 35 años para maestría y 40 para doctorado.",
   "enlace": "https://www.campuschina.org/"
  },
  {
   "id": "unesco-gran-muralla",
   "titulo": "Becas UNESCO/China «La Gran Muralla»",
   "entidad": "UNESCO y Gobierno de China · Comisión Nacional Dominicana para la UNESCO",
   "destino": "China",
   "nivel": "Postgrado e investigadores",
   "meses": [
    12,
    1
   ],
   "cuando": "Para 2027-2028, las candidaturas se entregan a la Comisión Nacional Dominicana para la UNESCO hasta el 28 de enero de 2027.",
   "preparar": "Carta de preadmisión de una universidad china y registro en campuschina.org. No se aceptan candidaturas individuales a la UNESCO.",
   "enlace": "https://www.unesco.org/en/fellowships/greatwall"
  },
  {
   "id": "chevening",
   "titulo": "Becas Chevening (Reino Unido)",
   "entidad": "Gobierno del Reino Unido · Embajada británica",
   "destino": "Reino Unido",
   "nivel": "Maestría de un año",
   "meses": [
    8,
    9,
    10
   ],
   "cuando": "La convocatoria 2027-2028 estuvo abierta del 4 de agosto al 6 de octubre de 2026.",
   "preparar": "Al menos dos años de experiencia laboral (unas 2,800 horas), tres maestrías elegidas en universidades del Reino Unido y una oferta de admisión sin condiciones antes del plazo de Chevening.",
   "enlace": "https://www.chevening.org/Dominican-Republic"
  },
  {
   "id": "erasmus-mundus",
   "titulo": "Maestrías Erasmus Mundus",
   "entidad": "Unión Europea",
   "destino": "Varios países de Europa",
   "nivel": "Maestría",
   "meses": [
    10,
    11,
    12,
    1
   ],
   "cuando": "Cada maestría tiene su plazo; la mayoría recibe solicitudes entre octubre y enero para empezar el curso siguiente.",
   "preparar": "Elegir la maestría en el catálogo oficial, título de grado (o último año de carrera) y certificado de idioma. Se postula directamente a cada maestría.",
   "enlace": "https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en"
  },
  {
   "id": "daad-epos",
   "titulo": "Becas DAAD EPOS: posgrados para el desarrollo",
   "entidad": "Servicio Alemán de Intercambio Académico (DAAD)",
   "destino": "Alemania",
   "nivel": "Maestría y doctorado",
   "meses": [
    7,
    8,
    9,
    10
   ],
   "cuando": "La mayoría de los posgrados de la lista EPOS recibe solicitudes en el segundo semestre del año anterior al inicio.",
   "preparar": "Al menos dos años de experiencia profesional, elegir de uno a tres posgrados de la lista EPOS y certificado de inglés o alemán. La solicitud se envía a la universidad alemana.",
   "enlace": "https://www.daad.de/epos"
  },
  {
   "id": "amexcid-mexico",
   "titulo": "Becas de Excelencia del Gobierno de México para Extranjeros",
   "entidad": "Agencia Mexicana de Cooperación Internacional para el Desarrollo (AMEXCID)",
   "destino": "México",
   "nivel": "Postgrado y movilidad",
   "meses": [
    5,
    6
   ],
   "cuando": "Suele abrir en primavera; la convocatoria 2026 cerró en junio.",
   "preparar": "Carta de aceptación de una universidad mexicana antes de postular: sin ella la solicitud no se acepta.",
   "enlace": "https://www.gob.mx/amexcid/acciones-y-programas/becas-para-extranjeros-29785"
  },
  {
   "id": "oea-academicas",
   "titulo": "Becas Académicas de la OEA",
   "entidad": "Organización de los Estados Americanos (OEA)",
   "destino": "Países de las Américas",
   "nivel": "Postgrado",
   "meses": [
    1,
    2,
    3,
    4
   ],
   "cuando": "Suele abrir en enero y cerrar entre marzo y abril. La OEA publica además otras becas con universidades socias a lo largo del año.",
   "preparar": "Admisión en un programa de un país miembro distinto del tuyo, título y notas, y cartas de recomendación.",
   "enlace": "https://www.oas.org/es/becas/"
  },
  {
   "id": "oea-universidad-europea",
   "titulo": "Becas OEA–Universidad Europea: maestrías en línea",
   "entidad": "OEA (PAEC) y Universidad Europea (España)",
   "destino": "España (a distancia)",
   "nivel": "Maestría",
   "meses": [
    2,
    3,
    4,
    6,
    7,
    8,
    9
   ],
   "cuando": "Dos convocatorias al año. En 2026: la primera del 19 de febrero al 13 de abril y la segunda del 1 de junio al 30 de septiembre, con 75 descuentos en cada una.",
   "preparar": "Elegir la maestría, conseguir la carta de admisión definitiva de la universidad y calcular el 50 % que pagarás tú (en 2026 las maestrías costaban entre unos 6,600 y 8,200 euros antes del descuento).",
   "nota": "Beca parcial, no cubre el 100 %: es un descuento del 50 % de la matrícula. La persona becada paga el otro 50 % y los demás gastos.",
   "enlace": "https://www.oas.org/en/scholarships/PAEC/2026/OEA-UE%20Scholarship%20Announcement%20-%20Spring%20y%20Fall%202026%20-%20FINAL.pdf"
  },
  {
   "id": "oea-unir-newman",
   "titulo": "Becas OEA–UNIR, EP Newman y UNIR México: grados, maestrías y cursos en línea",
   "entidad": "OEA (PAEC), Universidad Internacional de La Rioja (UNIR), Escuela de Posgrado Newman (Perú) y UNIR México",
   "destino": "España, Perú y México (a distancia)",
   "nivel": "Grado, maestría y formación permanente",
   "meses": [
    2,
    3,
    4,
    9,
    10
   ],
   "cuando": "Dos convocatorias al año. En 2026, los plazos de primavera cerraron entre el 16 de marzo y el 10 de abril, y los de otoño entre el 19 y el 30 de octubre. Hubo hasta 885 becas.",
   "preparar": "Pedir la admisión en UNIR, EP Newman o UNIR México (tiene costo) y reunir los fondos para el 40 % o 50 % que no cubre la beca.",
   "nota": "Beca parcial, no cubre el 100 %: descuento del 60 % en maestrías y grados oficiales (en los grados, solo el primer año) y del 50 % en formación permanente. La persona becada paga el resto, además de la admisión, la titulación y otros trámites.",
   "enlace": "https://www.oas.org/en/scholarships/PAEC/2026/P26_Convocatoria_de_BecasOEA%20_UNIR_EP_NEWMAN_y_UNIR_MX_2026.pdf"
  },
  {
   "id": "oea-american-university-llm",
   "titulo": "Becas OEA–American University Washington College of Law: LL.M. (maestría en derecho)",
   "entidad": "OEA (PAEC) y American University Washington College of Law (EE. UU.)",
   "destino": "Estados Unidos (presencial, híbrido o en línea)",
   "nivel": "Maestría (LL.M.)",
   "meses": [
    4,
    5,
    10,
    11
   ],
   "cuando": "Dos entradas al año. Para otoño de 2026 los plazos fueron el 1 de mayo (presencial) y el 1 de junio (híbrido o en línea); para primavera de 2027, el 1 de noviembre (presencial) y el 30 de noviembre de 2026 (híbrido o en línea).",
   "preparar": "Título de Derecho, solicitud de admisión en línea con sus documentos y un plan para pagar el 50 % restante (en 2026-2027 cada crédito costaba 2,581 dólares).",
   "nota": "Beca parcial, no cubre el 100 %: es un descuento del 50 % de la matrícula. La persona becada paga el otro 50 % y los demás costos.",
   "enlace": "https://www.oas.org/en/scholarships/PAEC/2026/2026%20OEA%20-%20AUWCL%20Convocatoria%20del%20Programa%20de%20Becas.pdf"
  },
  {
   "id": "oea-udd-dlab",
   "titulo": "Beca OEA–Universidad del Desarrollo: certificado dLab Global en Innovación y Emprendimiento (en línea, en inglés)",
   "entidad": "OEA (PAEC) y Universidad del Desarrollo (Chile)",
   "destino": "Chile (a distancia)",
   "nivel": "Certificado",
   "meses": [
    11,
    12,
    1
   ],
   "cuando": "La convocatoria 2026-2027 cierra el 31 de enero de 2027; el curso va del 16 de marzo al 22 de junio de 2027.",
   "preparar": "Certificado de inglés (TOEFL iBT 79, IELTS 6.5 o estudios recientes en inglés) y comprobante de que dispones de los 400 dólares que no cubre la beca.",
   "nota": "Beca parcial, no cubre el 100 %: la OEA y la universidad pagan 3,400 de los 3,800 dólares del programa y la persona becada paga 400.",
   "enlace": "https://www.oas.org/en/scholarships/PAEC/2026/2026-2027%20OAS%20-%20The%20UDD%20Scholarship%20Program%20Announcement.pdf"
  },
  {
   "id": "oea-secihti-complementario",
   "titulo": "Apoyo complementario Secihti–OEA para becarios extranjeros en México",
   "entidad": "OEA y Secretaría de Ciencia, Humanidades, Tecnología e Innovación (Secihti, México)",
   "destino": "México",
   "nivel": "Maestría y doctorado",
   "meses": [
    8,
    9,
    10,
    11
   ],
   "cuando": "En 2026 se publicó el 28 de agosto, la selección fue en septiembre y el proceso cerró el 30 de noviembre.",
   "preparar": "Primero hay que ser admitido en un posgrado mexicano y obtener la Beca Nacional de la Secihti; este apoyo llega después.",
   "nota": "Es un apoyo único de 1,200 dólares para gastos de instalación en México, no una beca completa. La manutención mensual y el seguro médico los da la Beca Nacional de la Secihti.",
   "enlace": "https://www.oas.org/es/becas/Mexico/Convocatoria_Secihti_OEA2026.pdf"
  },
  {
   "id": "turkiye-burslari",
   "titulo": "Becas del Gobierno de Turquía (Türkiye Burslari)",
   "entidad": "Gobierno de Turquía",
   "destino": "Turquía",
   "nivel": "Grado y postgrado",
   "meses": [
    1,
    2
   ],
   "cuando": "Suele abrir el 10 de enero y cerrar el 20 de febrero.",
   "preparar": "Notas y títulos, carta de motivación y elección de universidades. Incluye un año de turco.",
   "enlace": "https://www.turkiyeburslari.gov.tr/"
  },
  {
   "id": "msca-redes-doctorales",
   "titulo": "Marie Skłodowska-Curie: plazas de doctorado en las Redes Doctorales (Doctoral Networks)",
   "entidad": "Comisión Europea · Acciones Marie Skłodowska-Curie (Horizonte Europa)",
   "destino": "Europa y países asociados",
   "nivel": "Doctorado",
   "meses": [
    1,
    2,
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    10,
    11,
    12
   ],
   "cuando": "Las universidades y centros de las redes publican plazas de doctorado durante todo el año en el portal EURAXESS, cada una con su propio plazo.",
   "preparar": "Maestría terminada (o a punto de terminar), buen inglés, CV académico y carta de motivación. Conviene buscar en EURAXESS por tu área y activar alertas.",
   "enlace": "https://marie-sklodowska-curie-actions.ec.europa.eu/actions/doctoral-networks"
  },
  {
   "id": "msca-posdoctorales",
   "titulo": "Marie Skłodowska-Curie: becas posdoctorales (Postdoctoral Fellowships)",
   "entidad": "Comisión Europea · Acciones Marie Skłodowska-Curie (Horizonte Europa)",
   "destino": "Europa",
   "nivel": "Investigadores",
   "meses": [
    4,
    5,
    6,
    7,
    8,
    9
   ],
   "cuando": "Convocatoria anual: en 2026 abrió el 9 de abril y cerró el 9 de septiembre.",
   "preparar": "Tener el doctorado defendido antes del cierre, acordar con tiempo el proyecto con un supervisor en Europa y preparar la propuesta (suele llevar varios meses). La modalidad global (pasar parte del tiempo fuera de Europa) es solo para nacionales o residentes de la UE o de países asociados.",
   "enlace": "https://marie-sklodowska-curie-actions.ec.europa.eu/actions/postdoctoral-fellowships"
  }
 ]
};
