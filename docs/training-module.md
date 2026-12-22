# Entraînement: Supabase TEST

> **Nota histórica (24-11-2026):** este documento describe la migración inicial del módulo y su catálogo de tres tests; no es la fuente de la batería física activa actual. La batería vigente contiene 15 tests y está documentada en `docs/physical-test-battery.md`. El estado de los snapshots remotos se describe en `docs/TRAINING_MODULE_ROADMAP.md`.

## Estado

La SPA ofrece dos fuentes seleccionables: **Mon compte Supabase TEST** y **Démonstration locale**. El modo cuenta consulta catálogo versionado, resultados, autoevaluaciones, observaciones y consentimientos con el cliente Supabase existente. Altas, ediciones, eliminaciones y cambios de consentimiento usan tablas protegidas por RLS. No hay fallback silencioso al modo demo y nunca se copian registros locales a Supabase.

El estado remoto de las migraciones no se consulto en esta auditoria local. La migracion `202611240003_training_assessments.sql` debe cotejarse con el historial del proyecto TEST antes de instalarla. No se modifico la base remota.

## Tablas y permisos de la migración

- `training_test_catalog`: catálogo versionado de tres pruebas; lectura autenticada con aceptación legal vigente.
- `training_test_results`: historial; el cliente administra sus filas. El coach solo puede leer o insertar cuando existe una relación activa, ambas partes mantienen aceptación legal y el cliente activa `share_test_results`.
- `training_self_assessments`: respuestas versionadas; el coach solo puede leer con `share_self_assessments` y relación activa.
- `training_coach_observations`: observaciones visibles para cliente y coach autor; escritura/lectura del coach exige `allow_coach_observations` y relación activa.
- `training_data_consents`: tres permisos separados, falsos por defecto; no depende de `coach_access.share_data`.

Las policies consultan la identidad autenticada, `is_coach()`, la relación y los consentimientos. No se añade ninguna función `SECURITY DEFINER`. El borrado de una cuenta elimina sus datos dependientes y ya no queda bloqueado por las referencias al autor.

El panel existente «Suivi coaching» muestra únicamente los resultados, autoevaluaciones y observaciones que RLS permite; ofrece formularios separados para resultados de tests y observaciones cuando el consentimiento específico está activo. La interfaz no concede permisos.

## Pruebas

`node --test tests/training-data.test.mjs` usa `fetch` simulado. Comprueba normalización de lecturas/escrituras, aislamiento por `user_id`, flags independientes y traducción segura de errores. No prueba RLS real ni sustituye una base PostgreSQL local o pruebas remotas con cuentas separadas.

Antes de aplicar la migración, revisar y validar las policies en PostgreSQL local. En TEST, probar cliente propietario, coach activo autorizado, coach sin permiso, revocación y usuario sin aceptación legal vigente. El frontend conserva objetivos existentes y exporta también los nuevos datos cuando las tablas estén disponibles.


## Versiones de protocolos y consentimiento

La migration aditiva `202611250001_training_protocol_version_history.sql` conserva snapshots por test_id y protocol_version. El primer snapshot captura el catalogo disponible al aplicarla; no reconstruye contenido historico desconocido. Las versiones futuras se agregan como filas nuevas y el contenido anterior se conserva. No se puede editar un resultado si su version no esta disponible.

La lectura del coach comprueba primero el consentimiento y solo solicita las categorias autorizadas. Esto no sustituye RLS: las policies siguen protegiendo cada lectura y escritura. Cada cambio modifica una categoria.

Las pruebas unitarias usan fetch simulado y no prueban PostgreSQL/RLS real.


## Technical & Safety — permisos por competencia y observaciones del instructor

La página «Technical & Safety» conserva las 26 autoevaluaciones y añade permisos independientes por competencia. Los permisos están desactivados por defecto, pueden tener una fecha de expiración y se pueden revocar. El consentimiento general de observaciones funciona como condición adicional: al retirarlo, los permisos individuales se conservan pero quedan suspendidos; al reactivarlo, la interfaz avisa de que los permisos individuales que sigan vigentes volverán a permitir el acceso.

El panel «Suivi coaching» solo ofrece las competencias autorizadas y no expiradas. El instructor registra fecha, competencia, evidencia observada o insuficiente, nivel contextual cuando existe observación, entorno, descripción y próximo punto de trabajo. Los registros son append-only y no modifican la autoevaluación del escalador.

La migración `202612060001_safety_competency_observations.sql` añade el catálogo, los permisos y las observaciones estructuradas. **Aún no se ha aplicado a Supabase TEST.** El CI comprueba el frontend, los tests JavaScript, el build TEST y Playwright, pero no ejecuta PostgreSQL/pgTAP. Antes de habilitar la función en TEST se deben ejecutar las 36 comprobaciones de `supabase/tests/my_progress_training_rls.test.sql` mediante `supabase test db` y completar el ensayo con dos cuentas distintas.
