import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BatteryCharging,
  Calculator,
  CalendarClock,
  CheckCircle2,
  FilePlus2,
  FileText,
  Phone,
  Plus,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import { useSolarPro } from '../context/SolarProContext';
import { calcLoadTotals, calcQuotationTotals, formatNumber, formatPKR } from '../utils/calculations';
import { FollowUpBadge, QuoteStatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import { CountUpNumber } from '../components/ui/AnimatedNumber';
import {
  buttonTap,
  createStaggerContainer,
  fadeUpItem,
  kpiCardVariants,
} from '../motion/variants';

const kpiGridVariants = createStaggerContainer(0.055, 0.04);
const quickActionsVariants = createStaggerContainer(0.04, 0.08);
const listStaggerVariants = createStaggerContainer(0.04, 0.06);

export const DashboardScreen: React.FC = () => {
  const {
    user,
    clients,
    quotations,
    loads,
    designs,
    navigate,
    addClient,
    updateClient,
    setActiveLoadId,
  } = useSolarPro();

  const [showNewClientModal, setShowNewClientModal] = useState(false);
  const [newClientForm, setNewClientForm] = useState({
    name: '',
    phone: '',
    city: 'Lahore',
    address: '',
    budget: '1200000',
    followUpDate: '2026-12-06',
    notes: '',
  });

  const activeClients = clients.filter((c) => c.active);
  const followUpsDue = clients.filter(
    (c) =>
      c.active &&
      (c.followUpStatus === 'Due Today' ||
        c.followUpStatus === 'Overdue' ||
        c.followUpStatus === 'Scheduled')
  );
  const urgentFollowUpsCount = clients.filter(
    (c) => c.active && (c.followUpStatus === 'Due Today' || c.followUpStatus === 'Overdue')
  ).length;

  const openQuotations = quotations.filter(
    (q) => q.status === 'Draft' || q.status === 'Pending' || q.status === 'Approved'
  );

  const financialSummary = quotations.reduce(
    (acc, q) => {
      if (q.status === 'Cancelled' || q.status === 'Rejected') return acc;
      const t = calcQuotationTotals(q.lines, q.discount, q.taxPercent, q.payments);
      acc.collected += t.paidAmount;
      acc.pendingBalance += t.balance;
      if (q.status === 'Pending' || q.status === 'Draft') {
        acc.pipelineValue += t.total;
      }
      return acc;
    },
    { collected: 0, pendingBalance: 0, pipelineValue: 0 }
  );

  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientForm.name.trim() || !newClientForm.phone.trim()) return;
    const created = addClient({
      name: newClientForm.name.trim(),
      phone: newClientForm.phone.trim(),
      city: newClientForm.city.trim() || 'Lahore',
      address: newClientForm.address.trim() || 'Address pending',
      budget: Math.max(0, Number(newClientForm.budget) || 0),
      followUpDate: newClientForm.followUpDate || undefined,
      followUpStatus: newClientForm.followUpDate ? 'Scheduled' : 'None',
      notes: newClientForm.notes.trim(),
      active: true,
    });
    setShowNewClientModal(false);
    setNewClientForm({
      name: '',
      phone: '',
      city: 'Lahore',
      address: '',
      budget: '1200000',
      followUpDate: '2026-12-06',
      notes: '',
    });
    navigate('client-detail', { clientId: created.id });
  };

  return (
    <div className="space-y-6">
      {/* Subtle Aurora Greeting Header */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="aurora-header rounded-2xl border border-[#E2E8F0] p-5 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/80 border border-[#E2E8F0] text-xs font-medium text-[#64748B] mb-2.5">
              <span className="w-2 h-2 rounded-full bg-[#10B981]" />
              <span>Friday, 04 Dec 2026 · {user?.company}</span>
            </div>
            <h1 className="text-2xl sm:text-[26px] font-bold text-[#0F172A] tracking-tight">
              Welcome back, {user?.name.split(' ')[0]}
            </h1>
            <p className="text-sm text-[#64748B] mt-1">
              Manage site loads, preliminary system sizing, and active customer quotations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <motion.button
              type="button"
              whileTap={buttonTap}
              onClick={() => navigate('load-calculator')}
              className="h-11 px-4 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-sm font-semibold text-[#0F172A] inline-flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <Calculator className="w-4 h-4 text-[#0B5FFF]" />
              <span>Load Calculator</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={buttonTap}
              onClick={() => navigate('quotation-create')}
              className="h-11 px-4 rounded-xl bg-[#0B5FFF] hover:bg-[#0842C0] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm shadow-[#0B5FFF]/25 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Quote</span>
            </motion.button>
          </div>
        </div>

        {/* Staggered Glassmorphism KPI Cards */}
        <motion.div
          variants={kpiGridVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-6"
        >
          <motion.button
            type="button"
            variants={kpiCardVariants}
            whileHover={{ y: -2 }}
            whileTap={buttonTap}
            onClick={() => navigate('clients')}
            className="glass-card p-4 sm:p-5 text-left hover:border-[#0B5FFF]/40 transition-colors group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-[#E8F0FF] text-[#0B5FFF] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0B5FFF] transition-colors" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
              <CountUpNumber value={activeClients.length} />
            </div>
            <div className="text-xs font-medium text-[#64748B] mt-1">Active Clients</div>
            <div className="mt-2.5 text-xs font-medium text-[#F59E0B]">
              {urgentFollowUpsCount} follow-ups need attention
            </div>
          </motion.button>

          <motion.button
            type="button"
            variants={kpiCardVariants}
            whileHover={{ y: -2 }}
            whileTap={buttonTap}
            onClick={() => navigate('quotations')}
            className="glass-card p-4 sm:p-5 text-left hover:border-[#0B5FFF]/40 transition-colors group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-[#FEF3C7] text-[#F59E0B] flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0B5FFF] transition-colors" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
              <CountUpNumber value={openQuotations.length} />
            </div>
            <div className="text-xs font-medium text-[#64748B] mt-1">Open Quotations</div>
            <div className="mt-2.5 text-xs font-medium text-[#64748B] tabular-nums">
              Pipeline: {formatPKR(financialSummary.pipelineValue)}
            </div>
          </motion.button>

          <motion.button
            type="button"
            variants={kpiCardVariants}
            whileHover={{ y: -2 }}
            whileTap={buttonTap}
            onClick={() => navigate('quotations')}
            className="glass-card p-4 sm:p-5 text-left hover:border-[#0B5FFF]/40 transition-colors group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-[#E8F0FF] text-[#0B5FFF] flex items-center justify-center">
                <Wallet className="w-4 h-4" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#0B5FFF] transition-colors" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-[#0F172A] truncate">
              <CountUpNumber
                value={financialSummary.pendingBalance}
                formatter={(v) => formatPKR(v)}
              />
            </div>
            <div className="text-xs font-medium text-[#64748B] mt-1">Pending Balance</div>
            <div className="mt-2.5 text-xs font-medium text-[#0B5FFF]">
              Across approved & active quotes
            </div>
          </motion.button>

          <motion.button
            type="button"
            variants={kpiCardVariants}
            whileHover={{ y: -2 }}
            whileTap={buttonTap}
            onClick={() => navigate('quotations')}
            className="glass-card p-4 sm:p-5 text-left hover:border-[#10B981]/50 transition-colors group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-[#D1FAE5] text-[#10B981] flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#10B981] transition-colors" />
            </div>
            <div className="text-xl sm:text-2xl font-bold text-[#10B981] truncate">
              <CountUpNumber
                value={financialSummary.collected}
                formatter={(v) => formatPKR(v)}
              />
            </div>
            <div className="text-xs font-medium text-[#64748B] mt-1">Payments Collected</div>
            <div className="mt-2.5 text-xs font-medium text-[#64748B]">
              {designs.length} saved system designs
            </div>
          </motion.button>
        </motion.div>
      </motion.section>

      {/* Quick Actions Bar */}
      <section aria-label="Quick Actions">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#64748B]">
            Quick Actions
          </h2>
        </div>
        <motion.div
          variants={quickActionsVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3"
        >
          <motion.button
            type="button"
            variants={fadeUpItem}
            whileTap={buttonTap}
            onClick={() => setShowNewClientModal(true)}
            className="elevated-card p-4 flex items-center gap-3 hover:border-[#0B5FFF]/50 transition-colors text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#E8F0FF] text-[#0B5FFF] flex items-center justify-center shrink-0">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#0F172A]">New Client</div>
              <div className="text-xs text-[#64748B]">Add enquiry & budget</div>
            </div>
          </motion.button>

          <motion.button
            type="button"
            variants={fadeUpItem}
            whileTap={buttonTap}
            onClick={() => navigate('load-calculator')}
            className="elevated-card p-4 flex items-center gap-3 hover:border-[#0B5FFF]/50 transition-colors text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#F59E0B] flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#0F172A]">Calculate Load</div>
              <div className="text-xs text-[#64748B]">Watts & daily kWh</div>
            </div>
          </motion.button>

          <motion.button
            type="button"
            variants={fadeUpItem}
            whileTap={buttonTap}
            onClick={() => navigate('estimator')}
            className="elevated-card p-4 flex items-center gap-3 hover:border-[#0B5FFF]/50 transition-colors text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#D1FAE5] text-[#10B981] flex items-center justify-center shrink-0">
              <BatteryCharging className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#0F172A]">Size System</div>
              <div className="text-xs text-[#64748B]">PV, inverter & battery</div>
            </div>
          </motion.button>

          <motion.button
            type="button"
            variants={fadeUpItem}
            whileTap={buttonTap}
            onClick={() => navigate('quotation-create')}
            className="elevated-card p-4 flex items-center gap-3 hover:border-[#0B5FFF]/50 transition-colors text-left cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] text-[#0F172A] flex items-center justify-center shrink-0">
              <FilePlus2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#0F172A]">Build Quote</div>
              <div className="text-xs text-[#64748B]">Snapshot line items</div>
            </div>
          </motion.button>
        </motion.div>
      </section>

      {/* Main Two-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Follow-ups Due */}
        <section className="lg:col-span-5 elevated-card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CalendarClock className="w-5 h-5 text-[#F59E0B]" />
              <h2 className="text-base font-semibold text-[#0F172A]">Follow-ups Due</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('clients')}
              className="text-xs font-semibold text-[#0B5FFF] hover:text-[#0842C0] cursor-pointer"
            >
              View all
            </button>
          </div>

          <motion.div
            variants={listStaggerVariants}
            initial="hidden"
            animate="show"
            className="space-y-3 flex-1"
          >
            {followUpsDue.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#64748B]">
                All client follow-ups are up to date.
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {followUpsDue.map((client) => (
                  <motion.div
                    key={client.id}
                    layout
                    variants={fadeUpItem}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    className="p-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/70 hover:bg-white transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => navigate('client-detail', { clientId: client.id })}
                        className="text-left group cursor-pointer"
                      >
                        <div className="text-sm font-semibold text-[#0F172A] group-hover:text-[#0B5FFF] transition-colors">
                          {client.name}
                        </div>
                        <div className="text-xs text-[#64748B] mt-0.5">
                          {client.city} · Due {client.followUpDate}
                        </div>
                      </button>
                      <FollowUpBadge status={client.followUpStatus} />
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-[#E2E8F0]/70">
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B] tabular-nums">
                        <Phone className="w-3.5 h-3.5" />
                        {client.phone}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <motion.button
                          type="button"
                          whileTap={buttonTap}
                          onClick={() =>
                            updateClient(client.id, { followUpStatus: 'Completed' })
                          }
                          className="px-2.5 py-1 rounded-lg text-xs font-medium text-[#065F46] bg-[#D1FAE5]/70 hover:bg-[#D1FAE5] inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Done</span>
                        </motion.button>
                        <motion.button
                          type="button"
                          whileTap={buttonTap}
                          onClick={() => navigate('client-detail', { clientId: client.id })}
                          className="px-2.5 py-1 rounded-lg text-xs font-medium text-[#0B5FFF] bg-[#E8F0FF]/70 hover:bg-[#E8F0FF] transition-colors cursor-pointer"
                        >
                          Open
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </motion.div>
        </section>

        {/* Recent Quotations */}
        <section className="lg:col-span-7 elevated-card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#0B5FFF]" />
              <h2 className="text-base font-semibold text-[#0F172A]">Recent Quotations</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('quotations')}
              className="text-xs font-semibold text-[#0B5FFF] hover:text-[#0842C0] cursor-pointer"
            >
              All quotations
            </button>
          </div>

          <motion.div
            variants={listStaggerVariants}
            initial="hidden"
            animate="show"
            className="space-y-3"
          >
            {quotations.slice(0, 4).map((quote) => {
              const client = clients.find((c) => c.id === quote.clientId);
              const totals = calcQuotationTotals(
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
                  whileTap={buttonTap}
                  onClick={() => navigate('quotation-detail', { quoteId: quote.id })}
                  className="w-full p-3.5 rounded-xl border border-[#E2E8F0] hover:border-[#0B5FFF]/40 bg-white hover:bg-[#F8FAFC]/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-mono text-xs font-semibold text-[#0B5FFF] bg-[#E8F0FF] px-2 py-0.5 rounded-md">
                        {quote.quoteNumber}
                      </span>
                      <span className="text-sm font-semibold text-[#0F172A] truncate">
                        {client?.name || 'Client'}
                      </span>
                      <QuoteStatusBadge status={quote.status} />
                    </div>
                    <div className="text-xs text-[#64748B] mt-1.5">
                      Issued {quote.date} · {quote.lines.length} line items · Valid until{' '}
                      {quote.validUntil}
                    </div>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <div className="text-base font-bold text-[#0F172A] tabular-nums">
                      {formatPKR(totals.total)}
                    </div>
                    <div
                      className={`text-xs font-medium tabular-nums mt-0.5 ${
                        totals.balance === 0 ? 'text-[#10B981]' : 'text-[#F59E0B]'
                      }`}
                    >
                      {totals.balance === 0
                        ? 'Fully Paid'
                        : `Bal: ${formatPKR(totals.balance)}`}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        </section>
      </div>

      {/* Recent Load Worksheets Strip */}
      <section className="elevated-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-[#F59E0B]" />
            <h2 className="text-base font-semibold text-[#0F172A]">
              Recent Load Worksheets
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('load-calculator')}
            className="text-xs font-semibold text-[#0B5FFF] hover:text-[#0842C0] cursor-pointer"
          >
            Open Load Calculator
          </button>
        </div>

        <motion.div
          variants={listStaggerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {loads.slice(0, 3).map((load) => {
            const client = clients.find((c) => c.id === load.clientId);
            const totals = calcLoadTotals(load.appliances, load.demandFactor);
            return (
              <motion.div
                key={load.id}
                variants={fadeUpItem}
                className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/60 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#64748B]">
                      {load.id}
                    </span>
                    <span className="text-[11px] text-[#64748B]">{load.date}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#0F172A] mt-1">{load.title}</h3>
                  <p className="text-xs text-[#64748B] mt-0.5">{client?.name}</p>
                </div>

                <div className="flex items-end justify-between pt-3 border-t border-[#E2E8F0]">
                  <div>
                    <div className="text-lg font-bold text-[#0F172A] tabular-nums">
                      {formatNumber(totals.effectiveKw, 2)} kW
                    </div>
                    <div className="text-xs text-[#64748B] tabular-nums">
                      {formatNumber(totals.effectiveDailyKWh, 1)} kWh/day ·{' '}
                      {load.appliances.length} items
                    </div>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={buttonTap}
                    onClick={() => {
                      setActiveLoadId(load.id);
                      navigate('load-calculator');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#0B5FFF] text-xs font-semibold text-[#0B5FFF] transition-colors cursor-pointer"
                  >
                    Edit Load
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* Quick New Client Modal */}
      <Modal
        open={showNewClientModal}
        onClose={() => setShowNewClientModal(false)}
        title="Add New Client"
        subtitle="Capture customer enquiry details to start load sizing and quoting"
      >
        <form onSubmit={handleCreateClient} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={newClientForm.name}
                onChange={(e) => setNewClientForm({ ...newClientForm, name: e.target.value })}
                placeholder="e.g., Bilal Ahmed"
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={newClientForm.phone}
                onChange={(e) => setNewClientForm({ ...newClientForm, phone: e.target.value })}
                placeholder="+92 300 1234567"
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">City</label>
              <input
                type="text"
                value={newClientForm.city}
                onChange={(e) => setNewClientForm({ ...newClientForm, city: e.target.value })}
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Estimated Budget (PKR)
              </label>
              <input
                type="number"
                min={0}
                step={10000}
                value={newClientForm.budget}
                onChange={(e) => setNewClientForm({ ...newClientForm, budget: e.target.value })}
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Site Address
            </label>
            <input
              type="text"
              value={newClientForm.address}
              onChange={(e) => setNewClientForm({ ...newClientForm, address: e.target.value })}
              placeholder="Street, Phase / Sector"
              className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Follow-up Date
              </label>
              <input
                type="date"
                value={newClientForm.followUpDate}
                onChange={(e) =>
                  setNewClientForm({ ...newClientForm, followUpDate: e.target.value })
                }
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Notes</label>
              <input
                type="text"
                value={newClientForm.notes}
                onChange={(e) => setNewClientForm({ ...newClientForm, notes: e.target.value })}
                placeholder="Roof type, phase, backup needs"
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setShowNewClientModal(false)}
              className="h-11 px-4 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#64748B] hover:text-[#0F172A] cursor-pointer"
            >
              Cancel
            </button>
            <motion.button
              type="submit"
              whileTap={buttonTap}
              className="h-11 px-5 rounded-xl bg-[#0B5FFF] hover:bg-[#0842C0] text-white text-sm font-semibold cursor-pointer"
            >
              Save Client
            </motion.button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
