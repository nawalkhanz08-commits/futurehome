import { useState, useCallback, useRef } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { ProductImage } from '@/types/product.types'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/utils/cn'

interface ProductGalleryProps {
  images: ProductImage[]
  mainImage: string | null
  title: string
}

export function ProductGallery({ images, mainImage, title }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [emblaMainRef, emblaMainApi] = useEmblaCarousel({ loop: true })
  const [emblaThumbsRef, emblaThumbsApi] = useEmblaCarousel({
    containScroll: 'keepSnaps',
    dragFree: true,
  })

  // State for zoom
  const [isZoomed, setIsZoomed] = useState(false)
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 })
  const mainImageRef = useRef<HTMLDivElement>(null)

  // Construct full list of images (main image as first if no gallery images)
  const gallery = images.length > 0 
    ? images.map(img => img.url)
    : mainImage ? [mainImage] : []

  const onThumbClick = useCallback(
    (index: number) => {
      if (!emblaMainApi || !emblaThumbsApi) return
      emblaMainApi.scrollTo(index)
    },
    [emblaMainApi, emblaThumbsApi]
  )

  const onSelect = useCallback(() => {
    if (!emblaMainApi || !emblaThumbsApi) return
    setSelectedIndex(emblaMainApi.selectedScrollSnap())
    emblaThumbsApi.scrollTo(emblaMainApi.selectedScrollSnap())
  }, [emblaMainApi, emblaThumbsApi, setSelectedIndex])

  if (emblaMainApi) {
    emblaMainApi.on('select', onSelect)
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!mainImageRef.current) return
    const { left, top, width, height } = mainImageRef.current.getBoundingClientRect()
    const x = ((e.clientX - left) / width) * 100
    const y = ((e.clientY - top) / height) * 100
    setZoomPos({ x, y })
  }

  if (gallery.length === 0) {
    return (
      <div className="w-full aspect-square bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400">
        No image available
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Main Image Carousel */}
      <div className="relative group">
        <div 
          className="overflow-hidden rounded-2xl bg-white border border-slate-100 aspect-square" 
          ref={emblaMainRef}
        >
          <div className="flex touch-pan-y h-full">
            {gallery.map((url, index) => (
              <div 
                key={index} 
                className="relative flex-[0_0_100%] min-w-0 h-full"
                ref={index === selectedIndex ? mainImageRef : null}
                onMouseEnter={() => setIsZoomed(true)}
                onMouseLeave={() => setIsZoomed(false)}
                onMouseMove={handleMouseMove}
              >
                <img
                  src={url}
                  alt={`${title} - view ${index + 1}`}
                  className={cn(
                    "w-full h-full object-contain transition-opacity duration-300",
                    isZoomed && index === selectedIndex ? "opacity-0" : "opacity-100"
                  )}
                  loading={index === 0 ? "eager" : "lazy"}
                />
                {/* Zoom overlay */}
                {isZoomed && index === selectedIndex && (
                  <div 
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      backgroundImage: `url(${url})`,
                      backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
                      backgroundSize: '200%',
                      backgroundRepeat: 'no-repeat'
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Carousel Controls */}
        {gallery.length > 1 && (
          <>
            <button
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 backdrop-blur shadow-sm rounded-full flex items-center justify-center text-slate-700 hover:bg-white hover:text-brand transition-all opacity-0 group-hover:opacity-100"
              onClick={() => emblaMainApi?.scrollPrev()}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 backdrop-blur shadow-sm rounded-full flex items-center justify-center text-slate-700 hover:bg-white hover:text-brand transition-all opacity-0 group-hover:opacity-100"
              onClick={() => emblaMainApi?.scrollNext()}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {gallery.length > 1 && (
        <div className="overflow-hidden" ref={emblaThumbsRef}>
          <div className="flex gap-3">
            {gallery.map((url, index) => (
              <button
                key={index}
                onClick={() => onThumbClick(index)}
                className={cn(
                  "relative flex-[0_0_80px] h-[80px] rounded-lg overflow-hidden border-2 transition-all",
                  index === selectedIndex ? "border-brand opacity-100" : "border-transparent opacity-60 hover:opacity-100"
                )}
              >
                <img
                  src={url}
                  alt={`Thumbnail ${index + 1}`}
                  className="w-full h-full object-cover bg-white"
                  loading="lazy"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
