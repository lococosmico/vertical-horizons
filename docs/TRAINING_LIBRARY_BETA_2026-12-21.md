# Training Ideas — primera versión beta

**Actualizado:** 21-12-2026
**Rama:** `feat/training-ideas-holiday-beta`
**Estado:** implementado localmente, validado con tests y build de producción. No desplegado.

## Propósito

Este espacio de My Progress es educativo y comunitario. No es el plan personal de entrenamiento de Guillermo ni un entrenador automático. Su función es ayudar a cada escalador a:

1. reconocer qué capacidad quiere desarrollar;
2. comprender qué se busca trabajar y qué se sabe (y no se sabe) sobre ello;
3. elegir una propuesta prudente, adaptarla a su nivel y material;
4. registrar lo planificado y lo realmente realizado;
5. aprender a observar esfuerzo, calidad del movimiento y recuperación;
6. conectar con Beta Climbing para proponer salidas y quedadas.

La sección no exige tener tests ni historial previo. La biblioteca se sirve como contenido estático y no consulta la cuenta de usuario para renderizarse.

## Qué contiene la primera versión

Seis fichas originales:

| Tema | Enfoque beta | Planificable |
|---|---|---|
| Endurance aérobie | Esfuerzo fácil y continuo; ejemplo VH 3 × 4 min, con pausas orientativas | Sí |
| Puissance-endurance | Esfuerzos intermitentes controlados; ejemplo VH hasta 4 × 60 s | Sí |
| Force générale & épaules | Empuje, tracción y control de hombros; variantes sencillas | Sí |
| Gainage & tension corporelle | Control del tronco con volumen y duración moderados | Sí |
| Force des doigts | Educación sobre especificidad, carga y riesgos; sin receta de suspensiones | No |
| Mobilité & récupération active | Movimiento cómodo y autoobservación; no se presenta como prevención garantizada | No |

Cada ficha contiene objetivo, nivel de experiencia, material, pasos, referencias de calidad técnica, recuperación, límites de la propuesta y enlace a literatura o guía pertinente.

Los números de las cuatro propuestas planificables son ejemplos pedagógicos de partida redactados por VH, no dosis universales demostradas por ensayos clínicos. El botón **Préparer cette séance dans mon agenda** abre el formulario existente de actividades con un borrador y sus ejercicios. No guarda nada automáticamente: la persona debe revisar y confirmar el formulario. Los ejercicios de dedos no se pueden incorporar como una receta de un clic.

## Evidencia y límites

### Rendimiento

La revisión sistemática de Faggian et al. incluyó 74 estudios y señala la resistencia cardiorrespiratoria específica, la fuerza muscular, la resistencia muscular y la potencia como determinantes relevantes del rendimiento en escalada. No establece que los formatos exactos 3 × 4 min o 4 × 60 s de VH sean protocolos óptimos.

