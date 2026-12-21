# Vertical Horizons — START HERE

**Actualizado:** 21-12-2026

## Carpeta única de trabajo

C:\Users\guill\Documents\VH 2026 Agosto\vertical-horizons

Repositorio: https://github.com/lococosmico/vertical-horizons  
Web: https://verticalhorizons.ch/  
My Progress: https://verticalhorizons.ch/my-progress/login.html  
Beta Climbing: https://verticalhorizons.ch/my-progress/climbing/index.html

No crear otra carpeta o repositorio paralelo. La documentación de continuidad vive en docs/.

## Qué es cada módulo

- **My Progress:** espacio personal para entrenamiento, tests, sesiones, diario de escalada, objetivos/proyectos, evolución y coaching.
- **Beta Climbing:** espacio comunitario para mapa, sectores/vías, aportaciones, salidas y quedadas.
- Ambos comparten autenticación, pero mantienen navegación y bundles separados. El mapa comunitario es común; las notas personales no se publican automáticamente.
- Se pueden enlazar topoguías externos como Camptocamp; no sustituirlos.

## Estado de la última integración

- Objetivos y proyectos unificados en un único modelo.
- El diario personal puede enlazarse a la vía comunitaria canónica.
- Migración de producción aplicada: 135 ascensiones existentes quedaron privadas; nuevas ascensiones por defecto comunitarias; comentarios públicos separados de notas privadas.
- PR #20 fusionada el 20-12-2026. CI y despliegue GitHub Pages verificados.
- Falta prueba manual completa con segunda cuenta y visto bueno final.
- Proyecto remoto TEST antiguo no eliminado; retirado de uso local/app. Su pausa/eliminación final requiere Supabase.

## Escalada y GPS

- Export 8a.nu: 134 ascensiones iniciales, 42 crags y 56 sectores; importado al diario. Auditoría posterior de producción encontró 135 ascensiones totales, incluyendo al menos un registro de otra cuenta.
- Lista GPS activa: research/ASCENTS_CRAGS_TO_GEOCODE_2026-12-21.json.
- Dataset TinyFish existente: a13c3c5a-d7af-4398-b658-e26895a88acf, 56 filas. No importado: nombres no conciliados de forma segura con la lista objetivo. No crear dataset duplicado.
- Vionnaz: parking 46.312599, 6.888210 (azul) y sector Pokemons 46.312998, 6.887985 (rojo), ya presentes en producción.
- No confundir crag, sector, parking y pared. Guardar fuente, fecha y confianza; dejar vacío lo no verificado.

## Herramientas principales

- Desktop Commander: archivos, PowerShell, Git, npm y pruebas en el PC.
- GitHub: PR, commits, Actions y despliegue.
- Supabase: esquema, datos, migraciones y RLS; proyecto activo khrzxyvkxhqagwxqxnqp.
- TinyFish: navegador automatizado, extracción y datasets; saldo limitado.
- 8a.nu puede bloquear automatización con Cloudflare/CAPTCHA. No insistir en bucles.

## Para retomar

1. Leer HANDOFF_2026-12-21.md.
2. Comprobar git status, rama, fetch y log.
3. Sincronizar main con origin/main solo si no hay cambios locales que proteger.
4. Para código, tests y builds antes de declarar terminado.
5. No tocar producción ni permisos sin autorización expresa.
6. No gastar TinyFish en tareas que puedan resolverse con web normal o conectores existentes.

## Prioridad funcional

La biblioteca educativa de entrenamiento y el mapa del perfil del grimpeur están integrados en la rama `feat/training-ideas-holiday-beta`. Batería física: 12 tests; radar: 6 ejes físicos, 5 técnicos y 5 mentales; seguridad: 26 competencias separadas. Validación local actual: 117 tests, check:app y build de producción correctos. Despliegue a producción y prueba con segunda cuenta aún pendientes. Ver `TRAINING_LIBRARY_BETA_2026-12-21.md`, `CLIMBER_CAPABILITY_MAP_2026-12-21.md` y `TRAINING_MODULE_ROADMAP.md`.