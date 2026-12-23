// End-to-end tests: run against the whole shop (web + API + database).
// Start it first with "docker compose up", then: npm run test:api
// They add products, orders and reviews, so do not run them against a real shop.
const { test } = require('node:test');
const assert = require('node:assert/strict');

const SHOP_URL = process.env.SHOP_URL || 'http://localhost:8080';

async function call(method, path, { role = 'customer', body, token = 'demo-token' } = {}) {
  const headers = { 'x-user-role': role, 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${SHOP_URL}/api${path}`, { method, headers, body: body && JSON.stringify(body) });
  return { status: res.status, data: await res.json() };
}

const addProduct = async (name, price) =>
  (await call('POST', '/products', { role: 'admin', body: { name, price } })).data;

test('the website is served', async () => {
  const res = await fetch(SHOP_URL);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Northstar Shop/);
});

test('health check reports the database is reachable', async () => {
  assert.deepEqual(await call('GET', '/health'), { status: 200, data: { status: 'ok' } });
});

test('requests without a token get 401', async () => {
  assert.equal((await call('GET', '/products', { token: null })).status, 401);
});

test('customers cannot add products', async () => {
  assert.equal((await call('POST', '/products', { body: { name: 'X', price: 1 } })).status, 403);
});

test('admin can create, edit and delete a product', async () => {
  const product = await addProduct('Test Lamp', 10);
  const edited = await call('PUT', `/products/${product.id}`, { role: 'admin', body: { price: 12.5 } });
  assert.deepEqual(edited.data, { id: product.id, name: 'Test Lamp', price: 12.5 });
  assert.equal((await call('DELETE', `/products/${product.id}`, { role: 'admin' })).status, 200);
  assert.equal((await call('GET', `/products/${product.id}`)).status, 404);
});

test('shopping: add to cart twice, order, cart is empty afterwards', async () => {
  for (const item of (await call('GET', '/cart')).data) await call('DELETE', `/cart/${item.id}`);
  assert.equal((await call('POST', '/orders', { body: {} })).status, 400); // empty cart

  const product = await addProduct('Test Mug', 7.25);
  await call('POST', '/cart', { body: { productId: product.id, quantity: 1 } });
  const line = await call('POST', '/cart', { body: { productId: product.id, quantity: 2 } });
  assert.equal(line.data.quantity, 3);

  const order = await call('POST', '/orders', { body: { customer: 'Pipeline' } });
  assert.equal(order.status, 201);
  assert.equal(order.data.total, 21.75);
  assert.equal(order.data.items.length, 1);
  assert.deepEqual((await call('GET', '/cart')).data, []);
});

test('a review can be added', async () => {
  const product = await addProduct('Test Pen', 2);
  const review = await call('POST', '/reviews', { body: { productId: product.id, comment: 'Good', rating: 4 } });
  assert.equal(review.status, 201);
  assert.equal(review.data.rating, 4);
});
