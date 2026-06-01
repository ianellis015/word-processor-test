import type { ReactNode } from 'react';

interface ToolbarButtonProps {
  onClick: () => void;
  /** Highlights the button when the formatting is currently active. */
  active?: boolean;
  disabled?: boolean;
  /** Native tooltip text (also used as the accessible label). */
  title: string;
  children: ReactNode;
}

/**
 * A single toolbar control. Shows an active state (used to reflect the
 * formatting at the current selection) and a hover/disabled state.
 */
export default function ToolbarButton({
  onClick,
  active = false,
  disabled = false,
  title,
  children,
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      disabled={disabled}
      // Keep focus in the editor when clicking a toolbar control so the
      // current text selection isn't lost.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={[
        'flex h-8 min-w-8 items-center justify-center gap-1 rounded-md px-1.5 text-sm',
        'transition-colors select-none',
        'disabled:cursor-not-allowed disabled:opacity-40',
        active
          ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/25 dark:text-blue-300'
          : 'text-gray-700 hover:bg-gray-200/70 dark:text-gray-200 dark:hover:bg-white/10',
      ].join(' ')}
    >
      {children}
    </button>
  );
}
