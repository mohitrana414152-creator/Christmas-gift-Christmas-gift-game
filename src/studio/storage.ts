import { DEFAULT_COLLECTIONS } from './data';
import { StudioLibraryState } from './types';

const DB_NAME = 'creative_card_studio_private_db';
const DB_VERSION = 1;
const STORE_NAME = 'library';
const KEY_MAIN = 'state_v1';
const FALLBACK_KEY = 'creative_card_studio_library_v1';

export const DEFAULT_LIBRARY: StudioLibraryState = {
  projects: [],
  favoriteTemplateIds: [],
  collections: DEFAULT_COLLECTIONS,
};

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      resolve(null);
      return;
    }
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function sanitizeLibrary(raw: Partial<StudioLibraryState> | null | undefined): StudioLibraryState {
  if (!raw || typeof raw !== 'object') return DEFAULT_LIBRARY;
  return {
    projects: Array.isArray(raw.projects) ? raw.projects : [],
    favoriteTemplateIds: Array.isArray(raw.favoriteTemplateIds)
      ? Array.from(new Set(raw.favoriteTemplateIds.filter((x): x is string => typeof x === 'string')))
      : [],
    collections:
      Array.isArray(raw.collections) && raw.collections.length > 0
        ? raw.collections
        : DEFAULT_COLLECTIONS,
  };
}

export async function loadStudioLibrary(): Promise<StudioLibraryState> {
  const db = await openDb();
  if (db) {
    try {
      const value = await new Promise<StudioLibraryState | null>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(KEY_MAIN);
        req.onsuccess = () => resolve((req.result as StudioLibraryState) ?? null);
        req.onerror = () => resolve(null);
      });
      if (value) return sanitizeLibrary(value);
    } catch {
      // Fallback below
    }
  }
  try {
    const raw = window.localStorage.getItem(FALLBACK_KEY);
    if (!raw) return DEFAULT_LIBRARY;
    return sanitizeLibrary(JSON.parse(raw) as Partial<StudioLibraryState>);
  } catch {
    return DEFAULT_LIBRARY;
  }
}

export async function saveStudioLibrary(state: StudioLibraryState): Promise<void> {
  const db = await openDb();
  if (db) {
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(state, KEY_MAIN);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
      return;
    } catch {
      // Fallback to localStorage below
    }
  }
  try {
    window.localStorage.setItem(FALLBACK_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors in restricted sandboxes
  }
}
