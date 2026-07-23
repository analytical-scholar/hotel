import { ReviewAnalyticsData } from "@/services/reportsService";

interface ReviewAnalyticsViewProps {
  data: ReviewAnalyticsData;
}

export function ReviewAnalyticsView({ data }: ReviewAnalyticsViewProps) {
  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-1 flex flex-col justify-center">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Overall Satisfaction Index
          </span>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-bold font-display text-primary">
              {data.averageRating}
            </span>
            <span className="text-sm font-bold text-amber-800">/ 5.0 ⭐</span>
          </div>
          <p className="text-xs text-on-surface-variant">
            Based on {data.totalReviews} verified guest reviews
          </p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-1 flex flex-col justify-center">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Total Reviews Published
          </span>
          <p className="text-3xl font-bold font-display text-primary">{data.totalReviews}</p>
          <p className="text-xs text-emerald-800 font-semibold">
            {data.featuredReviewsCount} Positive Testimonials
          </p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-1 flex flex-col justify-center">
          <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
            Top Rated Room Category
          </span>
          <p className="text-base font-bold font-display text-primary line-clamp-1">
            Presidential Oceanfront Suite
          </p>
          <p className="text-xs text-amber-800 font-semibold">5.0 Star Flawless Score</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rating Breakdown List */}
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-primary font-display">
              Star Rating Distribution
            </h3>
            <p className="text-xs text-on-surface-variant">
              Detailed rating score breakdown across all reviews
            </p>
          </div>

          <div className="space-y-3">
            {data.ratingDistribution.map((item) => (
              <div key={item.stars} className="flex items-center space-x-3 text-xs">
                <span className="font-bold text-primary w-12 flex items-center gap-1">
                  {item.stars} ⭐
                </span>
                <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-800 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(3, item.percentage))}%` }}
                  />
                </div>
                <span className="font-bold text-slate-700 w-16 text-right">
                  {item.count} ({item.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Rating by Room Type */}
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-4">
          <div>
            <h3 className="text-base font-bold text-primary font-display">
              Rating Performance by Suite
            </h3>
            <p className="text-xs text-on-surface-variant">
              Average rating scores categorized by room type
            </p>
          </div>

          <div className="space-y-3">
            {data.reviewsByRoomType.map((rt) => (
              <div
                key={rt.roomType}
                className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-bold text-primary">{rt.roomType}</p>
                  <p className="text-[11px] text-on-surface-variant">
                    {rt.count} Verified Feedback Entries
                  </p>
                </div>
                <span className="px-2.5 py-1 bg-amber-100 text-amber-900 font-bold rounded-lg text-xs">
                  {rt.avgRating.toFixed(1)} ⭐
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
