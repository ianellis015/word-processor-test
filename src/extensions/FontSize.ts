/**
 * Custom TipTap extension that adds font-size support.
 *
 * TipTap v2 ships no official font-size extension, so we add a `fontSize`
 * attribute to the existing `textStyle` mark (provided by
 * `@tiptap/extension-text-style`). This is the canonical community pattern and
 * keeps font size in sync with TipTap's mark system (undo/redo, copy/paste,
 * serialization to HTML all work automatically).
 */
import { Extension } from '@tiptap/core';

export interface FontSizeOptions {
  /** Mark types the font-size attribute is attached to. */
  types: string[];
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    fontSize: {
      /** Set the font size, e.g. `setFontSize('18px')`. */
      setFontSize: (size: string) => ReturnType;
      /** Remove any explicit font size. */
      unsetFontSize: () => ReturnType;
    };
  }
}

export const FontSize = Extension.create<FontSizeOptions>({
  name: 'fontSize',

  addOptions() {
    return {
      types: ['textStyle'],
    };
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          fontSize: {
            default: null,
            // Read an existing inline font-size when parsing pasted/loaded HTML.
            parseHTML: (element) =>
              element.style.fontSize?.replace(/['"]+/g, '') || null,
            // Serialize back to an inline style so it survives reloads/exports.
            renderHTML: (attributes) => {
              if (!attributes.fontSize) return {};
              return { style: `font-size: ${attributes.fontSize}` };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      setFontSize:
        (size) =>
        ({ chain }) =>
          chain().setMark('textStyle', { fontSize: size }).run(),
      unsetFontSize:
        () =>
        ({ chain }) =>
          chain()
            .setMark('textStyle', { fontSize: null })
            .removeEmptyTextStyle()
            .run(),
    };
  },
});
