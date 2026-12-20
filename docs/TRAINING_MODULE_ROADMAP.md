# My Progress — módulo de entrenamiento

**Actualizado:** 21-12-2026

## 1. Por qué aún no está la sección completa

Hasta ahora se ha avanzado en base de datos, tests de evaluación y registro estructurado de actividades. No se ha implementado todavía el producto de entrenamiento descrito como inspirado en Crimpd y otras aplicaciones.

La documentación antigua docs/training-module.md se centra en tests, autoevaluaciones, consentimientos y coaching. No es una especificación de un planificador completo. Por tanto, no sería correcto decir que el módulo completo ya está hecho.

## 2. Investigación realizada y límites

- **Crimpd:** páginas públicas consultadas parcialmente; fichas y programas que requieren cuenta no se extrajeron. No hay catálogo completo descargado.
- **Lattice:** referencia identificada para planificación y coaching.
- **Climbro:** referencia identificada para seguimiento/métricas.
- **KAYA y LEDGER:** referencias de registro/progresión/comunidad.
- **Vertika y Prøva:** referencias adicionales.

No se completó auditoría comparativa con capturas, funciones, estructura de sesiones y fuentes fechadas. No atribuir funciones concretas a estas apps sin volver a verificarlas en fuentes oficiales.

## 3. Datos personales disponibles

- 18 años de práctica regular.
- Máximo redpoint: 8b, en 5 sesiones y aprox. 12–15 intentos.
- Alrededor de 40 vías de 8a; algunas en 2–3 intentos, otras en 10–15.
- Poco bloque; máximo 7C tras 2–3 sesiones.
- Escalada frecuente en roca.
- Semana orientativa: lunes exterior, miércoles gimnasio, viernes exterior; no todas las semanas.
- Proyecto/objetivo: “8a à vue · Plan de progression”.

Esto basta para definir arquitectura y primera propuesta general. No basta para prescribir con precisión volumen, intensidad y recuperación actuales.

## 4. Qué existe en My Progress

- Actividades y sesiones.
- Ejercicios estructurados asociados a actividades: series, repeticiones, carga, duración, descanso e intensidad.
- Diario de ascensiones con fecha, vía, grado, estilo, disciplina, intentos y proyecto.
- Objetivos/proyectos unificados.
- Ocho tests físicos VH 1.0 con protocolos versionados.
- Autoevaluaciones Mental y Technical & Safety.
- 26 competencias de seguridad y observaciones de instructor con permisos/consentimientos.
- Panel de coaching.

Esto permite reutilizar componentes; no hace falta empezar de cero.

## 5. Producto que falta

### A. Biblioteca de ejercicios
Cada ejercicio debería tener nombre/alias FR-ES-EN, categoría, objetivo, material, instrucciones, fuente/vídeo autorizado, series/repeticiones/tiempo/descanso/RPE, nivel, variantes y criterios de parada.

Categorías iniciales: dedos, tracción, empuje, core, movilidad, técnica, bloque, resistencia, recuperación.

Crear contenido original; no copiar textos, vídeos ni programas propietarios.

### B. Constructor de sesiones
- Crear desde cero o plantilla.
- Ordenar bloques y ejercicios.
- Prescribir series, repeticiones, duración, carga, descanso y RPE.
- Registrar lo realizado y RPE real.
- Diferenciar planificado y completado.
- Reutilizar y comparar sesiones.

### C. Planificación
- Calendario semanal y mesociclos/macrociclos.
- Bloques configurables: base/resistencia, fuerza máxima, potencia, potencia-resistencia, continuidad, taper y recuperación.
- Adaptar por roca/gimnasio, disponibilidad y fatiga.
- Descanso y recuperación explícitos.
- Historial de cambios y razones.

### D. Analítica
- Volumen por disciplina y tipo.
- Intensidad/RPE y carga interna simple (p.ej. duración × RPE, si se valida).
- Tendencias de tests, rendimiento y sesiones.
- Frecuencia/adherencia.
- Autorreporte de fatiga, sin diagnóstico médico.
- Correlaciones descriptivas, sin afirmar causalidad.

### E. Recomendación y coaching
Flujo: Assessment → objetivo → propuesta de programa → sesiones → resultados → revisión.
Explicar por qué se propone cada bloque; distinguir evidencia de hipótesis; permitir edición manual.

## 6. Estructura de información propuesta

1. Dashboard: semana, próxima sesión, carga reciente, objetivo activo y recuperación.
2. Training: plan, calendario, sesión próxima, biblioteca y constructor.
3. Logbook: diario y relación con vías comunitarias.
4. Assessment: tests físicos, mental y técnica/seguridad.
5. Goals: objetivos/proyectos unificados.
6. Analytics: evolución y comparativas.
7. Coaching: permisos, observaciones y revisión.

No crear otra app ni duplicar actividades.

## 7. Datos adicionales antes de un plan individual preciso

No hace falta volver a recopilar el historial que ya está documentado. Para prescribir cargas reales faltan:
- últimas 4–6 semanas de sesiones (días, duración, tipo, intensidad y fatiga aproximada);
- disponibilidad real durante las próximas 8–12 semanas;
- equipamiento accesible (regleta, campus, gimnasio, pesas, spray wall, etc.);
- molestias/limitaciones actuales que el usuario quiera declarar;
- objetivo prioritario y fecha aproximada.

No pedir detalles médicos innecesarios. Si hay dolor/lesión, no prescribir cargas máximas y recomendar valoración profesional.

## 8. Próximo trabajo

1. Auditar código actual de Training y modelos existentes.
2. Investigar funciones públicas actuales de Crimpd, Lattice, Climbro, KAYA y LEDGER con fuentes oficiales; evitar TinyFish Browser si basta web/fetch.
3. Crear matriz: función, referencia, fuente, idea original VH, prioridad.
4. Diseñar wireframe y modelo mínimo antes de migrar.
5. Implementar por fases:
   - Fase 1: biblioteca original + constructor + registro planificado/realizado.
   - Fase 2: plantillas y calendario de bloques.
   - Fase 3: analítica de carga/recuperación.
   - Fase 4: recomendaciones adaptativas/coaching.
6. Tests, RLS y pruebas con cuentas separadas; despliegue solo tras autorización.

## 9. Evitar rehacer trabajo

- No rehacer los ocho tests físicos.
- No duplicar objetivos/proyectos.
- No crear otro logbook.
- No importar programas propietarios completos.
- No afirmar que existe plan individual validado sin revisar carga y disponibilidad recientes.