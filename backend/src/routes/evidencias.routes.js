const express = require("express");
const { randomUUID: uuidv4 } = require("crypto");
const supabase = require("../config/db");

const router = express.Router();

// Listar evidencias y sus archivos
router.get("/", async (req, res) => {
  try {
    const { asignacion_id } = req.query;
    let query = supabase
      .from("evidencias")
      .select(
        `
        *,
        evidencias_archivos(id, url, tipo_mime)
      `,
      )
      .order("created_at", { ascending: false });

    if (asignacion_id) {
      query = query.eq("asignacion_id", asignacion_id);
    }

    const { data, error } = await query;
    if (error) throw error;

    const formatted = [];
    for (const row of data) {
      const { evidencias_archivos, ...rest } = row;
      if (evidencias_archivos && evidencias_archivos.length > 0) {
        for (const arch of evidencias_archivos) {
          formatted.push({
            ...rest,
            archivo_id: arch.id,
            archivo_url: arch.url,
            tipo_mime: arch.tipo_mime,
          });
        }
      } else {
        formatted.push({
          ...rest,
          archivo_id: null,
          archivo_url: null,
          tipo_mime: null,
        });
      }
    }

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Crear evidencia (y archivo adjunto opcional)
router.post("/", async (req, res) => {
  try {
    const {
      asignacion_id,
      tipo = null,
      estado_reportado = null,
      comentario = null,
      latitud = null,
      longitud = null,
      fecha = null,
      archivo_url = null,
      tipo_mime = null,
    } = req.body;

    if (!asignacion_id) {
      return res.status(400).json({ error: "asignacion_id es obligatorio" });
    }

    const id = uuidv4();
    const { data, error } = await supabase
      .from("evidencias")
      .insert([
        {
          id,
          asignacion_id,
          tipo,
          estado_reportado,
          comentario,
          latitud,
          longitud,
          fecha: fecha || new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) throw error;

    if (archivo_url) {
      const { error: archError } = await supabase
        .from("evidencias_archivos")
        .insert([
          {
            id: uuidv4(),
            evidencia_id: id,
            url: archivo_url,
            tipo_mime,
          },
        ]);

      if (archError) throw archError;
    }

    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Eliminar evidencia
router.delete("/:id", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("evidencias")
      .delete()
      .eq("id", req.params.id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) {
      return res.status(404).json({ error: "Evidencia no encontrada" });
    }
    res.json({ message: "Evidencia eliminada" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
