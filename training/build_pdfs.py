from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT, TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, PageBreak,
                                Table, TableStyle, KeepTogether, HRFlowable, Flowable)
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase.pdfmetrics import stringWidth
import os, math

OUT=os.path.dirname(os.path.abspath(__file__))
NAVY=HexColor('#132336')
INK=HexColor('#1D2935')
MUTED=HexColor('#637484')
TEAL=HexColor('#24B99A')
PALE=HexColor('#EAF5F2')
PALEBLUE=HexColor('#EEF3F7')
AMBER=HexColor('#D79A38')
LIGHT=HexColor('#F5F7F8')
WHITE=colors.white
RED=HexColor('#C45B5B')

font_path='/usr/share/fonts/truetype/lato'
pdfmetrics.registerFont(TTFont('Lato',font_path+'/Lato-Regular.ttf'))
pdfmetrics.registerFont(TTFont('Lato-Bold',font_path+'/Lato-Bold.ttf'))
pdfmetrics.registerFont(TTFont('Lato-Italic',font_path+'/Lato-Italic.ttf'))
pdfmetrics.registerFontFamily('Lato',normal='Lato',bold='Lato-Bold',italic='Lato-Italic',boldItalic='Lato-Bold')

PAGE_W,PAGE_H=A4
LEFT=18*mm; RIGHT=18*mm; TOP=19*mm; BOTTOM=18*mm
CONTENT_W=PAGE_W-LEFT-RIGHT

styles={}
styles['title']=ParagraphStyle('title',fontName='Lato-Bold',fontSize=28,leading=32,textColor=NAVY,spaceAfter=8)
styles['subtitle']=ParagraphStyle('subtitle',fontName='Lato',fontSize=12,leading=17,textColor=MUTED,spaceAfter=10)
styles['h1']=ParagraphStyle('h1',fontName='Lato-Bold',fontSize=19,leading=23,textColor=NAVY,spaceBefore=5,spaceAfter=9,keepWithNext=True)
styles['h2']=ParagraphStyle('h2',fontName='Lato-Bold',fontSize=13,leading=16,textColor=TEAL,spaceBefore=10,spaceAfter=5,keepWithNext=True)
styles['h3']=ParagraphStyle('h3',fontName='Lato-Bold',fontSize=10.3,leading=13,textColor=NAVY,spaceBefore=6,spaceAfter=3,keepWithNext=True)
styles['body']=ParagraphStyle('body',fontName='Lato',fontSize=8.8,leading=12.3,textColor=INK,spaceAfter=5)
styles['small']=ParagraphStyle('small',fontName='Lato',fontSize=7.4,leading=10,textColor=MUTED,spaceAfter=3)
styles['tiny']=ParagraphStyle('tiny',fontName='Lato',fontSize=6.5,leading=8,textColor=MUTED)
styles['bullet']=ParagraphStyle('bullet',parent=styles['body'],leftIndent=10,firstLineIndent=-7,bulletIndent=0,spaceAfter=2)
styles['tablehead']=ParagraphStyle('tablehead',fontName='Lato-Bold',fontSize=7.6,leading=9.2,textColor=WHITE)
styles['tablecell']=ParagraphStyle('tablecell',fontName='Lato',fontSize=7.2,leading=9.4,textColor=INK)
styles['tablebold']=ParagraphStyle('tablebold',fontName='Lato-Bold',fontSize=7.2,leading=9.4,textColor=NAVY)
styles['callout']=ParagraphStyle('callout',fontName='Lato',fontSize=8.3,leading=11.5,textColor=NAVY)
styles['coverlabel']=ParagraphStyle('coverlabel',fontName='Lato-Bold',fontSize=9,leading=11,textColor=TEAL,uppercase=True,spaceAfter=9)
styles['coverfoot']=ParagraphStyle('coverfoot',fontName='Lato',fontSize=8,leading=12,textColor=MUTED)
styles['sessiontitle']=ParagraphStyle('sessiontitle',fontName='Lato-Bold',fontSize=16,leading=19,textColor=NAVY,spaceAfter=4)

class VHDocTemplate(BaseDocTemplate):
    def __init__(self, filename, title, subtitle, **kwargs):
        super().__init__(filename,pagesize=A4,leftMargin=LEFT,rightMargin=RIGHT,topMargin=TOP,bottomMargin=BOTTOM,**kwargs)
        self.doc_title=title; self.doc_subtitle=subtitle
        frame=Frame(LEFT,BOTTOM,CONTENT_W,PAGE_H-TOP-BOTTOM,id='normal',leftPadding=0,rightPadding=0,topPadding=0,bottomPadding=0)
        self.addPageTemplates([PageTemplate(id='main',frames=[frame],onPage=self._page)] )
    def _page(self,c,doc):
        if doc.page==1:
            c.saveState()
            c.setFillColor(NAVY); c.rect(0,PAGE_H-9*mm,PAGE_W,9*mm,fill=1,stroke=0)
            c.restoreState(); return
        c.saveState()
        c.setStrokeColor(HexColor('#DCE4E8')); c.setLineWidth(.5)
        c.line(LEFT,PAGE_H-11*mm,PAGE_W-RIGHT,PAGE_H-11*mm)
        c.setFont('Lato-Bold',7); c.setFillColor(NAVY)
        c.drawString(LEFT,PAGE_H-8.2*mm,'VERTICAL HORIZONS  /  TRAINING')
        c.setFont('Lato',7); c.setFillColor(MUTED)
        c.drawRightString(PAGE_W-RIGHT,PAGE_H-8.2*mm,self.doc_title.upper()[:62])
        c.line(LEFT,11*mm,PAGE_W-RIGHT,11*mm)
        c.setFont('Lato',6.8); c.setFillColor(MUTED)
        c.drawString(LEFT,7*mm,'Plan de trabajo individual - revisar segun respuesta y contexto')
        c.drawRightString(PAGE_W-RIGHT,7*mm,str(doc.page))
        c.restoreState()

def P(txt,style='body'):
    return Paragraph(txt,styles[style])
def bullets(items):
    return KeepTogether([Paragraph('&bull; '+x,styles['bullet']) for x in items])
def heading(txt,level=1):
    return P(txt,'h1' if level==1 else 'h2' if level==2 else 'h3')
def callout(title,body,bg=PALE,border=TEAL):
    content=Paragraph(f'<b>{title}</b><br/>{body}',styles['callout'])
    t=Table([[content]],colWidths=[CONTENT_W-8*mm])
    t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),bg),('BOX',(0,0),(-1,-1),.7,border),('LINEBEFORE',(0,0),(0,-1),3,border),('LEFTPADDING',(0,0),(-1,-1),8),('RIGHTPADDING',(0,0),(-1,-1),8),('TOPPADDING',(0,0),(-1,-1),7),('BOTTOMPADDING',(0,0),(-1,-1),7)]))
    return t

