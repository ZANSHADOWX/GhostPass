function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

export function renderKpis(kpi, fallbackCounts = {}) {
  document.getElementById('kpi-total').textContent = kpi.total_activos ?? fallbackCounts.activos ?? 0;
  document.getElementById('kpi-asignados').textContent = kpi.asignados ?? fallbackCounts.asignados ?? 0;
  document.getElementById('kpi-trabajadores').textContent = kpi.trabajadores ?? fallbackCounts.trabajadores ?? 0;
  document.getElementById('kpi-incidentes').textContent = kpi.incidentes_abiertos ?? fallbackCounts.incidentes ?? 0;
}

export function renderAlertas(incidentes) {
  const cont = document.getElementById('lista-alertas-dashboard');
  if (!cont) return;

  const abiertas = incidentes.filter((i) => i.estado !== 'resuelto');
  if (abiertas.length === 0) {
    cont.innerHTML = '<p class="text-muted">No hay alertas ni reportes pendientes.</p>';
    return;
  }

  cont.innerHTML = abiertas
    .map(
      (i) => `
      <div class="alert-box">
        <strong>${i.tipo || 'Alerta'}:</strong> ${i.descripcion || ''}
        <span class="badge badge-warn" style="margin-left:8px">${i.estado || 'abierto'}</span>
      </div>
    `
    )
    .join('');
}

export function renderActivosTable(activos, { onQr, onDelete }) {
  const tbody = document.getElementById('tabla-activos');
  if (!tbody) return;

  tbody.innerHTML =
    activos
      .map(
        (a) => `
      <tr>
        <td><code>${a.codigo_qr || '-'}</code></td>
        <td><strong>${a.nombre}</strong></td>
        <td>${a.numero_serie || '-'}</td>
        <td>${a.ubicacion || '-'}</td>
        <td><span class="badge ${a.estado === 'disponible' ? 'badge-ok' : 'badge-warn'}">${a.estado}</span></td>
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
    `
      )
      .join('') || '<tr><td colspan="6" class="text-muted">No hay activos registrados.</td></tr>';

  tbody.querySelectorAll('[data-qr-activo]').forEach((btn) => {
    btn.addEventListener('click', () => onQr(btn.dataset.qrActivo));
  });

  tbody.querySelectorAll('[data-del-activo]').forEach((btn) => {
    btn.addEventListener('click', () => onDelete(btn.dataset.delActivo));
  });

  refreshIcons();
}

export function renderTrabajadoresTable(trabajadores, { onQr }) {
  const tbody = document.getElementById('tabla-trabajadores');
  if (!tbody) return;

  tbody.innerHTML =
    trabajadores
      .map(
        (u) => `
      <tr>
        <td><strong>${u.nombre}</strong></td>
        <td>${u.correo}</td>
        <td>${u.rol}</td>
        <td><span class="badge badge-ok">${u.activo ? 'Activo' : 'Inactivo'}</span></td>
        <td>
          <div class="action-group">
            <button class="btn btn-sm" data-qr-worker="${u.id}">
              <i data-lucide="qr-code"></i>
              <span>Tarjeta QR</span>
            </button>
          </div>
        </td>
      </tr>
    `
      )
      .join('') || '<tr><td colspan="5" class="text-muted">No hay trabajadores registrados.</td></tr>';

  tbody.querySelectorAll('[data-qr-worker]').forEach((btn) => {
    btn.addEventListener('click', () => onQr(btn.dataset.qrWorker));
  });

  refreshIcons();
}

export function renderHistorialesTables(asignaciones) {
  const histActivos = document.getElementById('tabla-historial-activos');
  const histWorkers = document.getElementById('tabla-historial-trabajadores');

  const rowsHtml =
    asignaciones
      .map(
        (r) => `
      <tr>
        <td><strong>${r.activo_nombre}</strong> (<code>${r.codigo_qr}</code>)</td>
        <td>${r.trabajador_nombre}</td>
        <td>${r.fecha_entrega ? new Date(r.fecha_entrega).toLocaleString() : '-'}</td>
        <td><span class="badge ${r.estado === 'activa' ? 'badge-warn' : 'badge-ok'}">${r.estado}</span></td>
      </tr>
    `
      )
      .join('') || '<tr><td colspan="4" class="text-muted">Sin movimientos registrados.</td></tr>';

  if (histActivos) histActivos.innerHTML = rowsHtml;

  if (histWorkers) {
    histWorkers.innerHTML =
      asignaciones
        .map(
          (r) => `
        <tr>
          <td><strong>${r.trabajador_nombre}</strong></td>
          <td>${r.activo_nombre} (<code>${r.codigo_qr}</code>)</td>
          <td>${r.fecha_entrega ? new Date(r.fecha_entrega).toLocaleDateString() : '-'}</td>
          <td><span class="badge badge-ok">${r.estado}</span></td>
        </tr>
      `
        )
        .join('') || '<tr><td colspan="4" class="text-muted">Sin historial de trabajadores.</td></tr>';
  }
}

export function renderMensajesLista(mensajes) {
  const lista = document.getElementById('lista-mensajes-ayuda');
  if (!lista) return;

  lista.innerHTML =
    mensajes
      .map(
        (m) => `
      <div class="card">
        <strong>${m.asunto || 'Mensaje'}</strong> <small class="text-muted">(${m.fecha || ''})</small>
        <p style="margin:6px 0 0">${m.mensaje || m.texto || ''}</p>
      </div>
    `
      )
      .join('') || '<p class="text-muted">No hay mensajes aún.</p>';
}

export function renderReportesTabla(incidentes) {
  const tbody = document.getElementById('tabla-reportes-ayuda');
  if (!tbody) return;

  tbody.innerHTML =
    incidentes
      .map(
        (i) => `
      <tr>
        <td>${i.tipo || 'Reporte'}</td>
        <td>${i.descripcion || ''}</td>
        <td><span class="badge badge-warn">${i.estado || 'abierto'}</span></td>
      </tr>
    `
      )
      .join('') || '<tr><td colspan="3" class="text-muted">Sin reportes registrados.</td></tr>';
}