import { EditorContent, type Editor } from '@tiptap/react';

interface EditorCanvasProps {
  editor: Editor | null;
}

/**
 * The gray workspace containing the white document "page". TipTap renders the
 * editable content via <EditorContent>; the page styling (width, padding,
 * shadow) lives here while the typographic styles live in index.css.
 */
export default function EditorCanvas({ editor }: EditorCanvasProps) {
  return (
    <div className="thin-scrollbar flex-1 overflow-y-auto bg-gray-100 dark:bg-[#171717]">
      <div className="px-4 py-6 sm:py-10">
        <div
          className="page-sheet mx-auto min-h-[1056px] w-full max-w-[816px] rounded-sm bg-white px-6 py-10 shadow-page dark:bg-[#1e1e1e] sm:px-[72px] sm:py-[84px]"
          // Clicking the page margin (outside the text) focuses the editor so
          // the whole page feels writable.
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) editor?.chain().focus('end').run();
          }}
        >
          <EditorContent editor={editor} />
        </div>
      </div>
    </div>
  );
}
