import React, { useMemo, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  Calculator,
  Calendar,
  FilePlus2,
  FileText,
  MapPin,
  Phone,
  Plus,
  RotateCcw,
  StickyNote,
  Wallet,
  Zap,
} from 'lucide-react';
import { useSolarPro } from '../context/SolarProContext';
import { FollowUpBadge, QuoteStatusBadge } from '../components/ui/StatusBadge';
import { calcLoadTotals, calcQuotationTotals, formatNumber, formatPKR } from '../utils/calculations';
import { FollowUpStatus } from '../types/solar';

type DetailTab = 'Overview' | 'Loads' | 'Quotes' | 'Notes';

export const ClientDetailScreen: React.FC = () => {
  const {
    clients,
    selectedClientId,
    loads,
    designs,
    quotations,
    navigate,
    updateClient,
    setActiveLoadId,
    createNewLoad,
    setQuoteDraftPrefill,
  } = useSolarPro();

  const client = useMemo(
    () => clients.find((c) => c.id === selectedClientId) || clients[0],
    [clients, selectedClientId]
  );

  const [tab, setTab] = useState<DetailTab>('Overview');
  const [notesDraft, setNotesDraft] = useState(client.notes);

  const clientLoads = loads.filter((l) => l.clientId === client.id);
  const clientDesigns = designs.filter((d) => d.clientId === client.id);
  const clientQuotes = quotations.filter((q) => q.clientId === client.id);

  const startNewQuoteForClient = () => {
    setQuoteDraftPrefill({ clientId: client.id });
    navigate('quotation-create');
  };

  return (
    <div className="space-y-5 pb-20 sm:pb-6">
      {/* Back + Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => navigate('clients')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#0B5FFF] mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Clients</span>
          </button>

          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
              {client.name}
            </h1>
            <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-md bg-[#E8F0FF] text-[#0B5FFF]">
              {client.id}
            </span>
            <FollowUpBadge status={client.followUpStatus} />
          </div>
          <p className="text-sm text-[#64748B] mt-1">
            {client.address}, {client.city} · Added {client.createdAt}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => updateClient(client.id, { active: !client.active })}
            className="h-10 px-3.5 rounded-xl bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] text-xs font-semibold text-[#64748B] inline-flex items-center gap-1.5 cursor-pointer"
          >
            {client.active ? (
              <>
                <Archive className="w-4 h-4" />
                <span>Archive</span>
              </>
            ) : (
              <>
                <RotateCcw className="w-4 h-4 text-[#10B981]" />
                <span>Restore</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={startNewQuoteForClient}
            className="h-10 px-4 rounded-xl bg-[#0B5FFF] hover:bg-[#0842C0] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <FilePlus2 className="w-4 h-4" />
            <span>Create Quote</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white border border-[#E2E8F0] w-fit">
        {(['Overview', 'Loads', 'Quotes', 'Notes'] as DetailTab[]).map((t) => {
          const active = tab === t;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-[#0B5FFF] text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {t}
              {t === 'Loads' && ` (${clientLoads.length})`}
              {t === 'Quotes' && ` (${clientQuotes.length})`}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'Overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 elevated-card p-5 space-y-4">
            <h2 className="text-base font-semibold text-[#0F172A]">Contact & Site Info</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between py-2 border-b border-[#F1F5F9]">
                <span className="text-[#64748B] inline-flex items-center gap-2">
                  <Phone className="w-4 h-4" /> Phone
                </span>
                <span className="font-semibold text-[#0F172A] tabular-nums">{client.phone}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#F1F5F9] gap-4">
                <span className="text-[#64748B] inline-flex items-center gap-2 shrink-0">
                  <MapPin className="w-4 h-4" /> Location
                </span>
                <span className="font-medium text-[#0F172A] text-right">
                  {client.address}, {client.city}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#F1F5F9]">
                <span className="text-[#64748B] inline-flex items-center gap-2">
                  <Wallet className="w-4 h-4" /> Target Budget
                </span>
                <span className="font-bold text-[#0B5FFF] tabular-nums">
                  {formatPKR(client.budget)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-[#64748B] inline-flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> Follow-up Status
                </span>
                <select
                  value={client.followUpStatus}
                  onChange={(e) =>
                    updateClient(client.id, {
                      followUpStatus: e.target.value as FollowUpStatus,
                    })
                  }
                  className="h-9 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#0F172A]"
                >
                  <option value="Scheduled">Scheduled</option>
                  <option value="Due Today">Due Today</option>
                  <option value="Overdue">Overdue</option>
                  <option value="Completed">Completed</option>
                  <option value="None">None</option>
                </select>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 elevated-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0F172A]">Engineering Summary</h2>
              <button
                type="button"
                onClick={() => {
                  const created = createNewLoad(client.id);
                  setActiveLoadId(created.id);
                  navigate('load-calculator');
                }}
                className="text-xs font-semibold text-[#0B5FFF] inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> New Load
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="text-xl font-bold text-[#0F172A] tabular-nums">
                  {clientLoads.length}
                </div>
                <div className="text-xs text-[#64748B] mt-0.5">Load Sheets</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="text-xl font-bold text-[#0B5FFF] tabular-nums">
                  {clientDesigns.length}
                </div>
                <div className="text-xs text-[#64748B] mt-0.5">System Designs</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="text-xl font-bold text-[#10B981] tabular-nums">
                  {clientQuotes.length}
                </div>
                <div className="text-xs text-[#64748B] mt-0.5">Quotations</div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#64748B] leading-relaxed">
              <strong className="text-[#0F172A]">Site Notes: </strong>
              {client.notes || 'No technical notes recorded yet.'}
            </div>
          </div>
        </div>
      )}

      {tab === 'Loads' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                const created = createNewLoad(client.id);
                setActiveLoadId(created.id);
                navigate('load-calculator');
              }}
              className="h-10 px-4 rounded-xl bg-[#0B5FFF] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Calculator className="w-4 h-4" />
              <span>New Load Calculation</span>
            </button>
          </div>
          {clientLoads.length === 0 ? (
            <div className="elevated-card p-8 text-center text-sm text-[#64748B]">
              No load worksheets yet for {client.name}.
            </div>
          ) : (
            clientLoads.map((load) => {
              const t = calcLoadTotals(load.appliances, load.demandFactor);
              return (
                <div
                  key={load.id}
                  className="elevated-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-[#F59E0B]" />
                      <span className="font-mono text-xs font-semibold text-[#64748B]">
                        {load.id}
                      </span>
                      <span className="text-sm font-bold text-[#0F172A]">{load.title}</span>
                    </div>
                    <p className="text-xs text-[#64748B] mt-1">
                      {load.date} · {load.appliances.length} appliances · Demand factor{' '}
                      {Math.round(load.demandFactor * 100)}%
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-base font-bold text-[#0F172A] tabular-nums">
                        {formatNumber(t.effectiveKw, 2)} kW
                      </div>
                      <div className="text-xs font-semibold text-[#0B5FFF] tabular-nums">
                        {formatNumber(t.effectiveDailyKWh, 1)} kWh/day
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveLoadId(load.id);
                        navigate('load-calculator');
                      }}
                      className="h-9 px-3.5 rounded-lg border border-[#E2E8F0] hover:border-[#0B5FFF] text-xs font-semibold text-[#0B5FFF] cursor-pointer"
                    >
                      Open
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'Quotes' && (
        <div className="space-y-3">
          {clientQuotes.length === 0 ? (
            <div className="elevated-card p-8 text-center text-sm text-[#64748B]">
              No quotations issued for {client.name} yet.
            </div>
          ) : (
            clientQuotes.map((quote) => {
              const t = calcQuotationTotals(
                quote.lines,
                quote.discount,
                quote.taxPercent,
                quote.payments
              );
              return (
                <button
                  key={quote.id}
                  type="button"
                  onClick={() => navigate('quotation-detail', { quoteId: quote.id })}
                  className="w-full elevated-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:border-[#0B5FFF]/50 cursor-pointer"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-4 h-4 text-[#0B5FFF]" />
                      <span className="font-mono text-xs font-semibold text-[#0B5FFF]">
                        {quote.quoteNumber}
                      </span>
                      <QuoteStatusBadge status={quote.status} />
                    </div>
                    <p className="text-xs text-[#64748B] mt-1">
                      Date: {quote.date} · {quote.lines.length} snapshot lines
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <div className="text-base font-bold text-[#0F172A] tabular-nums">
                      {formatPKR(t.total)}
                    </div>
                    <div className="text-xs font-medium text-[#64748B] tabular-nums">
                      Balance: {formatPKR(t.balance)}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      )}

      {tab === 'Notes' && (
        <div className="elevated-card p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
            <StickyNote className="w-4 h-4 text-[#F59E0B]" />
            <span>Customer & Site Notes</span>
          </div>
          <textarea
            rows={5}
            value={notesDraft}
            onChange={(e) => setNotesDraft(e.target.value)}
            className="w-full p-3 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => updateClient(client.id, { notes: notesDraft })}
              className="h-10 px-4 rounded-xl bg-[#0B5FFF] hover:bg-[#0842C0] text-white text-xs font-semibold cursor-pointer"
            >
              Save Notes
            </button>
          </div>
        </div>
      )}

      {/* Mobile Sticky Create Quote Bar */}
      <div className="sm:hidden fixed bottom-[64px] inset-x-0 z-20 px-4 pointer-events-none">
        <button
          type="button"
          onClick={startNewQuoteForClient}
          className="w-full h-12 rounded-xl bg-[#0B5FFF] text-white text-sm font-semibold shadow-lg pointer-events-auto flex items-center justify-center gap-2"
        >
          <FilePlus2 className="w-4 h-4" />
          <span>Create Quote for {client.name.split(' ')[0]}</span>
        </button>
      </div>
    </div>
  );
};
