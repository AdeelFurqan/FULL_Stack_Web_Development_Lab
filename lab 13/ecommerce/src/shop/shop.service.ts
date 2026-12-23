import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CartBody, CartItem, Order, Product, ProductBody, Review, ReviewBody } from './shop.types';

const CART_COLUMNS = `id, product_id AS "productId", name, price, quantity`;
const REVIEW_COLUMNS = `id, product_id AS "productId", comment, rating, created_at AS "createdAt"`;

// An order with all of its items collected into one JSON array.
const ORDER_QUERY = `
  SELECT o.id, o.customer, o.total, o.created_at AS "createdAt",
         COALESCE(
           json_agg(json_build_object(
             'id', oi.id, 'productId', oi.product_id,
             'name', oi.name, 'price', oi.price, 'quantity', oi.quantity
           ) ORDER BY oi.id) FILTER (WHERE oi.id IS NOT NULL),
           '[]'
         ) AS items
  FROM orders o
  LEFT JOIN order_items oi ON oi.order_id = o.id`;

/** 6. Service: the business logic. Data is stored in PostgreSQL. */
@Injectable()
export class ShopService {
  constructor(private readonly db: DatabaseService) {}

  // ---------- PRODUCTS ----------
  async getProducts() {
    const { rows } = await this.db.query<Product>('SELECT id, name, price FROM products ORDER BY id');
    return rows;
  }

  async getProduct(id: number) {
    const { rows } = await this.db.query<Product>('SELECT id, name, price FROM products WHERE id = $1', [id]);
    if (!rows[0]) throw new NotFoundException('Product not found');
    return rows[0];
  }

  async addProduct(body: ProductBody) {
    const { rows } = await this.db.query<Product>(
      'INSERT INTO products (name, price) VALUES ($1, $2) RETURNING id, name, price',
      [body.name, body.price],
    );
    return rows[0];
  }

  async updateProduct(id: number, body: ProductBody) {
    const { rows } = await this.db.query<Product>(
      `UPDATE products SET name = COALESCE($2, name), price = COALESCE($3, price)
       WHERE id = $1 RETURNING id, name, price`,
      [id, body.name ?? null, body.price ?? null],
    );
    if (!rows[0]) throw new NotFoundException('Product not found');
    return rows[0];
  }

  async deleteProduct(id: number) {
    const result = await this.db.query('DELETE FROM products WHERE id = $1', [id]);
    if (!result.rowCount) throw new NotFoundException('Product not found');
    return { message: 'Product deleted' };
  }

  // ---------- CART ----------
  async getCart() {
    const { rows } = await this.db.query<CartItem>(`SELECT ${CART_COLUMNS} FROM cart_items ORDER BY id`);
    return rows;
  }

  async addToCart({ productId, quantity }: CartBody) {
    const product = await this.getProduct(productId);

    // Same product already in the cart? Just increase its quantity.
    const existing = await this.db.query<CartItem>(
      `UPDATE cart_items SET quantity = quantity + $2 WHERE product_id = $1 RETURNING ${CART_COLUMNS}`,
      [productId, quantity],
    );
    if (existing.rows[0]) return existing.rows[0];

    const { rows } = await this.db.query<CartItem>(
      `INSERT INTO cart_items (product_id, name, price, quantity) VALUES ($1, $2, $3, $4)
       RETURNING ${CART_COLUMNS}`,
      [product.id, product.name, product.price, quantity],
    );
    return rows[0];
  }

  async removeFromCart(id: number) {
    const result = await this.db.query('DELETE FROM cart_items WHERE id = $1', [id]);
    if (!result.rowCount) throw new NotFoundException('Cart item not found');
    return { message: 'Item removed from cart' };
  }

  // ---------- ORDERS ----------
  async getOrders() {
    const { rows } = await this.db.query<Order>(`${ORDER_QUERY} GROUP BY o.id ORDER BY o.id`);
    return rows;
  }

  async placeOrder(customer = 'Guest') {
    // Everything in one transaction: either the whole order is saved or nothing is.
    const orderId = await this.db.transaction(async (client) => {
      const { rows: cart } = await client.query<CartItem>('SELECT price, quantity FROM cart_items FOR UPDATE');
      if (!cart.length) throw new BadRequestException('Cart is empty');

      const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const { rows } = await client.query<{ id: number }>(
        'INSERT INTO orders (customer, total) VALUES ($1, $2) RETURNING id',
        [customer, total.toFixed(2)],
      );

      await client.query(
        `INSERT INTO order_items (order_id, product_id, name, price, quantity)
         SELECT $1, product_id, name, price, quantity FROM cart_items`,
        [rows[0].id],
      );
      await client.query('DELETE FROM cart_items');
      return rows[0].id;
    });

    const { rows } = await this.db.query<Order>(`${ORDER_QUERY} WHERE o.id = $1 GROUP BY o.id`, [orderId]);
    return rows[0];
  }

  // ---------- REVIEWS ----------
  async getReviews() {
    const { rows } = await this.db.query<Review>(`SELECT ${REVIEW_COLUMNS} FROM reviews ORDER BY id`);
    return rows;
  }

  async addReview({ productId, comment, rating }: ReviewBody) {
    await this.getProduct(productId); // 404 if the product does not exist
    const { rows } = await this.db.query<Review>(
      `INSERT INTO reviews (product_id, comment, rating) VALUES ($1, $2, $3) RETURNING ${REVIEW_COLUMNS}`,
      [productId, comment, rating],
    );
    return rows[0];
  }
}
