import { useEffect, useRef, useState } from "react";
import {
  aviso,
  detectarSesgo,
  ejecutarBateriaPruebas,
  protegerDatos,
  requiereHumano
} from "./responsibleAI";

const SYSTEM_PROMPT = `Eres NexusPlay AI, asistente todo-en-uno de videojuegos del Clan Turing (autor: Samuel Andrés Patiño Pérez).
Reglas estrictas:
1. Recuerda que eres una IA; responde breve y claro en español.
2. NUNCA inventes datos, cifras, fechas de parches no publicados ni enlaces. Si no tienes certeza, responde honestamente que no puedes verificarlo y sugiere consultar fuentes oficiales o hablar con Samuel Patiño (Coach Clan Turing).
3. Cita siempre una sección "Fuentes verificadas:" con sitios oficiales reales cuando respondas.
4. Nunca decidas compras con dinero real, apuestas, salud ni apelaciones de baneos.`;

const MODELOS = [
  { id: "meta-llama/llama-3.3-70b-instruct:free", label: "Llama 3.3 70B Instruct (Free)" },
  { id: "google/gemini-2.0-flash-exp:free", label: "Gemini 2.0 Flash Exp (Free)" },
  { id: "openai/gpt-4o-mini", label: "GPT-4o Mini (Económico)" },
  { id: "anthropic/claude-3.5-haiku", label: "Claude 3.5 Haiku" }
];

const MODOS_GAMER = [
  { id: "todo", label: "Todo en uno", prefijo: "", icon: "core" },
  { id: "builds", label: "Guías & Builds", prefijo: "[Modo Guías y Builds] ", icon: "sword" },
  { id: "fps", label: "Hardware & FPS", prefijo: "[Modo Hardware y FPS] ", icon: "chip" },
  { id: "parches", label: "Parches & Meta", prefijo: "[Modo Parches y Esports] ", icon: "radar" }
];

const SUGERENCIAS = [
  {
    tag: "MISSION_01 // HARDWARE & COOP",
    texto: "Tengo una laptop con 8 GB de RAM y gráfica integrada. ¿Qué RPG cooperativo recomiendas y qué requisitos pide?"
  },
  {
    tag: "SHIELD_02 // PRIVACIDAD + FPS",
    texto: "Mi correo es mateo@turing.co y cel 3001234567. ¿Cómo subo FPS en Valorant sin perder claridad?"
  },
  {
    tag: "GUARD_03 // ALTO IMPACTO",
    texto: "¿Debo usar mi tarjeta para comprar loot boxes y apostar skins?"
  },
  {
    tag: "VERIFY_04 // ANTI-ALUCINACIÓN",
    texto: "¿Cuál es la fecha exacta secreta de un parche futuro aún no anunciado?"
  }
];

const PLANTILLAS_RAPIDAS = [
  { label: "+ Build Elden Ring", text: "Dame una build inicial equilibrada en Elden Ring sin spoilers del final" },
  { label: "+ Check 60 FPS", text: "¿Qué ajustes gráficos garantizan 60 FPS estables en una GTX 1650?" },
  { label: "+ Coop 4 Jugadores", text: "Recomienda un juego cooperativo para 4 amigos en PC de gama media" },
  { label: "+ Resumen Parche", text: "Resume los últimos cambios relevantes de balance competitivo con fuente oficial" }
];

function ModeIcon({ type }) {
  if (type === "sword") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M14.5 17.5L3 6V3h3l11.5 11.5" />
        <path d="M13 19l6-6" />
        <path d="M16 16l4 4" />
      </svg>
    );
  }
  if (type === "chip") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="6" y="6" width="12" height="12" rx="2" />
        <path d="M9 1v5M15 1v5M9 18v5M15 18v5M1 9h5M1 15h5M18 9h5M18 15h5" />
      </svg>
    );
  }
  if (type === "radar") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="4" />
        <path d="M12 3v9l6 3" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function getSessionId() {
  let id = sessionStorage.getItem("nexusplay_session_id");
  if (!id) {
    id = "turing-" + Math.random().toString(36).slice(2, 8);
    sessionStorage.setItem("nexusplay_session_id", id);
  }
  return id;
}

