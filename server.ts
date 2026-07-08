import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import jwt from 'jsonwebtoken';
import { JsonDb } from './server/db';
import { User, Category, Product, CartItem, Order, OrderItem, Review, PromoCode, OrderMessage, UserRole, OrderStatus } from './src/types';

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'premium_online_dokon_secret_key';
const DEFAULT_ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'egamqulovmuhammadziyo13@gmail.com';

// Express middleware
app.use(express.json());

// Helper to authenticate JWT token
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token kiritilmagan' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ error: 'Yaroqsiz yoki muddati o\'tgan token' });
    }
    req.user = user;
    next();
  });
}

// Role-based auth check middleware helper
function requireRole(roles: UserRole[]) {
  return (req: any, res: any, next: any) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Avtorizatsiyadan o\'ting' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Ushbu amalni bajarish uchun ruxsatingiz yetarli emas' });
    }
    next();
  };
}

// ==========================================
// API ROUTES
// ==========================================

// Google Login Simulation & Verification
app.post('/api/auth/google', (req, res) => {
  const { email, name } = req.body;

  if (!email || !name) {
    return res.status(400).json({ error: 'Email va Ism talab qilinadi' });
  }

  const users = JsonDb.getCollection('users');
  let user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

  // Check if this is the designated admin email
  const isAdminEmail = email.toLowerCase() === DEFAULT_ADMIN_EMAIL.toLowerCase();

  if (!user) {
    // Register new user
    const newUser: User = {
      id: `usr_${Math.random().toString(36).substring(2, 11)}`,
      name,
      email: email.toLowerCase(),
      role: isAdminEmail ? 'admin' : 'customer',
      status: 'active',
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    JsonDb.saveCollection('users', users);
    user = newUser;
  } else {
    // If user exists and is matching the admin email, ensure their role is admin
    if (isAdminEmail && user.role !== 'admin') {
      user.role = 'admin';
      JsonDb.saveCollection('users', users);
    }
  }

  if (user.status === 'blocked') {
    return res.status(403).json({ error: 'Sizning hisobingiz bloklangan!' });
  }

  // Generate JWT token containing ID, email and role
  const token = jwt.sign(
    { userId: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status
    }
  });
});

// Refresh token simulation
app.post('/api/auth/refresh', authenticateToken, (req: any, res) => {
  const users = JsonDb.getCollection('users');
  const user = users.find(u => u.id === req.user.userId);

  if (!user) {
    return res.status(404).json({ error: 'Foydalanuvchi topilmadi' });
  }

  if (user.status === 'blocked') {
    return res.status(403).json({ error: 'Sizning hisobingiz bloklangan' });
  }

  // Re-sign with latest role
  const token = jwt.sign(
    { userId: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status
    }
  });
});

// GET users (Admin only)
app.get('/api/admin/users', authenticateToken, requireRole(['admin']), (req, res) => {
  const users = JsonDb.getCollection('users');
  res.json(users);
});

// PUT update user role (Admin only)
app.put('/api/admin/users/:id/role', authenticateToken, requireRole(['admin']), (req, res) => {
  const { id } = req.params;
  const { role, status } = req.body;

  if (role && !['admin', 'seller', 'warehouse', 'customer'].includes(role)) {
    return res.status(400).json({ error: 'Yaroqsiz rol ko\'rsatildi' });
  }

  const users = JsonDb.getCollection('users');
  const userIndex = users.findIndex(u => u.id === id);

  if (userIndex === -1) {
    return res.status(404).json({ error: 'Foydalanuvchi topilmadi' });
  }

  const user = users[userIndex];

  // Prevent changing own admin email to non-admin role if logged in
  if (user.email.toLowerCase() === DEFAULT_ADMIN_EMAIL.toLowerCase() && role !== 'admin') {
    return res.status(400).json({ error: 'Asosiy admin rolini o\'zgartira olmaysiz!' });
  }

  if (role) user.role = role as UserRole;
  if (status) user.status = status as 'active' | 'blocked';

  JsonDb.saveCollection('users', users);
  res.json({ success: true, user });
});

// ==========================================
// CATEGORY ROUTES
// ==========================================

// GET all categories
app.get('/api/categories', (req, res) => {
  const categories = JsonDb.getCollection('categories');
  res.json(categories);
});

