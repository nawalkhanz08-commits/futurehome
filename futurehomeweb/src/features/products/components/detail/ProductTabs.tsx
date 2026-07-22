import * as Tabs from '@radix-ui/react-tabs'
import { ProductWithDetails } from '@/types/product.types'
import { ProductReviews } from './ProductReviews'

interface ProductTabsProps {
  product: ProductWithDetails
}

export function ProductTabs({ product }: ProductTabsProps) {
  const specs = product.specifications as Record<string, string> | null

  return (
    <Tabs.Root defaultValue="description" className="w-full mt-12">
      <Tabs.List className="flex w-full border-b border-slate-200 mb-8 overflow-x-auto hide-scrollbar">
        <Tabs.Trigger 
          value="description" 
          className="px-6 py-4 text-sm font-semibold text-secondary hover:text-primary data-[state=active]:text-brand data-[state=active]:border-b-2 data-[state=active]:border-brand whitespace-nowrap transition-colors"
        >
          Description
        </Tabs.Trigger>
        <Tabs.Trigger 
          value="specifications" 
          className="px-6 py-4 text-sm font-semibold text-secondary hover:text-primary data-[state=active]:text-brand data-[state=active]:border-b-2 data-[state=active]:border-brand whitespace-nowrap transition-colors"
        >
          Specifications
        </Tabs.Trigger>
        <Tabs.Trigger 
          value="reviews" 
          className="px-6 py-4 text-sm font-semibold text-secondary hover:text-primary data-[state=active]:text-brand data-[state=active]:border-b-2 data-[state=active]:border-brand whitespace-nowrap transition-colors flex items-center gap-2"
        >
          Reviews
          <span className="bg-slate-100 text-slate-600 py-0.5 px-2 rounded-full text-xs font-bold">
            {product.review_count || 0}
          </span>
        </Tabs.Trigger>
      </Tabs.List>

      <Tabs.Content value="description" className="focus:outline-none">
        <div className="prose prose-slate max-w-none">
          <p className="text-secondary leading-relaxed whitespace-pre-line">
            {product.description}
          </p>
        </div>
      </Tabs.Content>

      <Tabs.Content value="specifications" className="focus:outline-none">
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          {specs && Object.keys(specs).length > 0 ? (
            <table className="w-full text-sm text-left">
              <tbody>
                {Object.entries(specs).map(([key, value], index) => (
                  <tr 
                    key={key} 
                    className={index % 2 === 0 ? 'bg-slate-50' : 'bg-white'}
                  >
                    <th className="py-4 px-6 font-semibold text-primary w-1/3 border-r border-slate-100">
                      {key}
                    </th>
                    <td className="py-4 px-6 text-secondary">
                      {value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-8 text-center text-slate-500">
              No specifications available for this product.
            </div>
          )}
        </div>
      </Tabs.Content>

      <Tabs.Content value="reviews" className="focus:outline-none">
        <ProductReviews productId={product.id} />
      </Tabs.Content>
    </Tabs.Root>
  )
}
