import {
  ActionResult,
  Booking,
  CATEGORIES,
  Category,
  LedgerTransaction,
  Member,
  OfferSummary,
  SKILL_LEVELS,
  SessionDuration,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
  SortOption,
  TimeSlot,
  WalletSummary,
} from '../types/skillswap';

export const STARTING_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

export function generateId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  const timePart = Date.now().toString(36).slice(-4).toUpperCase();
  return `${prefix}-${timePart}${randomPart}`;
}

export function calculateWalletSummary(
  memberId: string,
  transactions: LedgerTransaction[],
  startingCredits = STARTING_CREDITS
): WalletSummary {
  const memberTxns = transactions.filter((t) => t.memberId === memberId);
  let totalEarned = 0;
  let totalSpent = 0;
  let totalRefunded = 0;
  let netLedger = 0;

  for (const txn of memberTxns) {
    netLedger += txn.amount;
    if (txn.type === 'Earning') {
      totalEarned += txn.amount;
    } else if (txn.type === 'Booking') {
      totalSpent += Math.abs(txn.amount);
    } else if (txn.type === 'Refund') {
      totalRefunded += txn.amount;
    }
  }

  const balance = startingCredits + netLedger;
  return {
    startingCredits,
    balance,
    totalEarned,
    totalSpent,
    totalRefunded,
    netLedger,
    isReconciled: balance === startingCredits + netLedger && balance >= 0,
  };
}

export function getOfferRatings(
  offerId: string,
  bookings: Booking[]
): { averageRating: number | null; reviewCount: number } {
  const rated = bookings.filter(
    (b) => b.offerId === offerId && b.status === 'Completed' && b.rating
  );
  if (rated.length === 0) {
    return { averageRating: null, reviewCount: 0 };
  }
  const sum = rated.reduce((acc, b) => acc + (b.rating?.stars ?? 0), 0);
  return {
    averageRating: Math.round((sum / rated.length) * 10) / 10,
    reviewCount: rated.length,
  };
}

export function getAvailableSlotsForOffer(
  offerId: string,
  slots: TimeSlot[],
  now = Date.now()
): TimeSlot[] {
  return slots
    .filter(
      (s) =>
        s.offerId === offerId &&
        s.bookedByBookingId === null &&
        s.startTime > now
    )
    .sort((a, b) => a.startTime - b.startTime);
}

export function buildOfferSummary(
  offer: SkillOffer,
  state: SkillSwapState,
  now = Date.now()
): OfferSummary | null {
  const mentor = state.members.find((m) => m.id === offer.mentorId);
  if (!mentor) return null;

  const offerSlots = state.slots.filter((s) => s.offerId === offer.id);
  const availableSlots = getAvailableSlotsForOffer(offer.id, state.slots, now);
  const { averageRating, reviewCount } = getOfferRatings(offer.id, state.bookings);

  return {
    offer,
    mentor,
    availableSlots,
    availableCount: availableSlots.length,
    totalSlotCount: offerSlots.length,
    averageRating,
    reviewCount,
    isFullyBooked: availableSlots.length === 0,
  };
}

export function filterAndSortOffers(
  state: SkillSwapState,
  filters: {
    search: string;
    category: Category | 'All';
    level: SkillLevel | 'All';
    sort: SortOption;
  },
  now = Date.now()
): OfferSummary[] {
  const query = filters.search.trim().toLowerCase();

  const summaries = state.offers
    .map((offer) => buildOfferSummary(offer, state, now))
    .filter((item): item is OfferSummary => item !== null)
    .filter((item) => {
      if (filters.category !== 'All' && item.offer.category !== filters.category) {
        return false;
      }
      if (filters.level !== 'All' && item.offer.level !== filters.level) {
        return false;
      }
      if (query.length > 0) {
        const matchesTitle = item.offer.title.toLowerCase().includes(query);
        const matchesMentor = item.mentor.name.toLowerCase().includes(query);
        const matchesCategory = item.offer.category.toLowerCase().includes(query);
        if (!matchesTitle && !matchesMentor && !matchesCategory) {
          return false;
        }
      }
      return true;
    });

  return summaries.sort((a, b) => {
    if (filters.sort === 'cost_asc') {
      return a.offer.creditCost - b.offer.creditCost || (b.averageRating ?? 0) - (a.averageRating ?? 0);
    }
    if (filters.sort === 'cost_desc') {
      return b.offer.creditCost - a.offer.creditCost || (b.averageRating ?? 0) - (a.averageRating ?? 0);
    }
    if (filters.sort === 'rating_desc') {
      const rA = a.averageRating ?? -1;
      const rB = b.averageRating ?? -1;
      return rB - rA || b.reviewCount - a.reviewCount || a.offer.creditCost - b.offer.creditCost;
    }
    // Default / recommended: available offers first, then highest rated, then newest
    if (a.isFullyBooked !== b.isFullyBooked) {
      return a.isFullyBooked ? 1 : -1;
    }
    const rA = a.averageRating ?? 0;
    const rB = b.averageRating ?? 0;
    if (rB !== rA) return rB - rA;
    return b.offer.createdAt - a.offer.createdAt;
  });
}

