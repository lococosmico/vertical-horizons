# My Progress — Technical & Safety: UX e implementación

**Estado:** interfaz implementada en `my-progress-review`; tras inspección del proyecto remoto Supabase TEST (2026-12-06), la migración aún no está aplicada. CI valida la migración en Supabase local aislado y debe superar ahora 40 comprobaciones pgTAP, además de las pruebas JavaScript, build TEST y Playwright.  
**Rama de trabajo:** `my-progress-review`.  
**Alcance:** permisos por competencia y observaciones estructuradas del instructor. No incluye certificaciones, licencias ni validación formal de competencias.

## 1. Principio que no se debe romper

My Progress debe mostrar dos perspectivas independientes:

- **Autoevaluación del escalador:** lo que la persona declara sobre su experiencia. La modifica únicamente el propietario de la cuenta.
- **Observación del instructor:** lo que un instructor ha podido observar directamente, en una fecha y un contexto concretos. Se añade como un registro separado y no modifica la autoevaluación.

No se calculará una nota global ni se deducirá que una persona puede enseñar, asegurar o encuadrar a terceros a partir de un nivel declarado u observado.

La nueva función se denomina **«Observations de l’instructeur»**, no «certification», «validation professionnelle» ni «habilitation».

## 2. Vista del escalador

### 2.1 Mantener la matriz actual

La página «03 · Technical & Safety» conservará sus cinco grupos y las 26 competencias actuales:

1. Escalade en salle
2. Escalade sportive extérieure
3. Voies longues / grandes voies
4. Autoprotection / escalade traditionnelle
5. Bloc

La autoevaluación actual seguirá teniendo su propio formulario, escala y archivo histórico. No se mezclará con las observaciones del instructor.

### 2.2 Añadir «Partage des observations par compétence»

Debajo de la matriz (o en un bloque plegable inmediatamente posterior) se mostrará un control por competencia. Cada fila deberá identificar claramente:

- contexto y nombre de la competencia;
- permiso activado o desactivado;
- fecha de expiración, si existe;
- estado efectivo: activo, expirado o inactivo por retirada del consentimiento general.

Reglas de interacción:

- Los permisos individuales estarán desactivados por defecto.
- El escalador podrá activar o revocar cada competencia por separado.
- Una fecha de expiración vacía significa que el permiso no tiene vencimiento automático; la interfaz debe decirlo expresamente.
- Revocar un permiso individual se guardará como `allow_coach_observation = false`. No se borrará la fila.
- Si se retira el consentimiento general «Autoriser les observations du professeur», todos los permisos individuales quedarán inactivos a efectos de acceso. La interfaz explicará que las preferencias por competencia se conservan y que, al reactivar el consentimiento general, los permisos individuales aún vigentes volverán a estar operativos. La reactivación debe pedir confirmación explícita.
- Mientras el consentimiento general esté desactivado, los controles individuales se mostrarán como inactivos y con una explicación; no se debe dar a entender que un permiso individual aislado concede acceso.
- En modo demostración local no se simularán permisos ni observaciones de instructor. Se mostrará una nota informativa de que esta función requiere una cuenta Supabase TEST.

### 2.3 Mostrar las observaciones recibidas

En la misma página habrá una sección claramente separada: **«Observations de l’instructeur»**. Cada registro mostrará:

- competencia y contexto;
- fecha y entorno de observación;
- instructor identificado por el nombre disponible en la relación de coaching;
- estado de la evidencia;
- nivel observado, solo cuando el estado sea «observed»;
- descripción de lo observado y próximo punto de trabajo.

El propietario podrá consultar su historial aunque posteriormente revoque el permiso. La revocación impide nuevos accesos del instructor según RLS, pero no elimina el registro que pertenece al escalador. No se ofrecerán botones de edición o borrado para estas observaciones append-only.

## 3. Vista del instructor

La función se integrará en el panel existente **«Suivi coaching»**, dentro de la ficha del escalador y del bloque «Entraînement». No se creará una segunda zona de coaching.

