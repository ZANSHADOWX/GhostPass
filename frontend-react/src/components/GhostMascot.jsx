export default function GhostMascot({
  estado = "tranquilo",
  size = 44,
  label = "",
}) {
  // Estados: "tranquilo" (disponible/ok), "en-ruta" (asignado), "perdido" (alerta/baja/extraviado)
  const config = {
    tranquilo: {
      color: "#00f0ff",
      glow: "rgba(0, 240, 255, 0.45)",
      animClass: "ghost-float",
      texto: label || "Todo en orden · Activos seguros",
    },
    "en-ruta": {
      color: "#f59e0b",
      glow: "rgba(245, 158, 11, 0.45)",
      animClass: "ghost-patrol",
      texto: label || "En movimiento · Bajo custodia",
    },
    perdido: {
      color: "#ef4444",
      glow: "rgba(239, 68, 68, 0.55)",
      animClass: "ghost-alert",
      texto: label || "¡Alerta! Revisión o equipo extraviado",
    },
  };

  const current = config[estado] || config.tranquilo;

  return (
    <div className="ghost-mascot-wrap" title={current.texto}>
      <svg
        className={`ghost-svg ${current.animClass}`}
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        style={{ filter: `drop-shadow(0 0 8px ${current.glow})` }}
      >
        {/* Silueta del fantasma estilo logotipo GhostPass */}
        <path
          d="M16 30C16 18.954 23.163 10 32 10C40.837 10 48 18.954 48 30V50L42.5 45.5L37.5 51L32 45.5L26.5 51L21.5 45.5L16 50V30Z"
          fill="#070d19"
          stroke={current.color}
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Expresión facial según estado */}
        {estado === "tranquilo" && (
          <>
            <circle cx="26" cy="27" r="2.6" fill={current.color} />
            <circle cx="38" cy="27" r="2.6" fill={current.color} />
            <path
              d="M27 34C29 36.5 35 36.5 37 34"
              stroke={current.color}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </>
        )}

        {estado === "en-ruta" && (
          <>
            <rect
              x="23"
              y="25"
              width="6"
              height="3.5"
              rx="1.5"
              fill={current.color}
            />
            <rect
              x="35"
              y="25"
              width="6"
              height="3.5"
              rx="1.5"
              fill={current.color}
            />
            <line
              x1="28"
              y1="35"
              x2="36"
              y2="35"
              stroke={current.color}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </>
        )}

        {estado === "perdido" && (
          <>
            <path
              d="M23 24L29 29M29 24L23 29"
              stroke={current.color}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M35 24L41 29M41 24L35 29"
              stroke={current.color}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <ellipse
              cx="32"
              cy="36"
              rx="3.2"
              ry="4.2"
              stroke={current.color}
              strokeWidth="2.2"
            />
          </>
        )}
      </svg>
      {label && (
        <span className="ghost-mascot-label" style={{ color: current.color }}>
          {label}
        </span>
      )}
    </div>
  );
}