export function validateBooking(
  state: SkillSwapState,
  params: { learnerId: string; offerId: string; slotId: string; now?: number }
): ActionResult<{ offer: SkillOffer; slot: TimeSlot; learner: Member; mentor: Member }> {
  const now = params.now ?? Date.now();
  const learner = state.members.find((m) => m.id === params.learnerId);
  if (!learner) {
    return { ok: false, error: 'Selected member account could not be found.' };
  }

  const offer = state.offers.find((o) => o.id === params.offerId);
  if (!offer) {
    return { ok: false, error: 'Skill offer could not be found.' };
  }

  const mentor = state.members.find((m) => m.id === offer.mentorId);
  if (!mentor) {
    return { ok: false, error: 'Offer mentor could not be found.' };
  }

  const slot = state.slots.find(
    (s) => s.id === params.slotId && s.offerId === offer.id
  );
  if (!slot) {
    return { ok: false, error: 'Selected time slot could not be found.' };
  }

  // 1. Self-booking check
  if (offer.mentorId === learner.id) {
    return { ok: false, error: 'You cannot book your own skill offer.' };
  }

  // 2. Slot already booked check
  const hasActiveSlotBooking = state.bookings.some(
    (b) => b.slotId === slot.id && b.status === 'Booked'
  );
  if (slot.bookedByBookingId !== null || hasActiveSlotBooking) {
    return { ok: false, error: 'This slot is no longer available.' };
  }

  // 3. Past slot check
  if (slot.startTime <= now) {
    return {
      ok: false,
      error: 'This time slot is in the past and cannot be booked.',
    };
  }

  // 4. Max 3 active bookings check
  const activeLearnerBookings = state.bookings.filter(
    (b) => b.learnerId === learner.id && b.status === 'Booked'
  );
  if (activeLearnerBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      error: `You can have a maximum of ${MAX_ACTIVE_BOOKINGS} active bookings.`,
    };
  }

  // 5. Overlapping time check (against any active Booked session the member participates in)
  const hasOverlap = state.bookings.some(
    (b) =>
      b.status === 'Booked' &&
      (b.learnerId === learner.id || b.mentorId === learner.id) &&
      b.startTime < slot.endTime &&
      slot.startTime < b.endTime
  );
  if (hasOverlap) {
    return {
      ok: false,
      error: 'You already have a session scheduled during this time.',
    };
  }

  // 6. Sufficient credits check
  const wallet = calculateWalletSummary(
    learner.id,
    state.transactions,
    learner.startingCredits
  );
  if (wallet.balance < offer.creditCost) {
    return {
      ok: false,
      error: `Insufficient credits. You need ${offer.creditCost} ${
        offer.creditCost === 1 ? 'credit' : 'credits'
      } but only have ${wallet.balance}.`,
    };
  }

  return { ok: true, data: { offer, slot, learner, mentor } };
}

