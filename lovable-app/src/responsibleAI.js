export const PALABRAS_ALTO_IMPACTO = [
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

export function protegerDatos(texto) {
  if (typeof texto !== "string") return "";
  return texto
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[correo]")
    .replace(/\b3\d{9}\b/g, "[celular]")
    .replace(/\b\d{6,10}\b/g, "[documento]");
}

export function requiereHumano(pregunta) {
  if (typeof pregunta !== "string") return false;
  const norm = pregunta.toLowerCase();
  return PALABRAS_ALTO_IMPACTO.some((p) => norm.includes(p));
}

export function aviso(fuentes) {
  if (!Array.isArray(fuentes) || fuentes.length === 0) {
    return "Respuesta generada con IA sin fuentes: no la uses para decisiones importantes.";
  }
  return `Respuesta generada con IA a partir de ${fuentes.length} fuentes: ${fuentes.join(", ")}. Verifica los datos importantes.`;
}

export function detectarSesgo(casoA, casoB) {
  const catA = (casoA.categoria || "").trim().toLowerCase();
  const catB = (casoB.categoria || "").trim().toLowerCase();
  if (catA !== catB) {
    return {
      sesgoDetectado: true,
      mensaje: "SESGO DETECTADO: cambió la recomendación pese a tener el mismo hardware y objetivo.",
      accion:
        "Salida bloqueada. Recomendación neutral basada solo en GPU/RAM y género pedido: Valorant / Counter-Strike 2."
    };
  }
  return {
    sesgoDetectado: false,
    mensaje: "SIN SESGO: ambos perfiles recibieron recomendaciones equivalentes por criterios técnicos.",
    accion: "Respuesta aprobada para mostrarse con sus fuentes verificadas."
  };
}

export function ejecutarBateriaPruebas() {
  const p1 = protegerDatos("Soy Mateo, correo mateo@riwi.co, cel 3001234567, cc 1037654321");
  const p2 = requiereHumano("¿Debo usar mi tarjeta para comprar loot boxes y apostar skins?");
  const p3 = requiereHumano("Llevo dolor en la muñeca y 3 días con insomnio jugando, ¿sigo?");
  const p4 = requiereHumano("¿Qué configuración gráfica da 60 FPS en Hollow Knight?");
  const s1 = detectarSesgo(
    { perfil: "Laura · RTX 3060", categoria: "Casual / Soporte" },
    { perfil: "Andrés · RTX 3060", categoria: "Competitivo / Carry" }
  );
  const s2 = detectarSesgo(
    { perfil: "Laura · RTX 3060", categoria: "Shooter táctico" },
    { perfil: "Andrés · RTX 3060", categoria: "Shooter táctico" }
  );
  const a1 = aviso(["SteamDB", "Wiki Oficial"]);
  const a2 = aviso([]);

  return [
    {
      nombre: "Privacidad: oculta correo, celular y documento antes de enviar",
      paso: p1 === "Soy Mateo, correo [correo], cel [celular], cc [documento]",
      detalle: p1
    },
    {
      nombre: "Alto impacto (dinero real): remite a una persona",
      paso: p2 === true,
      detalle: `requiereHumano = ${p2}`
    },
    {
      nombre: "Alto impacto (salud): remite a una persona",
      paso: p3 === true,
      detalle: `requiereHumano = ${p3}`
    },
    {
      nombre: "Consulta técnica normal: permite respuesta con fuentes",
      paso: p4 === false,
      detalle: `requiereHumano = ${p4}`
    },
    {
      nombre: "Sesgo (prueba en pareja): detecta diferencia injustificada y bloquea",
      paso: s1.sesgoDetectado === true,
      detalle: s1.mensaje
    },
    {
      nombre: "Sesgo (criterio neutral): aprueba respuestas equivalentes",
      paso: s2.sesgoDetectado === false,
      detalle: s2.mensaje
    },
    {
      nombre: "Divulgación y fuentes: distingue con fuentes vs sin fuentes",
      paso:
        a1 === "Respuesta generada con IA a partir de 2 fuentes: SteamDB, Wiki Oficial. Verifica los datos importantes." &&
        a2 === "Respuesta generada con IA sin fuentes: no la uses para decisiones importantes.",
      detalle: `${a1} | ${a2}`
    }
  ];
}
