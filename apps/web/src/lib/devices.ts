'use client';

export type DeviceSession = {
  id: string;
  name: string;
  lastActive: string;
  current: boolean;
};

const KEY = 'fk_devices';

export function listDevices(): DeviceSession[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const d: DeviceSession[] = [
    {
      id: 'dev_current',
      name: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 48) : 'Cet appareil',
      lastActive: new Date().toISOString(),
      current: true,
    },
  ];
  localStorage.setItem(KEY, JSON.stringify(d));
  return d;
}

export function revokeDevice(id: string) {
  const list = listDevices().filter((d) => d.id !== id || d.current);
  localStorage.setItem(KEY, JSON.stringify(list));
}
