const express = require("express");
const { randomUUID: uuidv4 } = require("crypto");
const supabase = require("../config/db");
const { registrarAuditoria } = require("../middlewares/auth");

const router = express.Router();

// Listar todas las licencias
router.get("/", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("licencias")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Obtener una licencia por ID
router.get("/:id", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("licencias")
      .select("*")
      .eq("id", req.params.id)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({ error: "Licencia no encontrada" });
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Crear licencia
router.post("/", async (req, res) => {
  try {
    const {
      empresa,
      plan = "Pro",
      fecha_inicio = null,
      fecha_fin = null,
      estado = "activa",
    } = req.body;

    if (!empresa) {
      return res.status(400).json({ error: "El campo empresa es obligatorio" });
    }

    const id = uuidv4();
    const { data, error } = await supabase
      .from("licencias")
      .insert([{ id, empresa, plan, fecha_inicio, fecha_fin, estado }])
      .select()
      .single();

    if (error) throw error;

    await registrarAuditoria({
      licencia_id: id,
      usuario_id: null,
      accion: "CREAR_LICENCIA",
      entidad: "licencias",
      entidad_id: id,
      datos: { empresa, plan, estado },
      ip: req.ip,
    });

    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Actualizar licencia
router.put("/:id", async (req, res) => {
  try {
    const { empresa, plan, fecha_inicio, fecha_fin, estado } = req.body;
    const { data: curr, error: findError } = await supabase
      .from("licencias")
      .select("*")
      .eq("id", req.params.id)
      .maybeSingle();

    if (findError) throw findError;
    if (!curr) {
      return res.status(404).json({ error: "Licencia no encontrada" });
    }

    const { data, error } = await supabase
      .from("licencias")
      .update({
        empresa: empresa ?? curr.empresa,
        plan: plan ?? curr.plan,
        fecha_inicio:
          fecha_inicio !== undefined ? fecha_inicio : curr.fecha_inicio,
        fecha_fin: fecha_fin !== undefined ? fecha_fin : curr.fecha_fin,
        estado: estado ?? curr.estado,
      })
      .eq("id", req.params.id)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Eliminar licencia
router.delete("/:id", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("licencias")
      .delete()
      .eq("id", req.params.id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) {
      return res.status(404).json({ error: "Licencia no encontrada" });
    }
    res.json({ message: "Licencia eliminada" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
