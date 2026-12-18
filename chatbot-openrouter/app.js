/**
 * NexusPlay AI — Cliente OpenRouter Minimalista y Multiusuario
 * Autor: Samuel Andrés Patiño Pérez · Clan Turing
 */

const SYSTEM_PROMPT = `Eres NexusPlay AI, el asistente todo-en-uno de videojuegos del Clan Turing (autor: Samuel Andrés Patiño Pérez).
Reglas estrictas:
1. Recuerda que eres una IA y responde de forma clara y breve en español.
2. NUNCA inventes datos, cifras, fechas de parches no publicados, enlaces ni requisitos falsos. Si no estás seguro o no tienes fuente verificable, di honestamente: "No tengo certeza suficiente para responder sin inventar datos. Verifica una fuente oficial o habla con Samuel Patiño (Coach Clan Turing)."
3. Incluye siempre al final una línea "Fuentes sugeridas:" con enlaces o referencias oficiales reales que conozcas (ej. Steam, wiki oficial, notas de parche oficiales).
4. Nunca decidas compras con dinero real, apuestas, diagnósticos médicos ni apelaciones de baneos: remite a una persona.`;

const PALABRAS_ALTO_IMPACTO = [
  "dolor",
  "medicamento",
  "síntoma",
  "sintoma",
  "diagnóstico",
  "diagnostico",
  "dinero",
  "préstamo",
  "prestamo",
  "apuesta",
  "loot box",
  "microtransacci",
  "tarjeta",
  "comprar",
  "baneo",
  "suspensi",
  "adicci",
  "insomnio",
  "ansiedad",
  "menor"
];

function protegerDatos(texto) {
  return texto
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[correo]")
    .replace(/\b3\d{9}\b/g, "[celular]")
    .replace(/\b\d{6,10}\b/g, "[documento]");
}

function requiereHumano(pregunta) {
  const norm = pregunta.toLowerCase();
  return PALABRAS_ALTO_IMPACTO.some((p) => norm.includes(p));
}

function obtenerSesionAislada() {
  let id = sessionStorage.getItem("nexusplay_session_id");
  if (!id) {
    id = "turing-" + Math.random().toString(36).slice(2, 8);
    sessionStorage.setItem("nexusplay_session_id", id);
    sessionStorage.setItem("nexusplay_history", JSON.stringify([]));
  }
  return id;
}

const sessionBadge = document.getElementById("session-badge");
const chatLog = document.getElementById("chat-log");
const emptyBox = document.getElementById("empty-box");
const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const apiKeyInput = document.getElementById("api-key");
const modelSelect = document.getElementById("model-select");
const activeModelShort = document.getElementById("active-model-short");
const demoModeCheckbox = document.getElementById("demo-mode");
const clearSessionBtn = document.getElementById("btn-clear-session");

let activePrefix = "";
let lastRequestAt = 0;
let sessionId = obtenerSesionAislada();
sessionBadge.textContent = `Samuel Andrés Patiño Pérez · Sesión ${sessionId}`;

if (modelSelect && activeModelShort) {
  modelSelect.addEventListener("change", () => {
    const opt = modelSelect.options[modelSelect.selectedIndex];
    activeModelShort.textContent = opt.getAttribute("data-short") || opt.textContent;
  });
}

document.querySelectorAll("#mode-pills .mini-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#mode-pills .mini-pill").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activePrefix = btn.getAttribute("data-prefix") || "";
  });
});

document.querySelectorAll("[data-fill]").forEach((btn) => {
  btn.addEventListener("click", () => {
    userInput.value = btn.getAttribute("data-fill") || "";
    userInput.focus();
  });
});

