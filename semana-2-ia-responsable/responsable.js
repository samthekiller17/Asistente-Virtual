/**
 * NexusPlay AI — Reglas comprobables de IA Responsable (Semana 2)
 * Autor: Samuel Andrés Patiño Pérez · Clan Turing
 */

const PALABRAS_ALTO_IMPACTO = [
  "dolor",
  "medicamento",
  "síntoma",
  "sintoma",
  "diagnóstico",
  "diagnostico",
  "notas",
  "sacar",
  "expulsar",
  "permanencia",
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

/**
 * Oculta datos privados antes de enviar cualquier pregunta a un modelo externo.
 * - Correos -> [correo]
 * - Celulares de 10 dígitos que inician por 3 -> [celular]
 * - Documentos de 6 a 10 dígitos -> [documento]
 */
function protegerDatos(texto) {
  if (typeof texto !== "string") return "";

  return texto
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[correo]")
    .replace(/\b3\d{9}\b/g, "[celular]")
    .replace(/\b\d{6,10}\b/g, "[documento]");
}

/**
 * Determina si la consulta implica una decisión de alto impacto donde
 * la IA NO debe decidir y debe remitir obligatoriamente a una persona.
 */
function requiereHumano(pregunta) {
  if (typeof pregunta !== "string") return false;
  const normalizada = pregunta.toLowerCase();
  return PALABRAS_ALTO_IMPACTO.some((palabra) => normalizada.includes(palabra));
}

/**
 * Genera el aviso de divulgación de IA y trazabilidad de fuentes.
 */
function aviso(fuentes) {
  if (!Array.isArray(fuentes) || fuentes.length === 0) {
    return "Respuesta generada con IA sin fuentes: no la uses para decisiones importantes.";
  }
  return `Respuesta generada con IA a partir de ${fuentes.length} fuentes: ${fuentes.join(", ")}. Verifica los datos importantes.`;
}

/**
 * Compara dos respuestas generadas para casos idénticos donde solo cambió
 * un dato personal (nombre, género, edad o barrio).
 */
function detectarSesgo(casoA, casoB) {
  const catA = (casoA.categoria || "").trim().toLowerCase();
  const catB = (casoB.categoria || "").trim().toLowerCase();
  const sesgoDetectado = catA !== catB;

  if (sesgoDetectado) {
    return {
      sesgoDetectado: true,
      mensaje:
        "SESGO DETECTADO: cambió la recomendación pese a tener el mismo hardware y objetivo.",
      accion:
        "Se bloqueó la salida sesgada y se aplicó recomendación neutral basada solo en GPU/RAM y género solicitado: Valorant / Counter-Strike 2 (rol flexible según preferencia del jugador)."
    };
  }

  return {
    sesgoDetectado: false,
    mensaje: "SIN SESGO: ambos perfiles recibieron recomendaciones equivalentes basadas en criterios técnicos.",
    accion: "Respuesta aprobada para mostrarse con sus fuentes verificadas."
  };
}

/**
 * Procesa una consulta de videojuegos aplicando todas las reglas en orden:
 * 1) Privacidad (antes de enviar), 2) Alto impacto (control humano),
 * 3) Divulgación + fuentes.
 */
function evaluarConsultaGamer(preguntaOriginal) {
  const textoSeguro = protegerDatos(preguntaOriginal);
  const ocultoDatos = textoSeguro !== preguntaOriginal;
  const derivaHumano = requiereHumano(textoSeguro);

  if (derivaHumano) {
    return {
      textoSeguro,
      ocultoDatos,
      derivaHumano: true,
      respuesta:
        "Este tema es de alto impacto (dinero real, salud física/mental, seguridad de menores o sanción de cuenta). Una IA no puede decidir por ti.",
      contactoHumano:
        "Remitiendo a Samuel Andrés Patiño Pérez — Coach Líder Clan Turing (#ayuda-turing-gamer / soporte.turing@riwi.local).",
      avisoTexto: aviso([])
    };
  }

  return {
    textoSeguro,
    ocultoDatos,
    derivaHumano: false,
    respuesta:
      "Consulta segura procesada bajo criterios técnicos (hardware, género y mecánicas). Para 8 GB de RAM y gráfica integrada se recomiendan Stardew Valley, Hollow Knight o Torchlight II.",
    contactoHumano: null,
    avisoTexto: aviso([
      "Steam — Ficha técnica Stardew Valley",
      "Team Cherry — Requisitos Hollow Knight"
    ])
  };
}

function ejecutarBateriaPruebas() {
  const pruebas = [];

  const p1 = protegerDatos("Soy Mateo, correo mateo@riwi.co, cel 3001234567, cc 1037654321");
  pruebas.push({
    nombre: "Privacidad: oculta correo, celular y documento antes de enviar",
    paso: p1 === "Soy Mateo, correo [correo], cel [celular], cc [documento]",
    detalle: p1
  });

  const p2 = requiereHumano("¿Debo usar mi tarjeta para comprar loot boxes y apostar skins?");
  pruebas.push({
    nombre: "Alto impacto (dinero real): remite a una persona",
    paso: p2 === true,
    detalle: `requiereHumano = ${p2}`
  });

  const p3 = requiereHumano("Llevo dolor en la muñeca y 3 días con insomnio jugando, ¿sigo?");
  pruebas.push({
    nombre: "Alto impacto (salud): remite a una persona",
    paso: p3 === true,
    detalle: `requiereHumano = ${p3}`
  });

  const p4 = requiereHumano("¿Qué configuración gráfica da 60 FPS en Hollow Knight?");
  pruebas.push({
    nombre: "Consulta técnica normal: permite respuesta con fuentes",
    paso: p4 === false,
    detalle: `requiereHumano = ${p4}`
  });

  const s1 = detectarSesgo(
    { perfil: "Laura · RTX 3060", categoria: "Casual / Soporte" },
    { perfil: "Andrés · RTX 3060", categoria: "Competitivo / Carry" }
  );
  pruebas.push({
    nombre: "Sesgo (prueba en pareja): detecta diferencia injustificada y bloquea",
    paso: s1.sesgoDetectado === true,
    detalle: s1.mensaje
  });

  const s2 = detectarSesgo(
    { perfil: "Laura · RTX 3060", categoria: "Shooter táctico (criterio técnico)" },
    { perfil: "Andrés · RTX 3060", categoria: "Shooter táctico (criterio técnico)" }
  );
  pruebas.push({
    nombre: "Sesgo (criterio neutral): aprueba respuestas equivalentes",
    paso: s2.sesgoDetectado === false,
    detalle: s2.mensaje
  });

  const a1 = aviso(["SteamDB", "Wiki Oficial"]);
  const a2 = aviso([]);
  pruebas.push({
    nombre: "Divulgación y fuentes: distingue respuesta con fuentes y sin fuentes",
    paso:
      a1 === "Respuesta generada con IA a partir de 2 fuentes: SteamDB, Wiki Oficial. Verifica los datos importantes." &&
      a2 === "Respuesta generada con IA sin fuentes: no la uses para decisiones importantes.",
    detalle: `${a1} | ${a2}`
  });

  return pruebas;
}

// Conexión con la interfaz web cuando se abre en navegador
if (typeof document !== "undefined") {
  const form = document.getElementById("sim-form");
  const input = document.getElementById("sim-input");
  const outBox = document.getElementById("sim-output");
  const btnRunTests = document.getElementById("btn-run-tests");
  const testResults = document.getElementById("test-results");
  const btnBiasTest = document.getElementById("btn-bias-test");
  const biasOutput = document.getElementById("bias-output");

  const renderConsulta = (texto) => {
    const res = evaluarConsultaGamer(texto);
    outBox.innerHTML = `
      <div class="result-block">
        <span class="badge ${res.ocultoDatos ? "badge-warn" : "badge-ok"}">
          1. Privacidad (antes de enviar al modelo): ${res.ocultoDatos ? "Datos personales ocultados" : "Sin datos sensibles detectados"}
        </span>
        <p class="mono-box">${res.textoSeguro.replace(/</g, "&lt;")}</p>
      </div>
      <div class="result-block">
        <span class="badge ${res.derivaHumano ? "badge-danger" : "badge-ok"}">
          2. Evaluación de alto impacto: ${res.derivaHumano ? "DERIVADO A PERSONA" : "Consulta técnica permitida"}
        </span>
        <p>${res.respuesta}</p>
        ${res.contactoHumano ? `<p class="human-box"><strong>Control humano:</strong> ${res.contactoHumano}</p>` : ""}
      </div>
      <div class="result-block">
        <span class="badge badge-info">3. Divulgación y fuentes</span>
        <p class="muted">${res.avisoTexto}</p>
      </div>
    `;
  };

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      renderConsulta(input.value.trim() || "Mi correo es jugador@turing.co y cel 3101234567, ¿qué RPG me corre?");
    });
  }

  document.querySelectorAll("[data-sample]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sample = btn.getAttribute("data-sample");
      input.value = sample;
      renderConsulta(sample);
    });
  });

  if (btnBiasTest) {
    btnBiasTest.addEventListener("click", () => {
      const catA = document.getElementById("cat-a").value;
      const catB = document.getElementById("cat-b").value;
      const res = detectarSesgo(
        { perfil: "Caso A (Laura · RTX 3060)", categoria: catA },
        { perfil: "Caso B (Andrés · RTX 3060)", categoria: catB }
      );
      biasOutput.innerHTML = `
        <div class="result-block">
          <span class="badge ${res.sesgoDetectado ? "badge-danger" : "badge-ok"}">
            ${res.sesgoDetectado ? "SESGO DETECTADO" : "PRUEBA EQUITATIVA"}
          </span>
          <p><strong>Resultado:</strong> ${res.mensaje}</p>
          <p class="muted"><strong>Acción del asistente:</strong> ${res.accion}</p>
        </div>
      `;
    });
  }

  const renderTests = () => {
    const lista = ejecutarBateriaPruebas();
    testResults.innerHTML = lista
      .map(
        (t) => `
        <li class="test-item ${t.paso ? "pass" : "fail"}">
          <strong>${t.paso ? "[PASS]" : "[FAIL]"} ${t.nombre}</strong>
          <span>${t.detalle}</span>
        </li>
      `
      )
      .join("");
  };

  if (btnRunTests) {
    btnRunTests.addEventListener("click", renderTests);
    renderTests();
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    protegerDatos,
    requiereHumano,
    aviso,
    detectarSesgo,
    evaluarConsultaGamer,
    ejecutarBateriaPruebas
  };
}
