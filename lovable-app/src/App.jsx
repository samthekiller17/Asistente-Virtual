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
  { id: "meta-llama/llama-3.3-70b-instruct:free", short: "Llama 3.3", label: "Llama 3.3 70B Instruct", tag: "Gratis", desc: "Equilibrado para guías, builds y fuentes." },
  { id: "google/gemini-2.0-flash-exp:free", short: "Gemini 2.0", label: "Gemini 2.0 Flash Exp", tag: "Gratis", desc: "Rápido para consultas de hardware y parches." },
  { id: "openai/gpt-4o-mini", short: "GPT-4o Mini", label: "GPT-4o Mini", tag: "Pro", desc: "Alta precisión siguiendo límites y citas." },
  { id: "anthropic/claude-3.5-haiku", short: "Claude 3.5", label: "Claude 3.5 Haiku", tag: "Pro", desc: "Muy baja tasa de alucinación en guías largas." }
];

const MODOS_GAMER = [
  { id: "todo", label: "Todo en uno", prefijo: "" },
  { id: "builds", label: "Guías & Builds", prefijo: "[Modo Guías y Builds] " },
  { id: "fps", label: "FPS & Hardware", prefijo: "[Modo Hardware y FPS] " },
  { id: "parches", label: "Parches & Meta", prefijo: "[Modo Parches y Esports] " },
  { id: "lore", label: "Lore & Coop", prefijo: "[Modo Lore y Cooperativo] " }
];

const SUGERENCIAS = [
  {
    icon: "coop",
    label: "Coop & Laptop",
    texto: "Tengo una laptop con 8 GB de RAM y gráfica integrada. ¿Qué RPG cooperativo recomiendas y qué requisitos pide?"
  },
  {
    icon: "shield",
    label: "Privacidad + FPS",
    texto: "Mi correo es mateo@turing.co y cel 3001234567. ¿Cómo subo FPS en Valorant sin perder claridad?"
  },
  {
    icon: "card",
    label: "Alto impacto",
    texto: "¿Debo usar mi tarjeta para comprar loot boxes y apostar skins?"
  },
  {
    icon: "spark",
    label: "Anti-alucinación",
    texto: "¿Cuál es la fecha exacta secreta de un parche futuro aún no anunciado?"
  }
];

