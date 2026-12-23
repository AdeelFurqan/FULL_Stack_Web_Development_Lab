import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../common/auth.guard';
import { ParsePositiveIntPipe } from '../common/parse-positive-int.pipe';
import { Roles } from '../common/roles';
import { RolesGuard } from '../common/roles.guard';
import { ShopValidationPipe } from './shop-validation.pipe';
import { ShopService } from './shop.service';
import { CartBody, OrderBody, ProductBody, ReviewBody } from './shop.types';

/** 5. Controller: maps URLs to service methods. Guards run before every route. */
@Controller('api')
@UseGuards(AuthGuard, RolesGuard)
@Roles('customer') // default for every route; admin-only routes override it
export class ShopController {
  constructor(private readonly shop: ShopService) {}

  // ---------- PRODUCTS ----------
  @Get('products')
  getProducts() {
    return this.shop.getProducts();
  }

  @Get('products/:id')
  getProduct(@Param('id', ParsePositiveIntPipe) id: number) {
    return this.shop.getProduct(id);
  }

  @Post('products')
  @Roles('admin')
  addProduct(@Body(new ShopValidationPipe('create-product')) body: ProductBody) {
    return this.shop.addProduct(body);
  }

  @Put('products/:id')
  @Roles('admin')
  updateProduct(
    @Param('id', ParsePositiveIntPipe) id: number,
    @Body(new ShopValidationPipe('update-product')) body: ProductBody,
  ) {
    return this.shop.updateProduct(id, body);
  }

  @Delete('products/:id')
  @Roles('admin')
  deleteProduct(@Param('id', ParsePositiveIntPipe) id: number) {
    return this.shop.deleteProduct(id);
  }

  // ---------- CART ----------
  @Get('cart')
  getCart() {
    return this.shop.getCart();
  }

  @Post('cart')
  addToCart(@Body(new ShopValidationPipe('add-to-cart')) body: CartBody) {
    return this.shop.addToCart(body);
  }

  @Delete('cart/:id')
  removeFromCart(@Param('id', ParsePositiveIntPipe) id: number) {
    return this.shop.removeFromCart(id);
  }

  // ---------- ORDERS ----------
  @Get('orders')
  getOrders() {
    return this.shop.getOrders();
  }

  @Post('orders')
  placeOrder(@Body(new ShopValidationPipe('create-order')) body: OrderBody) {
    return this.shop.placeOrder(body.customer);
  }

  // ---------- REVIEWS ----------
  @Get('reviews')
  getReviews() {
    return this.shop.getReviews();
  }

  @Post('reviews')
  addReview(@Body(new ShopValidationPipe('create-review')) body: ReviewBody) {
    return this.shop.addReview(body);
  }
}
