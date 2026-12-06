const express = require("express");
const { randomUUID: uuidv4 } = require("crypto");
const supabase = require("../config/db");
const { registrarAuditoria } = require("../middlewares/auth");

const router = express.Router();

// Listar incidentes / reportes
router.get("/", async (req, res) => {
  try {
    const { estado } = req.query;
    let query = supabase
      .from("incidentes")
      .select(
        `
        *,
        activos(nombre, codigo_qr),
        usuarios(nombre)
      `,
      )
      .order("created_at", { ascending: false });

    if (estado) {
      query = query.eq("estado", estado);
    }

    const { data, error } = await query;
    if (error) throw error;

    const formatted = data.map(({ activos, usuarios, ...rest }) => ({
      ...rest,
      activo_nombre: activos?.nombre || null,
      codigo_qr: activos?.codigo_qr || null,
      reportado_por_nombre: usuarios?.nombre || null,
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Crear incidente / reporte
router.post("/", async (req, res) => {
  try {
    const {
      activo_id = null,
      asignacion_id = null,
      reportado_por = null,
      tipo = "Reporte",
      descripcion = "",
      estado = "abierto",
    } = req.body;

    if (!descripcion) {
      return res.status(400).json({ error: "La descripción es obligatoria" });
    }

    const id = uuidv4();
    const { data, error } = await supabase
      .from("incidentes")
      .insert([
        {
          id,
          activo_id,
          asignacion_id,
          reportado_por,
          tipo,
          descripcion,
          estado,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    await registrarAuditoria({
      licencia_id: null,
      usuario_id: reportado_por,
      accion: "CREAR_INCIDENTE",
      entidad: "incidentes",
      entidad_id: id,
      datos: { tipo, descripcion, estado },
      ip: req.ip,
    });

    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Actualizar estado o detalle de incidente
router.put("/:id", async (req, res) => {
  try {
    const { data: curr, error: findError } = await supabase
      .from("incidentes")
      .select("*")
      .eq("id", req.params.id)
      .maybeSingle();

    if (findError) throw findError;
    if (!curr) {
      return res.status(404).json({ error: "Incidente no encontrado" });
    }

    const {
      tipo = curr.tipo,
      descripcion = curr.descripcion,
      estado = curr.estado,
    } = req.body;

    const { data, error } = await supabase
      .from("incidentes")
      .update({ tipo, descripcion, estado })
      .eq("id", req.params.id)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Eliminar incidente
router.delete("/:id", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("incidentes")
      .delete()
      .eq("id", req.params.id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) {
      return res.status(404).json({ error: "Incidente no encontrado" });
    }
    res.json({ message: "Incidente eliminado" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
