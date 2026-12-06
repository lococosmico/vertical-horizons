# Vertical Horizons

Sitio estático bilingüe (francés/inglés), publicado actualmente desde GitHub Pages. Usa HTML, CSS, JavaScript y Tailwind. El calendario público existente sigue en `calendrier/`, `js/calendar.js` y `data/events.js`.

## My Progress — estado

El bundle comprometido `my-progress/assets/app.js` en `main` se ha auditado y presenta una configuración incoherente: está compilado con `VH_ENV=production`, pero incorpora la URL del proyecto Supabase TEST (`rstclmqbwvyezlmyhqxb`). Es un artefacto legado y no debe considerarse un build de producción conforme ni utilizarse para datos reales de clientes. No sustituirlo ni desplegar otro bundle hasta disponer de un proyecto Supabase de producción separado, completar su configuración y revisar el resultado. Para pruebas locales, `npm.cmd run build:app:test` genera `my-progress/assets/app.test.js`, ignorado por Git y servido únicamente en `localhost:8000` con `?vh-env=test`.

El ZIP temporal subido para transferir el código fue retirado del árbol actual de `my-progress-review` porque incluía metadatos locales `supabase/.temp/` del CLI. No se reescribió el historial Git: el archivo sigue estando en el commit antiguo que lo introdujo. El escáner `scripts/audit-source-archive.py` queda disponible para revisar cualquier archivo `my-progress-source.zip` que se vuelva a aportar.

El repositorio contiene siete migraciones locales y tres funciones Supabase Edge. El estado de aplicacion remota no se consulto en esta auditoria; no debe asumirse. El backfill de perfiles no inventa aceptaciones legales.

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

Todas las tablas personales tienen RLS habilitado. Las políticas de coach verifican una relación activa y, para datos personales, que el alumno haya activado el uso compartido. Revocar o desactivar el consentimiento corta el acceso de lectura inmediatamente. `coach_access` no permite escrituras directas del cliente; las decisiones se hacen por RPC controladas. `coach_notes` es legible únicamente por el coach provisionado. Los intentos de asignarse el rol coach desde el cliente no tienen una ruta permitida.

El entrenamiento se almacena en `training_exercises` ligado a una actividad tipo entrenamiento. Una fecha y una vía pueden tener varias filas de intentos. Los enlaces de intentos, proyectos, actividades y objetivos se validan contra el mismo propietario.

## Entornos My Progress (TEST / PRODUCTION)

El proyecto Supabase disponible es exclusivamente de pruebas: `rstclmqbwvyezlmyhqxb` (`https://rstclmqbwvyezlmyhqxb.supabase.co`, Zurich). La web pública `verticalhorizons.ch` no debe usarlo. No existe aún proyecto de producción. Las páginas públicas actuales y su bundle seguro no se han conectado.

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

La workflow `My Progress quality checks`, en la rama `my-progress-review`, prepara el build TEST de forma aislada a partir de la clave pública del proyecto TEST ya incorporada en el bundle histórico. El script valida que la URL y la referencia sean exactamente `rstclmqbwvyezlmyhqxb` y que la clave tenga rol publicable/anon; nunca extrae ni acepta una clave secreta. El valor solo se entrega al proceso de build a través de `GITHUB_ENV`, sin escribirlo en el repositorio.

Cuando la workflow termina correctamente, publica el artefacto `my-progress-test-preview` durante 7 días. Contiene únicamente `my-progress/assets/app.test.js`; no contiene una copia del sitio completo.

Para abrir la previsualización en un checkout local de la rama `my-progress-review`:
1. Descargar `my-progress-test-preview` desde la sección **Artifacts** de la ejecución exitosa de GitHub Actions.
2. Copiar el archivo `app.test.js` descargado a `my-progress/assets/app.test.js` en el checkout local.
3. Servir la raíz del repositorio con `py -m http.server 8000`.
4. Abrir `http://localhost:8000/my-progress/login.html?vh-env=test` e iniciar sesión con una cuenta del proyecto Supabase TEST.

El archivo `app.test.js` está excluido por `.gitignore`. No subirlo a Git, no copiarlo sobre `app.js` y no publicarlo en el dominio. No usar cuentas ni datos reales de clientes en el proyecto TEST.

