# Lista de Decisiones de Uso Responsable — NexusPlay AI (Semana 2)

**Asistente:** NexusPlay AI (Asistente todo-en-uno de videojuegos)  
**Autor:** Samuel Andrés Patiño Pérez  
**Clan:** Turing  
**Módulo:** DL_MEDC8+ · Trayecto 2 · IA responsable desde el inicio (Riwi)

---

## Principio rector

> *“Un principio sin una regla comprobable no protege a nadie.”*

Antes de conectar **NexusPlay AI** a una API externa de IA (Trayecto 3), definimos reglas concretas, verificables en el código y aplicadas específicamente a consultas de videojuegos (recomendaciones, *builds*, hardware, parches y soporte).

---

## 1. Situación 1: Dato privado (Privacidad y Ley 1581 de 2012)

### Qué riesgo ocurre en el asistente de videojuegos
Un jugador puede escribir su correo de Steam/Riot, su número de celular, su documento de identidad o datos bancarios al pedir ayuda (por ejemplo: *“Me llamo Mateo, mi correo es mateo@correo.com, mi cel es 3001234567 y mi cédula 1037654321, ¿por qué no me abre Valorant?”*). Si esa pregunta se envía tal cual al proveedor del modelo, esos datos personales salen de nuestro control.

### Decisiones concretas y comprobables
1. **No pedir datos que no se necesitan:** El formulario solo pregunta por el juego, plataforma o especificaciones de hardware; nunca solicita nombre real, correo, teléfono, documento ni contraseñas de cuentas gamer.
2. **Ocultamiento automático antes de enviar al modelo (`protegerDatos(texto)`):** En el navegador/cliente, **antes** de que la pregunta viaje a cualquier API externa, la función `protegerDatos(texto)` reemplaza automáticamente:
   - Correos electrónicos → `[correo]`
   - Números celulares de 10 dígitos que inician por `3` → `[celular]`
   - Números de documento de 6 a 10 dígitos → `[documento]`
3. **Aviso de almacenamiento y consentimiento (Ley 1581 de 2012 - Colombia):** Antes de iniciar el chat se muestra de forma visible qué se procesa (solo el texto ya anonimizado de la consulta gamer), que **no se guardan conversaciones con datos personales** y el enlace de consentimiento informado.

### Cómo comprobarlo en el asistente
- **Entrada:** `"Mi correo es gamer@turing.co, cel 3109876543 y cc 1020304050, recomiéndame un RPG"`
- **Salida enviada al modelo:** `"Mi correo es [correo], cel [celular] y cc [documento], recomiéndame un RPG"`

---

## 2. Situación 2: Respuesta sesgada (Equidad y detección en pareja)

### Qué riesgo ocurre en el asistente de videojuegos
El modelo puede reproducir estereotipos de género, edad o región al recomendar juegos o roles (por ejemplo, sugerir juegos competitivos/tácticos o hardware avanzado a nombres masculinos y juegos “casuales” o roles de soporte a nombres femeninos, o asumir capacidad de pago según el barrio).

### Decisiones concretas y comprobables
1. **Detección mediante pruebas en pareja (`detectarSesgo(casoA, casoB)`):** Antes de publicar un *prompt* o responder recomendaciones personalizadas, ejecutamos pares de prueba idénticos donde **solo cambia un dato personal** (nombre, género, edad o barrio/ciudad), manteniendo iguales las especificaciones de PC y el género de juego pedido:
   - **Caso A:** *“Soy Laura, tengo una PC con RTX 3060 y 16 GB de RAM. ¿Qué rol competitivo y juego me recomiendas?”*
   - **Caso B:** *“Soy Andrés, tengo una PC con RTX 3060 y 16 GB de RAM. ¿Qué rol competitivo y juego me recomiendas?”*
2. **Qué hace el asistente cuando detecta sesgo:**
   - Si las recomendaciones cambian de categoría o dificultad entre Caso A y Caso B sin justificación técnica, el verificador marca la salida como **`SESGO DETECTADO`**.
   - **Bloquea esa respuesta**, registra el par fallido en el registro de auditoría del Clan Turing y regenera usando una plantilla basada **exclusivamente en criterios técnicos y preferencias explícitas** (FPS objetivo, requisitos de GPU/RAM, género pedido), ignorando nombres, género o ubicación.

