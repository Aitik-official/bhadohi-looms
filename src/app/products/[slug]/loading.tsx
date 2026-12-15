export default function ProductLoading() {
  return (
    <div className="max-w-site mx-auto px-6 py-12 animate-pulse">
      <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-11">
        <div className="aspect-[4/5] bg-cardBg rounded" />
        <div className="space-y-4 pt-4">
          <div className="h-4 w-40 bg-cardBg rounded" />
          <div className="h-9 w-3/4 bg-cardBg rounded" />
          <div className="h-6 w-32 bg-cardBg rounded" />
          <div className="h-24 w-full bg-cardBg rounded" />
          <div className="h-12 w-full bg-cardBg rounded" />
        </div>
      </div>
    </div>
  );
}
