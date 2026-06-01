import type { SaveStatus as SaveStatusType, Theme } from '../types';
import DocumentTitle from './DocumentTitle';
import SaveStatus from './SaveStatus';
import ExportMenu from './ExportMenu';
import { MenuIcon, MoonIcon, SunIcon } from './icons';

interface HeaderProps {
  title: string;
  onTitleChange: (title: string) => void;
  onTitleCommit: () => void;
  saveStatus: SaveStatusType;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  theme: Theme;
  onToggleTheme: () => void;
  onExportText: () => void;
  onExportHtml: () => void;
  onPrint: () => void;
}

/** Top application bar: sidebar toggle, document title, save status, export, theme. */
export default function Header({
  title,
  onTitleChange,
  onTitleCommit,
  saveStatus,
  sidebarOpen,
  onToggleSidebar,
  theme,
  onToggleTheme,
  onExportText,
  onExportHtml,
  onPrint,
}: HeaderProps) {
  return (
    <header className="no-print z-10 flex items-center gap-2 border-b border-gray-200 bg-white px-3 py-2 dark:border-gray-700 dark:bg-[#252525]">
      <button
        type="button"
        title={sidebarOpen ? 'Hide documents' : 'Show documents'}
        aria-label={sidebarOpen ? 'Hide documents' : 'Show documents'}
        onClick={onToggleSidebar}
        className="rounded-md p-1.5 text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/10"
      >
        <MenuIcon size={20} />
      </button>

      <DocumentTitle title={title} onChange={onTitleChange} onCommit={onTitleCommit} />

      <SaveStatus status={saveStatus} />

      <ExportMenu onExportText={onExportText} onExportHtml={onExportHtml} onPrint={onPrint} />

      <button
        type="button"
        title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        onClick={onToggleTheme}
        className="rounded-md p-1.5 text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/10"
      >
        {theme === 'dark' ? <SunIcon size={20} /> : <MoonIcon size={20} />}
      </button>
    </header>
  );
}
