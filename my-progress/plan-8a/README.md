# Plan 8a a vista · Vertical Horizons

Herramienta personal de planificación y registro para el objetivo de 8a a vista.

## Abrir
- GitHub: https://github.com/lococosmico/vertical-horizons/tree/my-progress-review/my-progress/plan-8a
- Aplicación: https://verticalhorizons.ch/my-progress/plan-8a/ (disponibilidad sujeta al despliegue de GitHub Pages de esta rama).

## Uso
1. Abre `index.html` en el navegador.
2. En «Registrar sesión», guarda fecha, tipo, duración, RPE, fatiga previa, calidad y molestias.
3. Consulta «Resumen» para ver carga reciente y una recomendación orientativa.
4. En «Historial», exporta JSON regularmente. El JSON permite copia de seguridad y posterior importación.

## Privacidad y límites
Los datos se guardan en `localStorage` del navegador y no se envían a un servidor. Si borras los datos del navegador o cambias de dispositivo, puedes perder el historial; exporta el JSON. La recomendación automática es deliberadamente conservadora y no sustituye criterio técnico, médico ni una evaluación de entrenador.

## Próximas mejoras
- Sincronización autenticada con My Progress/Supabase, con consentimiento explícito.
- Tests repetibles de fuerza de dedos, potencia, resistencia y lectura.
- Ajuste de microciclos a partir de tendencias de 2–3 semanas.
- Registro de intentos a vista y factores externos (tipo de roca, longitud, estilo, condiciones).