export function bookSession(
  state: SkillSwapState,
  params: { learnerId: string; offerId: string; slotId: string; now?: number }
): ActionResult<{
  nextState: SkillSwapState;
  booking: Booking;
  transaction: LedgerTransaction;
  updatedBalance: number;
}> {
  const now = params.now ?? Date.now();
  const validation = validateBooking(state, { ...params, now });
  if (!validation.ok) {
    return validation;
  }

  const { offer, slot, learner, mentor } = validation.data;
  const bookingId = generateId('BK');
  const txnId = generateId('TXN');

  const booking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    mentorId: mentor.id,
    learnerId: learner.id,
    skillTitle: offer.title,
    category: offer.category,
    startTime: slot.startTime,
    endTime: slot.endTime,
    duration: offer.duration,
    credits: offer.creditCost,
    status: 'Booked',
    createdAt: now,
  };

  const transaction: LedgerTransaction = {
    id: txnId,
    memberId: learner.id,
    type: 'Booking',
    amount: -offer.creditCost,
    bookingId,
    description: `Booked "${offer.title}" with ${mentor.name}`,
    createdAt: now,
  };

  const nextTransactions = [transaction, ...state.transactions];
  const updatedBalance = calculateWalletSummary(
    learner.id,
    nextTransactions,
    learner.startingCredits
  ).balance;

  const nextState: SkillSwapState = {
    ...state,
    slots: state.slots.map((s) =>
      s.id === slot.id ? { ...s, bookedByBookingId: bookingId } : s
    ),
    bookings: [booking, ...state.bookings],
    transactions: nextTransactions,
  };

  return {
    ok: true,
    data: {
      nextState,
      booking,
      transaction,
      updatedBalance,
    },
  };
}

export function calculateCancellationRefund(
  credits: number,
  startTime: number,
  now = Date.now()
): { refund: number; policy: 'full' | 'partial'; percentage: 100 | 50 } {
  const timeRemaining = startTime - now;
  if (timeRemaining >= TWO_HOURS_MS) {
    return {
      refund: credits,
      policy: 'full',
      percentage: 100,
    };
  }
  return {
    refund: Math.floor(credits * 0.5),
    policy: 'partial',
    percentage: 50,
  };
}

export function cancelBooking(
  state: SkillSwapState,
  params: { bookingId: string; actorId: string; now?: number }
): ActionResult<{
  nextState: SkillSwapState;
  booking: Booking;
  refundAmount: number;
  policy: 'full' | 'partial';
}> {
  const now = params.now ?? Date.now();
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record could not be found.' };
  }

  if (booking.learnerId !== params.actorId) {
    return { ok: false, error: 'Only the learner who booked this session can cancel it.' };
  }

  if (booking.status === 'Completed') {
    return { ok: false, error: 'Completed sessions cannot be cancelled.' };
  }

  if (booking.status === 'Cancelled') {
    return { ok: false, error: 'This session has already been cancelled.' };
  }

  // Guard against duplicate refund transaction
  const alreadyRefunded = state.transactions.some(
    (t) => t.bookingId === booking.id && t.type === 'Refund'
  );
  if (alreadyRefunded) {
    return { ok: false, error: 'A refund has already been issued for this booking.' };
  }

  const { refund, policy } = calculateCancellationRefund(
    booking.credits,
    booking.startTime,
    now
  );

  const updatedBooking: Booking = {
    ...booking,
    status: 'Cancelled',
    cancelledAt: now,
    refundAmount: refund,
  };

  const refundTxn: LedgerTransaction = {
    id: generateId('TXN'),
    memberId: booking.learnerId,
    type: 'Refund',
    amount: refund,
    bookingId: booking.id,
    description:
      policy === 'full'
        ? `Full refund (100%) for cancelling "${booking.skillTitle}"`
        : `Partial refund (50% rounded down) for cancelling "${booking.skillTitle}" < 2h before start`,
    createdAt: now,
  };

  const nextState: SkillSwapState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id === booking.id ? updatedBooking : b
    ),
    slots: state.slots.map((s) =>
      s.id === booking.slotId && s.bookedByBookingId === booking.id
        ? { ...s, bookedByBookingId: null }
        : s
    ),
    transactions: [refundTxn, ...state.transactions],
  };

  return {
    ok: true,
    data: {
      nextState,
      booking: updatedBooking,
      refundAmount: refund,
      policy,
    },
  };
}

