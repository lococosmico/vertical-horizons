# My Progress: operaciones y límites

## Separación TEST / PRODUCTION

Hay dos proyectos remotos independientes:

- TEST: `rstclmqbwvyezlmyhqxb`.
- PRODUCTION: `khrzxyvkxhqagwxqxnqp`, plan Free, región `eu-central-2`.

`supabase/config.toml` mantiene la configuración del stack local de pruebas con Auth limitado a `http://localhost:8000`; no representa la configuración Auth de los proyectos alojados y no debe utilizarse para sobrescribirla. No añadas `verticalhorizons.ch` a los callbacks TEST.

Para configurar el cliente TEST, guarda `.env.example` como `.env.test.local`, completa `SUPABASE_TEST_PUBLISHABLE_KEY` y ejecuta `npm run build:app:test`. La URL y Project Reference están fijados por código a la referencia TEST conocida. El artefacto se genera como `my-progress/assets/app.test.js` y está ignorado por Git. Ejecuta un servidor estático en puerto 8000 y entra por `/my-progress/login.html?vh-env=test`. El loader solo selecciona ese artefacto en `http://localhost:8000`; en producción carga el bundle normal. No copies artefactos TEST a los archivos publicados.

Para una compilación local de producción, crea un archivo local ignorado `.env.production.local` con `VH_ENV=production`, `SUPABASE_PRODUCTION_URL`, `SUPABASE_PRODUCTION_PROJECT_REF` y `SUPABASE_PRODUCTION_PUBLISHABLE_KEY`. `npm run build:app:production` falla si falta cualquiera o si la referencia coincide con TEST. El resultado se escribe en `assets/app.js`. En el flujo publicado, GitHub Actions compila y verifica ese bundle en las ramas de trabajo; al fusionar en `main`, GitHub Pages publica el sitio. La aplicación Entraînement admite la cuenta Supabase en los builds TEST y PRODUCTION explícitos, y bloquea cualquier entorno desconocido. Las peticiones siguen sometidas a autenticación, aceptación legal vigente, RLS y consentimiento.

### Configuración manual Auth de PRODUCTION

En el Dashboard del proyecto `khrzxyvkxhqagwxqxnqp`, Authentication → URL Configuration:

- Site URL: `https://verticalhorizons.ch/my-progress/` (configurada y comprobada el 7 de diciembre de 2026).
- Redirect URLs exactas:
  - `https://verticalhorizons.ch/my-progress/app.html`
  - `https://verticalhorizons.ch/my-progress/reset.html`
  - `https://verticalhorizons.ch/my-progress/login.html`

En Authentication → Email Templates, las plantillas Confirm signup y Reset password deben enlazar con la URL generada por Supabase, no construir manualmente una URL usando `.SiteURL`. Usar:

- Confirm signup: `<a href="{{ .ConfirmationURL }}">Confirm email address</a>`
- Reset password: `<a href="{{ .ConfirmationURL }}">Reset password</a>`

No usar `{{ .SiteURL }}` como destino del enlace de autenticación ni añadir manualmente `redirect_to={{ .SiteURL }}`. La app productiva envía un `redirectTo` explícito a las rutas públicas anteriores. `{{ .ConfirmationURL }}` conserva ese destino seguro en el enlace de verificación.

La aplicación también fija los callbacks de los bundles PRODUCTION a `https://verticalhorizons.ch/my-progress/`, incluso cuando ese bundle se abre desde un servidor local. El bundle TEST solo admite `http://localhost:8000`.

Estado verificado el 7 de diciembre de 2026: la Site URL y las tres Redirect URLs indicadas están guardadas en el proyecto PRODUCTION. Las plantillas Confirm signup y Reset password usan `{{ .ConfirmationURL }}`. El SMTP personalizado de Infomaniak está activo con remitente `contact@verticalhorizons.ch`; el envío de confirmación y recuperación ha sido comprobado, y el flujo de recuperación permitió actualizar la contraseña y volver a iniciar sesión. No se almacena aquí la contraseña de aplicación SMTP. Los ajustes remotos siguen siendo independientes del repositorio: un cambio de código no los modifica.

### Configuración manual Auth de PRODUCTION

En el Dashboard del proyecto `khrzxyvkxhqagwxqxnqp`, Authentication → URL Configuration:

- Site URL: `https://verticalhorizons.ch`.
- Redirect URLs exactas:
  - `https://verticalhorizons.ch/my-progress/app.html`
  - `https://verticalhorizons.ch/my-progress/reset.html`
  - `https://verticalhorizons.ch/my-progress/login.html`

En Authentication → Email Templates, las plantillas Confirm signup y Reset password deben enlazar con la URL generada por Supabase, no construir manualmente una URL usando `.SiteURL`. Usar:

