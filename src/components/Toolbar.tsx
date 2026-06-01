import type { Editor } from '@tiptap/react';
import type { CSSProperties, ReactNode } from 'react';
import ToolbarButton from './toolbar/ToolbarButton';
import Dropdown from './toolbar/Dropdown';
import ColorControl from './toolbar/ColorControl';
import LinkControl from './toolbar/LinkControl';
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BulletListIcon,
  ChevronDownIcon,
  HorizontalRuleIcon,
  OrderedListIcon,
  QuoteIcon,
  RedoIcon,
  UndoIcon,
} from './icons';
import {
  DEFAULT_FONT_SIZE,
  FONT_FAMILIES,
  FONT_SIZES,
  HIGHLIGHT_COLORS,
  TEXT_COLORS,
} from '../constants';

interface ToolbarProps {
  editor: Editor | null;
}

/** A single row inside one of the select-style dropdown menus. */
function MenuItem({
  active,
  onSelect,
  children,
  style,
}: {
  active: boolean;
  onSelect: () => void;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onSelect}
      style={style}
      className={[
        'flex w-full items-center px-3 py-1.5 text-left text-sm transition-colors',
        active
          ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300'
          : 'text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-white/10',
      ].join(' ')}
    >
      {children}
    </button>
  );
}

/** Vertical separator between groups of controls. */
function Divider() {
  return <span className="mx-1 h-6 w-px shrink-0 bg-gray-200 dark:bg-gray-700" />;
}

const triggerButtonClass =
  'flex h-8 items-center gap-1 rounded-md px-2 text-sm text-gray-700 transition-colors hover:bg-gray-200/70 dark:text-gray-200 dark:hover:bg-white/10';

