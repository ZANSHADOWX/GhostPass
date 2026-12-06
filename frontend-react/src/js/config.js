export const CONFIG = {
  API_URL: import.meta.env.VITE_API_URL || "http://localhost:4000/api",
  KEYS: {
    LICENSE: "ghostpass_licencia",
    SESSION: "ghostpass_sesion_admin",
    APPEARANCE: "ghostpass_apariencia",
    PERMISSIONS: "ghostpass_permisos_hw",
  },
  APP_INFO: {
    nombre: "GhostPass SaaS",
    version: "1.0.0",
    organizacion: "GhostPass Technologies",
    descripcion:
      "Plataforma multi-tenant para control de activos, personal, evidencias y trazabilidad QR.",
    equipo: [
      "Arquitectura Full-Stack & Base de Datos",
      "Seguridad, Licenciamiento y Auditoría",
      "Diseño de Experiencia y Movilidad",
    ],
  },
};
