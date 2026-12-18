# Guía para Publicar el Chatbot y Conectar Lovable + OpenRouter

**Proyecto:** NexusPlay AI · Clan Turing  
**Autor:** Samuel Andrés Patiño Pérez

---

## Opción A — Publicar directamente desde GitHub Pages (gratis, 1 minuto)

Este repositorio ya incluye:
1. La maqueta previa en HTML/CSS ([`semana-1-maqueta-ux/`](../semana-1-maqueta-ux/index.html)).
2. El verificador de IA responsable ([`semana-2-ia-responsable/`](../semana-2-ia-responsable/index.html)).
3. El chatbot funcional conectado a OpenRouter ([`chatbot-openrouter/`](./index.html)).

Para obtener un enlace público inmediato desde tu repositorio:
1. Entra a `https://github.com/samthekiller17/Asistente-Virtual/settings/pages`.
2. En **Source**, elige `Deploy from a branch`.
3. Selecciona la rama `main` y carpeta `/ (root)` y haz clic en **Save**.
4. En ~1 minuto quedará publicado en:  
   `https://samthekiller17.github.io/Asistente-Virtual/`

---

## Opción B — Conectar en Lovable con OpenRouter

Si en tu entrega te piden específicamente el enlace de **Lovable** conectado a OpenRouter:

1. Crea una cuenta o inicia sesión en `https://lovable.dev` y crea un nuevo proyecto.
2. Obtén una API key gratuita en `https://openrouter.ai/keys`.
3. Pega el siguiente *prompt* en Lovable:

```text
Crea la aplicación web "NexusPlay AI — Clan Turing" (autor: Samuel Andrés Patiño Pérez), un asistente todo-en-uno de videojuegos (recomendaciones, builds, hardware/FPS, lore y parches) conectado a la API de OpenRouter (https://openrouter.ai/api/v1/chat/completions) usando el modelo "meta-llama/llama-3.3-70b-instruct:free" con temperature 0.2.

Requisitos obligatorios de UX y IA Responsable:
1. Aviso visible junto al título y al campo de pregunta indicando que es una IA, que puede fallar y qué NO hace (no procesa pagos reales, no diagnostica salud, no apela baneos).
2. Los 4 estados del chat: vacío con 4 sugerencias gamer, cargando ("Pensando…"), respuesta corta con sección de Fuente verificada, y error honesto con botón de reintento.
3. Botón visible de control humano: "Hablar con Samuel Andrés Patiño Pérez (Coach Líder Clan Turing — #ayuda-turing-gamer)".
4. Multiusuario: cada navegador usa su propia sesión aislada en sessionStorage, cooldown de 3 segundos y ocultamiento previo de correos, celulares (10 dígitos empezando en 3) y documentos (6-10 dígitos) antes de enviar al modelo.
5. Si la pregunta menciona dinero real, apuestas, dolor/síntomas de salud o baneos, no decidas con IA: bloquea y remite a Samuel Patiño.
6. En el system prompt prohíbe inventar datos o enlaces: si no hay certeza, responde con error honesto.
```

4. Guarda tu `OPENROUTER_API_KEY` en los secretos/variables de entorno de Lovable (o en el borde/Edge Function de Lovable si usas backend) y haz clic en **Publish** para obtener tu URL pública `https://<tu-proyecto>.lovable.app`.
