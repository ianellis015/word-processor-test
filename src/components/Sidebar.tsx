import { memo } from 'react';
import type { Doc } from '../types';
import { DEFAULT_TITLE } from '../constants';
import { PlusIcon, TrashIcon } from './icons';

interface SidebarProps {
  documents: Doc[];
  activeId: string;
  open: boolean;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
}

/** Format a timestamp as a short, human-friendly "last edited" label. */
function formatWhen(ts: number): string {
  const date = new Date(ts);
  const isToday = date.toDateString() === new Date().toDateString();
  return isToday
    ? date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function Sidebar({ documents, activeId, open, onSelect, onCreate, onDelete }: SidebarProps) {
  // Most recently edited first.
  const ordered = [...documents].sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <aside
      className={[
        'no-print shrink-0 overflow-hidden border-r border-gray-200 bg-gray-50 transition-[width] duration-200',
        'dark:border-gray-700 dark:bg-[#202020]',
        open ? 'w-64' : 'w-0',
      ].join(' ')}
    >
      <div className="flex h-full w-64 flex-col">
        <div className="flex items-center justify-between px-4 pb-2 pt-4">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            Documents
          </h2>
        </div>

        <div className="px-3 pb-2">
          <button
            type="button"
            onClick={onCreate}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 dark:border-gray-600 dark:text-gray-300 dark:hover:border-blue-500 dark:hover:bg-blue-500/10 dark:hover:text-blue-300"
          >
            <PlusIcon size={16} />
            New document
          </button>
        </div>

        <nav className="thin-scrollbar flex-1 overflow-y-auto px-2 py-1">
          {ordered.map((doc) => {
            const isActive = doc.id === activeId;
            return (
              <div
                key={doc.id}
                className={[
                  'group relative mb-0.5 flex cursor-pointer items-center rounded-lg px-3 py-2 transition-colors',
                  isActive
                    ? 'bg-blue-100 dark:bg-blue-500/20'
                    : 'hover:bg-gray-200/70 dark:hover:bg-white/5',
                ].join(' ')}
                onClick={() => onSelect(doc.id)}
              >
                <div className="min-w-0 flex-1">
                  <div
                    className={[
                      'truncate text-sm',
                      isActive
                        ? 'font-medium text-blue-800 dark:text-blue-200'
                        : 'text-gray-800 dark:text-gray-200',
                    ].join(' ')}
                  >
                    {doc.title.trim() || DEFAULT_TITLE}
                  </div>
                  <div className="text-xs text-gray-400 dark:text-gray-500">
                    {formatWhen(doc.updatedAt)}
                  </div>
                </div>

                <button
                  type="button"
                  title="Delete document"
                  aria-label={`Delete ${doc.title.trim() || DEFAULT_TITLE}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(doc.id);
                  }}
                  className="ml-1 hidden rounded-md p-1 text-gray-400 hover:bg-red-100 hover:text-red-600 group-hover:block dark:hover:bg-red-500/20 dark:hover:text-red-400"
                >
                  <TrashIcon size={15} />
                </button>
              </div>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}

// Memoized so it doesn't re-render on every editor keystroke.
export default memo(Sidebar);
