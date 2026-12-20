# Vertical Horizons

Sitio estático bilingüe (francés/inglés), publicado actualmente desde GitHub Pages. Usa HTML, CSS, JavaScript y Tailwind. El calendario público existente sigue en `calendrier/`, `js/calendar.js` y `data/events.js`.

## My Progress — estado

El bundle público `my-progress/assets/app.js` se genera para PRODUCTION (`khrzxyvkxhqagwxqxnqp`) y se comprueba antes de publicarse; nunca debe contener la referencia TEST ni claves secretas. El workflow `My Progress production bundle` compila y valida el frontend y el workflow de GitHub Pages publica `main` en la web. El módulo Entraînement permite ahora la cuenta Supabase tanto en TEST como en PRODUCTION; los entornos desconocidos quedan bloqueados. Para pruebas locales aisladas, `npm.cmd run build:app:test` genera `my-progress/assets/app.test.js`, ignorado por Git y servido únicamente en `localhost:8000` con `?vh-env=test`.

El ZIP temporal subido para transferir el código fue retirado del árbol actual de `my-progress-review` porque incluía metadatos locales `supabase/.temp/` del CLI. No se reescribió el historial Git: el archivo sigue estando en el commit antiguo que lo introdujo. El escáner `scripts/audit-source-archive.py` queda disponible para revisar cualquier archivo `my-progress-source.zip` que se vuelva a aportar.

El repositorio contiene diez migraciones y tres funciones Supabase Edge. Las diez migraciones están aplicadas y verificadas en el proyecto Supabase PRODUCTION `khrzxyvkxhqagwxqxnqp`; las tres funciones de borrado están desplegadas allí. No se han importado cuentas ni datos del proyecto TEST. En PRODUCTION están configuradas la Site URL, las Redirect URLs y las plantillas de autenticación; el SMTP de Infomaniak ha entregado correos de confirmación y recuperación. El 7 de diciembre de 2026 se comprobó el ciclo de recuperación completo. My Progress está disponible en `https://verticalhorizons.ch/my-progress/` para usuarios con cuenta autenticada. El contenido de entrenamiento permanece privado por defecto: una relación de coaching debe ser solicitada y aprobada, y el escalador debe activar sus consentimientos antes de compartir cada categoría o competencia. Aún deben completarse las pruebas operativas reales de ambas cuentas para aprobación, revocación, almacenamiento y borrado.

## Arquitectura

- **Frontend:** sitio estático HTML/CSS/JS y Tailwind; no se añade framework de servidor.
- **Bundle:** `esbuild` empaqueta el cliente oficial de Supabase para navegador.
- **Backend:** Supabase Auth, PostgreSQL con RLS y Storage privado.
- **Región sugerida:** Zúrich (`eu-central-2`). La región de un proyecto Supabase no se cambia; se escoge al crearlo.
- **Limpieza y borrado:** funciones Supabase Edge autenticadas. La clave `service_role` solo se configura como secreto del backend de esas funciones y nunca se entrega al frontend.
- **Hosting actual:** GitHub Pages sirve archivos estáticos y no inyecta variables de entorno en tiempo de ejecución. La URL y clave pública se incorporan al bundle durante el build. Se pueden usar GitHub Actions variables para compilar; ambas son valores públicos por diseño.

## Funcionalidad de frontend preparada

- Registro con verificación de email, conexión, cierre de sesión y recuperación/actualización de contraseña mediante Supabase Auth.
- Perfil deportivo, exportación JSON y solicitud de eliminación de cuenta.
- Crear, editar, consultar y eliminar actividades; actividades planificadas y realizadas; vínculos con objetivos.
- Bloques de ejercicios flexibles: series, repeticiones, carga, duración, descanso e intensidad.
- Diario de escalada con intentos fechados, grado, disciplina, estilo, proyecto asociado y filtros de texto.
- Objetivos y proyectos con cambios de estado y edición.
- Vista mensual del calendario privado, usando Europe/Zurich para entrada y agrupación horaria.
- Flujo de solicitud de coaching, aprobación solo por la cuenta coach provisionada, consentimiento posterior y revocación.
- Panel coach para consultar registros compartidos y añadir notas privadas separadas.
- Fotografías JPEG/PNG/WebP transformadas a WebP de hasta 5 MB en bucket privado; se muestran mediante descarga autenticada y URL de blob local. No se admiten vídeos.

