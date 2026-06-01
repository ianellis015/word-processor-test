# Word Processor

A clean, browser-based word processor — a polished MVP inspired by Google Docs.
Write rich text on a real-feeling document page, format it with an intuitive
toolbar, and have everything autosave locally so your work survives a refresh.

![Word processor in light mode](docs/preview-light.png)

<details>
<summary>Dark mode</summary>

![Word processor in dark mode](docs/preview-dark.png)

</details>

---

## Features

### Editing & formatting
- Rich-text editing on a centered document **page** (white sheet, soft shadow, gray workspace)
- Paragraphs and **Headings** (H1–H3)
- **Bold**, *Italic*, <u>Underline</u>, ~~Strikethrough~~
- Bulleted & numbered **lists**, and **block quotes**
- **Text alignment**: left / center / right
- **Font family** and **font size** controls
- **Text color** and **highlight color** pickers
- **Insert links** (with an inline edit/remove popover) and **horizontal rules**
- **Undo / redo** with full keyboard-shortcut support

### App experience
- **Editable document title** (defaults to “Untitled Document”)
- **Autosave to `localStorage`** with a live status indicator (*Saving… → All changes saved*)
- Reloading the page restores your title, content, and formatting
- **Export** as plain text (`.txt`) or HTML (`.html`), plus a **Print** option
- **Word & character count** footer with an estimated read time
- Toolbar buttons **reflect the active formatting** at the cursor

### Stretch goals included
- **Multiple documents** stored locally, with a **sidebar** document list
- **New document** and **delete document** actions
- **Light / dark mode** (remembers your choice; respects your OS preference on first run)
- Responsive layout (sidebar collapses, toolbar scrolls) for smaller screens

---

## Tech stack

| Concern        | Choice                                  |
| -------------- | --------------------------------------- |
| Framework      | **React 18** + **TypeScript**           |
| Build tool     | **Vite 5**                              |
| Styling        | **Tailwind CSS 3**                      |
| Rich-text core | **TipTap 2** (built on ProseMirror)     |

**Why TipTap?** It’s built on ProseMirror, giving a robust, schema-based
document model rather than a fragile `contentEditable`. It has first-class React
bindings (`useEditor`), built-in keyboard shortcuts and history (undo/redo), and
official extensions for every formatting feature here — so the editor is
correct and maintainable instead of hand-rolled. Font size has no official
extension, so a small custom one lives in
[`src/extensions/FontSize.ts`](src/extensions/FontSize.ts).

---

## Getting started

### Prerequisites
- **Node.js 18+** (developed on Node 20)
- npm (comes with Node)

### Install & run

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

Then open the URL Vite prints (default **http://localhost:5173**).

Start typing — your document autosaves as you go. Refresh the page and your work
is still there.

### Other scripts

```bash
npm run build      # type-check, then build a production bundle into dist/
npm run preview    # serve the production build locally
npm run typecheck  # run the TypeScript compiler with no emit
```

---

## How it works

- **Persistence** — Documents are stored in `localStorage` under `wp:documents`,
  with the active document id (`wp:activeId`) and theme (`wp:theme`). Writes are
  debounced (~700 ms) and also flushed on tab close, so edits aren’t lost.
- **Document model** — Each document is `{ id, title, content, createdAt,
  updatedAt }` where `content` is the editor’s HTML. See [`src/types.ts`](src/types.ts).
- **Export** — HTML/print output is wrapped in a standalone document with
  embedded styles so it looks like the page; see [`src/lib/export.ts`](src/lib/export.ts).

### Keyboard shortcuts (provided by TipTap)
`Ctrl/Cmd + B` bold · `+ I` italic · `+ U` underline · `+ Z` undo ·
`+ Shift + Z` redo. Markdown-style inputs work too (e.g. `# ` for a heading,
`- ` or `1. ` for lists, `> ` for a quote).

---

## Project structure

```
src/
├── App.tsx                  # App shell: editor setup, autosave, multi-doc state, theme
├── main.tsx                 # React entry point
├── index.css                # Tailwind layers + document/editor typography
├── types.ts                 # Shared types (Doc, SaveStatus, Theme)
├── constants.ts             # Fonts, sizes, color palettes, defaults
├── extensions/
│   └── FontSize.ts          # Custom TipTap extension (font-size)
├── lib/
│   ├── storage.ts           # localStorage read/write helpers
│   └── export.ts            # txt / html export + print
└── components/
    ├── Header.tsx           # Top bar: title, save status, export, theme toggle
    ├── Toolbar.tsx          # All formatting controls + active states
    ├── EditorCanvas.tsx     # The gray workspace + white page
    ├── Sidebar.tsx          # Document list, new/delete
    ├── StatusBar.tsx        # Word / character count footer
    ├── DocumentTitle.tsx    # Inline-editable title
    ├── SaveStatus.tsx       # Autosave indicator
    ├── ExportMenu.tsx       # Export / print dropdown
    ├── icons.tsx            # Inline SVG icon set (no icon dependency)
    └── toolbar/             # Reusable toolbar primitives
        ├── ToolbarButton.tsx
        ├── Dropdown.tsx
        ├── ColorControl.tsx
        └── LinkControl.tsx
```

---

## Notes & limitations

This is an intentionally focused MVP. A few things were deliberately left out to
keep the experience polished rather than half-finished:

- Documents are stored **only in this browser** (no accounts or cloud sync).
- No collaborative/real-time editing.
- In-document find/replace was skipped (doing it well requires a custom
  ProseMirror decoration plugin — out of scope for this MVP).
- The print button opens a clean print window; if your browser blocks popups,
  allow them for this site.
