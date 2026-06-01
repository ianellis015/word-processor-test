/**
 * Static option lists used by the toolbar and elsewhere.
 * Kept in one place so they are easy to tweak/extend.
 */

export const DEFAULT_TITLE = 'Untitled Document';

/** The font size (in px) applied by the page when no explicit size mark is set. */
export const DEFAULT_FONT_SIZE = '16';

export interface FontOption {
  label: string;
  /** CSS font-family stack applied via the FontFamily extension. */
  value: string;
}

export const FONT_FAMILIES: FontOption[] = [
  { label: 'Default', value: '' },
  { label: 'Arial', value: 'Arial, Helvetica, sans-serif' },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Times New Roman', value: "'Times New Roman', Times, serif" },
  { label: 'Courier New', value: "'Courier New', Courier, monospace" },
  { label: 'Verdana', value: 'Verdana, Geneva, sans-serif' },
  { label: 'Trebuchet MS', value: "'Trebuchet MS', Helvetica, sans-serif" },
  { label: 'Comic Sans MS', value: "'Comic Sans MS', cursive" },
];

/** Font sizes (px) offered in the size dropdown. */
export const FONT_SIZES = ['10', '12', '14', '16', '18', '24', '30', '36', '48', '60'];

/** Text color swatches. */
export const TEXT_COLORS = [
  '#000000', '#434343', '#666666', '#999999', '#b7b7b7', '#ffffff',
  '#e60000', '#ff9900', '#ffd966', '#34a853', '#0b8043', '#4a86e8',
  '#1155cc', '#674ea7', '#a64d79', '#85200c', '#990000', '#0c343d',
];

/** Highlight color swatches. */
export const HIGHLIGHT_COLORS = [
  '#fff2cc', '#fce5cd', '#fff9c4', '#d9ead3', '#d0e0e3', '#cfe2f3',
  '#d9d2e9', '#ead1dc', '#ffd966', '#a4f4cf', '#ffec99', '#bbe1fa',
];