def make_table(headers, rows, widths, repeatRows=1, font='tablecell'):
    data=[[P(h,'tablehead') for h in headers]]
    for row in rows:
        data.append([P(str(v), 'tablebold' if j==0 else font) for j,v in enumerate(row)])
    t=Table(data,colWidths=widths,repeatRows=repeatRows,hAlign='LEFT')
    t.setStyle(TableStyle([
        ('BACKGROUND',(0,0),(-1,0),NAVY),('VALIGN',(0,0),(-1,-1),'TOP'),
        ('GRID',(0,0),(-1,-1),.35,HexColor('#D5DEE4')),
        ('ROWBACKGROUNDS',(0,1),(-1,-1),[WHITE,LIGHT]),
        ('LEFTPADDING',(0,0),(-1,-1),5),('RIGHTPADDING',(0,0),(-1,-1),5),
        ('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),5)
    ]))
    return t

def cover(story,tag,title,subtitle,meta,accent='PERFORMANCE / CLIMBING'):
    story.append(Spacer(1,24*mm))
    story.append(P('VERTICAL HORIZONS  /  '+accent,'coverlabel'))
    story.append(Spacer(1,5*mm))
    story.append(P(title,'title'))
    story.append(P(subtitle,'subtitle'))
    story.append(Spacer(1,6*mm))
    story.append(HRFlowable(width='100%',thickness=2,color=TEAL,spaceBefore=4,spaceAfter=9))
    for line in meta:
        story.append(P(line,'coverfoot'))
    story.append(Spacer(1,35*mm))
    story.append(callout('PUNTO DE PARTIDA',tag,bg=PALEBLUE,border=NAVY))
    story.append(Spacer(1,30*mm))
    story.append(P('Documento de trabajo personal. No es un plan cerrado: los bloques avanzan por semanas de entrenamiento efectivamente realizadas, no por semanas del calendario.','small'))
    story.append(PageBreak())

def session_card(code,title,goal,duration,load,kit,steps,quality,progress,avoid=None):
    out=[P(f'{code}  |  {title}','sessiontitle')]
    rows=[('Objetivo',goal),('Duracion orientativa',duration),('Carga',load),('Material',kit)]
    t=Table([[P(a,'tablebold'),P(b,'tablecell')] for a,b in rows],colWidths=[34*mm,CONTENT_W-34*mm])
    t.setStyle(TableStyle([('BACKGROUND',(0,0),(0,-1),PALEBLUE),('GRID',(0,0),(-1,-1),.35,HexColor('#D5DEE4')),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),5),('RIGHTPADDING',(0,0),(-1,-1),5),('TOPPADDING',(0,0),(-1,-1),4),('BOTTOMPADDING',(0,0),(-1,-1),4)]))
    out += [t,Spacer(1,5),heading('Desarrollo',3)]
    for s in steps: out.append(Paragraph('&bull; '+s,styles['bullet']))
    out += [heading('Control de calidad',3),P(quality)]
    out += [heading('Progresion',3),P(progress)]
    if avoid: out += [heading('Evitar',3),P(avoid)]
    out += [Spacer(1,4),HRFlowable(width='100%',thickness=.5,color=HexColor('#DCE4E8'),spaceBefore=2,spaceAfter=7)]
    return out

# ---------------- ANNUAL PLAN ----------------
story=[]
cover(story,
      'Escalador de nivel avanzado. 18 anos de practica; maximo 8b encadenado tras 5 sesiones y 12-15 intentos totales; alrededor de 40 vias 8a; bloque maximo 7C con 2-3 sesiones; prioridad habitual: roca y vias.',
      'PLAN ANUAL DE ENTRENAMIENTO',
      'Escalada deportiva - fuerza, potencia, resistencia especifica y rendimiento en roca',
      ['Perfil de referencia: escalador avanzado con alta especificidad en roca',
       'Estructura semanal habitual: lunes roca / miercoles sala / viernes roca',
       'Version de trabajo: diciembre 2026 - ciclo de 52 semanas de entrenamiento'])

story += [heading('01  /  Perfil y criterio de trabajo'),
 P('El historial descrito refleja un escalador avanzado, con rendimiento de referencia en via y experiencia amplia de lectura, gestion de intentos y proyecto. El objetivo no es acumular mas sesiones duras ni convertir el plan en una preparacion de competicion de bloque: es mejorar la disponibilidad de fuerza, la capacidad de repetir movimientos intensos, la resistencia local y la ejecucion de vias duras, preservando la calidad de la escalada exterior.'),
 make_table(['Dato aportado','Lectura operativa'],[
 ('18 anos escalando; roca frecuente','La especificidad y la experiencia tecnica son activos centrales. El trabajo fisico debe complementar, no sustituir, la roca.'),
 ('8b despues de 5 sesiones / 12-15 pegues','La via objetivo suele resolverse con exposicion y repeticion. Priorizar la calidad de cada intento, el descanso y el aprendizaje entre intentos.'),
 ('~40 vias 8a, con costes variables','No asumir un unico limitante. Analizar estilo, longitud, continuidad, tipo de agarre, reposos y secuencia.'),
 ('Bloque maximo 7C tras 2-3 sesiones; poco volumen habitual','Hay margen de practica especifica de bloque/potencia, pero el 7C no diagnostica por si solo falta de fuerza.'),
 ('Lunes roca / miercoles sala / viernes roca; semanas variables','Usar microciclos flexibles. Si faltan dias, no recuperar sesiones perdidas ni comprimir cargas.')
 ],[48*mm,CONTENT_W-48*mm]),
 Spacer(1,5),callout('HIPOTESIS QUE DEBE VALIDARSE', 'No conocemos edad, historial de lesiones, medidas de fuerza, tiempo disponible por sesion, estilo de vias objetivo ni material exacto. Por eso las dosis iniciales son conservadoras y se ajustan tras 3-4 semanas de registro. No se prescribe campus maximo ni fingerboard al fallo.'),
 heading('02  /  Reglas maestras'),
 bullets([
 '<b>La roca manda.</b> Cuando hay una via objetivo o condiciones buenas, el trabajo de sala se adapta para llegar fresco a la roca.',
 '<b>Maximo dos estimulos duros de dedos por semana.</b> En muchas semanas bastara uno. Un dia duro incluye bloque limite, hangs maximos o proyecto de via muy exigente.',
 '<b>El miercoles no tiene que ser duro.</b> Debe ser el dia estructurado, pero su contenido cambia segun la carga del lunes y el objetivo del viernes.',
 '<b>Calidad antes que cantidad.</b> Cortar una sesion cuando la precision, la velocidad, la coordinacion o la calidad de agarre caen de forma clara.',
 '<b>Progresion por entrenamiento realizado.</b> Una semana sin entrenar no cuenta como semana completada del bloque.'
 ])]

