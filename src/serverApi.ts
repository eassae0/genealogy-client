import type { Character, Genealogy, Relation } from './genealogy';

const storageKey = 'cosmic-zoo-server-url';

export function normalizeServerUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    throw new Error('Введите полный адрес сервера, например http://localhost:3000.');
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error('Укажите HTTP- или HTTPS-адрес без логина, пароля и параметров.');
  }
  return url.href.replace(/\/+$/, '');
}

export function loadServerUrl(): string {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved ? normalizeServerUrl(saved) : '';
  } catch {
    return '';
  }
}

export function saveServerUrl(value: string) {
  try {
    if (value) localStorage.setItem(storageKey, value);
    else localStorage.removeItem(storageKey);
  } catch {
    // A connection can still be used when browser storage is unavailable.
  }
}

async function request<T>(base: string, path: string, method = 'GET', body?: object): Promise<T> {
  let response: Response;
  try {
    response = await fetch(base + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(6000),
    });
  } catch {
    throw new Error('Не удалось связаться с сервером. Проверьте адрес и запуск сервера.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(typeof data?.message === 'string' ? data.message : `Ошибка сервера (${response.status}).`);
  }
  if (!data) throw new Error('По этому адресу сервер не вернул данные родословной.');
  return data as T;
}

export async function fetchGenealogy(base: string): Promise<Genealogy> {
  const data = await request<Genealogy>(base, '/api/genealogy');
  if (!Array.isArray(data.characters) || !Array.isArray(data.relations)) {
    throw new Error('По этому адресу сервер не вернул данные родословной.');
  }
  return data;
}

export function writeCharacter(base: string, fields: Omit<Character, 'id'>, id?: string) {
  return request<Character>(base, id ? '/api/characters/' + encodeURIComponent(id) : '/api/characters',
    id ? 'PATCH' : 'POST', fields);
}

export function writeRelation(base: string, relation: Relation) {
  return request<{ relation: Relation; removedRelations: Relation[] }>(base, '/api/relations', 'POST', relation);
}
