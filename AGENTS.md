# Guía de Arquitectura y Reglas — GhostPass

## 1. Control de Ramas (Estricto)

- Trabaja ÚNICAMENTE en la rama `agentes-refinamiento`.
- NUNCA hagas `push` ni `merge` hacia `main` ni `respaldo-estable`.

## 2. Estructura del Proyecto

- `backend/`: API REST en Node.js + Express + Supabase (`server.js` y `src/routes/*.routes.js`).
- `frontend-react/`: Aplicación Vite (`src/App.jsx` contiene el markup y modales; `src/js/*.js` contiene la lógica modular del DOM y llamadas `api.js`; `src/theme.css` contiene estilos y temas).

## 3. Reglas de Diseño e Identidad

- **Modo Administrador:** Tema oscuro (`#050811`) con acento Cian Neón (`#00f0ff`), logo `/logo-dark.png` y barra lateral fina (`215px` en `#000000`).
- **Modo Empleado (`body.role-empleado`):** Tema oscuro con acento Esmeralda (`#10b981`). Oculta módulos administrativos y muestra `#card-mis-equipos` y `#grid-activos-empleado`.
- **Fantasmas Reactivos (`GhostMascot.jsx` y `getGhostBadgeHtml` en `ui.js`):**
  - `disponible`: Cian (`#00f0ff`, animación `ghost-float`).
  - `asignado`: Ámbar (`#f59e0b`, animación `ghost-patrol`).
  - `perdido` / `baja`: Rojo (`#ef4444`, animación `ghost-alert`).

## 4. Convenciones Técnicas (No Romper)

- No elimines ni renombres los `id` existentes del DOM en `App.jsx` (`#tabla-activos`, `#grid-activos-empleado`, `#form-licencia-acceso`, `#form-login-empleado`, `#scanner-modal`).
- Mantén intactas las rutas de API existentes en `frontend-react/src/js/api.js`.
- Al editar código, realiza cambios puntuales y mínimos para optimizar el consumo de tokens.
