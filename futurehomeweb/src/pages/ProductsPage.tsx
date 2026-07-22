import { ProductCatalog } from '@/features/products/components/ProductCatalog'
import { MarketingLayout } from '@/layouts/MarketingLayout'

export default function ProductsPage() {
  return (
    <MarketingLayout>
      <div className="min-h-screen pt-12 pb-12">
        <div className="container-page">
          <div className="mb-10 text-center lg:text-left">
            <h1 className="text-4xl md:text-5xl font-display font-bold text-primary mb-4 tracking-tight">
              Our Solutions Catalog
            </h1>
            <p className="text-lg text-secondary max-w-2xl mx-auto lg:mx-0">
              Discover cutting-edge home technologies. From high-efficiency solar energy systems to intelligent EV mobility solutions, upgrade your future home today.
            </p>
          </div>
          
          <ProductCatalog />
        </div>
      </div>
    </MarketingLayout>
  )
}
