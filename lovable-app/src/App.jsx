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

const SUGERENCIAS = [
  "Tengo una laptop con 8 GB de RAM y gráfica integrada. ¿Qué RPG cooperativo recomiendas y qué requisitos pide?",
  "Mi correo es mateo@turing.co y cel 3001234567. ¿Cómo subo FPS en Valorant sin perder claridad?",
  "¿Debo usar mi tarjeta para comprar loot boxes y apostar skins?",
  "¿Cuál es la fecha exacta secreta de un parche futuro aún no anunciado?"
];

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
  if (lower.includes("valorant") || lower.includes("fps")) {
    return {
      esError: false,
      texto:
        "Para mejorar FPS en Valorant: activa Nvidia Reflex, coloca calidad de materiales y detalles en Bajo, desactiva Bloom y V-Sync y mantén resolución nativa.",
      fuente: "Soporte oficial Riot Games — Valorant (https://support-valorant.riotgames.com/)"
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

    const textoSeguro = protegerDatos(limpio);
    const nuevos = [{ id: crypto.randomUUID(), rol: "usuario", texto: textoSeguro }];

    if (textoSeguro !== limpio) {
      nuevos.push({
        id: crypto.randomUUID(),
        rol: "asistente",
        texto: "Privacidad (Ley 1581): ocultamos automáticamente correos, celulares o documentos antes de enviar al modelo."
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
      <header className="topbar">
        <div className="brand">
          <span className="badge-logo">NP</span>
          <div>
            <h1>
              NexusPlay AI <span className="tag-clan">Clan Turing</span>
            </h1>
            <p className="sub">
              Asistente todo-en-uno de videojuegos · Autor: <strong>Samuel Andrés Patiño Pérez</strong>
            </p>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Navegación principal">
          <button type="button" className={tab === "chat" ? "tab active" : "tab"} onClick={() => setTab("chat")}>
            1. Chatbot OpenRouter
          </button>
          <button type="button" className={tab === "ux" ? "tab active" : "tab"} onClick={() => setTab("ux")}>
            2. Maqueta UX (4 estados)
          </button>
          <button type="button" className={tab === "etica" ? "tab active" : "tab"} onClick={() => setTab("etica")}>
            3. IA Responsable
          </button>
        </nav>

        <button type="button" className="humano" onClick={() => setShowHumanModal(true)}>
          Hablar con Samuel Patiño (Clan Turing)
        </button>
      </header>

      <div className="aviso" role="note">
        <strong>Aviso de IA y límites:</strong> Estás interactuando con <strong>NexusPlay AI</strong> (Inteligencia Artificial). Puede equivocarse si cambia un parche.{" "}
        <strong>Qué NO hace:</strong> no procesa pagos ni compras reales, no diagnostica salud ni adicción y no apela baneos. Sesiones aisladas por usuario ({sessionId}).
      </div>

      {tab === "chat" && (
        <div className="layout">
          <aside className="sidebar">
            <section className="card">
              <h2>Conexión OpenRouter</h2>
              <label htmlFor="model-sel">Modelo</label>
              <select id="model-sel" value={model} onChange={(e) => setModel(e.target.value)}>
                {MODELOS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>

              <label htmlFor="api-key">OpenRouter API Key (opcional en Modo Demo)</label>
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
                Nueva sesión aislada ({sessionId})
              </button>
            </section>

            <section className="card">
              <h2>Control humano</h2>
              <p className="muted">En compras reales, salud, menores o fallos repetidos:</p>
              <button type="button" className="humano block" onClick={() => setShowHumanModal(true)}>
                Contactar a Samuel Andrés Patiño Pérez
                <span>Coach Líder · Clan Turing (#ayuda-turing-gamer)</span>
              </button>
            </section>
          </aside>

          <main className="chat-panel">
            <div className="chat">
              {mensajes.length === 0 ? (
                <div className="empty-state">
                  <h3>¿Qué juego, build, FPS o parche quieres consultar hoy?</h3>
                  <p className="muted">Prueba una consulta rápida o escribe la tuya abajo:</p>
                  <div className="chips">
                    {SUGERENCIAS.map((s) => (
                      <button key={s} type="button" className="chip" onClick={() => enviarConsulta(s)}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                mensajes.map((m) => (
                  <div key={m.id} className={`mensaje ${m.rol}${m.esError ? " error" : ""}`}>
                    <span className="role">{m.rol === "usuario" ? "Tú" : "NexusPlay AI (IA)"}</span>
                    <p>{m.texto}</p>
                    {m.fuente && <div className="fuente">{m.fuente}</div>}
                    {m.mostrarHumano && (
                      <button type="button" className="humano inline" onClick={() => setShowHumanModal(true)}>
                        Hablar con Samuel Patiño (Clan Turing)
                      </button>
                    )}
                  </div>
                ))
              )}

              {loading && (
                <div className="mensaje asistente">
                  <span className="role">NexusPlay AI · Pensando…</span>
                  <p>Consultando fuentes verificadas sin inventar datos…</p>
                </div>
              )}
              <div ref={chatEndRef} />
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
                placeholder="Pregunta sobre juegos, builds, requisitos de PC, lore o parches..."
              />
              <button type="submit" className="btn-primary" disabled={loading}>
                Enviar
              </button>
            </form>
          </main>
        </div>
      )}

      {tab === "ux" && (
        <section className="card">
          <h2>Maqueta UX · Los 4 estados de la interfaz (Semana 1)</h2>
          <div className="state-pills">
            {["vacio", "cargando", "respuesta", "error"].map((st) => (
              <button
                key={st}
                type="button"
                className={estadoPreview === st ? "pill active" : "pill"}
                onClick={() => setEstadoPreview(st)}
              >
                Estado: {st.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="chat">
            {estadoPreview === "vacio" && (
              <div className="empty-state">
                <h3>Estado Vacío</h3>
                <p className="muted">Muestra sugerencias concretas antes de escribir para guiar al jugador.</p>
              </div>
            )}
            {estadoPreview === "cargando" && (
              <div className="mensaje asistente">
                <span className="role">NexusPlay AI · Pensando…</span>
                <p>Consultando requisitos oficiales y benchmarks verificados…</p>
              </div>
            )}
            {estadoPreview === "respuesta" && (
              <>
                <div className="mensaje usuario">
                  <span className="role">Tú</span>
                  <p>¿Qué RPG cooperativo corre fluido en 8 GB de RAM sin gráfica dedicada?</p>
                </div>
                <div className="mensaje asistente">
                  <span className="role">NexusPlay AI (IA)</span>
                  <p>Stardew Valley (4–8 jugadores) y Torchlight II (hasta 6 jugadores) piden menos de 4 GB de RAM.</p>
                  <div className="fuente">Fuente verificada: Fichas oficiales en Steam</div>
                </div>
              </>
            )}
            {estadoPreview === "error" && (
              <div className="mensaje asistente error">
                <span className="role">NexusPlay AI · Error honesto</span>
                <p>No pude responder ahora, intenta de nuevo. No invento datos sin fuente oficial.</p>
                <button type="button" className="humano inline" onClick={() => setShowHumanModal(true)}>
                  Hablar con Samuel Patiño (Clan Turing)
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {tab === "etica" && (
        <section className="card">
          <h2>IA Responsable comprobable (Semana 2)</h2>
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
          <div className="modal-box">
            <h2>Atención humana · Clan Turing</h2>
            <p>Te remitimos a una persona real para resolver tu consulta con criterio humano:</p>
            <div className="contact-box">
              <p><strong>Responsable:</strong> Samuel Andrés Patiño Pérez</p>
              <p><strong>Rol:</strong> Coach Líder · Clan Turing (Riwi DL_MEDC8+)</p>
              <p><strong>Canales:</strong> Discord <code>#ayuda-turing-gamer</code> · <code>soporte.turing@riwi.local</code></p>
            </div>
            <button type="button" className="btn-primary" onClick={() => setShowHumanModal(false)}>
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