story += [PageBreak(),heading('03  /  Macro ciclo anual de 52 semanas'),
 P('La secuencia siguiente es un modelo anual. Esta expresada en semanas de entrenamiento efectivo; se puede desplazar para coincidir con la temporada de roca, los viajes o los proyectos. No se avanza automaticamente si hay semanas sin entrenar, enfermedad, dolor o fatiga acumulada.'),
 make_table(['Bloque','Duracion','Prioridad','Resultado buscado'],[
 ('A. Transicion y diagnostico','4 sem.','Descargar fatiga, revisar tecnica, establecer referencias y elegir limitantes.','Llegar fresco y tener 2-3 objetivos medibles.'),
 ('B. Base especifica','8 sem.','Capacidad aerobica local, volumen submaximo, tecnica, movilidad y fuerza general.','Mejorar tolerancia y consistencia sin fatiga residual.'),
 ('C. Fuerza maxima y potencia','8 sem.','Bloque limite, fuerza de dedos si procede, tiron y potencia de movimiento.','Aumentar reserva de fuerza y calidad de movimientos duros.'),
 ('D. Resistencia de potencia','8 sem.','Enlaces, intervalos en via, circuitos y recuperacion entre esfuerzos.','Sostener secuencias intensas y gestionar el pump.'),
 ('E. Preparacion especifica en via','4 sem.','Lectura, secuenciacion, reposos, clipping, enlaces y ritmo de pegues.','Transferir capacidades a la roca y al estilo objetivo.'),
 ('F. Rendimiento exterior','12 sem.','Proyectos, intentos de calidad, ajuste tactico y mantenimiento.','Encadenar objetivos con minimo volumen inutil.'),
 ('G. Mantenimiento / segundo pico','4 sem.','Mantener fuerza y potencia, alternar proyectos y vias de volumen.','Conservar forma y sostener una segunda ventana de rendimiento.'),
 ('H. Transicion final','4 sem.','Reducir carga, recuperar motivacion, revisar y reiniciar.','Cerrar el ciclo sin arrastrar fatiga.')
 ],[36*mm,21*mm,75*mm,CONTENT_W-132*mm]),
 Spacer(1,5),callout('COMO AVANZAR POR LOS BLOQUES', 'Cada mesociclo de 4 semanas usa 3 semanas de carga progresiva + 1 semana de descarga. En bloques de 8 semanas: repetir el patron dos veces, cambiando solo una variable principal. En bloques de 12 semanas: tres ciclos. El bloque de 6 semanas de resistencia de potencia puede organizarse como 2 semanas de carga + 1 descarga, repetido dos veces, si la asistencia es irregular.'),
 heading('A. Transicion y diagnostico - 4 semanas',2),
 bullets(['Semana 1: 40-60% del volumen habitual, escalada facil y movilidad; nada de tests maximos.',
 'Semanas 2-3: 2 sesiones faciles/moderadas y una sesion tecnica; registrar RPE, intentos y sensacion de dedos.',
 'Semana 4: test submaximo reproducible y revision de vias recientes. Elegir 1 limitante principal y 1 secundario.']),
 heading('B. Base especifica - 8 semanas',2),
 bullets(['Dos ciclos 3:1. Mantener 1 sesion de continuidad facil (ARC o vias largas), 1 sesion de tecnica/volumen y 1 estimulo moderado de fuerza general.',
 'Trabajo de roca: 4-7 vias claramente submaximas, priorizando economia, pies, ritmo, reposos y lectura. No transformar cada salida en proyecto.',
 'Dedos: exposicion progresiva y sin fallo; no combinar volumen alto de roca con un nuevo bloque de hangs.']),
 heading('C. Fuerza maxima y potencia - 8 semanas',2),
 bullets(['Miercoles como sesion clave indoor: elegir <b>una</b> via principal: bloque limite/potencia o hangs maximos, no ambos a volumen completo.',
 'Bloque limite: 4-6 problemas o secuencias de 3-6 movimientos; 3-5 min de descanso; pocos intentos de alta calidad.',
 'Hangs maximos solo si los dedos estan sanos y la fuerza de dedos es un limitante plausible: 4-6 series de 7-10 s a RPE 8, con 2.5-3.5 min de descanso y agarre controlado.',
 'La roca lunes/viernes se mantiene especifica, pero una sesion debe ser submaxima si el miercoles fue muy intenso.'])]

story += [PageBreak(),heading('04  /  Macro ciclo: bloques de transferencia'),
 heading('D. Resistencia de potencia - 8 semanas',2),
 bullets(['Progresar de enlaces cortos a esfuerzos de 2-4 min y circuitos de 20-40 movimientos, con recuperaciones completas entre series.',
 'Usar 1 sesion de intervalos por semana como maximo al principio; la roca dura cuenta como estimulo intenso.',
 'La intensidad debe permitir terminar con tecnica aun reconocible. Si cada repeticion se convierte en un fallo, reducir grado, longitud o numero de series.']),
 heading('E. Preparacion especifica en via - 4 semanas',2),
 bullets(['Seleccionar una via objetivo o un estilo que se repita en los proyectos: desplome, placa, continuidad, regletas, pinzas, resistencia corta/larga.',
 'Construir enlaces en la sala o en vias similares. Practicar secuencia, respiracion, sacudidas, clipping y decisiones de reposo.',
 'Reducir trabajo general y mantener solo una dosis corta de potencia/fuerza si se conserva frescura.']),
 heading('F. Rendimiento exterior - 12 semanas',2),
 bullets(['Dos dias potenciales de roca, pero no necesariamente dos dias duros. En una semana optima: 1 dia de proyecto y 1 dia de volumen tecnico o segundo proyecto de menor carga.',
 'En el dia de proyecto: 2-4 pegues de calidad segun longitud, condiciones, tiempo y recuperacion. Descansar hasta recuperar respiracion, antebrazos, atencion y sensacion de fuerza; habitualmente 20-40 min para pegues maximos largos, pero manda la recuperacion real.',
 'En el miercoles indoor: mantenimiento o trabajo de debilidad concreta con dosis baja. Evitar una sesion completa de fuerza maxima si hay proyecto duro el viernes.',
 'Registrar el resultado de cada pegue: punto de caida, causa, estrategia de reposo, secuencia, condiciones y cambio que se probara en el siguiente intento.']),
 heading('G. Mantenimiento / segundo pico - 4 semanas',2),
 bullets(['Mantener fuerza de dedos con 2-4 series de calidad cada 7-10 dias si aporta; mantener potencia con pocas secuencias limite y descanso amplio.',
 'Intercalar semanas de proyecto con semanas de volumen/onsight. Una semana de volumen no debe incluir hangs maximos y bloque limite adicionales.',
 'Si aparece un proyecto prioritario, repetir un mini ciclo de 3 semanas especificas + 1 semana reducida.']),
 heading('H. Transicion final - 4 semanas',2),
 bullets(['Bajar volumen un 40-60% durante 1-2 semanas; mantener movimiento facil y actividad general.',
 'Tomar 1-2 semanas sin estructura si hay fatiga mental o fisica. No usar este periodo para recuperar sesiones atrasadas.',
 'Revisar que adaptaciones se transfirieron a roca y reordenar prioridades del siguiente ciclo.']),
 heading('05  /  Microciclo: como encajar lunes, miercoles y viernes'),
 P('La estructura de dias se conserva, pero la funcion de cada dia rota. Un microciclo no es una obligacion de entrenar tres dias: es una plantilla de referencia cuando la semana lo permite.'),
 make_table(['Dia','Modelo de semana de fuerza','Modelo de semana de rendimiento exterior'],[
 ('Lunes - roca','Volumen tecnico / vias submaximas RPE 5-6. Economizar energia antes del miercoles.','Proyecto principal: 2-4 pegues de calidad RPE 8-9, si llegas fresco.'),
 ('Miercoles - sala','Sesion clave: bloque limite O hangs maximos (elegir una sola prioridad).','Tecnica, movilidad, fuerza general ligera o continuidad facil RPE 4-6.'),
 ('Viernes - roca','Proyecto especifico / 2-4 esfuerzos de via exigente RPE 8.','Segundo dia de roca: proyecto secundario o volumen tecnico segun fatiga.'),
 ('Sabado-domingo','Recuperacion; paseo suave o movilidad opcional.','Recuperacion; evitar otra carga intensa de dedos.')
 ],[31*mm,78*mm,CONTENT_W-109*mm]),
 callout('REGLA SI LUNES FUE MUY DURO', 'Si el lunes fue una jornada de proyecto exigente, el miercoles pasa a tecnica, movilidad y antagonistas. El viernes puede volver a ser duro solo si los dedos, codos, hombros y el rendimiento en el calentamiento son normales. Si no, hacer volumen submaximo o descansar.'),
 heading('06  /  Recuperacion entre sesiones'),
 make_table(['Estimulo','Recuperacion orientativa antes de otro estimulo duro de dedos','Nota de uso'],[
 ('Bloque limite / boulder maximo','48-72 h','72 h si hay alto numero de intentos, caidas o fatiga residual.'),
 ('Hangs maximos','48-72 h','No entrenar a traves de dolor, sensibilidad de poleas o perdida de fuerza.'),
 ('Resistencia de potencia / intervalos intensos','48-72 h','Puede requerir mas si el pump fue extremo o se combino con proyecto.'),
 ('Proyecto de via al limite','48-72 h','La carga real depende del numero de pegues, longitud, estilo y condiciones.'),
 ('Tecnica / ARC facil / vias submaximas','24-48 h','Debe acabar con sensacion de margen; no perseguir el pump.'),
 ('Fuerza general moderada','24-48 h','Evitar agujetas o fatiga de traccion antes del proyecto.')
 ],[42*mm,55*mm,CONTENT_W-97*mm]),
 P('Estas ventanas son reglas practicas de planificacion, no garantias biologicas. Si persiste rigidez, dolor, sensibilidad localizada, perdida de fuerza o calentamiento anormal, alargar el reposo y retirar el estimulo provocador.'),
 ]

