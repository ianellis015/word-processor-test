import type { ReactNode } from 'react';
import Dropdown from './toolbar/Dropdown';
import { ChevronDownIcon, DownloadIcon, FileTextIcon, PrinterIcon } from './icons';

interface ExportMenuProps {
  onExportText: () => void;
  onExportHtml: () => void;
  onPrint: () => void;
}

function ExportItem({
  icon,
  label,
  onSelect,
}: {
  icon: ReactNode;
  label: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onSelect}
      className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-white/10"
    >
      <span className="text-gray-500 dark:text-gray-400">{icon}</span>
      {label}
    </button>
  );
}

/** Header dropdown with the document export / print actions. */
export default function ExportMenu({ onExportText, onExportHtml, onPrint }: ExportMenuProps) {
  return (
    <Dropdown
      title="Export or print"
      align="right"
      panelClassName="min-w-[200px]"
      buttonClassName="flex h-8 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-white/10"
      renderButton={() => (
        <>
          <DownloadIcon size={16} />
          <span className="hidden sm:inline">Export</span>
          <ChevronDownIcon size={14} />
        </>
      )}
    >
      {(close) => (
        <>
          <ExportItem
            icon={<FileTextIcon size={16} />}
            label="Plain text (.txt)"
            onSelect={() => {
              onExportText();
              close();
            }}
          />
          <ExportItem
            icon={<DownloadIcon size={16} />}
            label="HTML (.html)"
            onSelect={() => {
              onExportHtml();
              close();
            }}
          />
          <div className="my-1 h-px bg-gray-200 dark:bg-gray-700" />
          <ExportItem
            icon={<PrinterIcon size={16} />}
            label="Print…"
            onSelect={() => {
              onPrint();
              close();
            }}
          />
        </>
      )}
    </Dropdown>
  );
}
