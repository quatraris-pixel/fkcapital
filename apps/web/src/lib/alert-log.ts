'use client';

export type AlertLogEntry = {
  id: string;
  symbol: string;
  message: string;
  at: string;
};

const KEY = 'fk_alert_log';

export function listAlertLog(): AlertLogEntry[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function pushAlertLog(symbol: string, message: string) {
  const list = listAlertLog();
  list.unshift({
    id: `al_${Date.now()}`,
    symbol,
    message,
    at: new Date().toISOString(),
  });
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50)));
}
