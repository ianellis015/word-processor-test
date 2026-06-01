/**
 * Shared application types.
 */

/** A single document stored locally. */
export interface Doc {
  id: string;
  title: string;
  /** Document body serialized as HTML (TipTap's storage format). */
  content: string;
  createdAt: number;
  updatedAt: number;
}

/** Autosave indicator states shown in the header. */
export type SaveStatus = 'saved' | 'saving' | 'unsaved';

/** UI color theme. */
export type Theme = 'light' | 'dark';