export default function Toolbar({ editor }: ToolbarProps) {
  // The editor is briefly null while it initializes.
  if (!editor) return null;

  // --- Read current formatting at the selection (drives active states) ---
  const textStyle = editor.getAttributes('textStyle');
  const currentFontFamily: string = textStyle.fontFamily ?? '';
  const currentFontSize: string =
    (textStyle.fontSize ? String(textStyle.fontSize).replace('px', '') : '') || DEFAULT_FONT_SIZE;
  const currentColor: string = textStyle.color ?? '#1f2328';
  const currentHighlight: string = editor.getAttributes('highlight').color ?? '#ffe066';
  const linkHref: string = editor.getAttributes('link').href ?? '';

  // Label for the block-type (paragraph/heading) dropdown.
  let blockLabel = 'Normal text';
  if (editor.isActive('heading', { level: 1 })) blockLabel = 'Heading 1';
  else if (editor.isActive('heading', { level: 2 })) blockLabel = 'Heading 2';
  else if (editor.isActive('heading', { level: 3 })) blockLabel = 'Heading 3';

  const currentFamilyLabel =
    FONT_FAMILIES.find((f) => f.value === currentFontFamily)?.label ?? 'Default';

  // --- Link helpers ---
  function applyLink(url: string) {
    if (!editor) return;
    const hasSelection = !editor.state.selection.empty;
    if (!hasSelection && !editor.isActive('link')) {
      // No selection: insert the URL as its own linked text.
      const { from } = editor.state.selection;
      editor
        .chain()
        .focus()
        .insertContent(url)
        .setTextSelection({ from, to: from + url.length })
        .setLink({ href: url })
        .setTextSelection(from + url.length)
        .run();
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    }
  }

  function removeLink() {
    editor?.chain().focus().extendMarkRange('link').unsetLink().run();
  }

  return (
    <div className="no-print w-full border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-[#252525]">
      <div className="thin-scrollbar mx-auto flex max-w-[1100px] items-center gap-0.5 overflow-x-auto px-2 py-1.5">
        {/* Undo / redo */}
        <ToolbarButton
          title="Undo (Ctrl/Cmd+Z)"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
        >
          <UndoIcon />
        </ToolbarButton>
        <ToolbarButton
          title="Redo (Ctrl/Cmd+Shift+Z)"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
        >
          <RedoIcon />
        </ToolbarButton>

        <Divider />

        {/* Block type (paragraph / headings) */}
        <Dropdown
          title="Text style"
          buttonClassName={triggerButtonClass}
          panelClassName="min-w-[180px]"
          renderButton={() => (
            <>
              <span className="w-[88px] truncate text-left">{blockLabel}</span>
              <ChevronDownIcon size={14} />
            </>
          )}
        >
          {(close) => (
            <>
              <MenuItem
                active={editor.isActive('paragraph') && !editor.isActive('heading')}
                onSelect={() => {
                  editor.chain().focus().setParagraph().run();
                  close();
                }}
              >
                Normal text
              </MenuItem>
              {[1, 2, 3].map((level) => (
                <MenuItem
                  key={level}
                  active={editor.isActive('heading', { level })}
                  onSelect={() => {
                    editor
                      .chain()
                      .focus()
                      .setHeading({ level: level as 1 | 2 | 3 })
                      .run();
                    close();
                  }}
                  style={{
                    fontSize: level === 1 ? '1.3rem' : level === 2 ? '1.1rem' : '1rem',
                    fontWeight: 700,
                  }}
                >
                  Heading {level}
                </MenuItem>
              ))}
            </>
          )}
        </Dropdown>

        <Divider />

        {/* Font family */}
        <Dropdown
          title="Font"
          buttonClassName={triggerButtonClass}
          panelClassName="min-w-[180px]"
          renderButton={() => (
            <>
              <span className="w-[92px] truncate text-left">{currentFamilyLabel}</span>
              <ChevronDownIcon size={14} />
            </>
          )}
        >
          {(close) => (
            <>
              {FONT_FAMILIES.map((font) => (
                <MenuItem
                  key={font.label}
                  active={currentFontFamily === font.value}
                  onSelect={() => {
                    if (font.value) editor.chain().focus().setFontFamily(font.value).run();
                    else editor.chain().focus().unsetFontFamily().run();
                    close();
                  }}
                  style={{ fontFamily: font.value || undefined }}
                >
                  {font.label}
                </MenuItem>
              ))}
            </>
          )}
        </Dropdown>

        {/* Font size */}
        <Dropdown
          title="Font size"
          buttonClassName={triggerButtonClass}
          panelClassName="min-w-[80px]"
          renderButton={() => (
            <>
              <span className="w-6 text-center">{currentFontSize}</span>
              <ChevronDownIcon size={14} />
            </>
          )}
        >
          {(close) => (
            <div className="max-h-64 overflow-y-auto">
              {FONT_SIZES.map((size) => (
                <MenuItem
                  key={size}
                  active={currentFontSize === size}
                  onSelect={() => {
                    editor.chain().focus().setFontSize(`${size}px`).run();
                    close();
                  }}
                >
                  {size}
                </MenuItem>
              ))}
            </div>
          )}
        </Dropdown>

        <Divider />

        {/* Inline marks */}
        <ToolbarButton
          title="Bold (Ctrl/Cmd+B)"
          active={editor.isActive('bold')}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <span className="font-bold">B</span>
        </ToolbarButton>
        <ToolbarButton
          title="Italic (Ctrl/Cmd+I)"
          active={editor.isActive('italic')}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <span className="font-serif italic">I</span>
        </ToolbarButton>
        <ToolbarButton
          title="Underline (Ctrl/Cmd+U)"
          active={editor.isActive('underline')}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <span className="underline">U</span>
        </ToolbarButton>
        <ToolbarButton
          title="Strikethrough"
          active={editor.isActive('strike')}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <span className="line-through">S</span>
        </ToolbarButton>

        <Divider />

        {/* Text & highlight color */}
        <ColorControl
          title="Text color"
          swatches={TEXT_COLORS}
          barColor={currentColor}
          clearLabel="Automatic"
          onSelect={(color) => editor.chain().focus().setColor(color).run()}
          onClear={() => editor.chain().focus().unsetColor().run()}
        >
          A
        </ColorControl>
        <ColorControl
          title="Highlight color"
          swatches={HIGHLIGHT_COLORS}
          barColor={currentHighlight}
          clearLabel="No highlight"
          onSelect={(color) => editor.chain().focus().setHighlight({ color }).run()}
          onClear={() => editor.chain().focus().unsetHighlight().run()}
        >
          <span className="px-0.5" style={{ backgroundColor: currentHighlight }}>
            H
          </span>
        </ColorControl>

        <Divider />

        {/* Link */}
        <LinkControl
          currentHref={linkHref}
          active={editor.isActive('link')}
          onApply={applyLink}
          onRemove={removeLink}
        />

        <Divider />

        {/* Lists & blockquote */}
        <ToolbarButton
          title="Bulleted list"
          active={editor.isActive('bulletList')}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <BulletListIcon />
        </ToolbarButton>
        <ToolbarButton
          title="Numbered list"
          active={editor.isActive('orderedList')}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <OrderedListIcon />
        </ToolbarButton>
        <ToolbarButton
          title="Block quote"
          active={editor.isActive('blockquote')}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <QuoteIcon />
        </ToolbarButton>

        <Divider />

        {/* Alignment */}
        <ToolbarButton
          title="Align left"
          active={editor.isActive({ textAlign: 'left' })}
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
        >
          <AlignLeftIcon />
        </ToolbarButton>
        <ToolbarButton
          title="Align center"
          active={editor.isActive({ textAlign: 'center' })}
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
        >
          <AlignCenterIcon />
        </ToolbarButton>
        <ToolbarButton
          title="Align right"
          active={editor.isActive({ textAlign: 'right' })}
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
        >
          <AlignRightIcon />
        </ToolbarButton>

        <Divider />

        {/* Horizontal rule */}
        <ToolbarButton
          title="Insert horizontal rule"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
        >
          <HorizontalRuleIcon />
        </ToolbarButton>
      </div>
    </div>
  );
}
