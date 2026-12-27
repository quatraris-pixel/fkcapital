'use client';

export type SavedAddress = {
  id: string;
  label: string;
  asset: string;
  address: string;
  network: string;
};

const KEY = 'fk_address_book';

export function listAddresses(): SavedAddress[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveAddress(entry: Omit<SavedAddress, 'id'>) {
  const list = listAddresses();
  list.unshift({ ...entry, id: `addr_${Date.now()}` });
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 30)));
}

export function removeAddress(id: string) {
  localStorage.setItem(
    KEY,
    JSON.stringify(listAddresses().filter((a) => a.id !== id)),
  );
}
