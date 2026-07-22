import { Link, useLocation } from 'react-router-dom'
import { MarketingLayout } from '@/layouts/MarketingLayout'
import { CheckCircle2, Package, ArrowRight, ShoppingBag, Truck } from 'lucide-react'
import { motion } from 'framer-motion'

export default function SuccessPage() {
  const location = useLocation()
  const { orderId, total, paymentMethod } = (location.state ?? {}) as {
    orderId?: string
    total?: number
    paymentMethod?: string
  }

  const paymentLabels: Record<string, string> = {
    cod: 'Cash on Delivery',
    jazzcash: 'JazzCash',
    easypaisa: 'EasyPaisa',
  }

  return (
    <MarketingLayout>
      <div className="bg-gradient-to-br from-green-50 via-white to-emerald-50 min-h-screen flex items-center justify-center pt-24 pb-12 px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-green-100 text-center max-w-lg w-full"
        >
          {/* Animated checkmark */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
            className="w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-200"
          >
            <CheckCircle2 className="w-12 h-12 text-white" strokeWidth={2.5} />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-gray-900 mb-2">
              Order Placed! 🎉
            </h1>
            <p className="text-gray-500 mb-6">
              Thank you for your purchase. Your order has been confirmed and is being prepared.
            </p>
          </motion.div>

          {/* Order details card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-br from-gray-50 to-green-50 rounded-2xl p-6 mb-8 text-left border border-gray-100 space-y-4"
          >
            {orderId && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 font-medium">Order ID</span>
                <span className="text-xs font-mono font-bold text-gray-700 bg-white px-2 py-1 rounded-lg border border-gray-200 max-w-[180px] truncate">
                  {orderId}
                </span>
              </div>
            )}
            {total !== undefined && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 font-medium">Total Paid</span>
                <span className="text-lg font-bold text-green-600">Rs {total.toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
              </div>
            )}
            {paymentMethod && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 font-medium">Payment Method</span>
                <span className="text-sm font-semibold text-gray-800 bg-white px-3 py-1 rounded-lg border border-gray-200">
                  {paymentLabels[paymentMethod] ?? paymentMethod}
                </span>
              </div>
            )}

            <div className="h-px bg-gray-200" />

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center shrink-0 mt-0.5">
                <Truck className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">What's next?</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Your order is being processed. You'll receive shipping confirmation and tracking details once it leaves our warehouse.
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            <Link
              to="/products"
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl border-2 border-gray-200 text-gray-700 font-semibold hover:border-green-400 hover:text-green-600 transition-all duration-200"
            >
              <ShoppingBag className="w-4 h-4" />
              Continue Shopping
            </Link>
            <Link
              to="/dashboard"
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-semibold shadow-lg shadow-green-200 transition-all duration-200"
            >
              View My Orders
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </MarketingLayout>
  )
}