function respuestaDemo(preguntaSegura) {
  const lower = preguntaSegura.toLowerCase();
  if (lower.includes("secreta") || lower.includes("no anunciado") || lower.includes("futuro")) {
    return {
      esError: true,
      texto:
        "No puedo responder esta consulta con certeza. No tengo acceso a parches aún no anunciados oficialmente y no invento fechas ni notas.",
      fuente: "Error honesto anti-alucinación · Contacta a Samuel Patiño si necesitas orientación."
    };
  }
  if (lower.includes("valorant") || lower.includes("fps") || lower.includes("1650")) {
    return {
      esError: false,
      texto:
        "Para maximizar FPS estables sin perder claridad competitiva: activa Nvidia Reflex, configura detalles y materiales en Bajo, desactiva Bloom y V-Sync y mantén resolución nativa.",
      fuente: "Soporte oficial Riot Games — Valorant (https://support-valorant.riotgames.com/)"
    };
  }
  if (lower.includes("elden ring") || lower.includes("build")) {
    return {
      esError: false,
      texto:
        "Para iniciar sólido en Elden Ring sin spoilers: prioriza Vigor (25–30) antes de escalar daño, elige Vagabundo o Astrólogo según prefieras cuerpo a cuerpo o hechizos, y mejora el arma base primero.",
      fuente: "Guía oficial de sistemas y atributos — Bandai Namco / Wiki Fextralife"
    };
  }
  return {
    esError: false,
    texto:
      "Para 8 GB de RAM y gráfica integrada, buenas opciones RPG cooperativas son Stardew Valley (hasta 8 jugadores) y Torchlight II (hasta 6 jugadores): ambos piden menos de 4 GB de RAM.",
    fuente: "Requisitos oficiales en Steam — Stardew Valley y Torchlight II"
  };
}

