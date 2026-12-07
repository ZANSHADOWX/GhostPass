function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

// Rows from asignaciones use fecha_entrega / devolucion_real (see bd_ghostpass.sql).
export function fechasAsignacion(asignacion = {}) {
  return {
    inicio: asignacion.fecha_entrega || asignacion.created_at || null,
    finReal: asignacion.devolucion_real || null,
    finEstimada: asignacion.devolucion_estimada || null,
  };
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
export function getGhostBadgeHtml(estado) {
  const est = (estado || "disponible").toLowerCase();
  if (est === "disponible") {
    return `<span class="ghost-inline-badge badge-ok" title="Disponible y tranquilo">
      <svg class="ghost-float" width="18" height="18" viewBox="0 0 64 64" fill="none">
        <path d="M16 30C16 18.954 23.163 10 32 10C40.837 10 48 18.954 48 30V50L42.5 45.5L37.5 51L32 45.5L26.5 51L21.5 45.5L16 50V30Z" fill="#070d19" stroke="#00f0ff" stroke-width="4"/>
        <circle cx="26" cy="27" r="3" fill="#00f0ff"/><circle cx="38" cy="27" r="3" fill="#00f0ff"/>
      </svg>
      <span>Disponible</span>
    </span>`;
  }
  if (est === "asignado") {
    return `<span class="ghost-inline-badge badge-warn" title="Asignado / En ruta">
      <svg class="ghost-patrol" width="18" height="18" viewBox="0 0 64 64" fill="none">
        <path d="M16 30C16 18.954 23.163 10 32 10C40.837 10 48 18.954 48 30V50L42.5 45.5L37.5 51L32 45.5L26.5 51L21.5 45.5L16 50V30Z" fill="#070d19" stroke="#f59e0b" stroke-width="4"/>
        <rect x="22" y="25" width="7" height="4" rx="1.5" fill="#f59e0b"/><rect x="35" y="25" width="7" height="4" rx="1.5" fill="#f59e0b"/>
      </svg>
      <span>Asignado</span>
    </span>`;
  }
  return `<span class="ghost-inline-badge" style="background:rgba(239,68,68,0.16);color:#ef4444;" title="Perdido / Alerta">
    <svg class="ghost-alert" width="18" height="18" viewBox="0 0 64 64" fill="none">
      <path d="M16 30C16 18.954 23.163 10 32 10C40.837 10 48 18.954 48 30V50L42.5 45.5L37.5 51L32 45.5L26.5 51L21.5 45.5L16 50V30Z" fill="#070d19" stroke="#ef4444" stroke-width="4"/>
      <path d="M23 24L29 29M29 24L23 29M35 24L41 29M41 24L35 29" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>
    </svg>
    <span>${est.toUpperCase()}</span>
  </span>`;
}

export function renderActivosTable(
  activos,
  { onQr, onDelete, onChangeEstado },
) {
  const tbody = document.getElementById("tabla-activos");
  if (!tbody) return;

  const ordenEstados = ["disponible", "asignado", "perdido", "mantenimiento"];

  tbody.innerHTML =
    activos
      .map((a) => {
        const idx = ordenEstados.indexOf(
          (a.estado || "disponible").toLowerCase(),
        );
        const siguiente = ordenEstados[(idx + 1) % ordenEstados.length];
        return `
      <tr>
        <td><code>${a.codigo_qr || "-"}</code></td>
        <td><strong>${a.nombre}</strong></td>
        <td>${a.numero_serie || "-"}</td>
        <td>${a.ubicacion || "-"}</td>
        <td>
          <button
            type="button"
            class="ghost-state-btn"
            data-cycle-estado="${a.id}"
            data-next-estado="${siguiente}"
            title="Haz clic para cambiar estado a: ${siguiente.toUpperCase()}"
          >
            ${getGhostBadgeHtml(a.estado)}
          </button>
        </td>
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
    `;
      })
      .join("") ||
    '<tr><td colspan="6" class="text-muted">No hay activos registrados.</td></tr>';

  tbody.querySelectorAll("[data-cycle-estado]").forEach((btn) => {
    btn.addEventListener("click", () =>
      onChangeEstado?.(btn.dataset.cycleEstado, btn.dataset.nextEstado),
    );
  });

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
            <td>${formatFecha(fechasAsignacion(a).inicio)}</td>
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
            <td>${formatFecha(fechasAsignacion(a).inicio)}</td>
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