La interfaz opera solo con respuestas reales de Supabase; no usa datos ficticios. Sin un bundle compilado y un proyecto configurado, el fallback no envía formularios ni afirma guardar nada.

## Base de datos y control de acceso

1. `supabase/migrations/202611230001_my_progress.sql`: perfiles, aceptación versionada de condiciones/privacidad, actividades multideporte, objetivos, proyectos, intentos/ascensiones, relación coach/alumno, notas privadas, funciones de consentimiento y RLS.
2. `supabase/migrations/202611230002_training_goals_storage.sql`: ejercicios, relación actividad-objetivo, metadatos y bucket privado de imágenes, políticas de Storage, consentimiento y revocación.
3. `supabase/migrations/202611240001_my_progress_hardening.sql`: eventos de aceptación legal de solo lectura para el cliente, renovación versionada, RPC transaccional para guardar sesiones, revocación del borrado directo de metadatos y tabla privada de recuperación de eliminación de cuenta.
4. `supabase/migrations/202611240002_backfill_existing_auth_profiles.sql`: crea, de forma idempotente, filas de perfil mínimas para cuentas Auth anteriores; no modifica perfiles existentes ni registra aceptaciones legales.
5. `supabase/migrations/202611240003_training_assessments.sql`: catalogo, resultados, autoevaluaciones, observaciones de coach y consentimientos con RLS.
6. `supabase/migrations/202611250001_training_protocol_version_history.sql`: snapshots de protocolos; no reconstruye versiones historicas desconocidas.
7. `supabase/migrations/202611250002_final_security_hardening.sql`: limita las notas privadas a relaciones activas, restringe las subidas Storage a actividades propias y reduce permisos de documentos legales.
8. `supabase/migrations/202612060001_safety_competency_observations.sql`: catálogo de 26 competencias en cinco contextos, permisos individuales del alumno y observaciones append-only del instructor, protegidos por RLS.
9. `supabase/migrations/202612060002_physical_test_battery_v1.sql`: ocho tests físicos VH 1.0 y snapshots versionados e inmutables de los protocolos.
10. `supabase/migrations/202612060003_function_execute_privileges.sql`: restringe la ejecución de funciones internas `SECURITY DEFINER`; elimina permisos públicos innecesarios y reserva las funciones de trigger a su ejecución interna.

Todas las tablas personales tienen RLS habilitado. Las políticas de coach verifican una relación activa y, para datos personales, que el alumno haya activado el uso compartido. Revocar o desactivar el consentimiento corta el acceso de lectura inmediatamente. `coach_access` no permite escrituras directas del cliente; las decisiones se hacen por RPC controladas. `coach_notes` es legible únicamente por el coach provisionado. Los intentos de asignarse el rol coach desde el cliente no tienen una ruta permitida.

El entrenamiento se almacena en `training_exercises` ligado a una actividad tipo entrenamiento. Una fecha y una vía pueden tener varias filas de intentos. Los enlaces de intentos, proyectos, actividades y objetivos se validan contra el mismo propietario.

## Entornos My Progress (TEST / PRODUCTION)

Hay dos proyectos Supabase independientes en la región de Zúrich (`eu-central-2`):

- **TEST:** `rstclmqbwvyezlmyhqxb` — `https://rstclmqbwvyezlmyhqxb.supabase.co`. Solo pruebas; nunca usar datos reales.
- **PRODUCTION:** `khrzxyvkxhqagwxqxnqp` — `https://khrzxyvkxhqagwxqxnqp.supabase.co`. Proyecto nuevo del plan Free, sin datos de prueba importados.

El frontend público de producción debe compilarse exclusivamente con la URL y la publishable key del proyecto PRODUCTION. Las claves publishable/anon están diseñadas para el navegador; las claves secret/service-role no deben aparecer nunca en el frontend.

### Build y ejecución TEST local

1. En PowerShell, copiar la plantilla con `Copy-Item .env.example .env.test.local` y completar únicamente `SUPABASE_TEST_PUBLISHABLE_KEY` con la publishable key (o anon key antigua) del proyecto TEST. No usar service role, secret keys ni contraseñas.
2. Desde la raíz del repositorio, ejecutar:

   ```powershell
   npm ci
   npm run build:test
   ```

   El build valida proyecto, URL y tipo de clave, y crea `my-progress/assets/app.test.js`, ignorado por Git. El bundle normal `assets/app.js` no se sobrescribe.