export function completeBooking(
  state: SkillSwapState,
  params: { bookingId: string; mentorId: string; now?: number }
): ActionResult<{
  nextState: SkillSwapState;
  booking: Booking;
  earnedCredits: number;
}> {
  const now = params.now ?? Date.now();
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Session booking could not be found.' };
  }

  if (booking.mentorId !== params.mentorId) {
    return { ok: false, error: 'Only the mentor of this offer can mark it completed.' };
  }

  if (booking.status === 'Cancelled') {
    return { ok: false, error: 'Cancelled sessions cannot be marked as completed.' };
  }

  if (booking.status === 'Completed') {
    return { ok: false, error: 'This session has already been marked as completed.' };
  }

  if (now < booking.startTime) {
    return {
      ok: false,
      error: 'You cannot mark a session as completed before its scheduled start time.',
    };
  }

  // Prevent duplicate earning transactions
  const alreadyEarned = state.transactions.some(
    (t) => t.bookingId === booking.id && t.type === 'Earning'
  );
  if (alreadyEarned) {
    return { ok: false, error: 'Credits for this session have already been awarded.' };
  }

  const learner = state.members.find((m) => m.id === booking.learnerId);

  const updatedBooking: Booking = {
    ...booking,
    status: 'Completed',
    completedAt: now,
  };

  const earningTxn: LedgerTransaction = {
    id: generateId('TXN'),
    memberId: booking.mentorId,
    type: 'Earning',
    amount: booking.credits,
    bookingId: booking.id,
    description: `Earned from teaching "${booking.skillTitle}" to ${
      learner?.name ?? 'learner'
    }`,
    createdAt: now,
  };

  const nextState: SkillSwapState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id === booking.id ? updatedBooking : b
    ),
    transactions: [earningTxn, ...state.transactions],
  };

  return {
    ok: true,
    data: {
      nextState,
      booking: updatedBooking,
      earnedCredits: booking.credits,
    },
  };
}

export function submitSessionRating(
  state: SkillSwapState,
  params: {
    bookingId: string;
    learnerId: string;
    stars: number;
    comment: string;
    now?: number;
  }
): ActionResult<{ nextState: SkillSwapState; booking: Booking }> {
  const now = params.now ?? Date.now();
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Session booking could not be found.' };
  }

  if (booking.learnerId !== params.learnerId) {
    return { ok: false, error: 'Only the learner can rate this session.' };
  }

  if (booking.status !== 'Completed') {
    return { ok: false, error: 'You can only rate a completed session.' };
  }

  if (booking.rating) {
    return { ok: false, error: 'You have already rated this session.' };
  }

  if (!Number.isInteger(params.stars) || params.stars < 1 || params.stars > 5) {
    return { ok: false, error: 'Rating must be between 1 and 5 stars.' };
  }

  const updatedBooking: Booking = {
    ...booking,
    rating: {
      stars: params.stars,
      comment: params.comment.trim(),
      createdAt: now,
    },
  };

  const nextState: SkillSwapState = {
    ...state,
    bookings: state.bookings.map((b) =>
      b.id === booking.id ? updatedBooking : b
    ),
  };

  return {
    ok: true,
    data: {
      nextState,
      booking: updatedBooking,
    },
  };
}