- Confirm signup: `<a href="{{ .ConfirmationURL }}">Confirm email address</a>`
- Reset password: `<a href="{{ .ConfirmationURL }}">Reset password</a>`

No usar `{{ .SiteURL }}` como destino del enlace de autenticación ni añadir manualmente `redirect_to={{ .SiteURL }}`. La app productiva envía un `redirectTo` explícito a las rutas públicas anteriores. `{{ .ConfirmationURL }}` conserva ese destino seguro en el enlace de verificación.

La aplicación también fija los callbacks de los bundles PRODUCTION a `https://verticalhorizons.ch/my-progress/`, incluso cuando ese bundle se abre desde un servidor local. El bundle TEST solo admite `http://localhost:8000`.

Estas opciones de Dashboard son configuración remota y deben verificarse allí después de guardar; cambiar archivos del repositorio no actualiza automáticamente las plantillas ni el Site URL alojados.

### Configuración manual Auth de TEST

En Dashboard → Authentication → URL Configuration configura Site URL `http://localhost:8000` y Redirect URLs explícitas:

- `http://localhost:8000/my-progress/app.html`
- `http://localhost:8000/my-progress/reset.html`
- `http://localhost:8000/my-progress/login.html`

En Authentication → Providers → Email deja signup y confirmación de email habilitados; conserva `double_confirm_changes`, `secure_password_change` y mínimo de contraseña 10. Revisa remitente SMTP y plantillas de confirmación y recuperación antes de probar correo. Son pasos manuales pendientes; esta guía no actualiza el Dashboard.

### Configuración de Edge Function por entorno

Las funciones leen `VH_ENVIRONMENT` y `VH_ALLOWED_ORIGINS` en runtime. Guardar como configuración/secretos separados en el entorno Supabase correspondiente. Para TEST: `VH_ENVIRONMENT=test`, `VH_ALLOWED_ORIGINS=http://localhost:8000`. Para PRODUCTION: `VH_ENVIRONMENT=production` y lista explícita de orígenes HTTPS de la web productiva, separados por comas. La allowlist de producción rechaza localhost y orígenes `*.supabase.co`; TEST rechaza todo salvo localhost:8000. Si falta la configuración o el Origin no coincide, la función rechaza también el preflight OPTIONS.

Los secretos funcionales `SUPABASE_URL`, `SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY` también van en el gestor de secretos de Edge Functions del proyecto correcto. Nunca exponer service role en `.env.*` del frontend. No ejecutar `supabase secrets set`, deploy, link ni config push como parte de esta preparación.
## Migración de hardening

Aplicar `202611240001_my_progress_hardening.sql` después de las migraciones `202611230001` y `202611230002`, primero en una base vacía de prueba. La migración convierte la aceptación anterior (una fila con dos versiones) en eventos separados por documento, revoca toda escritura ordinaria del cliente y conserva los eventos importados. Auth crea los dos eventos iniciales con las versiones que mantiene `public.legal_documents`; la hora UTC la asigna PostgreSQL.

Después de `202611240001`, aplicar `202611240002_backfill_existing_auth_profiles.sql`. Esta cuarta migración inserta solo `id` para usuarios de `auth.users` que no tengan fila en `public.profiles`, conserva los perfiles ya existentes mediante `ON CONFLICT DO NOTHING` y no crea eventos legales. Los usuarios preexistentes deberán aceptar los documentos vigentes mediante el flujo normal de la aplicación. El trigger `on_auth_user_created` de `202611240001` seguirá creando perfiles y aceptaciones legales para altas nuevas.

El cliente exige marcar la casilla en registro y envía solo una declaración booleana, no versiones de documentos. El trigger obtiene las versiones y URLs desde la tabla administrada por la base de datos. Esta evidencia registra una declaración de aceptación, identidad y hora, pero **no prueba de forma concluyente que se haya mostrado o leído el documento ni constituye por sí sola prueba legal definitiva**: un cliente modificado puede llamar a Auth directamente y enviar la misma declaración.

Para publicar una versión nueva, actualizar administrativamente la fila de `legal_documents` correspondiente (versión y URL). Las aceptaciones anteriores permanecen como eventos inmutables para el cliente. En el siguiente acceso autenticado, la app detecta que falta la versión actual, bloquea la navegación de su interfaz, muestra el enlace y solicita una nueva aceptación. La RPC registra solo los documentos vigentes que aún no constan como aceptados. Las políticas RLS también usan `has_current_legal_acceptance`: las lecturas y escrituras ordinarias de datos privados quedan bloqueadas hasta completar la versión actual, incluso por API directa. Las filas de documentos y aceptaciones siguen accesibles para que se complete el flujo. Si se configura mal el catálogo de documentos, la comprobación falla cerrada.

## Exportación

