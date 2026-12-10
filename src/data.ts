import type { Category, Product, Store } from './types'

export const categories: Category[] = [
  { id: 'Fashion', name: 'Fashion', icon: '👗', description: 'Clothing, shoes & accessories' },
  { id: 'Electronics', name: 'Electronics', icon: '🎧', description: 'Tech, gadgets & accessories' },
  { id: 'Home', name: 'Home', icon: '🏡', description: 'Decor, kitchen & essentials' },
  { id: 'Beauty', name: 'Beauty', icon: '✨', description: 'Skincare, makeup & wellness' },
  { id: 'Food', name: 'Food', icon: '🥐', description: 'Fresh bites & local treats' },
  { id: 'Other', name: 'Other', icon: '🧩', description: 'Books, art & more' },
]

export const stores: Store[] = [
  { id: 'st1', name: 'Sunday Studio', category: 'Fashion', area: 'Kilimani', location: 'Nairobi', bio: 'Thoughtful everyday pieces made for slow, sunny Sundays.', whatsapp: '254700000001', rating: 4.9, avatar: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=500&q=80' },
  { id: 'st2', name: 'Byte & Bloom', category: 'Electronics', area: 'Westlands', location: 'Nairobi', bio: 'Useful tech and playful accessories, carefully selected locally.', whatsapp: '254700000002', rating: 4.8, avatar: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=500&q=80' },
  { id: 'st3', name: 'Casa Leaf', category: 'Home', area: 'Karen', location: 'Nairobi', bio: 'Warm homeware and green things for relaxed living.', whatsapp: '254700000003', rating: 4.7, avatar: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=500&q=80' },
  { id: 'st4', name: 'Glow Garden', category: 'Beauty', area: 'Riverside', location: 'Nairobi', bio: 'Small-batch skincare and everyday beauty essentials.', whatsapp: '254700000004', rating: 4.9, avatar: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=500&q=80' },
  { id: 'st5', name: 'Crumb Corner', category: 'Food', area: 'Parklands', location: 'Nairobi', bio: 'Fresh bakes and neighbourhood comfort food.', whatsapp: '254700000005', rating: 4.8, avatar: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=500&q=80' },
]

export const seedProducts: Product[] = [
  { id: 'p1', name: 'Relaxed Linen Shirt', description: 'Breathable linen-blend shirt with a relaxed cut.', price: 3200, category: 'Fashion', location: 'Nairobi', storeId: 'st1', storeName: 'Sunday Studio', image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=800&q=80', popularity: 98, purchases: 86, isAvailable: true, createdAt: '2026-12-08' },
  { id: 'p2', name: 'Pocket Bluetooth Speaker', description: 'Compact speaker with rich sound and 12-hour battery.', price: 4850, category: 'Electronics', location: 'Nairobi', storeId: 'st2', storeName: 'Byte & Bloom', image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80', popularity: 95, purchases: 74, isAvailable: true, createdAt: '2026-12-05' },
  { id: 'p3', name: 'Speckled Stoneware Mug', description: 'Hand-finished 350ml mug in warm natural glaze.', price: 1450, category: 'Home', location: 'Nairobi', storeId: 'st3', storeName: 'Casa Leaf', image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80', popularity: 92, purchases: 68, isAvailable: true, createdAt: '2026-12-09' },
  { id: 'p4', name: 'Nourishing Face Serum', description: 'Lightweight botanical serum for hydrated, glowing skin.', price: 2100, category: 'Beauty', location: 'Nairobi', storeId: 'st4', storeName: 'Glow Garden', image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80', popularity: 89, purchases: 61, isAvailable: true, createdAt: '2026-12-07' },
  { id: 'p5', name: 'Weekend Butter Croissants', description: 'Flaky, buttery croissants baked fresh this morning.', price: 850, category: 'Food', location: 'Nairobi', storeId: 'st5', storeName: 'Crumb Corner', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80', popularity: 96, purchases: 93, isAvailable: true, createdAt: '2026-12-10' },
  { id: 'p6', name: 'Canvas Everyday Tote', description: 'Durable everyday tote with an inside zip pocket.', price: 1750, category: 'Fashion', location: 'Mombasa', storeId: 'st1', storeName: 'Sunday Studio', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80', popularity: 87, purchases: 55, isAvailable: true, createdAt: '2026-12-04' },
  { id: 'p7', name: 'Minimal Desk Lamp', description: 'Warm LED lamp with adjustable angle and touch control.', price: 2900, category: 'Home', location: 'Nairobi', storeId: 'st3', storeName: 'Casa Leaf', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80', popularity: 84, purchases: 48, isAvailable: true, createdAt: '2026-12-06' },
  { id: 'p8', name: 'Daily Ritual Lip Balm', description: 'Softening balm with beeswax and a hint of vanilla.', price: 650, category: 'Beauty', location: 'Nakuru', storeId: 'st4', storeName: 'Glow Garden', image: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=800&q=80', popularity: 78, purchases: 42, isAvailable: false, createdAt: '2026-12-02' },
]

export const locations = ['All locations', 'Nairobi', 'Mombasa', 'Nakuru']
