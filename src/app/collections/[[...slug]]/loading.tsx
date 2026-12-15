export default function CollectionLoading() {
  return (
    <div className="max-w-site mx-auto px-6 py-12 animate-pulse">
      <div className="h-10 w-64 bg-cardBg mx-auto rounded mb-10" />
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="bg-white border border-cardBorder rounded-md overflow-hidden">
            <div className="aspect-[4/5] bg-cardBg" />
            <div className="p-4 space-y-2">
              <div className="h-3 w-20 bg-cardBg rounded" />
              <div className="h-4 w-3/4 bg-cardBg rounded" />
              <div className="h-3 w-1/2 bg-cardBg rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
