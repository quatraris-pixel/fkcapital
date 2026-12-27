'use client';

export type ProfileExtra = {
  bio: string;
  avatarHue: number;
  defaultPair: string;
  leveragePref: string;
};

const KEY = 'fk_profile_extra';

const DEFAULT: ProfileExtra = {
  bio: '',
  avatarHue: 220,
  defaultPair: 'BTC',
  leveragePref: '1x',
};

export function getProfileExtra(): ProfileExtra {
  try {
    return { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return { ...DEFAULT };
  }
}

export function saveProfileExtra(p: Partial<ProfileExtra>) {
  const next = { ...getProfileExtra(), ...p };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}
