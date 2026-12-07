import GhostMascot from "./components/GhostMascot";
import { useEffect } from "react";
import { initGhostPassApp } from "./js/app.js";

export default function App() {
  useEffect(() => {
    initGhostPassApp();
  }, []);

  return (
    <>
      <section id="screen-licencia" className="auth-screen">
        <div className="auth-card">
          <img
            src="/logo-dark.png"
            alt="GhostPass"
            className="brand-logo-img"
          />

          <div className="brand-badge">
            <i data-lucide="shield-check"></i>
            <span>GhostPass SaaS</span>
          </div>
          <h2>Validación de Licencia</h2>
          <p className="text-muted">
            Ingresa el ID de la licencia SaaS asignada a tu organización.
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "8px",
              marginBottom: "14px",
            }}
          >
            <button id="tab-login-empleado" type="button" className="btn">
              Soy Empleado
            </button>
            <button
              id="tab-login-admin"
              type="button"
              className="btn btn-secondary"
            >
              Administrador
            </button>
          </div>

          <form id="form-login-empleado" className="stack-form">
            <label>
              Correo de trabajador
              <input
                id="emp-correo"
                className="input"
                type="email"
                placeholder="empleado@empresa.com"
                required
              />
            </label>
            <label>
              PIN de acceso (4 dígitos)
              <input
                id="emp-pin"
                className="input"
                type="password"
                maxLength={6}
                placeholder="1234"
                required
              />
            </label>
            <button type="submit" className="btn btn-block">
              Consultar Equipos
            </button>
          </form>

          <form id="form-licencia-acceso" className="stack-form hidden">
            <label>
              ID de licencia
              <input
                id="input-licencia-id"
                className="input"
                type="text"
                placeholder="Ej. 11111111-1111-4111-8111-111111111111"
                required
              />
            </label>
            <p id="licencia-error" className="error-text"></p>
            <button type="submit" className="btn btn-primary btn-block">
              <i data-lucide="key-round"></i>
              <span>Validar licencia</span>
            </button>
          </form>
        </div>
      </section>
      <section id="screen-login" className="auth-screen hidden">
        <div className="auth-card">
          <div className="brand-badge">
            <i data-lucide="lock"></i>
            <span>Acceso Autorizado</span>
          </div>
          <h2>Iniciar Sesión</h2>
          <p id="login-licencia-info" className="text-muted"></p>
          <form id="form-login-admin" className="stack-form">
            <label>
              Correo electrónico
              <input
                id="login-correo"
                className="input"
                type="email"
                placeholder="usuario@empresa.com"
                required
              />
            </label>
            <label>
              Contraseña
              <input
                id="login-password"
                className="input"
                type="password"
                placeholder="••••••••"
                required
              />
            </label>
            <p id="login-error" className="error-text"></p>
            <button type="submit" className="btn btn-primary btn-block">
              <i data-lucide="log-in"></i>
              <span>Ingresar</span>
            </button>
            <button
              type="button"
              id="btn-cambiar-licencia"
              className="btn btn-secondary btn-block"
            >
              <i data-lucide="arrow-left-right"></i>
              <span>Cambiar licencia</span>
            </button>
          </form>
        </div>
      </section>
      <div id="screen-app" className="app-shell hidden">
        <aside className="sidebar">
          <div className="sidebar-top">
            <div
              className="sidebar-brand"
              style={{ flexDirection: "column", alignItems: "flex-start" }}
            >
              <img
                src="/logo-dark.png"
                alt="GhostPass"
                className="brand-logo-img"
              />
              <small id="admin-badge-name" className="text-muted"></small>
            </div>

            <nav className="sidebar-nav">
              <button className="nav-item active" data-nav="dashboard">
                <i data-lucide="layout-dashboard"></i>
                <span>Dashboard</span>
              </button>
              <button className="nav-item" data-nav="activos">
                <i data-lucide="package"></i>
                <span>Activos</span>
              </button>
              <button className="nav-item" data-nav="trabajadores">
                <i data-lucide="users"></i>
                <span>Trabajadores</span>
              </button>
              <button className="nav-item" data-nav="ayuda">
                <i data-lucide="life-buoy"></i>
                <span>Ayuda y FAQ</span>
              </button>
              <button className="nav-item" data-nav="configuracion">
                <i data-lucide="settings"></i>
                <span>Configuración</span>
              </button>
            </nav>
          </div>

          <button
            id="btn-cerrar-sesion"
            className="btn btn-secondary btn-block"
          >
            <i data-lucide="log-out"></i>
            <span>Cerrar sesión</span>
          </button>
        </aside>

        <main className="main-content">
          <header className="mobile-header">
            <div className="mobile-brand">
              <i data-lucide="qr-code"></i>
              <strong>GhostPass</strong>
            </div>
            <button
              id="btn-cerrar-sesion-mobile"
              className="btn btn-secondary btn-sm"
              onClick={() =>
                document.getElementById("btn-cerrar-sesion")?.click()
              }
            >
              <i data-lucide="log-out"></i>
              <span>Salir</span>
            </button>
          </header>

          <section data-module="dashboard" className="module-section">
            <div className="section-header">
              <div>
                <h2>Dashboard</h2>
                <p className="text-muted">Resumen operativo en tiempo real</p>
              </div>
              <GhostMascot
                estado="tranquilo"
                size={50}
                label="GhostPass Activo"
              />
            </div>

            <div className="kpi-grid">
              <div className="card kpi-card">
                <div className="kpi-icon">
                  <i data-lucide="boxes"></i>
                </div>
                <div className="kpi-meta">
                  <small className="text-muted">Total Activos</small>
                  <div id="kpi-total" className="kpi-value">
                    0
                  </div>
                </div>
              </div>
              <div className="card kpi-card">
                <div className="kpi-icon">
                  <i data-lucide="user-check"></i>
                </div>
                <div className="kpi-meta">
                  <small className="text-muted">Asignados</small>
                  <div id="kpi-asignados" className="kpi-value">
                    0
                  </div>
                </div>
              </div>
              <div className="card kpi-card">
                <div className="kpi-icon">
                  <i data-lucide="users"></i>
                </div>
                <div className="kpi-meta">
                  <small className="text-muted">Trabajadores</small>
                  <div id="kpi-trabajadores" className="kpi-value">
                    0
                  </div>
                </div>
              </div>
              <div className="card kpi-card">
                <div className="kpi-icon kpi-icon-warn">
                  <i data-lucide="alert-triangle"></i>
                </div>
                <div className="kpi-meta">
                  <small className="text-muted">Incidentes Abiertos</small>
                  <div id="kpi-incidentes" className="kpi-value">
                    0
                  </div>
                </div>
              </div>
            </div>
            <div
              id="card-mis-equipos"
              className="card hidden"
              style={{ marginTop: "16px" }}
            >
              <h3>Mis Equipos Asignados</h3>
              <p className="text-muted">
                Herramientas y equipos actualmente bajo tu resguardo
              </p>
              <div
                id="lista-mis-equipos"
                style={{ marginBottom: "10px" }}
              ></div>
            </div>

            <div className="dashboard-split">
              <div className="card">
                <h3 className="card-title">
                  <i data-lucide="zap"></i> Accesos rápidos
                </h3>
                <div className="quick-grid">
                  <button id="qa-escaner" className="btn btn-primary quick-btn">
                    <i data-lucide="scan-line"></i>
                    <span>Escanear QR</span>
                  </button>
                  <button
                    id="qa-historial"
                    className="btn btn-secondary quick-btn"
                  >
                    <i data-lucide="history"></i>
                    <span>Historial</span>
                  </button>
                  <button
                    id="qa-busqueda"
                    className="btn btn-secondary quick-btn"
                  >
                    <i data-lucide="search"></i>
                    <span>Búsqueda</span>
                  </button>
                  <button
                    id="qa-alertas"
                    className="btn btn-secondary quick-btn"
                  >
                    <i data-lucide="bell-ring"></i>
                    <span>Módulo de Alerta</span>
                  </button>
                  <button
                    id="qa-reportes"
                    className="btn btn-secondary quick-btn"
                  >
                    <i data-lucide="file-warning"></i>
                    <span>Módulo de Reporte</span>
                  </button>
                </div>
              </div>

              <div id="panel-alertas-dashboard" className="card">
                <h3 className="card-title">
                  <i data-lucide="shield-alert"></i> Módulo de Alertas
                </h3>
                <div id="lista-alertas-dashboard"></div>
              </div>
            </div>
          </section>

          <section data-module="activos" className="module-section hidden">
            <div className="section-header">
              <div>
                <h2>Activos</h2>
                <p className="text-muted">
                  Inventario, generación de QR e historial
                </p>
              </div>
              <div className="subtabs">
                <button
                  className="subtab-btn active"
                  data-group="activos"
                  data-subtab="crud"
                >
                  <i data-lucide="qr-code"></i> CRUD y Tarjeta QR
                </button>
                <button
                  className="subtab-btn"
                  data-group="activos"
                  data-subtab="historial"
                >
                  <i data-lucide="history"></i> Historial de Activos
                </button>
              </div>
            </div>

            <div
              data-subpanel="activos"
              data-panel="crud"
              className="module-stack"
            >
              <div className="card search-card">
                <label>
                  Búsqueda rápida de activos
                  <input
                    id="buscar-activo-input"
                    className="input"
                    type="search"
                    placeholder="Buscar por nombre, código QR, serie o ubicación..."
                  />
                </label>
              </div>

              <form id="form-activo" className="card form-panel">
                <h3 className="card-title">
                  <i data-lucide="plus-circle"></i> Nuevo activo
                </h3>
                <div className="form-grid-4">
                  <label>
                    Nombre del activo
                    <input
                      id="act-nombre"
                      className="input"
                      type="text"
                      placeholder="Ej. Laptop Dell Latitude"
                      required
                    />
                  </label>
                  <label>
                    Número de serie
                    <input
                      id="act-serie"
                      className="input"
                      type="text"
                      placeholder="Ej. SN-00123"
                      required
                    />
                  </label>
                  <label>
                    Ubicación
                    <input
                      id="act-ubicacion"
                      className="input"
                      type="text"
                      placeholder="Ej. Oficina Central"
                    />
                  </label>
                  <label>
                    Valor
                    <input
                      id="act-valor"
                      className="input"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                    />
                  </label>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    <i data-lucide="plus-circle"></i>
                    <span>Guardar Activo</span>
                  </button>
                </div>
              </form>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>QR</th>
                      <th>Activo</th>
                      <th>Serie</th>
                      <th>Ubicación</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody id="tabla-activos"></tbody>
                </table>
              </div>
            </div>

            <div
              id="grid-activos-empleado"
              className="empleado-cards-grid hidden"
            ></div>

            <div
              data-subpanel="activos"
              data-panel="historial"
              className="hidden"
            >
              <form
                id="form-asignar-activo"
                className="card form-panel"
                style={{ marginBottom: "16px" }}
              >
                <h3 className="card-title">
                  <i data-lucide="user-check"></i> Asignar activo a trabajador
                </h3>
                <div className="form-grid-4">
                  <label>
                    Activo disponible
                    <select id="asig-activo-id" className="select" required>
                      <option value="">Selecciona un activo...</option>
                    </select>
                  </label>
                  <label>
                    Trabajador
                    <select id="asig-trabajador-id" className="select" required>
                      <option value="">Selecciona un trabajador...</option>
                    </select>
                  </label>
                  <label>
                    Devolución estimada
                    <input id="asig-devolucion" className="input" type="date" />
                  </label>
                  <div
                    className="form-actions"
                    style={{ alignItems: "flex-end" }}
                  >
                    <button type="submit" className="btn btn-primary btn-block">
                      <i data-lucide="check-circle"></i>
                      <span>Asignar Activo</span>
                    </button>
                  </div>
                </div>
              </form>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Activo</th>
                      <th>Trabajador</th>
                      <th>Fecha</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody id="tabla-historial-activos"></tbody>
                </table>
              </div>
            </div>
          </section>

          <section data-module="trabajadores" className="module-section hidden">
            <div className="section-header">
              <div>
                <h2>Trabajadores</h2>
                <p className="text-muted">
                  Personal autorizado, credenciales QR e historial
                </p>
              </div>
              <div className="subtabs">
                <button
                  className="subtab-btn active"
                  data-group="trabajadores"
                  data-subtab="crud"
                >
                  <i data-lucide="id-card"></i> CRUD y Tarjeta QR
                </button>
                <button
                  className="subtab-btn"
                  data-group="trabajadores"
                  data-subtab="historial"
                >
                  <i data-lucide="history"></i> Historial de Trabajadores
                </button>
              </div>
            </div>

            <div
              data-subpanel="trabajadores"
              data-panel="crud"
              className="module-stack"
            >
              <div className="card search-card">
                <label>
                  Búsqueda rápida de trabajadores
                  <input
                    id="buscar-trabajador-input"
                    className="input"
                    type="search"
                    placeholder="Buscar por nombre, correo o rol..."
                  />
                </label>
              </div>

              <form id="form-trabajador" className="card form-panel">
                <h3 className="card-title">
                  <i data-lucide="user-plus"></i> Registrar trabajador
                </h3>
                <div className="form-grid-4">
                  <label>
                    Nombre completo
                    <input
                      id="usr-nombre"
                      className="input"
                      type="text"
                      placeholder="Nombre y apellido"
                      required
                    />
                  </label>
                  <label>
                    Correo electrónico
                    <input
                      id="usr-correo"
                      className="input"
                      type="email"
                      placeholder="trabajador@empresa.com"
                      required
                    />
                  </label>
                  <label>
                    Contraseña
                    <input
                      id="usr-password"
                      className="input"
                      type="password"
                      placeholder="••••••••"
                      required
                    />
                  </label>
                  <label>
                    Rol
                    <select id="usr-rol" className="select">
                      <option value="trabajador">Trabajador</option>
                      <option value="supervisor">Supervisor</option>
                      <option value="admin">Admin</option>
                    </select>
                  </label>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    <i data-lucide="user-plus"></i>
                    <span>Registrar Trabajador</span>
                  </button>
                </div>
              </form>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Correo</th>
                      <th>Rol</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody id="tabla-trabajadores"></tbody>
                </table>
              </div>
            </div>

            <div
              data-subpanel="trabajadores"
              data-panel="historial"
              className="hidden"
            >
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Trabajador</th>
                      <th>Activo</th>
                      <th>Fecha</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody id="tabla-historial-trabajadores"></tbody>
                </table>
              </div>
            </div>
          </section>

          <section data-module="ayuda" className="module-section hidden">
            <div className="section-header">
              <div>
                <h2>Ayuda y Preguntas Frecuentes</h2>
                <p className="text-muted">
                  Soporte técnico, reportes e información
                </p>
              </div>
              <div className="subtabs">
                <button
                  className="subtab-btn active"
                  data-group="ayuda"
                  data-subtab="mensajes"
                >
                  <i data-lucide="message-square"></i> Mensajes
                </button>
                <button
                  className="subtab-btn"
                  data-group="ayuda"
                  data-subtab="reportes"
                >
                  <i data-lucide="file-warning"></i> Reportes
                </button>
                <button
                  className="subtab-btn"
                  data-group="ayuda"
                  data-subtab="faq"
                >
                  <i data-lucide="help-circle"></i> Preguntas Frecuentes
                </button>
              </div>
            </div>

            <div
              data-subpanel="ayuda"
              data-panel="mensajes"
              className="module-stack"
            >
              <form id="form-mensaje-ayuda" className="card form-panel">
                <h3 className="card-title">
                  <i data-lucide="send"></i> Enviar mensaje de soporte
                </h3>
                <div className="stack-form">
                  <label>
                    Asunto
                    <input
                      id="msg-asunto"
                      className="input"
                      type="text"
                      placeholder="Asunto del mensaje"
                      required
                    />
                  </label>
                  <label>
                    Mensaje
                    <textarea
                      id="msg-texto"
                      className="textarea"
                      rows="3"
                      placeholder="Escribe tu mensaje..."
                      required
                    ></textarea>
                  </label>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    <i data-lucide="send"></i>
                    <span>Enviar mensaje</span>
                  </button>
                </div>
              </form>
              <div id="lista-mensajes-ayuda"></div>
            </div>

            <div
              data-subpanel="ayuda"
              data-panel="reportes"
              className="hidden module-stack"
            >
              <form id="form-reporte-ayuda" className="card form-panel">
                <h3 className="card-title">
                  <i data-lucide="alert-octagon"></i> Nuevo reporte / incidente
                </h3>
                <div className="stack-form">
                  <label>
                    Tipo de reporte
                    <select id="rep-tipo" className="select">
                      <option value="Falla de activo">Falla de activo</option>
                      <option value="Extravío o robo">Extravío o robo</option>
                      <option value="Incidencia operativa">
                        Incidencia operativa
                      </option>
                    </select>
                  </label>
                  <label>
                    Descripción
                    <textarea
                      id="rep-desc"
                      className="textarea"
                      rows="3"
                      placeholder="Describe el reporte..."
                      required
                    ></textarea>
                  </label>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    <i data-lucide="plus-circle"></i>
                    <span>Registrar reporte</span>
                  </button>
                </div>
              </form>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Tipo</th>
                      <th>Descripción</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody id="tabla-reportes-ayuda"></tbody>
                </table>
              </div>
            </div>

            <div data-subpanel="ayuda" data-panel="faq" className="hidden">
              <div className="card faq-list">
                <h3 className="card-title">
                  <i data-lucide="book-open"></i> Preguntas Frecuentes (FAQ)
                </h3>
                <div className="faq-item">
                  <strong>
                    ¿Cómo genero y descargo la tarjeta QR de un activo o
                    trabajador?
                  </strong>
                  <p className="text-muted">
                    Ve a Activos o Trabajadores y haz clic en "Tarjeta QR".
                    Dentro de la ventana podrás descargar la imagen PNG o
                    imprimirla.
                  </p>
                </div>
                <div className="faq-item">
                  <strong>¿Cómo cambio el fondo o el tamaño de letra?</strong>
                  <p className="text-muted">
                    Abre Configuración y ajusta el tema, color de letra,
                    tipografía o tamaño desde theme.css.
                  </p>
                </div>
                <div className="faq-item">
                  <strong>
                    ¿Qué pasa si un permiso de hardware no está disponible?
                  </strong>
                  <p className="text-muted">
                    La tarjeta de permisos mostrará una alerta indicando que el
                    equipo no cuenta con ese hardware o te permitirá elegir
                    "Equipo externo".
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section
            data-module="configuracion"
            className="module-section hidden"
          >
            <div className="section-header">
              <div>
                <h2>Configuración</h2>
                <p className="text-muted">
                  Apariencia, hardware e información del sistema
                </p>
              </div>
            </div>

            <div className="card">
              <h3 className="card-title">
                <i data-lucide="palette"></i> Apariencia (theme.css)
              </h3>
              <div className="form-grid-4">
                <label>
                  Fondo / Tema
                  <select id="cfg-theme" className="select">
                    <option value="system">Predeterminado del sistema</option>
                    <option value="dark">Oscuro</option>
                    <option value="light">Claro</option>
                    <option value="white">Blanco</option>
                  </select>
                </label>

                <label>
                  Color de letra
                  <select id="cfg-text-color" className="select">
                    <option value="default">Automático del tema</option>
                    <option value="blue">Azul</option>
                    <option value="emerald">Esmeralda</option>
                    <option value="amber">Ámbar</option>
                  </select>
                </label>

                <label>
                  Tipografía
                  <select id="cfg-font-family" className="select">
                    <option value="sans">Sans-Serif</option>
                    <option value="serif">Serif</option>
                    <option value="mono">Monospace</option>
                  </select>
                </label>

                <label>
                  Tamaño de letra
                  <select id="cfg-font-size" className="select">
                    <option value="sm">Pequeño</option>
                    <option value="md">Mediano</option>
                    <option value="lg">Grande</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="card">
              <h3 className="card-title">
                <i data-lucide="cpu"></i> Tarjeta de Permisos de Dispositivo
              </h3>
              <div id="tarjeta-permisos-hw" className="perm-grid"></div>
            </div>

            <div className="card">
              <h3 className="card-title">
                <i data-lucide="info"></i> Información de la Aplicación y Equipo
              </h3>
              <div id="info-app-detalle"></div>
            </div>
          </section>
        </main>

        <nav className="bottom-nav">
          <button className="bottom-nav-item active" data-nav="dashboard">
            <i data-lucide="layout-dashboard"></i>
            <span>Dashboard</span>
          </button>
          <button className="bottom-nav-item" data-nav="activos">
            <i data-lucide="package"></i>
            <span>Activos</span>
          </button>
          <button className="bottom-nav-item" data-nav="trabajadores">
            <i data-lucide="users"></i>
            <span>Personal</span>
          </button>
          <button className="bottom-nav-item" data-nav="ayuda">
            <i data-lucide="life-buoy"></i>
            <span>Ayuda</span>
          </button>
          <button className="bottom-nav-item" data-nav="configuracion">
            <i data-lucide="settings"></i>
            <span>Config</span>
          </button>
        </nav>
      </div>
      <div id="qr-modal" className="modal-backdrop">
        <div className="modal-box qr-card-preview">
          <div className="qr-card-badge" id="qr-modal-badge">
            TARJETA QR
          </div>
          <h3 id="qr-modal-title">Tarjeta QR</h3>
          <p id="qr-modal-sub" className="text-muted"></p>
          <div id="qr-modal-canvas" className="qr-canvas-frame"></div>
          <p id="qr-modal-detail" className="qr-detail-box"></p>
          <div className="qr-modal-actions">
            <button
              id="btn-descargar-qr"
              type="button"
              className="btn btn-primary"
            >
              <i data-lucide="download"></i>
              <span>Descargar PNG</span>
            </button>
            <button
              id="btn-imprimir-qr"
              type="button"
              className="btn btn-secondary"
            >
              <i data-lucide="printer"></i>
              <span>Imprimir</span>
            </button>
          </div>
          <button
            id="btn-cerrar-qr"
            type="button"
            className="btn btn-secondary btn-block"
            style={{ marginTop: "8px" }}
          >
            Cerrar tarjeta
          </button>
        </div>
      </div>{" "}
      <div id="scanner-modal" className="modal-backdrop">
        <div className="modal-box qr-card-preview">
          <div className="qr-card-badge">ESCÁNER DE CÁMARA</div>
          <h3>Escanea una Tarjeta QR</h3>
          <div
            id="qr-reader"
            style={{
              width: "100%",
              margin: "12px 0",
              borderRadius: "10px",
              overflow: "hidden",
            }}
          ></div>
          <div
            id="scan-result-box"
            className="card hidden"
            style={{ textAlign: "left", marginTop: "10px", padding: "12px" }}
          ></div>
          <button
            id="btn-cerrar-scanner"
            type="button"
            className="btn btn-secondary btn-block"
            style={{ marginTop: "10px" }}
          >
            Cerrar Escáner
          </button>
        </div>
      </div>
    </>
  );
}
