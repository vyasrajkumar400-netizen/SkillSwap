import { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { filterAndSortOffers } from '../engine/skillswapEngine';
import {
  CATEGORIES,
  Category,
  Member,
  OfferSummary,
  SKILL_LEVELS,
  SkillLevel,
  SkillSwapState,
  SortOption,
} from '../types/skillswap';
import { SkillOfferCard } from '../components/SkillOfferCard';

interface MarketplacePageProps {
  state: SkillSwapState;
  activeMember: Member;
  onSelectOffer: (summary: OfferSummary) => void;
}

export function MarketplacePage({
  state,
  activeMember,
  onSelectOffer,
}: MarketplacePageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [level, setLevel] = useState<SkillLevel | 'All'>('All');
  const [sort, setSort] = useState<SortOption>('recommended');

  const results = useMemo(() => {
    return filterAndSortOffers(state, { search, category, level, sort });
  }, [state, search, category, level, sort]);

  const hasActiveFilters =
    search.trim() !== '' ||
    category !== 'All' ||
    level !== 'All' ||
    sort !== 'recommended';

  const clearFilters = () => {
    setSearch('');
    setCategory('All');
    setLevel('All');
    setSort('recommended');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#28323C] dark:text-[#EDF1F5]">
            Skill Marketplace
          </h1>
          <p className="mt-1 text-sm text-[#687580] dark:text-[#9CA8B4]">
            Browse peer-taught sessions across {CATEGORIES.length} categories.
            Every session costs 1–5 time credits.
          </p>
        </div>
        <p className="text-xs font-mono text-[#526B82] dark:text-[#A3BFD6] bg-[#E9EEF2] dark:bg-[#202730] border border-[#DCE5EA] dark:border-[#29323D] px-2.5 py-1 rounded-md tabular-nums shrink-0">
          Showing {results.length} of {state.offers.length} offers
        </p>
      </div>

      {/* Search, Filters & Sort Toolbar */}
      <div className="rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] p-4 shadow-[0_1px_2px_rgba(40,50,60,0.03)]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="lg:col-span-5 relative">
            <label htmlFor="marketplace-search" className="sr-only">
              Search by skill title or mentor name
            </label>
            <Search className="h-4 w-4 text-[#687580] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="marketplace-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by skill title or mentor name..."
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-[#29323D] bg-[#F7F4EB]/55 dark:bg-[#151A20] pl-9 pr-3 py-2 text-sm text-[#28323C] dark:text-[#EDF1F5] placeholder:text-[#687580]/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B82] transition-colors"
            />
          </div>

          {/* Category Filter */}
          <div className="lg:col-span-3">
            <label htmlFor="marketplace-category" className="sr-only">
              Filter by category
            </label>
            <select
              id="marketplace-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as Category | 'All')}
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-[#29323D] bg-[#F7F4EB]/55 dark:bg-[#151A20] px-3 py-2 text-sm text-[#28323C] dark:text-[#EDF1F5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B82] transition-colors"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Skill Level Filter */}
          <div className="lg:col-span-2">
            <label htmlFor="marketplace-level" className="sr-only">
              Filter by skill level
            </label>
            <select
              id="marketplace-level"
              value={level}
              onChange={(e) => setLevel(e.target.value as SkillLevel | 'All')}
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-[#29323D] bg-[#F7F4EB]/55 dark:bg-[#151A20] px-3 py-2 text-sm text-[#28323C] dark:text-[#EDF1F5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B82] transition-colors"
            >
              <option value="All">All Levels</option>
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Order */}
          <div className="lg:col-span-2">
            <label htmlFor="marketplace-sort" className="sr-only">
              Sort offers
            </label>
            <select
              id="marketplace-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-[#29323D] bg-[#F7F4EB]/55 dark:bg-[#151A20] px-3 py-2 text-sm text-[#28323C] dark:text-[#EDF1F5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B82] transition-colors"
            >
              <option value="recommended">Recommended</option>
              <option value="cost_asc">Lowest Credit Cost</option>
              <option value="cost_desc">Highest Credit Cost</option>
              <option value="rating_desc">Highest Rated</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-3 pt-3 border-t border-[#E5E2DA] dark:border-[#29323D] flex items-center justify-between text-xs">
            <span className="text-[#687580] dark:text-[#9CA8B4]">
              Filters active
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 font-medium text-[#526B82] dark:text-[#8DA9C4] hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset filters</span>
            </button>
          </div>
        )}
      </div>

      {/* Results Grid or Empty State */}
      {results.length === 0 ? (
        <div className="rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] py-16 px-6 text-center">
          <Search className="h-8 w-8 text-[#687580]/50 dark:text-[#9CA8B4]/50 mx-auto" />
          <h2 className="mt-3 font-display text-base font-semibold text-[#28323C] dark:text-[#EDF1F5]">
            No matching skill offers found
          </h2>
          <p className="mt-1 text-sm text-[#687580] dark:text-[#9CA8B4] max-w-md mx-auto">
            Try clearing your search query or selecting a broader category and
            skill level.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 px-4 py-2 rounded-lg bg-[#526B82] hover:bg-[#43596D] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {results.map((summary) => (
            <SkillOfferCard
              key={summary.offer.id}
              summary={summary}
              activeMemberId={activeMember.id}
              onSelectOffer={onSelectOffer}
            />
          ))}
        </div>
      )}
    </div>
  );
}
