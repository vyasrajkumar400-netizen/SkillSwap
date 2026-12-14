import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  CalendarClock,
  CheckCircle2,
  Clock,
  List,
  Star,
  X,
  XCircle,
} from 'lucide-react';
import { calculateCancellationRefund } from '../engine/skillswapEngine';
import {
  ActionResult,
  AppPage,
  Booking,
  Member,
  SessionStatus,
  SkillSwapState,
} from '../types/skillswap';
import {
  formatRelativeTimeUntil,
  formatShortDate,
  formatTime,
  formatTimeRange,
} from '../utils/format';

interface SessionsPageProps {
  state: SkillSwapState;
  activeMember: Member;
  onCancelBooking: (
    bookingId: string
  ) => ActionResult<{
    booking: Booking;
    refundAmount: number;
    policy: 'full' | 'partial';
  }>;
  onSubmitRating: (params: {
    bookingId: string;
    stars: number;
    comment: string;
  }) => ActionResult<{ booking: Booking }>;
  onNavigate: (page: AppPage) => void;
  onNotify: (toast: {
    type: 'success' | 'error' | 'info';
    title: string;
    description?: string;
  }) => void;
}

export function SessionsPage({
  state,
  activeMember,
  onCancelBooking,
  onSubmitRating,
  onNavigate,
  onNotify,
}: SessionsPageProps) {
  const [activeTab, setActiveTab] = useState<'Upcoming' | 'Completed' | 'Cancelled'>(
    'Upcoming'
  );
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [ratingDrafts, setRatingDrafts] = useState<
    Record<string, { stars: number; comment: string }>
  >({});

  const learnerBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.learnerId === activeMember.id)
      .sort((a, b) => a.startTime - b.startTime);
  }, [activeMember.id, state.bookings]);

  const statusMap: Record<'Upcoming' | 'Completed' | 'Cancelled', SessionStatus> = {
    Upcoming: 'Booked',
    Completed: 'Completed',
    Cancelled: 'Cancelled',
  };

  const tabCounts = useMemo(() => {
    return {
      Upcoming: learnerBookings.filter((b) => b.status === 'Booked').length,
      Completed: learnerBookings.filter((b) => b.status === 'Completed').length,
      Cancelled: learnerBookings.filter((b) => b.status === 'Cancelled').length,
    };
  }, [learnerBookings]);

  const filteredBookings = useMemo(() => {
    const targetStatus = statusMap[activeTab];
    const list = learnerBookings.filter((b) => b.status === targetStatus);
    if (activeTab === 'Upcoming') {
      return list.sort((a, b) => a.startTime - b.startTime);
    }
    return list.sort((a, b) => b.startTime - a.startTime);
  }, [activeTab, learnerBookings]);

  const calendarDays = useMemo(() => {
    const days: { dateKey: string; label: string; sessions: Booking[] }[] = [];
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    const upcomingAll = state.bookings
      .filter(
        (b) =>
          b.status === 'Booked' &&
          (b.learnerId === activeMember.id || b.mentorId === activeMember.id)
      )
      .sort((a, b) => a.startTime - b.startTime);

    for (let i = 0; i < 7; i++) {
      const dayDate = new Date(startOfToday.getTime() + i * 24 * 60 * 60 * 1000);
      const nextDayDate = new Date(dayDate.getTime() + 24 * 60 * 60 * 1000);
      const daySessions = upcomingAll.filter(
        (b) =>
          b.startTime >= dayDate.getTime() && b.startTime < nextDayDate.getTime()
      );
      const label =
        i === 0
          ? `Today · ${formatShortDate(dayDate.getTime())}`
          : i === 1
          ? `Tomorrow · ${formatShortDate(dayDate.getTime())}`
          : formatShortDate(dayDate.getTime());

      days.push({
        dateKey: dayDate.toISOString(),
        label,
        sessions: daySessions,
      });
    }
    return days;
  }, [activeMember.id, state.bookings]);

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    const res = onCancelBooking(cancelTarget.id);
    if (!res.ok) {
      onNotify({
        type: 'error',
        title: 'Cancellation failed',
        description: res.error,
      });
      return;
    }
    onNotify({
      type: 'success',
      title: 'Session cancelled',
      description: `Refunded ${res.data.refundAmount} ${
        res.data.refundAmount === 1 ? 'credit' : 'credits'
      } (${res.data.policy === 'full' ? '100% policy' : '50% rounded down'}). Slot reopened.`,
    });
    setCancelTarget(null);
  };

  const handleRateSubmit = (bookingId: string) => {
    const draft = ratingDrafts[bookingId] ?? { stars: 5, comment: '' };
    const res = onSubmitRating({
      bookingId,
      stars: draft.stars,
      comment: draft.comment,
    });
    if (!res.ok) {
      onNotify({
        type: 'error',
        title: 'Could not submit rating',
        description: res.error,
      });
      return;
    }
    onNotify({
      type: 'success',
      title: 'Review submitted',
      description: 'The mentor skill offer rating has been updated.',
    });
  };

  const refundPreview = cancelTarget
    ? calculateCancellationRefund(cancelTarget.credits, cancelTarget.startTime)
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#28323C] dark:text-[#EDF1F5]">
            My Sessions
          </h1>
          <p className="mt-1 text-sm text-[#687580] dark:text-[#9CA8B4]">
            Track your booked learning sessions, review completed classes, or
            cancel with automatic refund rules.
          </p>
        </div>

        {/* List / Calendar Switcher */}
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#E9EEF2] dark:bg-[#202730] border border-[#DCE5EA] dark:border-[#29323D] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'list'
                ? 'bg-white dark:bg-[#191F26] text-[#28323C] dark:text-[#EDF1F5] shadow-xs'
                : 'text-[#687580] dark:text-[#9CA8B4] hover:text-[#28323C]'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>List View</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'calendar'
                ? 'bg-white dark:bg-[#191F26] text-[#28323C] dark:text-[#EDF1F5] shadow-xs'
                : 'text-[#687580] dark:text-[#9CA8B4] hover:text-[#28323C]'
            }`}
          >
            <CalendarIcon className="h-3.5 w-3.5" />
            <span>7-Day Calendar</span>
          </button>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <section className="rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] p-5 shadow-[0_1px_2px_rgba(40,50,60,0.03)]">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#28323C] dark:text-[#EDF1F5]">
                7-Day Upcoming Schedule
              </h2>
              <p className="text-xs text-[#687580] dark:text-[#9CA8B4]">
                Shows both booked learning sessions and scheduled mentor classes
                for {activeMember.name}.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
            {calendarDays.map((day, idx) => (
              <div
                key={day.dateKey}
                className={`rounded-lg border p-3 min-h-[150px] flex flex-col ${
                  idx % 2 === 0
                    ? 'border-[#DCE5EA] dark:border-[#29323D] bg-[#E9EEF2]/60 dark:bg-[#202730]'
                    : 'border-[#E5E2DA] dark:border-[#29323D] bg-[#F7F4EB]/60 dark:bg-[#151A20]'
                }`}
              >
                <p className="text-xs font-semibold text-[#28323C] dark:text-[#EDF1F5] pb-2 border-b border-[#E5E2DA] dark:border-[#29323D]">
                  {day.label}
                </p>
                <div className="mt-2.5 space-y-2 flex-1">
                  {day.sessions.length === 0 ? (
                    <p className="text-[11px] text-[#687580]/80 dark:text-[#9CA8B4]/70">
                      No sessions
                    </p>
                  ) : (
                    day.sessions.map((session) => {
                      const isTeaching = session.mentorId === activeMember.id;
                      const peer = state.members.find(
                        (m) =>
                          m.id ===
                          (isTeaching ? session.learnerId : session.mentorId)
                      );
                      return (
                        <div
                          key={session.id}
                          className={`rounded-md border p-2 text-xs ${
                            isTeaching
                              ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/80 dark:bg-emerald-950/30'
                              : 'border-[#DCE5EA] dark:border-[#374656] bg-white dark:bg-[#191F26]'
                          }`}
                        >
                          <p className="font-mono text-[11px] font-semibold text-[#526B82] dark:text-[#A3BFD6] tabular-nums">
                            {formatTime(session.startTime)}
                          </p>
                          <p className="font-medium text-[#28323C] dark:text-[#EDF1F5] line-clamp-2 mt-0.5">
                            {session.skillTitle}
                          </p>
                          <p className="text-[11px] text-[#687580] dark:text-[#9CA8B4] mt-1 truncate">
                            {isTeaching ? 'Teaching' : 'With'}{' '}
                            {peer?.name ?? 'Member'}
                          </p>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <>
          {/* Status Tabs */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#E9EEF2] dark:bg-[#202730] border border-[#DCE5EA] dark:border-[#29323D] w-fit">
            {(['Upcoming', 'Completed', 'Cancelled'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === tab
                    ? 'bg-white dark:bg-[#191F26] text-[#28323C] dark:text-[#EDF1F5] shadow-xs'
                    : 'text-[#687580] dark:text-[#9CA8B4] hover:text-[#28323C] dark:hover:text-[#EDF1F5]'
                }`}
              >
                {tab}{' '}
                <span className="ml-1 font-mono text-xs text-[#687580] dark:text-[#9CA8B4] tabular-nums">
                  {tabCounts[tab]}
                </span>
              </button>
            ))}
          </div>

          {/* Session Cards — Subtle Alternating Surfaces */}
          {filteredBookings.length === 0 ? (
            <div className="rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] py-14 px-6 text-center">
              <CalendarClock className="h-8 w-8 text-[#687580]/50 dark:text-[#9CA8B4]/50 mx-auto" />
              <h2 className="mt-3 font-display text-base font-semibold text-[#28323C] dark:text-[#EDF1F5]">
                No {activeTab.toLowerCase()} sessions
              </h2>
              <p className="mt-1 text-sm text-[#687580] dark:text-[#9CA8B4] max-w-md mx-auto">
                {activeTab === 'Upcoming'
                  ? 'Book a session from the marketplace to start learning a new skill.'
                  : activeTab === 'Completed'
                  ? 'Once a mentor marks your session completed, it appears here for rating.'
                  : 'Cancelled bookings and refund records will show up here.'}
              </p>
              {activeTab === 'Upcoming' && (
                <button
                  type="button"
                  onClick={() => onNavigate('marketplace')}
                  className="mt-4 px-4 py-2 rounded-lg bg-[#526B82] hover:bg-[#43596D] text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  Explore Marketplace
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredBookings.map((booking, idx) => {
                const mentor = state.members.find(
                  (m) => m.id === booking.mentorId
                );
                const learner = state.members.find(
                  (m) => m.id === booking.learnerId
                );
                const draft = ratingDrafts[booking.id] ?? {
                  stars: 5,
                  comment: '',
                };

                const statusBadge =
                  booking.status === 'Booked'
                    ? 'bg-[#E9EEF2] text-[#526B82] border-[#DCE5EA] dark:bg-[#202730] dark:text-[#A3BFD6] dark:border-[#2E3947]'
                    : booking.status === 'Completed'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/60'
                    : 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/60';

                return (
                  <article
                    key={booking.id}
                    className={`rounded-xl border p-5 transition-colors ${
                      idx % 2 === 1
                        ? 'border-[#DCE5EA] dark:border-[#29323D] bg-[#E9EEF2]/45 dark:bg-[#1B222A]'
                        : 'border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26]'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#687580] dark:text-[#9CA8B4]">
                          <span className="font-mono font-semibold text-[#28323C] dark:text-[#EDF1F5]">
                            {booking.id}
                          </span>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${statusBadge}`}
                          >
                            {booking.status}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{booking.category}</span>
                        </div>

                        <h3 className="font-display text-base font-semibold text-[#28323C] dark:text-[#EDF1F5]">
                          {booking.skillTitle}
                        </h3>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#687580] dark:text-[#9CA8B4]">
                          <span>
                            Mentor:{' '}
                            <strong className="font-medium text-[#28323C] dark:text-[#EDF1F5]">
                              {mentor?.name ?? 'Mentor'}
                            </strong>
                          </span>
                          <span>
                            Learner:{' '}
                            <strong className="font-medium text-[#28323C] dark:text-[#EDF1F5]">
                              {learner?.name ?? 'Learner'}
                            </strong>
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <CalendarIcon className="h-3.5 w-3.5 text-[#526B82] dark:text-[#8DA9C4]" />
                            {formatShortDate(booking.startTime)}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums">
                            <Clock className="h-3.5 w-3.5 text-[#687580]" />
                            {formatTimeRange(booking.startTime, booking.endTime)}{' '}
                            ({booking.duration}m)
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between lg:justify-end gap-4 shrink-0">
                        <div className="text-left lg:text-right">
                          <p className="font-mono text-sm font-semibold text-[#28323C] dark:text-[#EDF1F5] tabular-nums">
                            {booking.credits}{' '}
                            {booking.credits === 1 ? 'credit' : 'credits'}
                          </p>
                          {booking.status === 'Booked' && (
                            <p className="text-xs text-[#687580] dark:text-[#9CA8B4] tabular-nums">
                              Starts {formatRelativeTimeUntil(booking.startTime)}
                            </p>
                          )}
                          {booking.status === 'Cancelled' &&
                            booking.refundAmount !== undefined && (
                              <p className="text-xs text-amber-700 dark:text-amber-400 font-mono tabular-nums">
                                Refunded +{booking.refundAmount} cr
                              </p>
                            )}
                        </div>

                        {booking.status === 'Booked' && (
                          <button
                            type="button"
                            onClick={() => setCancelTarget(booking)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 dark:border-rose-900/70 bg-white dark:bg-[#191F26] text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <XCircle className="h-4 w-4" />
                            <span>Cancel Session</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Rating & Review Section for Completed Sessions */}
                    {booking.status === 'Completed' && (
                      <div className="mt-4 pt-4 border-t border-[#E5E2DA] dark:border-[#29323D]">
                        {booking.rating ? (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                              <span className="text-xs font-medium text-[#28323C] dark:text-[#EDF1F5]">
                                Your rating:
                              </span>
                              <div className="flex items-center gap-0.5">
                                {[1, 2, 3, 4, 5].map((n) => (
                                  <Star
                                    key={n}
                                    className={`h-3.5 w-3.5 ${
                                      n <= booking.rating!.stars
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-[#DCE5EA] dark:text-[#37424F]'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="font-mono text-xs font-semibold text-[#28323C] dark:text-[#EDF1F5] tabular-nums">
                                {booking.rating.stars}/5
                              </span>
                            </div>
                            {booking.rating.comment && (
                              <p className="text-xs text-[#687580] dark:text-[#9CA8B4] italic">
                                &ldquo;{booking.rating.comment}&rdquo;
                              </p>
                            )}
                          </div>
                        ) : (
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <span className="text-xs font-medium text-[#28323C] dark:text-[#EDF1F5]">
                                Rate mentor:
                              </span>
                              <div
                                className="flex items-center gap-1"
                                role="group"
                                aria-label="Star rating"
                              >
                                {[1, 2, 3, 4, 5].map((starValue) => (
                                  <button
                                    key={starValue}
                                    type="button"
                                    onClick={() =>
                                      setRatingDrafts((prev) => ({
                                        ...prev,
                                        [booking.id]: {
                                          ...draft,
                                          stars: starValue,
                                        },
                                      }))
                                    }
                                    className="p-1 rounded hover:bg-[#E8EDF1] dark:hover:bg-[#242C36] cursor-pointer"
                                    aria-label={`Rate ${starValue} out of 5 stars`}
                                  >
                                    <Star
                                      className={`h-4 w-4 ${
                                        starValue <= draft.stars
                                          ? 'fill-amber-400 text-amber-400'
                                          : 'text-[#DCE5EA] dark:text-[#37424F]'
                                      }`}
                                    />
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="flex flex-1 max-w-md items-center gap-2">
                              <input
                                type="text"
                                value={draft.comment}
                                onChange={(e) =>
                                  setRatingDrafts((prev) => ({
                                    ...prev,
                                    [booking.id]: {
                                      ...draft,
                                      comment: e.target.value,
                                    },
                                  }))
                                }
                                placeholder="Optional review note..."
                                className="flex-1 rounded-lg border border-[#E5E2DA] dark:border-[#29323D] bg-[#F7F4EB]/55 dark:bg-[#151A20] px-3 py-1.5 text-xs text-[#28323C] dark:text-[#EDF1F5] placeholder:text-[#687580]/80"
                              />
                              <button
                                type="button"
                                onClick={() => handleRateSubmit(booking.id)}
                                className="px-3 py-1.5 rounded-lg bg-[#526B82] hover:bg-[#43596D] text-white text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
                              >
                                Submit Rating
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Cancellation Confirmation Modal */}
      {cancelTarget && refundPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#28323C]/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-modal-title"
        >
          <div className="w-full max-w-md rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-5 w-5 text-amber-700 dark:text-amber-400 shrink-0" />
                <h2
                  id="cancel-modal-title"
                  className="font-display text-lg font-semibold text-[#28323C] dark:text-[#EDF1F5]"
                >
                  Confirm Cancellation
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="p-1 rounded-lg text-[#687580] hover:bg-[#E8EDF1] dark:hover:bg-[#242C36]"
                aria-label="Close cancellation dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm text-[#687580] dark:text-[#9CA8B4]">
              Are you sure you want to cancel{' '}
              <strong className="text-[#28323C] dark:text-[#EDF1F5]">
                {cancelTarget.skillTitle}
              </strong>{' '}
              ({cancelTarget.id})?
            </p>

            <div className="mt-4 rounded-xl border border-[#DCE5EA] dark:border-[#29323D] bg-[#E9EEF2]/75 dark:bg-[#202730] p-4 space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#687580] dark:text-[#9CA8B4]">
                  Original Cost
                </span>
                <span className="font-mono font-medium text-[#28323C] dark:text-[#EDF1F5] tabular-nums">
                  {cancelTarget.credits} credits
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#687580] dark:text-[#9CA8B4]">
                  Refund Rule
                </span>
                <span className="text-xs font-medium text-[#28323C] dark:text-[#EDF1F5]">
                  {refundPreview.policy === 'full'
                    ? '≥ 2h before start (100%)'
                    : '< 2h before start (50% rounded down)'}
                </span>
              </div>
              <div className="pt-2 border-t border-[#DCE5EA] dark:border-[#29323D] flex items-center justify-between font-semibold">
                <span className="text-[#28323C] dark:text-[#EDF1F5]">
                  Refund Amount
                </span>
                <span className="font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
                  +{refundPreview.refund}{' '}
                  {refundPreview.refund === 1 ? 'credit' : 'credits'}
                </span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded-lg border border-[#E5E2DA] dark:border-[#29323D] text-sm font-medium text-[#28323C] dark:text-[#EDF1F5] hover:bg-[#E8EDF1] dark:hover:bg-[#242C36]"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-sm font-medium cursor-pointer"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
