const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { randomUUID: uuidv4 } = require("crypto");
const supabase = require("../config/db");
const { registrarAuditoria } = require("../middlewares/auth");

const router = express.Router();

// Registrar usuario / trabajador
router.post("/register", async (req, res) => {
  try {
    const {
      licencia_id,
      nombre,
      correo,
      password,
      rol = "trabajador",
    } = req.body;
    if (!licencia_id || !nombre || !correo || !password) {
      return res.status(400).json({
        error: "licencia_id, nombre, correo y password son obligatorios",
      });
    }

    const { data: dup, error: dupError } = await supabase
      .from("usuarios")
      .select("id")
      .eq("correo", correo)
      .maybeSingle();

    if (dupError) throw dupError;
    if (dup) {
      return res.status(409).json({ error: "El correo ya está registrado" });
    }

    const id = uuidv4();
    const password_hash = await bcrypt.hash(password, 10);

    const { error: insertError } = await supabase
      .from("usuarios")
      .insert([
        { id, licencia_id, nombre, correo, password_hash, rol, activo: true },
      ]);

    if (insertError) throw insertError;

    await registrarAuditoria({
      licencia_id,
      usuario_id: id,
      accion: "REGISTRAR_USUARIO",
      entidad: "usuarios",
      entidad_id: id,
      datos: { nombre, correo, rol },
      ip: req.ip,
    });

    res
      .status(201)
      .json({ id, licencia_id, nombre, correo, rol, activo: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login con JWT
router.post("/login", async (req, res) => {
  try {
    const { correo, password } = req.body;
    if (!correo || !password) {
      return res.status(400).json({ error: "Correo y contraseña requeridos" });
    }

    const { data: user, error } = await supabase
      .from("usuarios")
      .select("*")
      .eq("correo", correo)
      .eq("activo", true)
      .maybeSingle();

    if (error) throw error;
    if (!user) {
      return res
        .status(401)
        .json({ error: "Credenciales inválidas o usuario inactivo" });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    const token = jwt.sign(
      { id: user.id, licencia_id: user.licencia_id, rol: user.rol },
      process.env.JWT_SECRET || "ghostpass_jwt_secret_2026",
      { expiresIn: "12h" },
    );

    await registrarAuditoria({
      licencia_id: user.licencia_id,
      usuario_id: user.id,
      accion: "LOGIN",
      entidad: "usuarios",
      entidad_id: user.id,
      datos: { correo: user.correo, rol: user.rol },
      ip: req.ip,
    });

    res.json({
      token,
      usuario: {
        id: user.id,
        licencia_id: user.licencia_id,
        nombre: user.nombre,
        correo: user.correo,
        rol: user.rol,
        activo: user.activo,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Listar usuarios / trabajadores
router.get("/usuarios", async (req, res) => {
  try {
    const { licencia_id } = req.query;
    let query = supabase
      .from("usuarios")
      .select(
        "id, licencia_id, nombre, correo, rol, activo, created_at, updated_at",
      )
      .order("created_at", { ascending: false });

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

// Obtener un usuario por ID
router.get("/usuarios/:id", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("usuarios")
      .select(
        "id, licencia_id, nombre, correo, rol, activo, created_at, updated_at",
      )
      .eq("id", req.params.id)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Actualizar usuario / trabajador
router.put("/usuarios/:id", async (req, res) => {
  try {
    const { nombre, correo, rol, activo, password } = req.body;
    const { data: curr, error: findError } = await supabase
      .from("usuarios")
      .select("*")
      .eq("id", req.params.id)
      .maybeSingle();

    if (findError) throw findError;
    if (!curr) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    const password_hash = password
      ? await bcrypt.hash(password, 10)
      : curr.password_hash;

    const { data, error } = await supabase
      .from("usuarios")
      .update({
        nombre: nombre ?? curr.nombre,
        correo: correo ?? curr.correo,
        password_hash,
        rol: rol ?? curr.rol,
        activo: activo !== undefined ? Boolean(activo) : curr.activo,
      })
      .eq("id", req.params.id)
      .select(
        "id, licencia_id, nombre, correo, rol, activo, created_at, updated_at",
      )
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Eliminar usuario
router.delete("/usuarios/:id", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("usuarios")
      .delete()
      .eq("id", req.params.id)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    res.json({ message: "Usuario eliminado" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// Acceso seguro para Empleados (Correo + PIN) sin pedir Licencia
router.post("/login-empleado", async (req, res) => {
  try {
    const { correo, pin } = req.body || {};
    if (!correo || !pin) {
      return res
        .status(400)
        .json({ ok: false, error: "Ingresa tu correo y PIN de acceso" });
    }

    const { data: usuario, error } = await supabase
      .from("usuarios")
      .select("*, licencias(*)")
      .ilike("correo", correo.trim())
      .eq("pin", String(pin).trim())
      .eq("activo", true)
      .maybeSingle();

    if (error) throw error;
    if (!usuario) {
      return res.status(401).json({
        ok: false,
        error: "Correo o PIN incorrecto, o usuario inactivo",
      });
    }

    return res.json({
      ok: true,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: "empleado",
        licencia_id: usuario.licencia_id,
      },
      licencia: usuario.licencias || {
        id: usuario.licencia_id,
        empresa: "Empresa",
      },
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;
