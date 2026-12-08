from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor, white
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from pathlib import Path

OUT=Path(__file__).resolve().parent
W,H=A4
M=16*mm
NAVY=HexColor("#132336"); TEAL=HexColor("#20B99A"); INK=HexColor("#1D2935")
MUTED=HexColor("#647585"); LINE=HexColor("#D6E0E5"); PALE=HexColor("#EAF5F2")
PALEBLUE=HexColor("#EEF3F7"); RED=HexColor("#B95A5A")

def header(c,title,page,subtitle=""):
    c.setFillColor(NAVY); c.rect(0,H-8*mm,W,8*mm,fill=1,stroke=0)
    c.setFillColor(TEAL); c.setFont("Helvetica-Bold",7.5); c.drawString(M,H-5.4*mm,"VERTICAL HORIZONS  /  CLIENT ASSESSMENT")
    c.setFillColor(NAVY); c.setFont("Helvetica-Bold",17); c.drawString(M,H-20*mm,title)
    if subtitle:
        c.setFillColor(MUTED); c.setFont("Helvetica",7.5); c.drawString(M,H-25*mm,subtitle)
    c.setStrokeColor(LINE); c.line(M,12*mm,W-M,12*mm)
    c.setFillColor(MUTED); c.setFont("Helvetica",6.5)
    c.drawString(M,8*mm,"Evaluacion deportiva individual · No es un diagnostico medico")
    c.drawRightString(W-M,8*mm,str(page))

def para(c,txt,x,top,width,fs=7.5,leading=None,color=INK):
    leading=leading or fs+2
    p=Paragraph(txt,ParagraphStyle("p",fontName="Helvetica",fontSize=fs,leading=leading,textColor=color))
    p.wrapOn(c,width,500)
    p.drawOn(c,x,H-top-p.height)
    return top+p.height

def section(c,title,top):
    y=H-top-15
    c.setFillColor(PALEBLUE); c.roundRect(M,y,W-2*M,15,3,fill=1,stroke=0)
    c.setFillColor(NAVY); c.setFont("Helvetica-Bold",7.5); c.drawString(M+7,y+4,title.upper())
    return top+22

def field(c,name,label,x,top,w,h=18,multi=False):
    c.setFillColor(INK); c.setFont("Helvetica-Bold",7); c.drawString(x,H-top-7,label)
    c.acroForm.textfield(name=name,tooltip=label,x=x,y=H-top-h-11,width=w,height=h,
       borderStyle="solid",borderWidth=.65,borderColor=LINE,fillColor=white,
       textColor=INK,fontName="Helvetica",fontSize=8,
       fieldFlags="multiline" if multi else "",forceBorder=True)

def check(c,name,label,x,top,fs=6.8):
    y=H-top-11
    c.acroForm.checkbox(name=name,tooltip=label,x=x,y=y,size=9,buttonStyle="check",
       borderWidth=.7,borderColor=MUTED,fillColor=white,textColor=TEAL,checked=False,forceBorder=True)
    c.setFillColor(INK); c.setFont("Helvetica",fs); c.drawString(x+14,y+1,label)

