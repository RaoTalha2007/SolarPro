import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, FileText, Plus, Search } from 'lucide-react';
import { useSolarPro } from '../context/SolarProContext';
import { QuoteStatus } from '../types/solar';
import { calcQuotationTotals, formatPKR } from '../utils/calculations';
import { QuoteStatusBadge } from '../components/ui/StatusBadge';
import {
  buttonTap,
  createStaggerContainer,
  fadeUpItem,
} from '../motion/variants';

const STATUS_FILTERS: Array<'All' | QuoteStatus> = [
  'All',
  'Draft',
  'Pending',
  'Approved',
  'Completed',
  'Rejected',
];

const quoteListStagger = createStaggerContainer(0.04, 0.02);

export const QuotationsListScreen: React.FC = () => {
  const { quotations, clients, navigate, pushToast } = useSolarPro();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | QuoteStatus>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return quotations.filter((quote) => {
      if (statusFilter !== 'All' && quote.status !== statusFilter) return false;
      if (!q) return true;
      const client = clients.find((c) => c.id === quote.clientId);
      return (
        quote.quoteNumber.toLowerCase().includes(q) ||
        (client?.name || '').toLowerCase().includes(q) ||
        (client?.city || '').toLowerCase().includes(q)
      );
    });
  }, [quotations, clients, search, statusFilter]);

  const handleExportAll = () => {
    const headers = ['Quote #', 'Client', 'Date', 'Status', 'Total (PKR)', 'Paid (PKR)', 'Balance (PKR)'];
    const rows = filtered.map((q) => {
      const client = clients.find((c) => c.id === q.clientId);
      const t = calcQuotationTotals(q.lines, q.discount, q.taxPercent, q.payments);
      return [
        q.quoteNumber,
        `"${(client?.name || '').replace(/"/g, '""')}"`,
        q.date,
        q.status,
        t.total,
        t.paidAmount,
        t.balance,
      ].join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'solarpro_quotations_export.csv';
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ title: 'Quotations exported to CSV', variant: 'success' });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Quotations</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Track commercial proposals, payment balances, and PDF exports.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            whileTap={buttonTap}
            onClick={handleExportAll}
            className="h-11 px-4 rounded-xl bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#64748B]" />
            <span>Export CSV</span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={buttonTap}
            onClick={() => navigate('quotation-create')}
            className="h-11 px-4 rounded-xl bg-[#0B5FFF] hover:bg-[#0842C0] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Quotation</span>
          </motion.button>
        </div>
      </div>

      {/* Filter Card */}
      <div className="elevated-card p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by quote number (SP-2026-...) or client name..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st;
            return (
              <motion.button
                key={st}
                type="button"
                whileTap={buttonTap}
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B5FFF] text-white'
                    : 'bg-[#F8FAFC] border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {st}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Quotations List */}
      {filtered.length === 0 ? (
        <div className="elevated-card p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#E8F0FF] text-[#0B5FFF] flex items-center justify-center mx-auto mb-3">
            <FileText className="w-6 h-6" />
          </div>
          <h2 className="text-base font-semibold text-[#0F172A]">No quotations match this filter</h2>
          <p className="text-sm text-[#64748B] mt-1">Create a new snapshot quotation for a client.</p>
          <motion.button
            type="button"
            whileTap={buttonTap}
            onClick={() => navigate('quotation-create')}
            className="mt-4 h-11 px-5 rounded-xl bg-[#0B5FFF] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Quotation</span>
          </motion.button>
        </div>
      ) : (
        <motion.div
          key={`${statusFilter}-${search}`}
          variants={quoteListStagger}
          initial="hidden"
          animate="show"
          className="space-y-3"
        >
          {filtered.map((quote) => {
            const client = clients.find((c) => c.id === quote.clientId);
            const t = calcQuotationTotals(
              quote.lines,
              quote.discount,
              quote.taxPercent,
              quote.payments
            );
            return (
              <motion.button
                key={quote.id}
                type="button"
                variants={fadeUpItem}
                whileHover={{ y: -1 }}
                whileTap={buttonTap}
                onClick={() => navigate('quotation-detail', { quoteId: quote.id })}
                className="w-full elevated-card p-4 sm:p-5 hover:border-[#0B5FFF]/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left cursor-pointer group"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-mono text-xs font-bold text-[#0B5FFF] bg-[#E8F0FF] px-2.5 py-0.5 rounded-md">
                      {quote.quoteNumber}
                    </span>
                    <span className="text-base font-bold text-[#0F172A] group-hover:text-[#0B5FFF] transition-colors">
                      {client?.name}
                    </span>
                    <QuoteStatusBadge status={quote.status} />
                  </div>
                  <div className="text-xs text-[#64748B] mt-1.5">
                    {client?.city} · Issued {quote.date} · Valid until {quote.validUntil} ·{' '}
                    {quote.lines.length} line items
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                  <div className="text-lg font-extrabold text-[#0F172A] tabular-nums">
                    {formatPKR(t.total)}
                  </div>
                  <div className="text-xs font-semibold tabular-nums">
                    {t.balance === 0 ? (
                      <span className="text-[#10B981]">Paid in full</span>
                    ) : (
                      <span className="text-[#F59E0B]">Balance: {formatPKR(t.balance)}</span>
                    )}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      )}
    </div>
  );
};