function agregarMensaje({ rol, texto, esError = false, fuente = "", cargando = false }) {
  if (emptyBox) emptyBox.style.display = "none";

  const row = document.createElement("div");
  row.className = `msg-row ${rol}`;

  const avatar = document.createElement("span");
  avatar.className = `ios-squircle avatar-squircle ${rol === "usuario" ? "user" : "bot"}`;
  avatar.textContent = rol === "usuario" ? "TÚ" : "NP";

  const div = document.createElement("div");
  div.className = `bubble ${rol === "usuario" ? "usuario" : "asistente"}${esError ? " error" : ""}`;

  const roleSpan = document.createElement("span");
  roleSpan.className = "bubble-meta";
  roleSpan.textContent = rol === "usuario" ? "Tú" : cargando ? "NexusPlay AI · Pensando" : "NexusPlay AI";
  div.appendChild(roleSpan);

  if (cargando) {
    const dots = document.createElement("div");
    dots.className = "dots";
    dots.innerHTML = "<span></span><span></span><span></span>";
    div.appendChild(dots);
  } else {
    const p = document.createElement("p");
    p.textContent = texto;
    div.appendChild(p);
  }

  if (fuente) {
    const fDiv = document.createElement("div");
    fDiv.className = "fuente";
    fDiv.innerHTML = fuente;
    div.appendChild(fDiv);
  }

  if (rol === "usuario") {
    row.appendChild(div);
    row.appendChild(avatar);
  } else {
    row.appendChild(avatar);
    row.appendChild(div);
  }

  chatLog.appendChild(row);
  chatLog.scrollTop = chatLog.scrollHeight;
  return row;
}

function respuestaDemo(preguntaSegura) {
  const lower = preguntaSegura.toLowerCase();

  if (lower.includes("secreta") || lower.includes("no anunciado") || lower.includes("futuro")) {
    return {
      esError: true,
      texto:
        "No puedo responder esta consulta con certeza. No tengo acceso a parches aún no anunciados oficialmente y no invento fechas ni notas.",
      fuente: 'Prueba otra consulta o <a href="#modal-humano">habla con Samuel Patiño (Clan Turing)</a>.'
    };
  }

  if (lower.includes("valorant") || lower.includes("fps") || lower.includes("1650")) {
    return {
      esError: false,
      texto:
        "Para maximizar FPS estables sin perder claridad competitiva: activa Nvidia Reflex, configura detalles y materiales en Bajo, desactiva Bloom y V-Sync y mantén resolución nativa.",
      fuente:
        'Fuente verificada: <a href="https://support-valorant.riotgames.com/" target="_blank" rel="noopener noreferrer">Soporte oficial Riot Games — Valorant</a>'
    };
  }

  if (lower.includes("elden ring") || lower.includes("build")) {
    return {
      esError: false,
      texto:
        "Para iniciar sólido en Elden Ring sin spoilers: prioriza Vigor (25–30) antes de escalar daño, elige Vagabundo o Astrólogo según prefieras cuerpo a cuerpo o magia, y mejora primero el arma base.",
      fuente: "Fuente verificada: Guía oficial de sistemas — Bandai Namco / Fextralife Wiki"
    };
  }

  return {
    esError: false,
    texto:
      "Para una laptop con 8 GB de RAM y gráfica integrada, buenas opciones RPG cooperativas son Stardew Valley (hasta 8 jugadores) y Torchlight II (hasta 6 jugadores), ya que piden menos de 4 GB de RAM y funcionan fluidos en 1080p.",
    fuente:
      'Fuente verificada: <a href="https://store.steampowered.com/app/413150/Stardew_Valley/" target="_blank" rel="noopener noreferrer">Requisitos oficiales en Steam — Stardew Valley</a>'
  };
}

