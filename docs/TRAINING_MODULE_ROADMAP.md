# My Progress — módulo de entrenamiento

**Actualizado:** 22-12-2026

## 1. Estado de la sección de entrenamiento

La documentación antigua docs/training-module.md se centra en tests, autoevaluaciones, consentimientos y coaching. Eso no equivalía a una biblioteca educativa ni a un planificador completo.

**Actualización 22-12-2026:** el código actual contiene una biblioteca educativa de seis temas (cuatro borradores de sesión), una batería activa de 15 tests físicos y un mapa de 16 capacidades (6 físicas, 5 técnicas y 5 mentales). La seguridad conserva su matriz separada de 26 competencias. La batería activa excluye el CMJ y separa el MIFS de las variantes VH de half-crimp/open-hand. La auditoría técnica está en curso en la rama `audit/my-progress-technical-accuracy-2026-12-22`; las correcciones no están desplegadas.

**Écart de données à résoudre avant de considérer l’historique des protocoles comme complet :** Supabase PRODUCTION contient 8 snapshots de protocole courants (11 enregistrements de version au total), dont une ancienne entrée CMJ, alors que le code contient 15 tests actifs. Le code utilise la liste locale pour les tests actifs et conserve les entrées distantes uniquement comme références afin d’afficher les résultats historiques des tests retirés, sans les proposer pour de nouvelles évaluations. Les snapshots immuables des 7 tests ajoutés et des nouvelles versions de protocole restent à synchroniser par une migration séparée; aucune modification de la base de production n’a été effectuée.

Esta entrega cubre la primera experiencia de aprendizaje, no el producto completo: siguen pendientes la biblioteca ampliada de ejercicios, sesiones didácticas, constructor, plantillas, calendario de bloques, analítica de carga y recomendaciones adaptativas.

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
- Quince tests físicos VH, con etiquetas explícitas para protocolos estudiados, adaptaciones y propuestas no validadas.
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

La primera biblioteca beta ya está implementada en el código actual; las correcciones de esta auditoría se mantienen en una rama separada hasta verificar las pruebas. En esta fase se verificaron las páginas oficiales públicas de Crimpd y Lattice y literatura científica accesible; no se ha inspeccionado contenido privado de ninguna cuenta ni descargado programas propietarios. Ver `docs/TRAINING_LIBRARY_BETA_2026-12-21.md`.

Siguientes pasos, en este orden:

1. Revisar visualmente la biblioteca en desktop y móvil con un usuario autenticado y comprobar el selector FR/EN/ES.
2. Probar el borrador de sesión: abrir desde la ficha, comprobar ejercicios y detalles, cancelar sin guardar, y guardar una sesión solo mediante confirmación explícita.
3. Autorizar la publicación a producción antes de invitar testers; después, probar el acceso con una segunda cuenta real.
4. Recoger feedback del grupo durante Navidad y corregir problemas de comprensión, seguridad y navegación.
5. Preparar el protocolo colectivo de tests a partir del 13–14 de enero de 2027, con orden, calentamiento, descansos, condiciones y criterios de interrupción comunes.
6. Después del piloto, priorizar biblioteca ampliada y sesiones didácticas originales; en fases posteriores, constructor flexible, plantillas/calendario por bloques, carga/recuperación y, solo con suficiente evidencia y datos, recomendaciones adaptativas.

No se ha aplicado ninguna migración de Supabase ni despliegue de producción en esta entrega. Los tests automatizados y la compilación no sustituyen la validación manual con cuentas reales.

## 9. Evitar rehacer trabajo

- No rehacer los 15 tests físicos ni duplicar la batería.
- No duplicar objetivos/proyectos.
- No crear otro logbook.
- No importar programas propietarios completos.
- No afirmar que existe plan individual validado sin revisar carga y disponibilidad recientes.