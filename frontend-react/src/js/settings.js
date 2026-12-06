import { CONFIG } from './config.js';

export const DEFAULT_APPEARANCE = {
  theme: 'system',       // 'system' | 'dark' | 'light' | 'white'
  textColor: 'default',  // 'default' | 'blue' | 'emerald' | 'amber'
  fontFamily: 'sans',    // 'sans' | 'serif' | 'mono'
  fontSize: 'md'         // 'sm' | 'md' | 'lg'
};

export const DEFAULT_PERMISSIONS = {
  camara: { enabled: false, source: 'propio' },
  huella: { enabled: false, source: 'propio' },
  escaner: { enabled: false, source: 'propio' },
  firma: { enabled: true, source: 'propio' }
};

export function loadAppearance() {
  try {
    return { ...DEFAULT_APPEARANCE, ...JSON.parse(localStorage.getItem(CONFIG.KEYS.APPEARANCE) || '{}') };
  } catch {
    return { ...DEFAULT_APPEARANCE };
  }
}

export function applyAppearance(settings) {
  const merged = { ...DEFAULT_APPEARANCE, ...settings };
  const root = document.documentElement;
  root.setAttribute('data-theme', merged.theme);
  root.setAttribute('data-text-color', merged.textColor);
  root.setAttribute('data-font-family', merged.fontFamily);
  root.setAttribute('data-font-size', merged.fontSize);
  localStorage.setItem(CONFIG.KEYS.APPEARANCE, JSON.stringify(merged));
  return merged;
}

export function loadPermissions() {
  try {
    return { ...DEFAULT_PERMISSIONS, ...JSON.parse(localStorage.getItem(CONFIG.KEYS.PERMISSIONS) || '{}') };
  } catch {
    return { ...DEFAULT_PERMISSIONS };
  }
}

export function savePermissions(perms) {
  localStorage.setItem(CONFIG.KEYS.PERMISSIONS, JSON.stringify(perms));
  return perms;
}

export async function checkHardwareAvailability(deviceKey, source) {
  // Si es equipo externo (USB/Bluetooth), advertimos que requiere conexión física/driver
  if (source === 'externo') {
    return {
      available: true,
      warning: 'Modo externo seleccionado: asegúrate de conectar el periférico externo antes de operar.'
    };
  }

  // Verificación real en el navegador para equipo propio
  if (deviceKey === 'camara') {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      return { available: false, warning: 'Alerta: Este equipo no cuenta con soporte o acceso a cámara.' };
    }
    const devices = await navigator.mediaDevices.enumerateDevices();
    const hasCam = devices.some((d) => d.kind === 'videoinput');
    return hasCam
      ? { available: true, warning: '' }
      : { available: false, warning: 'Alerta: Este equipo no cuenta con cámara integrada.' };
  }

  if (deviceKey === 'huella') {
    if (!window.PublicKeyCredential) {
      return { available: false, warning: 'Alerta: Este equipo no cuenta con lector de huella dactilar compatible.' };
    }
    const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    return available
      ? { available: true, warning: '' }
      : { available: false, warning: 'Alerta: Este equipo no cuenta con lector biométrico de huella activo.' };
  }

  if (deviceKey === 'escaner') {
    // Los navegadores estándar no detectan escáneres dedicados sin puente HID/WebHID
    const hasHid = 'hid' in navigator || 'serial' in navigator;
    return hasHid
      ? { available: true, warning: '' }
      : { available: false, warning: 'Alerta: Este equipo no cuenta con escáner integrado detectado; selecciona "Externo" si usas pistola USB.' };
  }

  if (deviceKey === 'firma') {
    return { available: true, warning: '' }; // Disponible vía pantalla táctil o mouse
  }

  return { available: false, warning: 'Alerta: Dispositivo no reconocido.' };
}