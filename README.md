# NexusPlay AI — Asistente Todo-en-Uno de Videojuegos

**Autor:** Samuel Andrés Patiño Pérez  
**Clan:** Turing  
**Módulo:** DL_MEDC8+ · Trayecto 2 · IA: diseño y criterio (Riwi)  
**Chatbot publicado (Lovable + OpenRouter):** [https://nexusplayai.lovable.app/](https://nexusplayai.lovable.app/)

---

## Acerca del proyecto

**NexusPlay AI** es un asistente de conocimiento todo-en-uno especializado en videojuegos. Centraliza recomendaciones personalizadas, guías y *builds*, mecánicas y *lore*, compatibilidad técnica (*hardware/FPS*) y resumen de parches o escena competitiva, siempre con fuentes verificables, límites claros y reglas concretas de uso responsable.

Este repositorio agrupa las evidencias de **Semana 1** y **Semana 2**:

| Semana | Entregable | Carpeta | Enlace directo |
| :--- | :--- | :--- | :--- |
| **Semana 1** | Maqueta navegable en HTML/CSS, 4 estados, flujo de interacción y prueba con otro equipo | [`semana-1-maqueta-ux/`](./semana-1-maqueta-ux/) | [Abrir maqueta](./semana-1-maqueta-ux/index.html) |
| **Semana 2** | Lista de decisiones de uso responsable concretas y comprobables + simulador JS verificable | [`semana-2-ia-responsable/`](./semana-2-ia-responsable/) | [Abrir verificador](./semana-2-ia-responsable/index.html) |
| **OpenRouter + Resumen** | Conexión OpenRouter multiusuario, comparativa de modelos y guía Lovable | [`chatbot-openrouter/`](./chatbot-openrouter/) | [Abrir chatbot](./chatbot-openrouter/index.html) · [Resumen](./resumen-funciones-y-decisiones.md) |

---

## Estructura del repositorio

```text
turing-gamehub-ai/
├── README.md
├── semana-1-maqueta-ux/
│   ├── index.html              # Maqueta navegable HTML/CSS (4 estados, aviso, control humano, prueba)
│   ├── styles.css              # Estilos de la interfaz gamer y navegación pura en CSS
│   └── prueba-equipo.md        # Registro detallado de prueba con otro equipo y correcciones
├── semana-2-ia-responsable/
│   ├── decisiones-uso-responsable.md   # Lista concreta y comprobable (privacidad, sesgo, alto impacto)
│   ├── index.html              # Simulador interactivo de reglas de IA responsable
│   ├── styles.css              # Estilos del banco de pruebas responsable
│   └── responsable.js          # Implementación y pruebas automatizadas en JS
└── entregables/                # Paquetes .zip y .pdf listos para subir a Moodle
```

---

## Cómo abrir y probar localmente

1. Clona o descarga este repositorio.
2. Abre [`semana-1-maqueta-ux/index.html`](./semana-1-maqueta-ux/index.html) en cualquier navegador para recorrer la maqueta navegable (funciona 100% con HTML y CSS).
3. Abre [`semana-2-ia-responsable/index.html`](./semana-2-ia-responsable/index.html) en el navegador para probar en vivo la sanitización de datos privados, las pruebas de sesgo en pareja y la derivación humana en decisiones de alto impacto.
