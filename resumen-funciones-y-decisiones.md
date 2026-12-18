# Resumen de Funciones, Decisiones y Conexión OpenRouter — NexusPlay AI

**Autor:** Samuel Andrés Patiño Pérez  
**Clan:** Turing  
**Repositorio:** `https://github.com/samthekiller17/Asistente-Virtual.git`  
**Chatbot publicado (Lovable + OpenRouter):** `https://nexusplayai.lovable.app/`

---

## 1. Maquetado en HTML previo a Lovable

Antes de conectar un modelo real o llevar la interfaz a Lovable, construimos la maqueta navegable completa en HTML y CSS puro dentro de [`semana-1-maqueta-ux/`](./semana-1-maqueta-ux/index.html):
- **4 estados navegables:** Vacío (con sugerencias gamer), Cargando (*Pensando…*), Respuesta (con fuente verificable) y Error honesto.
- **Conversación de ejemplo:** pregunta sobre juegos cooperativos para laptop con 8 GB de RAM, respuesta con enlaces oficiales de Steam y un error honesto ante datos no publicados.
- **Aviso visible de límites** y **control humano** directo hacia **Samuel Andrés Patiño Pérez (Coach Líder · Clan Turing)**.
- **Prueba con otro equipo y correcciones** documentadas en [`semana-1-maqueta-ux/prueba-equipo.md`](./semana-1-maqueta-ux/prueba-equipo.md).

---

## 2. Cómo contemplamos el uso por varios usuarios

Para que varios compañeros o usuarios públicos puedan probar **NexusPlay AI** sin mezclar conversaciones ni exponer información ajena:

1. **Aislamiento de sesión por navegador / usuario:**
   - Cada sesión genera un `sessionId` único almacenado únicamente en `sessionStorage` del navegador activo (no se comparte historial global entre usuarios).
   - No existe base de datos compartida de historiales sin autenticación: al cerrar o reiniciar la pestaña se limpia el contexto temporal.
2. **Privacidad previa por usuario (`protegerDatos`):**
   - Antes de enviar cualquier mensaje a OpenRouter, se ocultan correos, celulares y documentos de forma local para que ningún dato personal de un usuario viaje a logs o proveedores externos.
3. **Límites de consumo y estabilidad multiusuario:**
   - Control de longitud máxima por consulta (evita *prompts* abusivos que agoten créditos compartidos).
   - Enfriamiento (*cooldown* de 3 segundos entre envíos) y manejo explícito de errores `429` (límite de peticiones) mostrando un mensaje honesto con opción de reintento o contacto humano.
4. **Enlace público sin barreras de permisos:**
   - Configurado para desplegarse como aplicación web pública (en **GitHub Pages** y/o **Lovable**) sin requerir acceso privado de administrador para probar el flujo del chatbot.

---

## 3. Aviso de que se está usando IA

1. **Banner permanente junto al título y al campo de pregunta (`.aviso`):** Indica explícitamente que responde una Inteligencia Artificial (**NexusPlay AI**), que puede cometer errores y qué **no** hace (compras reales, diagnósticos de salud, apelación de baneos).
2. **Etiqueta en cada mensaje:** Cada burbuja del chat muestra el rol `NexusPlay AI (IA)` y genera la línea automática de `aviso(fuentes)` indicando cuántas fuentes respaldan la respuesta.
3. **Consentimiento y Ley 1581 de 2012:** Antes de enviar datos a OpenRouter, se informa qué se procesa (texto anonimizado) y cómo solicitar ayuda humana.

---

## 4. Medidas para evitar que el asistente presente datos inventados como hechos

1. **Regla de “fuente verificable o error honesto” (`system prompt` + UI):**
   - El *prompt* del sistema prohíbe inventar estadísticas, fechas de parches, requisitos de PC o enlaces. Si el modelo no conoce la fuente oficial o la pregunta trata de información no publicada, debe responder exactamente que no tiene certeza y sugerir verificación.
2. **Bloque obligatorio de fuente (`.fuente`):**
   - La interfaz destaca la sección de fuentes debajo de la respuesta para que el usuario aplique el principio *«compruébalo tú»* en vez de *«confía en mí»*.
3. **Detección de sesgo y temas de alto impacto antes del modelo:**
   - `requiereHumano(pregunta)` intercepta consultas de dinero real, salud física/mental o sanciones de cuenta antes de dejar que la IA improvise consejos.
   - `detectarSesgo()` verifica que dos perfiles idénticos no reciban recomendaciones distintas por nombre, género o barrio.
4. **Baja temperatura (`temperature: 0.2`):**
   - En la conexión con OpenRouter se usa temperatura baja para priorizar respuestas precisas y consistentes frente a creatividad descontrolada.

---

## 5. Comparación de modelos y conexión con OpenRouter

Para elegir el modelo de **NexusPlay AI** en OpenRouter evaluamos 3 opciones según costo, velocidad y fidelidad a instrucciones (*no alucinar*):

| Modelo en OpenRouter | Velocidad | Costo / Acceso | Precisión y seguimiento de límites | Decisión para el proyecto |
| :--- | :--- | :--- | :--- | :--- |
| `meta-llama/llama-3.3-70b-instruct:free` (o `google/gemini-2.0-flash-exp:free`) | Muy alta | Gratuito / bajo costo | Muy bueno siguiendo formato con fuentes y límites | **Elegido por defecto** para pruebas públicas y demos |
| `openai/gpt-4o-mini` | Muy alta | Muy económico por token | Excelente cumplimiento de *system prompt* y rechazo honesto | **Recomendado en producción** si se usa clave de pago |
| `anthropic/claude-3.5-haiku` | Alta | Moderado | Muy baja tasa de alucinación en guías largas | Alternativa para guías extensas y resúmenes de parches |

La implementación funcional conectada a la API de OpenRouter (`https://openrouter.ai/api/v1/chat/completions`) se encuentra en [`chatbot-openrouter/`](./chatbot-openrouter/index.html) junto con la guía para conectarla y publicarla también desde **Lovable** en [`chatbot-openrouter/GUIA-LOVABLE-OPENROUTER.md`](./chatbot-openrouter/GUIA-LOVABLE-OPENROUTER.md).