3. Servir la raíz desde otra terminal con `py -m http.server 8000`. Abrir `http://localhost:8000/my-progress/login.html?vh-env=test`. El selector TEST solo funciona en el origen exacto localhost; la web pública siempre carga `assets/app.js`.
4. Para compilar solo la app, usar `npm run build:app:test`. El build genérico `npm run build` requiere definir explícitamente `$env:VH_ENV="test"` antes de ejecutarlo.
Variables en `.env.test.local`: `VH_ENV=test`, `SUPABASE_TEST_URL=https://rstclmqbwvyezlmyhqxb.supabase.co`, `SUPABASE_TEST_PROJECT_REF=rstclmqbwvyezlmyhqxb` y `SUPABASE_TEST_PUBLISHABLE_KEY=<clave pública del proyecto de pruebas>`. No configurar `SUPABASE_URL` genérica ni aceptar otra referencia.

### Previsualización TEST generada por GitHub Actions

La workflow `My Progress quality checks`, en la rama `my-progress-review`, prepara el build TEST a partir de una configuración pública y dedicada al entorno TEST: URL, project reference y publishable key se validan contra `rstclmqbwvyezlmyhqxb`. La clave publicable está diseñada para ser usada por el navegador; la workflow rechaza claves secret/service-role y la transfiere al proceso de build mediante `GITHUB_ENV`. No se extrae ninguna configuración del bundle de producción.

Cuando la workflow termina correctamente, publica el artefacto `my-progress-test-preview` durante 7 días. Contiene únicamente `my-progress/assets/app.test.js`; no contiene una copia del sitio completo.

Para abrir la previsualización en un checkout local de la rama `my-progress-review`:
1. Descargar `my-progress-test-preview` desde la sección **Artifacts** de la ejecución exitosa de GitHub Actions.
2. Copiar el archivo `app.test.js` descargado a `my-progress/assets/app.test.js` en el checkout local.
3. Servir la raíz del repositorio con `py -m http.server 8000`.
4. Abrir `http://localhost:8000/my-progress/login.html?vh-env=test` e iniciar sesión con una cuenta del proyecto Supabase TEST.

El archivo `app.test.js` está excluido por `.gitignore`. No subirlo a Git, no copiarlo sobre `app.js` y no publicarlo en el dominio. No usar cuentas ni datos reales de clientes en el proyecto TEST.

La prueba de navegador de CI utiliza un usuario sintético y respuestas Supabase simuladas en memoria. Verifica las interacciones de Physical, Mental, Technical & Safety, el guardado de datos y la independencia de consentimientos, pero no realiza escrituras en el proyecto Supabase remoto ni sustituye la prueba manual con dos cuentas reales, RLS y revocación.

### Build PRODUCTION

La workflow `.github/workflows/my-progress-production-build.yml` compila el bundle de navegador con la configuración exclusiva del proyecto PRODUCTION, comprueba que no contiene la referencia TEST ni un valor de clave secreta y prepara `my-progress/assets/app.js` más `css/site.css`. La publishable key es pública por diseño. El artefacto TEST (`app.test.js`) nunca se copia al sitio público.

Para compilación local, usar un archivo local ignorado por Git `.env.production.local` con `VH_ENV=production`, `SUPABASE_PRODUCTION_URL`, `SUPABASE_PRODUCTION_PROJECT_REF` y `SUPABASE_PRODUCTION_PUBLISHABLE_KEY`, y ejecutar `npm run build:production`. No reutilizar la URL, el bundle ni las cuentas de TEST.

### Auth y callbacks del proyecto TEST

La configuración local de `supabase/config.toml` usa `site_url = http://localhost:8000`, confirma email, requiere cambio seguro de contraseña y mínimo de 10 caracteres. Redirects permitidos en config son `http://localhost:8000/my-progress/app.html`, `reset.html` y `login.html`. La aplicación envía los callbacks de confirmación al app y recuperación al reset.

La configuración local no modifica el Dashboard remoto. Antes de conectar/desplegar TEST, configurar manualmente Authentication → URL Configuration del proyecto TEST: Site URL `http://localhost:8000`; Redirect URLs exactas `http://localhost:8000/my-progress/app.html`, `http://localhost:8000/my-progress/reset.html` y `http://localhost:8000/my-progress/login.html`. En Authentication → Providers → Email, habilitar signup y confirmación de email; conservar doble confirmación de cambio de email, Secure password change, y mínimo 10. Configurar SMTP y plantillas de confirmación/recuperación antes de probar flujos de correo. No añadir el dominio público al proyecto TEST.

