import type { Editor } from '@tiptap/react';

interface StatusBarProps {
  editor: Editor | null;
}

/** Footer showing live word / character counts and an estimated read time. */
export default function StatusBar({ editor }: StatusBarProps) {
  // Use a single newline between blocks so words across paragraphs are counted
  // separately without inflating the character count with blank lines.
  const text = editor?.getText({ blockSeparator: '\n' }) ?? '';
  const words = (text.match(/\S+/g) ?? []).length;
  const characters = text.replace(/\n/g, '').length;
  const minutes = Math.max(1, Math.ceil(words / 200)); // ~200 wpm reading speed

  return (
    <footer className="no-print flex items-center justify-between border-t border-gray-200 bg-white px-4 py-1.5 text-xs text-gray-500 dark:border-gray-700 dark:bg-[#252525] dark:text-gray-400">
      <div className="flex items-center gap-3">
        <span>
          <span className="font-medium text-gray-700 dark:text-gray-300">{words}</span>{' '}
          {words === 1 ? 'word' : 'words'}
        </span>
        <span aria-hidden>·</span>
        <span>
          <span className="font-medium text-gray-700 dark:text-gray-300">{characters}</span>{' '}
          {characters === 1 ? 'character' : 'characters'}
        </span>
      </div>
      {words > 0 && <span>{minutes} min read</span>}
    </footer>
  );
}
