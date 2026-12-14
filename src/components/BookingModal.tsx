import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  X,
} from 'lucide-react';
import {
  ActionResult,
  Booking,
  Member,
  OfferSummary,
  TimeSlot,
} from '../types/skillswap';
import {
  formatRelativeTimeUntil,
  formatShortDate,
  formatTimeRange,
} from '../utils/format';

interface BookingModalProps {
  summary: OfferSummary | null;
  activeMember: Member;
  currentBalance: number;
  onClose: () => void;
  onConfirmBooking: (params: {
    offerId: string;
    slotId: string;
  }) => ActionResult<{ booking: Booking; updatedBalance: number }>;
  onGoToSessions: () => void;
}

export function BookingModal({
  summary,
  activeMember,
  currentBalance,
  onClose,
  onConfirmBooking,
  onGoToSessions,
}: BookingModalProps) {
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<{
    booking: Booking;
    updatedBalance: number;
  } | null>(null);

  useEffect(() => {
    if (summary) {
      setSelectedSlotId(summary.availableSlots[0]?.id ?? '');
      setErrorMsg(null);
      setConfirmed(null);
      setIsSubmitting(false);
    }
  }, [summary]);

  if (!summary) return null;

  const { offer, mentor, availableSlots } = summary;
  const selectedSlot: TimeSlot | undefined = availableSlots.find(
    (s) => s.id === selectedSlotId
  );

  const handleConfirm = () => {
    if (!selectedSlot) {
      setErrorMsg('Please select an available time slot.');
      return;
    }
    if (isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg(null);

    const res = onConfirmBooking({
      offerId: offer.id,
      slotId: selectedSlot.id,
    });

    if (!res.ok) {
      setErrorMsg(res.error);
      setIsSubmitting(false);
      return;
    }

    setConfirmed(res.data);
    setIsSubmitting(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#28323C]/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5E2DA] dark:border-[#29323D] bg-[#F7F4EB]/60 dark:bg-[#151A20] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2
              id="booking-modal-title"
              className="font-display text-lg font-semibold text-[#28323C] dark:text-[#EDF1F5] truncate"
            >
              {confirmed ? 'Booking Confirmed' : 'Book Skill Session'}
            </h2>
            <p className="text-xs text-[#687580] dark:text-[#9CA8B4] truncate">
              {offer.category} · {offer.level} · {offer.duration} minutes
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#687580] hover:bg-[#E8EDF1] hover:text-[#28323C] dark:text-[#9CA8B4] dark:hover:bg-[#242C36]"
            aria-label="Close booking dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {confirmed ? (
            <div className="space-y-5">
              <div className="flex items-start gap-3 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-4">
                <CheckCircle2 className="h-5 w-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                    Your session is booked
                  </p>
                  <p className="text-xs text-emerald-800/80 dark:text-emerald-300 mt-0.5">
                    Credits were deducted from {activeMember.name}&apos;s wallet and
                    logged in the ledger.
                  </p>
                </div>
              </div>

              <dl className="divide-y divide-[#E5E2DA] dark:divide-[#29323D] rounded-xl border border-[#E5E2DA] dark:border-[#29323D] text-sm overflow-hidden">
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#687580] dark:text-[#9CA8B4]">Booking ID</dt>
                  <dd className="font-mono font-semibold text-[#28323C] dark:text-[#EDF1F5]">
                    {confirmed.booking.id}
                  </dd>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#687580] dark:text-[#9CA8B4]">Skill</dt>
                  <dd className="font-medium text-[#28323C] dark:text-[#EDF1F5] text-right">
                    {confirmed.booking.skillTitle}
                  </dd>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#687580] dark:text-[#9CA8B4]">Mentor</dt>
                  <dd className="font-medium text-[#28323C] dark:text-[#EDF1F5]">
                    {mentor.name}
                  </dd>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#687580] dark:text-[#9CA8B4]">Date & Time</dt>
                  <dd className="font-medium text-[#28323C] dark:text-[#EDF1F5] text-right tabular-nums">
                    {formatShortDate(confirmed.booking.startTime)} ·{' '}
                    {formatTimeRange(
                      confirmed.booking.startTime,
                      confirmed.booking.endTime
                    )}
                  </dd>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#687580] dark:text-[#9CA8B4]">Duration</dt>
                  <dd className="text-[#28323C] dark:text-[#EDF1F5] tabular-nums">
                    {confirmed.booking.duration} minutes
                  </dd>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#687580] dark:text-[#9CA8B4]">
                    Credits Deducted
                  </dt>
                  <dd className="font-mono font-semibold text-rose-700 dark:text-rose-400 tabular-nums">
                    -{confirmed.booking.credits} credits
                  </dd>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-4 bg-[#E9EEF2] dark:bg-[#202730]">
                  <dt className="font-medium text-[#28323C] dark:text-[#EDF1F5]">
                    Updated Wallet Balance
                  </dt>
                  <dd className="font-mono font-semibold text-[#526B82] dark:text-[#A3BFD6] tabular-nums">
                    {confirmed.updatedBalance} credits
                  </dd>
                </div>
              </dl>

              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-[#E5E2DA] dark:border-[#29323D] text-sm font-medium text-[#28323C] dark:text-[#EDF1F5] hover:bg-[#E8EDF1] dark:hover:bg-[#242C36]"
                >
                  Continue Browsing
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoToSessions();
                  }}
                  className="px-4 py-2 rounded-lg bg-[#526B82] hover:bg-[#43596D] text-white text-sm font-medium"
                >
                  View in My Sessions
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Offer & Mentor Summary */}
              <div>
                <h3 className="font-display text-base font-semibold text-[#28323C] dark:text-[#EDF1F5]">
                  {offer.title}
                </h3>
                <p className="mt-1 text-sm text-[#687580] dark:text-[#9CA8B4]">
                  {offer.description}
                </p>
                <div className="mt-3 flex items-center gap-2.5 text-sm">
                  <div
                    className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-semibold ${mentor.avatarTone}`}
                  >
                    {mentor.initials}
                  </div>
                  <span className="font-medium text-[#28323C] dark:text-[#EDF1F5]">
                    {mentor.name}
                  </span>
                  <span className="text-[#687580]">·</span>
                  <span className="text-[#687580] dark:text-[#9CA8B4]">
                    {mentor.department}
                  </span>
                </div>
              </div>

              {/* Slot Picker */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#687580] dark:text-[#9CA8B4] mb-2">
                  Select an Available Time Slot (Next 7 Days)
                </label>

                {availableSlots.length === 0 ? (
                  <div className="rounded-xl border border-[#E5E2DA] dark:border-[#29323D] p-4 text-sm text-[#687580] dark:text-[#9CA8B4]">
                    No open slots remain for this offer.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {availableSlots.map((slot) => {
                      const isSelected = slot.id === selectedSlotId;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => {
                            setSelectedSlotId(slot.id);
                            setErrorMsg(null);
                          }}
                          className={`text-left rounded-lg border p-3 transition-colors cursor-pointer ${
                            isSelected
                              ? 'border-[#526B82] bg-[#E9EEF2] dark:border-[#7A97B2] dark:bg-[#202730]'
                              : 'border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#151A20] hover:bg-[#E8EDF1]/60 dark:hover:bg-[#242C36]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs text-[#687580] dark:text-[#9CA8B4]">
                            <span className="inline-flex items-center gap-1 font-medium text-[#28323C] dark:text-[#EDF1F5]">
                              <Calendar className="h-3.5 w-3.5 text-[#526B82] dark:text-[#8DA9C4]" />
                              {formatShortDate(slot.startTime)}
                            </span>
                            <span className="tabular-nums">
                              {formatRelativeTimeUntil(slot.startTime)}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center gap-1.5 text-sm font-mono font-medium text-[#28323C] dark:text-[#EDF1F5] tabular-nums">
                            <Clock className="h-3.5 w-3.5 text-[#687580]" />
                            {formatTimeRange(slot.startTime, slot.endTime)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Credit Breakdown */}
              <div className="rounded-xl border border-[#DCE5EA] dark:border-[#29323D] bg-[#E9EEF2]/75 dark:bg-[#202730] p-4 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#687580] dark:text-[#9CA8B4]">
                    Your Available Balance
                  </span>
                  <span className="font-mono font-medium text-[#28323C] dark:text-[#EDF1F5] tabular-nums">
                    {currentBalance} credits
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#687580] dark:text-[#9CA8B4]">
                    Session Cost
                  </span>
                  <span className="font-mono font-medium text-[#28323C] dark:text-[#EDF1F5] tabular-nums">
                    -{offer.creditCost}{' '}
                    {offer.creditCost === 1 ? 'credit' : 'credits'}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#DCE5EA] dark:border-[#29323D] flex items-center justify-between font-medium">
                  <span className="text-[#28323C] dark:text-[#EDF1F5]">
                    Balance After Booking
                  </span>
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      currentBalance - offer.creditCost < 0
                        ? 'text-rose-700 dark:text-rose-400'
                        : 'text-[#526B82] dark:text-[#A3BFD6]'
                    }`}
                  >
                    {currentBalance - offer.creditCost} credits
                  </span>
                </div>
              </div>

              {/* Error Banner */}
              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-rose-200 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-3 text-sm text-rose-800 dark:text-rose-300"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-[#E5E2DA] dark:border-[#29323D] text-sm font-medium text-[#28323C] dark:text-[#EDF1F5] hover:bg-[#E8EDF1] dark:hover:bg-[#242C36]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={availableSlots.length === 0 || isSubmitting}
                  onClick={handleConfirm}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#526B82] hover:bg-[#43596D] disabled:bg-[#E9EEF2] disabled:text-[#687580] dark:disabled:bg-[#202730] dark:disabled:text-[#687580] text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  <Coins className="h-4 w-4" />
                  <span>
                    {isSubmitting
                      ? 'Confirming...'
                      : `Confirm Booking (${offer.creditCost} cr)`}
                  </span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
