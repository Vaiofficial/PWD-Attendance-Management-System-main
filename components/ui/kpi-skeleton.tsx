import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export function KPICardSkeleton() {
  return (
    <Card className="border-2 border-gray-200">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-5 w-5 rounded" />
        </div>
      </CardHeader>
      <CardContent>
        <Skeleton className="h-9 w-24 mb-2" />
        <Skeleton className="h-3 w-full mb-1" />
        <Skeleton className="h-3 w-20 mt-2" />
      </CardContent>
    </Card>
  )
}

export function KPISectionSkeleton({ cardCount = 6 }: { cardCount?: number }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-6 w-32" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: cardCount }).map((_, i) => (
          <KPICardSkeleton key={i} />
        ))}
      </div>
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-8 p-6">
      <div className="mb-6">
        <Skeleton className="h-10 w-96 mb-2" />
        <Skeleton className="h-6 w-full max-w-2xl" />
      </div>
      <KPISectionSkeleton cardCount={6} />
      <KPISectionSkeleton cardCount={4} />
      <KPISectionSkeleton cardCount={6} />
    </div>
  )
}

