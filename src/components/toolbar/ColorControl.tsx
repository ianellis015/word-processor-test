import type { ReactNode } from 'react';
import Dropdown from './Dropdown';

interface ColorControlProps {
  title: string;
  /** Swatch colors to display in the grid. */
  swatches: string[];
  /** Color of the small bar under the trigger glyph (the "current" color). */
  barColor: string;
  /** Trigger face, e.g. an "A" glyph or a highlighter icon. */
  children: ReactNode;
  onSelect: (color: string) => void;
  onClear: () => void;
  clearLabel: string;
}

/**
 * A color picker used for both text color and highlight color. Renders a
 * trigger with a colored underline plus a swatch grid and a "clear" option.
 */
export default function ColorControl({
  title,
  swatches,
  barColor,
  children,
  onSelect,
  onClear,
  clearLabel,
}: ColorControlProps) {
  return (
    <Dropdown
      title={title}
      panelClassName="min-w-[180px]"
      renderButton={() => (
        <span className="flex flex-col items-center justify-center leading-none">
          <span className="text-sm font-medium">{children}</span>
          <span
            className="mt-0.5 h-1 w-4 rounded-sm"
            style={{ backgroundColor: barColor }}
          />
        </span>
      )}
      buttonClassName="flex h-8 min-w-8 items-center justify-center rounded-md px-1.5 text-gray-700 transition-colors hover:bg-gray-200/70 dark:text-gray-200 dark:hover:bg-white/10"
    >
      {(close) => (
        <div className="p-2">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              onClear();
              close();
            }}
            className="mb-2 w-full rounded-md px-2 py-1.5 text-left text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/10"
          >
            {clearLabel}
          </button>
          <div className="grid grid-cols-6 gap-1.5">
            {swatches.map((color) => (
              <button
                key={color}
                type="button"
                title={color}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onSelect(color);
                  close();
                }}
                className="h-6 w-6 rounded-md border border-black/10 transition-transform hover:scale-110 dark:border-white/20"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>
      )}
    </Dropdown>
  );
}