- Faggian et al. (publicación en revista: diciembre de 2025; artículo disponible online desde 29-08-2024): [PubMed 39216626](https://pubmed.ncbi.nlm.nih.gov/39216626/).

### Lesiones por sobreuso

La revisión de Quarmby et al. (2023) incluyó 34 estudios. Encontró asociaciones entre mayor intensidad, boulder, menor fuerza de agarre/dedos, agarres en arqueo y antecedentes de lesión con el riesgo de lesión por sobreuso. La evidencia sobre volumen, edad/experiencia y sexo fue contradictoria. No halló una asociación protectora clara para calentamiento, vuelta a la calma o estiramientos en los estudios incluidos. Por tanto, VH no presenta la movilidad o el calentamiento como garantía contra lesiones.

- Quarmby et al. (12-12-2023): [PubMed 38162697](https://pubmed.ncbi.nlm.nih.gov/38162697/).

### Fuerza de dedos

Gilmore et al. (19-11-2024) analizaron retrospectivamente datos de escaladores que utilizaban Crimpd y compararon varios formatos de carga. Es una investigación interesante, pero retrospectiva: no convierte el protocolo en una prescripción universal ni justifica introducir suspensiones máximas o campus como iniciación.

- Gilmore et al. (19-11-2024): [PubMed 39560837](https://pubmed.ncbi.nlm.nih.gov/39560837/).

### Referencias de producto

Se revisaron páginas públicas oficiales de Crimpd y Lattice para comprender patrones de producto, no para copiar sus programas ni materiales protegidos:

- [Crimpd — Getting Started](https://crimpd.com/docs/): categorías de entrenamiento, registro de sesiones, calendario y analítica.
- [Crimpd+](https://www.crimpd.com/crimpd-plus/): plantillas de habilidades y planificación avanzada como funciones del producto de pago.
- [Lattice Training App](https://latticetraining.com/lattice-app): sesiones, calendario flexible, biblioteca, tests y analítica.

No se ha accedido a programas privados ni se ha descargado material de una cuenta Crimpd. No es necesario facilitar contraseñas ni accesos para esta primera beta. Si más adelante se necesita observar una función privada, el usuario iniciará sesión personalmente en una sesión de navegador controlada.

## Seguridad editorial

- No prometer «entrenar sin lesiones» ni presentar una ficha como garantía de prevención.
- Diferenciar claramente evidencia publicada, hipótesis razonable y formato de ejemplo VH.
- No sugerir campus board, suspensiones máximas ni carga específica de dedos a principiantes.
- No proponer una carga individual sin historial reciente, experiencia, material y contexto suficientes.
- Recomendar detener el ejercicio si aparece dolor o se deteriora la técnica; no animar a probar el dolor con más carga.
- No diagnosticar ni sustituir una valoración médica o fisioterapéutica cuando sea necesaria.
- Cualquier sesión futura debe incluir objetivo, nivel, material, calentamiento progresivo, ejecución, descansos, escala de esfuerzo, criterios para parar y opciones de adaptación.

## Arquitectura y archivos

- `src/my-progress/training-library.js`: contenido y renderizado de la biblioteca; exporta `TRAINING_PROPOSALS` y `trainingPlanDraft`.
- `my-progress/training-library.css`: presentación responsive.
- `src/my-progress/training.js`: ruta y pestaña `training-library`; retorno temprano antes de consultas de cuenta.
- `src/my-progress/main.js`: navegación y entrega del borrador al formulario de actividad existente.
- `my-progress/app.html`: enlace de navegación y hoja de estilos.
- `my-progress/assets/i18n.js`: textos franceses, ingleses y españoles en el diccionario general de My Progress. El diccionario de Beta Climbing permanece separado.
- `my-progress/assets/environment-loader.js`, `my-progress/index.html`: versión de caché `20261221-training-library-v1`.
- `tests/training-library.test.mjs`: tests de contenido, límites y borradores.
- `tests/i18n-training.test.mjs` y `tests/training-ui.test.mjs`: cobertura de navegación, idiomas y regresión.

No se necesita migración de Supabase ni cambios de RLS en esta fase. Se reutilizan las tablas y el formulario de actividades ya existentes. Los borradores conservan el modelo de actividades personal y privado.

## Validación local

Última validación registrada en esta rama:

- `npm.cmd test`: **110 tests aprobados, 0 fallidos**.
- `npm.cmd run check:app`: correcto.
- `npm.cmd run build:app:production`: bundle de My Progress compilado correctamente.
- `git diff --check`: correcto tras normalizar espacios finales del bundle generado.
- Sin migración ni operaciones en Supabase.
- Sin despliegue a producción.
- No se ha completado todavía una inspección manual con navegador y segundo usuario. El build no demuestra por sí solo el funcionamiento real de producción.

## Piloto Navidad 2026 y enero 2027

Objetivo: dar acceso a un grupo pequeño durante las vacaciones para que explore, aporte feedback y llegue a la sesión de test con algo de familiaridad con la app.

**Antes de invitar:** integrar y publicar la versión beta tras autorización explícita, comprobar acceso de usuario nuevo, validar el selector FR/EN/ES en navegador y probar el recorrido completo de preparar (sin guardar) y guardar voluntariamente una sesión. Revisar además la experiencia móvil.

**Durante las vacaciones:** pedir opinión sobre comprensión de las fichas, claridad de las precauciones, adecuación del nivel, utilidad del registro y problemas de navegación. No usar los primeros resultados como diagnóstico ni comparar a los participantes sin estandarizar protocolos.

**A partir del 13–14 de enero de 2027:** organizar una sesión colectiva de tests con instrucciones comunes, calentamiento, orden de pruebas, descansos, criterios de interrupción y registro de material/condiciones. Mantener ese módulo de test separado de esta biblioteca educativa.

### Criterios para recoger feedback

1. ¿Se entiende qué capacidad trabaja cada propuesta?
2. ¿Se distingue lo que está respaldado por literatura de lo que es un ejemplo VH?
3. ¿Las instrucciones permiten adaptar la propuesta con seguridad?
4. ¿El formulario de planificación es claro y no registra nada sin confirmación?
5. ¿Se puede encontrar fácilmente Beta Climbing para proponer una salida?
6. ¿Qué falta para que la persona se sienta capaz de preparar una sesión sencilla por sí misma?

## Próximas fases

1. Revisar visualmente desktop y móvil con cuentas reales; comprobar invitación y acceso.
2. Incorporar feedback y mejorar traducciones/terminología.
3. Desarrollar sesiones didácticas guiadas, con vídeo/ilustración propios o con licencias verificadas.
4. Preparar el protocolo completo de evaluación colectiva de enero.
5. Más adelante: biblioteca ampliada de ejercicios, constructor flexible, calendario por bloques y análisis sencillo de carga/recuperación. Las recomendaciones automáticas quedan fuera de esta beta.
