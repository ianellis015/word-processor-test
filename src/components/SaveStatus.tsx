import type { SaveStatus as SaveStatusType } from '../types';

interface SaveStatusProps {
  status: SaveStatusType;
}

const LABELS: Record<SaveStatusType, string> = {
  saving: 'Saving…',
  saved: 'All changes saved',
  unsaved: 'Unsaved changes',
};

const DOT_COLORS: Record<SaveStatusType, string> = {
  saving: 'bg-amber-400',
  saved: 'bg-green-500',
  unsaved: 'bg-gray-400',
};

/** Small autosave indicator shown in the header. */
export default function SaveStatus({ status }: SaveStatusProps) {
  return (
    <div
      className="hidden items-center gap-1.5 text-xs text-gray-500 sm:flex dark:text-gray-400"
      role="status"
      aria-live="polite"
    >
      <span
        className={[
          'h-2 w-2 rounded-full',
          DOT_COLORS[status],
          status === 'saving' ? 'animate-pulse' : '',
        ].join(' ')}
      />
      {LABELS[status]}
    </div>
  );
}
