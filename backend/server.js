const express = require("express");
const cors = require("cors");
require("dotenv").config();

const supabase = require("./src/config/db");
const licenciasRoutes = require("./src/routes/licencias.routes");
const authRoutes = require("./src/routes/auth.routes");
const activosRoutes = require("./src/routes/activos.routes");
const asignacionesRoutes = require("./src/routes/asignaciones.routes");
const evidenciasRoutes = require("./src/routes/evidencias.routes");
const incidentesRoutes = require("./src/routes/incidentes.routes");
const mensajesRoutes = require("./src/routes/mensajes.routes");
const auditoriaRoutes = require("./src/routes/auditoria.routes");

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/api/health", async (req, res) => {
  try {
    const { error } = await supabase.from("licencias").select("id").limit(1);
    if (error) throw error;
    res.json({ ok: true, service: "GhostPass API", db: "connected" });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Dashboard KPIs
app.get("/api/dashboard", async (req, res) => {
  try {
    const { licencia_id } = req.query;

    let qTotal = supabase
      .from("activos")
      .select("*", { count: "exact", head: true })
      .neq("estado", "baja");
    if (licencia_id) qTotal = qTotal.eq("licencia_id", licencia_id);
    const { count: total_activos, error: e1 } = await qTotal;
    if (e1) throw e1;

    let qAsig = supabase
      .from("activos")
      .select("*", { count: "exact", head: true })
      .eq("estado", "asignado");
    if (licencia_id) qAsig = qAsig.eq("licencia_id", licencia_id);
    const { count: asignados, error: e2 } = await qAsig;
    if (e2) throw e2;

    let qTrab = supabase
      .from("usuarios")
      .select("*", { count: "exact", head: true })
      .eq("activo", true);
    if (licencia_id) qTrab = qTrab.eq("licencia_id", licencia_id);
    const { count: trabajadores, error: e3 } = await qTrab;
    if (e3) throw e3;

    const { count: incidentes_abiertos, error: e4 } = await supabase
      .from("incidentes")
      .select("*", { count: "exact", head: true })
      .neq("estado", "resuelto");
    if (e4) throw e4;

    res.json({
      ok: true,
      total_activos: Number(total_activos || 0),
      asignados: Number(asignados || 0),
      trabajadores: Number(trabajadores || 0),
      incidentes_abiertos: Number(incidentes_abiertos || 0),
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Rutas de módulos
app.use("/api/licencias", licenciasRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/activos", activosRoutes);
app.use("/api/asignaciones", asignacionesRoutes);
app.use("/api/evidencias", evidenciasRoutes);
app.use("/api/incidentes", incidentesRoutes);
app.use("/api/mensajes", mensajesRoutes);
app.use("/api/auditoria", auditoriaRoutes);

// 404 para rutas inexistentes
app.use((req, res) => {
  res.status(404).json({
    ok: false,
    error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  });
});

// Manejador global de errores
app.use((err, req, res, next) => {
  console.error("Error no controlado:", err);
  res.status(err.status || 500).json({
    ok: false,
    error: err.message || "Error interno del servidor",
  });
});

if (process.env.NODE_ENV !== "production") {
  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () => {
    console.log(`Servidor GhostPass corriendo en http://localhost:${PORT}`);
  });
}

module.exports = app;
