// Turns a lesson's Markdown into parts, so diagrams, simulations and quizzes can be real components.
import { marked, type Token, type TokensList } from 'marked';

export type Part =
  | { kind: 'html'; html: string }
  | { kind: 'heading'; id: string; text: string; html: string }
  | { kind: 'diagram'; source: string }
  | { kind: 'sim'; name: string }
  | { kind: 'section-end'; section: string };

export const inlineHtml = (text: string) => marked.parseInline(text) as string;
export function plain(markdown: string) {
  const box = document.createElement('div');
  box.innerHTML = inlineHtml(markdown);
  return (box.textContent ?? '').trim();
}

// Links between lesson files become viewer routes.
function fixLinks(root: DocumentFragment, file: string) {
  for (const a of root.querySelectorAll('a')) {
    const href = a.getAttribute('href') ?? '';
    if (/^[a-z]+:|^#/i.test(href)) continue;
    const target = new URL(href, `http://viewer/${file}.md`).pathname.match(/^\/((guide|exams|stories|lab)\/[\w-]+)\.md$/);
    if (target) a.setAttribute('href', `#${target[1]}`);
  }
}

// The mock interviews keep hints and rubrics folded, so they are not read by accident.
function foldSpoilers(root: DocumentFragment) {
  const fold = (node: Element, label: string) => {
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = label;
    node.replaceWith(details);
    details.append(summary, node);
  };
  for (const em of root.querySelectorAll('li em')) fold(em, 'Interviewer-only hint / model answer');
  for (const table of root.querySelectorAll('.table-wrap')) fold(table, 'Open rubric / interviewer reference');
}

function polish(html: string, file: string) {
  const template = document.createElement('template');
  template.innerHTML = html;
  const root = template.content;
  for (const table of root.querySelectorAll('table')) {
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    table.replaceWith(wrap);
    wrap.append(table);
  }
  for (const p of root.querySelectorAll('blockquote > p:first-child')) {
    if (!p.innerHTML.startsWith('[!TIP]')) continue;
    p.innerHTML = p.innerHTML.replace(/^\[!TIP\]\s*(<br>)?/, '');
    p.parentElement!.classList.add('tip');
  }
  fixLinks(root, file);
  if (file === 'exams/mock-interviews') foldSpoilers(root);
  return template.innerHTML;
}

export function toParts(text: string, file: string): Part[] {
  const tokens: TokensList = marked.lexer(text);
  const parts: Part[] = [];
  const ids = new Set<string>();
  let pending: Token[] = [];
  let section: string | undefined;
  const flush = () => {
    if (!pending.length) return;
    const html = polish(marked.parser(Object.assign(pending, { links: tokens.links })), file);
    if (html.trim()) parts.push({ kind: 'html', html });
    pending = [];
  };
  const endSection = () => {
    flush();
    if (section !== undefined) parts.push({ kind: 'section-end', section });
  };
  for (const token of tokens) {
    const sim = token.type === 'html' && token.raw.match(/^\s*<!--\s*sim:\s*([\w-]+)\s*-->\s*$/);
    if (sim) {
      flush();
      parts.push({ kind: 'sim', name: sim[1] });
    } else if (token.type === 'code' && token.lang === 'mermaid') {
      flush();
      parts.push({ kind: 'diagram', source: token.text });
    } else if (token.type === 'heading' && token.depth === 2) {
      endSection();
      section = plain(token.text);
      const base = section.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section';
      let id = base;
      for (let n = 2; ids.has(id); n++) id = `${base}-${n}`;
      ids.add(id);
      parts.push({ kind: 'heading', id, text: section, html: inlineHtml(token.text) });
    } else pending.push(token);
  }
  endSection();
  return parts;
}
