export interface SearchFilters {
  query: string
  category: string
  location: string
  minPrice: number
  maxPrice: number
  sort: 'popular' | 'newest' | 'price-low' | 'price-high'
}

export function filterAndSortProducts<T extends { name: string; description: string; category: string; location: string; storeName: string; price: number; popularity: number; createdAt: string }>(items: T[], filters: SearchFilters): T[] {
  const query = filters.query.trim().toLowerCase()
  const result = items.filter((item) => {
    const matchesQuery = !query || [item.name, item.description, item.category, item.location, item.storeName].join(' ').toLowerCase().includes(query)
    const matchesCategory = filters.category === 'All' || item.category === filters.category
    const matchesLocation = filters.location === 'All locations' || item.location === filters.location
    const matchesPrice = item.price >= filters.minPrice && item.price <= filters.maxPrice
    return matchesQuery && matchesCategory && matchesLocation && matchesPrice
  })

  return [...result].sort((a, b) => {
    if (filters.sort === 'newest') return b.createdAt.localeCompare(a.createdAt)
    if (filters.sort === 'price-low') return a.price - b.price
    if (filters.sort === 'price-high') return b.price - a.price
    return b.popularity - a.popularity
  })
}

export function validateSellerListing(values: Record<string, string>): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!values.productName?.trim()) errors.productName = 'Product name is required.'
  if (!values.description?.trim()) errors.description = 'A short description is required.'
  if (!values.price || Number(values.price) <= 0) errors.price = 'Enter a valid price greater than zero.'
  if (!values.category) errors.category = 'Choose a category.'
  if (!values.location?.trim()) errors.location = 'Location is required.'
  if (!values.storeName?.trim()) errors.storeName = 'Store name is required.'
  if (!values.whatsapp?.trim()) errors.whatsapp = 'WhatsApp number is required.'
  else if (!/^\+?[0-9\s-]{8,16}$/.test(values.whatsapp)) errors.whatsapp = 'Enter a valid demo phone number.'
  if (values.imageUrl?.trim() && !/^https?:\/\//i.test(values.imageUrl)) errors.imageUrl = 'Use a valid http(s) image URL.'
  return errors
}
