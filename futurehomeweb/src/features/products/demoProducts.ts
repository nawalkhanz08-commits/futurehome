import type { Product } from '@/types/product.types'

// Demo catalogue shown when Supabase is not configured yet, so visitors and
// employers can see a working store. Real products replace these once
// VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set.
const img = (id: string) => `https://images.unsplash.com/${id}?q=80&w=800&auto=format&fit=crop`
const base = {
  cost_price: null, category_id: null, brand_id: null, sku: null,
  is_available: true, stock_quantity: 25, low_stock_threshold: 5,
  specifications: null, average_rating: 4.8, review_count: 120,
  created_at: '2026-12-01T00:00:00Z', updated_at: null,
}
export const demoProducts: Product[] = [
  { ...base, id: 'demo-1', title: '5kW Hybrid Solar System', description: 'Complete hybrid solar package with inverter, panels and installation for a family home.', price: 720000, category: 'solar', brand: 'FutureHome', image_url: img('photo-1509391366360-2e959784a276') },
  { ...base, id: 'demo-2', title: '10kW On-Grid Solar System', description: 'High-output on-grid system with net metering support for large homes.', price: 1350000, category: 'solar', brand: 'FutureHome', image_url: img('photo-1508514177221-188b1cf16e9d') },
  { ...base, id: 'demo-3', title: 'Lithium Battery 5kWh', description: 'Long-life lithium storage for night-time backup and load shedding.', price: 385000, category: 'solar', brand: 'PowerCell', image_url: img('photo-1625301840055-7c1f7198cfc0') },
  { ...base, id: 'demo-4', title: 'Electric Bike - City Ride', description: '80km range electric bike with removable battery, perfect for daily city travel.', price: 245000, category: 'ev', brand: 'VoltRide', image_url: img('photo-1571068316344-75bc76f77890') },
  { ...base, id: 'demo-5', title: 'Home EV Charger 7kW', description: 'Fast, safe home charging for electric cars with app control.', price: 145000, category: 'ev', brand: 'VoltRide', image_url: img('photo-1593941707882-a5bba14938c7') },
  { ...base, id: 'demo-6', title: 'Smart Inverter 3.5kVA', description: 'Pure sine wave hybrid inverter with Wi-Fi monitoring.', price: 165000, category: 'electrical', brand: 'PowerCell', image_url: img('photo-1621905251189-08b45d6a269e') },
  { ...base, id: 'demo-7', title: 'Premium Sanitary Set', description: 'Complete bathroom fitting set: shower, taps and accessories in chrome finish.', price: 85000, category: 'sanitary', brand: 'AquaLine', image_url: img('photo-1584622650111-993a426fbf0a') },
  { ...base, id: 'demo-8', title: 'Solar Water Heater 200L', description: 'Hot water all winter using free sunlight, insulated tank included.', price: 195000, category: 'sanitary', brand: 'AquaLine', image_url: img('photo-1545209463-e2825498edbf') },
]
