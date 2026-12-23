export interface Product {
  id: number;
  name: string;
  price: number;
}

export interface CartItem {
  id: number;
  productId: number;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: number;
  customer: string;
  total: number;
  createdAt: string;
  items: CartItem[];
}

export interface Review {
  id: number;
  productId: number;
  comment: string;
  rating: number;
  createdAt: string;
}

// Request bodies (already cleaned by ShopValidationPipe).
export interface ProductBody { name?: string; price?: number }
export interface CartBody { productId: number; quantity: number }
export interface OrderBody { customer?: string }
export interface ReviewBody { productId: number; comment: string; rating: number }
