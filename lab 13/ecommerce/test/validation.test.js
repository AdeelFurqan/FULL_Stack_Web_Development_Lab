// Unit tests: input validation. No database needed. Run with: npm test
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { ShopValidationPipe } = require('../dist/shop/shop-validation.pipe');
const { ParsePositiveIntPipe } = require('../dist/common/parse-positive-int.pipe');

const check = (kind, body) => new ShopValidationPipe(kind).transform(body);

test('a valid product is cleaned', () => {
  assert.deepEqual(check('create-product', { name: '  Lamp ', price: '12.5' }), { name: 'Lamp', price: 12.5 });
});

test('bad products are rejected', () => {
  for (const body of [null, [], {}, { name: ' ', price: 5 }, { name: 'Lamp' }, { name: 'Lamp', price: 0 }, { name: 'Lamp', price: 'abc' }]) {
    assert.throws(() => check('create-product', body), { status: 400 });
  }
});

test('an update may change one field but not zero', () => {
  assert.deepEqual(check('update-product', { price: 3 }), { price: 3 });
  assert.throws(() => check('update-product', {}), { status: 400 });
});

test('cart quantity defaults to 1 and must be a positive integer', () => {
  assert.deepEqual(check('add-to-cart', { productId: 1 }), { productId: 1, quantity: 1 });
  assert.throws(() => check('add-to-cart', { productId: 1, quantity: 0 }), { status: 400 });
  assert.throws(() => check('add-to-cart', { productId: 1, quantity: 1.5 }), { status: 400 });
});

test('review rating must be 1 to 5', () => {
  assert.equal(check('create-review', { productId: 1, comment: 'Nice' }).rating, 5);
  assert.throws(() => check('create-review', { productId: 1, comment: 'Nice', rating: 6 }), { status: 400 });
});

test('route ids must be positive integers', () => {
  assert.equal(new ParsePositiveIntPipe().transform('5'), 5);
  for (const id of ['0', '-1', 'abc', '1.5']) {
    assert.throws(() => new ParsePositiveIntPipe().transform(id), { status: 400 });
  }
});
