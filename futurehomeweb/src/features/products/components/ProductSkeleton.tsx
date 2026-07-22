export function ProductSkeleton() {
  return (
    <div className="card overflow-hidden flex flex-col h-full">
      <div className="relative aspect-square skeleton w-full"></div>
      <div className="p-4 flex flex-col flex-grow">
        <div className="h-3 w-16 bg-slate-200 rounded mb-2 skeleton"></div>
        <div className="h-5 w-3/4 bg-slate-200 rounded mb-3 skeleton"></div>
        <div className="space-y-2 mb-4 flex-grow">
          <div className="h-4 w-full bg-slate-200 rounded skeleton"></div>
          <div className="h-4 w-5/6 bg-slate-200 rounded skeleton"></div>
        </div>
        <div className="flex items-center justify-between mt-auto pt-2">
          <div className="h-6 w-24 bg-slate-200 rounded skeleton"></div>
          <div className="h-8 w-20 bg-slate-200 rounded-full skeleton"></div>
        </div>
      </div>
    </div>
  )
}
