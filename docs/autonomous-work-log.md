# Autonomous work log — 2026-12-20

## Current state

- Branch: feature/my-progress-beta-split.
- Local repository: C:\Users\guill\Documents\VH 2026 Agosto\vertical-horizons.
- Production database was inspected read-only; no production migrations or data mutations were applied.
- No public deployment was performed.

## Completed in the current working tree

- Integrated the separate Climbing Beta app from the existing beta feature branch into the current My Progress review branch.
- Removed the training module from Beta Climbing navigation and added routes between the two apps.
- Added a safe same-origin post-login redirect that preserves a valid Beta invitation token.
- Added language resources to My Progress and cross-navigation links.
- Added account-deletion cleanup for the Beta media bucket.
- Added separate Beta bundle build scripts and production/TEST project pinning.
- Added CI steps to build and verify both TEST bundles and both production bundles.
- Added local bundle verifiers.

## Verification

- Full Node test suite: 92 passed, 0 failed.
- TEST build completed for both apps.
- TEST bundle verification passed for both apps; no embedded service-role/secret-key pattern detected.
- Production build completed using the explicit production project configuration from the repository workflow.
- Production bundle verification passed for both apps.
- Production and TEST build artifacts are local only; they have not been deployed.
- An existing local .env.production.local points to TEST; production build scripts now reject this mismatch. Production builds must use explicit, verified production variables.

## Production Supabase read-only audit

- Map data currently includes 10 sites, 11 sectors, 21 routes, 38 source records and 10 community contributions.
- Beta community data also includes 2 areas, 4 community sectors and 9 community routes.
- Mapping tables and policies exist in production already; no schema changes were applied.
- Some parking/access details are explicitly marked as needing review. Preserve this distinction and do not treat all records as personally visited or community-confirmed.

## Next actions

1. Review repository diff and run npm test, npm run check:app, both TEST bundle verifiers and production bundle verification again after final edits.
2. Audit Beta Climbing navigation, translations, mobile behaviour, chat, push notifications, offline packs and source-attributed map data.
3. Review production RLS policies and Supabase migrations against the repository without modifying production.
4. Investigate relevant current climbing platforms and research literature; document useful ideas with source URLs and dates.
5. Use browser-based checks where access is available. If a service requires a fresh CAPTCHA/2FA/manual sign-in, ask only for that specific intervention.
6. Keep deployment and production migrations gated on explicit user approval.

## Checkpoint de continuidad — 2026-12-21

- Checkout sincronizado con origin/main tras fusionarse PR #20; rama local main.
- Creada documentación central: docs/README.md, START_HERE.md, HANDOFF_2026-12-21.md, WORKFLOWS_AND_TOOLS.md y TRAINING_MODULE_ROADMAP.md.
- Wallet TinyFish consultado: USD 6.65114 al 2026-12-20 23:54 UTC; auto-reload sin configurar. Tarifas y política de ahorro documentadas.
- Dataset GPS existente revisado: 56 filas, no importado por falta de correspondencia segura de nombres con la lista objetivo.
- Estado de entrenamiento aclarado: tests físicos, evaluaciones y registro de sesiones existen; biblioteca/planificador/periodización/analítica completa no están implementados.
- Pendiente: probar la segunda cuenta; diseñar e implementar el módulo de entrenamiento; conciliar GPS; resolver TEST remoto antiguo.
- No se han cambiado datos ni migraciones de producción en este checkpoint.
## Training Ideas beta — 2026-12-21

- Rama local creada: feat/training-ideas-holiday-beta.
- Nueva biblioteca educativa My Progress: seis temas; cuatro borradores de sesión; contenido original VH con referencias y precauciones; traducción FR/EN/ES.
- Las fichas cargan sin consultas a Supabase; planificar abre el formulario actual y solo persiste al confirmar.
- Se actualizó la navegación y la caché de My Progress; el diccionario de Beta Climbing permanece separado.
- Tests: 110 passed, 0 failed. check:app correcto. Build de app de producción local correcto.
- Documentación: TRAINING_LIBRARY_BETA_2026-12-21.md y TRAINING_MODULE_ROADMAP.md actualizados.
- No se han ejecutado migraciones ni cambiado datos de producción. Pendiente inspección manual y autorización antes de publicar.
## Climber capability map + expanded assessment — 2026-12-21

- Rama: feat/training-ideas-holiday-beta. La biblioteca de entrenamiento se amplía con una batería física de 12 tests (8 anteriores + 4 nuevas variantes específicas), una autoevaluación técnica VH de cinco dimensiones y un radar de 16 ejes (6 físicos, 5 técnicos, 5 mentales).
- Seguridad/autonomía se mantiene separada como 26 competencias contextualizadas; no se mezcla con un score de rendimiento.
- Radar en My Progress home: azul = dato actual; ocre = objetivo personal. Los ejes físicos se posicionan solo frente a una meta en su propia unidad, sin percentiles. Técnica y mental usan autoevaluaciones 1–5 no validadas objetivamente. Sin datos o metas no se inventan puntos.
- Los tests generales existentes (flexiones, squat unipodal, CMJ, planchas, movilidad de tobillo) se mantienen como complementarios; no se presentan como predictores universales del nivel. El CMJ no se generaliza a bloque/dificultad.
- Nuevos tests: endurance intermittente doigts (VH 8:4 s / 30 mm, adaptación de campo); power slap; circuito de endurance específico a cadence constante (exploratorio VH); ROCT.
- Investigación documentada en CLIMBER_CAPABILITY_MAP_2026-12-21.md. Fuentes: Faggian et al., revisión 74 estudios; Langer et al., revisión 156 estudios/63 tests; Draper IRCRA; Berta 2025 (referencia a estudiar, sin copiar protocolo/normas no verificados); CM-PAT Taylor; revisión psicológica 83 estudios; Quarmby lesiones por sobreuso.
- Migración producción aplicada: 20261221004632_climber_capacity_targets; añade capacidad y metas al modelo goals existente, sin migrar datos previos ni cambiar RLS.
- Esquema producción verificado: test_results y self_assessments disponen de columnas usadas por el radar; consultas filtran por usuario autenticado.
- Tests completos: 117 passed, 0 failed. check:app correcto. Build production de las dos apps correcto. Playwright browser preview ampliado y pasado con bundle recién compilado, Supabase simulado y datos sintéticos: radar, dos colores, batería 12 tests, guardados físico/técnico/mental/seguridad, permisos independientes y móvil. Los datos de prueba no se escribieron en producción.
- Pendiente: autenticación y verificación de campo con una segunda cuenta humana después del despliegue.
- No se han inventado percentiles, transferencia ni normas VH. Próxima fase de investigación: fiabilidad test-retest, validez convergente y relación con rendimiento en un piloto VH consentido, con población y disciplina registradas.
- Pendiente: fusionar PR y desplegar la rama autorizada; luego prueba de acceso/datos con segunda cuenta creada por el usuario.
