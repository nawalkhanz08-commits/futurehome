import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { MarketingLayout } from '@/layouts/MarketingLayout'
import { useCartStore } from '@/features/cart/store/useCartStore'
import { useCheckout } from '@/features/checkout/hooks/useCheckout'
import { useAuth } from '@/contexts/AuthContext'
import { ChevronRight, AlertCircle, Loader2, Tag, Check, CreditCard, Truck, MapPin } from 'lucide-react'
import { toast } from '@/hooks/useToast'

export default function CheckoutPage() {
  const { items, getTotal, clearCart } = useCartStore()
  const { validateCoupon, placeOrder } = useCheckout()
  const { user } = useAuth()
  const navigate = useNavigate()
  const orderPlaced = useRef(false)

  // Redirect if empty cart — but NOT if we just placed an order
  useEffect(() => {
    if (items.length === 0 && !orderPlaced.current) {
      navigate('/cart')
    }
  }, [items.length, navigate])

  // Checkout State
  const [step, setStep] = useState<1 | 2>(1)
  
  // Form State
  const [address, setAddress] = useState({
    firstName: '', lastName: '', email: user?.email || '', phone: '',
    street: '', city: '', state: '', zip: '', country: 'Pakistan'
  })
  
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'jazzcash' | 'easypaisa'>('cod')
  
  // Coupon State
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string, type: 'percentage' | 'fixed', value: number } | null>(null)
  const [couponError, setCouponError] = useState('')

  // Totals
  const subtotal = getTotal()
  const tax = subtotal * 0.16 // 16% generic tax
  let discount = 0
  
  if (appliedCoupon) {
    if (appliedCoupon.type === 'percentage') {
      discount = subtotal * (appliedCoupon.value / 100)
    } else {
      discount = appliedCoupon.value
    }
  }
  
  const total = subtotal + tax - discount

  const handleApplyCoupon = async () => {
    if (!couponCode) return
    setCouponError('')
    
    try {
      const data = await validateCoupon.mutateAsync(couponCode)
      if (data.min_order_amount && subtotal < data.min_order_amount) {
        setCouponError(`Minimum order amount of Rs ${data.min_order_amount} required`)
        return
      }
      setAppliedCoupon({
        code: data.code,
        type: data.discount_type,
        value: data.discount_value
      })
      setCouponCode('')
    } catch (err) {
      setCouponError(err instanceof Error ? err.message : 'Invalid coupon')
    }
  }

  const handlePlaceOrder = async () => {
    if (!user) {
      // Guest/demo checkout: send the order on WhatsApp and show success,
      // so checkout works before the database and accounts are connected.
      const lines = items.map(item => `${item.product.title} x ${item.quantity} = Rs ${(item.product.price * item.quantity).toLocaleString()}`)
      const text = encodeURIComponent(
        `New order from FutureHome website:\n${lines.join('\n')}\nTotal: Rs ${total.toLocaleString()}\nPayment: ${paymentMethod}\nName: ${address.firstName} ${address.lastName}\nPhone: ${address.phone}\nAddress: ${address.street || ''} ${address.city || ''}`
      )
      window.open(`https://wa.me/923304621246?text=${text}`, '_blank')
      orderPlaced.current = true
      clearCart()
      navigate('/checkout/success', { state: { orderId: 'FH-' + Date.now().toString().slice(-6), total, paymentMethod } })
      return
    }

    try {
      const orderId = await placeOrder.mutateAsync({
        userId: user.id,
        subtotal,
        tax,
        discount,
        total,
        shippingAddress: address,
        paymentMethod,
        couponCode: appliedCoupon?.code,
        items: items.map(item => ({
          product_id: item.product.id,
          quantity: item.quantity,
          price: item.product.price
        }))
      })

      // Mark order as placed BEFORE clearing cart to prevent the
      // empty-cart useEffect from redirecting to /cart
      orderPlaced.current = true
      clearCart()
      navigate('/checkout/success', { state: { orderId, total, paymentMethod } })
      
    } catch (err) {
      navigate('/checkout/failure', { state: { error: err instanceof Error ? err.message : 'Unknown error' } })
    }
  }

  if (items.length === 0) return null

  return (
    <MarketingLayout>
      <div className="bg-white min-h-screen pt-24 pb-12">
        <div className="container-custom">
          
          {/* Breadcrumb / Steps */}
          <nav className="flex items-center gap-2 text-sm font-medium mb-8">
            <Link to="/cart" className="text-gray-500 hover:text-green-600 transition-colors">Cart</Link>
            <ChevronRight className="w-4 h-4 text-gray-300" />
            <span className={step === 1 ? "text-gray-900" : "text-gray-500 cursor-pointer hover:text-green-600"} onClick={() => setStep(1)}>
              Shipping Details
            </span>
            <ChevronRight className="w-4 h-4 text-gray-300" />
            <span className={step === 2 ? "text-gray-900" : "text-gray-400"}>
              Payment & Review
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
            
            {/* Left Column: Forms */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Step 1: Shipping Address */}
              <div className={`bg-white rounded-3xl p-6 sm:p-8 shadow-sm border ${step === 1 ? 'border-green-600/30 ring-1 ring-green-600/10' : 'border-gray-200 opacity-60'}`}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 rounded-full bg-green-50 text-green-600 flex items-center justify-center font-bold text-sm">1</div>
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-gray-500" />
                    Shipping Details
                  </h2>
                </div>
                
                {step === 1 && (
                  <form onSubmit={(e) => { e.preventDefault(); setStep(2) }} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                        <input id="firstName" type="text" required value={address.firstName} onChange={e => setAddress({...address, firstName: e.target.value})} className="input-base" />
                      </div>
                      <div>
                        <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                        <input id="lastName" type="text" required value={address.lastName} onChange={e => setAddress({...address, lastName: e.target.value})} className="input-base" />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input id="email" type="email" required value={address.email} onChange={e => setAddress({...address, email: e.target.value})} className="input-base" />
                      </div>
                      <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                        <input id="phone" type="tel" required value={address.phone} onChange={e => setAddress({...address, phone: e.target.value})} className="input-base" />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="street" className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
                      <input id="street" type="text" required value={address.street} onChange={e => setAddress({...address, street: e.target.value})} className="input-base" />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="col-span-2">
                        <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">City</label>
                        <input id="city" type="text" required value={address.city} onChange={e => setAddress({...address, city: e.target.value})} className="input-base" />
                      </div>
                      <div>
                        <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">State</label>
                        <input id="state" type="text" required value={address.state} onChange={e => setAddress({...address, state: e.target.value})} className="input-base" />
                      </div>
                      <div>
                        <label htmlFor="zip" className="block text-sm font-medium text-gray-700 mb-1">ZIP</label>
                        <input id="zip" type="text" required value={address.zip} onChange={e => setAddress({...address, zip: e.target.value})} className="input-base" />
                      </div>
                    </div>
                    <div className="pt-4 flex justify-end">
                      <button type="submit" className="btn-primary">Continue to Payment</button>
                    </div>
                  </form>
                )}
                {step === 2 && (
                  <div className="text-sm text-gray-500 bg-gray-50 p-4 rounded-xl">
                    {address.firstName} {address.lastName}<br />
                    {address.street}<br />
                    {address.city}, {address.state} {address.zip}
                  </div>
                )}
              </div>

              {/* Step 2: Payment Method */}
              <div className={`bg-white rounded-3xl p-6 sm:p-8 shadow-sm border ${step === 2 ? 'border-green-600/30 ring-1 ring-green-600/10' : 'border-gray-200 opacity-60'}`}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 rounded-full bg-green-50 text-green-600 flex items-center justify-center font-bold text-sm">2</div>
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-gray-500" />
                    Payment Method
                  </h2>
                </div>

                {step === 2 && (
                  <div className="space-y-4">
                    <label className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${paymentMethod === 'cod' ? 'border-green-500 bg-green-50/50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="w-5 h-5 text-green-600" />
                      <div className="flex-1">
                        <div className="font-bold text-gray-900">Cash on Delivery</div>
                        <div className="text-sm text-gray-500">Pay when your order arrives</div>
                      </div>
                      <Truck className="w-6 h-6 text-gray-400" />
                    </label>

                    <label className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${paymentMethod === 'jazzcash' ? 'border-green-500 bg-green-50/50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <input type="radio" name="payment" value="jazzcash" checked={paymentMethod === 'jazzcash'} onChange={() => setPaymentMethod('jazzcash')} className="w-5 h-5 text-green-600" />
                      <div className="flex-1">
                        <div className="font-bold text-gray-900">JazzCash</div>
                        <div className="text-sm text-gray-500">Pay via JazzCash mobile account</div>
                      </div>
                    </label>

                    <label className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${paymentMethod === 'easypaisa' ? 'border-green-500 bg-green-50/50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <input type="radio" name="payment" value="easypaisa" checked={paymentMethod === 'easypaisa'} onChange={() => setPaymentMethod('easypaisa')} className="w-5 h-5 text-green-600" />
                      <div className="flex-1">
                        <div className="font-bold text-gray-900">EasyPaisa</div>
                        <div className="text-sm text-gray-500">Pay via EasyPaisa mobile account</div>
                      </div>
                    </label>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-200 sticky top-24">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h3>
                
                {/* Items preview */}
                <div className="space-y-4 mb-6 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                  {items.map(item => (
                    <div key={item.product.id} className="flex gap-4">
                      <div className="w-16 h-16 rounded-lg bg-gray-50 overflow-hidden shrink-0 border border-gray-200">
                        {item.product.image_url && <img loading="lazy" src={item.product.image_url} alt={item.product.title} className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-gray-900 line-clamp-1">{item.product.title}</div>
                        <div className="text-xs text-gray-500 mb-1">Qty: {item.quantity}</div>
                        <div className="text-sm font-bold text-gray-900">Rs {(item.product.price * item.quantity).toLocaleString()}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="h-px bg-gray-200 mb-6" />

                {/* Coupon Code */}
                <div className="mb-6">
                  {!appliedCoupon ? (
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Discount code" 
                        value={couponCode}
                        onChange={e => setCouponCode(e.target.value)}
                        className="input-base flex-1"
                      />
                      <button 
                        onClick={handleApplyCoupon}
                        disabled={!couponCode || validateCoupon.isPending}
                        className="btn-secondary px-4 text-sm bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg"
                      >
                        {validateCoupon.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between bg-green-50 text-green-700 p-3 rounded-xl border border-green-200">
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4" />
                        <span className="font-semibold text-sm">{appliedCoupon.code}</span>
                      </div>
                      <button onClick={() => setAppliedCoupon(null)} className="text-xs font-bold uppercase hover:text-green-900">Remove</button>
                    </div>
                  )}
                  {couponError && <p className="text-xs text-red-500 mt-2 flex items-center gap-1"><AlertCircle className="w-3 h-3"/>{couponError}</p>}
                </div>

                <div className="space-y-3 mb-6 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-medium text-gray-900">Rs {subtotal.toLocaleString()}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-green-600 font-medium">
                      <span>Discount</span>
                      <span>- Rs {discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-gray-600">
                    <span>Tax (16%)</span>
                    <span className="font-medium text-gray-900">Rs {tax.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span className="font-medium text-gray-900">Free</span>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-gray-200 mb-8">
                  <div className="flex justify-between items-end">
                    <span className="font-bold text-gray-900">Total</span>
                    <span className="text-2xl font-bold text-gray-900">Rs {total.toLocaleString()}</span>
                  </div>
                </div>

                <button 
                  className="btn-primary w-full py-4 text-base shadow-lg shadow-brand/20 disabled:opacity-50"
                  disabled={step !== 2 || placeOrder.isPending}
                  onClick={handlePlaceOrder}
                >
                  {placeOrder.isPending ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin" /> Processing...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      Place Order <Check className="w-5 h-5" />
                    </span>
                  )}
                </button>
                {placeOrder.isError && (
                  <p className="text-xs text-red-500 mt-3 text-center">{placeOrder.error?.message}</p>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </MarketingLayout>
  )
}