// POST add category (Admin only)
app.post('/api/admin/categories', authenticateToken, requireRole(['admin']), (req, res) => {
  const { name, image, parentId } = req.body;

  if (!name || !image) {
    return res.status(400).json({ error: 'Nomi va rasm havolasi talab qilinadi' });
  }

  const categories = JsonDb.getCollection('categories');
  const newCategory: Category = {
    id: `cat_${Math.random().toString(36).substring(2, 9)}`,
    name,
    image,
    parentId
  };

  categories.push(newCategory);
  JsonDb.saveCollection('categories', categories);
  res.status(201).json(newCategory);
});

// ==========================================
// PRODUCT ROUTES
// ==========================================

// GET all products with filtering
app.get('/api/products', (req, res) => {
  const products = JsonDb.getCollection('products');
  const { search, categoryId, minPrice, maxPrice, status } = req.query;

  let filtered = [...products];

  // Only active products for non-admin/seller/warehouse by default
  if (status) {
    filtered = filtered.filter(p => p.status === status);
  } else {
    // Default to active only
    filtered = filtered.filter(p => p.status === 'active');
  }

  if (search) {
    const term = (search as string).toLowerCase();
    filtered = filtered.filter(p => p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term));
  }

  if (categoryId) {
    filtered = filtered.filter(p => p.categoryId === categoryId);
  }

  if (minPrice) {
    filtered = filtered.filter(p => {
      const price = p.discountPrice || p.price;
      return price >= Number(minPrice);
    });
  }

  if (maxPrice) {
    filtered = filtered.filter(p => {
      const price = p.discountPrice || p.price;
      return price <= Number(maxPrice);
    });
  }

  res.json(filtered);
});

// GET single product
app.get('/api/products/:id', (req, res) => {
  const products = JsonDb.getCollection('products');
  const product = products.find(p => p.id === req.params.id);

  if (!product) {
    return res.status(404).json({ error: 'Mahsulot topilmadi' });
  }

  res.json(product);
});

// POST add product (Admin only)
app.post('/api/admin/products', authenticateToken, requireRole(['admin']), (req, res) => {
  const { name, description, price, discountPrice, stock, categoryId, images } = req.body;

  if (!name || !price || stock === undefined || !categoryId) {
    return res.status(400).json({ error: 'Nomi, narxi, miqdori va kategoriyasi talab qilinadi' });
  }

  const products = JsonDb.getCollection('products');
  const newProduct: Product = {
    id: `prod_${Math.random().toString(36).substring(2, 9)}`,
    name,
    description: description || '',
    price: Number(price),
    discountPrice: discountPrice ? Number(discountPrice) : undefined,
    stock: Number(stock),
    categoryId,
    status: 'active',
    images: images && images.length ? images : ['https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600&auto=format&fit=crop&q=80'],
    rating: 5.0,
    salesCount: 0
  };

  products.push(newProduct);
  JsonDb.saveCollection('products', products);
  res.status(201).json(newProduct);
});

// PUT update product (Admin/Warehouse can update. Note: Warehouse can ONLY update stock)
app.put('/api/admin/products/:id', authenticateToken, requireRole(['admin', 'warehouse']), (req: any, res) => {
  const { id } = req.params;
  const products = JsonDb.getCollection('products');
  const productIndex = products.findIndex(p => p.id === id);

  if (productIndex === -1) {
    return res.status(404).json({ error: 'Mahsulot topilmadi' });
  }

  const product = products[productIndex];
  const userRole = req.user.role;

  if (userRole === 'warehouse') {
    // Warehouse is restricted to stock updates only
    if (req.body.stock !== undefined) {
      product.stock = Number(req.body.stock);
    } else {
      return res.status(403).json({ error: 'Omborchi faqat mahsulot miqdorini (stock) tahrirlay oladi' });
    }
  } else {
    // Admin has full edit rights
    const { name, description, price, discountPrice, stock, categoryId, status, images } = req.body;

    if (name) product.name = name;
    if (description !== undefined) product.description = description;
    if (price) product.price = Number(price);
    if (discountPrice !== undefined) product.discountPrice = discountPrice ? Number(discountPrice) : undefined;
    if (stock !== undefined) product.stock = Number(stock);
    if (categoryId) product.categoryId = categoryId;
    if (status) product.status = status;
    if (images) product.images = images;
  }

  products[productIndex] = product;
  JsonDb.saveCollection('products', products);
  res.json(product);
});

