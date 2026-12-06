const express = require("express");
const { randomUUID: uuidv4 } = require("crypto");
const supabase = require("../config/db");
const { registrarAuditoria } = require("../middlewares/auth");

const router = express.Router();

// Listar categorías de activo
router.get("/categorias", async (req, res) => {
  try {
    const { licencia_id } = req.query;
    let query = supabase
      .from("categorias_activo")
      .select("*")
      .order("nombre", { ascending: true });

    if (licencia_id) {
      query = query.eq("licencia_id", licencia_id);
    }

    const { data, error } = await query;
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Crear categoría de activo
router.post("/categorias", async (req, res) => {
  try {
    const { licencia_id, nombre } = req.body;
    if (!licencia_id || !nombre) {
      return res
        .status(400)
        .json({ error: "licencia_id y nombre son obligatorios" });
    }
    const id = uuidv4();
    const { data, error } = await supabase
      .from("categorias_activo")
      .insert([{ id, licencia_id, nombre }])
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Listar activos
router.get("/", async (req, res) => {
  try {
    const { licencia_id, q } = req.query;

    let query = supabase
      .from("activos")
      .select("*, categorias_activo(nombre)")
      .neq("estado", "baja")
      .order("created_at", { ascending: false });

    if (licencia_id) {
      query = query.eq("licencia_id", licencia_id);
    }

    if (q) {
      query = query.or(
        `nombre.ilike.%${q}%,codigo_qr.ilike.%${q}%,numero_serie.ilike.%${q}%,ubicacion.ilike.%${q}%`,
      );
    }

    const { data, error } = await query;
    if (error) throw error;

    const formatted = data.map(({ categorias_activo, ...rest }) => ({
      ...rest,
      categoria_nombre: categorias_activo?.nombre || null,
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Obtener un activo por ID
router.get("/:id", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("activos")
      .select("*, categorias_activo(nombre)")
      .eq("id", req.params.id)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({ error: "Activo no encontrado" });
    }

    const { categorias_activo, ...rest } = data;
    res.json({
      ...rest,
      categoria_nombre: categorias_activo?.nombre || null,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Crear activo
router.post("/", async (req, res) => {
  try {
    const {
      licencia_id,
      categoria_id = null,
      codigo_qr = null,
      nombre,
      numero_serie = null,
      valor = 0,
      ubicacion = null,
      estado = "disponible",
    } = req.body;

    if (!licencia_id || !nombre) {
      return res
        .status(400)
        .json({ error: "licencia_id y nombre son obligatorios" });
    }

    const id = uuidv4();
    const qrFinal = codigo_qr || `GP-${id.slice(0, 8).toUpperCase()}`;

    const { data, error } = await supabase
      .from("activos")
      .insert([
        {
          id,
          licencia_id,
          categoria_id,
          codigo_qr: qrFinal,
          nombre,
          numero_serie,
          valor,
          ubicacion,
          estado,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    await registrarAuditoria({
      licencia_id,
      usuario_id: null,
      accion: "CREAR_ACTIVO",
      entidad: "activos",
      entidad_id: id,
      datos: { nombre, codigo_qr: qrFinal, numero_serie, ubicacion, estado },
      ip: req.ip,
    });

    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Actualizar activo
router.put("/:id", async (req, res) => {
  try {
    const { data: curr, error: findError } = await supabase
      .from("activos")
      .select("*")
      .eq("id", req.params.id)
      .maybeSingle();

    if (findError) throw findError;
    if (!curr) {
      return res.status(404).json({ error: "Activo no encontrado" });
    }

    const {
      categoria_id = curr.categoria_id,
      codigo_qr = curr.codigo_qr,
      nombre = curr.nombre,
      numero_serie = curr.numero_serie,
      valor = curr.valor,
      ubicacion = curr.ubicacion,
      estado = curr.estado,
    } = req.body;

    const { data, error } = await supabase
      .from("activos")
      .update({
        categoria_id,
        codigo_qr,
        nombre,
        numero_serie,
        valor,
        ubicacion,
        estado,
      })
      .eq("id", req.params.id)
      .select()
      .single();

    if (error) throw error;

    await registrarAuditoria({
      licencia_id: curr.licencia_id,
      usuario_id: null,
      accion: "ACTUALIZAR_ACTIVO",
      entidad: "activos",
      entidad_id: req.params.id,
      datos: { nombre, codigo_qr, ubicacion, estado },
      ip: req.ip,
    });

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Eliminar activo (borrado lógico para conservar historial)
router.delete("/:id", async (req, res) => {
  try {
    const { data: existing, error: findError } = await supabase
      .from("activos")
      .select("*")
      .eq("id", req.params.id)
      .maybeSingle();

    if (findError) throw findError;
    if (!existing) {
      return res.status(404).json({ error: "Activo no encontrado" });
    }

    const { error } = await supabase
      .from("activos")
      .update({ estado: "baja" })
      .eq("id", req.params.id);

    if (error) throw error;

    await registrarAuditoria({
      licencia_id: existing.licencia_id,
      usuario_id: null,
      accion: "ELIMINAR_ACTIVO",
      entidad: "activos",
      entidad_id: req.params.id,
      datos: {
        nombre: existing.nombre,
        codigo_qr: existing.codigo_qr,
        estado: "baja",
      },
      ip: req.ip,
    });

    res.json({ message: "Activo dado de baja" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
