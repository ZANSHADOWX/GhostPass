const express = require("express");
const supabase = require("../config/db");

const router = express.Router();

// Consultar bitácora de auditoría
router.get("/", async (req, res) => {
  try {
    const { licencia_id, entidad } = req.query;
    let query = supabase
      .from("bitacora_auditoria")
      .select(
        `
        *,
        usuarios(nombre)
      `,
      )
      .order("created_at", { ascending: false })
      .limit(200);

    if (licencia_id) {
      query = query.eq("licencia_id", licencia_id);
    }
    if (entidad) {
      query = query.eq("entidad", entidad);
    }

    const { data, error } = await query;
    if (error) throw error;

    const formatted = data.map(({ usuarios, ...rest }) => ({
      ...rest,
      usuario_nombre: usuarios?.nombre || null,
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
