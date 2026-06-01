import { useEffect, useRef, useState, type ReactNode } from 'react';

interface DropdownProps {
  /** Tooltip / accessible label for the trigger button. */
  title: string;
  /** Trigger button contents; receives the current open state. */
  renderButton: (open: boolean) => ReactNode;
  /** Panel contents; receives a `close` callback to dismiss the menu. */
  children: (close: () => void) => ReactNode;
  buttonClassName?: string;
  panelClassName?: string;
  /** Which edge of the trigger the panel aligns to. */
  align?: 'left' | 'right';
}

/**
 * Generic dropdown used by the toolbar (font/size/heading menus, color
 * pickers, export menu). Handles open/close, outside-click, and Escape.
 */
export default function Dropdown({
  title,
  renderButton,
  children,
  buttonClassName,
  panelClassName,
  align = 'left',
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handlePointer(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        title={title}
        aria-label={title}
        aria-haspopup="menu"
        aria-expanded={open}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setOpen((value) => !value)}
        className={
          buttonClassName ??
          'flex h-8 items-center gap-1 rounded-md px-2 text-sm text-gray-700 transition-colors hover:bg-gray-200/70 dark:text-gray-200 dark:hover:bg-white/10'
        }
      >
        {renderButton(open)}
      </button>

      {open && (
        <div
          role="menu"
          className={[
            'absolute z-50 mt-1 overflow-hidden rounded-lg border border-gray-200 bg-white py-1 shadow-lg',
            'dark:border-gray-700 dark:bg-[#2a2a2a]',
            align === 'right' ? 'right-0' : 'left-0',
            panelClassName ?? 'min-w-[180px]',
          ].join(' ')}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}