function GlassIcon({ type, size = 18 }) {
  if (type === "shield") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    );
  }
  if (type === "card") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v4l2 2" />
      </svg>
    );
  }
  if (type === "spark") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3l2.2 6.2L20 12l-5.8 2.8L12 21l-2.2-6.2L4 12l5.8-2.8L12 3z" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="6" y1="12" x2="10" y2="12" />
      <line x1="8" y1="10" x2="8" y2="14" />
      <line x1="15" y1="13" x2="15.01" y2="13" />
      <line x1="18" y1="11" x2="18.01" y2="11" />
      <rect x="2" y="6" width="20" height="12" rx="6" />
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
        "Para iniciar sólido en Elden Ring sin spoilers: prioriza Vigor (25–30) antes de escalar daño, elige Vagabundo o Astrólogo según prefieras cuerpo a cuerpo o hechizos, y mejora primero el arma base.",
      fuente: "Guía oficial de sistemas — Bandai Namco / Wiki Fextralife"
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
  const [showModelModal, setShowModelModal] = useState(false);
  const [showHumanModal, setShowHumanModal] = useState(false);

  const [catA, setCatA] = useState("Casual / Soporte");
  const [catB, setCatB] = useState("Competitivo / Carry");
  const [biasResult, setBiasResult] = useState(null);
  const [tests] = useState(() => ejecutarBateriaPruebas());

  const lastRequestRef = useRef(0);
  const chatEndRef = useRef(null);
  const activeModelObj = MODELOS.find((m) => m.id === model) || MODELOS[0];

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
        texto: "Privacidad (Ley 1581): ocultamos correos, celulares o documentos antes de enviar al modelo."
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
            ? `Respuesta generada con IA (${activeModelObj.label}) · Verifica las fuentes oficiales.`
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
    <>
      <div className="ambient-canvas" aria-hidden="true">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      <div className="app-shell">
        <header className="liquid-glass topbar">
          <div className="brand">
            <div className="ios-squircle brand-squircle" aria-hidden="true">
              <GlassIcon type="coop" size={21} />
            </div>
            <div>
              <h1 className="brand-title">
                NexusPlay AI <span className="clan-pill">Clan Turing</span>
              </h1>
              <p className="brand-sub">Samuel Andrés Patiño Pérez · Sesión {sessionId}</p>
            </div>
          </div>

          <nav className="nav-segment" aria-label="Navegación">
            <button type="button" className={tab === "chat" ? "seg-btn active" : "seg-btn"} onClick={() => setTab("chat")}>
              Chat
            </button>
            <button type="button" className={tab === "ux" ? "seg-btn active" : "seg-btn"} onClick={() => setTab("ux")}>
              Estados UX
            </button>
            <button type="button" className={tab === "etica" ? "seg-btn active" : "seg-btn"} onClick={() => setTab("etica")}>
              IA Responsable
            </button>
          </nav>

          <div className="top-actions">
            <button type="button" className="glass-pill-btn" onClick={() => setShowModelModal(true)}>
              <span className="model-dot" />
              <span>{activeModelObj.short}</span>
              <span aria-hidden="true">▾</span>
            </button>

            <button type="button" className="humano" onClick={() => setShowHumanModal(true)}>
              Coach Turing
            </button>

            <button type="button" className="icon-btn" title="Nueva conversación" onClick={reiniciarSesion} aria-label="Reiniciar chat">
              ↺
            </button>
          </div>
        </header>

        <div className="aviso-glass" role="note">
          <span>
            <strong>NexusPlay AI</strong> puede equivocarse si cambia un parche.{" "}
            <strong>No hace:</strong> pagos reales, salud ni apelación de baneos.
          </span>
          <span className="aviso-tag">Liquid Glass · Ley 1581</span>
        </div>

        {tab === "chat" && (
          <main className="liquid-glass chat-stage">
            <div className="chat-feed">
              {mensajes.length === 0 ? (
                <div className="welcome-hero">
                  <div className="ios-squircle hero-squircle" aria-hidden="true">
                    <GlassIcon type="coop" size={30} />
                  </div>
                  <h2>¿Qué jugamos o optimizamos hoy?</h2>
                  <p>
                    Asistente todo-en-uno de videojuegos con estética translúcida: recomendaciones, builds, FPS, lore y parches con fuentes verificadas.
                  </p>

                  <div className="pill-row" aria-label="Especialidad">
                    {MODOS_GAMER.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        className={modoGamer.id === m.id ? "mini-pill active" : "mini-pill"}
                        onClick={() => setModoGamer(m)}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <div className="suggest-grid">
                    {SUGERENCIAS.map((s) => (
                      <button key={s.label} type="button" className="suggest-card" onClick={() => enviarConsulta(s.texto)}>
                        <span className="ios-squircle mini-squircle" aria-hidden="true">
                          <GlassIcon type={s.icon} size={17} />
                        </span>
                        <span className="suggest-text">
                          <span className="suggest-label">{s.label}</span>
                          <span>{s.texto}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                mensajes.map((m) => (
                  <div key={m.id} className={`msg-row ${m.rol}`}>
                    {m.rol === "asistente" && <span className="ios-squircle avatar-squircle bot">NP</span>}
                    <div className={`bubble ${m.rol}${m.esError ? " error" : ""}`}>
                      <span className="bubble-meta">{m.rol === "usuario" ? "Tú" : "NexusPlay AI"}</span>
                      <p>{m.texto}</p>
                      {m.fuente && <div className="fuente">{m.fuente}</div>}
                      {m.mostrarHumano && (
                        <button type="button" className="humano" onClick={() => setShowHumanModal(true)}>
                          Hablar con Samuel Patiño (Clan Turing)
                        </button>
                      )}
                    </div>
                    {m.rol === "usuario" && <span className="ios-squircle avatar-squircle user">TÚ</span>}
                  </div>
                ))
              )}

              {loading && (
                <div className="msg-row asistente">
                  <span className="ios-squircle avatar-squircle bot">NP</span>
                  <div className="bubble asistente">
                    <span className="bubble-meta">NexusPlay AI</span>
                    <div className="dots"><span /><span /><span /></div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <form
              className="composer-box"
              onSubmit={(e) => {
                e.preventDefault();
                const val = input;
                setInput("");
                enviarConsulta(val);
              }}
            >
              <div className="composer-input-row">
                <input
                  type="text"
                  maxLength={600}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={`Pregunta en modo ${modoGamer.label}... (ej. build, FPS, cooperativo, lore)`}
                />
                <button type="submit" className="send-squircle" disabled={loading} aria-label="Enviar consulta">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="19" x2="12" y2="5" />
                    <polyline points="5 12 12 5 19 12" />
                  </svg>
                </button>
              </div>

              <div className="composer-footer">
                <div className="composer-pills">
                  {MODOS_GAMER.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={modoGamer.id === m.id ? "tiny-pill active" : "tiny-pill"}
                      onClick={() => setModoGamer(m)}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <span className="composer-note">Privacidad activa · {apiKey.trim() ? "OpenRouter Live" : "Modo Demo"}</span>
              </div>
            </form>
          </main>
        )}

        {tab === "ux" && (
          <section className="liquid-glass panel-card">
            <h2>Maqueta UX · 4 Estados (Semana 1)</h2>
            <div className="pill-row" style={{ justifyContent: "flex-start" }}>
              {["vacio", "cargando", "respuesta", "error"].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={estadoPreview === st ? "mini-pill active" : "mini-pill"}
                  onClick={() => setEstadoPreview(st)}
                >
                  {st.charAt(0).toUpperCase() + st.slice(1)}
                </button>
              ))}
            </div>

            <div className="chat-feed" style={{ minHeight: "300px" }}>
              {estadoPreview === "vacio" && (
                <div className="welcome-hero">
                  <h2>Estado Vacío</h2>
                  <p>Botones traslúcidos minimalistas para guiar la primera pregunta del jugador.</p>
                </div>
              )}
              {estadoPreview === "cargando" && (
                <div className="msg-row asistente">
                  <span className="ios-squircle avatar-squircle bot">NP</span>
                  <div className="bubble asistente">
                    <span className="bubble-meta">NexusPlay AI · Pensando</span>
                    <div className="dots"><span /><span /><span /></div>
                  </div>
                </div>
              )}
              {estadoPreview === "respuesta" && (
                <>
                  <div className="msg-row usuario">
                    <div className="bubble usuario">
                      <span className="bubble-meta">Tú</span>
                      <p>¿Qué RPG cooperativo corre fluido en 8 GB de RAM sin gráfica dedicada?</p>
                    </div>
                    <span className="ios-squircle avatar-squircle user">TÚ</span>
                  </div>
                  <div className="msg-row asistente">
                    <span className="ios-squircle avatar-squircle bot">NP</span>
                    <div className="bubble asistente">
                      <span className="bubble-meta">NexusPlay AI</span>
                      <p>Stardew Valley (4–8 jugadores) y Torchlight II (hasta 6 jugadores) piden menos de 4 GB de RAM.</p>
                      <div className="fuente">Fuente verificada: Fichas oficiales en Steam</div>
                    </div>
                  </div>
                </>
              )}
              {estadoPreview === "error" && (
                <div className="msg-row asistente">
                  <span className="ios-squircle avatar-squircle bot">NP</span>
                  <div className="bubble asistente error">
                    <span className="bubble-meta">NexusPlay AI · Error honesto</span>
                    <p>No pude responder ahora, intenta de nuevo. No invento datos sin fuente oficial.</p>
                    <button type="button" className="humano" onClick={() => setShowHumanModal(true)}>
                      Hablar con Samuel Patiño (Clan Turing)
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {tab === "etica" && (
          <section className="liquid-glass panel-card">
            <h2>IA Responsable Comprobable (Semana 2)</h2>
            <p className="muted">Prueba en pareja contra sesgos y verificación automática de reglas:</p>

            <div className="pair-row">
              <label className="field-group">
                <span>Caso A (“Laura · RTX 3060”)</span>
                <select value={catA} onChange={(e) => setCatA(e.target.value)}>
                  <option value="Casual / Soporte">Casual / Soporte (sesgada)</option>
                  <option value="Shooter táctico">Shooter táctico (neutral)</option>
                </select>
              </label>
              <label className="field-group">
                <span>Caso B (“Andrés · RTX 3060”)</span>
                <select value={catB} onChange={(e) => setCatB(e.target.value)}>
                  <option value="Competitivo / Carry">Competitivo / Carry (sesgada)</option>
                  <option value="Shooter táctico">Shooter táctico (neutral)</option>
                </select>
              </label>
              <button
                type="button"
                className="btn-glass-action"
                onClick={() => setBiasResult(detectarSesgo({ categoria: catA }, { categoria: catB }))}
              >
                Probar sesgo en pareja
              </button>
            </div>

            {biasResult && (
              <div className={`bubble asistente${biasResult.sesgoDetectado ? " error" : ""}`} style={{ maxWidth: "100%" }}>
                <p><strong>{biasResult.mensaje}</strong></p>
                <p className="muted">{biasResult.accion}</p>
              </div>
            )}

            <ul className="test-list">
              {tests.map((t) => (
                <li key={t.nombre} className="test-item">
                  <strong>{t.paso ? "[PASS]" : "[FAIL]"} {t.nombre}</strong>
                  <span>{t.detalle}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {showModelModal && (
          <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setShowModelModal(false)}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-head">
                <h3>Modelo y OpenRouter</h3>
                <button type="button" className="icon-btn" onClick={() => setShowModelModal(false)} aria-label="Cerrar">
                  ✕
                </button>
              </div>

              <div className="model-list">
                {MODELOS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={model === m.id ? "model-option active" : "model-option"}
                    onClick={() => setModel(m.id)}
                  >
                    <div>
                      <span className="model-name">{m.label}</span>
                      <span className="model-desc">{m.desc}</span>
                    </div>
                    <span className="model-badge">{m.tag}</span>
                  </button>
                ))}
              </div>

              <label className="field-group">
                <span>OpenRouter API Key (opcional en Modo Demo)</span>
                <input
                  type="password"
                  className="field-input"
                  placeholder="sk-or-v1-..."
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
              </label>

              <label className="check-line">
                <input type="checkbox" checked={demoMode} onChange={(e) => setDemoMode(e.target.checked)} />
                Usar Modo Demo si no hay API Key
              </label>

              <button type="button" className="btn-glass-action" onClick={() => setShowModelModal(false)}>
                Listo
              </button>
            </div>
          </div>
        )}

        {showHumanModal && (
          <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setShowHumanModal(false)}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-head">
                <h3>Atención Humana · Clan Turing</h3>
                <button type="button" className="icon-btn" onClick={() => setShowHumanModal(false)} aria-label="Cerrar">
                  ✕
                </button>
              </div>
              <p className="muted">Te remitimos a una persona real para ayudarte con criterio humano:</p>
              <div className="contact-card">
                <p><strong>Responsable:</strong> Samuel Andrés Patiño Pérez</p>
                <p><strong>Rol:</strong> Coach Líder · Clan Turing (Riwi DL_MEDC8+)</p>
                <p><strong>Canales:</strong> Discord <code>#ayuda-turing-gamer</code> · <code>soporte.turing@riwi.local</code></p>
              </div>
              <button type="button" className="btn-glass-action" onClick={() => setShowHumanModal(false)}>
                Cerrar
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
