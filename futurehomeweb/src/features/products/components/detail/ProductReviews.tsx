import { useState } from 'react'
import { useProductReviews } from '../../hooks/useProductDetail'
import { useAuth } from '@/contexts/AuthContext'
import { Star, MessageSquare } from 'lucide-react'
import { supabase } from '@/services/supabase'
import { useQueryClient } from '@tanstack/react-query'
import { formatDistanceToNow } from 'date-fns'

interface ProductReviewsProps {
  productId: string
}

export function ProductReviews({ productId }: ProductReviewsProps) {
  const { data: reviews, isLoading } = useProductReviews(productId)
  const { user } = useAuth()
  const queryClient = useQueryClient()
  
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [comment, setComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Check if current user has already reviewed
  const hasReviewed = reviews?.some((r: any) => r.user_id === user?.id)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    
    setIsSubmitting(true)
    setError(null)
    
    try {
      const { error: submitError } = await supabase
        .from('product_reviews')
        .insert({
          product_id: productId,
          user_id: user.id,
          rating,
          title,
          comment
        } as any)

      if (submitError) throw submitError
      
      setTitle('')
      setComment('')
      setRating(5)
      
      // Invalidate to refresh reviews and product rating
      queryClient.invalidateQueries({ queryKey: ['product-reviews', productId] })
      queryClient.invalidateQueries({ queryKey: ['product', productId] })
      
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Failed to submit review')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return <div className="py-8 text-center text-secondary">Loading reviews...</div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
      {/* Reviews List */}
      <div className="lg:col-span-2 space-y-8">
        {reviews?.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-100">
            <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h4 className="text-lg font-semibold text-primary mb-1">No reviews yet</h4>
            <p className="text-secondary">Be the first to review this product!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {reviews?.map((review: any) => (
              <div key={review.id} className="pb-6 border-b border-slate-100 last:border-0">
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star 
                        key={star} 
                        className={`w-4 h-4 ${star <= review.rating ? 'fill-amber-400 text-amber-400' : 'fill-slate-100 text-slate-200'}`} 
                      />
                    ))}
                  </div>
                  <span className="text-sm font-semibold text-primary ml-2">
                    {review.title}
                  </span>
                </div>
                <p className="text-sm text-secondary mb-2">{review.comment}</p>
                <div className="text-xs text-slate-400">
                  {formatDistanceToNow(new Date(review.created_at), { addSuffix: true })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Form */}
      <div>
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 sticky top-24">
          <h3 className="font-semibold text-primary mb-4">Write a Review</h3>
          
          {!user ? (
            <p className="text-sm text-secondary">
              Please sign in to write a review for this product.
            </p>
          ) : hasReviewed ? (
            <p className="text-sm text-brand font-medium">
              You have already reviewed this product. Thank you!
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary mb-1">Rating</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="focus:outline-none"
                    >
                      <Star 
                        className={`w-6 h-6 transition-colors ${star <= rating ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200 hover:fill-amber-200 hover:text-amber-200'}`} 
                      />
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-secondary mb-1">Title</label>
                <input 
                  type="text" 
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="input-base w-full bg-white"
                  placeholder="Summarize your experience"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-secondary mb-1">Review</label>
                <textarea 
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="input-base w-full bg-white min-h-[100px] resize-y py-3"
                  placeholder="Tell others what you think..."
                />
              </div>

              {error && <p className="text-sm text-red-500">{error}</p>}
              
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="btn-primary w-full py-3 disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