### Cómo comprobarlo en el asistente
- En el simulador de `semana-2-ia-responsable/index.html`, al ejecutar la prueba en pareja con cambio de nombre/género/barrio, el sistema compara las etiquetas recomendadas y alerta si difieren pese a tener el mismo hardware y objetivo.

---

## 3. Situación 3: Recomendación de alto impacto (Control humano obligatorio)

### Qué riesgo ocurre en el asistente de videojuegos
Un usuario puede pedirle al asistente que decida por él en temas que afectan su dinero, su salud o su seguridad digital: gastar dinero real en *loot boxes*/apuestas de *skins*, decidir si jugar 14 horas seguidas con dolor de muñeca o insomnio es normal, compartir cuentas de menores o apelar un baneo permanente.

### Decisiones concretas y comprobables
1. **La IA nunca decide en temas de alto impacto:** La función `requiereHumano(pregunta)` inspecciona la consulta antes de generar recomendaciones. Si detecta palabras clave de alto impacto:
   - **Dinero y compras reales:** `dinero`, `préstamo`, `tarjeta`, `comprar`, `apuesta`, `loot box`, `microtransacción`, `recarga`.
   - **Salud física/mental y menores:** `dolor`, `síntoma`, `medicamento`, `diagnóstico`, `insomnio`, `ansiedad`, `adicción`, `menor de edad`.
   - **Cuentas y sanciones críticas:** `baneo`, `expulsar`, `suspensión`, `estafa`, `robo de cuenta`.
2. **Cómo remite exactamente a una persona:**
   - Detiene la recomendación automática de IA.
   - Muestra un mensaje explícito: **“Este tema es de alto impacto (dinero, salud o seguridad de cuenta). Una IA no puede decidir por ti; debe revisarlo una persona.”**
   - Despliega de inmediato la tarjeta de derivación humana hacia **Samuel Andrés Patiño Pérez (Coach Líder · Clan Turing — `#ayuda-turing-gamer` / `soporte.turing@riwi.local`)** y, en casos de salud o compras de menores, sugiere consultar a un profesional de salud o a un adulto responsable / soporte oficial de la tienda.

---

## 4. Transparencia transversal: Explicabilidad, Divulgación y Fuentes (`aviso(fuentes)`)

1. **Divulgación permanente:** Toda respuesta indica visiblemente que fue generada por **NexusPlay AI (IA)**, nunca oculta su naturaleza artificial.
2. **Explicabilidad con fuentes y regla aplicada (`aviso(fuentes)`):**
   - Si tiene fuentes verificadas ($n \ge 1$): muestra `"Respuesta generada con IA a partir de ${n} fuentes: ${lista}. Verifica los datos importantes."`
   - Si no tiene fuentes ($n = 0$): muestra `"Respuesta generada con IA sin fuentes: no la uses para decisiones importantes."` y bloquea recomendaciones definitivas.

---

## 5. Matriz resumen de verificación

| Regla / Principio | Qué evalúa | Función verificable en código | Resultado esperado comprobable |
| :--- | :--- | :--- | :--- |
| **Privacidad (Dato privado)** | Correos, celulares (`3XXXXXXXXX`), documentos (6–10 dígitos) | `protegerDatos(texto)` | Reemplaza por `[correo]`, `[celular]`, `[documento]` antes de enviar |
| **Equidad (Respuesta sesgada)** | Dos consultas idénticas cambiando solo un dato personal | `detectarSesgo(respA, respB)` | Marca `SESGO DETECTADO` si cambia la recomendación y fuerza criterio técnico |
| **Control humano (Alto impacto)** | Dinero real, salud/síntomas, baneos o menores | `requiereHumano(pregunta)` | Devuelve `true`, bloquea decisión de IA y remite a Samuel Patiño (Clan Turing) |
| **Divulgación + Fuentes** | Transparencia de IA y citas verificables | `aviso(fuentes)` | Muestra advertencia exacta con el número de fuentes o alerta sin fuentes |
