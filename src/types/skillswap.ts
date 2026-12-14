export const CATEGORIES = [
  'Programming',
  'Web Development',
  'Design',
  'Mathematics',
  'Languages',
  'Music',
  'Photography',
  'Communication',
  'Business',
  'Productivity',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const;
export type SkillLevel = (typeof SKILL_LEVELS)[number];

export type SessionDuration = 30 | 60;

export type SessionStatus = 'Booked' | 'Completed' | 'Cancelled';

export type TransactionType = 'Booking' | 'Refund' | 'Earning';

export type SortOption = 'recommended' | 'cost_asc' | 'cost_desc' | 'rating_desc';

export type AppPage = 'dashboard' | 'marketplace' | 'wallet' | 'sessions' | 'mentor';

export interface Member {
  id: string;
  name: string;
  initials: string;
  department: string;
  bio: string;
  avatarTone: string;
  startingCredits: number;
}

export interface TimeSlot {
  id: string;
  offerId: string;
  startTime: number; // Epoch ms
  endTime: number; // Epoch ms
  bookedByBookingId: string | null;
}

export interface SkillOffer {
  id: string;
  mentorId: string;
  title: string;
  description: string;
  category: Category;
  level: SkillLevel;
  duration: SessionDuration;
  creditCost: number; // 1 to 5
  createdAt: number;
}

export interface SessionRating {
  stars: number; // 1 to 5
  comment: string;
  createdAt: number;
}

export interface Booking {
  id: string;
  offerId: string;
  slotId: string;
  mentorId: string;
  learnerId: string;
  skillTitle: string;
  category: Category;
  startTime: number;
  endTime: number;
  duration: SessionDuration;
  credits: number;
  status: SessionStatus;
  createdAt: number;
  completedAt?: number;
  cancelledAt?: number;
  refundAmount?: number;
  rating?: SessionRating;
}

export interface LedgerTransaction {
  id: string;
  memberId: string;
  type: TransactionType;
  amount: number; // Negative for Booking, Positive/Zero for Refund, Positive for Earning
  bookingId: string;
  description: string;
  createdAt: number;
}

export interface SkillSwapState {
  version: number;
  activeMemberId: string;
  members: Member[];
  offers: SkillOffer[];
  slots: TimeSlot[];
  bookings: Booking[];
  transactions: LedgerTransaction[];
  darkMode: boolean;
}

export interface WalletSummary {
  startingCredits: number;
  balance: number;
  totalEarned: number;
  totalSpent: number;
  totalRefunded: number;
  netLedger: number;
  isReconciled: boolean;
}

export interface OfferSummary {
  offer: SkillOffer;
  mentor: Member;
  availableSlots: TimeSlot[];
  availableCount: number;
  totalSlotCount: number;
  averageRating: number | null;
  reviewCount: number;
  isFullyBooked: boolean;
}

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };
