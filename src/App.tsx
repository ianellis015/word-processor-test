import { useCallback, useEffect, useRef, useState } from 'react';
import { useEditor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Underline } from '@tiptap/extension-underline';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { FontFamily } from '@tiptap/extension-font-family';
import { Highlight } from '@tiptap/extension-highlight';
import { TextAlign } from '@tiptap/extension-text-align';
import { Link } from '@tiptap/extension-link';
import { Placeholder } from '@tiptap/extension-placeholder';

import { FontSize } from './extensions/FontSize';
import Header from './components/Header';
import Toolbar from './components/Toolbar';
import Sidebar from './components/Sidebar';
import EditorCanvas from './components/EditorCanvas';
import StatusBar from './components/StatusBar';

import {
  createDoc,
  loadActiveId,
  loadDocuments,
  loadTheme,
  saveActiveId,
  saveDocuments,
  saveTheme,
} from './lib/storage';
import { exportAsHtml, exportAsText, printDocument } from './lib/export';
import { DEFAULT_TITLE } from './constants';
import type { Doc, SaveStatus, Theme } from './types';

/** Debounce window for writing changes to localStorage. */
const AUTOSAVE_DELAY = 700;

export default function App() {
  // --- Document state (persisted to localStorage) ---------------------------
  const [documents, setDocuments] = useState<Doc[]>(() => {
    const loaded = loadDocuments();
    return loaded.length > 0 ? loaded : [createDoc()];
  });
  const [activeId, setActiveId] = useState<string>(() => {
    const stored = loadActiveId();
    if (stored && documents.some((d) => d.id === stored)) return stored;
    return documents[0]?.id ?? '';
  });

  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(
    () => typeof window === 'undefined' || window.innerWidth >= 768,
  );
  const [theme, setTheme] = useState<Theme>(() => {
    const stored = loadTheme();
    if (stored) return stored;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Refs hold the latest values for use inside callbacks that are created once
  // (the editor's onUpdate handler and the autosave timer).
  const documentsRef = useRef(documents);
  documentsRef.current = documents;
  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;
  const saveTimer = useRef<number | null>(null);

  const activeDoc = documents.find((d) => d.id === activeId);
  const title = activeDoc?.title ?? '';

  // --- Autosave --------------------------------------------------------------
  const scheduleSave = useCallback(() => {
    setSaveStatus('saving');
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      saveDocuments(documentsRef.current);
      saveActiveId(activeIdRef.current);
      setSaveStatus('saved');
    }, AUTOSAVE_DELAY);
  }, []);

  // --- TipTap editor ---------------------------------------------------------
  //
  // TipTap (built on ProseMirror) was chosen because it provides a robust,
  // schema-based rich-text model with first-class React bindings, built-in
  // keyboard shortcuts/undo-redo, and official extensions for every formatting
  // feature this app needs — far less error-prone than hand-rolling
  // contentEditable.
  const editor = useEditor({
    immediatelyRender: true,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      TextStyle, // required by Color, FontFamily and our FontSize extension
      Color,
      FontFamily,
      FontSize,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Link.configure({
        openOnClick: false, // don't navigate while editing
        autolink: true,
        HTMLAttributes: { rel: 'noopener noreferrer nofollow', target: '_blank' },
      }),
      Placeholder.configure({ placeholder: 'Start writing…' }),
    ],
    content: activeDoc?.content ?? '',
    editorProps: {
      attributes: {
        spellcheck: 'true',
        // The padded white "page" is provided by EditorCanvas; the editable
        // region just needs to fill it.
        class: 'tiptap-editor',
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      const id = activeIdRef.current;
      setDocuments((prev) =>
        prev.map((d) => (d.id === id ? { ...d, content: html, updatedAt: Date.now() } : d)),
      );
      scheduleSave();
    },
  });

  // When the active document changes, load its content into the editor without
  // emitting an update (so this programmatic change doesn't trigger autosave).
  useEffect(() => {
    if (!editor) return;
    const doc = documentsRef.current.find((d) => d.id === activeId);
    if (!doc) return;
    // Avoid an unnecessary re-parse if the content already matches.
    if (editor.getHTML() !== doc.content) {
      editor.commands.setContent(doc.content || '', false);
    }
    editor.commands.focus('start');
  }, [activeId, editor]);

  // Apply the theme class to <html> and persist it.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveTheme(theme);
  }, [theme]);

  // Flush pending saves on unmount and before the tab closes/refreshes so the
  // very latest edits survive even within the debounce window.
  useEffect(() => {
    function flush() {
      if (saveTimer.current) {
        window.clearTimeout(saveTimer.current);
        saveTimer.current = null;
      }
      saveDocuments(documentsRef.current);
      saveActiveId(activeIdRef.current);
    }
    window.addEventListener('beforeunload', flush);
    return () => {
      flush();
      window.removeEventListener('beforeunload', flush);
    };
  }, []);

  // --- Handlers --------------------------------------------------------------
  function handleTitleChange(newTitle: string) {
    setDocuments((prev) =>
      prev.map((d) => (d.id === activeId ? { ...d, title: newTitle, updatedAt: Date.now() } : d)),
    );
    scheduleSave();
  }

  function handleSelectDoc(id: string) {
    if (id === activeId) return;
    setActiveId(id);
    saveActiveId(id);
  }

  function handleCreateDoc() {
    const doc = createDoc();
    setDocuments((prev) => [doc, ...prev]);
    setActiveId(doc.id);
    saveActiveId(doc.id);
    scheduleSave();
  }

  function handleDeleteDoc(id: string) {
    const target = documents.find((d) => d.id === id);
    const name = target?.title.trim() || DEFAULT_TITLE;
    if (!window.confirm(`Delete “${name}”? This can’t be undone.`)) return;

    let next = documents.filter((d) => d.id !== id);
    if (next.length === 0) next = [createDoc()]; // never leave the user doc-less
    setDocuments(next);

    if (id === activeId) {
      setActiveId(next[0].id);
      saveActiveId(next[0].id);
    }
    scheduleSave();
  }

  function handleExportText() {
    if (!editor) return;
    exportAsText(title, editor.getText({ blockSeparator: '\n\n' }));
  }
  function handleExportHtml() {
    if (!editor) return;
    exportAsHtml(title, editor.getHTML());
  }
  function handlePrint() {
    if (!editor) return;
    printDocument(title, editor.getHTML());
  }

  return (
    <div className="flex h-full flex-col bg-gray-100 font-sans text-gray-900 dark:bg-[#171717] dark:text-gray-100">
      <Header
        title={title}
        onTitleChange={handleTitleChange}
        onTitleCommit={() => editor?.chain().focus('start').run()}
        saveStatus={saveStatus}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((open) => !open)}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onExportText={handleExportText}
        onExportHtml={handleExportHtml}
        onPrint={handlePrint}
      />

      <Toolbar editor={editor} />

      <div className="flex min-h-0 flex-1">
        <Sidebar
          documents={documents}
          activeId={activeId}
          open={sidebarOpen}
          onSelect={handleSelectDoc}
          onCreate={handleCreateDoc}
          onDelete={handleDeleteDoc}
        />
        <EditorCanvas editor={editor} />
      </div>

      <StatusBar editor={editor} />
    </div>
  );
}
