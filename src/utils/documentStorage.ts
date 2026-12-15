import { TransparencyDoc } from "../types/events";

export const DOCS_STORAGE_KEY = "estrela_guia_documents_config";

const DB_NAME = "estrela_guia_storage";
const DB_VERSION = 1;
const STORE_NAME = "documents_store";
const LOCAL_STORAGE_MAX_CHARS = 1_500_000;

function openDocumentsDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Failed to open IndexedDB"));
  });
}

export async function loadStoredDocuments(): Promise<TransparencyDoc[] | null> {
  try {
    const db = await openDocumentsDB();
    const fromIdb = await new Promise<TransparencyDoc[] | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(DOCS_STORAGE_KEY);
      req.onsuccess = () => {
        const val = req.result;
        resolve(Array.isArray(val) && val.length > 0 ? (val as TransparencyDoc[]) : null);
      };
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (fromIdb) return fromIdb;
  } catch {
    // Fall back to localStorage below
  }

  try {
    const saved = localStorage.getItem(DOCS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as TransparencyDoc[];
      }
    }
  } catch {
    // Ignore parse/storage errors
  }

  return null;
}

export async function saveStoredDocuments(docs: TransparencyDoc[]): Promise<void> {
  let savedToIdb = false;

  try {
    const db = await openDocumentsDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.put(docs, DOCS_STORAGE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error("IndexedDB transaction aborted"));
    });
    db.close();
    savedToIdb = true;
  } catch {
    // Will try localStorage fallback below
  }

  try {
    const serialized = JSON.stringify(docs);
    if (serialized.length <= LOCAL_STORAGE_MAX_CHARS) {
      localStorage.setItem(DOCS_STORAGE_KEY, serialized);
    } else if (savedToIdb) {
      // Remove stale localStorage copy so IndexedDB remains the single source of truth
      // and localStorage never overflows its ~5MB quota.
      localStorage.removeItem(DOCS_STORAGE_KEY);
    } else {
      // IndexedDB unavailable and payload too large for localStorage: attempt anyway inside try/catch
      localStorage.setItem(DOCS_STORAGE_KEY, serialized);
    }
  } catch {
    // Never let QuotaExceededError crash the app if IndexedDB already persisted the documents
    if (savedToIdb) {
      try {
        localStorage.removeItem(DOCS_STORAGE_KEY);
      } catch {
        // Ignore cleanup errors
      }
    }
  }
}

export async function clearStoredDocuments(): Promise<void> {
  try {
    localStorage.removeItem(DOCS_STORAGE_KEY);
  } catch {
    // Ignore
  }

  try {
    const db = await openDocumentsDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(DOCS_STORAGE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}