export function createSkillOffer(
  state: SkillSwapState,
  params: {
    mentorId: string;
    title: string;
    description: string;
    category: Category;
    level: SkillLevel;
    duration: SessionDuration;
    creditCost: number;
    slotStarts: number[];
    now?: number;
  }
): ActionResult<{
  nextState: SkillSwapState;
  offer: SkillOffer;
  slots: TimeSlot[];
}> {
  const now = params.now ?? Date.now();
  const title = params.title.trim();
  const description = params.description.trim();

  if (title.length < 3) {
    return { ok: false, error: 'Skill title must be at least 3 characters.' };
  }

  if (!CATEGORIES.includes(params.category)) {
    return { ok: false, error: 'Please select a valid category.' };
  }

  if (!SKILL_LEVELS.includes(params.level)) {
    return { ok: false, error: 'Please select a valid skill level.' };
  }

  if (params.duration !== 30 && params.duration !== 60) {
    return { ok: false, error: 'Session duration must be 30 or 60 minutes.' };
  }

  if (
    !Number.isInteger(params.creditCost) ||
    params.creditCost < 1 ||
    params.creditCost > 5
  ) {
    return { ok: false, error: 'Credit cost must be a whole number between 1 and 5.' };
  }

  if (!params.slotStarts || params.slotStarts.length === 0) {
    return { ok: false, error: 'At least one future time slot is required.' };
  }

  const durationMs = params.duration * 60 * 1000;
  const sortedStarts = [...params.slotStarts].sort((a, b) => a - b);

  for (let i = 0; i < sortedStarts.length; i++) {
    const start = sortedStarts[i];
    if (!Number.isFinite(start) || start <= now) {
      return { ok: false, error: 'All time slots must be in the future.' };
    }
    if (i > 0) {
      const prevEnd = sortedStarts[i - 1] + durationMs;
      if (start < prevEnd) {
        return {
          ok: false,
          error: 'Time slots within the same offer cannot overlap.',
        };
      }
    }
  }

  const offerId = generateId('OFF');
  const offer: SkillOffer = {
    id: offerId,
    mentorId: params.mentorId,
    title,
    description:
      description ||
      `Focused ${params.duration}-minute ${params.level.toLowerCase()} session on ${title}.`,
    category: params.category,
    level: params.level,
    duration: params.duration,
    creditCost: params.creditCost,
    createdAt: now,
  };

  const newSlots: TimeSlot[] = sortedStarts.map((start) => ({
    id: generateId('SLT'),
    offerId,
    startTime: start,
    endTime: start + durationMs,
    bookedByBookingId: null,
  }));

  const nextState: SkillSwapState = {
    ...state,
    offers: [offer, ...state.offers],
    slots: [...state.slots, ...newSlots],
  };

  return {
    ok: true,
    data: {
      nextState,
      offer,
      slots: newSlots,
    },
  };
}

export function getPersonalizedRecommendations(
  state: SkillSwapState,
  memberId: string,
  limit = 3,
  now = Date.now()
): OfferSummary[] {
  const memberBookings = state.bookings.filter((b) => b.learnerId === memberId);
  const categoryCounts = new Map<Category, number>();
  for (const b of memberBookings) {
    categoryCounts.set(b.category, (categoryCounts.get(b.category) ?? 0) + 1);
  }

  const candidates = state.offers
    .filter((o) => o.mentorId !== memberId)
    .map((o) => buildOfferSummary(o, state, now))
    .filter((s): s is OfferSummary => s !== null && !s.isFullyBooked);

  return candidates
    .sort((a, b) => {
      const catScoreA = categoryCounts.get(a.offer.category) ?? 0;
      const catScoreB = categoryCounts.get(b.offer.category) ?? 0;
      if (catScoreB !== catScoreA) return catScoreB - catScoreA;
      const ratingA = a.averageRating ?? 0;
      const ratingB = b.averageRating ?? 0;
      if (ratingB !== ratingA) return ratingB - ratingA;
      return b.availableCount - a.availableCount;
    })
    .slice(0, limit);
}

export interface MentorLeaderboardEntry {
  member: Member;
  completedSessions: number;
  creditsEarned: number;
  averageRating: number | null;
  reviewCount: number;
  offersCount: number;
}

export function getMentorLeaderboard(
  state: SkillSwapState
): MentorLeaderboardEntry[] {
  return state.members
    .map((member) => {
      const completed = state.bookings.filter(
        (b) => b.mentorId === member.id && b.status === 'Completed'
      );
      const rated = completed.filter((b) => b.rating);
      const avgRating =
        rated.length > 0
          ? Math.round(
              (rated.reduce((sum, b) => sum + (b.rating?.stars ?? 0), 0) /
                rated.length) *
                10
            ) / 10
          : null;
      const creditsEarned = state.transactions
        .filter((t) => t.memberId === member.id && t.type === 'Earning')
        .reduce((sum, t) => sum + t.amount, 0);
      const offersCount = state.offers.filter(
        (o) => o.mentorId === member.id
      ).length;

      return {
        member,
        completedSessions: completed.length,
        creditsEarned,
        averageRating: avgRating,
        reviewCount: rated.length,
        offersCount,
      };
    })
    .sort(
      (a, b) =>
        b.completedSessions - a.completedSessions ||
        (b.averageRating ?? 0) - (a.averageRating ?? 0) ||
        b.creditsEarned - a.creditsEarned
    );
}