story += [PageBreak(),heading('07  /  Semaforo de disponibilidad'),
 make_table(['Estado','Senales antes/durante el calentamiento','Decision'],[
 ('VERDE','Sin dolor; fuerza y coordinacion habituales; calentamiento progresivo normal; motivacion estable.','Realizar la sesion prevista. Mantener el volumen objetivo.'),
 ('AMBAR','Sueno pobre, fatiga general, dedos rigidos, calentamiento lento, rendimiento 1-2 niveles por debajo o agujetas relevantes.','Reducir volumen 30-50%; sustituir maximos por tecnica/ARC; quitar hangs/campus.'),
 ('ROJO','Dolor agudo o localizado, sensibilidad de polea/tendon, hinchazon, perdida de fuerza, dolor que aumenta al cargar.','No escalar con carga sobre esa zona. Evaluar con profesional sanitario/fisio deportivo; no hacer tests para comprobar.')
 ],[24*mm,84*mm,CONTENT_W-108*mm]),
 heading('08  /  Descarga y progresion'),
 bullets(['En cada bloque de 4 semanas: 3 semanas progresivas y 1 de descarga. La descarga reduce el volumen aproximadamente 30-50%; se puede mantener alguna intensidad breve si todo esta verde.',
 'Progresar una sola variable por vez: dificultad, numero de series, tiempo bajo tension, longitud del circuito o recuperacion. No subir simultaneamente todas.',
 'No compensar sesiones perdidas. Si entrenas una sola vez una semana, elige roca especifica o el estimulo prioritario y continua con el bloque sin comprimir trabajo.',
 'Si faltas 7-10 dias, volver con 60-70% del volumen anterior. Si faltas 2-3 semanas, reiniciar una semana facil y revalidar respuesta antes de volver a maximos.']),
 heading('09  /  Evaluacion: que medir'),
 make_table(['Indicador','Como registrarlo','Cuando revisar'],[
 ('Rendimiento en via','Grado, estilo, longitud, intentos, caidas, causa, calidad del reposo y condiciones.','Cada proyecto y resumen mensual.'),
 ('Bloque/potencia','Secuencias reproducibles de 3-6 movimientos; calidad y numero de intentos.','Inicio y final de bloque de potencia.'),
 ('Fuerza dedos','Solo si es relevante: mismo canto, mismo agarre, mismo protocolo y carga. No comparar tests distintos.','Cada 6-8 semanas, nunca fatigado.'),
 ('Resistencia especifica','Circuito o enlace repetible: movimientos/tiempo, grado, descanso, RPE y caida de calidad.','Inicio y final del bloque de resistencia.'),
 ('Carga global','Duracion x RPE de sesion (0-10); anotar tambien carga de roca y gimnasio.','Semanal.'),
 ('Estado fisico','Dolor 0-10, rigidez, sueno, motivacion y sensacion de dedos.','Antes de cada sesion.')
 ],[38*mm,89*mm,CONTENT_W-127*mm]),
 callout('TESTS: NO BUSCAR RECORDS TODAS LAS SEMANAS', 'Un test debe ser repetible y responder una pregunta. Para un escalador avanzado, el dato mas util suele ser el rendimiento en vias conocidas y la calidad de los intentos, no un test maximo aislado. La literatura no ofrece umbrales universales para decir que un escalador de cierto grado debe colgar cierto peso.'),
 heading('10  /  Plantilla de semana y decision rapida'),
 make_table(['Situacion semanal','Lunes','Miercoles','Viernes'],[
 ('Tres dias, lunes fresco','Roca moderada/tecnica','Estimulo clave indoor','Roca proyecto'),
 ('Lunes muy duro','Proyecto','Tecnica + antagonistas, sin dedos maximos','Roca segun recuperacion; puede ser submaxima'),
 ('Solo dos dias','Sesion prioritaria en roca','Descanso / movilidad','Sala especifica o roca, segun bloque'),
 ('Solo un dia','Roca de calidad o sesion de mantenimiento','-','-'),
 ('Semana de descarga','Roca facil, volumen reducido','Tecnica/movilidad','Roca facil o descanso')
 ],[36*mm,CONTENT_W/4,CONTENT_W/4,CONTENT_W/4]),
 P('Antes de salir: define una meta de sesion, un limite de carga y un criterio de finalizacion. Al terminar: RPE, duracion, sensacion de dedos y una nota tecnica. La sesion debe poder evaluarse al dia siguiente, no solo por el grado escalado.'),
 heading('11  /  Base cientifica y limites de la evidencia'),
 P('La evidencia disponible apoya la utilidad potencial del entrenamiento de fuerza y de los intervalos especificos para mejorar variables como fuerza de dedos, tasa de desarrollo de fuerza y resistencia local. Sin embargo, el numero de ensayos en escaladores avanzados es limitado y la transferencia al rendimiento real no es uniforme. Por eso este programa prioriza la especificidad, la calidad y la medicion individual.'),
 P('<b>Referencias seleccionadas</b>','h3'),
 P('1. Stien N. et al. (2023). <i>Effects of climbing- and resistance-training on climbing-specific performance: a systematic review and meta-analysis.</i> Biology of Sport, 40(1), 179-191. <link href="https://pubmed.ncbi.nlm.nih.gov/36636194/" color="#168B76">PubMed</link>.', 'small'),
 P('2. Saeterbakken A.H. et al. (2024). <i>The Connection Between Resistance Training, Climbing Performance, and Injury Prevention.</i> Sports Medicine - Open, 10, 10. <link href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10798940/" color="#168B76">Texto completo</link>.', 'small'),
 P('3. Langer K. et al. (2023). <i>Strength Training in Climbing: A Systematic Review.</i> Journal of Strength and Conditioning Research, 37(3), 751-767. <link href="https://pubmed.ncbi.nlm.nih.gov/36820707/" color="#168B76">PubMed</link>.', 'small'),
 P('4. López-Rivera E. &amp; González-Badillo J.J. (2019). <i>Comparison of the Effects of Three Hangboard Strength and Endurance Training Programs on Grip Endurance in Sport Climbers.</i> Journal of Human Kinetics, 66, 183-195. <link href="https://pubmed.ncbi.nlm.nih.gov/30988852/" color="#168B76">PubMed</link>.', 'small'),
 P('5. Quarmby A. et al. (2023). <i>Risk factors and injury prevention strategies for overuse injuries in adult climbers: a systematic review.</i> Frontiers in Sports and Active Living, 5, 1269870. <link href="https://pubmed.ncbi.nlm.nih.gov/38162697/" color="#168B76">PubMed</link>.', 'small'),
 callout('SIGUIENTE AJUSTE DEL PLAN', 'Tras las primeras 4 semanas, revisar el diario y decidir si la prioridad real es fuerza maxima, potencia dinamica, resistencia de potencia, recuperacion entre pegues, tecnica de reposo o estrategia de proyecto. No tiene sentido especializar el bloque sin ese diagnostico.',bg=PALEBLUE,border=NAVY)]