// DELETE product (Admin only)
app.delete('/api/admin/products/:id', authenticateToken, requireRole(['admin']), (req, res) => {
  const products = JsonDb.getCollection('products');
  const filtered = products.filter(p => p.id !== req.params.id);

  if (products.length === filtered.length) {
    return res.status(404).json({ error: 'Mahsulot topilmadi' });
  }

  JsonDb.saveCollection('products', filtered);
  res.json({ success: true, message: 'Mahsulot o\'chirildi' });
});

// ==========================================
// CART ROUTES
// ==========================================

// GET cart for current user
app.get('/api/cart', authenticateToken, (req: any, res) => {
  const cartItems = JsonDb.getCollection('cartItems');
  const userCart = cartItems.filter(item => item.userId === req.user.userId);
  res.json(userCart);
});

// POST add to cart
app.post('/api/cart', authenticateToken, (req: any, res) => {
  const { productId, quantity } = req.body;
  const userId = req.user.userId;

  if (!productId || !quantity) {
    return res.status(400).json({ error: 'Mahsulot va miqdor talab qilinadi' });
  }

  const products = JsonDb.getCollection('products');
  const product = products.find(p => p.id === productId);

  if (!product) {
    return res.status(404).json({ error: 'Mahsulot topilmadi' });
  }

  const cartItems = JsonDb.getCollection('cartItems');
  const existingIndex = cartItems.findIndex(item => item.userId === userId && item.productId === productId);

  if (existingIndex !== -1) {
    cartItems[existingIndex].quantity += Number(quantity);
    if (cartItems[existingIndex].quantity > product.stock) {
      cartItems[existingIndex].quantity = product.stock;
    }
  } else {
    cartItems.push({
      id: `cart_${Math.random().toString(36).substring(2, 9)}`,
      userId,
      productId,
      quantity: Math.min(Number(quantity), product.stock)
    });
  }

  JsonDb.saveCollection('cartItems', cartItems);
  res.json({ success: true, cart: cartItems.filter(item => item.userId === userId) });
});

// PUT update cart item quantity
app.put('/api/cart/:id', authenticateToken, (req: any, res) => {
  const { id } = req.params;
  const { quantity } = req.body;
  const userId = req.user.userId;

  const cartItems = JsonDb.getCollection('cartItems');
  const itemIndex = cartItems.findIndex(item => item.id === id && item.userId === userId);

  if (itemIndex === -1) {
    return res.status(404).json({ error: 'Savat elementi topilmadi' });
  }

  const item = cartItems[itemIndex];
  const products = JsonDb.getCollection('products');
  const product = products.find(p => p.id === item.productId);

  if (!product) {
    return res.status(404).json({ error: 'Savatdagi mahsulot topilmadi' });
  }

  item.quantity = Math.min(Number(quantity), product.stock);
  if (item.quantity <= 0) {
    cartItems.splice(itemIndex, 1);
  } else {
    cartItems[itemIndex] = item;
  }

  JsonDb.saveCollection('cartItems', cartItems);
  res.json({ success: true, cart: cartItems.filter(i => i.userId === userId) });
});

// DELETE item from cart
app.delete('/api/cart/:id', authenticateToken, (req: any, res) => {
  const { id } = req.params;
  const userId = req.user.userId;

  const cartItems = JsonDb.getCollection('cartItems');
  const filtered = cartItems.filter(item => !(item.id === id && item.userId === userId));

  JsonDb.saveCollection('cartItems', filtered);
  res.json({ success: true, cart: filtered.filter(i => i.userId === userId) });
});

// ==========================================
// ORDER ROUTES
// ==========================================

