const express = require("express");
const { randomUUID: uuidv4 } = require("crypto");
const supabase = require("../config/db");
const { registrarAuditoria } = require("../middlewares/auth");

const router = express.Router();

// Listar asignaciones (historial completo)
router.get("/", async (req, res) => {
  try {
    const { activo_id, trabajador_id } = req.query;
    let query = supabase
      .from("asignaciones")
      .select(
        `
        *,
        activos!inner(nombre, codigo_qr, numero_serie),
        trabajador:usuarios!asignaciones_trabajador_id_fkey(nombre, correo),
        entregado:usuarios!asignaciones_entregado_por_fkey(nombre)
      `,
      )
      .order("created_at", { ascending: false });

    if (activo_id) {
      query = query.eq("activo_id", activo_id);
    }
    if (trabajador_id) {
      query = query.eq("trabajador_id", trabajador_id);
    }

    const { data, error } = await query;
    if (error) throw error;

    const formatted = data.map(
      ({ activos, trabajador, entregado, ...rest }) => ({
        ...rest,
        activo_nombre: activos?.nombre || null,
        codigo_qr: activos?.codigo_qr || null,
        numero_serie: activos?.numero_serie || null,
        trabajador_nombre: trabajador?.nombre || null,
        trabajador_correo: trabajador?.correo || null,
        entregado_por_nombre: entregado?.nombre || null,
      }),
    );

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Crear asignación y marcar activo como asignado
router.post("/", async (req, res) => {
  try {
    const {
      activo_id,
      trabajador_id,
      entregado_por = null,
      fecha_entrega = null,
      devolucion_estimada = null,
      estado = "activa",
    } = req.body;

    if (!activo_id || !trabajador_id) {
      return res
        .status(400)
        .json({ error: "activo_id y trabajador_id son obligatorios" });
    }

    const id = uuidv4();
    const { data, error } = await supabase
      .from("asignaciones")
      .insert([
        {
          id,
          activo_id,
          trabajador_id,
          entregado_por,
          fecha_entrega: fecha_entrega || new Date().toISOString(),
          devolucion_estimada,
          estado,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    const { error: updateErr } = await supabase
      .from("activos")
      .update({ estado: "asignado" })
      .eq("id", activo_id);

    if (updateErr) throw updateErr;

    const { data: act } = await supabase
      .from("activos")
      .select("licencia_id, nombre")
      .eq("id", activo_id)
      .maybeSingle();

    await registrarAuditoria({
      licencia_id: act?.licencia_id || null,
      usuario_id: entregado_por || trabajador_id,
      accion: "CREAR_ASIGNACION",
      entidad: "asignaciones",
      entidad_id: id,
      datos: { activo_id, trabajador_id, estado },
      ip: req.ip,
    });

    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Devolver activo
router.put("/:id/devolver", async (req, res) => {
  try {
    const { data: asig, error: findError } = await supabase
      .from("asignaciones")
      .select("*")
      .eq("id", req.params.id)
      .maybeSingle();

    if (findError) throw findError;
    if (!asig) {
      return res.status(404).json({ error: "Asignación no encontrada" });
    }

    const { error: updateAsigErr } = await supabase
      .from("asignaciones")
      .update({
        estado: "devuelta",
        devolucion_real: req.body?.devolucion_real || new Date().toISOString(),
      })
      .eq("id", req.params.id);

    if (updateAsigErr) throw updateAsigErr;

    const { error: updateActErr } = await supabase
      .from("activos")
      .update({ estado: "disponible" })
      .eq("id", asig.activo_id);

    if (updateActErr) throw updateActErr;

    res.json({
      message: "Activo devuelto correctamente",
      id: req.params.id,
      estado: "devuelta",
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Eliminar asignación
router.delete("/:id", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("asignaciones")
      .delete()
      .eq("id", req.params.id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) {
      return res.status(404).json({ error: "Asignación no encontrada" });
    }
    res.json({ message: "Asignación eliminada" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
