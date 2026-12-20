import { BadRequestException, PipeTransform } from '@nestjs/common';

type Body = Record<string, any>;
type Kind = 'create-product' | 'update-product' | 'add-to-cart' | 'create-order' | 'create-review';

const fail = (message: string): never => {
  throw new BadRequestException(message);
};

const isPositiveInt = (n: number) => Number.isInteger(n) && n >= 1;

/** 4b. Pipe: checks and cleans a request body for the given kind of request. */
export class ShopValidationPipe implements PipeTransform<unknown, Body> {
  constructor(private readonly kind: Kind) {}

  transform(value: unknown): Body {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      fail('Request body must be a JSON object');
    }
    const body = value as Body;

    switch (this.kind) {
      case 'create-product':
        return this.product(body, true);
      case 'update-product':
        return this.product(body, false);
      case 'add-to-cart':
        return this.cartItem(body);
      case 'create-order':
        return this.order(body);
      case 'create-review':
        return this.review(body);
    }
  }

  private product(body: Body, isCreate: boolean): Body {
    const result: Body = {};

    if (isCreate || body.name !== undefined) {
      if (typeof body.name !== 'string' || !body.name.trim()) fail('A valid product name is required');
      result.name = body.name.trim();
    }

    if (isCreate || body.price !== undefined) {
      const price = body.price === '' || body.price === null ? NaN : Number(body.price);
      if (!(price > 0) || !Number.isFinite(price)) fail('A valid positive product price is required');
      result.price = price;
    }

    if (!Object.keys(result).length) fail('At least one product field is required');
    return result;
  }

  private cartItem(body: Body): Body {
    const productId = Number(body.productId);
    const quantity = body.quantity === undefined ? 1 : Number(body.quantity);

    if (!isPositiveInt(productId)) fail('A valid productId is required');
    if (!isPositiveInt(quantity)) fail('Quantity must be a positive integer');
    return { productId, quantity };
  }

  private order(body: Body): Body {
    if (body.customer === undefined) return {};
    if (typeof body.customer !== 'string' || !body.customer.trim()) fail('Customer must be a non-empty string');
    return { customer: body.customer.trim() };
  }

  private review(body: Body): Body {
    const productId = Number(body.productId);
    const rating = body.rating === undefined ? 5 : Number(body.rating);
    const comment = typeof body.comment === 'string' ? body.comment.trim() : '';

    if (!isPositiveInt(productId)) fail('A valid productId is required');
    if (!comment) fail('A review comment is required');
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) fail('Rating must be an integer from 1 to 5');
    return { productId, comment, rating };
  }
}