// POST create order (checkout)
app.post('/api/orders', authenticateToken, (req: any, res) => {
  const { address, paymentMethod, items, totalAmount } = req.body;
  const userId = req.user.userId;

  if (!address || !paymentMethod || !items || !items.length) {
    return res.status(400).json({ error: 'Buyurtma berish uchun ma\'lumotlar yetarli emas' });
  }

  const products = JsonDb.getCollection('products');
  const orders = JsonDb.getCollection('orders');
  const orderItems = JsonDb.getCollection('orderItems');

  // Verify stock and update product stocks and sales
  for (const item of items) {
    const product = products.find(p => p.id === item.productId);
    if (!product || product.stock < item.quantity) {
      return res.status(400).json({ error: `Kechirasiz, ${product ? product.name : 'Mahsulot'} uchun yetarli ombor miqdori yo'q!` });
    }
  }

  // Generate order
  const orderId = `ord_${Math.random().toString(36).substring(2, 9)}`;
  const newOrder: Order = {
    id: orderId,
    userId,
    userName: req.user.name || 'Mijoz',
    userEmail: req.user.email,
    status: 'pending',
    totalAmount: Number(totalAmount),
    address,
    paymentMethod,
    createdAt: new Date().toISOString()
  };

  orders.push(newOrder);

  // Add order items, update product stocks
  for (const item of items) {
    const product = products.find(p => p.id === item.productId)!;
    product.stock -= item.quantity;
    product.salesCount += item.quantity;

    const newOrderItem: OrderItem = {
      id: `ord_it_${Math.random().toString(36).substring(2, 9)}`,
      orderId,
      productId: item.productId,
      productName: product.name,
      productImage: product.images[0],
      quantity: item.quantity,
      price: item.discountPrice || item.price
    };
    orderItems.push(newOrderItem);
  }

  // Clear user's cart
  const cartItems = JsonDb.getCollection('cartItems');
  const updatedCartItems = cartItems.filter(item => item.userId !== userId);
  JsonDb.saveCollection('cartItems', updatedCartItems);

  JsonDb.saveCollection('products', products);
  JsonDb.saveCollection('orders', orders);
  JsonDb.saveCollection('orderItems', orderItems);

  // Add initial system message to chat
  const messages = JsonDb.getCollection('messages');
  messages.push({
    id: `msg_sys_${Math.random().toString(36).substring(2, 9)}`,
    orderId,
    senderId: 'system',
    senderName: 'Tizim',
    senderRole: 'admin',
    text: `Yangi buyurtma yaratildi. Buyurtma holati: Kutilmoqda.`,
    createdAt: new Date().toISOString()
  });
  JsonDb.saveCollection('messages', messages);

  res.status(201).json(newOrder);
});

// GET my orders
app.get('/api/orders/my', authenticateToken, (req: any, res) => {
  const orders = JsonDb.getCollection('orders');
  const orderItems = JsonDb.getCollection('orderItems');

  const myOrders = orders.filter(o => o.userId === req.user.userId);
  const result = myOrders.map(order => {
    const items = orderItems.filter(item => item.orderId === order.id);
    return { ...order, items };
  });

  res.json(result);
});

// GET all orders (Admin, Seller and Warehouse can view)
app.get('/api/admin/orders', authenticateToken, requireRole(['admin', 'seller', 'warehouse']), (req: any, res) => {
  const orders = JsonDb.getCollection('orders');
  const orderItems = JsonDb.getCollection('orderItems');

  // Return all orders decorated with items
  const result = orders.map(order => {
    const items = orderItems.filter(item => item.orderId === order.id);
    return { ...order, items };
  });

  res.json(result);
});

// PUT update order status (Admin, Seller, Warehouse)
app.put('/api/admin/orders/:id/status', authenticateToken, requireRole(['admin', 'seller', 'warehouse']), (req: any, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const userRole = req.user.role;

  if (!status) {
    return res.status(400).json({ error: 'Status talab qilinadi' });
  }

  const orders = JsonDb.getCollection('orders');
  const orderIndex = orders.findIndex(o => o.id === id);

  if (orderIndex === -1) {
    return res.status(404).json({ error: 'Buyurtma topilmadi' });
  }

  const order = orders[orderIndex];

  // Role constraint validations
  if (userRole === 'warehouse') {
    // Warehouse can only move status to 'assembling' or 'shipped' (jo'natishga tayyor)
    if (!['assembling', 'shipped'].includes(status)) {
      return res.status(403).json({ error: 'Omborchi faqat "Yig\'ilmoqda" (assembling) yoki "Jo\'natildi" (shipped) holatlariga o\'tkaza oladi' });
    }
  } else if (userRole === 'seller') {
    // Seller can update status to 'shipped', 'delivered', or 'cancelled'
    if (!['shipped', 'delivered', 'cancelled'].includes(status)) {
      return res.status(403).json({ error: 'Sotuvchi faqat "Jo\'natildi" (shipped), "Yetkazildi" (delivered) yoki "Bekor qilindi" (cancelled) holatlariga o\'tkaza oladi' });
    }
  }

  order.status = status as OrderStatus;
  orders[orderIndex] = order;
  JsonDb.saveCollection('orders', orders);

  // Add system message to order chat
  const messages = JsonDb.getCollection('messages');
  let statusTextUz = status;
  if (status === 'assembling') statusTextUz = 'Yig\'ilmoqda (Omborda)';
  if (status === 'shipped') statusTextUz = 'Kuryerga berildi (Yo\'lda)';
  if (status === 'delivered') statusTextUz = 'Mijozga yetkazib berildi';
  if (status === 'cancelled') statusTextUz = 'Bekor qilindi';

  messages.push({
    id: `msg_sys_${Math.random().toString(36).substring(2, 9)}`,
    orderId: id,
    senderId: 'system',
    senderName: 'Tizim',
    senderRole: 'admin',
    text: `Buyurtma statusi yangilandi: "${statusTextUz}"`,
    createdAt: new Date().toISOString()
  });
  JsonDb.saveCollection('messages', messages);

  res.json(order);
});

