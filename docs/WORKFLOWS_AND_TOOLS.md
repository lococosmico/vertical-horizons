# Herramientas, costes y procedimientos

**Actualizado:** 21-12-2026

## 1. TinyFish: saldo real y límites

Consulta real de get_wallet:
- Saldo: **USD 6.65114**.
- Timestamp: **2026-12-20 23:54:10 UTC**.
- Auto-reload: **unconfigured**.
- Recarga pendiente: ninguna.

Tarifas mostradas:
| Servicio | Precio |
|---|---:|
| Agent | $0.016 por step |
| Browser | $0.002 por minuto |
| Search Builder/Contract | $0.005 por consulta |
| Fetch Builder/Contract | $0.001 por URL |
| Dataset Set | $0.10 por fila |
| FastPass | $3 por pass |
| Deep Research | $2 por ejecución |
| Max Research | $3 por ejecución |
| Monitor | $0.005 por run |
| Search/Fetch Hobby | $0 en tarifas mostradas |

El saldo es una lectura puntual, no una garantía futura. No hay evidencia de que los $10 iniciales se renueven automáticamente. Auto-reload no está configurado; no activarlo sin autorización.

### Política de ahorro

1. No usar Browser automation para leer páginas públicas sencillas: preferir web normal o fetch barato/gratuito.
2. Browser solo para interacción real: login, formularios o páginas dinámicas.
3. Definir una tarea única, limitar duración y cerrar al terminar.
4. No repetir CAPTCHA/Cloudflare.
5. No crear datasets repetidos; reutilizar el GPS dataset existente.
6. Antes de Deep/Max Research, comprobar si el coste compensa.
7. Consultar saldo antes/después de una tarea cara.
8. No recargar ni cambiar auto-reload sin petición explícita.

A $0.002/min, Browser equivale a $0.12/hora, sin contar Agent steps u otros cargos. No se puede atribuir todo el consumo histórico a sesiones largas sin consultar el detalle de facturación/ejecuciones.

## 2. 8a.nu y CAPTCHA

- Nunca pedir contraseña por chat.
- No automatizar ni resolver CAPTCHA.
- Método preferido cuando esté disponible: sesión temporal de navegador (~5 min), Playwright por CDP y usuario interviene en navegador visible para login/CAPTCHA.
- No cambiar a perfiles persistentes si no hay razón concreta.
- Si Cloudflare bloquea, parar y avanzar con otra tarea.

## 3. Git y GitHub

Ruta única:
C:\Users\guill\Documents\VH 2026 Agosto\vertical-horizons

Inicio:
~~~powershell
git status --short
git branch --show-current
git fetch origin
git log -8 --oneline --decorate --all
~~~

Si el árbol está limpio y main solo necesita avanzar:
~~~powershell
git switch main
git pull --ff-only origin main
~~~

No usar reset --hard, clean -fd, force-push ni rebase destructivo para arreglar un estado desconocido. Si hay cambios, inspeccionarlos y guardarlos antes de cambiar de rama.

Pruebas habituales:
~~~powershell
npm test
npm run check:app
npm run build:production
node scripts/verify-production-build.mjs
git diff --check
~~~

Comprobar package.json si los scripts cambian. Para CI largo, consultar la misma ejecución y no lanzar duplicados.

## 4. Supabase

Producción: khrzxyvkxhqagwxqxnqp.
TEST antiguo: rstclmqbwvyezlmyhqxb, retirado de app/CLI local; estado remoto final sin resolver.

Antes de migración:
1. Leer SQL completo.
2. Inspeccionar esquema, constraints, índices, triggers y RLS.
3. Exportar snapshot de todas las tablas afectadas.
4. Aplicar solo con autorización.
5. Verificar migración, filas, defaults, policies y comportamiento con cuentas reales.

Nunca copiar claves secret/service-role a frontend, Git o documentos. No mostrar .env.production.local. Los snapshots selectivos no son dumps completos.

## 5. Navegador y procesos locales

Desktop Commander se utiliza para editar y ejecutar PowerShell/Git/npm en el PC autorizado. En procesos largos:
- leer el PID devuelto;
- consultar la salida del mismo PID;
- no lanzar un segundo build igual mientras el primero corre;
- guardar un checkpoint con resultados y bloqueos.

GitHub connector sirve para revisar PR, commits, Actions y despliegue. PR #20 se fusionó el 20-12-2026; verificar origin/main antes de afirmar que el checkout local está sincronizado.

## 6. Estructura mínima

~~~text
vertical-horizons/
├── README.md
├── PROJECT_CONTEXT.md
├── docs/
│   ├── README.md
│   ├── START_HERE.md
│   ├── HANDOFF_2026-12-21.md
│   ├── WORKFLOWS_AND_TOOLS.md
│   ├── TRAINING_MODULE_ROADMAP.md
│   ├── autonomous-work-policy.md
│   └── autonomous-work-log.md
├── research/
│   ├── README.md
│   └── ASCENTS_CRAGS_TO_GEOCODE_2026-12-21.json
├── backups/
│   ├── README.md
│   ├── 2026-12-20/
│   └── 2026-12-21/
├── src/
├── my-progress/
├── supabase/
└── tests/
~~~

No mover secretos ni configuración activa a backups. Backups son históricos y no deben entrar en builds.