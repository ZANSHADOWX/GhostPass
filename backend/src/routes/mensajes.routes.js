const express = require("express");
const { randomUUID: uuidv4 } = require("crypto");
const supabase = require("../config/db");

const router = express.Router();

// Listar mensajes
router.get("/", async (req, res) => {
  try {
    const { licencia_id } = req.query;
    let query = supabase
      .from("mensajes")
      .select(
        `
        *,
        remitente:usuarios!mensajes_remitente_id_fkey(nombre),
        destinatario:usuarios!mensajes_destinatario_id_fkey(nombre),
        activos(nombre)
      `,
      )
      .order("created_at", { ascending: false });

    if (licencia_id) {
      query = query.eq("licencia_id", licencia_id);
    }

    const { data, error } = await query;
    if (error) throw error;

    const formatted = data.map(
      ({ remitente, destinatario, activos, ...rest }) => ({
        ...rest,
        remitente_nombre: remitente?.nombre || null,
        destinatario_nombre: destinatario?.nombre || null,
        activo_nombre: activos?.nombre || null,
      }),
    );

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Crear mensaje
router.post("/", async (req, res) => {
  try {
    const {
      licencia_id,
      remitente_id,
      destinatario_id = null,
      activo_id = null,
      texto,
      fecha = null,
    } = req.body;

    if (!licencia_id || !remitente_id || !texto) {
      return res
        .status(400)
        .json({ error: "licencia_id, remitente_id y texto son obligatorios" });
    }

    const id = uuidv4();
    const { data, error } = await supabase
      .from("mensajes")
      .insert([
        {
          id,
          licencia_id,
          remitente_id,
          destinatario_id,
          activo_id,
          texto,
          leido: false,
          fecha: fecha || new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Marcar mensaje como leído
router.put("/:id/leer", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("mensajes")
      .update({ leido: true })
      .eq("id", req.params.id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) {
      return res.status(404).json({ error: "Mensaje no encontrado" });
    }
    res.json({ message: "Mensaje marcado como leído", id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Eliminar mensaje
router.delete("/:id", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("mensajes")
      .delete()
      .eq("id", req.params.id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) {
      return res.status(404).json({ error: "Mensaje no encontrado" });
    }
    res.json({ message: "Mensaje eliminado" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
