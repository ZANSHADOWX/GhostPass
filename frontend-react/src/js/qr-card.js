/* global QRCode */
let currentQrFilename = "ghostpass-qr.png";

export function buildAssetQrPayload(activo) {
  return JSON.stringify({
    t: "ACT",
    id: activo.id,
    qr: activo.codigo_qr || `GP-${activo.id}`,
    nom: (activo.nombre || "").slice(0, 40),
    ser: (activo.numero_serie || "").slice(0, 30),
  });
}

export function buildWorkerQrPayload(trabajador) {
  return JSON.stringify({
    t: "USR",
    id: trabajador.id,
    nom: (trabajador.nombre || "").slice(0, 40),
    rol: trabajador.rol,
  });
}

export function openQrCardModal({
  badge = "TARJETA QR",
  title,
  subtitle,
  detail,
  payload,
  filename,
}) {
  const modal = document.getElementById("qr-modal");
  const badgeEl = document.getElementById("qr-modal-badge");
  const titleEl = document.getElementById("qr-modal-title");
  const subEl = document.getElementById("qr-modal-sub");
  const detailEl = document.getElementById("qr-modal-detail");
  const canvasBox = document.getElementById("qr-modal-canvas");

  if (!modal || !canvasBox) return;

  currentQrFilename = filename || "ghostpass-qr.png";
  if (badgeEl) badgeEl.textContent = badge;
  titleEl.textContent = title;
  subEl.textContent = subtitle;
  detailEl.textContent = detail;
  canvasBox.innerHTML = "";

  if (typeof QRCode === "function") {
    new QRCode(canvasBox, {
      text: payload,
      width: 185,
      height: 185,
      colorDark: "#0f172a",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.L,
    });
  } else {
    canvasBox.textContent = payload;
  }

  modal.classList.add("open");
}

export function downloadCurrentQrPng() {
  const canvasBox = document.getElementById("qr-modal-canvas");
  if (!canvasBox) return;

  const canvas = canvasBox.querySelector("canvas");
  const img = canvasBox.querySelector("img");
  const dataUrl = canvas ? canvas.toDataURL("image/png") : img?.src;
  if (!dataUrl) return;

  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = currentQrFilename;
  link.click();
}

export function printCurrentQrCard() {
  const title =
    document.getElementById("qr-modal-title")?.textContent || "Tarjeta QR";
  const sub = document.getElementById("qr-modal-sub")?.textContent || "";
  const detail = document.getElementById("qr-modal-detail")?.textContent || "";
  const canvas = document.querySelector("#qr-modal-canvas canvas");
  const img = document.querySelector("#qr-modal-canvas img");
  const dataUrl = canvas ? canvas.toDataURL("image/png") : img?.src;
  if (!dataUrl) return;

  const win = window.open("", "_blank", "width=420,height=560");
  if (!win) return;
  win.document.write(`
    <html><body style="font-family:sans-serif;text-align:center;padding:24px">
      <h2>${title}</h2>
      <p style="color:#475569">${sub}</p>
      <img src="${dataUrl}" style="width:200px;height:200px;margin:12px 0" />
      <p>${detail}</p>
      <script>window.onload = () => { window.print(); window.close(); };</script>
    </body></html>
  `);
  win.document.close();
}

export function closeQrCardModal() {
  const modal = document.getElementById("qr-modal");
  if (modal) modal.classList.remove("open");
}
