import { useState } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { Plus, Home, MapPin, DollarSign, List, Upload, Loader2, X } from 'lucide-react'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { useCreateProperty, useUploadPropertyImage } from '@/features/properties/hooks/useProperties'
import { useAuth } from '@/contexts/AuthContext'
import { PROPERTY_TYPES } from '@/utils/constants'
import { cn } from '@/utils/cn'
import { pageVariants } from '@/lib/animations'

const propertySchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  price: z.number().min(1, 'Price must be greater than 0'),
  property_type: z.string().min(1, 'Property type is required'),
  status: z.enum(['active', 'pending', 'sold']),
  address: z.string().min(5, 'Address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  zip_code: z.string().min(4, 'ZIP code is required'),
  bedrooms: z.number().min(0, 'Bedrooms cannot be negative'),
  bathrooms: z.number().min(0, 'Bathrooms cannot be negative'),
  area_sqft: z.number().min(1, 'Area must be greater than 0'),
  year_built: z.number().optional(),
  parking_spaces: z.number().min(0).default(0),
})

type PropertyFormData = z.infer<typeof propertySchema>

export default function AddPropertyPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const createProperty = useCreateProperty()
  const uploadImage = useUploadPropertyImage()
  
  const [images, setImages] = useState<File[]>([])
  const [features, setFeatures] = useState<string[]>([])
  const [currentFeature, setCurrentFeature] = useState('')

  const { register, handleSubmit, formState: { errors } } = useForm<PropertyFormData>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      status: 'active',
      bedrooms: 0,
      bathrooms: 0,
      area_sqft: 0,
      parking_spaces: 0,
    },
  })

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setImages([...images, ...Array.from(e.target.files)])
    }
  }

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index))
  }

  const addFeature = () => {
    if (currentFeature.trim() && !features.includes(currentFeature.trim())) {
      setFeatures([...features, currentFeature.trim()])
      setCurrentFeature('')
    }
  }

  const removeFeature = (f: string) => {
    setFeatures(features.filter((feat) => feat !== f))
  }

  const onSubmit = async (data: PropertyFormData) => {
    if (!user) return

    try {
      // 1. Create Property
      const newProperty = await createProperty.mutateAsync({
        ...data,
        agent_id: user.id,
        features,
        cover_image_url: null,
        latitude: null,
        longitude: null,
        year_built: data.year_built ?? null,
      })

      // 2. Upload Images if any
      if (images.length > 0) {
        for (let i = 0; i < images.length; i++) {
          await uploadImage.mutateAsync({ propertyId: newProperty.id, file: images[i] })
        }
      }

      navigate(`/properties/${newProperty.id}`)
    } catch (err) {
      // Error handled by mutation toast
    }
  }

  const isSubmitting = createProperty.isPending || uploadImage.isPending

  return (
    <DashboardLayout>
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        className="p-6 lg:p-8 space-y-6 max-w-4xl mx-auto"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
            <Plus className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-display text-[var(--text-primary)]">Add New Listing</h1>
            <p className="text-[var(--text-muted)] text-sm">Create a new property listing for your buyers.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Info */}
          <div className="card p-6 space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <Home className="w-4 h-4 text-[var(--brand)]" />
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Basic Details</h2>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-sm font-medium text-[var(--text-secondary)]">Property Title</label>
                <input
                  {...register('title')}
                  placeholder="e.g. Modern Villa in Downtown"
                  className={cn('input-base', errors.title && 'border-red-500/50')}
                />
                {errors.title && <p className="text-xs text-red-400">{errors.title.message}</p>}
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-sm font-medium text-[var(--text-secondary)]">Description</label>
                <textarea
                  {...register('description')}
                  rows={4}
                  placeholder="Describe the property..."
                  className={cn('input-base resize-none', errors.description && 'border-red-500/50')}
                />
                {errors.description && <p className="text-xs text-red-400">{errors.description.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[var(--text-secondary)]">Price ($)</label>
                <div className="relative">
                  <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                  <input
                    {...register('price', { valueAsNumber: true })}
                    type="number"
                    className={cn('input-base pl-10', errors.price && 'border-red-500/50')}
                  />
                </div>
                {errors.price && <p className="text-xs text-red-400">{errors.price.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[var(--text-secondary)]">Property Type</label>
                <select
                  {...register('property_type')}
                  className={cn('input-base', errors.property_type && 'border-red-500/50')}
                >
                  <option value="">Select type...</option>
                  {PROPERTY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                {errors.property_type && <p className="text-xs text-red-400">{errors.property_type.message}</p>}
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="card p-6 space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="w-4 h-4 text-[var(--brand)]" />
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Location</h2>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-sm font-medium text-[var(--text-secondary)]">Street Address</label>
                <input
                  {...register('address')}
                  className={cn('input-base', errors.address && 'border-red-500/50')}
                />
                {errors.address && <p className="text-xs text-red-400">{errors.address.message}</p>}
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[var(--text-secondary)]">City</label>
                <input
                  {...register('city')}
                  className={cn('input-base', errors.city && 'border-red-500/50')}
                />
                {errors.city && <p className="text-xs text-red-400">{errors.city.message}</p>}
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[var(--text-secondary)]">State</label>
                <input
                  {...register('state')}
                  className={cn('input-base', errors.state && 'border-red-500/50')}
                />
                {errors.state && <p className="text-xs text-red-400">{errors.state.message}</p>}
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[var(--text-secondary)]">ZIP Code</label>
                <input
                  {...register('zip_code')}
                  className={cn('input-base', errors.zip_code && 'border-red-500/50')}
                />
                {errors.zip_code && <p className="text-xs text-red-400">{errors.zip_code.message}</p>}
              </div>
            </div>
          </div>

          {/* Specifications */}
          <div className="card p-6 space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <List className="w-4 h-4 text-[var(--brand)]" />
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Specifications & Features</h2>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[var(--text-secondary)]">Bedrooms</label>
                <input
                  {...register('bedrooms', { valueAsNumber: true })}
                  type="number"
                  className={cn('input-base', errors.bedrooms && 'border-red-500/50')}
                />
                {errors.bedrooms && <p className="text-xs text-red-400">{errors.bedrooms.message}</p>}
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[var(--text-secondary)]">Bathrooms</label>
                <input
                  {...register('bathrooms', { valueAsNumber: true })}
                  type="number"
                  step="0.5"
                  className={cn('input-base', errors.bathrooms && 'border-red-500/50')}
                />
                {errors.bathrooms && <p className="text-xs text-red-400">{errors.bathrooms.message}</p>}
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[var(--text-secondary)]">Area (sqft)</label>
                <input
                  {...register('area_sqft', { valueAsNumber: true })}
                  type="number"
                  className={cn('input-base', errors.area_sqft && 'border-red-500/50')}
                />
                {errors.area_sqft && <p className="text-xs text-red-400">{errors.area_sqft.message}</p>}
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[var(--text-secondary)]">Year Built</label>
                <input
                  {...register('year_built', { valueAsNumber: true })}
                  type="number"
                  className="input-base"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-[var(--text-secondary)]">Parking Spaces</label>
                <input
                  {...register('parking_spaces', { valueAsNumber: true })}
                  type="number"
                  className="input-base"
                />
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-[var(--border-subtle)]">
              <label className="text-sm font-medium text-[var(--text-secondary)]">Features</label>
              <div className="flex gap-2">
                <input
                  value={currentFeature}
                  onChange={(e) => setCurrentFeature(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addFeature(); } }}
                  placeholder="e.g. Swimming Pool"
                  className="input-base flex-1"
                />
                <button type="button" onClick={addFeature} className="btn-primary py-2 px-4 whitespace-nowrap">
                  Add Feature
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {features.map((f) => (
                  <div key={f} className="flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-full px-3 py-1 text-sm text-[var(--text-primary)]">
                    {f}
                    <button type="button" onClick={() => removeFeature(f)} className="text-[var(--text-muted)] hover:text-red-400">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="card p-6 space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Upload className="w-4 h-4 text-[var(--brand)]" />
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Property Images</h2>
            </div>
            
            <div className="border-2 border-dashed border-[var(--border-default)] rounded-xl p-8 text-center hover:bg-white/5 transition-colors cursor-pointer relative">
              <Upload className="w-8 h-8 text-[var(--text-muted)] mx-auto mb-3" />
              <p className="text-sm font-medium text-[var(--text-primary)]">Click to upload images</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">PNG, JPG up to 10MB</p>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
                {images.map((img, i) => (
                  <div key={i} className="relative aspect-[4/3] rounded-lg overflow-hidden group">
                    <img src={URL.createObjectURL(img)} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute top-2 right-2 p-1 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary py-3 px-8 w-full sm:w-auto text-base"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating Listing...
                </div>
              ) : (
                'Publish Listing'
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </DashboardLayout>
  )
}