pdf1=os.path.join(OUT,'VH_Plan_Anual_Escalada_2027.pdf')
doc=VHDocTemplate(pdf1,'Plan anual','Escalada avanzada')
doc.build(story)

# ---------------- SESSION CATALOGUE ----------------
s=[]
cover(s,'Manual practico de sesiones para el perfil descrito: escalada deportiva avanzada, foco en vias y roca, con un dia indoor estructurado y dos dias potenciales de roca.',
      'MANUAL DE SESIONES',
      'Fichas de trabajo: fuerza, potencia, resistencia, tecnica, proyecto y preparacion fisica',
      ['Incluye 12 protocolos adaptables y criterios de carga',
       'Duraciones orientativas; ajustar al muro, estilo, condiciones y disponibilidad',
       'Usar junto al Plan Anual: no combinar todas las fichas en una misma semana'])
s += [heading('Como elegir una sesion'),
 P('Cada ficha tiene un estimulo principal. Selecciona la ficha segun el bloque del macro ciclo y la recuperacion disponible. El entrenamiento de escalada ya carga dedos, codos y hombros: no anadas de forma automatica hangs, campus, bloque limite y vias al limite en un solo dia.'),
 callout('REGLA DE DOSIS', 'En una semana con tres dias de escalada, cuenta la roca dura como una sesion intensa. Empieza con un maximo de dos dias duros de dedos por semana; deja al menos 48-72 horas entre estimulos maximos y convierte el tercer dia en tecnica, volumen submaximo o recuperacion.'),
 heading('Calentamiento comun - 20 a 30 minutos'),
 make_table(['Parte','Duracion','Contenido'],[
 ('Activacion general','5-7 min','Subir temperatura: caminar rapido, bici suave o movilidad dinamica general.'),
 ('Movilidad especifica','4-6 min','Munecas, dedos, codos, hombros, escapulas, torax, cadera y tobillos. Sin estirar agresivamente.'),
 ('Escalada progresiva','8-12 min','Vias muy faciles / bloques faciles; aumentar gradualmente longitud e inclinacion.'),
 ('Reclutamiento','3-5 min','2-3 secuencias progresivas; evitar saltar directamente a regletas pequenas o movimientos maximos.'),
 ('Entrada al estimulo','2-3 min','1-2 esfuerzos controlados cerca de la intensidad objetivo y descanso completo.')
 ],[34*mm,22*mm,CONTENT_W-56*mm]),
 callout('PARA HANGS O BLOQUE LIMITE', 'El calentamiento debe ser mas largo si el ambiente es frio o las manos estan frias. Empezar con agarres grandes, luego medianos y solo entonces el agarre previsto. No testear el maximo como parte del calentamiento.'),
 heading('Escala RPE para este manual'),
 make_table(['RPE','Sensacion','Uso habitual'],[
 ('3-4','Facil, margen grande, respiracion controlada.','ARC, tecnica facil, recuperacion.'),
 ('5-6','Moderado; quedan bastantes movimientos en reserva.','Volumen tecnico, vias submaximas, fuerza general.'),
 ('7','Duro pero repetible sin fallo; tecnica estable.','Intervalos moderados, resistencia local.'),
 ('8','Muy duro; 1-2 unidades de margen.','Fuerza de calidad / potencia controlada.'),
 ('9','Casi maximo, muy pocas repeticiones de calidad.','Intentos limite o proyecto; uso limitado.'),
 ('10','Maximo / fallo.','No es objetivo habitual de las sesiones programadas.')
 ],[18*mm,75*mm,CONTENT_W-93*mm]),PageBreak()]

