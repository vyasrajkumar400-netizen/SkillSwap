import { useMemo, useState } from 'react';
import { CheckCircle2, Download, Receipt } from 'lucide-react';
import { calculateWalletSummary } from '../engine/skillswapEngine';
import {
  Member,
  SkillSwapState,
  TransactionType,
} from '../types/skillswap';
import { exportTransactionsToCsv, formatDateTime } from '../utils/format';

interface WalletPageProps {
  state: SkillSwapState;
  activeMember: Member;
  onNotifyExport: () => void;
}

export function WalletPage({
  state,
  activeMember,
  onNotifyExport,
}: WalletPageProps) {
  const [typeFilter, setTypeFilter] = useState<TransactionType | 'All'>('All');

  const summary = useMemo(
    () =>
      calculateWalletSummary(
        activeMember.id,
        state.transactions,
        activeMember.startingCredits
      ),
    [activeMember.id, activeMember.startingCredits, state.transactions]
  );

  const memberTransactions = useMemo(() => {
    return state.transactions
      .filter((t) => t.memberId === activeMember.id)
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [activeMember.id, state.transactions]);

  const filteredTransactions = useMemo(() => {
    if (typeFilter === 'All') return memberTransactions;
    return memberTransactions.filter((t) => t.type === typeFilter);
  }, [memberTransactions, typeFilter]);

  const handleExportCsv = () => {
    exportTransactionsToCsv(activeMember.name, memberTransactions);
    onNotifyExport();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#28323C] dark:text-[#EDF1F5]">
            Credit Wallet
          </h1>
          <p className="mt-1 text-sm text-[#687580] dark:text-[#9CA8B4]">
            Time-credit balance and immutable transaction ledger for{' '}
            {activeMember.name}.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] hover:bg-[#E8EDF1] dark:hover:bg-[#242C36] text-sm font-medium text-[#28323C] dark:text-[#EDF1F5] transition-colors self-start sm:self-auto cursor-pointer"
        >
          <Download className="h-4 w-4 text-[#526B82] dark:text-[#8DA9C4]" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Wallet KPI Cards — Distinctive Slate-Blue (#526B82) Feature Card for Available Balance */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#445A6E] bg-[#526B82] dark:bg-[#2F4356] p-5 text-white shadow-[0_2px_8px_rgba(82,107,130,0.18)]">
          <p className="text-xs font-medium text-[#DCE5EA]">
            Current Balance
          </p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
            {summary.balance}
          </p>
          <p className="mt-1 text-xs text-[#DCE5EA]/90 tabular-nums">
            Started with {summary.startingCredits} credits
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] p-5 shadow-[0_1px_2px_rgba(40,50,60,0.03)]">
          <p className="text-xs font-medium text-[#687580] dark:text-[#9CA8B4]">
            Total Earned
          </p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
            +{summary.totalEarned}
          </p>
          <p className="mt-1 text-xs text-[#687580] dark:text-[#9CA8B4]">
            Credited upon completion
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] p-5 shadow-[0_1px_2px_rgba(40,50,60,0.03)]">
          <p className="text-xs font-medium text-[#687580] dark:text-[#9CA8B4]">
            Total Spent
          </p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-[#28323C] dark:text-[#EDF1F5] tabular-nums">
            -{summary.totalSpent}
          </p>
          <p className="mt-1 text-xs text-[#687580] dark:text-[#9CA8B4]">
            Deducted on booking
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] p-5 shadow-[0_1px_2px_rgba(40,50,60,0.03)]">
          <p className="text-xs font-medium text-[#687580] dark:text-[#9CA8B4]">
            Total Refunded
          </p>
          <p className="mt-2 font-mono text-2xl sm:text-3xl font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
            +{summary.totalRefunded}
          </p>
          <p className="mt-1 text-xs text-[#687580] dark:text-[#9CA8B4]">
            From cancelled bookings
          </p>
        </div>
      </div>

      {/* Ledger Reconciliation Proof Bar (#E9EEF2) */}
      <div className="rounded-xl border border-[#DCE5EA] dark:border-[#29323D] bg-[#E9EEF2]/80 dark:bg-[#202730] px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
        <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-400 font-medium">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Ledger Reconciled</span>
        </div>
        <div className="font-mono text-xs text-[#687580] dark:text-[#9CA8B4] tabular-nums">
          Starting ({summary.startingCredits}) + Ledger Net (
          {summary.netLedger >= 0 ? `+${summary.netLedger}` : summary.netLedger})
          = <strong className="text-[#28323C] dark:text-[#EDF1F5]">{summary.balance} credits</strong>
        </div>
      </div>

      {/* Transaction History */}
      <section className="rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] overflow-hidden shadow-[0_1px_2px_rgba(40,50,60,0.03)]">
        <div className="p-4 sm:p-5 border-b border-[#E5E2DA] dark:border-[#29323D] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#28323C] dark:text-[#EDF1F5]">
              Transaction Ledger
            </h2>
            <p className="text-xs text-[#687580] dark:text-[#9CA8B4] tabular-nums">
              {filteredTransactions.length}{' '}
              {filteredTransactions.length === 1 ? 'entry' : 'entries'} recorded
            </p>
          </div>

          {/* Segmented Type Filter */}
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#E9EEF2] dark:bg-[#202730] self-start sm:self-auto">
            {(['All', 'Booking', 'Refund', 'Earning'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  typeFilter === t
                    ? 'bg-white dark:bg-[#191F26] text-[#28323C] dark:text-[#EDF1F5] shadow-xs'
                    : 'text-[#687580] dark:text-[#9CA8B4] hover:text-[#28323C] dark:hover:text-[#EDF1F5]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <Receipt className="h-8 w-8 text-[#687580]/50 dark:text-[#9CA8B4]/50 mx-auto" />
            <p className="mt-2.5 text-sm font-medium text-[#28323C] dark:text-[#EDF1F5]">
              No {typeFilter === 'All' ? '' : typeFilter.toLowerCase()}{' '}
              transactions yet
            </p>
            <p className="mt-1 text-xs text-[#687580] dark:text-[#9CA8B4]">
              Bookings, refunds, and mentor earnings appear here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E2DA] dark:border-[#29323D] bg-[#F7F4EB]/70 dark:bg-[#151A20] text-xs font-medium text-[#687580] dark:text-[#9CA8B4]">
                  <th className="py-3 px-4 whitespace-nowrap">Transaction ID</th>
                  <th className="py-3 px-4 whitespace-nowrap">Date & Time</th>
                  <th className="py-3 px-4 whitespace-nowrap">Type</th>
                  <th className="py-3 px-4 whitespace-nowrap">Booking ID</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DA]/70 dark:divide-[#29323D] text-sm">
                {filteredTransactions.map((txn) => {
                  const amountColor =
                    txn.amount > 0
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : txn.amount < 0
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-[#687580] dark:text-[#9CA8B4]';

                  const typeColor =
                    txn.type === 'Earning'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : txn.type === 'Refund'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-[#526B82] dark:text-[#A3BFD6]';

                  return (
                    <tr
                      key={txn.id}
                      className="hover:bg-[#E8EDF1]/60 dark:hover:bg-[#242C36]/60 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-xs text-[#28323C] dark:text-[#EDF1F5] whitespace-nowrap">
                        {txn.id}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#687580] dark:text-[#9CA8B4] whitespace-nowrap tabular-nums">
                        {formatDateTime(txn.createdAt)}
                      </td>
                      <td
                        className={`py-3 px-4 text-xs font-semibold whitespace-nowrap ${typeColor}`}
                      >
                        {txn.type}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#687580] dark:text-[#9CA8B4] whitespace-nowrap">
                        {txn.bookingId}
                      </td>
                      <td className="py-3 px-4 text-sm text-[#28323C] dark:text-[#EDF1F5] min-w-[220px]">
                        {txn.description}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono text-sm font-semibold whitespace-nowrap tabular-nums ${amountColor}`}
                      >
                        {txn.amount > 0 ? `+${txn.amount}` : txn.amount} cr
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