### CORS y secretos de Edge Functions

En PRODUCTION, las tres funciones desplegadas aplican CORS por coincidencia exacta y solo aceptan el origen `https://verticalhorizons.ch`. No se necesita una allowlist dinámica ni guardar `VH_*` como secretos. Supabase inyecta las variables de plataforma `SUPABASE_URL`, `SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY` en el runtime de Edge Functions; el valor service-role permanece únicamente en el servidor. `delete-activity` y `delete-photo` conservan `verify_jwt=true`. `delete-account` conserva `verify_jwt=false` porque permite terminar una eliminación ya autenticada mediante un token aleatorio de recuperación; la función valida por sí misma JWT, identidad, reautenticación reciente y dicho token.

### Pendiente antes de abrir registros públicos

- Configurar en Supabase PRODUCTION la Site URL `https://verticalhorizons.ch` y las Redirect URLs exactas `https://verticalhorizons.ch/my-progress/app.html`, `https://verticalhorizons.ch/my-progress/reset.html` y `https://verticalhorizons.ch/my-progress/login.html`.
- Mantener Email signup y Confirm email activados, Secure password change y mínimo 10 caracteres.
- Configurar un proveedor SMTP propio. El SMTP integrado de Supabase solo entrega a miembros del equipo del proyecto y no es apto para confirmar cuentas de cualquier visitante ni para recuperación pública.
- Crear la cuenta de instructor en PRODUCTION y provisionarla explícitamente en `coach_admins` después de que el usuario la confirme. No se copian identidades de TEST.
- Completar pruebas reales de registro/confirmación, inicio/cierre de sesión, recuperación, almacenamiento privado, borrado de actividad/cuenta y permisos de coach con dos cuentas independientes.
- Fusionar el PR de revisión con `main` solo tras terminar las comprobaciones y tener SMTP/Auth configurados. GitHub Pages publica desde el sitio principal; no usar TEST en ese dominio.
## Privacidad, exportación y borrado

- La exportación genera JSON paginado en el navegador; comprueba conteos, duplicados y hace una segunda lectura de verificación antes de descargar. Incluye correo y datos pertinentes de Auth, eventos legales, datos propios y archivos de fotos codificados en base64 con checksum SHA-256, pero no tokens ni notas privadas del coach. No es una instantánea transaccional única.
- Guardar una actividad y sus ejercicios/enlaces usa una RPC `SECURITY INVOKER` transaccional. La foto se procesa y sube después; si falla, el registro estructurado queda guardado y el formulario conserva el ID para reintentar la foto.
- La eliminación de una actividad pasa por Edge Function, limpia recursivamente su prefijo privado para recuperar objetos huérfanos, y luego elimina la fila. La eliminación de cuenta exige contraseña y `auth_time` reciente, crea un trabajo con token de recuperación, elimina Auth y limpia Storage. Los fallos se pueden reintentar desde `deletion-pending.html`; la cascada de Auth elimina filas relacionales.
- Las notas privadas del coach no forman parte de la exportación ni son visibles para el alumno. La exportación incluye los eventos versionados de aceptación por documento. Las versiones actuales se mantienen administrativamente en `legal_documents`.
- No hay seguimiento publicitario en el área privada.
- La revocación de coaching bloquea las lecturas posteriores por RLS. Los eventos de aceptación legal quedan protegidos contra cambios ordinarios del cliente. El registro es evidencia técnica de una declaración y su versión/hora de servidor; no demuestra por sí solo que el documento se haya mostrado o leído ni constituye prueba legal definitiva.

