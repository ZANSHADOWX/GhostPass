import { CONFIG } from "./config.js";

async function request(endpoint, options = {}) {
  const res = await fetch(`${CONFIG.API_URL}${endpoint}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json();
  if (!res.ok)
    throw new Error(data.error || "Error de comunicación con la API");
  return data;
}

export const api = {
  getDashboard: () => request("/dashboard"),
  getLicencia: (id) => request(`/licencias/${id}`),
  createLicencia: (body) =>
    request("/licencias", { method: "POST", body: JSON.stringify(body) }),
  loginAdmin: (body) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  loginEmpleado: (body) =>
    request("/auth/login-empleado", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  registerUsuario: (body) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  getUsuarios: (licenciaId = "") =>
    request(`/auth/usuarios${licenciaId ? `?licencia_id=${licenciaId}` : ""}`),
  getActivos: (licenciaId = "") =>
    request(`/activos${licenciaId ? `?licencia_id=${licenciaId}` : ""}`),
  createActivo: (body) =>
    request("/activos", { method: "POST", body: JSON.stringify(body) }),
  updateActivo: (id, body) =>
    request(`/activos/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteActivo: (id) => request(`/activos/${id}`, { method: "DELETE" }),
  getAsignaciones: () => request("/asignaciones"),
  createAsignacion: (body) =>
    request("/asignaciones", { method: "POST", body: JSON.stringify(body) }),
  devolverAsignacion: (id) =>
    request(`/asignaciones/${id}/devolver`, {
      method: "PUT",
      body: JSON.stringify({}),
    }),
  getIncidentes: () => request("/incidentes"),
  createIncidente: (body) =>
    request("/incidentes", { method: "POST", body: JSON.stringify(body) }),
};
