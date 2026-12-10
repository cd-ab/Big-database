export type CategoryName = 'Fashion' | 'Electronics' | 'Home' | 'Beauty' | 'Food' | 'Other'

export interface Category {
  id: CategoryName
  name: CategoryName
  icon: string
  description: string
}

export interface Store {
  id: string
  name: string
  category: CategoryName
  area: string
  location: string
  bio: string
  whatsapp: string
  rating: number
  avatar: string
}

export interface Product {
  id: string
  name: string
  description: string
  price: number
  category: CategoryName
  location: string
  storeId: string
  storeName: string
  image: string
  popularity: number
  purchases: number
  isAvailable: boolean
  createdAt: string
}
