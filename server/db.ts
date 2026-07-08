import fs from 'fs';
import path from 'path';
import { User, Category, Product, CartItem, Order, OrderItem, Review, PromoCode, OrderMessage } from '../src/types';

const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

interface Schema {
  users: User[];
  categories: Category[];
  products: Product[];
  cartItems: CartItem[];
  orders: Order[];
  orderItems: OrderItem[];
  reviews: Review[];
  promoCodes: PromoCode[];
  messages: OrderMessage[];
}

const defaultData: Schema = {
  users: [
    {
      id: 'usr_admin',
      name: 'Ziyo Egamqulov (Admin)',
      email: 'egamqulovmuhammadziyo13@gmail.com',
      role: 'admin',
      status: 'active',
      createdAt: new Date().toISOString()
    },
    {
      id: 'usr_customer_demo',
      name: 'Mijoz Demo',
      email: 'egamqulov793@gmail.com',
      role: 'customer',
      status: 'active',
      createdAt: new Date().toISOString()
    },
    {
      id: 'usr_seller_demo',
      name: 'Asadbek Sotuvchi',
      email: 'seller@example.com',
      role: 'seller',
      status: 'active',
      createdAt: new Date().toISOString()
    },
    {
      id: 'usr_warehouse_demo',
      name: 'Farrux Omborchi',
      email: 'warehouse@example.com',
      role: 'warehouse',
      status: 'active',
      createdAt: new Date().toISOString()
    }
  ],
  categories: [
    { id: 'cat_electronics', name: 'Elektronika', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&auto=format&fit=crop&q=60' },
    { id: 'cat_appliances', name: 'Maishiy Texnika', image: 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=400&auto=format&fit=crop&q=60' },
    { id: 'cat_clothing', name: 'Kiyim-kechak', image: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=400&auto=format&fit=crop&q=60' },
    { id: 'cat_books', name: 'Kitoblar', image: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&auto=format&fit=crop&q=60' },
    { id: 'cat_sport', name: 'Sport va Hordiq', image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&auto=format&fit=crop&q=60' }
  ],
  products: [
    {
      id: 'prod_1',
      name: 'iPhone 15 Pro Max 256GB',
      description: 'Eng yangi Apple smartfoni, ajoyib titan korpus, 3x optik zum va super unumdorlik.',
      price: 16500000,
      discountPrice: 15499000,
      stock: 15,
      categoryId: 'cat_electronics',
      status: 'active',
      images: [
        'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=600&auto=format&fit=crop&q=80'
      ],
      rating: 4.8,
      salesCount: 42
    },
    {
      id: 'prod_2',
      name: 'MacBook Air M3 13"',
      description: 'M3 chipli o\'ta yupqa va yengil noutbuk. Kuchli batareya va shovqinsiz ishlash tizimi.',
      price: 14200000,
      discountPrice: 13500000,
      stock: 8,
      categoryId: 'cat_electronics',
      status: 'active',
      images: [
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80'
      ],
      rating: 4.9,
      salesCount: 18
    },
    {
      id: 'prod_3',
      name: 'Robot changyutgich Roborock S8',
      description: 'Aqlli robot changyutgich, 6000 Pa kuchli so\'rish quvvati, namli tozalash va to\'siqlardan qochish datchiklari.',
      price: 7800000,
      discountPrice: 6999000,
      stock: 22,
      categoryId: 'cat_appliances',
      status: 'active',
      images: [
        'https://images.unsplash.com/photo-1518310383802-640c2de311b2?w=600&auto=format&fit=crop&q=80'
      ],
      rating: 4.7,
      salesCount: 35
    },
    {
      id: 'prod_4',
      name: 'Kofe mashinasi DeLonghi Magnifica',
      description: 'Avtomatik kofe pishirgich, oson kapuchinator va qulay sensorli boshqaruv paneli.',
      price: 6500000,
      stock: 4,
      categoryId: 'cat_appliances',
      status: 'active',
      images: [
        'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=600&auto=format&fit=crop&q=80'
      ],
      rating: 4.5,
      salesCount: 11
    },
    {
      id: 'prod_5',
      name: 'Nike Air Max 270 Black/White',
      description: 'Kundalik kiyish uchun o\'ta qulay va nafas oluvchi materiallardan tayyorlangan krossovkalar.',
      price: 1450000,
      discountPrice: 1190000,
      stock: 50,
      categoryId: 'cat_clothing',
      status: 'active',
      images: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80'
      ],
      rating: 4.6,
      salesCount: 88
    },
    {
      id: 'prod_6',
      name: '"Atomic Habits" - James Clear',
      description: 'Kichik o\'zgarishlar, ulkan natijalar. Odatlarni shakllantirish bo\'yicha jahon bestselleri.',
      price: 95000,
      discountPrice: 65000,
      stock: 120,
      categoryId: 'cat_books',
      status: 'active',
      images: [
        'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80'
      ],
      rating: 4.9,
      salesCount: 215
    },
    {
      id: 'prod_7',
      name: 'Treadmill Sport Pro 500',
      description: 'Yugurish yo\'lakchasi, tezlikni sozlash, puls datchiklari va LCD displey.',
      price: 4900000,
      stock: 3,
      categoryId: 'cat_sport',
      status: 'active',
      images: [
        'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80'
      ],
      rating: 4.2,
      salesCount: 5
    }
  ],
  cartItems: [],
  orders: [
    {
      id: 'ord_1',
      userId: 'usr_customer_demo',
      userName: 'Mijoz Demo',
      userEmail: 'egamqulov793@gmail.com',
      status: 'pending',
      totalAmount: 1190000,
      address: 'Toshkent shahri, Chilonzor tumani, 5-mavze',
      paymentMethod: 'card',
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
    },
    {
      id: 'ord_2',
      userId: 'usr_customer_demo',
      userName: 'Mijoz Demo',
      userEmail: 'egamqulov793@gmail.com',
      status: 'shipped',
      totalAmount: 130000,
      address: 'Farg\'ona viloyati, Marg\'ilon shahar, Mustaqillik ko\'chasi 12-uy',
      paymentMethod: 'cash',
      createdAt: new Date(Date.now() - 3600000 * 48).toISOString()
    }
  ],
  orderItems: [
    {
      id: 'ord_it_1',
      orderId: 'ord_1',
      productId: 'prod_5',
      productName: 'Nike Air Max 270 Black/White',
      productImage: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80',
      quantity: 1,
      price: 1190000
    },
    {
      id: 'ord_it_2',
      orderId: 'ord_2',
      productId: 'prod_6',
      productName: '"Atomic Habits" - James Clear',
      productImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
      quantity: 2,
      price: 65000
    }
  ],
  reviews: [
    {
      id: 'rev_1',
      productId: 'prod_1',
      userId: 'usr_customer_demo',
      userName: 'Mijoz Demo',
      rating: 5,
      text: 'O\'ta zo\'r mahsulot! Kamera sifati va titan korpus juda yoqdi.',
      createdAt: new Date().toISOString()
    },
    {
      id: 'rev_2',
      productId: 'prod_5',
      userId: 'usr_customer_demo',
      userName: 'Mijoz Demo',
      rating: 4,
      text: 'Krossovka juda yengil va qulay, lekin yetkazib berish sal kechikdi.',
      createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
    }
  ],
  promoCodes: [
    { id: 'promo_1', code: 'YANGI20', discountType: 'percentage', value: 20, expiryDate: '2027-12-31' },
    { id: 'promo_2', code: 'PREMIUM50', discountType: 'fixed', value: 50000, expiryDate: '2027-12-31' }
  ],
  messages: [
    {
      id: 'msg_1',
      orderId: 'ord_1',
      senderId: 'usr_customer_demo',
      senderName: 'Mijoz Demo',
      senderRole: 'customer',
      text: 'Assalomu alaykum, buyurtma qachon yetib keladi?',
      createdAt: new Date(Date.now() - 3600000 * 1.5).toISOString()
    },
    {
      id: 'msg_2',
      orderId: 'ord_1',
      senderId: 'usr_seller_demo',
      senderName: 'Asadbek Sotuvchi',
      senderRole: 'seller',
      text: 'Vaalaykum assalom. Buyurtmangiz hozirda omborda yig\'ilmoqda, tez orada kuryerga topshiriladi.',
      createdAt: new Date(Date.now() - 3600000 * 1.2).toISOString()
    }
  ]
};

export class JsonDb {
  private static ensureDirExists() {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  static read(): Schema {
    this.ensureDirExists();
    if (!fs.existsSync(DB_FILE)) {
      this.write(defaultData);
      return defaultData;
    }
    try {
      const data = fs.readFileSync(DB_FILE, 'utf8');
      return JSON.parse(data);
    } catch (e) {
      console.error('Error reading DB, resetting to defaults:', e);
      this.write(defaultData);
      return defaultData;
    }
  }

  static write(data: Schema) {
    this.ensureDirExists();
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  }

  static getCollection<K extends keyof Schema>(key: K): Schema[K] {
    const data = this.read();
    return data[key];
  }

  static saveCollection<K extends keyof Schema>(key: K, collection: Schema[K]) {
    const data = this.read();
    data[key] = collection;
    this.write(data);
  }
}