sessions=[
('S1','Bloque limite: fuerza y coordinacion','Aumentar la capacidad de resolver movimientos de alta intensidad sin acumular intentos fatigados.','75-100 min','Alta; RPE 8-9 en pocos esfuerzos','Muro de bloque / spray wall',[
 'Despues del calentamiento, elegir 4-6 problemas/secuencias de 3-6 movimientos, con estilos relevantes para tus vias (regleta, compresion, desplome, taloneo, coordinacion).',
 'Trabajar 2-4 intentos de calidad por problema, con 3-5 min de descanso entre intentos y 4-6 min entre bloques si hace falta.',
 'Priorizar lectura y ejecucion. Cambiar beta si un intento aporta informacion; evitar repetir sin proposito.',
 'Volumen inicial: 12-20 movimientos duros de alta calidad, no una cifra obligatoria de pegues.',
 'Terminar con 10 min de tecnica facil o movilidad, no con otro circuito al fallo.'
 ],'La velocidad, precision y tension corporal deben mantenerse. Finalizar cuando dos intentos seguidos caigan claramente por debajo del nivel inicial o la tecnica se deteriore.','Añadir una secuencia o un intento de calidad, no ambos. Subir dificultad solo si la ejecucion es limpia.','No combinar con hangs maximos completos en la misma sesion. No perseguir el fallo ni hacer campus maximo si no forma parte de una progresion especifica.'),
('S2','Fuerza maxima de dedos: hangs controlados','Elevar la reserva de fuerza de dedos solo cuando exista una razon concreta para ello.','45-70 min','Alta; RPE 8, sin fallo','Fingerboard con canto estable y cronometro',[
 'Calentamiento general + especifico de dedos de 20-30 min.',
 'Elegir un canto que permita mantener posicion estable; preferir agarre semi-arqueo o abierto. No usar un canto minimo por ego.',
 'Realizar 4-6 series de 7-10 s a RPE 8 (aprox. 1-2 s en reserva), descansando 2.5-3.5 min.',
 'Usar asistencia con pies, contrapeso o carga adicional para ajustar la intensidad. Mantener el mismo protocolo durante el bloque.',
 'Un solo agarre principal por sesion; si se usan dos, dividir el volumen y reducir series totales.'
 ],'La posicion de hombro y escapula es estable; no hay dolor; el tiempo y la carga se mantienen sin temblor o deformacion progresiva.','Aumentar ligeramente la carga o reducir un poco la asistencia solo cuando todas las series sean limpias. No reducir el canto y subir la carga a la vez.','No entrenar con dolor, rigidez localizada o sensibilidad de poleas. No llegar al fallo. Empezar con 1 exposicion semanal como maximo; con mucha roca dura puede bastar una cada 7-10 dias.'),
('S3','Potencia dinamica y contacto','Mejorar velocidad de aplicacion de fuerza, coordinacion y precision en movimientos dinamicos.','60-90 min','Alta pero volumen bajo; RPE 8-9','Muro de bloque con presas grandes/medianas',[
 'Seleccionar 3-5 movimientos dinamicos o lanzamientos controlables, empezando por amplitud y dificultad moderadas.',
 'Realizar 3-5 series de 2-3 intentos; descansar 2-4 min entre intentos.',
 'Practicar recepcion silenciosa, contacto preciso, cadera y control de hombro.',
 'Aumentar la dificultad por amplitud, velocidad o menor calidad de presa, de una variable cada vez.',
 'Cerrar si la recepcion pierde control o aparece carga no habitual en hombro/codo.'
 ],'El movimiento es rapido y la recepcion controlada. No acumular intentos cuando se pierde precision.','Subir una variable cada 1-2 semanas si no hay sintomas y la tecnica se mantiene.','No realizar dinamicos maximos fatigado. No es obligatorio usar campus para desarrollar potencia.'),
('S4','Resistencia de potencia: circuitos cortos','Sostener secuencias intensas y aprender a recuperar en posiciones utiles.','75-100 min','RPE 7-8','Muro de bloque o via/circuito',[
 'Elegir 2-3 circuitos de 12-25 movimientos o 4-6 bloques de dificultad moderada-alta enlazados.',
 'Realizar 2-4 repeticiones por circuito, dejando 4-7 min de descanso entre repeticiones.',
 'Objetivo: mantener calidad de pies y fluidez hasta el final, con pump significativo pero sin colapso.',
 'Alternativa 4x4: 2-3 rondas de 4 bloques submaximos encadenados, con poca pausa entre bloques y 4-6 min entre rondas.',
 'Empezar con 2 rondas/series; progresar a 3-4 solo si la calidad permanece.'
 ],'La ultima repeticion debe ser dura pero tecnicamente reconocible. Si se cae por fallo muscular repetido, bajar grado o longitud.','Aumentar primero una repeticion o una ronda. Despues subir longitud o dificultad.','No usar la sesion de 4x4 como test maximo. No sumar luego hangs de resistencia al fallo.'),
('S5','Resistencia especifica en via: intervalos','Mejorar el mantenimiento de fuerza y la recuperacion local en esfuerzos largos.','80-120 min','RPE 7-8','Muro de cuerda, travesia o circuito continuo',[
 'Elegir una via/circuito que permita 2-4 min de escalada continua sin crux unico imposible.',
 'Realizar 4-6 intervalos de 2-4 min a ritmo controlado, con 3-5 min de reposo.',
 'En una segunda variante, enlazar 20-40 movimientos a intensidad alta controlada, 3-4 repeticiones con 5-8 min de reposo.',
 'Practicar sacudidas, respiracion, reposos, clipping eficiente y ritmo.',
 'Detener la serie cuando la calidad se desplome o la recuperacion entre intervalos sea claramente peor.'
 ],'La duracion y la calidad se mantienen relativamente estables. No debe convertirse en 4-6 pegues maximos.','Añadir un intervalo o ampliar 15-30 s la duracion total; no subir volumen e intensidad simultaneamente.','No hacer intervalos duros menos de 48 h antes de un proyecto prioritario si sigues fatigado.'),
('S6','Continuidad aerobica local: ARC','Desarrollar volumen facil y capacidad de moverse durante tiempo prolongado con poco pump.','35-60 min de trabajo; 60-80 min total','RPE 3-4','Muro continuo, travesia o vias faciles',[
 '2 bloques de 10-20 min de escalada continua en presas comodas y terreno moderado.',
 'Descansar 4-6 min entre bloques.',
 'Mantener pump bajo, respiracion fluida, pies silenciosos y brazos relajados cuando sea posible.',
 'Si el pump sube por encima de 4/10, bajar inclinacion/dificultad o parar unos minutos.',
 'Usar travesia o vias faciles; el objetivo no es mejorar el grado.'
 ],'Terminar con sensacion de frescura y margen. La sesion no debe afectar al dia siguiente.','Aumentar 2-3 min por bloque, hasta 2x20 min, antes de aumentar dificultad.','No hacer ARC en desplome o presas pequeñas si genera fatiga intensa de dedos.'),
('S7','Roca: dia de proyecto / redpoint','Transferir las capacidades al objetivo y mejorar decisiones, ejecucion y calidad de intentos.','3-5 h en roca, segun accesos y condiciones','Alta; 2-4 pegues prioritarios','Via objetivo, cuerda, equipo habitual',[
 'Calentar en vias faciles y progresivas; preparar la piel y el sistema de seguridad antes de los intentos.',
 'Revisar secuencia, clipping, reposos, zonas de riesgo y estrategia de caida/aseguramiento.',
 'Hacer 2-4 pegues de calidad segun la via, tiempo y recuperacion. Para cada pegue, definir un objetivo concreto.',
 'Descansar lo suficiente entre intentos; en esfuerzos maximos largos puede requerirse 20-40 min o mas. No imponer un cronometro si no estas recuperado.',
 'Tras cada pegue, registrar punto de caida y causa: fuerza, secuencia, lectura, reposo, clipping, piel, condiciones o decision.',
 'Terminar si los intentos pierden calidad o las condiciones cambian demasiado.'
 ],'Cada intento aporta informacion o una posibilidad real de encadenar. Evitar pegues repetidos sin una modificacion concreta.','Progresar mejorando un tramo, un reposo o una decision; no aumentar el numero de pegues por sistema.','No hacer un segundo proyecto maximo el mismo dia si el primero ya genero fatiga extrema.'),
('S8','Roca: volumen tecnico / onsight','Mejorar economia, lectura, pies, ritmo y repertorio tecnico sin acumular fatiga de proyecto.','2-4 h','Moderada; RPE 5-7','Roca o muro de cuerda',[
 'Elegir 4-7 vias por debajo del limite del dia, adaptadas a longitud y estilo.',
 'Alternar un foco tecnico por via: pies silenciosos, cadera, brazos extendidos, respiracion, lectura, reposos o clipping.',
 'En 1-2 vias, practicar onsight/flash: lectura previa, plan A/B y gestion de incertidumbre.',
 'Descansar 5-10 min o lo necesario para mantener ejecucion estable.',
 'No convertir cada via en un proyecto ni hacer pegues al fallo.'
 ],'El objetivo tecnico se completa y las ultimas vias mantienen calidad. Si el pump sube demasiado, reducir numero o grado.','Cambiar estilo o aumentar ligeramente la dificultad manteniendo RPE.','No usar el dia tecnico para competir con el grado maximo del sector.'),
('S9','Fuerza general de soporte','Mantener fuerza de traccion, empuje, tronco y estabilidad escapular con dosis recuperable.','30-45 min','Moderada; RPE 6-7','Mancuernas, barra, bandas o peso corporal',[
 'Dominadas o traccion: 3x4-6, dejando 2 repeticiones en reserva.',
 'Remo horizontal: 3x6-10.',
 'Empuje (flexiones o press): 2-3x8-12.',
 'Rotacion externa / serrato / control escapular: 2x12-15.',
 'Core: hollow hold o dead bug, 3x20-30 s o 3x8-10 por lado.',
 'Descanso 90-150 s en ejercicios principales; evitar fallo muscular.'
 ],'No hay agujetas fuertes ni perdida de rendimiento en la sesion de escalada siguiente. Priorizar ejecucion.','Subir repeticiones hasta el tope del rango y despues aumentar ligeramente la carga.','No hacer una sesion de fuerza general pesada el dia anterior a un proyecto duro.'),
('S10','Antagonistas y cuidado de hombro/codo','Aportar trabajo complementario de empuje, manguito rotador, extensores y control de escapula.','15-25 min','Baja-moderada; RPE 5-6','Bandas, mancuernas ligeras, suelo',[
 'Rotacion externa con banda: 2x12-15 por lado.',
 'Wall slides / serratus reach: 2x10-12.',
 'Flexiones controladas o press ligero: 2x8-12.',
 'Extensores de muneca / reverse wrist curl: 2x12-15.',
 'Pronacion-supinacion controlada: 2x10-12 por lado.',
 'Trabajo escapular de traccion ligera: 2x10.'
 ],'Movimientos sin dolor y sin compensaciones. Mantener esfuerzo lejos del fallo.','Primero mejorar control y rango; luego aumentar ligeramente resistencia.','No usar este bloque para tratar una lesion diagnostica; si hay dolor persistente, evaluacion profesional.'),
('S11','Movilidad y recuperacion activa','Mantener rango util y favorecer una recuperacion sin anadir carga intensa.','15-30 min','RPE 2-3','Esterilla, banda opcional',[
 'Movilidad toracica y escapular: 2-3 min.',
 'Movilidad de cadera y tobillo: 4-6 min.',
 'Rotacion de hombro controlada y deslizamientos escapulares: 2-3 series suaves.',
 'Extensores de muneca y movilidad de dedos sin dolor; no forzar rangos extremos.',
 'Respiracion tranquila 2-3 min y paseo opcional.'
 ],'Acabar mejor que al empezar. Nada debe aumentar sintomas.','No se progresa por intensidad; se mantiene por sensacion de movimiento y tolerancia.','No forzar estiramientos ni hacer tracciones intensas sobre dedos doloridos.'),
('S12','Taper / puesta a punto antes del proyecto','Reducir fatiga manteniendo sensacion de intensidad y coordinacion antes de un objetivo.','40-70 min','Baja cantidad; intensidad breve','Muro o roca',[
 'Reducir el volumen 40-60% durante 5-10 dias antes del objetivo.',
 'Mantener 2-4 esfuerzos cortos de intensidad alta pero no exhaustiva, con descansos completos.',
 'Quitar hangs de alto volumen, circuitos de resistencia y fuerza general que genere agujetas.',
 'Practicar calentamiento, secuencias clave, reposos y material.',
 'Llegar al dia de roca sin fatiga residual.'
 ],'Sensacion de frescura, rapidez y ganas de escalar. No se intenta ganar forma en la ultima semana.','La puesta a punto reduce carga; no aumentar dificultad o volumen al final.','No hacer un test maximo ni un entrenamiento de resistencia al fallo en los dias previos.')
]
for i,ss in enumerate(sessions):
    s.append(KeepTogether(session_card(*ss)))
    if i in [2,5,8]: s.append(PageBreak())