Debe revisarse legalmente la información de privacidad, finalidades, plazos de conservación, derechos, procesadores, transferencias y el alcance territorial LPD/RGPD. El repositorio no representa una certificación de cumplimiento. Revisar la [LPD suiza](https://www.fedlex.admin.ch/eli/cc/2022/491/en) y la guía del [PFPDT sobre avisos de privacidad](https://www.edoeb.admin.ch/en/privacy-statements-on-the-internet).

## Límites conocidos y pruebas pendientes

- El proyecto PRODUCTION está creado y las nueve migraciones están aplicadas. Tiene 24 tablas públicas con RLS activado, bucket de fotos privado, 8 tests físicos y 26 competencias Safety. No se ha importado ningún usuario ni dato de TEST.
- Las tres Edge Functions de borrado están desplegadas en PRODUCTION; aún falta verificar invocaciones reales de extremo a extremo desde el dominio web.
- Auth y SMTP no están todavía configurados para registro público: no abrir los registros hasta completar URL/callbacks y proveedor SMTP.
- La cuenta de coach debe crearse directamente en PRODUCTION y añadirse a `coach_admins`; el alta de coach en TEST no se traslada.
- La prueba de integración automatizada con dos cuentas reales, recuperación por correo, almacenamiento y revocación de permisos queda pendiente.
- No hay sistema de auditoría inmutable, librería de ejercicios compartida, fotos de perfil, filtros avanzados por grado/fecha/sector, vista semanal ni integración con calendarios externos.
- Los archivos se borran al eliminar una actividad desde la interfaz; al borrar la cuenta los limpia la Edge Function. El bucket de fotos es privado.
- Los trabajos de eliminación de cuenta deben tener una política operativa de retención/limpieza. El plan Free no incluye copias de seguridad descargables; revisar las limitaciones del proveedor antes de guardar datos de mayor sensibilidad.

## Hardening, CSP y validación

La guía de aceptación, exportación, borrados, límites de backups y la política CSP de ejemplo está en [`supabase/OPERATIONS.md`](supabase/OPERATIONS.md). GitHub Pages no configura cabeceras HTTP; CSP, HSTS y demás cabeceras deben configurarse en el hosting o CDN que sirva el sitio. Los planes de pruebas están en [`supabase/TESTING.md`](supabase/TESTING.md) y [`supabase/TESTING_HARDENING.md`](supabase/TESTING_HARDENING.md). Las migraciones y flujos no se consideran verificados hasta ejecutarlos contra PostgreSQL/Supabase de prueba.

## Hosting y costes

My Progress PRODUCTION está en el plan Supabase Free: **0 USD/mes**. Los límites publicados incluyen 500 MB de base de datos, 1 GB de almacenamiento, 5 GB de egress y 50 000 MAU; el plan permite como máximo dos proyectos activos gratuitos por organización y puede pausar proyectos con actividad insuficiente durante siete días. No incluye copias de seguridad descargables. La entrega de correo a visitantes requiere un proveedor SMTP propio, que puede tener condiciones o costes independientes. GitHub Pages sigue alojando los archivos estáticos. Consultar las [cuotas y el precio vigente de Supabase](https://supabase.com/pricing) antes de aumentar el uso.

## Separación de las aplicaciones

- **My Progress** (`my-progress/`): diario personal, entrenamiento, pruebas Physical/Mental/Technical & Safety, objetivos, progresión y Training Coach.
- **Beta Climbing** (`my-progress/climbing/`): guía comunitaria, mapa, sectores y vías, reseñas/contribuciones, salidas, quedadas, mensajería y notificaciones.
- Las dos aplicaciones comparten autenticación, pero mantienen sus secciones y navegación separadas. My Progress enlaza con Beta Climbing y Beta ofrece el retorno a My Progress.
- Francés es el idioma inicial; francés, español e inglés están disponibles mediante el selector de idioma.
- La guía comunitaria distingue los datos documentados por fuentes de las contribuciones pendientes de confirmación. Las competencias de seguridad del perfil son autodeclaradas y no equivalen a certificaciones.

### Builds y verificaciones de ambas aplicaciones

- `npm run build:test`: compila los dos bundles TEST separados (`my-progress/assets/app.test.js` y `my-progress/climbing/assets/app.test.js`).
- `npm run build:production`: compila los dos bundles públicos con el proyecto Supabase PRODUCTION.
- `node scripts/verify-test-build.mjs` y `node scripts/verify-production-build.mjs`: comprueban la referencia de proyecto y que no se hayan incluido claves secretas.
- GitHub Actions ejecuta pruebas JavaScript, pruebas PostgreSQL/RLS, validación de los bundles TEST y pruebas de navegador. El workflow de producción compila y comprueba ambos bundles antes de incorporarlos a la rama que sirve GitHub Pages.

Beta Climbing sigue siendo una beta privada: el acceso comunitario requiere invitación. Publicar el código del sitio no cambia las invitaciones, la autenticación ni los datos de los miembros.