La prueba de navegador de CI utiliza un usuario sintético y respuestas Supabase simuladas en memoria. Verifica las interacciones de Physical, Mental, Technical & Safety, el guardado de datos y la independencia de consentimientos, pero no realiza escrituras en el proyecto Supabase remoto ni sustituye la prueba manual con dos cuentas reales, RLS y revocación.

### Build PRODUCTION (preparado, no activado)

Cuando exista un proyecto de producción distinto, completar `.env.production.local` con `VH_ENV=production`, `SUPABASE_PRODUCTION_URL`, `SUPABASE_PRODUCTION_PROJECT_REF` y `SUPABASE_PRODUCTION_PUBLISHABLE_KEY`. Luego `npm run build:app:production` o `npm run build:production` para compilar también CSS. El build falla mientras falte configuración y rechaza explícitamente la referencia TEST. No hay fallback a TEST ni despliegue automático. Revisar el bundle y el destino de publicación antes de cualquier publicación. No publicar un build TEST ni copiar `app.test.js` al sitio público.

### Auth y callbacks del proyecto TEST

La configuración local de `supabase/config.toml` usa `site_url = http://localhost:8000`, confirma email, requiere cambio seguro de contraseña y mínimo de 10 caracteres. Redirects permitidos en config son `http://localhost:8000/my-progress/app.html`, `reset.html` y `login.html`. La aplicación envía los callbacks de confirmación al app y recuperación al reset.

La configuración local no modifica el Dashboard remoto. Antes de conectar/desplegar TEST, configurar manualmente Authentication → URL Configuration del proyecto TEST: Site URL `http://localhost:8000`; Redirect URLs exactas `http://localhost:8000/my-progress/app.html`, `http://localhost:8000/my-progress/reset.html` y `http://localhost:8000/my-progress/login.html`. En Authentication → Providers → Email, habilitar signup y confirmación de email; conservar doble confirmación de cambio de email, Secure password change, y mínimo 10. Configurar SMTP y plantillas de confirmación/recuperación antes de probar flujos de correo. No añadir el dominio público al proyecto TEST.

### CORS y secretos de Edge Functions

Las tres funciones comparten allowlist CORS de coincidencia exacta. Cada entorno requiere configuración del servidor `VH_ENVIRONMENT` y `VH_ALLOWED_ORIGINS` como secretos/configuración de Edge Functions. Para TEST usar `VH_ENVIRONMENT=test` y únicamente `VH_ALLOWED_ORIGINS=http://localhost:8000`. Para producción usar `VH_ENVIRONMENT=production` y una lista separada por comas de orígenes HTTPS de producción expresamente elegidos; localhost y dominios `*.supabase.co` se rechazan. Si falta configuración, todos los orígenes se rechazan. Maneja OPTIONS solo después de validar origen.

Las funciones también requieren `SUPABASE_URL`, `SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY` desde secretos gestionados en el servidor Supabase. Nunca ponerlos en archivos del frontend. `delete-activity` y `delete-photo` conservan `verify_jwt=true`. `delete-account` conserva `verify_jwt=false` porque permite completar la recuperación tras borrar Auth; valida por sí misma JWT, identidad, reautenticación reciente y el token aleatorio de recuperación.

### Pendiente para crear producción

Crear un proyecto independiente, elegir región y registrar su Project Reference; establecer Auth URL/callbacks y SMTP de producción; definir su allowlist CORS HTTPS; configurar secretos por entorno; aplicar y verificar migraciones y RLS en ese proyecto; obtener publishable key de producción; probar Auth, Storage y funciones con cuentas separadas; configurar un pipeline de publicación que construya explícitamente PRODUCTION y nunca reutilice artefactos TEST. Nada de esta lista se ejecuta en esta fase.
## Privacidad, exportación y borrado

