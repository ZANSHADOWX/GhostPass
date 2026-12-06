const jwt = require("jsonwebtoken");
const { randomUUID: uuidv4 } = require("crypto");
const supabase = require("../config/db");

function verificarToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Token no proporcionado" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "ghostpass_jwt_secret_2026",
    );
    req.user = decoded; // { id, licencia_id, rol }
    next();
  } catch {
    return res.status(401).json({ error: "Token inválido o expirado" });
  }
}

async function registrarAuditoria({
  licencia_id,
  usuario_id,
  accion,
  entidad,
  entidad_id,
  datos = {},
  ip = "",
}) {
  try {
    const { error } = await supabase.from("bitacora_auditoria").insert([
      {
        id: uuidv4(),
        licencia_id,
        usuario_id,
        accion,
        entidad,
        entidad_id,
        datos,
        ip,
        fecha: new Date().toISOString(),
      },
    ]);

    if (error) throw error;
  } catch (err) {
    console.error("Error al guardar en bitácora:", err.message);
  }
}

module.exports = { verificarToken, registrarAuditoria };
