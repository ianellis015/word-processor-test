/**
 * Thin wrapper around localStorage for persisting documents, the active
 * document id, and the theme. All reads are defensive: if storage is
 * unavailable or contains malformed data we fall back to sensible defaults
 * rather than throwing.
 */
import type { Doc, Theme } from '../types';
import { DEFAULT_TITLE } from '../constants';

const DOCS_KEY = 'wp:documents';
const ACTIVE_KEY = 'wp:activeId';
const THEME_KEY = 'wp:theme';

/** Generate a unique id (falls back to a manual id if crypto is unavailable). */
function makeId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `doc-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Create a fresh, empty document. */
export function createDoc(title: string = DEFAULT_TITLE): Doc {
  const now = Date.now();
  return {
    id: makeId(),
    title,
    content: '',
    createdAt: now,
    updatedAt: now,
  };
}

/** Load all documents. Returns an empty array when none are stored. */
export function loadDocuments(): Doc[] {
  try {
    const raw = localStorage.getItem(DOCS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Keep only objects that look like valid documents.
    return parsed.filter(
      (d): d is Doc =>
        d && typeof d.id === 'string' && typeof d.content === 'string',
    );
  } catch {
    return [];
  }
}

export function saveDocuments(docs: Doc[]): void {
  try {
    localStorage.setItem(DOCS_KEY, JSON.stringify(docs));
  } catch {
    // Ignore quota / availability errors — autosave is best-effort.
  }
}

export function loadActiveId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_KEY);
  } catch {
    return null;
  }
}

export function saveActiveId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_KEY, id);
  } catch {
    /* no-op */
  }
}

export function loadTheme(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* no-op */
  }
}
