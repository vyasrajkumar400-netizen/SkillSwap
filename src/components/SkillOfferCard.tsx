import { Clock, Star, Users } from 'lucide-react';
import { OfferSummary } from '../types/skillswap';

interface SkillOfferCardProps {
  summary: OfferSummary;
  activeMemberId: string;
  onSelectOffer: (summary: OfferSummary) => void;
}

export function SkillOfferCard({
  summary,
  activeMemberId,
  onSelectOffer,
}: SkillOfferCardProps) {
  const {
    offer,
    mentor,
    availableCount,
    averageRating,
    reviewCount,
    isFullyBooked,
  } = summary;

  const isOwnOffer = offer.mentorId === activeMemberId;
  const isDisabled = isFullyBooked || isOwnOffer;

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] p-5 shadow-[0_1px_2px_rgba(40,50,60,0.03)] transition-all duration-200 hover:border-[#C7D2DB] dark:hover:border-[#3A4654] hover:shadow-[0_4px_14px_rgba(82,107,130,0.08)]">
      <div>
        {/* Subtle tinted category label + level + rating */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#687580] dark:text-[#9CA8B4]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="rounded-md bg-[#E9EEF2] dark:bg-[#202730] px-2 py-0.5 font-medium text-[#526B82] dark:text-[#A3BFD6] truncate">
              {offer.category}
            </span>
            <span className="truncate">{offer.level}</span>
          </div>

          <div className="flex items-center gap-1 shrink-0 font-mono tabular-nums">
            <Star
              className={`h-3.5 w-3.5 ${
                averageRating !== null
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-[#DCE5EA] dark:text-[#37424F]'
              }`}
            />
            {averageRating !== null ? (
              <span className="text-[#28323C] dark:text-[#EDF1F5] font-medium">
                {averageRating.toFixed(1)}
                <span className="text-[#687580] dark:text-[#9CA8B4] ml-0.5">
                  ({reviewCount})
                </span>
              </span>
            ) : (
              <span className="text-[#687580] dark:text-[#9CA8B4] font-sans">
                New
              </span>
            )}
          </div>
        </div>

        {/* Title & Description */}
        <h3 className="mt-3 font-display text-base font-semibold text-[#28323C] dark:text-[#EDF1F5] leading-snug line-clamp-2">
          {offer.title}
        </h3>
        <p className="mt-1.5 text-sm text-[#687580] dark:text-[#9CA8B4] leading-relaxed line-clamp-2">
          {offer.description}
        </p>

        {/* Mentor Row */}
        <div className="mt-4 flex items-center gap-2.5">
          <div
            className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${mentor.avatarTone}`}
          >
            {mentor.initials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-[#28323C] dark:text-[#EDF1F5] truncate">
              {mentor.name}
              {isOwnOffer && (
                <span className="ml-1.5 text-xs font-normal text-[#526B82] dark:text-[#8DA9C4]">
                  (You)
                </span>
              )}
            </p>
            <p className="text-xs text-[#687580] dark:text-[#9CA8B4] truncate">
              {mentor.department}
            </p>
          </div>
        </div>
      </div>

      {/* Footer Info & Action */}
      <div className="mt-5 pt-4 border-t border-[#E5E2DA]/80 dark:border-[#29323D] flex items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-xs text-[#687580] dark:text-[#9CA8B4]">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="h-3.5 w-3.5 text-[#687580] dark:text-[#9CA8B4]" />
              {offer.duration}m
            </span>
            <span aria-hidden="true">·</span>
            {isFullyBooked ? (
              <span className="font-medium text-rose-700 dark:text-rose-400">
                Fully Booked
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium tabular-nums">
                <Users className="h-3.5 w-3.5" />
                {availableCount} {availableCount === 1 ? 'slot' : 'slots'} open
              </span>
            )}
          </div>
          <p className="font-mono text-sm font-semibold text-[#28323C] dark:text-[#EDF1F5] tabular-nums">
            {offer.creditCost} {offer.creditCost === 1 ? 'credit' : 'credits'}
          </p>
        </div>

        <button
          type="button"
          disabled={isDisabled}
          onClick={() => onSelectOffer(summary)}
          className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B82] ${
            isDisabled
              ? 'bg-[#E9EEF2] text-[#687580] dark:bg-[#202730] dark:text-[#687580] cursor-not-allowed'
              : 'bg-[#526B82] hover:bg-[#43596D] text-white cursor-pointer'
          }`}
        >
          {isOwnOffer
            ? 'Your Offer'
            : isFullyBooked
            ? 'Fully Booked'
            : 'Book Session'}
        </button>
      </div>
    </article>
  );
}
