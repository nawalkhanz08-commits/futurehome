import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { supabase } from '@/services/supabase'
import { toast } from '@/hooks/useToast'
import { Loader2, Calendar, Wrench } from 'lucide-react'

interface SolarBookingFormProps {
  monthlyUnits: number
  systemSizeKw: number
  panelsRequired: number
  estimatedCost: number
}

export function SolarBookingForm({
  monthlyUnits,
  systemSizeKw,
  panelsRequired,
  estimatedCost,
}: SolarBookingFormProps) {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    address: '',
    request_type: 'service_request' as 'service_request' | 'installation_booking',
  })

  const { mutate: submitBooking, isPending } = useMutation({
    mutationFn: async () => {
      const { data: user } = await supabase.auth.getUser()
      const { error } = await supabase.from('solar_bookings').insert({
        user_id: user.user?.id || null,
        full_name: formData.full_name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        monthly_units: monthlyUnits,
        system_size_kw: systemSizeKw,
        panels_required: panelsRequired,
        estimated_cost: estimatedCost,
        request_type: formData.request_type,
      })

      if (error) throw error
    },
    onSuccess: () => {
      toast({
        title: 'Request Submitted Successfully!',
        variant: 'success',
        description: 'Our team will contact you shortly.',
      })
      setFormData({
        full_name: '',
        email: '',
        phone: '',
        address: '',
        request_type: 'service_request',
      })
    },
    onError: (err: any) => {
      toast({
        title: err.message || 'Failed to submit request',
        variant: 'destructive',
      })
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.full_name || !formData.phone || !formData.address) {
      toast({ title: 'Please fill in all required fields.', variant: 'destructive' })
      return
    }
    submitBooking()
  }

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mt-6">
      <h3 className="text-xl font-bold text-gray-900 mb-6">Take the Next Step</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Request Type Selection */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <button
            type="button"
            onClick={() => setFormData({ ...formData, request_type: 'service_request' })}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 transition-all ${
              formData.request_type === 'service_request'
                ? 'border-green-500 bg-green-50 text-green-700'
                : 'border-gray-200 text-gray-500 hover:border-green-200'
            }`}
          >
            <Wrench className="w-5 h-5" />
            <span className="font-semibold text-sm">Consultation</span>
          </button>
          
          <button
            type="button"
            onClick={() => setFormData({ ...formData, request_type: 'installation_booking' })}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 transition-all ${
              formData.request_type === 'installation_booking'
                ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                : 'border-gray-200 text-gray-500 hover:border-emerald-200'
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span className="font-semibold text-sm">Book Installation</span>
          </button>
        </div>

        <div className="space-y-4">
          <input
            type="text"
            placeholder="Full Name *"
            value={formData.full_name}
            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-colors"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-colors"
            />
            <input
              type="tel"
              placeholder="Phone Number *"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-colors"
            />
          </div>
          <textarea
            placeholder="Installation Address *"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-colors resize-none h-24"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-gray-900 to-gray-800 hover:from-black hover:to-gray-900 text-white rounded-xl px-4 py-4 font-bold transition-all disabled:opacity-70 mt-6 shadow-xl shadow-gray-900/20"
        >
          {isPending ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <span>Submit {formData.request_type === 'service_request' ? 'Request' : 'Booking'}</span>
          )}
        </button>
      </form>
    </div>
  )
}