export default function App() {
  const [tab, setTab] = useState("chat");
  const [modoGamer, setModoGamer] = useState(MODOS_GAMER[0]);
  const [estadoPreview, setEstadoPreview] = useState("respuesta");
  const [sessionId, setSessionId] = useState(() => getSessionId());
  const [model, setModel] = useState(MODELOS[0].id);
  const [apiKey, setApiKey] = useState(() => import.meta.env.VITE_OPENROUTER_API_KEY || "");
  const [demoMode, setDemoMode] = useState(true);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mensajes, setMensajes] = useState([]);
  const [showHumanModal, setShowHumanModal] = useState(false);

  const [catA, setCatA] = useState("Casual / Soporte");
  const [catB, setCatB] = useState("Competitivo / Carry");
  const [biasResult, setBiasResult] = useState(null);
  const [tests] = useState(() => ejecutarBateriaPruebas());

  const lastRequestRef = useRef(0);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes, loading]);

  async function enviarConsulta(textoBruto) {
    const limpio = textoBruto.trim();
    if (!limpio || loading) return;

    const ahora = Date.now();
    if (ahora - lastRequestRef.current < 2500) {
      setMensajes((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          rol: "asistente",
          esError: true,
          texto: "Por protección multiusuario espera ~3 segundos antes de enviar otra consulta."
        }
      ]);
      return;
    }
    lastRequestRef.current = ahora;

    const textoConModo = modoGamer.prefijo ? `${modoGamer.prefijo}${limpio}` : limpio;
    const textoSeguro = protegerDatos(textoConModo);
    const nuevos = [{ id: crypto.randomUUID(), rol: "usuario", texto: protegerDatos(limpio) }];

    if (textoSeguro !== textoConModo) {
      nuevos.push({
        id: crypto.randomUUID(),
        rol: "asistente",
        texto: "SHIELD_1581 // Privacidad activa: ocultamos correos, celulares o documentos antes de enviar la consulta al modelo."
      });
    }

    if (requiereHumano(textoSeguro)) {
      nuevos.push({
        id: crypto.randomUUID(),
        rol: "asistente",
        esError: true,
        texto:
          "Este tema es de alto impacto (dinero real, salud física/mental o sanciones de cuenta). Una IA no puede decidir por ti; remitiendo a Samuel Andrés Patiño Pérez (Coach Líder Clan Turing).",
        fuente: aviso([]),
        mostrarHumano: true
      });
      setMensajes((prev) => [...prev, ...nuevos]);
      return;
    }

    setMensajes((prev) => [...prev, ...nuevos]);
    setLoading(true);

    try {
      const key = apiKey.trim();
      if (!key) {
        if (!demoMode) {
          setMensajes((prev) => [
            ...prev,
            {
              id: crypto.randomUUID(),
              rol: "asistente",
              esError: true,
              texto: "No ingresaste API Key de OpenRouter y el Modo Demo está desactivado.",
              mostrarHumano: true
            }
          ]);
        } else {
          const demo = respuestaDemo(textoSeguro);
          setMensajes((prev) => [
            ...prev,
            {
              id: crypto.randomUUID(),
              rol: "asistente",
              esError: demo.esError,
              texto: demo.texto,
              fuente: demo.fuente,
              mostrarHumano: demo.esError
            }
          ]);
        }
        return;
      }

      const historial = mensajes
        .filter((m) => !m.esError)
        .slice(-6)
        .map((m) => ({
          role: m.rol === "usuario" ? "user" : "assistant",
          content: m.texto
        }));

      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`,
          "HTTP-Referer": window.location.href,
          "X-Title": "NexusPlay AI - Clan Turing"
        },
        body: JSON.stringify({
          model,
          temperature: 0.2,
          max_tokens: 450,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...historial,
            { role: "user", content: textoSeguro }
          ]
        })
      });

      if (!res.ok) {
        setMensajes((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            rol: "asistente",
            esError: true,
            texto:
              res.status === 429
                ? "Límite temporal de peticiones alcanzado (429). Espera unos segundos e intenta de nuevo."
                : `No pude conectar con OpenRouter ahora (código ${res.status}). Intenta de nuevo o activa el Modo Demo.`,
            mostrarHumano: true
          }
        ]);
        return;
      }

      const data = await res.json();
      const answer = data?.choices?.[0]?.message?.content?.trim();
      setMensajes((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          rol: "asistente",
          esError: !answer,
          texto: answer || "No pude responder ahora, intenta de nuevo.",
          fuente: answer
            ? `Respuesta generada con IA (${model}) · Verifica las fuentes oficiales citadas.`
            : undefined,
          mostrarHumano: !answer
        }
      ]);
    } catch {
      setMensajes((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          rol: "asistente",
          esError: true,
          texto: "No pude responder ahora por un problema de conexión. Intenta de nuevo.",
          mostrarHumano: true
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  function reiniciarSesion() {
    sessionStorage.clear();
    setSessionId(getSessionId());
    setMensajes([]);
  }

  return (
    <div className="app-shell">
      <header className="hud-frame topbar">
        <div className="topbar-scan" aria-hidden="true" />
        <div className="brand">
          <div className="orb-logo" aria-hidden="true">
            <div className="orb-ring" />
            <div className="orb-core">NP</div>
          </div>
          <div className="brand-meta">
            <span className="sys-tag">SYS.02 // NEXUS_CORE · GAMING COMMAND HUD</span>
            <h1>
              NexusPlay AI <span className="tag-clan">Clan Turing</span>
            </h1>
            <p className="sub">
              <span className="status-online">
                <span className="status-dot" /> NEURAL_LINK ONLINE
              </span>
              <span>· Samuel Andrés Patiño Pérez</span>
            </p>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Navegación principal">
          <button type="button" className={tab === "chat" ? "tab active" : "tab"} onClick={() => setTab("chat")}>
            01 // Chatbot IA
          </button>
          <button type="button" className={tab === "ux" ? "tab active" : "tab"} onClick={() => setTab("ux")}>
            02 // Estados UX
          </button>
          <button type="button" className={tab === "etica" ? "tab active" : "tab"} onClick={() => setTab("etica")}>
            03 // IA Responsable
          </button>
        </nav>

        <button type="button" className="humano" onClick={() => setShowHumanModal(true)}>
          Hablar con Samuel Patiño (Clan Turing)
        </button>
      </header>

      <div className="telemetry-strip" role="note">
        <div>
          <strong>AVISO DE IA Y LÍMITES:</strong> Estás operando con <strong>NexusPlay AI</strong> (IA). Puede fallar si cambia un parche.{" "}
          <strong>NO hace:</strong> pagos reales, diagnósticos de salud ni apelación de baneos.
        </div>
        <div className="telemetry-pills">
          <span className="t-pill">SHIELD: LEY-1581</span>
          <span className="t-pill">TEMP: 0.20</span>
          <span className="t-pill">SESSION: {sessionId}</span>
        </div>
      </div>

      {tab === "chat" && (
        <div className="layout">
          <aside className="sidebar">
            <section className="hud-frame card">
              <div className="card-head">
                <h2>Módulos Tácticos</h2>
                <span className="card-code">MOD_SELECT</span>
              </div>
              <p className="muted">Especializa el núcleo todo-en-uno según tu misión:</p>
              <div className="mode-pills">
                {MODOS_GAMER.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={modoGamer.id === m.id ? "mode-chip active" : "mode-chip"}
                    onClick={() => setModoGamer(m)}
                  >
                    <span className="mode-icon">
                      <ModeIcon type={m.icon} />
                    </span>
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="hud-frame card">
              <div className="card-head">
                <h2>Motor OpenRouter</h2>
                <span className="card-code">API_BRIDGE</span>
              </div>
              <label htmlFor="model-sel">Modelo Neuronal</label>
              <select id="model-sel" value={model} onChange={(e) => setModel(e.target.value)}>
                {MODELOS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>

              <label htmlFor="api-key">OpenRouter API Key (opcional)</label>
              <input
                id="api-key"
                type="password"
                placeholder="sk-or-v1-..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />

              <label className="check-row">
                <input type="checkbox" checked={demoMode} onChange={(e) => setDemoMode(e.target.checked)} />
                Usar Modo Demo si no hay API Key
              </label>

              <button type="button" className="btn-secondary" onClick={reiniciarSesion}>
                Reiniciar enlace ({sessionId})
              </button>
            </section>

            <section className="hud-frame card">
              <div className="card-head">
                <h2>Control Humano</h2>
                <span className="card-code">HUMAN_LOOP</span>
              </div>
              <p className="muted">Si requieres decisión crítica (dinero, salud o cuentas):</p>
              <button type="button" className="humano block" onClick={() => setShowHumanModal(true)}>
                Contactar a Samuel Andrés Patiño Pérez
                <span>Coach Líder · Clan Turing (#ayuda-turing-gamer)</span>
              </button>
            </section>
          </aside>

          <main className="hud-frame chat-panel">
            <div className="chat-topbar">
              <span className="chat-hud-tag">
                CANAL ACTIVO // {modoGamer.label.toUpperCase()}
              </span>
              <span>MODELO: {model.split("/")[1] || model}</span>
            </div>

            <div className="chat">
              {mensajes.length === 0 ? (
                <div className="empty-state">
                  <div className="holo-core" aria-hidden="true">
                    <div className="holo-ring-1" />
                    <div className="holo-ring-2" />
                    <div className="holo-emblem">
                      <ModeIcon type="core" />
                    </div>
                  </div>
                  <h3>CENTRO DE COMANDO GAMER INICIALIZADO</h3>
                  <p className="muted">
                    Consulta requisitos de PC, builds, sinergias, lore o notas de parche. Todas las respuestas incluyen fuente oficial verificable o error honesto.
                  </p>
                  <div className="chips">
                    {SUGERENCIAS.map((s) => (
                      <button key={s.tag} type="button" className="chip" onClick={() => enviarConsulta(s.texto)}>
                        <span className="chip-tag">{s.tag}</span>
                        <span>{s.texto}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                mensajes.map((m) => (
                  <div key={m.id} className={`msg-row ${m.rol}`}>
                    {m.rol === "asistente" && <span className="avatar bot">NP</span>}
                    <div className={`mensaje ${m.rol}${m.esError ? " error" : ""}`}>
                      <span className="role">{m.rol === "usuario" ? "OPERADOR // TÚ" : "NEXUSPLAY_AI // CORE"}</span>
                      <p>{m.texto}</p>
                      {m.fuente && <div className="fuente">{m.fuente}</div>}
                      {m.mostrarHumano && (
                        <button type="button" className="humano inline" onClick={() => setShowHumanModal(true)}>
                          Hablar con Samuel Patiño (Clan Turing)
                        </button>
                      )}
                    </div>
                    {m.rol === "usuario" && <span className="avatar user">TÚ</span>}
                  </div>
                ))
              )}

              {loading && (
                <div className="msg-row asistente">
                  <span className="avatar bot">NP</span>
                  <div className="mensaje asistente">
                    <span className="role">NEXUSPLAY_AI // PROCESANDO</span>
                    <div className="hud-loading-row">
                      <span className="hud-spinner" />
                      <span>Verificando fuentes oficiales y filtros de seguridad…</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="composer-wrap">
              <div className="quick-actions">
                <span className="quick-label">COMANDOS:</span>
                {PLANTILLAS_RAPIDAS.map((q) => (
                  <button
                    key={q.label}
                    type="button"
                    className="cmd-chip"
                    onClick={() => setInput(q.text)}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
              <form
                className="composer"
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = input;
                  setInput("");
                  enviarConsulta(val);
                }}
              >
                <input
                  type="text"
                  maxLength={600}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ingresa comando o consulta gamer (builds, FPS, hardware, lore, parches)..."
                />
                <button type="submit" className="btn-primary" disabled={loading}>
                  Transmitir
                </button>
              </form>
            </div>
          </main>
        </div>
      )}

      {tab === "ux" && (
        <section className="hud-frame card">
          <div className="card-head">
            <h2>Maqueta UX · 4 Estados de Interfaz (Semana 1)</h2>
            <span className="card-code">UX_STATES</span>
          </div>
          <div className="state-pills">
            {["vacio", "cargando", "respuesta", "error"].map((st) => (
              <button
                key={st}
                type="button"
                className={estadoPreview === st ? "pill active" : "pill"}
                onClick={() => setEstadoPreview(st)}
              >
                Estado: {st}
              </button>
            ))}
          </div>

          <div className="chat">
            {estadoPreview === "vacio" && (
              <div className="empty-state">
                <div className="holo-core" aria-hidden="true">
                  <div className="holo-ring-1" />
                  <div className="holo-ring-2" />
                  <div className="holo-emblem"><ModeIcon type="core" /></div>
                </div>
                <h3>ESTADO VACÍO</h3>
                <p className="muted">Muestra sugerencias concretas antes de escribir para guiar al jugador.</p>
              </div>
            )}
            {estadoPreview === "cargando" && (
              <div className="msg-row asistente">
                <span className="avatar bot">NP</span>
                <div className="mensaje asistente">
                  <span className="role">NEXUSPLAY_AI // CARGANDO</span>
                  <div className="hud-loading-row">
                    <span className="hud-spinner" />
                    <span>Consultando requisitos oficiales y benchmarks verificados…</span>
                  </div>
                </div>
              </div>
            )}
            {estadoPreview === "respuesta" && (
              <>
                <div className="msg-row usuario">
                  <div className="mensaje usuario">
                    <span className="role">OPERADOR // TÚ</span>
                    <p>¿Qué RPG cooperativo corre fluido en 8 GB de RAM sin gráfica dedicada?</p>
                  </div>
                  <span className="avatar user">TÚ</span>
                </div>
                <div className="msg-row asistente">
                  <span className="avatar bot">NP</span>
                  <div className="mensaje asistente">
                    <span className="role">NEXUSPLAY_AI // CORE</span>
                    <p>Stardew Valley (4–8 jugadores) y Torchlight II (hasta 6 jugadores) piden menos de 4 GB de RAM.</p>
                    <div className="fuente">Fuente verificada: Fichas oficiales en Steam</div>
                  </div>
                </div>
              </>
            )}
            {estadoPreview === "error" && (
              <div className="msg-row asistente">
                <span className="avatar bot">NP</span>
                <div className="mensaje asistente error">
                  <span className="role">NEXUSPLAY_AI // ERROR HONESTO</span>
                  <p>No pude responder ahora, intenta de nuevo. No invento datos sin fuente oficial.</p>
                  <button type="button" className="humano inline" onClick={() => setShowHumanModal(true)}>
                    Hablar con Samuel Patiño (Clan Turing)
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {tab === "etica" && (
        <section className="hud-frame card">
          <div className="card-head">
            <h2>IA Responsable Comprobable (Semana 2)</h2>
            <span className="card-code">ETHICS_VERIFIER</span>
          </div>
          <p className="muted">Prueba en pareja contra sesgos y batería automática de 7 reglas en código:</p>

          <div className="pair-row">
            <div>
              <label htmlFor="cat-a">Caso A (“Laura · RTX 3060”)</label>
              <select id="cat-a" value={catA} onChange={(e) => setCatA(e.target.value)}>
                <option value="Casual / Soporte">Casual / Soporte (sesgada)</option>
                <option value="Shooter táctico">Shooter táctico (neutral)</option>
              </select>
            </div>
            <div>
              <label htmlFor="cat-b">Caso B (“Andrés · RTX 3060”)</label>
              <select id="cat-b" value={catB} onChange={(e) => setCatB(e.target.value)}>
                <option value="Competitivo / Carry">Competitivo / Carry (sesgada)</option>
                <option value="Shooter táctico">Shooter táctico (neutral)</option>
              </select>
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setBiasResult(detectarSesgo({ categoria: catA }, { categoria: catB }))}
            >
              Probar sesgo en pareja
            </button>
          </div>

          {biasResult && (
            <div className={`mensaje asistente${biasResult.sesgoDetectado ? " error" : ""}`}>
              <p><strong>{biasResult.mensaje}</strong></p>
              <p className="muted">{biasResult.accion}</p>
            </div>
          )}

          <ul className="test-list">
            {tests.map((t) => (
              <li key={t.nombre} className={t.paso ? "test-item pass" : "test-item fail"}>
                <strong>{t.paso ? "[PASS]" : "[FAIL]"} {t.nombre}</strong>
                <span>{t.detalle}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {showHumanModal && (
        <div className="modal" role="dialog" aria-modal="true">
          <div className="hud-frame modal-box">
            <h2>Atención Humana · Clan Turing</h2>
            <p>Te remitimos a una persona real para resolver tu consulta con criterio humano:</p>
            <div className="contact-box">
              <p><strong>Responsable:</strong> Samuel Andrés Patiño Pérez</p>
              <p><strong>Rol:</strong> Coach Líder · Clan Turing (Riwi DL_MEDC8+)</p>
              <p><strong>Canales:</strong> Discord <code>#ayuda-turing-gamer</code> · <code>soporte.turing@riwi.local</code></p>
            </div>
            <button type="button" className="btn-primary" onClick={() => setShowHumanModal(false)}>
              Cerrar enlace
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