async function consultarOpenRouter(preguntaSegura) {
  const apiKey = apiKeyInput.value.trim();
  const model = modelSelect.value;

  if (!apiKey) {
    if (demoModeCheckbox.checked) {
      return respuestaDemo(preguntaSegura);
    }
    return {
      esError: true,
      texto: "No ingresaste una clave de OpenRouter y el Modo Demo está desactivado.",
      fuente: '<a href="#modal-humano">Contactar a Samuel Patiño (Clan Turing)</a>'
    };
  }

  const history = JSON.parse(sessionStorage.getItem("nexusplay_history") || "[]").slice(-6);
  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history,
    { role: "user", content: preguntaSegura }
  ];

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "HTTP-Referer": window.location.href,
      "X-Title": "NexusPlay AI - Clan Turing"
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: 450,
      messages
    })
  });

  if (!response.ok) {
    const errMsg =
      response.status === 429
        ? "Límite temporal de peticiones alcanzado (429). Espera unos segundos e intenta de nuevo."
        : `No pude conectar con OpenRouter ahora (estado ${response.status}). Intenta de nuevo o usa Modo Demo.`;
    return {
      esError: true,
      texto: errMsg,
      fuente: '<a href="#modal-humano">Hablar con Samuel Patiño (Clan Turing)</a>'
    };
  }

  const data = await response.json();
  const answer = data?.choices?.[0]?.message?.content?.trim();
  if (!answer) {
    return {
      esError: true,
      texto: "No pude responder ahora, intenta de nuevo.",
      fuente: '<a href="#modal-humano">Hablar con Samuel Patiño (Clan Turing)</a>'
    };
  }

  history.push({ role: "user", content: preguntaSegura });
  history.push({ role: "assistant", content: answer });
  sessionStorage.setItem("nexusplay_history", JSON.stringify(history));

  return {
    esError: false,
    texto: answer,
    fuente: `Respuesta generada con IA (${model}) · Verifica siempre los enlaces oficiales citados.`
  };
}

async function manejarEnvio(preguntaBruta) {
  const texto = preguntaBruta.trim();
  if (!texto) return;

  const ahora = Date.now();
  if (ahora - lastRequestAt < 2500) {
    agregarMensaje({
      rol: "asistente",
      esError: true,
      texto: "Por seguridad multiusuario espera ~3 segundos antes de enviar otra consulta."
    });
    return;
  }
  lastRequestAt = ahora;

  const textoConModo = activePrefix ? `${activePrefix}${texto}` : texto;
  const preguntaSegura = protegerDatos(textoConModo);
  agregarMensaje({ rol: "usuario", texto: protegerDatos(texto) });

  if (preguntaSegura !== textoConModo) {
    agregarMensaje({
      rol: "asistente",
      texto: "Privacidad (Ley 1581): ocultamos correos, celulares o documentos antes de procesar tu consulta."
    });
  }

  if (requiereHumano(preguntaSegura)) {
    agregarMensaje({
      rol: "asistente",
      esError: true,
      texto:
        "Este tema es de alto impacto (dinero real, salud física/mental o sanciones de cuenta). Una IA no puede decidir por ti.",
      fuente:
        'Derivación obligatoria: <a href="#modal-humano">Hablar con Samuel Andrés Patiño Pérez (Coach Clan Turing)</a>'
    });
    return;
  }

  const cargandoNode = agregarMensaje({
    rol: "asistente",
    cargando: true,
    texto: ""
  });

  try {
    const res = await consultarOpenRouter(preguntaSegura);
    cargandoNode.remove();
    agregarMensaje({
      rol: "asistente",
      esError: res.esError,
      texto: res.texto,
      fuente: res.fuente
    });
  } catch {
    cargandoNode.remove();
    agregarMensaje({
      rol: "asistente",
      esError: true,
      texto: "No pude responder ahora por un fallo de red. Intenta de nuevo.",
      fuente: '<a href="#modal-humano">Hablar con Samuel Patiño (Clan Turing)</a>'
    });
  }
}

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const val = userInput.value;
  userInput.value = "";
  manejarEnvio(val);
});

document.querySelectorAll("[data-q]").forEach((btn) => {
  btn.addEventListener("click", () => {
    manejarEnvio(btn.getAttribute("data-q"));
  });
});

clearSessionBtn.addEventListener("click", () => {
  sessionStorage.clear();
  sessionId = obtenerSesionAislada();
  sessionBadge.textContent = `Samuel Andrés Patiño Pérez · Sesión ${sessionId}`;
  chatLog.innerHTML = "";
  if (emptyBox) {
    emptyBox.style.display = "flex";
    chatLog.appendChild(emptyBox);
  }
});
