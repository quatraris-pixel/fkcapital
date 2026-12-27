'use client';

const KEY = 'fk_sound';

export function isSoundOn(): boolean {
  return localStorage.getItem(KEY) !== '0';
}

export function setSoundOn(on: boolean) {
  localStorage.setItem(KEY, on ? '1' : '0');
}

export function playSuccessBeep() {
  if (typeof window === 'undefined' || !isSoundOn()) return;
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);
    o.frequency.value = 880;
    g.gain.value = 0.03;
    o.start();
    setTimeout(() => {
      o.stop();
      ctx.close();
    }, 120);
  } catch {}
}
