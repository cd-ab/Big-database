import { describe, expect, it } from 'vitest'
import { filterAndSortProducts, validateSellerListing, type SearchFilters } from './filtering'

const products = [
  { name: 'Linen Shirt', description: 'Soft summer shirt', category: 'Fashion', location: 'Nairobi', storeName: 'Sunday Studio', price: 3000, popularity: 90, createdAt: '2026-12-01' },
  { name: 'Stoneware Mug', description: 'Handmade ceramic cup', category: 'Home', location: 'Mombasa', storeName: 'Casa Leaf', price: 1000, popularity: 70, createdAt: '2026-12-03' },
  { name: 'Cotton Tote', description: 'Everyday carry bag', category: 'Fashion', location: 'Nairobi', storeName: 'Sunday Studio', price: 1500, popularity: 80, createdAt: '2026-12-02' },
]
const filters: SearchFilters = { query: '', category: 'All', location: 'All locations', minPrice: 0, maxPrice: 100000, sort: 'popular' }

describe('filterAndSortProducts', () => {
  it('searches names, descriptions, categories, stores, and locations', () => {
    expect(filterAndSortProducts(products, { ...filters, query: 'ceramic' })).toHaveLength(1)
    expect(filterAndSortProducts(products, { ...filters, query: 'sunday' })).toHaveLength(2)
    expect(filterAndSortProducts(products, { ...filters, query: 'mombasa' })).toHaveLength(1)
  })
  it('combines category, location, and price filters and sorts by price', () => {
    const result = filterAndSortProducts(products, { ...filters, category: 'Fashion', location: 'Nairobi', minPrice: 1400, maxPrice: 2000, sort: 'price-low' })
    expect(result.map((product) => product.name)).toEqual(['Cotton Tote'])
  })
  it('sorts newest first and returns no results when nothing matches', () => {
    expect(filterAndSortProducts(products, { ...filters, sort: 'newest' })[0].name).toBe('Stoneware Mug')
    expect(filterAndSortProducts(products, { ...filters, query: 'not here' })).toEqual([])
  })
})

describe('validateSellerListing', () => {
  it('reports missing required fields', () => {
    expect(validateSellerListing({})).toMatchObject({ productName: expect.any(String), description: expect.any(String), price: expect.any(String), category: expect.any(String), location: expect.any(String), storeName: expect.any(String), whatsapp: expect.any(String) })
  })
  it('accepts a valid demo listing and rejects bad phone and image URLs', () => {
    const valid = { productName: 'Market basket', description: 'Woven locally', price: '1200', category: 'Home', location: 'Nairobi', storeName: 'Basket House', whatsapp: '+254 700 000 000', imageUrl: 'https://example.com/basket.jpg' }
    expect(validateSellerListing(valid)).toEqual({})
    expect(validateSellerListing({ ...valid, whatsapp: 'x', imageUrl: 'javascript:alert(1)' })).toMatchObject({ whatsapp: expect.any(String), imageUrl: expect.any(String) })
  })
})