s += [PageBreak(),heading('Combinar las fichas sin duplicar estimulos'),
 make_table(['Semana / objetivo','Lunes','Miercoles sala','Viernes'],[
 ('Fuerza/potencia','S8 volumen tecnico RPE 5-6','S1 O S2: bloque limite o hangs','S7 proyecto o vias especificas RPE 8'),
 ('Resistencia potencia','S8 volumen moderado','S4 o S5, una sola modalidad','S7 roca especifica si recuperado'),
 ('Temporada de roca','S7 proyecto','S10 + S11 + tecnica facil','S7 proyecto secundario o S8 volumen'),
 ('Base / descarga','S8 facil','S6 ARC o S9 fuerza moderada','Roca facil o descanso')
 ],[34*mm,42*mm,61*mm,CONTENT_W-137*mm]),
 heading('Reglas de progresion y regresion'),
 bullets(['Si haces la sesion con RPE mas alto de lo esperado, no progresar la semana siguiente. Repetir o reducir.',
 'Si hay una semana perdida, no recuperar el volumen. Retomar el siguiente dia con el estimulo principal.',
 'Si aparecen dolor localizado, sensibilidad de polea/tendon, hinchazon o perdida de fuerza, retirar hangs, campus y bloque limite; valorar con un profesional sanitario.',
 'Si la calidad baja, reducir una variable: numero de series, longitud, dificultad o densidad. No cambiar cuatro cosas a la vez.',
 'La roca cuenta como entrenamiento especifico. Anotar su duracion y RPE igual que una sesion de gimnasio.']),
 heading('Fuentes tecnicas seleccionadas'),
 P('Stien et al. (2023), revision sistematica y metaanalisis sobre entrenamiento de escalada y resistencia: <link href="https://pubmed.ncbi.nlm.nih.gov/36636194/" color="#168B76">PubMed</link>.','small'),
 P('Saeterbakken et al. (2024), revision sobre entrenamiento de fuerza, rendimiento e injury prevention: <link href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10798940/" color="#168B76">Sports Medicine - Open</link>.','small'),
 P('Langer et al. (2023), revision sistematica sobre fuerza en escalada: <link href="https://pubmed.ncbi.nlm.nih.gov/36820707/" color="#168B76">PubMed</link>.','small'),
 P('López-Rivera &amp; González-Badillo (2019), comparacion de protocolos de hangboard y resistencia de agarre en escaladores avanzados: <link href="https://pubmed.ncbi.nlm.nih.gov/30988852/" color="#168B76">PubMed</link>.','small'),
 callout('NOTA', 'Las series y tiempos son puntos de partida para un deportista experimentado, no una receta universal. Los protocolos de dedos son sensibles a la historia individual, tamaño del canto, carga externa y estado de los tejidos.',bg=PALEBLUE,border=NAVY)]