La nueva sección se llamará **«Technical & Safety · compétences autorisées»**.

El instructor verá únicamente las competencias cuyo permiso esté activo, no haya expirado y esté respaldado por el consentimiento general y una relación de coaching activa. Aunque la interfaz filtre los registros para presentarlos, RLS seguirá siendo la autoridad efectiva.

Por cada competencia autorizada se mostrará:

- la última observación registrada;
- su fecha y entorno;
- el historial disponible para esa competencia;
- un acceso para añadir una nueva observación.

Formulario de nueva observación:

| Campo | Comportamiento |
|---|---|
| Escalador | Fijado por la ficha abierta; no editable en el formulario |
| Contexto y competencia | Selector limitado a las competencias autorizadas |
| Fecha | Obligatoria; valor inicial: fecha local de Europe/Zurich |
| Estado de evidencia | «Observé la tarea» o «Evidencia insuficiente» |
| Nivel observado | Obligatorio (1–4) solo si se observó la tarea |
| Entorno / situación | Opcional |
| Observación concreta | Obligatoria; describir conductas observables, no impresiones genéricas |
| Próximo punto de trabajo | Opcional |

«Evidencia insuficiente» no será un nivel cero ni una evaluación negativa. En ese caso no se guardará ningún nivel numérico. Los niveles 1–4 serán referencias contextuales de esta herramienta, no un baremo validado ni una acreditación.

Las observaciones serán append-only: el instructor podrá añadir una nueva entrada, pero no editar ni eliminar las anteriores desde el cliente.

Si no hay competencias autorizadas, el panel explicará que el escalador aún no ha compartido ninguna competencia para observación. Si el consentimiento general está desactivado, no se mostrará el formulario.

## 4. Integración técnica prevista

