/**
 * Export helpers: download the document as plain text or HTML, and open a
 * print-friendly window for the browser print dialog.
 */

/**
 * Content styles embedded into exported / printed HTML so the output mirrors
 * how the document looks in the editor. This intentionally mirrors the
 * `.ProseMirror` rules in `index.css` (kept separate because exported files
 * are standalone and cannot reference the app's stylesheet).
 */
const CONTENT_STYLES = `
  body {
    font-family: Arial, Helvetica, sans-serif;
    font-size: 16px;
    line-height: 1.75;
    color: #1f2328;
    max-width: 816px;
    margin: 48px auto;
    padding: 0 24px;
  }
  h1 { font-size: 2em; font-weight: 700; line-height: 1.2; margin: 0.8em 0 0; }
  h2 { font-size: 1.5em; font-weight: 700; line-height: 1.25; margin: 0.8em 0 0; }
  h3 { font-size: 1.25em; font-weight: 600; line-height: 1.3; margin: 0.8em 0 0; }
  p { margin: 0.75em 0; }
  ul, ol { padding-left: 1.5em; }
  blockquote {
    border-left: 3px solid #d0d7de;
    padding-left: 1em;
    color: #57606a;
    font-style: italic;
    margin: 0.75em 0;
  }
  a { color: #0969da; }
  hr { border: none; border-top: 1px solid #d0d7de; margin: 1.5em 0; }
  mark { padding: 0.1em 0; }
  code { background: rgba(175,184,193,0.2); padding: 0.15em 0.3em; border-radius: 4px; }
  pre { background: #f6f8fa; padding: 0.8em 1em; border-radius: 8px; overflow-x: auto; }
`;

/** Escape text for safe insertion into an HTML document. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Build a complete, standalone HTML document string. */
export function buildStandaloneHtml(title: string, contentHtml: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
<style>${CONTENT_STYLES}</style>
</head>
<body>
${contentHtml}
</body>
</html>`;
}

/** Trigger a browser download of the given string as a file. */
function downloadFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  // Release the object URL on the next tick so the download has time to start.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

/** Turn a document title into a safe file name (without extension). */
function safeFileName(title: string): string {
  const trimmed = title.trim() || 'document';
  return trimmed.replace(/[^a-z0-9\-_ ]/gi, '').replace(/\s+/g, '-').toLowerCase();
}

export function exportAsText(title: string, plainText: string): void {
  downloadFile(`${safeFileName(title)}.txt`, plainText, 'text/plain;charset=utf-8');
}

export function exportAsHtml(title: string, contentHtml: string): void {
  const html = buildStandaloneHtml(title, contentHtml);
  downloadFile(`${safeFileName(title)}.html`, html, 'text/html;charset=utf-8');
}

/**
 * Open the document in a new window and trigger the browser print dialog.
 * Using a dedicated window keeps the printout clean (no app chrome) and lets
 * the browser handle pagination.
 */
export function printDocument(title: string, contentHtml: string): void {
  const printWindow = window.open('', '_blank', 'width=900,height=1000');
  if (!printWindow) {
    // Most likely a popup blocker — let the user know rather than failing silently.
    alert('Unable to open the print window. Please allow popups for this site.');
    return;
  }
  printWindow.document.write(buildStandaloneHtml(title, contentHtml));
  printWindow.document.close();
  printWindow.focus();
  // Give the new document a moment to lay out before printing.
  setTimeout(() => printWindow.print(), 350);
}
