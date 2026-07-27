import { Link, useLocation } from 'react-router-dom'
import { MarketingLayout } from '@/layouts/MarketingLayout'
import { XCircle, RefreshCcw } from 'lucide-react'

export default function FailurePage() {
  const location = useLocation()
  const errorMsg = location.state?.error || "An unexpected error occurred during processing."

  if (errorMsg) {
    console.error('Checkout failed:', errorMsg)
  }

  return (
    <MarketingLayout>
      <div className="bg-slate-50 min-h-screen flex items-center justify-center pt-24 pb-12 px-4">
        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100 text-center max-w-lg w-full">
          
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <XCircle className="w-10 h-10 text-red-600" />
          </div>

          <h1 className="text-3xl font-display font-bold text-primary mb-4">Payment Failed</h1>
          
          <p className="text-secondary mb-6">
            We couldn't process your order. Your account has not been charged.
          </p>

          <div className="bg-red-50 text-red-700 text-sm p-4 rounded-xl mb-8 border border-red-100 font-medium">
            We couldn't process your order. Please try again or contact support.
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/checkout" className="btn-primary w-full sm:w-auto px-8 flex items-center justify-center gap-2">
              <RefreshCcw className="w-4 h-4" />
              Try Again
            </Link>
            <Link to="/cart" className="btn-secondary w-full sm:w-auto px-8">
              Return to Cart
            </Link>
          </div>

        </div>
      </div>
    </MarketingLayout>
  )
}
