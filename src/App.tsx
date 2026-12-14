import { useState } from 'react';
import { AppShell } from './components/AppShell';
import { BookingModal } from './components/BookingModal';
import { ToastContainer } from './components/ToastContainer';
import { calculateWalletSummary } from './engine/skillswapEngine';
import { useSkillSwapStore } from './hooks/useSkillSwapStore';
import { DashboardPage } from './pages/DashboardPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { MentorDeskPage } from './pages/MentorDeskPage';
import { SessionsPage } from './pages/SessionsPage';
import { WalletPage } from './pages/WalletPage';
import { AppPage, OfferSummary } from './types/skillswap';

export default function App() {
  const {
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
  } = useSkillSwapStore();

  const [activePage, setActivePage] = useState<AppPage>('dashboard');
  const [selectedOffer, setSelectedOffer] = useState<OfferSummary | null>(null);

  const activeWallet = calculateWalletSummary(
    activeMember.id,
    state.transactions,
    activeMember.startingCredits
  );

  const handleSelectOffer = (summary: OfferSummary) => {
    setSelectedOffer(summary);
  };

  const handleConfirmBooking = (params: {
    offerId: string;
    slotId: string;
  }) => {
    const res = performBookSession(params);
    if (res.ok) {
      pushToast({
        type: 'success',
        title: `Booking confirmed (${res.data.booking.id})`,
        description: `${res.data.booking.credits} credits deducted. Balance: ${res.data.updatedBalance} credits.`,
      });
    } else {
      pushToast({
        type: 'error',
        title: 'Booking blocked',
        description: res.error,
      });
    }
    return res;
  };

  return (
    <>
      <AppShell
        activePage={activePage}
        onNavigate={setActivePage}
        members={state.members}
        activeMember={activeMember}
        transactions={state.transactions}
        onSwitchMember={switchMember}
        darkMode={state.darkMode}
        onToggleDarkMode={toggleDarkMode}
        onResetDemo={resetDemoData}
      >
        {activePage === 'dashboard' && (
          <DashboardPage
            state={state}
            activeMember={activeMember}
            onNavigate={setActivePage}
            onSelectOffer={handleSelectOffer}
          />
        )}

        {activePage === 'marketplace' && (
          <MarketplacePage
            state={state}
            activeMember={activeMember}
            onSelectOffer={handleSelectOffer}
          />
        )}

        {activePage === 'wallet' && (
          <WalletPage
            state={state}
            activeMember={activeMember}
            onNotifyExport={() =>
              pushToast({
                type: 'success',
                title: 'CSV exported',
                description: `Downloaded transaction ledger for ${activeMember.name}.`,
              })
            }
          />
        )}

        {activePage === 'sessions' && (
          <SessionsPage
            state={state}
            activeMember={activeMember}
            onCancelBooking={performCancelBooking}
            onSubmitRating={performSubmitRating}
            onNavigate={setActivePage}
            onNotify={pushToast}
          />
        )}

        {activePage === 'mentor' && (
          <MentorDeskPage
            state={state}
            activeMember={activeMember}
            onCreateOffer={performCreateOffer}
            onCompleteBooking={performCompleteBooking}
            onNotify={pushToast}
          />
        )}
      </AppShell>

      <BookingModal
        summary={selectedOffer}
        activeMember={activeMember}
        currentBalance={activeWallet.balance}
        onClose={() => setSelectedOffer(null)}
        onConfirmBooking={handleConfirmBooking}
        onGoToSessions={() => setActivePage('sessions')}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