// ==========================================
// CHAT / MESSAGES ROUTES
// ==========================================

// GET messages for an order
app.get('/api/orders/:orderId/messages', authenticateToken, (req: any, res) => {
  const { orderId } = req.params;
  const messages = JsonDb.getCollection('messages');

  // Verify access: user must be admin/seller or the owner of the order
  const orders = JsonDb.getCollection('orders');
  const order = orders.find(o => o.id === orderId);

  if (!order) {
    return res.status(404).json({ error: 'Buyurtma topilmadi' });
  }

  if (req.user.role === 'customer' && order.userId !== req.user.userId) {
    return res.status(403).json({ error: 'Ushbu suhbatni ko\'rish ruxsatingiz yo\'q' });
  }

  // Filter messages for this order
  const orderMessages = messages.filter(m => m.orderId === orderId);
  res.json(orderMessages);
});

// POST message for an order
app.post('/api/orders/:orderId/messages', authenticateToken, (req: any, res) => {
  const { orderId } = req.params;
  const { text } = req.body;

  if (!text) {
    return res.status(400).json({ error: 'Xabar matni bo\'sh bo\'lmasligi kerak' });
  }

  const orders = JsonDb.getCollection('orders');
  const order = orders.find(o => o.id === orderId);

  if (!order) {
    return res.status(404).json({ error: 'Buyurtma topilmadi' });
  }

  if (req.user.role === 'customer' && order.userId !== req.user.userId) {
    return res.status(403).json({ error: 'Ushbu suhbatga yozish ruxsatingiz yo\'q' });
  }

  // Restrict warehouse role from customer chats
  if (req.user.role === 'warehouse') {
    return res.status(403).json({ error: 'Omborchiga mijozlar bilan muloqot qilish ruxsat etilmagan' });
  }

  const messages = JsonDb.getCollection('messages');
  const newMessage: OrderMessage = {
    id: `msg_${Math.random().toString(36).substring(2, 9)}`,
    orderId,
    senderId: req.user.userId,
    senderName: req.user.name,
    senderRole: req.user.role,
    text,
    createdAt: new Date().toISOString()
  };

  messages.push(newMessage);
  JsonDb.saveCollection('messages', messages);
  res.status(201).json(newMessage);
});

// ==========================================
// REVIEWS ROUTES
// ==========================================

// GET reviews for a product
app.get('/api/products/:productId/reviews', (req, res) => {
  const reviews = JsonDb.getCollection('reviews');
  const productReviews = reviews.filter(r => r.productId === req.params.productId);
  res.json(productReviews);
});

// POST a review
app.post('/api/products/:productId/reviews', authenticateToken, (req: any, res) => {
  const { productId } = req.params;
  const { rating, text } = req.body;

  if (!rating || !text) {
    return res.status(400).json({ error: 'Reyting va sharh matni talab qilinadi' });
  }

  const reviews = JsonDb.getCollection('reviews');
  const newReview: Review = {
    id: `rev_${Math.random().toString(36).substring(2, 9)}`,
    productId,
    userId: req.user.userId,
    userName: req.user.name,
    rating: Number(rating),
    text,
    createdAt: new Date().toISOString()
  };

  reviews.push(newReview);
  JsonDb.saveCollection('reviews', reviews);

  // Recalculate product rating
  const products = JsonDb.getCollection('products');
  const productIndex = products.findIndex(p => p.id === productId);
  if (productIndex !== -1) {
    const pReviews = reviews.filter(r => r.productId === productId);
    const avgRating = pReviews.reduce((sum, r) => sum + r.rating, 0) / pReviews.length;
    products[productIndex].rating = parseFloat(avgRating.toFixed(1));
    JsonDb.saveCollection('products', products);
  }

  res.status(201).json(newReview);
});

// DELETE a review (Admin only)
app.delete('/api/admin/reviews/:id', authenticateToken, requireRole(['admin']), (req, res) => {
  const { id } = req.params;
  const reviews = JsonDb.getCollection('reviews');
  const filtered = reviews.filter(r => r.id !== id);

  JsonDb.saveCollection('reviews', filtered);
  res.json({ success: true });
});

// ==========================================
// PROMO CODE ROUTES
// ==========================================

// GET validate promo code
app.get('/api/promo-codes/validate/:code', (req, res) => {
  const { code } = req.params;
  const promoCodes = JsonDb.getCollection('promoCodes');
  const promo = promoCodes.find(p => p.code.toUpperCase() === code.toUpperCase());

  if (!promo) {
    return res.status(404).json({ error: 'Promokod topilmadi' });
  }

  // Check expiry
  if (new Date(promo.expiryDate) < new Date()) {
    return res.status(400).json({ error: 'Ushbu promokod muddati tugagan' });
  }

  res.json(promo);
});

// POST add promo code (Admin only)
app.post('/api/admin/promo-codes', authenticateToken, requireRole(['admin']), (req, res) => {
  const { code, discountType, value, expiryDate } = req.body;

  if (!code || !discountType || !value || !expiryDate) {
    return res.status(400).json({ error: 'Barcha maydonlar to\'ldirilishi shart' });
  }

  const promoCodes = JsonDb.getCollection('promoCodes');
  const newPromo: PromoCode = {
    id: `promo_${Math.random().toString(36).substring(2, 9)}`,
    code: code.toUpperCase(),
    discountType,
    value: Number(value),
    expiryDate
  };

  promoCodes.push(newPromo);
  JsonDb.saveCollection('promoCodes', promoCodes);
  res.status(201).json(newPromo);
});

// ==========================================
// DASHBOARD STATS (Admin only)
// ==========================================
app.get('/api/admin/dashboard/stats', authenticateToken, requireRole(['admin']), (req, res) => {
  const orders = JsonDb.getCollection('orders');
  const products = JsonDb.getCollection('products');
  const users = JsonDb.getCollection('users');

  // Total Sales & revenue
  const totalRevenue = orders
    .filter(o => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  // Active or pending orders
  const pendingOrdersCount = orders.filter(o => o.status === 'pending').length;
  const activeOrdersCount = orders.filter(o => ['pending', 'assembling', 'shipped'].includes(o.status)).length;

  // Products stock status
  const outOfStockProducts = products.filter(p => p.stock <= 3).length;

  // Users counts by role
  const rolesBreakdown = users.reduce((acc: any, u) => {
    acc[u.role] = (acc[u.role] || 0) + 1;
    return acc;
  }, {});

  // Monthly sales (last 6 months simulation)
  const salesHistory = [
    { name: 'Yanvar', sales: totalRevenue * 0.12 },
    { name: 'Fevral', sales: totalRevenue * 0.15 },
    { name: 'Mart', sales: totalRevenue * 0.18 },
    { name: 'Aprel', sales: totalRevenue * 0.14 },
    { name: 'May', sales: totalRevenue * 0.21 },
    { name: 'Iyun', sales: totalRevenue * 0.20 }
  ];

  // Top Selling Products
  const topProducts = [...products]
    .sort((a, b) => b.salesCount - a.salesCount)
    .slice(0, 5)
    .map(p => ({
      name: p.name,
      sales: p.salesCount,
      revenue: p.salesCount * (p.discountPrice || p.price)
    }));

  res.json({
    totalRevenue,
    totalOrders: orders.length,
    pendingOrdersCount,
    activeOrdersCount,
    outOfStockProducts,
    totalProducts: products.length,
    totalUsers: users.length,
    rolesBreakdown,
    salesHistory,
    topProducts
  });
});

// ==========================================
// VITE DEV SERVER AND PRODUCTION SERVING
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

startServer();
