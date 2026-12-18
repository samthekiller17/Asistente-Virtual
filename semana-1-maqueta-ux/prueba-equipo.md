# Registro de Prueba con Otro Equipo y Correcciones — Semana 1

**Proyecto:** NexusPlay AI (Asistente todo-en-uno de videojuegos)  
**Clan:** Turing  
**Autor:** Samuel Andrés Patiño Pérez  
**Módulo:** DL_MEDC8+ · Trayecto 2 · Taller de experiencia de usuario para una aplicación con IA

---

## 1. Protocolo de prueba (sin ayudar al usuario)

- **Tarea concreta entregada al equipo evaluador:**  
  *“Abre la maqueta de NexusPlay AI. Imagina que tienes una laptop sencilla sin tarjeta gráfica dedicada y quieres encontrar un juego RPG cooperativo para el fin de semana. Luego revisa qué hace el asistente si no puede responder una pregunta y dónde pedirías ayuda a una persona.”*
- **Regla de observación:** No explicar la pantalla ni señalar botones durante la prueba; solo observar y tomar nota de dudas o pausas.

---

## 2. Observaciones recopiladas durante la prueba

1. **Duda sobre el alcance real:** El evaluador leyó el título y preguntó si el asistente también vendía llaves de juegos o procesaba pagos, porque no vio límites claros en la parte superior.
2. **Aviso poco visible en el primer boceto:** El aviso estaba ubicado al pie de la página, por lo que nadie lo leyó antes de interactuar con el chat.
3. **Mensaje de error técnico:** Al explorar el estado de error, el texto inicial (*“Error 500 al consultar servidor”*) generó confusión y no indicaba el siguiente paso.
4. **Confianza en los requisitos de PC:** Al ver la recomendación de juegos para 8 GB de RAM, el evaluador preguntó de dónde salían esos datos técnicos porque no había un enlace verificable.
5. **Salida humana genérica:** El botón inicial decía solo *“Soporte”*, sin aclarar a qué persona o canal real se contactaba.

---

## 3. Correcciones aplicadas después de la prueba

| Hallazgo observado | Estado antes | Corrección aplicada en `index.html` y `styles.css` |
| :--- | :--- | :--- |
| Aviso de límites ignorado al pie | Nota genérica en el `<footer>` | Se reubicó el bloque `.aviso` directamente encima del área de chat y se añadió una línea de límites sobre el campo de pregunta detallando **qué NO hace** el asistente (no procesa pagos, no diagnostica salud, no apela baneos). |
| Error técnico confuso | *"Error 500 al consultar servidor"* | Se cambió por un error honesto en lenguaje claro (*"No pude responder ahora, intenta de nuevo"*), acompañado de botón **Reintentar consulta** y salida humana directa. |
| Respuestas sin respaldo verificable | Solo texto plano | Se añadió el bloque `.fuente` debajo de la respuesta con enlaces directos a las fichas oficiales en Steam para verificación inmediata. |
| Control humano ambiguo | Enlace genérico *"Soporte"* | El botón `a.humano` ahora especifica nombre, rol y canal: **Samuel Andrés Patiño Pérez — Coach Líder Clan Turing (`#ayuda-turing-gamer`)**, con modal de contacto directo. |

---

## 4. Verificación posterior a las correcciones

Tras aplicar estos cuatro ajustes, se repitió la prueba con el flujo actualizado: el usuario identificó de inmediato los límites del asistente, encontró los enlaces de fuente debajo de la recomendación y ubicó sin ayuda el botón para contactar a Samuel Andrés Patiño Pérez ante un fallo.