pdf2=os.path.join(OUT,'VH_Manual_Sesiones_Escalada.pdf')
doc=VHDocTemplate(pdf2,'Manual de sesiones','Fichas de escalada')
doc.build(s)

# ---------------- LOGBOOK / PRINTABLE ----------------
l=[]
cover(l,'Plantillas para convertir el plan en una practica medible y adaptable. Usa una ficha por sesion y una revision cada cuatro semanas.',
      'DIARIO Y PLANIFICADOR',
      'Registro semanal, control de carga y analisis de proyectos',
      ['Hojas imprimibles para uso en roca y sala',
       'Duracion x RPE como referencia simple de carga',
       'No reemplaza la observacion de sintomas ni el criterio de recuperacion'])
l += [heading('01  /  Planificacion semanal'),
 P('Escribe primero los dias que realmente puedes entrenar. Asigna el estimulo principal y el nivel de carga previsto. Deja dias vacios cuando convenga recuperar.'),
 make_table(['Dia','Lugar / sesion','Objetivo concreto','Carga prevista RPE 0-10','Realizado / notas'],[
 ('Lunes - roca','','','',''),('Miercoles - sala','','','',''),('Viernes - roca','','','',''),('Otros / opcional','','','','')
 ],[29*mm,39*mm,47*mm,31*mm,CONTENT_W-146*mm]),
 Spacer(1,7),heading('Chequeo antes de entrenar'),
 make_table(['Variable','Verde','Ambar','Rojo / detener'],[
 ('Dolor / sensibilidad','0/10','Molestia leve que no aumenta','Dolor localizado, aumenta al cargar'),
 ('Dedos / antebrazos','Sensacion habitual','Rigidez o cansancio inhabitual','Perdida de fuerza, dolor de polea/tendon'),
 ('Estado general','Descansado','Sueno o energia pobres','Fatiga importante / enfermedad'),
 ('Calentamiento','Normal y progresivo','Mas lento de lo habitual','Dolor o rendimiento anormal persistente')
 ],[33*mm,42*mm,50*mm,CONTENT_W-125*mm]),
 callout('DECISION DEL DIA', 'VERDE: realizar lo previsto. AMBAR: reducir volumen 30-50% y quitar el estimulo maximo. ROJO: no cargar la zona dolorosa y valorar con profesional sanitario.'),
 heading('02  /  Registro de sesion'),
 make_table(['Campo','Registro'],[
 ('Fecha / lugar / condiciones',''),('Tipo de sesion / bloque del plan',''),('Objetivo de hoy',''),('Duracion total (min)',''),('RPE global 0-10',''),('Carga simple: minutos x RPE',''),('Vias / problemas / circuitos',''),('Pegues / intentos / caidas',''),('Dolor antes / despues 0-10',''),('Estado de dedos al dia siguiente',''),('Que funciono / que cambiar','')
 ],[55*mm,CONTENT_W-55*mm]),
 PageBreak(),heading('03  /  Analisis de proyecto de via'),
 make_table(['Dato','Registro'],[
 ('Nombre / sector / via / grado',''),('Estilo / longitud / inclinacion / tipo de agarre',''),('Condiciones: temperatura, viento, humedad, piel',''),('Objetivo del dia',''),('Secuencia por secciones / clips',''),('Reposos eficaces / shake-outs',''),('Punto de caida pegue 1 y causa',''),('Punto de caida pegue 2 y causa',''),('Punto de caida pegue 3 y causa',''),('Cambio concreto para proximo dia',''),('Numero total de pegues en el proyecto',''),('Resultado / aprendizaje','')
 ],[58*mm,CONTENT_W-58*mm]),
 heading('04  /  Revision de mesociclo - cada 4 semanas'),
 make_table(['Pregunta','Respuesta / decision'],[
 ('Que rendimiento mejoro de forma visible?',''),('Que estilo o tipo de secuencia sigue siendo limitante?',''),('Como respondieron dedos, codos y hombros?',''),('Que sesiones aportaron mas transferencia a roca?',''),('Hubo demasiados dias duros o demasiados intentos?',''),('Que variable progresara en el siguiente bloque?',''),('Que variable se mantendra o reducira?',''),('Objetivo para las proximas 4 semanas','')
 ],[76*mm,CONTENT_W-76*mm]),
 heading('05  /  Resumen de carga y recuperacion'),
 P('Carga simple de sesion = duracion en minutos x RPE global de 0 a 10. Es una herramienta de seguimiento personal: no es una medida fisiologica validada para comparar semanas de personas diferentes.'),
 make_table(['Semana','Sesiones','Minutos totales','Carga total (min x RPE)','Dolor / fatiga / observaciones'],[
 ('1','','','',''),('2','','','',''),('3','','','',''),('4 - descarga','','','','')
 ],[23*mm,24*mm,32*mm,48*mm,CONTENT_W-127*mm]),
 callout('PREGUNTA DE CIERRE', 'La semana te dejo mas preparado para la proxima sesion de calidad? Si no, reducir o reorganizar la carga vale mas que completar el plan sobre el papel.',bg=PALEBLUE,border=NAVY),
 heading('Recordatorio de estructura semanal'),
 P('<b>Lunes:</b> roca (proyecto o volumen tecnico). <b>Miercoles:</b> sala (solo un estimulo principal o trabajo de soporte). <b>Viernes:</b> roca (proyecto o volumen especifico). Deja al menos 48-72 h entre cargas maximas de dedos cuando sea necesario; convierte la tercera sesion en facil si ya hay dos dias duros.'),
 P('Si entrenas menos dias, selecciona la sesion prioritaria del bloque y deja pasar el resto. Nunca comprimas lunes, miercoles y viernes en dias consecutivos para compensar.', 'body')]
pdf3=os.path.join(OUT,'VH_Diario_Entrenamiento_Escalada.pdf')
doc=VHDocTemplate(pdf3,'Diario de entrenamiento','Registro y control')
doc.build(l)

for f in [pdf1,pdf2,pdf3]:
    print(os.path.basename(f), os.path.getsize(f))
