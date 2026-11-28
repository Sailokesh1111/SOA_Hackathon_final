import React from 'react';

export const Skeleton = ({ className = '', count = 1 }) => {
  if (count > 1) {
    return (
      <div className="space-y-2">
        {Array.from({ length: count }).map((_, index) => (
          <div
            key={index}
            className={`animate-pulse bg-slate-200 rounded-md ${className}`}
          />
        ))}
      </div>
    );
  }

  return <div className={`animate-pulse bg-slate-200 rounded-md ${className}`} />;
};

export const CardSkeleton = () => (
  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
    <div className="flex items-center justify-between">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-6 w-12 rounded-full" />
    </div>
    <Skeleton className="h-8 w-32" />
    <Skeleton className="h-3 w-40" />
  </div>
);

export const MenuSkeleton = () => (
  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
    <Skeleton className="h-36 w-full rounded-lg" />
    <Skeleton className="h-4 w-3/4" />
    <Skeleton className="h-3 w-full" />
    <Skeleton className="h-3 w-2/3" />
    <div className="flex items-center justify-between pt-2">
      <Skeleton className="h-5 w-16" />
      <Skeleton className="h-8 w-24 rounded-lg" />
    </div>
  </div>
);

export default Skeleton;