def checks(c,prefix,labels,top,cols=2,fs=6.8):
    cw=(W-2*M-(cols-1)*14)/cols
    for i,label in enumerate(labels):
        r=i//cols; col=i%cols
        check(c,f"{prefix}_{i+1}",label,M+col*(cw+14),top+r*16,fs)
    return top+((len(labels)+cols-1)//cols)*16

def callout(c,title,txt,top,height,color=PALE,stripe=TEAL,fs=7):
    y=H-top-height
    c.setFillColor(color); c.roundRect(M,y,W-2*M,height,4,fill=1,stroke=0)
    c.setFillColor(stripe); c.roundRect(M,y,3,height,1,fill=1,stroke=0)
    c.setFillColor(NAVY); c.setFont("Helvetica-Bold",7.5); c.drawString(M+9,y+height-12,title)
    para(c,txt,M+9,top+25,W-2*M-18,fs,fs+2)

# 1 CLIENT QUESTIONNAIRE: fillable, 4 pages
p=OUT/"VH_Formulario_Inicial_Cliente_Escalada.pdf"
c=canvas.Canvas(str(p),pagesize=A4); c.setTitle("Vertical Horizons - Formulario inicial del cliente")
gap=8; w2=(W-2*M-gap)/2

header(c,"Formulario inicial",1,"Completar antes de la primera entrevista y evaluacion.")
callout(c,"INSTRUCCIONES","Responde con precision y sin preocuparte por desconocer algun dato. No hace falta detallar diagnósticos medicos. Si tienes dudas, deja el campo en blanco y lo revisaremos juntos.",34*mm,43,PALEBLUE,NAVY)
y=34*mm+55
y=section(c,"01 · Datos del cliente",y)
field(c,"client_name","Nombre y apellidos *",M,y,W-2*M)
field(c,"client_email","Correo electronico *",M,y+36,w2)
field(c,"client_phone","Telefono (opcional)",M+w2+gap,y+36,w2)
field(c,"birth_date","Fecha de nacimiento",M,y+72,w2)
field(c,"height_cm","Altura cm (opcional)",M+w2+gap,y+72,w2)
field(c,"body_mass","Peso kg (opcional; puede medirse en sesion)",M,y+108,w2)
field(c,"client_location","Lugar habitual de escalada",M+w2+gap,y+108,w2)
y+=148
y=section(c,"02 · Disciplina y experiencia",y)
checks(c,"discipline",["Deportiva indoor","Deportiva exterior","Boulder indoor","Boulder exterior","Vias largas / multilargos","Trad / autoproteccion","Otras"],y,2)
field(c,"years_climbing","Anos escalando",M,y+63,w2)
field(c,"years_regular","Anos de practica regular",M+w2+gap,y+63,w2)
field(c,"primary_discipline","Disciplina que quieres priorizar",M,y+99,W-2*M)
c.showPage()

header(c,"Experiencia y objetivos",2,"Nivel real, estilos preferidos, limitantes y metas.")
y=34*mm
y=section(c,"03 · Nivel y referencias",y)
field(c,"grade_onsight_route","Mejor grado a vista en via (indica escala)",M,y,W-2*M)
field(c,"grade_flash_route","Mejor grado en flash en via",M,y+36,W-2*M)
field(c,"grade_redpoint_route","Mejor grado redpoint en via",M,y+72,W-2*M)
field(c,"grade_boulder","Mejor grado en bloque (indica escala)",M,y+108,W-2*M)
field(c,"typical_grade","Grado habitual / zona de comodidad",M,y+144,W-2*M)
field(c,"projects","Proyectos recientes o actuales: grado, estilo, intentos y resultado",M,y+180,W-2*M,34,True)
y+=224
y=section(c,"04 · Estilo de escalada",y)
checks(c,"style",["Placa / adherencia","Vertical tecnico","Regletas","Pinzas / compresion","Desplome","Techo","Continuidad larga","Fuerza / bloque corto","Coordinacion / dinamicos","Reposos / lectura de via"],y,2)
field(c,"strengths","En que estilos te sientes mas fuerte? Por que?",M,y+80,W-2*M,30,True)
field(c,"weaknesses","Que estilos, movimientos o situaciones te limitan?",M,y+130,W-2*M,30,True)
field(c,"recent_progress","Evolucion ultimos 6-12 meses: mejoras, estancamientos, lesiones, proyectos",M,y+180,W-2*M,30,True)
c.showPage()

header(c,"Entrenamiento y disponibilidad",3,"Volumen real, recursos, horarios y carga reciente.")
y=34*mm
y=section(c,"05 · Carga actual",y)
field(c,"sessions_week","Sesiones de escalada por semana (media ultimas 6 semanas)",M,y,W-2*M)
field(c,"hours_week","Horas de escalada por semana",M,y+36,w2)
field(c,"outdoor_freq","Frecuencia de roca exterior",M+w2+gap,y+36,w2)
field(c,"recent_training","Que has entrenado en las ultimas 6-8 semanas? (dias, intensidad, ejercicios)",M,y+72,W-2*M,40,True)
field(c,"other_sports","Otros deportes, trabajo fisico y actividad general",M,y+130,W-2*M,28,True)
y+=174
y=section(c,"06 · Disponibilidad semanal",y)
checks(c,"available",["Lunes","Martes","Miercoles","Jueves","Viernes","Sabado","Domingo"],y,4)
field(c,"availability_detail","Duracion por sesion y franjas horarias",M,y+42,W-2*M,26,True)
field(c,"constraints","Viajes, trabajo, familia, acceso a roca o semanas sin entrenar",M,y+88,W-2*M,32,True)
y+=132
y=section(c,"07 · Recursos y recuperacion",y)
checks(c,"facilities",["Rocodromo cuerda","Sala de bloque","Roca semanal","Multipresa","Pesas / gimnasio","Bandas elasticas","Sensor de fuerza"],y,2)
field(c,"recovery","Sueno, estres y energia percibida (1-5 o comentario)",M,y+64,W-2*M,26,True)
field(c,"equipment","Material y limitaciones de acceso",M,y+108,W-2*M,24,True)
c.showPage()

header(c,"Salud, seguridad y consentimiento",4,"Informacion minima para adaptar el entrenamiento de forma responsable.")
y=34*mm
callout(c,"IMPORTANTE","Este formulario no es una evaluacion medica ni sustituye al PAR-Q+. Antes de tests maximos o entrenamiento intenso, completa el cuestionario oficial vigente. Si recomienda seguimiento, sigue sus indicaciones antes de continuar.",y,52,PALEBLUE,HexColor("#D59A36"))
y+=65
y=section(c,"08 · Preparacion para la actividad fisica",y)
field(c,"parq_done","Has completado el PAR-Q+ oficial vigente? (si / no)",M,y,w2)
field(c,"parq_date","Fecha",M+w2+gap,y,w2)
field(c,"parq_outcome","Resultado o recomendacion del cuestionario (sin detallar diagnosticos)",M,y+36,W-2*M,28,True)
field(c,"restrictions","Existe alguna restriccion de ejercicio indicada por un profesional? Describe solo la limitacion funcional.",M,y+84,W-2*M,30,True)
y+=135
c.setFillColor(TEAL); c.setFont("Helvetica-Bold",6.5); c.drawString(M,H-y+1,"Cuestionario oficial PAR-Q+: eparmedx.com")
c.linkURL("https://eparmedx.com/",(M,H-y-2,M+120,H-y+9),relative=0)
y+=14
y=section(c,"09 · Molestias o lesiones relevantes",y)
field(c,"current_pain","Tienes actualmente dolor o molestias que afecten a la escalada? Zona y situacion.",M,y,W-2*M,26,True)
field(c,"pain_trigger","Que movimientos o cargas lo provocan o empeoran?",M,y+48,W-2*M,28,True)
field(c,"injury_history","Lesiones que limitaron tu escalada en los ultimos 24 meses: zona, fecha y situacion actual.",M,y+98,W-2*M,32,True)
field(c,"avoid_activities","Existe alguna actividad que debas evitar actualmente?",M,y+154,W-2*M,26,True)
y+=200
callout(c,"CRITERIO DE PARADA","Dolor agudo o localizado, hinchazon, perdida de fuerza, mareo, dolor toracico o sintomas que empeoran: no realizar pruebas maximas y derivar a un profesional sanitario cuando corresponda.",y,44,HexColor("#FBEFEF"),RED,6.8)
c.showPage()

# PAGE 5 privacy and signatures
header(c,"Cierre y autorizaciones",5,"Consentimientos separados y cierre de la ficha.")
y=34*mm
y=section(c,"10 · Objetivos y motivacion",y)
checks(c,"goals",["Mejorar grado maximo","A vista / flash","Encadenar proyecto","Fuerza maxima","Resistencia de potencia","Resistencia larga","Tecnica y eficiencia","Prevencion / vuelta progresiva","Planificar temporada"],y,2)
field(c,"main_goal","Objetivo principal, concreto y medible *",M,y+80,W-2*M,28,True)
field(c,"secondary_goals","Objetivos secundarios",M,y+128,W-2*M,26,True)
field(c,"target_date","Periodo objetivo",M,y+174,w2)
field(c,"expectations","Que esperas del entrenador y del seguimiento?",M+w2+gap,y+174,w2,26,True)
y+=215
y=section(c,"11 · Proteccion de datos y consentimiento",y)
callout(c,"ANTES DE DISTRIBUIR","Finalidad: valorar la practica deportiva, preparar/adaptar el entrenamiento y registrar la evolucion. Las respuestas sobre salud son datos sensibles segun la ley suiza. Acceso previsto: entrenador responsable. Contacto: contact@verticalhorizons.ch. Completar antes de usar: [IDENTIDAD LEGAL DEL RESPONSABLE] · [PLAZO Y CRITERIO DE BORRADO].",y,76,PALEBLUE,NAVY,6.4)
y+=85
check(c,"consent_health_yes","SI, consiento expresamente el tratamiento de los datos de salud aportados para adaptar mi entrenamiento.",M,y,6.4)
check(c,"consent_health_no","NO consiento. No incluyo datos de salud; la evaluacion puede quedar limitada o posponerse.",M,y+20,6.4)
check(c,"consent_video","Autorizo por separado video/fotografia solo para analizar mi tecnica, no para publicacion.",M,y+42,6.4)
field(c,"signature_name","Nombre completo / firma",M,y+69,w2)
field(c,"signature_date","Fecha",M+w2+gap,y+69,w2)
field(c,"guardian_signature","Menor de 18 anos: nombre y firma del padre/madre/tutor",M,y+105,W-2*M)
callout(c,"NOTA PARA EL ENTRENADOR","No recoger diagnosticos, medicacion ni informes completos salvo necesidad clara y canal adecuado. Si no hay consentimiento para datos de salud, no introducir esos datos en la ficha. Completar los datos legales antes de distribuir.",y+145,48,PALEBLUE,NAVY,6.6)
c.save()

# 2 COACH TEST MANUAL
p=OUT/"VH_Bateria_Tests_Protocolo_Entrenador.pdf"
c=canvas.Canvas(str(p),pagesize=A4); c.setTitle("Vertical Horizons - Bateria de tests para escalada")
def block(c,title,items,top,fs=7.5):
    y=top
    y=section(c,title,y)
    for item in items:
        y=para(c,"• "+item,M+2,y,W-2*M-4,fs,fs+2)+4
    return y+6

header(c,"Manual de bateria de tests",1,"Protocolo de evaluacion del entrenador · version VH 1.0")
y=34*mm
callout(c,"OBJETIVO","Perfil de partida para prescribir entrenamiento y monitorizar cambios. Ocho pruebas fisicas de VH 1.0 mas observacion tecnica de escalada. No diagnostica lesiones ni predice por si sola el grado futuro.",y,52,PALEBLUE,NAVY)
y+=62
y=block(c,"Principios de aplicacion",[
"La bateria no es un examen ni una competicion entre clientes. No crear rankings ni notas globales.",
"Seleccionar tests segun nivel, experiencia, objetivo, historial y disponibilidad de material.",
"MIFS es avanzada y opcional; nunca se realiza con dolor, lesion reciente o montaje inseguro.",
"Mantener el mismo protocolo, canto, agarre, equipo, superficie, calentamiento, orden y unidad en re-tests.",
"Marcar como no realizado/no aplicable todo test que no sea seguro o no aporte una decision."
],y)
y=block(c,"Elegibilidad y seguridad",[
"Completar el PAR-Q+ oficial vigente. El entrenador no sustituye ni interpreta la herramienta sanitaria.",
"Si el PAR-Q+ recomienda seguimiento, resolverlo siguiendo sus indicaciones antes de pruebas vigorosas o maximas.",
"No realizar pruebas maximas con enfermedad aguda, dolor que aumente con carga, hinchazon, perdida de fuerza o sintomas cardiovasculares/neurologicos.",
"Menores: consentimiento del tutor y protocolo adaptado; no aplicar MIFS maximo ni valores de adultos por defecto.",
"Antes de MIFS: 48-72 h sin carga intensa de dedos y sin fatiga residual. Si no se cumple, reprogramar."
],y)
callout(c,"SECUENCIA RECOMENDADA","Sesion A: observacion submaxima, movilidad, CMJ, squat unipodal, push-ups y core. Sesion B 48-72 h despues: MIFS si procede y tracciones. Si hace falta medir MIFS con maxima frescura, programarla en una tercera visita.",y,58,PALE,TEAL,7)
c.showPage()

tests=[
("MIFS · fuerza isometrica de dedos","Fuerza isometrica de flexores. Marcador especifico estudiado en escaladores, no resumen del rendimiento total.",[
"Solo escaladores experimentados, sin dolor o lesion reciente y familiarizados con media arqueo.",
"Usar canto fijo de 20 mm, half-crimp y mantenimiento de 5 segundos segun VH 1.0. Repetir exactamente montaje y carga.",
"Usar sistema seguro de polea o sensor de fuerza; registrar peso corporal, carga total, mano, agarre y dispositivo.",
"Calentamiento general y especifico progresivo; solo intentos validos del protocolo catalogado. No improvisar la carga."
],"Detener ante dolor de dedos, polea, mano, codo u hombro. No usar si hay sensibilidad o lesion. La evidencia apoya fiabilidad de ciertos protocolos MIFS en cantos de 20-23 mm; los dispositivos no son intercambiables."),
("Tracciones estrictas","Resistencia de fuerza de traccion del tren superior; no mide por separado la fuerza de dedos.",[
"Usar siempre la misma barra, anchura y orientacion del agarre. Registrar peso corporal.",
"Sin balanceo ni impulso. Repeticion valida: barbilla supera la barra y retorno controlado a extension.",
"Contar repeticiones completas hasta que no pueda completarse otra con tecnica. Registrar asistencia o lastre si se usa."
],"Parar ante dolor de hombro, codo, muñeca o mano, mareo o perdida tecnica. El resultado depende de masa corporal, ROM y criterios. No existe umbral universal."),
("Push-ups estrictas","Resistencia de empuje y control del tronco como capacidad complementaria.",[
"Fijar anchura de manos, pies y profundidad con un mismo punto de referencia.",
"Mantener cabeza-tronco-pelvis alineados; bajar y extender con control.",
"Contar solo repeticiones con profundidad y alineacion completas. Registrar cualquier variante.",
"Detener al perder forma o rango de movimiento."
],"Propuesta VH de seguimiento general; no es predictor validado de rendimiento en escalada. Parar ante dolor de muñeca, codo, hombro o espalda."),
("Squat unipodal a objetivo","Control dinamico y equilibrio de miembro inferior.",[
"Fijar y anotar altura del objetivo/cajon para conservarla en re-tests.",
"Hacer hasta 5 repeticiones por pierna, pie apoyado y sin ayuda de manos.",
"Repeticion valida: tocar objetivo controladamente, mantener equilibrio y volver sin impulso.",
"Registrar por separado izquierda y derecha y cualquier adaptacion."
],"Propuesta VH descriptiva. No usar diferencias entre lados como diagnostico ni como prediccion de lesion."),
("CMJ · salto vertical","Potencia de miembros inferiores como medida complementaria.",[
"Usar la misma superficie y el mismo dispositivo/metodo. Si no hay medida fiable, registrar no medido.",
"Manos en caderas; descenso controlado y salto vertical maximo.",
"Hasta 3 intentos validos con recuperacion suficiente; registrar todos y la mejor medida."
],"El CMJ aparece en propuestas de bateria funcional, pero no es predictor directo de grado. No hacer con dolor o inestabilidad de miembro inferior."),
("Plancha ventral","Resistencia isometrica del tronco.",[
"Antebrazos y pies; codos bajo hombros; mantener alineacion hombro-cadera-tobillo.",
"Empezar cuando la postura sea estable. Limite operativo VH: 120 segundos.",
"Detener si se pierde alineacion de forma persistente o aparece dolor."
],"La evidencia de discriminacion entre niveles es limitada. El techo de 120 s es operativo, no un baremo validado."),
("Plancha lateral","Resistencia lateral del tronco; registrar lados por separado.",[
"Usar siempre la misma variante (antebrazo y pies o rodillas) y registrarla.",
"Mantener cabeza, hombros, pelvis y tobillos alineados.",
"Limite operativo VH: 90 segundos por lado. Parar al perder posicion o aparecer dolor."
],"Propuesta VH descriptiva. No diagnostica desequilibrios ni demuestra riesgo de lesion."),
("Knee-to-wall","Movilidad de dorsiflexion de tobillo en carga.",[
"Elegir y registrar si se mide descalzo o con calzado; no cambiar entre tests.",
"Pie perpendicular al muro; llevar rodilla hacia pared siguiendo segundo dedo, sin despegar talon.",
"Medir distancia entre dedo gordo y pared; registrar cm izquierda y derecha."
],"Medida general de movilidad; no clasifica escaladores ni predice rendimiento. Detener ante dolor de pie, tobillo o rodilla.")
]
for n,(name,purpose,steps,lim) in enumerate(tests,start=2):
    header(c,"Protocolos VH 1.0",n,f"Test {n-1:02d} · Aplicar solo cuando sea pertinente y seguro.")
    y=34*mm
    callout(c,f"TEST {n-1:02d} · {name}",purpose,y,58,PALEBLUE,NAVY,7.2)
    y+=70
    y=block(c,"Ejecucion",steps,y,7.8)
    y=block(c,"Interpretacion y parada",[lim],y,7.5)
    callout(c,"REGISTRO OBLIGATORIO","Fecha, version del protocolo, equipo, configuracion, calentamiento, resultado bruto, unidad, lado cuando proceda, RPE, sintomas y notas. Resultados no comparables no se mezclan en una tendencia.",y,54,PALE,TEAL,7)
    c.showPage()

header(c,"Observacion especifica de escalada",10,"Ficha descriptiva complementaria · no es prueba validada ni baremo.")
y=34*mm
callout(c,"OBJETIVO","Observar tareas reales a intensidad submaxima; seleccionar rutas o bloques adaptados al nivel y registrar el contexto. El grado absoluto no es la unica medida.",y,48,PALEBLUE,NAVY)
y+=58
y=block(c,"Protocolo de campo",[
"Via: 1-2 vias conocidas o claramente submaximas/moderadas; repetir misma ruta y contexto cuando se quiera comparar.",
"Bloque: 3-5 problemas submaximos de estilos distintos; observar pies, cadera, tension y lectura.",
"Registrar grado, estilo, longitud, inclinacion, presas, tiempo, caidas, RPE, pump y recuperacion.",
"No pedir pegues maximos ni llevar al fallo para completar la ficha."
],y)
y=block(c,"Rubrica descriptiva 1-4",[
"Pies y precision: 1 pierde apoyos con frecuencia; 4 apoyos precisos y silenciosos.",
"Cadera y posicion: 1 poco eficiente; 4 ajusta cadera y centro de masa al movimiento.",
"Tension corporal: 1 pierde tension necesaria; 4 mantiene tension adecuada sin exceso.",
"Lectura y secuenciacion: 1 improvisa sin plan; 4 propone y adapta secuencias coherentes.",
"Ritmo y reposos: 1 no regula; 4 identifica y utiliza reposos con criterio.",
"Adaptacion: 1 repite el mismo error; 4 incorpora feedback y ajusta solucion."
],y,7.1)
callout(c,"INTERPRETACION","Sirve para ordenar observaciones y elegir contenidos tecnicos; no tiene puntos de corte universales. No calcular nota global ni comparar personas con estilos o tareas distintas.",y,48,PALE,TEAL,7)
c.showPage()

header(c,"Cierre, evidencia y fuentes",11,"Documento interno de trabajo · version base para adultos.")
y=34*mm
y=block(c,"Flujo de evaluacion y programacion",[
"1. Entrevista: objetivos, historial, disponibilidad y screening.",
"2. Observacion submaxima: tareas, estilos y tecnica; elegir tests necesarios.",
"3. Tests: bateria proporcional al nivel y estado; registrar resultados brutos y condiciones.",
"4. Sintesis: separar hechos medidos, autopercepcion e hipotesis.",
"5. Prescripcion: prioridades, frecuencia, volumen, intensidades, reposos y reglas de ajuste.",
"6. Re-test: repetir solo lo que informa una decision, con el mismo protocolo."
],y)
y=block(c,"Clasificacion de la evidencia",[
"MIFS: buena fiabilidad en ciertos protocolos con cantos fijos de 20-23 mm; estandarizacion imprescindible.",
"Tracciones: pueden distinguir ciertos niveles; dependen de masa corporal, agarre, sexo y criterios.",
"CMJ, planchas, push-ups, squat unipodal y movilidad: medidas complementarias/propuestas VH, no predictores universales.",
"Revision de 2025: 74 estudios; persiste heterogeneidad y falta de estandarizacion. Los tests especificos parecen mas utiles para discriminar niveles que el fitness general, pero hacen falta estudios mayores."
],y,7.1)
y=block(c,"Fuentes",[
"Faggian et al. (2025), Sport climbing performance determinants and functional testing methods. <link href='https://pubmed.ncbi.nlm.nih.gov/39216626/' color='#168B76'>PubMed</link>.",
"Pérez-Cordero et al. (2025), Reliability of finger strength assessment methods in climbing. <link href='https://pubmed.ncbi.nlm.nih.gov/41103490/' color='#168B76'>PubMed</link>.",
"Torr et al. (2022), Reliability and Validity of a Method for Assessment of Isometric Finger Strength. <link href='https://pubmed.ncbi.nlm.nih.gov/32149883/' color='#168B76'>PubMed</link>.",
"PAR-Q+ Collaboration, cuestionario oficial 2025. <link href='https://eparmedx.com/' color='#168B76'>Web oficial</link>.",
"Suiza, Federal Act on Data Protection, SR 235.1. <link href='https://www.fedlex.admin.ch/eli/cc/2022/491/en' color='#168B76'>Fedlex</link>."
],y,6.6)
callout(c,"USO RESPONSABLE","El entrenador prescribe entrenamiento deportivo dentro de su competencia. No diagnostica, no autoriza retornos clinicos ni sustituye a profesionales sanitarios.",y,45,PALEBLUE,NAVY,6.8)
c.save()

# 3 FILLABLE RESULTS SHEET
p=OUT/"VH_Ficha_Resultados_Bateria_Escalada.pdf"
c=canvas.Canvas(str(p),pagesize=A4); c.setTitle("Vertical Horizons - Ficha de resultados de la bateria")
header(c,"Ficha de resultados",1,"Uso del entrenador · rellenar solo pruebas realizadas.")
y=34*mm
y=section(c,"Datos de evaluacion",y)
field(c,"res_client","Cliente / ID *",M,y,W-2*M)
field(c,"res_date","Fecha",M,y+36,w2)
field(c,"res_coach","Entrenador",M+w2+gap,y+36,w2)
field(c,"res_mass","Peso corporal kg",M,y+72,w2)
field(c,"res_context","Sesion / lugar / contexto",M+w2+gap,y+72,w2)
field(c,"res_conditions","Temperatura, humedad, superficie, material, calentamiento y carga previa",M,y+108,W-2*M,28,True)
y+=153
y=section(c,"Disponibilidad",y)
checks(c,"res_ready",["Apto para pruebas submaximas previstas","No realizar tests maximos","Requiere seguimiento antes de tests vigorosos","Tests adaptados por historial / limitacion"],y,1)
y+=72
y=section(c,"VH 1.0 · resultados brutos",y)
rows=[("01 MIFS dedos","Carga / unidad / izquierda-derecha"),("02 Tracciones","Repeticiones validas"),("03 Push-ups","Repeticiones validas / variante"),("04 Squat unipodal","Hasta 5 repeticiones por pierna"),("05 CMJ","Mejor altura y metodo"),("06 Plancha ventral","Segundos, max. operativo 120 s"),("07 Plancha lateral","Segundos por lado, max. 90 s"),("08 Knee-to-wall","Distancia cm por lado")]
for i,(name,desc) in enumerate(rows,1):
    top=y+(i-1)*45
    yy=H-top-36
    c.setStrokeColor(LINE); c.roundRect(M,yy,W-2*M,39,3,fill=0,stroke=1)
    c.setFillColor(NAVY); c.setFont("Helvetica-Bold",7.1); c.drawString(M+6,yy+25,name)
    c.setFillColor(MUTED); c.setFont("Helvetica",5.8); c.drawString(M+6,yy+11,desc)
    field(c,f"test_{i}_left","Izq / valor",M+260,top+2,62,14)
    field(c,f"test_{i}_right","Dcha / valor",M+330,top+2,62,14)
    field(c,f"test_{i}_notes","Notas",M+400,top+2,W-M-(M+400),14)
# only first 5 rows page 1; last 3 move to page 2 is easier to read
c.showPage()

header(c,"Resultados y observacion tecnica",2,"Registrar unidades, variantes y contexto; no inventar valores.")
y=34*mm
y=section(c,"Tests VH 1.0 · continuacion",y)
for i,(name,desc) in enumerate(rows[5:],6):
    top=y+(i-6)*45
    yy=H-top-36
    c.setStrokeColor(LINE); c.roundRect(M,yy,W-2*M,39,3,fill=0,stroke=1)
    c.setFillColor(NAVY); c.setFont("Helvetica-Bold",7.1); c.drawString(M+6,yy+25,name)
    c.setFillColor(MUTED); c.setFont("Helvetica",5.8); c.drawString(M+6,yy+11,desc)
    field(c,f"test_{i}_left","Izq / valor",M+260,top+2,62,14)
    field(c,f"test_{i}_right","Dcha / valor",M+330,top+2,62,14)
    field(c,f"test_{i}_notes","Notas",M+400,top+2,W-M-(M+400),14)
y+=155
y=section(c,"Observacion tecnica de escalada",y)
field(c,"obs_task","Via / bloque / grado / estilo / longitud / condiciones",M,y,W-2*M,22,True)
for j,label in enumerate(["Pies y precision","Cadera y posicion","Tension corporal","Lectura y secuenciacion","Ritmo y reposos","Adaptacion / aprendizaje"]):
    field(c,f"obs_{j+1}",label+" (1-4 + evidencia)",M,y+40+j*40,W-2*M,22,True)
c.showPage()

header(c,"Sintesis para prescribir",3,"Separar medidas, observaciones e hipotesis.")
y=34*mm
y=section(c,"Perfil y limitantes",y)
field(c,"strengths","Fortalezas observadas / medidas",M,y,W-2*M,32,True)
field(c,"limiters","Limitantes principales (maximo 1-2) y evidencia",M,y+55,W-2*M,36,True)
field(c,"hypotheses","Hipotesis del entrenador pendientes de confirmar",M,y+115,W-2*M,30,True)
field(c,"constraints","Limitaciones o condiciones de carga que deben respetarse",M,y+167,W-2*M,30,True)
y+=213
y=section(c,"Prioridades iniciales de programacion",y)
checks(c,"priority",["Tecnica / eficiencia","Fuerza maxima de dedos","Potencia / bloque","Resistencia de potencia","Resistencia especifica en via","Capacidad aerobica / continuidad","Fuerza general / antagonistas","Movilidad / control motor","Recuperacion / gestion de carga"],y,2)
field(c,"priority_notes","Prioridad principal y secundaria; justificacion",M,y+84,W-2*M,28,True)
field(c,"schedule","Frecuencia posible y dias disponibles",M,y+132,W-2*M,22,True)
field(c,"retest","Cuando y que tests repetir; mantener protocolo",M,y+174,W-2*M,22,True)
field(c,"coach_notes","Notas / decisiones pendientes",M,y+216,W-2*M,30,True)
callout(c,"REGLA","No sumar los ocho resultados en una nota global, no utilizar percentiles inventados y no comparar protocolos diferentes. Re-test solo si aporta una decision de entrenamiento.",M and y+260,42,PALEBLUE,NAVY,6.8)
c.save()

print("Generated client questionnaire, test manual and results sheet.")
