// Practice shop with 8 seeded bugs. No dependencies.
// SPOILER WARNING: reading this file gives the bugs away. Test from lab/README.md first.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';

const PORT = Number(process.env.PORT ?? 4173);
const PAGE_SIZE = 5;
const html = readFileSync(new URL('./index.html', import.meta.url));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const USERS = { 'ana@example.test': 'password123', 'bob@example.test': 'password123' };
let db;
function reset() {
  const names = ['Red Mug', 'Blue Mug', 'Green Mug', 'Desk Lamp', 'Floor Lamp', 'Notebook',
    'Pen Set', 'Backpack', 'Water Bottle', 'Headphones', 'Keyboard', 'Limited Poster'];
  db = {
    products: names.map((name, i) => ({
      id: i + 1, name, priceCents: 1000 + i * 250, stock: name === 'Limited Poster' ? 1 : 100,
    })),
    sessions: new Map(),
    carts: new Map(),
    orders: new Map(),
  };
}
reset();

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function readBody(req) {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  if (!raw) return {};
  try {
    const body = JSON.parse(raw);
    if (body && typeof body === 'object') return body;
  } catch { /* handled below */ }
  throw new HttpError(400, 'Body must be a JSON object');
}

function requireUser(req) {
  const token = (req.headers.authorization ?? '').replace(/^Bearer /, '');
  const user = db.sessions.get(token);
  if (!user) throw new HttpError(401, 'Login required');
  return user;
}

const cartOf = (user) => {
  if (!db.carts.has(user)) db.carts.set(user, { items: [], discountPercent: 0 });
  return db.carts.get(user);
};
const viewCart = (cart) => {
  const subtotalCents = cart.items.reduce((n, i) => n + i.quantity * i.priceCents, 0);
  const totalCents = Math.round(subtotalCents * (1 - cart.discountPercent / 100));
  return { ...cart, subtotalCents, totalCents };
};

async function api(req, url) {
  const route = `${req.method} ${url.pathname}`;

  if (route === 'POST /api/test/reset') {
    reset();
    return [204];
  }
  if (route === 'POST /api/login') {
    const { email, password } = await readBody(req);
    if (!Object.hasOwn(USERS, email ?? '')) throw new HttpError(401, 'No account with that email');
    if (USERS[email] !== password) throw new HttpError(401, 'Wrong password');
    const token = randomUUID();
    db.sessions.set(token, email);
    return [200, { token }];
  }
  if (route === 'GET /api/products') {
    const q = (url.searchParams.get('q') ?? '').toLowerCase();
    const page = Number(url.searchParams.get('page') ?? 1);
    if (!Number.isInteger(page) || page < 1) throw new HttpError(400, 'page must be a positive integer');
    await sleep(q && q.length < 3 ? 600 : 20);
    const found = db.products.filter((p) => p.name.toLowerCase().includes(q));
    const from = page === 1 ? 0 : (page - 1) * PAGE_SIZE - 1;
    return [200, { items: found.slice(from, from + PAGE_SIZE), page, total: found.length }];
  }
  if (route === 'GET /api/cart') return [200, viewCart(cartOf(requireUser(req)))];
  if (route === 'POST /api/cart/items') {
    const user = requireUser(req);
    const { productId, quantity } = await readBody(req);
    const product = db.products.find((p) => p.id === productId);
    if (!product) throw new HttpError(404, 'Product not found');
    if (!Number.isInteger(quantity)) throw new HttpError(400, 'quantity must be an integer');
    const cart = cartOf(user);
    const line = cart.items.find((i) => i.productId === productId);
    if (line) line.quantity += quantity;
    else cart.items.push({ productId, name: product.name, priceCents: product.priceCents, quantity });
    return [201, viewCart(cart)];
  }
  if (route === 'POST /api/cart/coupon') {
    const cart = cartOf(requireUser(req));
    const { code } = await readBody(req);
    if (code !== 'SAVE10') throw new HttpError(400, 'Unknown coupon');
    cart.discountPercent += 10;
    return [200, viewCart(cart)];
  }
  if (route === 'POST /api/orders') {
    const user = requireUser(req);
    const cart = structuredClone(cartOf(user));
    if (!cart.items.length) throw new HttpError(400, 'Cart is empty');
    for (const item of cart.items) {
      const product = db.products.find((p) => p.id === item.productId);
      if (product.stock < item.quantity) throw new HttpError(409, `${item.name} is out of stock`);
    }
    await sleep(80); // "payment"
    for (const item of cart.items) db.products.find((p) => p.id === item.productId).stock -= item.quantity;
    const order = { id: String(db.orders.size + 1), user, ...viewCart(cart) };
    db.orders.set(order.id, order);
    // The cart is kept until the client clears it, so that a retry can be sent.
    return [201, order];
  }
  if (route === 'DELETE /api/cart') {
    db.carts.delete(requireUser(req));
    return [204];
  }
  const orderMatch = /^GET \/api\/orders\/(\d+)$/.exec(route);
  if (orderMatch) {
    requireUser(req);
    const order = db.orders.get(orderMatch[1]);
    if (!order) throw new HttpError(404, 'Order not found');
    return [200, order];
  }
  throw new HttpError(404, 'Not found');
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith('/api/')) {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(html);
    return;
  }
  try {
    const [status, body] = await api(req, url);
    res.writeHead(status, { 'content-type': 'application/json' }).end(body ? JSON.stringify(body) : undefined);
  } catch (error) {
    const status = error instanceof HttpError ? error.status : 500;
    if (status === 500) console.error(error);
    res.writeHead(status, { 'content-type': 'application/json' })
      .end(JSON.stringify({ error: status === 500 ? 'Internal error' : error.message }));
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Shop running at http://127.0.0.1:${PORT}`));
