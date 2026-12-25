// Local study viewer. Run: npm run study
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { loadQuizzes, loadChapterTests, PASS_MARK } from '../tools/quiz.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT ?? 4180);
const STATE = process.env.PREP_STATE ?? path.join(ROOT, 'progress', 'state.json');

const DIST = path.join(ROOT, 'viewer', 'dist');
const FILES = {
  '/': ['viewer/dist/index.html', 'text/html; charset=utf-8'],
  '/plan': ['plan/plan.json', 'application/json'],
  '/cards': ['bank/cards.json', 'application/json'],
};
// The built app: scripts, styles and fonts with hashed names.
const ASSET = /^\/assets\/([\w-][\w.-]*\.(js|css|woff2))$/;
const ASSET_TYPES = { js: 'text/javascript', css: 'text/css', woff2: 'font/woff2' };
// Exam answers and lab internals are deliberately not served, to avoid spoilers.
const MARKDOWN = /^\/md\/((guide|exams|stories|lab)\/[\w-]+\.md)$/;

const prep = (args) => new Promise((resolve, reject) => {
  execFile(process.execPath, [path.join(ROOT, 'tools', 'prep.mjs'), ...args], (error, stdout, stderr) =>
    error ? reject(new Error(stderr.trim() || error.message)) : resolve(stdout.trim()));
});

async function handle(req, res) {
  const { pathname } = new URL(req.url, 'http://localhost');
  const send = (status, type, body) => res.writeHead(status, { 'content-type': type }).end(body);

  if (req.method === 'POST' && pathname === '/prep') {
    // Requiring JSON makes other websites unable to send this request without a CORS preflight.
    if (!req.headers['content-type']?.startsWith('application/json')) return send(415, 'text/plain', 'JSON only');
    let raw = '';
    for await (const chunk of req) raw += chunk;
    const { command, args } = JSON.parse(raw);
    if (!['done', 'undo', 'grade', 'answer', 'chapter-result', 'attempt', 'score'].includes(command)) return send(400, 'text/plain', 'Unknown command');
    return send(200, 'text/plain', await prep([command, ...args.map(String)]));
  }
  if (req.method !== 'GET') return send(405, 'text/plain', 'Method not allowed');
  if (pathname === '/quiz') return send(200, 'application/json', JSON.stringify(loadQuizzes(ROOT)));
  if (pathname === '/chapter-tests') return send(200, 'application/json', JSON.stringify({ passMark: PASS_MARK, questions: loadChapterTests(ROOT) }));
  if (pathname === '/state') {
    const text = await readFile(STATE, 'utf8').catch((e) => {
      if (e.code === 'ENOENT') return '{"tasks":{},"cards":{},"scores":[]}';
      throw e;
    });
    return send(200, 'application/json', text);
  }
  const asset = ASSET.exec(pathname);
  if (asset) return send(200, ASSET_TYPES[asset[2]], await readFile(path.join(DIST, 'assets', asset[1])));
  const md = MARKDOWN.exec(pathname);
  if (md) return send(200, 'text/markdown; charset=utf-8', await readFile(path.join(ROOT, md[1])));
  const file = Object.hasOwn(FILES, pathname) && FILES[pathname];
  if (!file) return send(404, 'text/plain', 'Not found');
  send(200, file[1], await readFile(path.join(ROOT, file[0])));
}

createServer((req, res) => {
  handle(req, res).catch((error) => {
    console.error(error.message);
    res.writeHead(500, { 'content-type': 'text/plain' }).end(error.message);
  });
}).listen(PORT, '127.0.0.1', () => console.log(`Study viewer: http://127.0.0.1:${PORT}`));
