# Plan de validación antes de activar My Progress

Esta lista se ejecuta contra el stack Supabase local y efímero. El antiguo proyecto remoto TEST está retirado; no utilizarlo. Usar exclusivamente cuentas y datos sintéticos en la instancia local; nunca ejecutar estas comprobaciones en producción.

## Compilación local

- `npm ci`
- `npm run check:app` comprueba sintaxis y resolución de dependencias sin generar un bundle.
- `npm run build:css`
- La matriz adicional del hardening posterior está en `supabase/TESTING_HARDENING.md`.
- `npm run build:test` genera los bundles de navegador TEST con el endpoint `.invalid` interceptado; nunca copiar estos bundles a producción.
- Probar Edge Functions solo con el stack Supabase local; no desplegar funciones a un proyecto remoto TEST.

## Matriz de cuentas y RLS

Crear dos alumnos de prueba A y B, una cuenta coach provisionada desde una sesión administrativa y otra cuenta C que no sea coach. Insertar datos distintos con cada cuenta.

| Identidad / estado | Comprobación | Resultado esperado |
|---|---|---|
| Anónimo | REST select en `profiles`, `activities`, `goals`, `ascents`, `coach_notes` y metadatos de Storage | Acceso denegado |
| A | Leer, cambiar y borrar una fila de B con su UUID | Ninguna fila de B visible/modificada; inserciones con `user_id` de B rechazadas |
| B | Repetir el mismo intento sobre A | Ninguna fila de A visible/modificada |
| C no coach | `rpc('is_coach')`, `decide_coach_access`, leer notas privadas | `false`; decisión rechazada; notas invisibles |
| A sin solicitud | Lectura por el coach de perfil, actividades, entrenamientos, objetivos/proyectos unificados, ascensiones y fotos | Sin acceso |
| A solicita, antes de aprobación | Leer datos de A por el coach y llamar a `decide_coach_access` como A | Sin acceso; llamada de A rechazada |
| Coach aprueba, A aún no comparte | Leer datos personales como coach | Sin acceso a datos; relación de coaching visible solo para las partes |
| A activa consentimiento | Leer las tablas compartidas y fotos como coach | Filas de A visibles; datos de B siguen invisibles |
| Alumno autorizado | Seleccionar e insertar en `coach_notes` como A | A no puede leer ni escribir las notas privadas |
| A desactiva compartir/revoca | Repetir consultas API del coach | Cero datos/fotos accesibles inmediatamente en nuevas solicitudes; notas privadas solo por coach |
| Coach crea una cita | Leer/modificar cita como el alumno | Alumno puede leerla mientras la relación esté activa; no puede editarla ni borrarla |
| Usuario cambia `user_id`, `coach_id`, `student_id` u otro UUID en llamadas directas | Insertar/actualizar filas relacionadas | RLS, constraints o trigger rechazan la operación |
| A borra una actividad por PostgREST | `DELETE /activities?id=eq.<uuid>` | Permiso denegado; debe usarse `delete-activity` para retirar antes los objetos |
| A llama `delete-activity` con ID de B | Edge Function autenticada | 404; ninguna fila ni objeto de B se altera |
| A llama `delete-account` sin contraseña actual o sin autenticación reciente | Edge Function autenticada | 401; cuenta y objetos permanecen |
| Storage | Subir JPEG, PNG y WebP válidos; probar SVG, vídeo, >5 MB y carpeta de otro usuario | Solo imagen permitida, hasta 5 MB, bajo `<uid>/<activity_uuid>/<uuid>.<ext>` |
| Revocación | Reutilizar una URL firmada antigua | La interfaz usa descargas autenticadas como blobs; verificar que no haya links firmados persistentes; la URL de blob local se descarta al cerrar/recargar la página |
| Borrado de cuenta | Borrar cuenta de prueba con fotos | Se crea trabajo privado; Auth y filas en cascada se borran, después Storage; si Storage falla, token recupera el mismo trabajo |

Las pruebas de llamadas directas deben ejecutarse con JWT sintéticos emitidos por el Auth local y la clave publicable local, sin pegar ni registrar tokens en tickets, logs o capturas. Repetir las consultas con PostgREST y Storage, no solo con los botones del frontend.

## Revisión SQL

- Apply all seven migrations in order to a clean local Supabase database. Review SECURITY DEFINER search_path and run the Auth profile backfill fixture.
- Confirmar RLS habilitado para todas las tablas personales y comprobar grants de `anon`/`authenticated`.
- Revisar Supabase Security Advisor tras la aplicación.
- Confirmar que revocación y cambio de consentimiento bloquean lecturas nuevas en todos los recursos y que las notas del coach no aparecen en exportaciones del alumno.

El plan no equivale a una prueba superada. El formulario Auth, confirmación/recovery por correo, tráfico concurrente, copias y restauración, eliminación de cuenta, móvil y Edge Function siguen pendientes de ejecución sobre el entorno configurado.


## Local execution and integration test status

This cycle ran unit tests with mocked Supabase responses and the TEST source build/check. It did not run PostgreSQL, RLS, Auth, Storage or real Edge Function tests. Docker and psql are unavailable in the current environment, so the local Supabase stack and pgTAP suite cannot run here.

On a machine with Docker Desktop: start Docker; run npx.cmd supabase start; verify this is the local stack; run npx.cmd supabase db reset (without --linked); then run npx.cmd supabase test db. This rebuilds only the local database from migrations and executes supabase/tests/my_progress_training_rls.test.sql. Enable pgTAP only in that local database if needed.

To complete Storage and Edge Function integration tests, use two synthetic students and one coach, local Auth, the migration-created progress-photos bucket, and local-only VH_ENVIRONMENT=test, VH_ALLOWED_ORIGINS=http://localhost:8000, URL/anon key and local service role. Run npx.cmd supabase functions serve --env-file <ignored-local-file>. Test identity, CORS, owner isolation, consent revocation, retryable deletion, MIME, size and object prefixes. Never use remote project credentials.

El antiguo TEST remoto está retirado y no se consulta su historial. Antes de desplegar en PRODUCTION, revisar el orden de migraciones y tener una copia de seguridad reciente.
