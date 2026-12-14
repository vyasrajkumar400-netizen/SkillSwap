import {
  ArrowRight,
  Award,
  Calendar,
  Compass,
  PlusCircle,
  Star,
  Wallet,
} from 'lucide-react';
import {
  buildOfferSummary,
  calculateWalletSummary,
  getMentorLeaderboard,
  getPersonalizedRecommendations,
} from '../engine/skillswapEngine';
import {
  AppPage,
  Member,
  OfferSummary,
  SkillSwapState,
} from '../types/skillswap';
import { formatShortDate, formatTimeRange } from '../utils/format';
import { SkillOfferCard } from '../components/SkillOfferCard';

interface DashboardPageProps {
  state: SkillSwapState;
  activeMember: Member;
  onNavigate: (page: AppPage) => void;
  onSelectOffer: (summary: OfferSummary) => void;
}

export function DashboardPage({
  state,
  activeMember,
  onNavigate,
  onSelectOffer,
}: DashboardPageProps) {
  const wallet = calculateWalletSummary(
    activeMember.id,
    state.transactions,
    activeMember.startingCredits
  );

  const memberLearnerBookings = state.bookings.filter(
    (b) => b.learnerId === activeMember.id
  );
  const memberAllBookings = state.bookings.filter(
    (b) => b.learnerId === activeMember.id || b.mentorId === activeMember.id
  );

  const upcomingSessions = memberAllBookings
    .filter((b) => b.status === 'Booked')
    .sort((a, b) => a.startTime - b.startTime);

  const completedCount = memberAllBookings.filter(
    (b) => b.status === 'Completed'
  ).length;

  const offeredSkillsCount = state.offers.filter(
    (o) => o.mentorId === activeMember.id
  ).length;

  const recommended = getPersonalizedRecommendations(
    state,
    activeMember.id,
    3
  );

  const hasLearnerHistory = memberLearnerBookings.length > 0;
  const leaderboard = getMentorLeaderboard(state);

  const recentOffers = [...state.offers]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 3)
    .map((o) => buildOfferSummary(o, state))
    .filter((s): s is OfferSummary => s !== null);

  return (
    <div className="space-y-8">
      {/* Hero Section with Subtle Slate-Blue Atmospheric Glow */}
      <section
        className="relative overflow-hidden rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] p-6 sm:p-8 shadow-[0_1px_3px_rgba(40,50,60,0.04)]"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 60% 70% at 88% 12%, rgba(82, 107, 130, 0.08), transparent 68%)',
        }}
      >
        {/* Subtle Decorative Timepiece Linework (#DCE5EA) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 260"
          fill="none"
          className="pointer-events-none absolute -right-10 -top-8 h-72 w-96 text-[#DCE5EA] dark:text-[#25303C]"
        >
          <circle cx="290" cy="120" r="145" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="290" cy="120" r="105" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="290" cy="120" r="65" stroke="currentColor" strokeWidth="1" />
          <line x1="290" y1="120" x2="290" y2="55" stroke="currentColor" strokeWidth="1.2" />
          <line x1="290" y1="120" x2="342" y2="150" stroke="currentColor" strokeWidth="1.2" />
        </svg>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#687580] dark:text-[#9CA8B4]">
              <span className="font-medium text-[#526B82] dark:text-[#8DA9C4]">
                Signed in as {activeMember.name}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeMember.department}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-[#28323C] dark:text-[#EDF1F5]">
                Roll No: 2601040019
              </span>
            </div>

            <h1 className="mt-3 font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#28323C] dark:text-[#EDF1F5] text-balance">
              Learn something new. Teach what you know.
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#687580] dark:text-[#9CA8B4] leading-relaxed max-w-xl">
              Exchange skills, share knowledge, and grow together — one hour at
              a time.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('marketplace')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#526B82] hover:bg-[#43596D] text-white text-sm font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B82]"
              >
                <Compass className="h-4 w-4" />
                <span>Explore Skills</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('mentor')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#151A20] hover:bg-[#E8EDF1] dark:hover:bg-[#242C36] text-[#28323C] dark:text-[#EDF1F5] text-sm font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B82]"
              >
                <PlusCircle className="h-4 w-4 text-[#526B82] dark:text-[#8DA9C4]" />
                <span>Become a Mentor</span>
              </button>
            </div>
          </div>

          {/* Quick Actions Panel in Soft Mist Blue-Grey (#E9EEF2) */}
          <div className="lg:w-72 rounded-xl border border-[#DCE5EA] dark:border-[#29323D] bg-[#E9EEF2]/90 dark:bg-[#202730] p-4 space-y-2.5 shrink-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#526B82] dark:text-[#A3BFD6]">
              Quick Actions
            </p>
            <button
              type="button"
              onClick={() => onNavigate('marketplace')}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white dark:bg-[#191F26] border border-[#E5E2DA] dark:border-[#29323D] text-sm font-medium text-[#28323C] dark:text-[#EDF1F5] hover:bg-[#E8EDF1] dark:hover:bg-[#242C36] transition-colors cursor-pointer"
            >
              <span>Browse 14+ Skill Offers</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#526B82] dark:text-[#8DA9C4]" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('sessions')}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white dark:bg-[#191F26] border border-[#E5E2DA] dark:border-[#29323D] text-sm font-medium text-[#28323C] dark:text-[#EDF1F5] hover:bg-[#E8EDF1] dark:hover:bg-[#242C36] transition-colors cursor-pointer"
            >
              <span>Manage Upcoming Sessions</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#526B82] dark:text-[#8DA9C4]" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('wallet')}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white dark:bg-[#191F26] border border-[#E5E2DA] dark:border-[#29323D] text-sm font-medium text-[#28323C] dark:text-[#EDF1F5] hover:bg-[#E8EDF1] dark:hover:bg-[#242C36] transition-colors cursor-pointer"
            >
              <span>Inspect Credit Ledger</span>
              <Wallet className="h-3.5 w-3.5 text-[#526B82] dark:text-[#8DA9C4]" />
            </button>
          </div>
        </div>
      </section>

      {/* 4 Live Dashboard Statistics */}
      <section aria-label="Member statistics">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] p-5 shadow-[0_1px_2px_rgba(40,50,60,0.03)] transition-colors hover:border-[#C7D2DB] dark:hover:border-[#3A4654]">
            <p className="text-xs font-medium text-[#687580] dark:text-[#9CA8B4]">
              Available Credits
            </p>
            <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-[#526B82] dark:text-[#A3BFD6] tabular-nums">
              {wallet.balance}
            </p>
            <p className="mt-1 text-xs text-[#687580] dark:text-[#9CA8B4] tabular-nums">
              {wallet.totalEarned} earned · {wallet.totalSpent} spent
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] p-5 shadow-[0_1px_2px_rgba(40,50,60,0.03)] transition-colors hover:border-[#C7D2DB] dark:hover:border-[#3A4654]">
            <p className="text-xs font-medium text-[#687580] dark:text-[#9CA8B4]">
              Upcoming Sessions
            </p>
            <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-[#28323C] dark:text-[#EDF1F5] tabular-nums">
              {upcomingSessions.length}
            </p>
            <p className="mt-1 text-xs text-[#687580] dark:text-[#9CA8B4] tabular-nums">
              {
                memberLearnerBookings.filter((b) => b.status === 'Booked')
                  .length
              }{' '}
              of 3 learner slots used
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] p-5 shadow-[0_1px_2px_rgba(40,50,60,0.03)] transition-colors hover:border-[#C7D2DB] dark:hover:border-[#3A4654]">
            <p className="text-xs font-medium text-[#687580] dark:text-[#9CA8B4]">
              Completed Sessions
            </p>
            <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-[#28323C] dark:text-[#EDF1F5] tabular-nums">
              {completedCount}
            </p>
            <p className="mt-1 text-xs text-[#687580] dark:text-[#9CA8B4]">
              Verified peer exchanges
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] p-5 shadow-[0_1px_2px_rgba(40,50,60,0.03)] transition-colors hover:border-[#C7D2DB] dark:hover:border-[#3A4654]">
            <p className="text-xs font-medium text-[#687580] dark:text-[#9CA8B4]">
              Skills Offered
            </p>
            <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-[#28323C] dark:text-[#EDF1F5] tabular-nums">
              {offeredSkillsCount}
            </p>
            <p className="mt-1 text-xs text-[#687580] dark:text-[#9CA8B4]">
              Active listings on desk
            </p>
          </div>
        </div>
      </section>

      {/* Recommended Skills */}
      <section>
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#28323C] dark:text-[#EDF1F5]">
              Recommended for {activeMember.name.split(' ')[0]}
            </h2>
            <p className="text-xs sm:text-sm text-[#687580] dark:text-[#9CA8B4]">
              {hasLearnerHistory
                ? 'Personalized from categories you have booked before'
                : 'Top-rated open sessions across campus'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('marketplace')}
            className="text-sm font-medium text-[#526B82] dark:text-[#8DA9C4] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            View all offers
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recommended.map((summary) => (
            <SkillOfferCard
              key={summary.offer.id}
              summary={summary}
              activeMemberId={activeMember.id}
              onSelectOffer={onSelectOffer}
            />
          ))}
        </div>
      </section>

      {/* Two-Column Operational Split: Upcoming Sessions (Mist Surface) + Popular Mentors Leaderboard (White) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Upcoming Sessions */}
        <section className="rounded-xl border border-[#DCE5EA] dark:border-[#29323D] bg-[#E9EEF2]/75 dark:bg-[#202730] p-5">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="font-display text-base font-semibold text-[#28323C] dark:text-[#EDF1F5]">
              Upcoming Sessions
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('sessions')}
              className="text-xs font-medium text-[#526B82] dark:text-[#A3BFD6] hover:underline cursor-pointer"
            >
              Open My Sessions
            </button>
          </div>

          {upcomingSessions.length === 0 ? (
            <div className="rounded-lg bg-white/80 dark:bg-[#191F26] border border-[#E5E2DA] dark:border-[#29323D] py-8 px-4 text-center">
              <Calendar className="h-8 w-8 text-[#687580]/50 dark:text-[#9CA8B4]/50 mx-auto" />
              <p className="mt-2 text-sm font-medium text-[#28323C] dark:text-[#EDF1F5]">
                No upcoming sessions scheduled
              </p>
              <p className="mt-1 text-xs text-[#687580] dark:text-[#9CA8B4]">
                Book a session in the marketplace to see it here.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('marketplace')}
                className="mt-4 px-3.5 py-1.5 rounded-lg bg-[#526B82] hover:bg-[#43596D] text-white text-xs font-medium transition-colors cursor-pointer"
              >
                Browse Marketplace
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {upcomingSessions.slice(0, 4).map((session) => {
                const isMentor = session.mentorId === activeMember.id;
                const peer = state.members.find(
                  (m) =>
                    m.id === (isMentor ? session.learnerId : session.mentorId)
                );
                return (
                  <div
                    key={session.id}
                    className="rounded-lg bg-white dark:bg-[#191F26] border border-[#E5E2DA] dark:border-[#29323D] px-3.5 py-3 flex items-center justify-between gap-3 transition-colors hover:bg-[#F7F4EB]/60 dark:hover:bg-[#242C36]"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#28323C] dark:text-[#EDF1F5] truncate">
                        {session.skillTitle}
                      </p>
                      <p className="text-xs text-[#687580] dark:text-[#9CA8B4] mt-0.5 tabular-nums">
                        {isMentor ? 'Teaching' : 'Learning with'}{' '}
                        {peer?.name ?? 'Member'} ·{' '}
                        {formatShortDate(session.startTime)} ·{' '}
                        {formatTimeRange(session.startTime, session.endTime)}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#526B82] dark:text-[#A3BFD6] shrink-0 tabular-nums">
                      {session.credits} cr
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Popular Mentors Leaderboard */}
        <section className="rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] p-5 shadow-[0_1px_2px_rgba(40,50,60,0.03)]">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-[#526B82] dark:text-[#8DA9C4]" />
              <h2 className="font-display text-base font-semibold text-[#28323C] dark:text-[#EDF1F5]">
                Top Mentors Leaderboard
              </h2>
            </div>
            <span className="text-xs text-[#687580] dark:text-[#9CA8B4]">
              By completed sessions
            </span>
          </div>

          <div className="divide-y divide-[#E5E2DA]/80 dark:divide-[#29323D]">
            {leaderboard.map((entry, idx) => (
              <div
                key={entry.member.id}
                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-xs font-semibold text-[#687580] dark:text-[#9CA8B4] w-4 tabular-nums">
                    {idx + 1}
                  </span>
                  <div
                    className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${entry.member.avatarTone}`}
                  >
                    {entry.member.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#28323C] dark:text-[#EDF1F5] truncate">
                      {entry.member.name}
                    </p>
                    <p className="text-xs text-[#687580] dark:text-[#9CA8B4] truncate">
                      {entry.offersCount} offers · {entry.creditsEarned} cr
                      earned
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-mono text-xs font-semibold text-[#28323C] dark:text-[#EDF1F5] tabular-nums">
                    {entry.completedSessions}{' '}
                    {entry.completedSessions === 1 ? 'session' : 'sessions'}
                  </p>
                  <p className="inline-flex items-center justify-end gap-1 text-xs text-[#687580] dark:text-[#9CA8B4] font-mono tabular-nums">
                    <Star
                      className={`h-3 w-3 ${
                        entry.averageRating !== null
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-[#DCE5EA] dark:text-[#37424F]'
                      }`}
                    />
                    {entry.averageRating !== null
                      ? entry.averageRating.toFixed(1)
                      : '—'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Recently Added Offers */}
      <section className="rounded-xl border border-[#DCE5EA] dark:border-[#29323D] bg-[#E9EEF2]/45 dark:bg-[#191F26]/55 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#28323C] dark:text-[#EDF1F5]">
              Recently Added Offers
            </h2>
            <p className="text-xs sm:text-sm text-[#687580] dark:text-[#9CA8B4]">
              Latest peer teaching listings published on SkillSwap
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('mentor')}
            className="text-sm font-medium text-[#526B82] dark:text-[#8DA9C4] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Publish an offer
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentOffers.map((summary) => (
            <SkillOfferCard
              key={summary.offer.id}
              summary={summary}
              activeMemberId={activeMember.id}
              onSelectOffer={onSelectOffer}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
