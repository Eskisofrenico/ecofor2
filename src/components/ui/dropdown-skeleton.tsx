"use client"

/**
 * Skeleton loader para CustomDropdown
 * Se muestra mientras se carga el componente real
 */
export function DropdownSkeleton() {
  return (
    <div className="absolute top-full left-0 mt-2 w-56 z-[9999] animate-pulse">
      <div className="bg-white/95 rounded-2xl shadow-2xl border border-emerald-100 overflow-hidden">
        {/* Header skeleton */}
        <div className="p-3 bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-100">
          <div className="h-4 bg-gray-200 rounded w-24" />
        </div>
        
        {/* Options skeleton */}
        <div className="py-2 space-y-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="px-4 py-2">
              <div className="h-4 bg-gray-200 rounded w-32" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

