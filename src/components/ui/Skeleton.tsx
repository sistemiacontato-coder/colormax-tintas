interface SkeletonProps {
  className?: string;
  height?: number | string;
  width?: number | string;
}

export function Skeleton({ className = '', height = 16, width = '100%' }: SkeletonProps) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{ height, width }}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="card space-y-3">
      <Skeleton height={20} width="60%" />
      <Skeleton height={40} />
      <Skeleton height={16} width="40%" />
    </div>
  );
}