El botón descarga un JSON estructurado con el correo y otros campos relevantes de Auth, perfil, actividades, ejercicios, ascensiones, objetivos, proyectos, enlaces, aceptación legal, metadatos de archivos, relación de coaching y citas del alumno. Lee páginas de 100 filas con conteo exacto; aborta si cambia el total durante la exportación o si falta una página. Las notas privadas del coach y tokens no se exportan. El binario de fotos no se incluye en esta versión; el JSON lo declara expresamente y conserva sus metadatos.

## Guardado y borrado de actividades/fotos

`public.save_activity` es una RPC `SECURITY INVOKER`: actividad, enlaces de objetivos y ejercicios se guardan en una transacción PostgreSQL y siguen sujetos a permisos y RLS del usuario. Las fotos se convierten a WebP en el navegador, se suben después de la transacción y se vinculan mediante metadatos. Storage y PostgreSQL no comparten una transacción. Si falla la foto, la actividad estructurada queda guardada y el formulario conserva su ID para volver a intentar la foto; no se muestra éxito completo. Si falla el borrado compensatorio del objeto, borrar la actividad más tarde vuelve a recorrer su prefijo privado para retirar archivos huérfanos.

`activity_attachments` ya no permite `DELETE` directo y Storage no permite `UPDATE`/`DELETE` directo al rol `authenticated`. La compensación de una foto subida sin metadatos usa `delete-photo`, que valida JWT y prefijo del dueño. Borrar una actividad pasa por `delete-activity`: comprueba propietario, limpia recursivamente solo `<uid>/<activity_id>/` y después elimina la fila. Si falla Storage, la actividad y metadatos permanecen; si Storage se borró pero falla PostgreSQL, un reintento repite la limpieza y elimina la fila. Si la fila ya no existe, limpia únicamente ese prefijo del usuario autenticado y responde idempotentemente. Un UUID ajeno devuelve 404 sin tocar Storage.

## Borrado de cuenta y recuperación

`delete-account` comprueba origen, método, JWT, identidad y `auth_time` reciente; crea un trabajo con un hash SHA-256 de un token aleatorio generado por el navegador. El trabajo no referencia `auth.users`, así que sobrevive a la cascada. Después elimina la identidad Auth (que elimina filas relacionales en cascada), limpia recursivamente el prefijo privado de fotos y marca el trabajo completo. Si falla cualquier etapa, el token guardado en el mismo navegador permite reintentar en `deletion-pending.html`; el endpoint valida el hash y no necesita confiar en el ID de usuario enviado por el cliente. La función debe usar `verify_jwt = false` en el gateway porque la ruta de recuperación usa ese secreto aleatorio; dentro de la función se autentica el flujo inicial y se valida el token de recuperación contra el trabajo guardado.

El token de recuperación es una capacidad temporal para terminar esa misma eliminación; no sirve para iniciar sesión ni acceder a datos. Si se pierde antes de terminar, el trabajo debe resolverse desde una sesión operativa segura. Añadir una política de retención y limpieza de trabajos completados antes de activar el servicio.

Eliminar Auth, datos operacionales y Storage no elimina instantáneamente copias de seguridad administradas por el proveedor. La retención y restauración de backups dependen del plan y configuración del proyecto; informar el plazo aplicable desde la configuración real y las condiciones del proveedor.

## XSS y política del navegador

Las plantillas dinámicas deben escapar todos los valores de usuario con `esc()` antes de insertarlos en HTML. Los mensajes y errores se escriben con `textContent`. Las fotos aceptadas se decodifican y vuelven a codificar como WebP antes de subirlas, retirando metadatos y contenido original; el servidor sigue aplicando tamaño, MIME permitido y RLS. No se insertan scripts inline ni se requieren CDNs para My Progress.

GitHub Pages no permite configurar cabeceras HTTP arbitrarias para este sitio. La CSP debe ponerse en el hosting que termine HTTPS, o en el CDN/proxy que lo preceda. **Aplicar la política estricta solo a las respuestas `/my-progress/*`**: el resto del sitio contiene scripts y estilos inline, Google Fonts, Remix Icon y formularios Formspree; una CSP global con `script-src 'self'` rompería páginas públicas. Si el CDN no permite reglas por ruta, empezar con `Content-Security-Policy-Report-Only` y revisar el sitio completo antes de imponer una cabecera global.

```text
Content-Security-Policy: default-src 'self'; base-uri 'self'; object-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; connect-src 'self' https://<project-ref>.supabase.co wss://<project-ref>.supabase.co; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-Frame-Options: DENY
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

Configurar también HSTS solo después de confirmar que todo el dominio sirve HTTPS. `frame-ancestors` debe enviarse como cabecera HTTP, no como meta CSP. Probar registro, Auth callback, Storage blob previews y Edge Function desde el dominio configurado antes de endurecer la política. Si en el futuro se añade OAuth, fuentes externas o recursos remotos, actualizar la allowlist de forma explícita.
