export type UserRole = 'admin' | 'seller' | 'warehouse' | 'customer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'active' | 'blocked';
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  parentId?: string;
  image: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  stock: number;
  categoryId: string;
  status: 'active' | 'inactive';
  images: string[]; // URLs or placeholders
  rating: number; // calculated from reviews or preset
  salesCount: number;
}

export interface CartItem {
  id: string;
  userId: string;
  productId: string;
  quantity: number;
}

export type OrderStatus = 
  | 'pending'          // Customer placed order
  | 'assembling'       // Warehouse is assembling
  | 'shipped'          // Warehouse dispatched
  | 'delivered'        // Delivered to customer
  | 'cancelled';       // Cancelled

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  status: OrderStatus;
  totalAmount: number;
  address: string;
  paymentMethod: 'cash' | 'card';
  createdAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  price: number;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  text: string;
  createdAt: string;
}

export interface PromoCode {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  expiryDate: string;
}

export interface OrderMessage {
  id: string;
  orderId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  createdAt: string;
}
