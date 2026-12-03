export default function RecipeGridSkeleton({ count = 4 }) {
  return (
    <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-[#E5E2DD] bg-white"
        >
          <div className="rs-shimmer aspect-[4/3] w-full bg-[#F5F1EA]" />
          <div className="space-y-3 p-4">
            <div className="rs-shimmer h-3 w-20 rounded bg-[#F5F1EA]" />
            <div className="rs-shimmer h-5 w-4/5 rounded bg-[#F5F1EA]" />
            <div className="flex items-center justify-between border-t border-[#EAE4DA] pt-3">
              <div className="rs-shimmer h-4 w-24 rounded bg-[#F5F1EA]" />
              <div className="rs-shimmer h-4 w-10 rounded bg-[#F5F1EA]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
