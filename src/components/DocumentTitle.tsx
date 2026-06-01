interface DocumentTitleProps {
  title: string;
  onChange: (title: string) => void;
  /** Called when the user presses Enter (used to move focus into the editor). */
  onCommit?: () => void;
}

/** Borderless, inline-editable document title shown in the header. */
export default function DocumentTitle({ title, onChange, onCommit }: DocumentTitleProps) {
  return (
    <input
      type="text"
      value={title}
      aria-label="Document title"
      placeholder="Untitled Document"
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.currentTarget.blur();
          onCommit?.();
        }
      }}
      className="min-w-0 flex-1 truncate rounded-md bg-transparent px-2 py-1 text-base font-medium text-gray-900 outline-none hover:bg-gray-100 focus:bg-gray-100 focus:ring-1 focus:ring-blue-400 dark:text-gray-100 dark:hover:bg-white/5 dark:focus:bg-white/5"
    />
  );
}
