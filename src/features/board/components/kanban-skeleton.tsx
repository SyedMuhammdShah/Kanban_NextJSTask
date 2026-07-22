"use client";

export default function KanbanSkeleton() {
  return (
    <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 pb-8 items-start w-full overflow-x-auto">
      {/* Render Figma Pixel-Perfect Skeleton Columns */}
      {["To Do", "In Progress", "Done"].map((columnTitle, colIdx) => (
        <div
          key={colIdx}
          className="flex w-full lg:w-[320px] lg:min-w-[320px] flex-col gap-4 rounded-[12px] bg-[#E9EDFF] p-4 border border-[#C2C6D6]/40"
        >
          {/* Column Header Skeleton */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <div className="h-[18px] w-20 animate-pulse rounded-md bg-[#DCE2F3]" />
              <div className="h-4 w-6 animate-pulse rounded-full bg-[#D8E2FF]" />
            </div>
            <div className="h-1 w-4 animate-pulse rounded bg-[#A4B0C6]" />
          </div>

          {/* Skeleton Task Cards Container */}
          <div className="flex flex-col gap-3">
            {/* Skeleton Card 1 (Figma 131px Height) */}
            <div className="flex h-[131px] w-full flex-col justify-between rounded-[12px] border border-[#C2C6D6] bg-white p-4 shadow-[0px_1px_2px_rgba(0,0,0,0.05)]">
              <div className="flex flex-col gap-2">
                {/* Tag Badge Shimmer */}
                <div className="h-4 w-[120px] animate-pulse rounded-md bg-gradient-to-r from-[#F0F1F5] via-[#E2E8F0] to-[#F0F1F5]" />
                {/* Title Shimmer */}
                <div className="h-3 w-full animate-pulse rounded-md bg-gradient-to-r from-[#F0F1F5] via-[#E2E8F0] to-[#F0F1F5] opacity-80" />
                {/* Description Line Shimmer */}
                <div className="h-3 w-2/3 animate-pulse rounded-md bg-gradient-to-r from-[#F0F1F5] via-[#E2E8F0] to-[#F0F1F5] opacity-60" />
              </div>

              {/* Dashed Horizontal Border */}
              <div className="flex items-center justify-between border-t border-dashed border-[#C2C6D6] pt-2">
                {/* Date Shimmer */}
                <div className="h-4 w-[75px] animate-pulse rounded-full bg-gradient-to-r from-[#F0F1F5] via-[#E2E8F0] to-[#F0F1F5]" />
                {/* Avatar Shimmer Circle */}
                <div className="h-6 w-6 animate-pulse rounded-full bg-gradient-to-r from-[#F0F1F5] via-[#E2E8F0] to-[#F0F1F5]" />
              </div>
            </div>

            {/* Skeleton Card 2 (Figma 111px Height) */}
            <div className="flex h-[111px] w-full flex-col justify-between rounded-[12px] border border-[#C2C6D6] bg-white p-4 shadow-[0px_1px_2px_rgba(0,0,0,0.05)]">
              <div className="flex flex-col gap-2">
                {/* Tag Badge Shimmer */}
                <div className="h-4 w-[90px] animate-pulse rounded-md bg-gradient-to-r from-[#F0F1F5] via-[#E2E8F0] to-[#F0F1F5]" />
                {/* Title Shimmer */}
                <div className="h-3 w-4/5 animate-pulse rounded-md bg-gradient-to-r from-[#F0F1F5] via-[#E2E8F0] to-[#F0F1F5] opacity-70" />
              </div>

              {/* Dashed Horizontal Border */}
              <div className="flex items-center justify-between border-t border-dashed border-[#C2C6D6] pt-2">
                {/* Date Shimmer */}
                <div className="h-4 w-[60px] animate-pulse rounded-full bg-gradient-to-r from-[#F0F1F5] via-[#E2E8F0] to-[#F0F1F5]" />
                {/* Avatar Shimmer Circle */}
                <div className="h-6 w-6 animate-pulse rounded-full bg-gradient-to-r from-[#F0F1F5] via-[#E2E8F0] to-[#F0F1F5]" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
