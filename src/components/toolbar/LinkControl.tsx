import { useState } from 'react';
import Dropdown from './Dropdown';
import { LinkIcon } from '../icons';

interface LinkControlProps {
  /** Existing href at the current selection, if any. */
  currentHref: string;
  active: boolean;
  onApply: (url: string) => void;
  onRemove: () => void;
}

/** The form shown inside the link dropdown. */
function LinkPanel({
  initialHref,
  showRemove,
  onApply,
  onRemove,
  close,
}: {
  initialHref: string;
  showRemove: boolean;
  onApply: (url: string) => void;
  onRemove: () => void;
  close: () => void;
}) {
  const [url, setUrl] = useState(initialHref);

  function submit() {
    const trimmed = url.trim();
    if (trimmed) {
      onApply(trimmed);
      close();
    }
  }

  return (
    <div className="flex w-64 flex-col gap-2 p-2">
      <input
        type="url"
        autoFocus
        value={url}
        placeholder="https://example.com"
        onChange={(e) => setUrl(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            submit();
          }
        }}
        className="w-full rounded-md border border-gray-300 px-2.5 py-1.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-[#1e1e1e] dark:text-gray-100"
      />
      <div className="flex items-center justify-end gap-2">
        {showRemove && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              onRemove();
              close();
            }}
            className="rounded-md px-2.5 py-1.5 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
          >
            Remove
          </button>
        )}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={submit}
          className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          Apply
        </button>
      </div>
    </div>
  );
}

/** Toolbar control for inserting/editing links. */
export default function LinkControl({ currentHref, active, onApply, onRemove }: LinkControlProps) {
  return (
    <Dropdown
      title="Insert link"
      align="right"
      panelClassName="min-w-[16rem]"
      renderButton={() => <LinkIcon />}
      buttonClassName={[
        'flex h-8 min-w-8 items-center justify-center rounded-md px-1.5 transition-colors',
        active
          ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/25 dark:text-blue-300'
          : 'text-gray-700 hover:bg-gray-200/70 dark:text-gray-200 dark:hover:bg-white/10',
      ].join(' ')}
    >
      {(close) => (
        <LinkPanel
          initialHref={currentHref}
          showRemove={active}
          onApply={onApply}
          onRemove={onRemove}
          close={close}
        />
      )}
    </Dropdown>
  );
}
