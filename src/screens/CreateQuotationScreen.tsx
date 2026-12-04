import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  FileCheck2,
  Plus,
  Search,
  ShieldCheck,
  Tag,
  Trash2,
} from 'lucide-react';
import { useSolarPro } from '../context/SolarProContext';
import { QuoteLine, RateItem } from '../types/solar';
import { calcQuotationTotals, formatPKR } from '../utils/calculations';
import { AnimatedNumber } from '../components/ui/AnimatedNumber';
import { Modal } from '../components/ui/Modal';
import {
  SOLAR_EASE,
  buttonTap,
  stickyBarVariants,
} from '../motion/variants';

export const CreateQuotationScreen: React.FC = () => {
  const {
    clients,
    designs,
    rates,
    quoteDraftPrefill,
    createQuotation,
    navigate,
    pushToast,
  } = useSolarPro();

  const activeRates = useMemo(() => rates.filter((r) => r.active), [rates]);

  const [clientId, setClientId] = useState<string>(
    quoteDraftPrefill?.clientId || clients[0]?.id || ''
  );
  const [designId, setDesignId] = useState<string>(quoteDraftPrefill?.designId || '');
  const [validUntil, setValidUntil] = useState<string>('2026-12-19');
  const [discount, setDiscount] = useState<number>(0);
  const [taxPercent, setTaxPercent] = useState<number>(0);
  const [notes, setNotes] = useState<string>(
    '50% advance on order confirmation, 40% on hardware delivery, 10% on commissioning.'
  );

  const [lines, setLines] = useState<QuoteLine[]>(() => {
    if (quoteDraftPrefill?.lines && quoteDraftPrefill.lines.length > 0) {
      return quoteDraftPrefill.lines;
    }
    const defaultRates = activeRates.slice(0, 3);
    return defaultRates.map((r, i) => ({
      id: `ql-init-${i}`,
      rateId: r.id,
      category: r.category,
      descriptionSnapshot: r.itemName,
      unitSnapshot: r.unit,
      qty: r.category === 'Panel' ? 10 : 1,
      unitPriceSnapshot: r.unitPrice,
    }));
  });

  const [showCatalogModal, setShowCatalogModal] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState('');

  const totals = useMemo(
    () => calcQuotationTotals(lines, discount, taxPercent, []),
    [lines, discount, taxPercent]
  );

  const clientDesigns = useMemo(
    () => designs.filter((d) => d.clientId === clientId),
    [designs, clientId]
  );

  const handleAddFromRate = (rate: RateItem) => {
    const line: QuoteLine = {
      id: `ql-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      rateId: rate.id,
      category: rate.category,
      descriptionSnapshot: rate.itemName,
      unitSnapshot: rate.unit,
      qty: 1,
      unitPriceSnapshot: rate.unitPrice,
    };
    setLines((prev) => [...prev, line]);
    pushToast({
      title: `Added ${rate.itemName}`,
      description: `Snapshot unit price: ${formatPKR(rate.unitPrice)}`,
      variant: 'info',
    });
  };

  const handleAddCustomLine = () => {
    setLines((prev) => [
      ...prev,
      {
        id: `ql-custom-${Date.now()}`,
        category: 'Mounting & BOS',
        descriptionSnapshot: 'Custom Site Material / Civil Work',
        unitSnapshot: 'job',
        qty: 1,
        unitPriceSnapshot: 15000,
      },
    ]);
  };

  const handleLineChange = (
    id: string,
    field: 'descriptionSnapshot' | 'unitSnapshot' | 'qty' | 'unitPriceSnapshot',
    val: string | number
  ) => {
    setLines((prev) =>
      prev.map((l) => {
        if (l.id !== id) return l;
        if (field === 'descriptionSnapshot' || field === 'unitSnapshot') {
          return { ...l, [field]: String(val) };
        }
        return { ...l, [field]: Math.max(0, Number(val) || 0) };
      })
    );
  };

  const handleRemoveLine = (id: string) => {
    setLines((prev) => prev.filter((l) => l.id !== id));
  };

  const handleSaveQuote = (status: 'Draft' | 'Pending') => {
    if (!clientId || lines.length === 0) {
      pushToast({
        title: 'Add at least one line item',
        variant: 'warning',
      });
      return;
    }
    const created = createQuotation({
      clientId,
      designId: designId || undefined,
      validUntil,
      status,
      lines,
      discount: Math.max(0, discount),
      taxPercent: Math.max(0, Math.min(100, taxPercent)),
      currency: 'PKR',
      notes,
    });
    navigate('quotation-detail', { quoteId: created.id });
  };

  const filteredRates = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return activeRates.filter(
      (r) =>
        !q ||
        r.itemName.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
    );
  }, [activeRates, catalogSearch]);

  return (
    <div className="space-y-5 pb-32 sm:pb-28">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={() => navigate('quotations')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#0B5FFF] mb-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Quotations</span>
          </button>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Create Quotation
          </h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Line prices are snapshotted at creation so future rate changes never alter this offer.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            whileTap={buttonTap}
            onClick={() => setShowCatalogModal(true)}
            className="h-10 px-4 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#0B5FFF] text-xs font-semibold text-[#0B5FFF] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Tag className="w-4 h-4" />
            <span>Pick from Rates</span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={buttonTap}
            onClick={handleAddCustomLine}
            className="h-10 px-4 rounded-xl bg-[#0B5FFF] hover:bg-[#0842C0] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Custom Line</span>
          </motion.button>
        </div>
      </div>

      {/* Header Metadata Card */}
      <div className="elevated-card p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
            Client *
          </label>
          <select
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-white text-sm font-semibold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.city})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
            Linked System Design (Optional)
          </label>
          <select
            value={designId}
            onChange={(e) => setDesignId(e.target.value)}
            className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm font-medium text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
          >
            <option value="">— Standalone Quote —</option>
            {clientDesigns.map((d) => (
              <option key={d.id} value={d.id}>
                {d.id} — {d.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
            Valid Until
          </label>
          <input
            type="date"
            value={validUntil}
            onChange={(e) => setValidUntil(e.target.value)}
            className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm font-medium text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
          />
        </div>
      </div>

      {/* Line Items Table (Desktop) */}
      <div className="hidden md:block elevated-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Itemized Quotation Lines ({lines.length})
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0B5FFF]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Snapshot Pricing Active
          </span>
        </div>

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              <th className="py-3 px-4">Item Description</th>
              <th className="py-3 px-3 w-24">Unit</th>
              <th className="py-3 px-3 w-28 text-right">Qty</th>
              <th className="py-3 px-3 w-40 text-right">Unit Price (PKR)</th>
              <th className="py-3 px-4 w-40 text-right">Line Total</th>
              <th className="py-3 px-3 w-12"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            <AnimatePresence initial={false}>
              {lines.map((line) => {
                const lineTotal = line.qty * line.unitPriceSnapshot;
                return (
                  <motion.tr
                    key={line.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.18, ease: SOLAR_EASE }}
                    className="hover:bg-[#F8FAFC]/70"
                  >
                    <td className="py-3 px-4">
                      <input
                        type="text"
                        value={line.descriptionSnapshot}
                        onChange={(e) =>
                          handleLineChange(line.id, 'descriptionSnapshot', e.target.value)
                        }
                        className="w-full text-sm font-semibold text-[#0F172A] bg-transparent focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#0B5FFF] rounded-lg px-2 py-1 -mx-2"
                      />
                    </td>
                    <td className="py-3 px-3">
                      <input
                        type="text"
                        value={line.unitSnapshot}
                        onChange={(e) =>
                          handleLineChange(line.id, 'unitSnapshot', e.target.value)
                        }
                        className="w-full h-9 px-2 rounded-lg border border-[#E2E8F0] text-xs font-medium text-[#64748B]"
                      />
                    </td>
                    <td className="py-3 px-3 text-right">
                      <input
                        type="number"
                        min={0}
                        value={line.qty}
                        onChange={(e) => handleLineChange(line.id, 'qty', e.target.value)}
                        className="w-20 h-9 px-2 text-right rounded-lg border border-[#E2E8F0] text-sm font-semibold tabular-nums"
                      />
                    </td>
                    <td className="py-3 px-3 text-right">
                      <input
                        type="number"
                        min={0}
                        value={line.unitPriceSnapshot}
                        onChange={(e) =>
                          handleLineChange(line.id, 'unitPriceSnapshot', e.target.value)
                        }
                        className="w-32 h-9 px-2 text-right rounded-lg border border-[#E2E8F0] text-sm font-semibold tabular-nums"
                      />
                    </td>
                    <td className="py-3 px-4 text-right text-sm font-bold text-[#0F172A] tabular-nums">
                      {formatPKR(lineTotal)}
                    </td>
                    <td className="py-3 px-2 text-center">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.88 }}
                        onClick={() => handleRemoveLine(line.id)}
                        className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#EF4444] cursor-pointer"
                        aria-label="Remove line"
                      >
                        <Trash2 className="w-4 h-4" />
                      </motion.button>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Mobile Line Cards */}
      <div className="md:hidden space-y-3">
        <AnimatePresence initial={false}>
          {lines.map((line) => (
            <motion.div
              key={line.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.18, ease: SOLAR_EASE }}
              className="elevated-card p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <input
                  type="text"
                  value={line.descriptionSnapshot}
                  onChange={(e) =>
                    handleLineChange(line.id, 'descriptionSnapshot', e.target.value)
                  }
                  className="flex-1 text-sm font-semibold text-[#0F172A]"
                />
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => handleRemoveLine(line.id)}
                  className="p-1 text-[#94A3B8] hover:text-[#EF4444]"
                >
                  <Trash2 className="w-4 h-4" />
                </motion.button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] text-[#64748B] mb-1">Qty</label>
                  <input
                    type="number"
                    min={0}
                    value={line.qty}
                    onChange={(e) => handleLineChange(line.id, 'qty', e.target.value)}
                    className="w-full h-10 px-2 rounded-lg border border-[#E2E8F0] text-sm font-semibold tabular-nums"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] text-[#64748B] mb-1">
                    Unit Price (PKR / {line.unitSnapshot})
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={line.unitPriceSnapshot}
                    onChange={(e) =>
                      handleLineChange(line.id, 'unitPriceSnapshot', e.target.value)
                    }
                    className="w-full h-10 px-2.5 rounded-lg border border-[#E2E8F0] text-sm font-semibold tabular-nums"
                  />
                </div>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-[#E2E8F0] text-xs">
                <span className="text-[#64748B]">Line Total</span>
                <span className="font-bold text-[#0F172A] tabular-nums">
                  {formatPKR(line.qty * line.unitPriceSnapshot)}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Discount, Tax & Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 elevated-card p-4 sm:p-5">
          <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
            Terms, Warranty & Payment Schedule
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
          />
        </div>

        <div className="lg:col-span-5 elevated-card p-4 sm:p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">
                Discount (PKR)
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                value={discount}
                onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))}
                className="w-full h-10 px-3 rounded-xl border border-[#E2E8F0] text-sm font-semibold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">
                Tax / GST (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={taxPercent}
                onChange={(e) =>
                  setTaxPercent(Math.max(0, Math.min(100, Number(e.target.value) || 0)))
                }
                className="w-full h-10 px-3 rounded-xl border border-[#E2E8F0] text-sm font-semibold tabular-nums"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-[#E2E8F0] space-y-1 text-xs">
            <div className="flex justify-between text-[#64748B]">
              <span>Subtotal</span>
              <span className="font-semibold text-[#0F172A] tabular-nums">
                {formatPKR(totals.subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Discount</span>
              <span className="font-semibold text-[#10B981] tabular-nums">
                − {formatPKR(totals.discount)}
              </span>
            </div>
            {totals.taxAmount > 0 && (
              <div className="flex justify-between text-[#64748B]">
                <span>Tax ({taxPercent}%)</span>
                <span className="font-semibold text-[#0F172A] tabular-nums">
                  + {formatPKR(totals.taxAmount)}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sticky Glass Summary Bar */}
      <motion.div
        variants={stickyBarVariants}
        initial="hidden"
        animate="show"
        className="fixed bottom-[64px] lg:bottom-4 inset-x-0 lg:left-64 z-20 px-3 sm:px-6 pointer-events-none"
      >
        <div className="max-w-[1160px] mx-auto pointer-events-auto glass-strong rounded-2xl p-3.5 sm:px-6 sm:py-4 border border-[#CBD5E1]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center justify-between sm:justify-start gap-6">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Quotation Total
              </div>
              <AnimatedNumber
                value={formatPKR(totals.total)}
                className="text-xl sm:text-2xl font-extrabold text-[#0B5FFF]"
              />
            </div>
            <div className="hidden sm:block text-xs text-[#64748B] border-l border-[#E2E8F0] pl-5 tabular-nums">
              <div>Subtotal: {formatPKR(totals.subtotal)}</div>
              <div>Discount: {formatPKR(totals.discount)}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={buttonTap}
              onClick={() => handleSaveQuote('Draft')}
              className="h-11 px-4 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] cursor-pointer"
            >
              Save Draft
            </motion.button>
            <motion.button
              type="button"
              whileTap={buttonTap}
              onClick={() => handleSaveQuote('Pending')}
              className="flex-1 sm:flex-none h-11 px-5 rounded-xl bg-[#0B5FFF] hover:bg-[#0842C0] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm shadow-[#0B5FFF]/30 cursor-pointer"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Issue Quotation</span>
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Rate Catalog Picker Modal */}
      <Modal
        open={showCatalogModal}
        onClose={() => setShowCatalogModal(false)}
        title="Add Item from Rate Catalog"
        subtitle="Items are copied as immutable snapshot lines"
        maxWidth="lg"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={catalogSearch}
              onChange={(e) => setCatalogSearch(e.target.value)}
              placeholder="Search panels, inverters, batteries, labour..."
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E2E8F0] text-sm"
            />
          </div>

          <div className="divide-y divide-[#E2E8F0] max-h-[360px] overflow-y-auto">
            {filteredRates.map((rate) => {
              const alreadyAdded = lines.some((l) => l.rateId === rate.id);
              return (
                <div
                  key={rate.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#475569]">
                        {rate.category}
                      </span>
                      <span className="text-sm font-semibold text-[#0F172A] truncate">
                        {rate.itemName}
                      </span>
                    </div>
                    <div className="text-xs text-[#64748B] mt-0.5 tabular-nums">
                      {formatPKR(rate.unitPrice)} / {rate.unit}
                    </div>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={buttonTap}
                    onClick={() => handleAddFromRate(rate)}
                    className={`h-9 px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer ${
                      alreadyAdded
                        ? 'bg-[#D1FAE5] text-[#065F46]'
                        : 'bg-[#E8F0FF] text-[#0B5FFF] hover:bg-[#0B5FFF] hover:text-white'
                    }`}
                  >
                    {alreadyAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Add Again</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </>
                    )}
                  </motion.button>
                </div>
              );
            })}
          </div>
        </div>
      </Modal>
    </div>
  );
};
