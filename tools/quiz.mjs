// Reads the section quizzes in quiz/<chapter>.md and the chapter tests in chapter-tests/<chapter>.md. Format:
//   ## Exact heading of the guide section
//   ? question
//   + right option      (leave out all options for a "say it aloud" question, only in quiz/)
//   - wrong option
//   = explanation, or the model answer
// In a chapter test each question has one right and three wrong options.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

export const PASS_MARK = 0.8; // share of right answers that passes a chapter test

// The id depends only on the question text, so adding or moving questions keeps earlier results.
function hash(text) {
  let h = 0x811c9dc5;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0;
  return h.toString(36);
}

export function parseQuiz(chapter, text, dir = 'quiz') {
  const questions = [];
  const prefix = dir === 'quiz' ? '' : 'test:';
  let section;
  for (const [i, raw] of text.split(/\r?\n/).entries()) {
    const line = raw.trim();
    if (!line) continue;
    const where = `${dir}/${chapter}.md line ${i + 1}`;
    if (line.startsWith('## ')) { section = line.slice(3); continue; }
    const mark = line.slice(0, 2);
    const value = line.slice(2).trim();
    const current = questions.at(-1);
    if (mark === '? ') {
      if (!section) throw new Error(`${where}: question before the first heading`);
      questions.push({ id: `${prefix}${chapter}:${hash(value)}`, chapter, section, q: value, options: [], why: '' });
    } else if (!current) throw new Error(`${where}: text before the first question`);
    else if (mark === '+ ' || mark === '- ') current.options.push({ text: value, right: mark === '+ ' });
    else if (mark === '= ') current.why = value;
    else throw new Error(`${where}: a line must start with ##, ?, +, - or =`);
  }
  for (const q of questions) {
    if (!q.why) throw new Error(`${dir}/${chapter}: no explanation for "${q.q}"`);
    if (q.options.length && (q.options.length < 2 || q.options.filter((o) => o.right).length !== 1)) {
      throw new Error(`${dir}/${chapter}: "${q.q}" needs exactly one right option and at least one wrong one`);
    }
  }
  return questions;
}

function load(root, dir) {
  const folder = path.join(root, dir);
  const all = readdirSync(folder).filter((f) => f.endsWith('.md')).sort()
    .flatMap((f) => parseQuiz(f.slice(0, -3), readFileSync(path.join(folder, f), 'utf8'), dir));
  if (new Set(all.map((q) => q.id)).size !== all.length) throw new Error(`Two questions of one chapter in ${dir}/ have the same text`);
  return all;
}

export const loadQuizzes = (root) => load(root, 'quiz');

export function loadChapterTests(root) {
  const all = load(root, 'chapter-tests');
  const odd = all.find((q) => q.options.length !== 4);
  if (odd) throw new Error(`chapter-tests/${odd.chapter}: "${odd.q}" needs four options`);
  return all;
}
