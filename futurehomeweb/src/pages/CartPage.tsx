import { MarketingLayout } from '@/layouts/MarketingLayout'
import { useCartStore } from '@/features/cart/store/useCartStore'
import { Link } from 'react-router-dom'
import { Trash2, Plus, Minus, ArrowRight } from 'lucide-react'

export default function CartPage() {
  const { items, updateQuantity, removeItem, getTotal } = useCartStore()

  return (
    <MarketingLayout>
      <div className="bg-slate-50 min-h-screen pt-24 pb-12">
        <div className="container-custom">
          <h1 className="text-3xl font-display font-bold text-primary mb-8">Shopping Cart</h1>

          {items.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-slate-100">
              <h2 className="text-2xl font-bold text-primary mb-4">Your cart is empty</h2>
              <p className="text-secondary mb-8">Looks like you haven't added anything to your cart yet.</p>
              <Link to="/products" className="btn-primary">
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                {items.map((item) => (
                  <div key={item.product.id} className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-100 flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                    <div className="w-24 h-24 shrink-0 bg-slate-50 rounded-xl overflow-hidden">
                      {item.product.image_url ? (
                        <img loading="lazy" src={item.product.image_url} alt={item.product.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">No image</div>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <Link to={`/products/${item.product.id}`} className="text-lg font-bold text-primary hover:text-brand transition-colors line-clamp-2 mb-1">
                        {item.product.title}
                      </Link>
                      <p className="text-sm text-secondary mb-2">{item.product.brand}</p>
                      <div className="text-lg font-semibold text-primary">
                        Rs {item.product.price.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start mt-4 sm:mt-0">
                      <div className="flex items-center bg-slate-50 rounded-lg border border-slate-200">
                        <button 
                          className="p-2 text-slate-500 hover:text-brand transition-colors disabled:opacity-50"
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-medium text-sm text-primary">{item.quantity}</span>
                        <button 
                          className="p-2 text-slate-500 hover:text-brand transition-colors disabled:opacity-50"
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          disabled={item.product.stock_quantity !== null && item.quantity >= item.product.stock_quantity}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      
                      <button 
                        onClick={() => removeItem(item.product.id)}
                        className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-1">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 sticky top-24">
                  <h3 className="text-xl font-bold text-primary mb-6">Order Summary</h3>
                  
                  <div className="space-y-4 mb-6">
                    <div className="flex justify-between text-secondary">
                      <span>Subtotal</span>
                      <span className="font-medium text-primary">Rs {getTotal().toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-secondary text-sm">
                      <span>Shipping & Taxes</span>
                      <span>Calculated at checkout</span>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-slate-100 mb-8">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-primary">Estimated Total</span>
                      <span className="text-xl font-bold text-primary">Rs {getTotal().toLocaleString()}</span>
                    </div>
                  </div>

                  <Link to="/checkout" className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-base shadow-lg shadow-brand/20">
                    Proceed to Checkout
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </MarketingLayout>
  )
}
