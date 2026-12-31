const ALLOWED_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'P', 'BR', 'UL', 'OL', 'LI', 'DIV', 'SPAN', 'A']);

export function sanitizeRichText(input = '') {
  if (typeof window === 'undefined' || !input) return String(input || '');
  const doc = new DOMParser().parseFromString(`<div>${String(input)}</div>`, 'text/html');
  const root = doc.body.firstElementChild;
  if (!root) return '';

  const cleanNode = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return document.createTextNode(node.textContent || '');
    if (node.nodeType !== Node.ELEMENT_NODE) return document.createTextNode(node.textContent || '');
    const tag = node.tagName.toUpperCase();
    if (!ALLOWED_TAGS.has(tag)) {
      const frag = document.createDocumentFragment();
      Array.from(node.childNodes).forEach((child) => frag.appendChild(cleanNode(child)));
      return frag;
    }
    const el = document.createElement(tag.toLowerCase());
    if (tag === 'A') {
      const href = (node.getAttribute('href') || '').trim();
      if (/^(https?:|mailto:|tel:)/i.test(href)) {
        el.setAttribute('href', href);
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noreferrer');
      }
    }
    Array.from(node.childNodes).forEach((child) => el.appendChild(cleanNode(child)));
    return el;
  };

  const out = document.createElement('div');
  Array.from(root.childNodes).forEach((child) => out.appendChild(cleanNode(child)));

  // Normalize empty paragraphs/divs produced by contentEditable.
  return out.innerHTML
    .replace(/<div><br><\/div>/g, '<br>')
    .replace(/<p><br><\/p>/g, '<br>')
    .trim();
}

export function hasRichText(value = '') {
  return /<(ul|ol|li|b|strong|i|em|u|a|br|p|div)\b/i.test(String(value || ''));
}

export function toRichTextHtml(value = '') {
  const raw = String(value || '');
  if (!raw.trim()) return '';
  if (hasRichText(raw)) return sanitizeRichText(raw);
  // Plain text: preserve line breaks.
  const escaped = raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
  return escaped.replace(/\n/g, '<br>');
}

export function richTextToPlainText(value = '') {
  if (typeof window === 'undefined') return String(value || '');
  const html = toRichTextHtml(value);
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
}
