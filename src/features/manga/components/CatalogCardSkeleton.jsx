import Skeleton from '../../../components/ui/Skeleton.jsx'

export default function CatalogCardSkeleton() {
  return (
    <div className="h-full overflow-hidden rounded-sm border border-border bg-surface">
      <div className="grid place-items-center border-b border-border bg-field px-3 py-6 sm:px-6">
        <Skeleton className="aspect-[2/3] w-full max-w-36" />
      </div>
      <div className="space-y-3 p-3 sm:p-4">
        <div className="space-y-1">
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="h-10 w-4/5 sm:h-[2.8125rem]" />
          <Skeleton className="h-5 w-1/2" />
        </div>
        <div className="space-y-2.5 border-t border-border pt-3">
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
    </div>
  )
}
