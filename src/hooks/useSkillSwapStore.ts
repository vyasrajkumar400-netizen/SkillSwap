import { useCallback, useEffect, useRef, useState } from 'react';
import { createInitialSkillSwapState } from '../data/seedData';
import {
  bookSession,
  cancelBooking,
  completeBooking,
  createSkillOffer,
  submitSessionRating,
} from '../engine/skillswapEngine';
import {
  ActionResult,
  Booking,
  Category,
  SessionDuration,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
} from '../types/skillswap';

const STORAGE_KEY = 'skillswap_app_state_v1';

function loadInitialState(): SkillSwapState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SkillSwapState;
      if (
        parsed &&
        parsed.version === 1 &&
        Array.isArray(parsed.members) &&
        parsed.members.length > 0 &&
        Array.isArray(parsed.offers) &&
        Array.isArray(parsed.slots) &&
        Array.isArray(parsed.bookings) &&
        Array.isArray(parsed.transactions)
      ) {
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh seed state if storage is unavailable or corrupted
  }
  const initial = createInitialSkillSwapState();
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
  return initial;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

export function useSkillSwapStore() {
  const [state, setState] = useState<SkillSwapState>(() => loadInitialState());
  const stateRef = useRef<SkillSwapState>(state);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const commitState = useCallback((next: SkillSwapState) => {
    stateRef.current = next;
    setState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write errors
    }
  }, []);

  // Keep <html class="dark"> synchronized with darkMode preference
  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const switchMember = useCallback(
    (memberId: string) => {
      const current = stateRef.current;
      const target = current.members.find((m) => m.id === memberId);
      if (!target || current.activeMemberId === memberId) return;
      commitState({ ...current, activeMemberId: memberId });
      pushToast({
        type: 'info',
        title: `Switched to ${target.name}`,
        description: `${target.department} workspace is now active.`,
      });
    },
    [commitState, pushToast]
  );

  const toggleDarkMode = useCallback(() => {
    const current = stateRef.current;
    commitState({ ...current, darkMode: !current.darkMode });
  }, [commitState]);

  const performBookSession = useCallback(
    (params: {
      offerId: string;
      slotId: string;
    }): ActionResult<{ booking: Booking; updatedBalance: number }> => {
      const current = stateRef.current;
      const res = bookSession(current, {
        learnerId: current.activeMemberId,
        offerId: params.offerId,
        slotId: params.slotId,
        now: Date.now(),
      });
      if (!res.ok) {
        return { ok: false, error: res.error };
      }
      commitState(res.data.nextState);
      return {
        ok: true,
        data: {
          booking: res.data.booking,
          updatedBalance: res.data.updatedBalance,
        },
      };
    },
    [commitState]
  );

  const performCancelBooking = useCallback(
    (
      bookingId: string
    ): ActionResult<{
      booking: Booking;
      refundAmount: number;
      policy: 'full' | 'partial';
    }> => {
      const current = stateRef.current;
      const res = cancelBooking(current, {
        bookingId,
        actorId: current.activeMemberId,
        now: Date.now(),
      });
      if (!res.ok) {
        return { ok: false, error: res.error };
      }
      commitState(res.data.nextState);
      return {
        ok: true,
        data: {
          booking: res.data.booking,
          refundAmount: res.data.refundAmount,
          policy: res.data.policy,
        },
      };
    },
    [commitState]
  );

  const performCompleteBooking = useCallback(
    (
      bookingId: string
    ): ActionResult<{ booking: Booking; earnedCredits: number }> => {
      const current = stateRef.current;
      const res = completeBooking(current, {
        bookingId,
        mentorId: current.activeMemberId,
        now: Date.now(),
      });
      if (!res.ok) {
        return { ok: false, error: res.error };
      }
      commitState(res.data.nextState);
      return {
        ok: true,
        data: {
          booking: res.data.booking,
          earnedCredits: res.data.earnedCredits,
        },
      };
    },
    [commitState]
  );

  const performSubmitRating = useCallback(
    (params: {
      bookingId: string;
      stars: number;
      comment: string;
    }): ActionResult<{ booking: Booking }> => {
      const current = stateRef.current;
      const res = submitSessionRating(current, {
        bookingId: params.bookingId,
        learnerId: current.activeMemberId,
        stars: params.stars,
        comment: params.comment,
        now: Date.now(),
      });
      if (!res.ok) {
        return { ok: false, error: res.error };
      }
      commitState(res.data.nextState);
      return {
        ok: true,
        data: { booking: res.data.booking },
      };
    },
    [commitState]
  );

  const performCreateOffer = useCallback(
    (params: {
      title: string;
      description: string;
      category: Category;
      level: SkillLevel;
      duration: SessionDuration;
      creditCost: number;
      slotStarts: number[];
    }): ActionResult<{ offer: SkillOffer; slots: TimeSlot[] }> => {
      const current = stateRef.current;
      const res = createSkillOffer(current, {
        mentorId: current.activeMemberId,
        ...params,
        now: Date.now(),
      });
      if (!res.ok) {
        return { ok: false, error: res.error };
      }
      commitState(res.data.nextState);
      return {
        ok: true,
        data: { offer: res.data.offer, slots: res.data.slots },
      };
    },
    [commitState]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createInitialSkillSwapState(Date.now());
    commitState({
      ...fresh,
      darkMode: stateRef.current.darkMode,
    });
    pushToast({
      type: 'info',
      title: 'Demo data restored',
      description:
        'All 5 members, 14 offers, balances, and slots were reset to initial state.',
    });
  }, [commitState, pushToast]);

  const activeMember =
    state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0];

  return {
    state,
    activeMember,
    toasts,
    pushToast,
    dismissToast,
    switchMember,
    toggleDarkMode,
    performBookSession,
    performCancelBooking,
    performCompleteBooking,
    performSubmitRating,
    performCreateOffer,
    resetDemoData,
  };
}
