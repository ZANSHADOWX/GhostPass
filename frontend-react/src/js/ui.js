function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

export function renderKpis(kpi, fallbackCounts = {}) {
  document.getElementById("kpi-total").textContent =
    kpi.total_activos ?? fallbackCounts.activos ?? 0;
  document.getElementById("kpi-asignados").textContent =
    kpi.asignados ?? fallbackCounts.asignados ?? 0;
  document.getElementById("kpi-trabajadores").textContent =
    kpi.trabajadores ?? fallbackCounts.trabajadores ?? 0;
  document.getElementById("kpi-incidentes").textContent =
    kpi.incidentes_abiertos ?? fallbackCounts.incidentes ?? 0;
}

export function renderAlertas(incidentes) {
  const cont = document.getElementById("lista-alertas-dashboard");
  if (!cont) return;

  const abiertas = incidentes.filter((i) => i.estado !== "resuelto");
  if (abiertas.length === 0) {
    cont.innerHTML =
      '<p class="text-muted">No hay alertas ni reportes pendientes.</p>';
    return;
  }

  cont.innerHTML = abiertas
    .map(
      (i) => `
      <div class="alert-box">
        <strong>${i.tipo || "Alerta"}:</strong> ${i.descripcion || ""}
        <span class="badge badge-warn" style="margin-left:8px">${i.estado || "abierto"}</span>
      </div>
    `,
    )
    .join("");
}

export function renderActivosTable(activos, { onQr, onDelete }) {
  const tbody = document.getElementById("tabla-activos");
  if (!tbody) return;

  tbody.innerHTML =
    activos
      .map(
        (a) => `
      <tr>
        <td><code>${a.codigo_qr || "-"}</code></td>
        <td><strong>${a.nombre}</strong></td>
        <td>${a.numero_serie || "-"}</td>
        <td>${a.ubicacion || "-"}</td>
        <td><span class="badge ${a.estado === "disponible" ? "badge-ok" : "badge-warn"}">${a.estado}</span></td>
        <td>
          <div class="action-group">
            <button class="btn btn-sm" data-qr-activo="${a.id}">
              <i data-lucide="qr-code"></i>
              <span>Tarjeta QR</span>
            </button>
            <button class="btn btn-sm btn-danger" data-del-activo="${a.id}">
              <i data-lucide="trash-2"></i>
              <span>Eliminar</span>
            </button>
          </div>
        </td>
      </tr>
    `,
      )
      .join("") ||
    '<tr><td colspan="6" class="text-muted">No hay activos registrados.</td></tr>';

  tbody.querySelectorAll("[data-qr-activo]").forEach((btn) => {
    btn.addEventListener("click", () => onQr(btn.dataset.qrActivo));
  });

  tbody.querySelectorAll("[data-del-activo]").forEach((btn) => {
    btn.addEventListener("click", () => onDelete(btn.dataset.delActivo));
  });

  refreshIcons();
}

export function renderTrabajadoresTable(trabajadores, { onQr }) {
  const tbody = document.getElementById("tabla-trabajadores");
  if (!tbody) return;

  tbody.innerHTML =
    trabajadores
      .map(
        (u) => `
      <tr>
        <td><strong>${u.nombre}</strong></td>
        <td>${u.correo}</td>
        <td>${u.rol}</td>
        <td><span class="badge ${u.activo ? "badge-ok" : "badge-warn"}">${u.activo ? "Activo" : "Inactivo"}</span></td>
        <td>
          <div class="action-group">
            <button class="btn btn-sm" data-qr-usr="${u.id}">
              <i data-lucide="qr-code"></i>
              <span>Tarjeta QR</span>
            </button>
          </div>
        </td>
      </tr>
    `,
      )
      .join("") ||
    '<tr><td colspan="5" class="text-muted">No hay trabajadores registrados.</td></tr>';

  tbody.querySelectorAll("[data-qr-usr]").forEach((btn) => {
    btn.addEventListener("click", () => onQr(btn.dataset.qrUsr));
  });

  refreshIcons();
}

export function renderHistorialesTables(
  asignaciones = [],
  { onDevolver } = {},
) {
  const tbAct = document.getElementById("tabla-historial-activos");
  const tbTrab = document.getElementById("tabla-historial-trabajadores");

  const formatFecha = (f) =>
    f ? new Date(f).toLocaleDateString() : "Sin fecha";

  if (tbAct) {
    tbAct.innerHTML = asignaciones.length
      ? asignaciones
          .map(
            (a) => `
          <tr>
            <td>${a.activos?.nombre || a.activo_nombre || a.activo_id || "-"}</td>
            <td>${a.usuarios?.nombre || a.trabajador_nombre || a.trabajador_id || "-"}</td>
            <td>${formatFecha(a.fecha_asignacion || a.created_at)}</td>
            <td>
              <span class="badge ${a.estado === "activa" ? "badge-warn" : "badge-ok"}">${a.estado}</span>
              ${
                a.estado === "activa"
                  ? `<button class="btn btn-primary btn-sm" style="margin-left:8px" data-devolver-id="${a.id}">Devolver</button>`
                  : ""
              }
            </td>
          </tr>
        `,
          )
          .join("")
      : '<tr><td colspan="4" class="text-muted">Sin movimientos registrados.</td></tr>';

    tbAct.querySelectorAll("[data-devolver-id]").forEach((btn) => {
      btn.addEventListener("click", () => onDevolver?.(btn.dataset.devolverId));
    });
  }

  if (tbTrab) {
    tbTrab.innerHTML = asignaciones.length
      ? asignaciones
          .map(
            (a) => `
          <tr>
            <td>${a.usuarios?.nombre || a.trabajador_nombre || a.trabajador_id || "-"}</td>
            <td>${a.activos?.nombre || a.activo_nombre || a.activo_id || "-"}</td>
            <td>${formatFecha(a.fecha_asignacion || a.created_at)}</td>
            <td><span class="badge ${a.estado === "activa" ? "badge-warn" : "badge-ok"}">${a.estado}</span></td>
          </tr>
        `,
          )
          .join("")
      : '<tr><td colspan="4" class="text-muted">Sin asignaciones de personal.</td></tr>';
  }
}

export function renderMensajesLista(mensajes) {
  const lista = document.getElementById("lista-mensajes-ayuda");
  if (!lista) return;

  lista.innerHTML =
    mensajes
      .map(
        (m) => `
      <div class="card">
        <strong>${m.asunto || "Mensaje"}</strong> <small class="text-muted">(${m.fecha || ""})</small>
        <p style="margin:6px 0 0">${m.mensaje || m.texto || ""}</p>
      </div>
    `,
      )
      .join("") || '<p class="text-muted">No hay mensajes aún.</p>';
}

export function renderReportesTabla(incidentes) {
  const tbody = document.getElementById("tabla-reportes-ayuda");
  if (!tbody) return;

  tbody.innerHTML =
    incidentes
      .map(
        (i) => `
      <tr>
        <td>${i.tipo || "Reporte"}</td>
        <td>${i.descripcion || ""}</td>
        <td><span class="badge badge-warn">${i.estado || "abierto"}</span></td>
      </tr>
    `,
      )
      .join("") ||
    '<tr><td colspan="3" class="text-muted">Sin reportes registrados.</td></tr>';
}
