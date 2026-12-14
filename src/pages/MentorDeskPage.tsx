import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import { buildOfferSummary } from '../engine/skillswapEngine';
import {
  ActionResult,
  Booking,
  CATEGORIES,
  Category,
  Member,
  SKILL_LEVELS,
  SessionDuration,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
} from '../types/skillswap';
import {
  formatRelativeTimeUntil,
  formatShortDate,
  formatTimeRange,
  parseLocalDateAndTime,
  toLocalDateInputValue,
} from '../utils/format';

interface MentorDeskPageProps {
  state: SkillSwapState;
  activeMember: Member;
  onCreateOffer: (params: {
    title: string;
    description: string;
    category: Category;
    level: SkillLevel;
    duration: SessionDuration;
    creditCost: number;
    slotStarts: number[];
  }) => ActionResult<{ offer: SkillOffer; slots: TimeSlot[] }>;
  onCompleteBooking: (
    bookingId: string
  ) => ActionResult<{ booking: Booking; earnedCredits: number }>;
  onNotify: (toast: {
    type: 'success' | 'error' | 'info';
    title: string;
    description?: string;
  }) => void;
}

export function MentorDeskPage({
  state,
  activeMember,
  onCreateOffer,
  onCompleteBooking,
  onNotify,
}: MentorDeskPageProps) {
  const tomorrowDefault = useMemo(() => {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return toLocalDateInputValue(d);
  }, []);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category | ''>('');
  const [level, setLevel] = useState<SkillLevel | ''>('');
  const [duration, setDuration] = useState<SessionDuration>(60);
  const [creditCost, setCreditCost] = useState<number>(3);

  const [slotDate, setSlotDate] = useState<string>(tomorrowDefault);
  const [slotTime, setSlotTime] = useState<string>('14:00');
  const [pendingSlotStarts, setPendingSlotStarts] = useState<number[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const mentorBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.mentorId === activeMember.id)
      .sort((a, b) => a.startTime - b.startTime);
  }, [activeMember.id, state.bookings]);

  const myOffers = useMemo(() => {
    return state.offers
      .filter((o) => o.mentorId === activeMember.id)
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((o) => buildOfferSummary(o, state))
      .filter((s): s is NonNullable<typeof s> => s !== null);
  }, [activeMember.id, state]);

  const handleAddSlot = () => {
    setFormError(null);
    const ts = parseLocalDateAndTime(slotDate, slotTime);
    if (ts === null) {
      setFormError('Please enter a valid date and time for the slot.');
      return;
    }
    const now = Date.now();
    if (ts <= now) {
      setFormError('Time slots must be scheduled in the future.');
      return;
    }
    const durationMs = duration * 60 * 1000;
    const overlaps = pendingSlotStarts.some(
      (existing) => existing < ts + durationMs && ts < existing + durationMs
    );
    if (overlaps) {
      setFormError('This slot overlaps with another slot already added.');
      return;
    }
    setPendingSlotStarts((prev) => [...prev, ts].sort((a, b) => a - b));
  };

  const handleRemoveSlot = (ts: number) => {
    setPendingSlotStarts((prev) => prev.filter((item) => item !== ts));
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (title.trim().length < 3) {
      setFormError('Skill title must be at least 3 characters.');
      return;
    }
    if (!category) {
      setFormError('Please select a category.');
      return;
    }
    if (!level) {
      setFormError('Please select a skill level.');
      return;
    }
    if (pendingSlotStarts.length === 0) {
      setFormError('At least one valid future time slot is required.');
      return;
    }

    const res = onCreateOffer({
      title,
      description,
      category,
      level,
      duration,
      creditCost,
      slotStarts: pendingSlotStarts,
    });

    if (!res.ok) {
      setFormError(res.error);
      return;
    }

    onNotify({
      type: 'success',
      title: 'Skill offer published',
      description: `"${res.data.offer.title}" is now live in the marketplace with ${res.data.slots.length} open ${
        res.data.slots.length === 1 ? 'slot' : 'slots'
      }.`,
    });

    setTitle('');
    setDescription('');
    setCategory('');
    setLevel('');
    setDuration(60);
    setCreditCost(3);
    setPendingSlotStarts([]);
  };

  const handleCompleteClick = (booking: Booking) => {
    const res = onCompleteBooking(booking.id);
    if (!res.ok) {
      onNotify({
        type: 'error',
        title: 'Cannot complete session',
        description: res.error,
      });
      return;
    }
    onNotify({
      type: 'success',
      title: 'Session marked completed',
      description: `+${res.data.earnedCredits} ${
        res.data.earnedCredits === 1 ? 'credit' : 'credits'
      } added to ${activeMember.name}'s wallet.`,
    });
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#28323C] dark:text-[#EDF1F5]">
          Mentor Desk
        </h1>
        <p className="mt-1 text-sm text-[#687580] dark:text-[#9CA8B4]">
          Publish new skill offers, manage incoming learner bookings, and
          complete sessions to earn time credits.
        </p>
      </div>

      {/* Create Offer (White Form) + My Published Offers (Mist Surface) Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Create Offer Form */}
        <section className="lg:col-span-7 rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] p-6 shadow-[0_1px_2px_rgba(40,50,60,0.03)]">
          <div className="pb-4 border-b border-[#E5E2DA] dark:border-[#29323D]">
            <h2 className="font-display text-lg font-semibold text-[#28323C] dark:text-[#EDF1F5]">
              Create a Skill Offer
            </h2>
            <p className="mt-1 text-xs text-[#687580] dark:text-[#9CA8B4]">
              Credits are awarded after you complete a booked session—never at
              booking time.
            </p>
          </div>

          <form onSubmit={handleCreateSubmit} className="mt-5 space-y-5">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="offer-title"
                  className="block text-xs font-medium text-[#28323C] dark:text-[#EDF1F5] mb-1"
                >
                  Skill Title *
                </label>
                <input
                  id="offer-title"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="e.g. Introduction to SQL Query Optimization"
                  className="w-full rounded-lg border border-[#E5E2DA] dark:border-[#29323D] bg-[#F7F4EB]/55 dark:bg-[#151A20] px-3 py-2 text-sm text-[#28323C] dark:text-[#EDF1F5] placeholder:text-[#687580]/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B82]"
                />
              </div>

              <div>
                <label
                  htmlFor="offer-description"
                  className="block text-xs font-medium text-[#28323C] dark:text-[#EDF1F5] mb-1"
                >
                  Session Overview
                </label>
                <textarea
                  id="offer-description"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Briefly describe what the learner will walk away with..."
                  className="w-full rounded-lg border border-[#E5E2DA] dark:border-[#29323D] bg-[#F7F4EB]/55 dark:bg-[#151A20] px-3 py-2 text-sm text-[#28323C] dark:text-[#EDF1F5] placeholder:text-[#687580]/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B82]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#E5E2DA]/80 dark:border-[#29323D] space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="offer-category"
                    className="block text-xs font-medium text-[#28323C] dark:text-[#EDF1F5] mb-1"
                  >
                    Category *
                  </label>
                  <select
                    id="offer-category"
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value as Category | '');
                      setFormError(null);
                    }}
                    className="w-full rounded-lg border border-[#E5E2DA] dark:border-[#29323D] bg-[#F7F4EB]/55 dark:bg-[#151A20] px-3 py-2 text-sm text-[#28323C] dark:text-[#EDF1F5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B82]"
                  >
                    <option value="">Select category...</option>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="offer-level"
                    className="block text-xs font-medium text-[#28323C] dark:text-[#EDF1F5] mb-1"
                  >
                    Skill Level *
                  </label>
                  <select
                    id="offer-level"
                    value={level}
                    onChange={(e) => {
                      setLevel(e.target.value as SkillLevel | '');
                      setFormError(null);
                    }}
                    className="w-full rounded-lg border border-[#E5E2DA] dark:border-[#29323D] bg-[#F7F4EB]/55 dark:bg-[#151A20] px-3 py-2 text-sm text-[#28323C] dark:text-[#EDF1F5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B82]"
                  >
                    <option value="">Select level...</option>
                    {SKILL_LEVELS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="offer-duration"
                    className="block text-xs font-medium text-[#28323C] dark:text-[#EDF1F5] mb-1"
                  >
                    Session Duration *
                  </label>
                  <select
                    id="offer-duration"
                    value={duration}
                    onChange={(e) =>
                      setDuration(Number(e.target.value) as SessionDuration)
                    }
                    className="w-full rounded-lg border border-[#E5E2DA] dark:border-[#29323D] bg-[#F7F4EB]/55 dark:bg-[#151A20] px-3 py-2 text-sm text-[#28323C] dark:text-[#EDF1F5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B82]"
                  >
                    <option value={30}>30 minutes</option>
                    <option value={60}>60 minutes</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="offer-cost"
                    className="block text-xs font-medium text-[#28323C] dark:text-[#EDF1F5] mb-1"
                  >
                    Credit Cost (1–5 credits) *
                  </label>
                  <select
                    id="offer-cost"
                    value={creditCost}
                    onChange={(e) => setCreditCost(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#E5E2DA] dark:border-[#29323D] bg-[#F7F4EB]/55 dark:bg-[#151A20] px-3 py-2 text-sm text-[#28323C] dark:text-[#EDF1F5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B82]"
                  >
                    {[1, 2, 3, 4, 5].map((cost) => (
                      <option key={cost} value={cost}>
                        {cost} {cost === 1 ? 'credit' : 'credits'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Available Time Slots Builder */}
            <div className="pt-4 border-t border-[#E5E2DA]/80 dark:border-[#29323D]">
              <label className="block text-xs font-medium text-[#28323C] dark:text-[#EDF1F5] mb-2">
                Available Time Slots (at least 1 future slot required) *
              </label>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="date"
                  value={slotDate}
                  onChange={(e) => setSlotDate(e.target.value)}
                  aria-label="Slot date"
                  className="flex-1 rounded-lg border border-[#E5E2DA] dark:border-[#29323D] bg-[#F7F4EB]/55 dark:bg-[#151A20] px-3 py-2 text-sm text-[#28323C] dark:text-[#EDF1F5]"
                />
                <input
                  type="time"
                  value={slotTime}
                  onChange={(e) => setSlotTime(e.target.value)}
                  aria-label="Slot start time"
                  className="w-full sm:w-36 rounded-lg border border-[#E5E2DA] dark:border-[#29323D] bg-[#F7F4EB]/55 dark:bg-[#151A20] px-3 py-2 text-sm text-[#28323C] dark:text-[#EDF1F5]"
                />
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCE5EA] dark:border-[#29323D] bg-[#E9EEF2] dark:bg-[#202730] hover:bg-[#E8EDF1] dark:hover:bg-[#242C36] text-sm font-medium text-[#28323C] dark:text-[#EDF1F5] cursor-pointer whitespace-nowrap transition-colors"
                >
                  <Plus className="h-4 w-4 text-[#526B82] dark:text-[#8DA9C4]" />
                  <span>Add Slot</span>
                </button>
              </div>

              {pendingSlotStarts.length > 0 && (
                <div className="mt-3 space-y-1.5">
                  {pendingSlotStarts.map((ts) => (
                    <div
                      key={ts}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#DCE5EA] dark:border-[#29323D] bg-[#E9EEF2]/70 dark:bg-[#202730] px-3 py-2 text-xs"
                    >
                      <span className="font-mono text-[#28323C] dark:text-[#EDF1F5] tabular-nums">
                        {formatShortDate(ts)} ·{' '}
                        {formatTimeRange(ts, ts + duration * 60 * 1000)} (
                        {duration}m)
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(ts)}
                        className="p-1 rounded text-[#687580] hover:text-rose-700 dark:hover:text-rose-400"
                        aria-label="Remove slot"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-rose-200 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-sm text-rose-800 dark:text-rose-300"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#526B82] hover:bg-[#43596D] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                <CalendarPlus className="h-4 w-4" />
                <span>Publish Skill Offer</span>
              </button>
            </div>
          </form>
        </section>

        {/* My Published Offers (#E9EEF2 Soft Mist Panel) */}
        <section className="lg:col-span-5 rounded-xl border border-[#DCE5EA] dark:border-[#29323D] bg-[#E9EEF2]/75 dark:bg-[#202730] p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-lg font-semibold text-[#28323C] dark:text-[#EDF1F5]">
              Your Published Offers
            </h2>
            <span className="font-mono text-xs text-[#526B82] dark:text-[#A3BFD6] bg-white dark:bg-[#191F26] border border-[#E5E2DA] dark:border-[#29323D] px-2 py-0.5 rounded-md tabular-nums">
              {myOffers.length} total
            </span>
          </div>

          {myOffers.length === 0 ? (
            <div className="rounded-lg bg-white dark:bg-[#191F26] border border-[#E5E2DA] dark:border-[#29323D] py-10 px-4 text-center text-sm text-[#687580] dark:text-[#9CA8B4]">
              You haven&apos;t published any skill offers yet. Use the form on
              the left to list your first session.
            </div>
          ) : (
            <div className="space-y-3">
              {myOffers.map((summary) => (
                <div
                  key={summary.offer.id}
                  className="rounded-lg bg-white dark:bg-[#191F26] border border-[#E5E2DA] dark:border-[#29323D] p-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#28323C] dark:text-[#EDF1F5] truncate">
                        {summary.offer.title}
                      </p>
                      <p className="text-xs text-[#687580] dark:text-[#9CA8B4] mt-0.5">
                        {summary.offer.category} · {summary.offer.level} ·{' '}
                        {summary.offer.duration}m
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#526B82] dark:text-[#A3BFD6] shrink-0 tabular-nums">
                      {summary.offer.creditCost} cr
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between text-xs text-[#687580] dark:text-[#9CA8B4]">
                    <span
                      className={`font-medium tabular-nums ${
                        summary.isFullyBooked
                          ? 'text-rose-700 dark:text-rose-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {summary.isFullyBooked
                        ? 'Fully Booked'
                        : `${summary.availableCount} open slots`}
                    </span>

                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Star
                        className={`h-3 w-3 ${
                          summary.averageRating !== null
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-[#DCE5EA] dark:text-[#37424F]'
                        }`}
                      />
                      {summary.averageRating !== null
                        ? `${summary.averageRating.toFixed(1)} (${summary.reviewCount})`
                        : 'No ratings'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Mentor Bookings Queue (Sorted by Start Time) */}
      <section className="rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] overflow-hidden shadow-[0_1px_2px_rgba(40,50,60,0.03)]">
        <div className="p-5 border-b border-[#E5E2DA] dark:border-[#29323D] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-[#28323C] dark:text-[#EDF1F5]">
              Received Bookings on Your Offers
            </h2>
            <p className="text-xs text-[#687580] dark:text-[#9CA8B4]">
              Sorted chronologically by session start time. Mark a Booked
              session Completed once it has started to receive credits.
            </p>
          </div>
          <span className="font-mono text-xs text-[#526B82] dark:text-[#A3BFD6] bg-[#E9EEF2] dark:bg-[#202730] border border-[#DCE5EA] dark:border-[#29323D] px-2.5 py-1 rounded-md tabular-nums">
            {mentorBookings.length}{' '}
            {mentorBookings.length === 1 ? 'booking' : 'bookings'}
          </span>
        </div>

        {mentorBookings.length === 0 ? (
          <div className="py-12 px-6 text-center text-sm text-[#687580] dark:text-[#9CA8B4]">
            No learners have booked your skill offers yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E2DA] dark:border-[#29323D] bg-[#F7F4EB]/70 dark:bg-[#151A20] text-xs font-medium text-[#687580] dark:text-[#9CA8B4]">
                  <th className="py-3 px-4 whitespace-nowrap">Booking ID</th>
                  <th className="py-3 px-4 whitespace-nowrap">Learner</th>
                  <th className="py-3 px-4">Skill</th>
                  <th className="py-3 px-4 whitespace-nowrap">Date & Time</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">
                    Credits
                  </th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DA]/70 dark:divide-[#29323D] text-sm">
                {mentorBookings.map((booking) => {
                  const learner = state.members.find(
                    (m) => m.id === booking.learnerId
                  );
                  const hasStarted = Date.now() >= booking.startTime;
                  const statusColor =
                    booking.status === 'Booked'
                      ? 'text-[#526B82] dark:text-[#A3BFD6]'
                      : booking.status === 'Completed'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400';

                  return (
                    <tr
                      key={booking.id}
                      className="hover:bg-[#E8EDF1]/60 dark:hover:bg-[#242C36]/60 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-xs text-[#28323C] dark:text-[#EDF1F5] whitespace-nowrap">
                        {booking.id}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#28323C] dark:text-[#EDF1F5] whitespace-nowrap">
                        {learner?.name ?? 'Learner'}
                      </td>
                      <td className="py-3 px-4 text-[#28323C] dark:text-[#EDF1F5] min-w-[180px]">
                        {booking.skillTitle}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#687580] dark:text-[#9CA8B4] whitespace-nowrap tabular-nums">
                        <div>
                          {formatShortDate(booking.startTime)} ·{' '}
                          {formatTimeRange(booking.startTime, booking.endTime)}
                        </div>
                        {booking.status === 'Booked' && (
                          <div className="text-[11px] text-[#687580]/80 dark:text-[#9CA8B4]/80">
                            {hasStarted
                              ? `Started ${formatRelativeTimeUntil(
                                  booking.startTime
                                )}`
                              : `Starts ${formatRelativeTimeUntil(
                                  booking.startTime
                                )}`}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-sm font-semibold text-[#28323C] dark:text-[#EDF1F5] whitespace-nowrap tabular-nums">
                        {booking.credits} cr
                      </td>
                      <td
                        className={`py-3 px-4 text-xs font-semibold whitespace-nowrap ${statusColor}`}
                      >
                        {booking.status}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {booking.status === 'Booked' ? (
                          <button
                            type="button"
                            onClick={() => handleCompleteClick(booking)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                              hasStarted
                                ? 'bg-[#526B82] hover:bg-[#43596D] text-white'
                                : 'border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] text-[#687580] dark:text-[#9CA8B4] hover:bg-[#E8EDF1] dark:hover:bg-[#242C36]'
                            }`}
                          >
                            {hasStarted ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <Clock className="h-3.5 w-3.5 text-[#687580]" />
                            )}
                            <span>Mark Completed</span>
                          </button>
                        ) : booking.status === 'Completed' ? (
                          <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
                            Credited +{booking.credits}
                          </span>
                        ) : (
                          <span className="text-xs text-[#687580] dark:text-[#9CA8B4]">
                            Cancelled
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
