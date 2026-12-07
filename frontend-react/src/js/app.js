import { CONFIG } from "./config.js";
import { Html5Qrcode } from "html5-qrcode";

import { api } from "./api.js";
import { loadAppearance, applyAppearance } from "./settings.js";
import {
  HARDWARE_DEVICES,
  loadPermissions,
  savePermissions,
  evaluateHardwareDevice,
} from "./hardware-perms.js";
import {
  buildAssetQrPayload,
  buildWorkerQrPayload,
  openQrCardModal,
  downloadCurrentQrPng,
  printCurrentQrCard,
  closeQrCardModal,
} from "./qr-card.js";
import {
  renderKpis,
  renderAlertas,
  renderActivosTable,
  renderTrabajadoresTable,
  renderHistorialesTables,
  renderMensajesLista,
  renderReportesTabla,
  getGhostBadgeHtml,
  fechasAsignacion,
} from "./ui.js";

let initialized = false;
export function initGhostPassApp() {
  if (initialized) return;
  initialized = true;

  let licencia = JSON.parse(
    localStorage.getItem(CONFIG.KEYS.LICENSE) || "null",
  );
  let sesion = JSON.parse(localStorage.getItem(CONFIG.KEYS.SESSION) || "null");
  let apariencia = applyAppearance(loadAppearance());
  let permisos = loadPermissions();

  let activosData = [];
  let trabajadoresData = [];
  let asignacionesData = [];
  let incidentesData = [];
  let mensajesLocales = JSON.parse(
    localStorage.getItem("ghostpass_mensajes_ayuda") || "[]",
  );

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function syncAccessScreens() {
    document.body.classList.toggle(
      "role-empleado",
      sesion?.usuario?.rol === "empleado",
    );
    const screenLic = document.getElementById("screen-licencia");
    const screenLogin = document.getElementById("screen-login");
    const screenApp = document.getElementById("screen-app");

    if (!licencia || !licencia.id) {
      screenLic.classList.remove("hidden");
      screenLogin.classList.add("hidden");
      screenApp.classList.add("hidden");
      refreshIcons();
      return;
    }

    if (!sesion || !sesion.token) {
      screenLic.classList.add("hidden");
      screenLogin.classList.remove("hidden");
      screenApp.classList.add("hidden");
      document.getElementById("login-licencia-info").textContent =
        `Licencia: ${licencia.empresa || licencia.id} (${licencia.plan || "Activa"})`;
      refreshIcons();
      return;
    }

    screenLic.classList.add("hidden");
    screenLogin.classList.add("hidden");
    screenApp.classList.remove("hidden");
    document.getElementById("admin-badge-name").textContent =
      sesion.usuario?.nombre || "Usuario Autorizado";
    refreshIcons();
    cargarTodo();
  }

  // Solo valida una licencia SaaS existente (no crea licencias desde el inicio)
  const tabEmp = document.getElementById("tab-login-empleado");
  const tabAdm = document.getElementById("tab-login-admin");

  const formEmp = document.getElementById("form-login-empleado");
  const formLic = document.getElementById("form-licencia-acceso");

  if (tabEmp && tabAdm && formEmp && formLic) {
    tabEmp.addEventListener("click", () => {
      formEmp.classList.remove("hidden");
      formLic.classList.add("hidden");
      tabEmp.classList.remove("btn-secondary");
      tabAdm.classList.add("btn-secondary");
    });

    tabAdm.addEventListener("click", () => {
      formLic.classList.remove("hidden");
      formEmp.classList.add("hidden");
      tabAdm.classList.remove("btn-secondary");
      tabEmp.classList.add("btn-secondary");
    });
  }

  if (formEmp) {
    formEmp.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msgEl = document.getElementById("auth-msg");
      const correo = document.getElementById("emp-correo")?.value.trim();
      const pin = document.getElementById("emp-pin")?.value.trim();
      try {
        if (msgEl) msgEl.textContent = "Verificando acceso de empleado...";
        const res = await api.loginEmpleado({ correo, pin });
        licencia = res.licencia;
        sesion = {
          token: "empleado-session",
          usuario: res.usuario,
          modo: "empleado",
        };
        localStorage.setItem(CONFIG.KEYS.LICENSE, JSON.stringify(licencia));
        localStorage.setItem(CONFIG.KEYS.SESSION, JSON.stringify(sesion));
        if (msgEl) msgEl.textContent = "";
        syncAccessScreens();
        cargarTodo();
      } catch (err) {
        if (msgEl) msgEl.textContent = err.message || "Error al iniciar sesión";
      }
    });
  }

  document
    .getElementById("form-licencia-acceso")
    .addEventListener("submit", async (e) => {
      e.preventDefault();
      const inputVal = document
        .getElementById("input-licencia-id")
        .value.trim();
      const errEl = document.getElementById("licencia-error");
      errEl.textContent = "";

      try {
        if (!inputVal) {
          throw new Error("Debes ingresar el ID de una licencia existente.");
        }

        const data = await api.getLicencia(inputVal);
        if (!data || !data.id) {
          throw new Error("Licencia no encontrada.");
        }

        if (data.estado && data.estado !== "activa") {
          throw new Error(`La licencia está en estado: ${data.estado}.`);
        }

        licencia = data;
        localStorage.setItem(CONFIG.KEYS.LICENSE, JSON.stringify(licencia));
        syncAccessScreens();
      } catch (err) {
        errEl.textContent = err.message || "No se pudo validar la licencia.";
      }
    });

  // Solo inicia sesión con un usuario autorizado ya existente
  document
    .getElementById("form-login-admin")
    .addEventListener("submit", async (e) => {
      e.preventDefault();
      const correo = document.getElementById("login-correo").value.trim();
      const password = document.getElementById("login-password").value;
      const errEl = document.getElementById("login-error");
      errEl.textContent = "";

      try {
        sesion = await api.loginAdmin({ correo, password });
        localStorage.setItem(CONFIG.KEYS.SESSION, JSON.stringify(sesion));
        syncAccessScreens();
      } catch (err) {
        errEl.textContent = err.message || "Credenciales inválidas.";
      }
    });

  document
    .getElementById("btn-cambiar-licencia")
    .addEventListener("click", () => {
      localStorage.removeItem(CONFIG.KEYS.LICENSE);
      localStorage.removeItem(CONFIG.KEYS.SESSION);
      licencia = null;
      sesion = null;
      syncAccessScreens();
    });

  document.getElementById("btn-cerrar-sesion").addEventListener("click", () => {
    localStorage.removeItem(CONFIG.KEYS.SESSION);
    sesion = null;
    syncAccessScreens();
  });

  function switchModule(modName) {
    document.querySelectorAll("[data-module]").forEach((sec) => {
      sec.classList.toggle("hidden", sec.dataset.module !== modName);
    });
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.nav === modName);
    });
    refreshIcons();
  }

  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => switchModule(btn.dataset.nav));
  });

  document.querySelectorAll(".subtab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const group = btn.dataset.group;
      const target = btn.dataset.subtab;
      document
        .querySelectorAll(`.subtab-btn[data-group="${group}"]`)
        .forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
      document
        .querySelectorAll(`[data-subpanel="${group}"]`)
        .forEach((panel) => {
          panel.classList.toggle("hidden", panel.dataset.panel !== target);
        });
      refreshIcons();
    });
  });

  document.getElementById("qa-historial").addEventListener("click", () => {
    switchModule("activos");
    document
      .querySelector(
        '.subtab-btn[data-group="activos"][data-subtab="historial"]',
      )
      .click();
  });
  document.getElementById("qa-busqueda").addEventListener("click", () => {
    switchModule("activos");
    document.getElementById("buscar-activo-input").focus();
  });
  document.getElementById("qa-alertas").addEventListener("click", () => {
    switchModule("dashboard");
    document
      .getElementById("panel-alertas-dashboard")
      .scrollIntoView({ behavior: "smooth" });
  });
  document.getElementById("qa-reportes").addEventListener("click", () => {
    switchModule("ayuda");
    document
      .querySelector('.subtab-btn[data-group="ayuda"][data-subtab="reportes"]')
      .click();
  });
  function poblarSelectoresAsignacion() {
    const selActivo = document.getElementById("asig-activo-id");
    const selTrab = document.getElementById("asig-trabajador-id");
    if (selActivo) {
      const disponibles = activosData.filter((a) => a.estado === "disponible");
      selActivo.innerHTML =
        '<option value="">Selecciona un activo...</option>' +
        disponibles
          .map(
            (a) =>
              `<option value="${a.id}">${a.nombre} (${a.codigo_qr || a.numero_serie || "S/N"})</option>`,
          )
          .join("");
    }
    if (selTrab) {
      const activosUsr = trabajadoresData.filter((u) => u.activo);
      selTrab.innerHTML =
        '<option value="">Selecciona un trabajador...</option>' +
        activosUsr
          .map((u) => `<option value="${u.id}">${u.nombre} (${u.rol})</option>`)
          .join("");
    }
  }

  async function cargarTodo() {
    try {
      const [kpi, activos, usuarios, asignaciones, incidentes] =
        await Promise.all([
          api.getDashboard(),
          api.getActivos(licencia?.id || ""),
          api.getUsuarios(licencia?.id || ""),
          api.getAsignaciones(),
          api.getIncidentes(),
        ]);

      activosData = activos;
      trabajadoresData = usuarios;
      asignacionesData = asignaciones;
      incidentesData = incidentes;

      renderKpis(kpi, {
        activos: activos.length,
        asignados: asignaciones.filter((a) => a.estado === "activa").length,
        trabajadores: usuarios.length,
        incidentes: incidentes.filter((i) => i.estado !== "resuelto").length,
      });

      renderAlertas(incidentesData);
      renderActivosFiltrados();
      renderTrabajadoresFiltrados();
      poblarSelectoresAsignacion();
      renderHistorialesTables(asignacionesData, {
        onDevolver: async (asigId) => {
          await api.devolverAsignacion(asigId);
          cargarTodo();
        },
      });
      renderReportesTabla(incidentesData);
      renderMensajesLista(mensajesLocales);
      refreshIcons();
      const cardMisEquipos = document.getElementById("card-mis-equipos");
      const listaMisEquipos = document.getElementById("lista-mis-equipos");
      if (cardMisEquipos && listaMisEquipos) {
        if (sesion?.usuario?.rol === "empleado") {
          cardMisEquipos.classList.remove("hidden");
          const mios = asignacionesData.filter(
            (a) =>
              a.trabajador_id === sesion.usuario.id && a.estado === "activa",
          );
          listaMisEquipos.innerHTML = mios.length
            ? mios
                .map((m) => {
                  const fechas = fechasAsignacion(m);
                  return `
                  <div class="alert-box" style="margin-bottom:8px;">
                    <strong>${m.activos?.nombre || m.activo_nombre || "Equipo"}</strong>
                    · Entrega: ${fechas.inicio ? new Date(fechas.inicio).toLocaleDateString() : "N/A"}
                    · Devolución est.: <strong>${fechas.finEstimada ? new Date(fechas.finEstimada).toLocaleDateString() : "Sin límite"}</strong>
                  </div>`;
                })
                .join("")
            : '<p class="text-muted">No tienes equipos asignados actualmente.</p>';
        } else {
          cardMisEquipos.classList.add("hidden");
        }
      }
    } catch (err) {
      console.error("Error al cargar datos:", err.message);
    }
  }

  function renderActivosFiltrados() {
    const filtro = (document.getElementById("buscar-activo-input")?.value || "")
      .toLowerCase()
      .trim();
    const filtrados = activosData.filter(
      (a) =>
        !filtro ||
        (a.nombre || "").toLowerCase().includes(filtro) ||
        (a.codigo_qr || "").toLowerCase().includes(filtro) ||
        (a.numero_serie || "").toLowerCase().includes(filtro) ||
        (a.ubicacion || "").toLowerCase().includes(filtro),
    );

    renderActivosTable(filtrados, {
      onQr: (id) => {
        const act = activosData.find((x) => x.id === id);
        if (!act) return;
        openQrCardModal({
          badge: "ACTIVO REGISTRADO",
          title: act.nombre,
          subtitle: `Código: ${act.codigo_qr || "Sin código"} · Serie: ${act.numero_serie || "N/A"}`,
          detail: `Ubicación: ${act.ubicacion || "Sin asignar"} | Estado: ${act.estado}`,
          payload: buildAssetQrPayload(act),
          filename: `QR-Activo-${act.codigo_qr || act.id}.png`,
        });
        refreshIcons();
      },
      onDelete: async (id) => {
        await api.deleteActivo(id);
        cargarTodo();
      },
      onChangeEstado: async (id, nuevoEstado) => {
        await api.updateActivo(id, { estado: nuevoEstado });
        cargarTodo();
      },
    });
    const gridEmp = document.getElementById("grid-activos-empleado");
    if (gridEmp) {
      if (sesion?.usuario?.rol === "empleado") {
        gridEmp.classList.remove("hidden");
        gridEmp.innerHTML = filtrados.length
          ? filtrados
              .map(
                (a) => `
              <div class="empleado-asset-card">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                  <div>
                    <small class="text-muted"><code>${a.codigo_qr || "SIN-QR"}</code></small>
                    <h4 style="margin:4px 0 0 0;">${a.nombre}</h4>
                  </div>
                  ${getGhostBadgeHtml(a.estado)}
                </div>
                <div style="font-size:0.85rem;color:#94a3b8;line-height:1.5;">
                  <div><strong>Ubicación:</strong> ${a.ubicacion || "Almacén"}</div>
                  <div><strong>Serie:</strong> ${a.numero_serie || "N/A"}</div>
                </div>
              </div>`,
              )
              .join("")
          : '<p class="text-muted">No hay equipos que coincidan con tu búsqueda.</p>';
      } else {
        gridEmp.classList.add("hidden");
      }
    }
  }
  function renderTrabajadoresFiltrados() {
    const filtro = (
      document.getElementById("buscar-trabajador-input")?.value || ""
    )
      .toLowerCase()
      .trim();
    const filtrados = trabajadoresData.filter(
      (u) =>
        !filtro ||
        (u.nombre || "").toLowerCase().includes(filtro) ||
        (u.correo || "").toLowerCase().includes(filtro) ||
        (u.rol || "").toLowerCase().includes(filtro),
    );

    renderTrabajadoresTable(filtrados, {
      onQr: (id) => {
        const u = trabajadoresData.find((x) => x.id === id);
        if (!u) return;
        openQrCardModal({
          badge: "CREDENCIAL TRABAJADOR",
          title: u.nombre,
          subtitle: `Rol: ${u.rol} · ${u.correo}`,
          detail: `ID: ${u.id} | Estado: ${u.activo ? "Activo" : "Inactivo"}`,
          payload: buildWorkerQrPayload(u),
          filename: `QR-Trabajador-${u.nombre.replace(/\s+/g, "_")}.png`,
        });
        refreshIcons();
      },
    });
  }

  document
    .getElementById("buscar-activo-input")
    .addEventListener("input", renderActivosFiltrados);
  document
    .getElementById("buscar-trabajador-input")
    .addEventListener("input", renderTrabajadoresFiltrados);

  document
    .getElementById("form-activo")

    .addEventListener("submit", async (e) => {
      e.preventDefault();
      await api.createActivo({
        licencia_id: licencia.id,
        nombre: document.getElementById("act-nombre").value.trim(),
        numero_serie: document.getElementById("act-serie").value.trim(),
        ubicacion: document.getElementById("act-ubicacion").value.trim(),
        valor: Number(document.getElementById("act-valor").value || 0),
      });
      e.target.reset();
      cargarTodo();
    });
  const formAsignar = document.getElementById("form-asignar-activo");
  if (formAsignar) {
    formAsignar.addEventListener("submit", async (e) => {
      e.preventDefault();
      const activo_id = document.getElementById("asig-activo-id").value;
      const trabajador_id = document.getElementById("asig-trabajador-id").value;
      const devolucion_estimada =
        document.getElementById("asig-devolucion")?.value || null;
      if (!activo_id || !trabajador_id) return;

      await api.createAsignacion({
        activo_id,
        trabajador_id,
        entregado_por: sesion?.usuario?.id || null,
        devolucion_estimada,
      });
      e.target.reset();
      cargarTodo();
    });
  }

  document
    .getElementById("form-trabajador")
    .addEventListener("submit", async (e) => {
      e.preventDefault();
      await api.registerUsuario({
        licencia_id: licencia.id,
        nombre: document.getElementById("usr-nombre").value.trim(),
        correo: document.getElementById("usr-correo").value.trim(),
        password: document.getElementById("usr-password").value,
        rol: document.getElementById("usr-rol").value,
      });
      e.target.reset();
      cargarTodo();
    });

  document
    .getElementById("btn-descargar-qr")
    .addEventListener("click", downloadCurrentQrPng);
  document
    .getElementById("btn-imprimir-qr")
    .addEventListener("click", printCurrentQrCard);
  document
    .getElementById("btn-cerrar-qr")
    .addEventListener("click", closeQrCardModal);

  document
    .getElementById("form-mensaje-ayuda")
    .addEventListener("submit", (e) => {
      e.preventDefault();
      mensajesLocales.unshift({
        asunto: document.getElementById("msg-asunto").value.trim(),
        mensaje: document.getElementById("msg-texto").value.trim(),
        fecha: new Date().toLocaleString(),
      });
      localStorage.setItem(
        "ghostpass_mensajes_ayuda",
        JSON.stringify(mensajesLocales),
      );
      e.target.reset();
      renderMensajesLista(mensajesLocales);
    });

  document
    .getElementById("form-reporte-ayuda")
    .addEventListener("submit", async (e) => {
      e.preventDefault();
      await api.createIncidente({
        reportado_por: sesion?.usuario?.id || null,
        tipo: document.getElementById("rep-tipo").value,
        descripcion: document.getElementById("rep-desc").value.trim(),
        estado: "abierto",
      });
      e.target.reset();
      cargarTodo();
    });

  function initConfiguracion() {
    const themeEl = document.getElementById("cfg-theme");
    const textColorEl = document.getElementById("cfg-text-color");
    const fontFamilyEl = document.getElementById("cfg-font-family");
    const fontSizeEl = document.getElementById("cfg-font-size");

    themeEl.value = apariencia.theme;
    textColorEl.value = apariencia.textColor;
    fontFamilyEl.value = apariencia.fontFamily;
    fontSizeEl.value = apariencia.fontSize;

    const updateStyle = () => {
      apariencia = applyAppearance({
        theme: themeEl.value,
        textColor: textColorEl.value,
        fontFamily: fontFamilyEl.value,
        fontSize: fontSizeEl.value,
      });
    };

    [themeEl, textColorEl, fontFamilyEl, fontSizeEl].forEach((el) =>
      el.addEventListener("change", updateStyle),
    );

    document.getElementById("info-app-detalle").innerHTML = `
    <p><strong>Aplicación:</strong> ${CONFIG.APP_INFO.nombre} (v${CONFIG.APP_INFO.version})</p>
    <p><strong>Organización:</strong> ${CONFIG.APP_INFO.organizacion}</p>
    <p class="text-muted">${CONFIG.APP_INFO.descripcion}</p>
    <p><strong>Equipo de trabajo:</strong></p>
    <ul>${CONFIG.APP_INFO.equipo.map((item) => `<li>${item}</li>`).join("")}</ul>
  `;

    const container = document.getElementById("tarjeta-permisos-hw");
    container.innerHTML = HARDWARE_DEVICES.map((item) => {
      const current = permisos[item.key] || {
        enabled: false,
        source: "propio",
      };
      return `
      <div class="card" style="padding:14px;margin-bottom:0">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <strong>${item.label}</strong>
          <label style="font-size:0.85rem">
            <input type="checkbox" data-hw-toggle="${item.key}" ${current.enabled ? "checked" : ""} />
            Activar
          </label>
        </div>

        <div style="margin-top:10px">
          <label style="font-size:0.82rem" class="text-muted">Tipo de equipo:</label>
          <select class="select" data-hw-source="${item.key}">
            <option value="propio" ${current.source === "propio" ? "selected" : ""}>Mismo equipo</option>
            <option value="externo" ${current.source === "externo" ? "selected" : ""}>Equipo externo</option>
          </select>
        </div>

        <div id="hw-alert-${item.key}" class="hidden"></div>
      </div>
    `;
    }).join("");

    HARDWARE_DEVICES.forEach((item) => {
      const toggleEl = container.querySelector(
        `[data-hw-toggle="${item.key}"]`,
      );
      const sourceEl = container.querySelector(
        `[data-hw-source="${item.key}"]`,
      );

      const evaluar = async () => {
        permisos[item.key] = {
          enabled: toggleEl.checked,
          source: sourceEl.value,
        };
        savePermissions(permisos);

        const alertBox = document.getElementById(`hw-alert-${item.key}`);
        if (!toggleEl.checked) {
          alertBox.className = "hidden";
          alertBox.textContent = "";
          return;
        }

        const status = await evaluateHardwareDevice(item.key, sourceEl.value);
        if (!status.ok && status.warning) {
          alertBox.className = "alert-box";
          alertBox.textContent = `Alerta: ${status.warning}`;
        } else if (status.warning) {
          alertBox.className = "alert-box";
          alertBox.textContent = status.warning;
        } else {
          alertBox.className = "badge badge-ok";
          alertBox.style.marginTop = "10px";
          alertBox.textContent = "Disponible en este equipo";
        }
      };

      toggleEl.addEventListener("change", evaluar);
      sourceEl.addEventListener("change", evaluar);
      if (toggleEl.checked) evaluar();
    });
  }
  let html5QrScanner = null;

  function detenerEscaner() {
    if (html5QrScanner) {
      html5QrScanner
        .stop()
        .then(() => {
          html5QrScanner.clear();
          html5QrScanner = null;
        })
        .catch(() => {});
    }
  }

  const btnEscaner = document.getElementById("qa-escaner");
  if (btnEscaner) {
    btnEscaner.addEventListener("click", () => {
      const modal = document.getElementById("scanner-modal");
      const resultBox = document.getElementById("scan-result-box");
      resultBox.classList.add("hidden");
      resultBox.innerHTML = "";
      modal.classList.add("open");

      if (typeof Html5Qrcode !== "function") {
        resultBox.classList.remove("hidden");
        resultBox.textContent = "Cargando motor de cámara, intenta de nuevo...";
        return;
      }

      html5QrScanner = new Html5Qrcode("qr-reader");
      html5QrScanner
        .start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decodedText) => {
            detenerEscaner();
            let codigo = decodedText.trim();
            let idParsed = null;

            try {
              const parsed = JSON.parse(codigo);
              if (parsed && parsed.id) idParsed = parsed.id;
              if (parsed && parsed.qr) codigo = parsed.qr;
            } catch {
              // El código leído no es JSON, se busca como texto plano
            }

            const activo = activosData.find(
              (a) =>
                a.id === idParsed ||
                a.codigo_qr === codigo ||
                `GP-${a.id}` === codigo,
            );
            const trabajador = trabajadoresData.find(
              (u) => u.id === idParsed || `GP-USR-${u.id}` === codigo,
            );

            resultBox.classList.remove("hidden");

            if (activo) {
              const movs = asignacionesData.filter(
                (x) => x.activo_id === activo.id,
              );
              const asigActiva = movs.find((x) => x.estado === "activa");

              const fmt = (d) =>
                d ? new Date(d).toLocaleDateString() : "Sin fecha";

              const movsHtml = movs.length
                ? movs
                    .map((m) => {
                      const emp =
                        trabajadoresData.find((u) => u.id === m.trabajador_id)
                          ?.nombre ||
                        m.trabajador_nombre ||
                        "Trabajador";
                      const fechas = fechasAsignacion(m);
                      const inicio = fmt(fechas.inicio);
                      const fin = fechas.finReal
                        ? fmt(fechas.finReal)
                        : fechas.finEstimada
                          ? `Est. ${fmt(fechas.finEstimada)}`
                          : "En curso";
                      return `<li style="margin-bottom:4px;"><strong>${emp}</strong> · Inicio: ${inicio} → Fin: ${fin} (<em>${m.estado}</em>)</li>`;
                    })
                    .join("")
                : "<li>Sin movimientos registrados aún.</li>";

              const accionRapidaHtml = asigActiva
                ? `
                  <div style="margin-top:12px;padding-top:10px;border-top:1px solid rgba(148,163,184,0.2);">
                    <button id="btn-scan-devolver" type="button" class="btn btn-primary btn-block">
                      Registrar Devolución Ahora
                    </button>
                  </div>
                `
                : `
                  <div style="margin-top:12px;padding-top:10px;border-top:1px solid rgba(148,163,184,0.2);">
                    <label style="font-size:0.85rem;display:block;margin-bottom:6px;">
                      <strong>Prestar equipo a trabajador:</strong>
                      <select id="scan-select-trabajador" class="select" style="margin-top:4px;">
                        <option value="">Selecciona trabajador...</option>
                        ${trabajadoresData
                          .filter((u) => u.activo)
                          .map(
                            (u) =>
                              `<option value="${u.id}">${u.nombre} (${u.rol})</option>`,
                          )
                          .join("")}
                      </select>
                    </label>
                    <input id="scan-devolucion-est" class="input" type="date" style="margin-bottom:8px;" />
                    <button id="btn-scan-prestar" type="button" class="btn btn-primary btn-block">
                      Asignar Equipo Ahora
                    </button>
                  </div>
                `;

              resultBox.innerHTML = `
                <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid rgba(148,163,184,0.2);">
                  <img src="/logo.png" alt="Vista Activo" style="width:52px;height:52px;border-radius:10px;object-fit:cover;background:#fff;padding:4px;" />
                  <div>
                    <span class="badge ${asigActiva ? "badge-warn" : "badge-ok"}">${(activo.estado || "disponible").toUpperCase()}</span>
                    <h4 style="margin:4px 0 0 0;">${activo.nombre}</h4>
                    <small class="text-muted">QR: ${activo.codigo_qr || "N/A"}</small>
                  </div>
                </div>
                <div style="font-size:0.88rem;line-height:1.5;">
                  <div><strong>Número de serie:</strong> ${activo.numero_serie || "N/A"}</div>
                  <div><strong>Ubicación actual:</strong> ${activo.ubicacion || "Sin asignar"}</div>
                  <div><strong>Valor registrado:</strong> $${Number(activo.valor || 0).toLocaleString()}</div>
                  <div><strong>Fecha de registro:</strong> ${fmt(activo.created_at)}</div>
                </div>
                <div style="margin-top:10px;padding-top:8px;border-top:1px solid rgba(148,163,184,0.2);">
                  <strong style="font-size:0.85rem;">Historial de Movimientos (Inicio → Fin):</strong>
                  <ul style="margin:6px 0 0 16px;padding:0;font-size:0.82rem;">${movsHtml}</ul>
                </div>
                ${accionRapidaHtml}
              `;

              const btnDevolverScan =
                document.getElementById("btn-scan-devolver");
              if (btnDevolverScan && asigActiva) {
                btnDevolverScan.addEventListener("click", async () => {
                  btnDevolverScan.disabled = true;
                  btnDevolverScan.textContent = "Procesando devolución...";
                  await api.devolverAsignacion(asigActiva.id);
                  await cargarTodo();
                  document
                    .getElementById("scanner-modal")
                    .classList.remove("open");
                });
              }

              const btnPrestarScan =
                document.getElementById("btn-scan-prestar");
              if (btnPrestarScan) {
                btnPrestarScan.addEventListener("click", async () => {
                  const trabId = document.getElementById(
                    "scan-select-trabajador",
                  )?.value;
                  const devEst =
                    document.getElementById("scan-devolucion-est")?.value ||
                    null;
                  if (!trabId) return;
                  btnPrestarScan.disabled = true;
                  btnPrestarScan.textContent = "Asignando...";
                  await api.createAsignacion({
                    activo_id: activo.id,
                    trabajador_id: trabId,
                    entregado_por: sesion?.usuario?.id || null,
                    devolucion_estimada: devEst,
                  });
                  await cargarTodo();
                  document
                    .getElementById("scanner-modal")
                    .classList.remove("open");
                });
              }
            } else if (trabajador) {
              const movs = asignacionesData.filter(
                (x) => x.trabajador_id === trabajador.id,
              );
              const movsHtml = movs.length
                ? movs
                    .map((m) => {
                      const actNom =
                        activosData.find((a) => a.id === m.activo_id)?.nombre ||
                        m.activo_nombre ||
                        "Activo";
                      const fechas = fechasAsignacion(m);
                      const inicio = fechas.inicio
                        ? new Date(fechas.inicio).toLocaleDateString()
                        : "Sin fecha";
                      const fin = fechas.finReal
                        ? new Date(fechas.finReal).toLocaleDateString()
                        : "En posesión";
                      return `<li style="margin-bottom:4px;"><strong>${actNom}</strong> · Inicio: ${inicio} → Fin: ${fin} (<em>${m.estado}</em>)</li>`;
                    })
                    .join("")
                : "<li>Sin activos asignados actualmente.</li>";

              resultBox.innerHTML = `
                <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid rgba(148,163,184,0.2);">
                  <img src="/logo.png" alt="Credencial" style="width:52px;height:52px;border-radius:10px;object-fit:cover;background:#fff;padding:4px;" />
                  <div>
                    <span class="badge badge-ok">${trabajador.activo ? "PERSONAL ACTIVO" : "INACTIVO"}</span>
                    <h4 style="margin:4px 0 0 0;">${trabajador.nombre}</h4>
                    <small class="text-muted">Rol: ${trabajador.rol.toUpperCase()}</small>
                  </div>
                </div>
                <div style="font-size:0.88rem;line-height:1.5;">
                  <div><strong>Correo:</strong> ${trabajador.correo}</div>
                  <div><strong>ID Sistema:</strong> ${trabajador.id}</div>
                </div>
                <div style="margin-top:10px;padding-top:8px;border-top:1px solid rgba(148,163,184,0.2);">
                  <strong style="font-size:0.85rem;">Historial de Equipos Asignados (Inicio → Fin):</strong>
                  <ul style="margin:6px 0 0 16px;padding:0;font-size:0.82rem;">${movsHtml}</ul>
                </div>
              `;
            } else {
              resultBox.innerHTML = `
              <div style="margin-bottom:8px;">
                <span class="badge badge-warn">QR NUEVO DETECTADO</span>
                <h4 style="margin:6px 0 2px 0;">Registrar equipo con este QR</h4>
                <small class="text-muted">Código: <code>${codigo}</code></small>
              </div>
              <div class="stack-form" style="gap:8px;margin-top:8px;">
                <input id="scan-new-nombre" class="input" placeholder="Nombre del equipo (ej. Taladro Bosch)" />
                <input id="scan-new-serie" class="input" placeholder="Número de serie (opcional)" />
                <input id="scan-new-ubicacion" class="input" placeholder="Ubicación (ej. Almacén B)" />
                <button id="btn-scan-crear-activo" type="button" class="btn btn-primary btn-block">
                  Guardar Nuevo Activo con este QR
                </button>
              </div>
            `;
              document
                .getElementById("btn-scan-crear-activo")
                ?.addEventListener("click", async () => {
                  const nombre = document
                    .getElementById("scan-new-nombre")
                    ?.value.trim();
                  if (!nombre) return;
                  await api.createActivo({
                    nombre,
                    codigo_qr: codigo,
                    numero_serie:
                      document.getElementById("scan-new-serie")?.value.trim() ||
                      null,
                    ubicacion:
                      document
                        .getElementById("scan-new-ubicacion")
                        ?.value.trim() || "Almacén General",
                    estado: "disponible",
                  });
                  await cargarTodo();
                  document
                    .getElementById("scanner-modal")
                    .classList.remove("open");
                });
            }
          },

          () => {},
        )
        .catch((err) => {
          resultBox.classList.remove("hidden");
          resultBox.textContent =
            "Permite el acceso a la cámara en tu dispositivo: " + err;
        });
    });
  }

  const btnCerrarScanner = document.getElementById("btn-cerrar-scanner");
  if (btnCerrarScanner) {
    btnCerrarScanner.addEventListener("click", () => {
      detenerEscaner();
      document.getElementById("scanner-modal").classList.remove("open");
    });
  }

  initConfiguracion();
  syncAccessScreens();
  refreshIcons();
}