- La exportación genera JSON paginado en el navegador; comprueba conteos, duplicados y hace una segunda lectura de verificación antes de descargar. Incluye correo y datos pertinentes de Auth, eventos legales, datos propios y archivos de fotos codificados en base64 con checksum SHA-256, pero no tokens ni notas privadas del coach. No es una instantánea transaccional única.
- Guardar una actividad y sus ejercicios/enlaces usa una RPC `SECURITY INVOKER` transaccional. La foto se procesa y sube después; si falla, el registro estructurado queda guardado y el formulario conserva el ID para reintentar la foto.
- La eliminación de una actividad pasa por Edge Function, limpia recursivamente su prefijo privado para recuperar objetos huérfanos, y luego elimina la fila. La eliminación de cuenta exige contraseña y `auth_time` reciente, crea un trabajo con token de recuperación, elimina Auth y limpia Storage. Los fallos se pueden reintentar desde `deletion-pending.html`; la cascada de Auth elimina filas relacionales.
- Las notas privadas del coach no forman parte de la exportación ni son visibles para el alumno. La exportación incluye los eventos versionados de aceptación por documento. Las versiones actuales se mantienen administrativamente en `legal_documents`.
- No hay seguimiento publicitario en el área privada.
- La revocación de coaching bloquea las lecturas posteriores por RLS. Los eventos de aceptación legal quedan protegidos contra cambios ordinarios del cliente. El registro es evidencia técnica de una declaración y su versión/hora de servidor; no demuestra por sí solo que el documento se haya mostrado o leído ni constituye prueba legal definitiva.

Debe revisarse legalmente la información de privacidad, finalidades, plazos de conservación, derechos, procesadores, transferencias y el alcance territorial LPD/RGPD. El repositorio no representa una certificación de cumplimiento. Revisar la [LPD suiza](https://www.fedlex.admin.ch/eli/cc/2022/491/en) y la guía del [PFPDT sobre avisos de privacidad](https://www.edoeb.admin.ch/en/privacy-statements-on-the-internet).

## Límites conocidos y pruebas pendientes

- Aún no hay proyecto Supabase ni configuración real: las pantallas y consultas no se han ejecutado contra base de datos.
- No se ha ejecutado la migración con Postgres/Supabase ni se ha hecho una revisión automatizada con dos cuentas. Las garantías RLS deben verificarse en el proyecto final antes de producción.
- No hay sistema de auditoría inmutable, librería de ejercicios compartida, fotos de perfil, filtros avanzados por grado/fecha/sector, vista semanal, flujo de sesiones coach independientes, ni gestión de notificaciones/email de solicitud.
- La recuperación y confirmación dependen de configurar correo y URLs de retorno en Supabase.
- Las funciones de borrado requieren `SUPABASE_SERVICE_ROLE_KEY` solo en secretos de Supabase y aún deben desplegarse y probarse.
- La aceptación de documentos posteriores se exige en la interfaz y las políticas RLS comprueban las versiones actuales antes de permitir lecturas/escrituras privadas ordinarias. Los documentos pendientes y los propios eventos de aceptación siguen disponibles para completar el flujo.
- La planificación de sesión se realiza como actividad planificada; no hay integración con calendarios externos.
- Los archivos se borran al eliminar una actividad desde la interfaz; al borrar la cuenta los limpia la Edge Function. No habilitar nuevos buckets públicos.
- Los trabajos de eliminación de cuenta deben tener una política operativa de retención/limpieza. Las copias de seguridad del proveedor siguen su propio plazo y no desaparecen en el momento del borrado.

## Hardening, CSP y validación

La guía de aceptación, exportación, borrados, límites de backups y la política CSP de ejemplo está en [`supabase/OPERATIONS.md`](supabase/OPERATIONS.md). GitHub Pages no configura cabeceras HTTP; CSP, HSTS y demás cabeceras deben configurarse en el hosting o CDN que sirva el sitio. Los planes de pruebas están en [`supabase/TESTING.md`](supabase/TESTING.md) y [`supabase/TESTING_HARDENING.md`](supabase/TESTING_HARDENING.md). Las migraciones y flujos no se consideran verificados hasta ejecutarlos contra PostgreSQL/Supabase de prueba.

## Hosting y costes

GitHub Pages puede seguir sirviendo el frontend estático según la cuenta y sus límites. Supabase publica un nivel Free de **0 USD/mes**, con cuotas y pausa de proyectos inactivos, y un nivel Pro desde **25 USD/mes**, con copias diarias de siete días. El almacenamiento Free publicado es 1 GB. SMTP de producción, dominio/servicios opcionales, copias adicionales y exceso de uso pueden añadir coste. Revisar los precios antes de lanzamiento: [Supabase Pricing](https://supabase.com/pricing). No se ha elegido ni creado un proyecto, y esta implementación no ha generado gastos de hosting.