- Mantener una única fuente de verdad para IDs, contextos y etiquetas de las 26 competencias. Conviene extraer el catálogo que hoy está dentro de `training.js` a un módulo compartido para que la vista del escalador y la del instructor no dupliquen etiquetas.
- Reutilizar `saveSafetyCompetencyPermission` para activar y revocar permisos.
- Reutilizar `insertSafetyCompetencyObservation` para crear observaciones.
- Reutilizar `loadTrainingAccount` en la vista del escalador y `loadCoachTraining` en la vista del instructor.
- En el historial de cada persona, filtrar y agrupar por los IDs de competencia; no cruzar los registros con la autoevaluación.
- Validar la fecha como fecha de calendario real, no solo con una expresión regular y \`Date.parse\`: por ejemplo, \`2026-02-31\` no debe aceptarse ni normalizarse silenciosamente.
- Escapar siempre los textos introducidos por usuario antes de insertarlos en HTML.
- No añadir una escritura de instructor en la tabla de autoevaluaciones.
- No cambiar los permisos RLS para hacer que la interfaz funcione: si el acceso no está autorizado por base de datos, debe fallar de forma cerrada.

## 5. Condiciones de seguridad y privacidad

La autorización efectiva requiere simultáneamente:

1. relación de coaching activa;
2. aceptación legal vigente de ambas partes;
3. consentimiento general del escalador para observaciones del instructor;
4. permiso individual vigente para la competencia concreta.

La ausencia de una fila de permiso debe equivaler a denegación. La fecha de expiración se debe comprobar tanto en la política RLS como en la presentación de la interfaz. La revocación debe bloquear inmediatamente nuevas lecturas y escrituras del instructor para esa competencia, sin borrar el historial propio del escalador.

No se debe confiar en ocultar campos o botones: la protección depende de RLS.

## 6. Pruebas necesarias antes de considerar el punto terminado

### Interfaz y lógica

- Render de los cinco contextos y 26 competencias sin alterar la matriz actual.
- Todos los permisos empiezan desactivados cuando no hay filas.
- Activar, expirar y revocar un permiso actualiza correctamente el estado mostrado.
- Revocar el consentimiento general bloquea todos los permisos individuales; la reactivación informa de cuáles volverán a estar activos.
- El formulario del instructor solo lista las competencias permitidas.
- «Evidencia insuficiente» no permite enviar un nivel numérico.
- Una observación aparece en el historial del escalador sin alterar su autoevaluación.
- Layout probado en móvil, además de escritorio.

### RLS / PostgreSQL

Ampliar `supabase/tests/my_progress_training_rls.test.sql` con casos específicos de las tres tablas Safety:

- propietario puede gestionar sus permisos y leer sus observaciones;
- segundo usuario no puede gestionar permisos ni leer datos ajenos;
- instructor autorizado puede leer e insertar para la competencia permitida;
- permiso de otra competencia no concede acceso;
- permiso desactivado o expirado impide lectura e inserción;
- consentimiento general desactivado impide lectura e inserción;
- relación de coaching revocada impide lectura e inserción;
- falta de aceptación legal vigente impide el acceso;
- no se permite actualizar ni borrar observaciones;
- revocar una competencia no elimina el historial que el escalador puede leer.

Los tests JavaScript con `fetch` simulado y el navegador Playwright complementan, pero no sustituyen, las pruebas PostgreSQL. El workflow CI arranca una instancia Supabase local aislada, aplica todas las migraciones y ejecuta `supabase test db` contra ese PostgreSQL real. La prueba de navegador intercepta las llamadas Supabase con datos en memoria: no modifica el proyecto remoto.

## 7. Estado real y bloqueos conocidos

- La página Technical & Safety muestra la autoevaluación, el bloque de permisos por competencia y el historial estructurado de observaciones del instructor. En modo demostración no simula autorizaciones ni crea datos ficticios.
- El consentimiento general «Autoriser les observations du professeur» requiere confirmación al activarse o retirarse. La retirada suspende los permisos individuales sin eliminarlos; la reactivación advierte que los permisos individuales vigentes volverán a habilitarse.
- El panel «Suivi coaching» ofrece solo competencias permitidas y no expiradas, con formulario independiente para «tâche observée» o «éléments insuffisants». El nivel se exige solo en el primer caso.
- `tests/training-ui.test.mjs` cubre el render de cuenta, las 26 competencias, permisos activos/expirados e independencia entre autoevaluación e historial del instructor. El CI también ejecuta el build TEST y Playwright móvil.
- `supabase/tests/my_progress_training_rls.test.sql` contiene 40 comprobaciones pgTAP. CI las ejecuta contra PostgreSQL local aislado: permisos, expiración, consentimiento general, revocación de competencia, relación de coaching, append-only, historial del propietario, bloqueo por aceptación legal vigente y denegación al instructor para enumerar permisos desactivados o expirados. RLS solo expone al instructor las competencias actualmente permitidas y no expiradas.
- Inspección remota del proyecto `Vertical Horizons - My Progress Test` (`rstclmqbwvyezlmyhqxb`): proyecto activo; historial de migraciones hasta `202611250002`; tablas Safety ausentes; 2 perfiles con aceptación legal vigente; 0 cuentas en `coach_admins` y 0 relaciones de coaching activas. La migración no se ha aplicado. Como `loadTrainingAccount` ya consulta las nuevas tablas, el código de cuenta no debe desplegarse en un entorno que aún no tenga ese esquema. Para una prueba real entre dos roles será necesario habilitar una cuenta instructor y crear la relación activa con el escalador.
- La suite PostgreSQL y las policies RLS sí se han ejecutado en la base local aislada del CI. Esto verifica sintaxis, aplicación de migraciones y comportamiento de policies en PostgreSQL; no verifica la configuración real de Auth, Storage ni las relaciones/cuentas del proyecto Supabase remoto TEST.

**Siguiente condición para cerrar el punto:** tras autorización explícita, aplicar la migración solo al proyecto remoto TEST, provisionar una cuenta instructor y una relación activa, y probar con dos cuentas: alta de permisos, expiración, revocación individual, retirada/reactivación del consentimiento general, observaciones, bloqueo de permisos desactivados/expirados y pérdida de aceptación legal. No fusionar ni desplegar en producción antes de completar esa validación.
