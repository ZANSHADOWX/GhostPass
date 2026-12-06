import { CONFIG } from './config.js';

export const DEFAULT_PERMISSIONS = {
  camara: { enabled: false, source: 'propio' },
  huella: { enabled: false, source: 'propio' },
  escaner: { enabled: false, source: 'propio' },
  firma: { enabled: true, source: 'propio' }
};

export const HARDWARE_DEVICES = [
  { key: 'camara', label: 'Uso de Cámara' },
  { key: 'huella', label: 'Huella Dactilar' },
  { key: 'escaner', label: 'Escáner' },
  { key: 'firma', label: 'Firma Digital' }
];

export function loadPermissions() {
  try {
    return {
      ...DEFAULT_PERMISSIONS,
      ...JSON.parse(localStorage.getItem(CONFIG.KEYS.PERMISSIONS) || '{}')
    };
  } catch {
    return { ...DEFAULT_PERMISSIONS };
  }
}

export function savePermissions(perms) {
  localStorage.setItem(CONFIG.KEYS.PERMISSIONS, JSON.stringify(perms));
  return perms;
}

export async function evaluateHardwareDevice(deviceKey, source) {
  if (source === 'externo') {
    return {
      ok: true,
      warning: 'Modo equipo externo seleccionado: verifica que el periférico externo esté conectado y listo.'
    };
  }

  if (deviceKey === 'camara') {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      return { ok: false, warning: 'Este equipo no cuenta con soporte o acceso a cámara.' };
    }
    const devices = await navigator.mediaDevices.enumerateDevices();
    const hasCamera = devices.some((d) => d.kind === 'videoinput');
    return hasCamera
      ? { ok: true, warning: '' }
      : { ok: false, warning: 'Este equipo no cuenta con cámara integrada.' };
  }

  if (deviceKey === 'huella') {
    if (!window.PublicKeyCredential) {
      return { ok: false, warning: 'Este equipo no cuenta con lector de huella dactilar compatible.' };
    }
    const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    return available
      ? { ok: true, warning: '' }
      : { ok: false, warning: 'Este equipo no cuenta con lector biométrico de huella activo.' };
  }

  if (deviceKey === 'escaner') {
    const hasScannerApi = 'hid' in navigator || 'serial' in navigator;
    return hasScannerApi
      ? { ok: true, warning: '' }
      : {
          ok: false,
          warning: 'Este equipo no cuenta con escáner integrado detectado; elige "Equipo externo" si usas un escáner externo.'
        };
  }

  if (deviceKey === 'firma') {
    return { ok: true, warning: '' };
  }

  return { ok: false, warning: 'Este equipo no cuenta con este tipo de dispositivo.' };
}