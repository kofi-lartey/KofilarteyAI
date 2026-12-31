import { useEffect, useRef } from 'react';
import { Bold, Italic, List, ListOrdered, Underline, Link2 } from 'lucide-react';
import { sanitizeRichText, toRichTextHtml } from '../../lib/richText';

function ToolbarButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}
      className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors"
      aria-label={label}
      title={label}
    >
      {children}
    </button>
  );
}

export default function RichTextEditor({ value, onChange, placeholder = 'Write here…', minHeight = 180 }) {
  const ref = useRef(null);
  const lastHtmlRef = useRef('');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const next = toRichTextHtml(value || '');
    if (next !== lastHtmlRef.current && next !== el.innerHTML) {
      el.innerHTML = next;
      lastHtmlRef.current = next;
    }
  }, [value]);

  const emit = () => {
    const el = ref.current;
    if (!el) return;
    const clean = sanitizeRichText(el.innerHTML);
    lastHtmlRef.current = clean;
    onChange(clean);
  };

  const cmd = (command, arg) => {
    ref.current?.focus();
    document.execCommand(command, false, arg);
    emit();
  };

  const addLink = () => {
    const url = window.prompt('Enter link URL (https://...)');
    if (!url) return;
    cmd('createLink', url);
  };

  return (
    <div className="rounded-xl border border-outline-variant bg-surface-container-lowest overflow-hidden focus-within:border-primary transition-colors">
      <div className="flex flex-wrap items-center gap-2 px-3 py-2 border-b border-outline-variant/60 bg-surface-container-low/30">
        <ToolbarButton label="Bold" onClick={() => cmd('bold')}><Bold className="h-4 w-4" aria-hidden="true" /></ToolbarButton>
        <ToolbarButton label="Italic" onClick={() => cmd('italic')}><Italic className="h-4 w-4" aria-hidden="true" /></ToolbarButton>
        <ToolbarButton label="Underline" onClick={() => cmd('underline')}><Underline className="h-4 w-4" aria-hidden="true" /></ToolbarButton>
        <span className="w-px h-6 bg-outline-variant/70 mx-1" aria-hidden="true" />
        <ToolbarButton label="Bulleted list" onClick={() => cmd('insertUnorderedList')}><List className="h-4 w-4" aria-hidden="true" /></ToolbarButton>
        <ToolbarButton label="Numbered list" onClick={() => cmd('insertOrderedList')}><ListOrdered className="h-4 w-4" aria-hidden="true" /></ToolbarButton>
        <ToolbarButton label="Insert link" onClick={addLink}><Link2 className="h-4 w-4" aria-hidden="true" /></ToolbarButton>
        <span className="ml-auto font-body text-[11px] text-on-surface-variant">Bold, italic, bullets, links</span>
      </div>
      <div className="relative">
        {!String(value || '').replace(/<[^>]*>/g, '').trim() ? (
          <div className="pointer-events-none absolute left-4 top-3 font-body text-body-sm text-on-surface-variant/60">{placeholder}</div>
        ) : null}
        <div
          ref={ref}
          contentEditable
          suppressContentEditableWarning
          onInput={emit}
          onBlur={emit}
          className="px-4 py-3 font-body text-body-sm text-on-surface outline-none [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-1 [&_a]:text-primary [&_a]:underline [&_strong]:font-semibold"
          style={{ minHeight }}
        />
      </div>
    </div>
  );
}
