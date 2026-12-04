import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BatteryCharging,
  Calculator,
  Check,
  Download,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import { useSolarPro } from '../context/SolarProContext';
import { PRESET_APPLIANCES } from '../data/mockData';
import { ApplianceItem } from '../types/solar';
import {
  calcApplianceDailyKWh,
  calcApplianceTotalWatts,
  calcLoadTotals,
  formatNumber,
} from '../utils/calculations';
import { AnimatedNumber } from '../components/ui/AnimatedNumber';
import { Modal } from '../components/ui/Modal';
import {
  SOLAR_EASE,
  buttonTap,
  createStaggerContainer,
  fadeUpItem,
  stickyBarVariants,
} from '../motion/variants';

const sectionStagger = createStaggerContainer(0.045, 0.02);

export const LoadCalculatorScreen: React.FC = () => {
  const {
    clients,
    loads,
    activeLoadId,
    setActiveLoadId,
    saveLoadCalculation,
    createNewLoad,
    navigate,
    pushToast,
  } = useSolarPro();

  const activeLoad = useMemo(
    () => loads.find((l) => l.id === activeLoadId) || loads[0],
    [loads, activeLoadId]
  );

  const [showAddCustomModal, setShowAddCustomModal] = useState(false);
  const [customAppliance, setCustomAppliance] = useState({
    name: '',
    category: 'Cooling' as ApplianceItem['category'],
    quantity: 1,
    wattsEach: 200,
    hoursPerDay: 6,
  });

  const [savedPulse, setSavedPulse] = useState(false);

  const totals = useMemo(
    () => calcLoadTotals(activeLoad.appliances, activeLoad.demandFactor),
    [activeLoad.appliances, activeLoad.demandFactor]
  );

  const updateAppliances = (nextAppliances: ApplianceItem[]) => {
    saveLoadCalculation({
      ...activeLoad,
      appliances: nextAppliances,
    });
  };

  const handleFieldChange = (
    id: string,
    field: keyof Pick<ApplianceItem, 'name' | 'quantity' | 'wattsEach' | 'hoursPerDay'>,
    rawValue: string | number
  ) => {
    const next = activeLoad.appliances.map((item) => {
      if (item.id !== id) return item;
      if (field === 'name') {
        return { ...item, name: String(rawValue) };
      }
      const num = Math.max(0, Number(rawValue) || 0);
      if (field === 'hoursPerDay') {
        return { ...item, hoursPerDay: Math.min(24, num) };
      }
      return { ...item, [field]: num };
    });
    updateAppliances(next);
  };

  const handleStepQty = (id: string, delta: number) => {
    const next = activeLoad.appliances.map((item) =>
      item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
    );
    updateAppliances(next);
  };

  const handleRemoveAppliance = (id: string) => {
    updateAppliances(activeLoad.appliances.filter((a) => a.id !== id));
  };

  const handleAddPreset = (preset: Omit<ApplianceItem, 'id'>) => {
    const existing = activeLoad.appliances.find(
      (a) => a.name.toLowerCase() === preset.name.toLowerCase()
    );
    if (existing) {
      updateAppliances(
        activeLoad.appliances.map((a) =>
          a.id === existing.id ? { ...a, quantity: a.quantity + 1 } : a
        )
      );
      pushToast({
        title: `Incremented ${preset.name}`,
        description: `Quantity is now ${existing.quantity + 1}`,
        variant: 'info',
      });
    } else {
      const created: ApplianceItem = {
        ...preset,
        id: `ap-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      };
      updateAppliances([...activeLoad.appliances, created]);
      pushToast({
        title: `Added ${preset.name}`,
        description: `${preset.wattsEach} W × ${preset.hoursPerDay} hrs/day`,
        variant: 'success',
      });
    }
  };

  const handleAddCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customAppliance.name.trim()) return;
    const created: ApplianceItem = {
      id: `ap-${Date.now()}`,
      name: customAppliance.name.trim(),
      category: customAppliance.category,
      quantity: Math.max(1, Number(customAppliance.quantity) || 1),
      wattsEach: Math.max(0, Number(customAppliance.wattsEach) || 0),
      hoursPerDay: Math.max(0, Math.min(24, Number(customAppliance.hoursPerDay) || 0)),
    };
    updateAppliances([...activeLoad.appliances, created]);
    setShowAddCustomModal(false);
    setCustomAppliance({
      name: '',
      category: 'Cooling',
      quantity: 1,
      wattsEach: 200,
      hoursPerDay: 6,
    });
    pushToast({ title: `Added ${created.name}`, variant: 'success' });
  };

  const handleExportCsv = () => {
    const headers = ['Appliance', 'Qty', 'Watts Each', 'Hours/Day', 'Total Watts', 'Daily kWh'];
    const rows = activeLoad.appliances.map((a) => [
      `"${a.name.replace(/"/g, '""')}"`,
      a.quantity,
      a.wattsEach,
      a.hoursPerDay,
      calcApplianceTotalWatts(a),
      calcApplianceDailyKWh(a).toFixed(2),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeLoad.id}_load_calculation.csv`;
    link.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: 'Load table exported',
      description: `${activeLoad.id}_load_calculation.csv downloaded.`,
      variant: 'success',
    });
  };

  const handleSaveSnapshot = () => {
    setSavedPulse(true);
    setTimeout(() => setSavedPulse(false), 1200);
    pushToast({
      title: 'Load worksheet saved',
      description: `${formatNumber(totals.effectiveKw, 2)} kW connected · ${formatNumber(
        totals.effectiveDailyKWh,
        1
      )} kWh/day`,
      variant: 'success',
    });
  };

  const topConsumer = useMemo(() => {
    if (activeLoad.appliances.length === 0) return null;
    return [...activeLoad.appliances].sort(
      (a, b) => calcApplianceDailyKWh(b) - calcApplianceDailyKWh(a)
    )[0];
  }, [activeLoad.appliances]);

  return (
    <motion.div
      variants={sectionStagger}
      initial="hidden"
      animate="show"
      className="space-y-5 pb-28 sm:pb-24"
    >
      {/* Page Header */}
      <motion.div
        variants={fadeUpItem}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
              Load Calculator
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#E8F0FF] text-[#0B5FFF] font-mono">
              {activeLoad.id}
            </span>
          </div>
          <p className="text-sm text-[#64748B] mt-0.5">
            Capture customer appliances to compute connected load (W) and daily consumption (kWh).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <motion.button
            type="button"
            whileTap={buttonTap}
            onClick={handleExportCsv}
            className="h-10 px-3.5 rounded-xl bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#64748B]" />
            <span>Export CSV</span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={buttonTap}
            onClick={() => createNewLoad(activeLoad.clientId)}
            className="h-10 px-3.5 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#0B5FFF] text-xs font-semibold text-[#0B5FFF] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Worksheet</span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={buttonTap}
            onClick={() => setShowAddCustomModal(true)}
            className="h-10 px-4 rounded-xl bg-[#0B5FFF] hover:bg-[#0842C0] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Appliance</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Worksheet & Client Context Card */}
      <motion.div variants={fadeUpItem} className="elevated-card p-4 sm:p-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4">
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
              Active Worksheet
            </label>
            <select
              value={activeLoad.id}
              onChange={(e) => setActiveLoadId(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm font-medium text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
            >
              {loads.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.id} — {l.title}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
              Linked Client
            </label>
            <select
              value={activeLoad.clientId}
              onChange={(e) =>
                saveLoadCalculation({ ...activeLoad, clientId: e.target.value })
              }
              className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-white text-sm font-medium text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.city})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-[#64748B]">
                Demand / Diversity Factor
              </label>
              <span className="text-xs font-bold text-[#0B5FFF] tabular-nums">
                {Math.round(activeLoad.demandFactor * 100)}%
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[0.75, 0.85, 0.9, 1.0].map((factor) => {
                const selected = Math.abs(activeLoad.demandFactor - factor) < 0.01;
                return (
                  <motion.button
                    key={factor}
                    type="button"
                    whileTap={buttonTap}
                    onClick={() =>
                      saveLoadCalculation({ ...activeLoad, demandFactor: factor })
                    }
                    className={`h-11 rounded-xl text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                      selected
                        ? 'bg-[#E8F0FF] border-[#0B5FFF] text-[#0B5FFF]'
                        : 'bg-white border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    {Math.round(factor * 100)}%
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Quick-Add Preset Appliances */}
      <motion.div variants={fadeUpItem} className="elevated-card p-4">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
            <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span>Quick-Add Common Appliances</span>
          </div>
          <span className="text-[11px] text-[#64748B]">Tap to add or increment qty</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {PRESET_APPLIANCES.slice(0, 8).map((preset) => (
            <motion.button
              key={preset.name}
              type="button"
              whileTap={buttonTap}
              onClick={() => handleAddPreset(preset)}
              className="px-3 py-1.5 rounded-full bg-[#F8FAFC] hover:bg-[#E8F0FF] border border-[#E2E8F0] hover:border-[#0B5FFF]/40 text-xs font-medium text-[#0F172A] hover:text-[#0B5FFF] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#0B5FFF]" />
              <span>{preset.name}</span>
              <span className="text-[11px] text-[#64748B] tabular-nums">
                ({preset.wattsEach}W)
              </span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Appliances List — Empty State or Responsive Table/Cards */}
      {activeLoad.appliances.length === 0 ? (
        <motion.div variants={fadeUpItem} className="elevated-card p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#E8F0FF] text-[#0B5FFF] flex items-center justify-center mx-auto mb-3">
            <Calculator className="w-6 h-6" />
          </div>
          <h2 className="text-base font-semibold text-[#0F172A]">
            No appliances added yet
          </h2>
          <p className="text-sm text-[#64748B] mt-1 max-w-md mx-auto">
            Tap any quick-add chip above or add a custom appliance to compute Total Watts and
            Daily kWh.
          </p>
          <motion.button
            type="button"
            whileTap={buttonTap}
            onClick={() => setShowAddCustomModal(true)}
            className="mt-4 h-11 px-5 rounded-xl bg-[#0B5FFF] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add First Appliance</span>
          </motion.button>
        </motion.div>
      ) : (
        <>
          {/* Desktop Table View */}
          <motion.div variants={fadeUpItem} className="hidden md:block elevated-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    <th className="py-3.5 px-4">Appliance</th>
                    <th className="py-3.5 px-3 text-center w-36">Qty</th>
                    <th className="py-3.5 px-3 text-right w-32">Watts Each</th>
                    <th className="py-3.5 px-3 text-right w-32">Hours / Day</th>
                    <th className="py-3.5 px-3 text-right w-32">Total Watts</th>
                    <th className="py-3.5 px-4 text-right w-36">Daily Energy</th>
                    <th className="py-3.5 px-3 text-center w-14"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  <AnimatePresence initial={false}>
                    {activeLoad.appliances.map((item) => {
                      const rowWatts = calcApplianceTotalWatts(item);
                      const rowKWh = calcApplianceDailyKWh(item);
                      const sharePct =
                        totals.dailyKWh > 0 ? Math.round((rowKWh / totals.dailyKWh) * 100) : 0;

                      return (
                        <motion.tr
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -12 }}
                          transition={{ duration: 0.18, ease: SOLAR_EASE }}
                          className="hover:bg-[#F8FAFC]/70 transition-colors"
                        >
                          <td className="py-3 px-4">
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) =>
                                handleFieldChange(item.id, 'name', e.target.value)
                              }
                              aria-label="Appliance name"
                              className="w-full bg-transparent text-sm font-semibold text-[#0F172A] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#0B5FFF] rounded-lg px-2 py-1 -mx-2"
                            />
                            <div className="mt-1 flex items-center gap-2">
                              <div className="h-1.5 w-24 rounded-full bg-[#F1F5F9] overflow-hidden">
                                <motion.div
                                  className="h-full rounded-full bg-[#0B5FFF]"
                                  initial={false}
                                  animate={{ width: `${Math.min(100, sharePct)}%` }}
                                  transition={{ duration: 0.25, ease: SOLAR_EASE }}
                                />
                              </div>
                              <span className="text-[11px] text-[#64748B] tabular-nums">
                                {sharePct}% of daily kWh
                              </span>
                            </div>
                          </td>

                          <td className="py-3 px-3">
                            <div className="flex items-center justify-center gap-1">
                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.88 }}
                                onClick={() => handleStepQty(item.id, -1)}
                                className="w-8 h-8 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F1F5F9] flex items-center justify-center text-[#64748B] cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </motion.button>
                              <input
                                type="number"
                                min={0}
                                value={item.quantity}
                                onChange={(e) =>
                                  handleFieldChange(item.id, 'quantity', e.target.value)
                                }
                                className="w-12 h-8 text-center rounded-lg border border-[#E2E8F0] bg-white text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                              />
                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.88 }}
                                onClick={() => handleStepQty(item.id, 1)}
                                className="w-8 h-8 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F1F5F9] flex items-center justify-center text-[#0B5FFF] cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </motion.button>
                            </div>
                          </td>

                          <td className="py-3 px-3 text-right">
                            <div className="inline-flex items-center gap-1">
                              <input
                                type="number"
                                min={0}
                                value={item.wattsEach}
                                onChange={(e) =>
                                  handleFieldChange(item.id, 'wattsEach', e.target.value)
                                }
                                className="w-20 h-9 px-2 text-right rounded-lg border border-[#E2E8F0] bg-white text-sm font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                              />
                              <span className="text-xs text-[#64748B]">W</span>
                            </div>
                          </td>

                          <td className="py-3 px-3 text-right">
                            <div className="inline-flex items-center gap-1">
                              <input
                                type="number"
                                min={0}
                                max={24}
                                step={0.5}
                                value={item.hoursPerDay}
                                onChange={(e) =>
                                  handleFieldChange(item.id, 'hoursPerDay', e.target.value)
                                }
                                className="w-16 h-9 px-2 text-right rounded-lg border border-[#E2E8F0] bg-white text-sm font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                              />
                              <span className="text-xs text-[#64748B]">h</span>
                            </div>
                          </td>

                          <td className="py-3 px-3 text-right font-semibold text-sm text-[#0F172A] tabular-nums">
                            {rowWatts.toLocaleString()} W
                          </td>

                          <td className="py-3 px-4 text-right font-bold text-sm text-[#0B5FFF] tabular-nums">
                            {formatNumber(rowKWh, 2)} kWh
                          </td>

                          <td className="py-3 px-3 text-center">
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.88 }}
                              onClick={() => handleRemoveAppliance(item.id)}
                              aria-label={`Remove ${item.name}`}
                              className="p-2 rounded-lg text-[#94A3B8] hover:text-[#EF4444] hover:bg-[#FEE2E2]/60 transition-colors cursor-pointer"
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
          </motion.div>

          {/* Mobile Card List View */}
          <div className="md:hidden space-y-3">
            <AnimatePresence initial={false}>
              {activeLoad.appliances.map((item) => {
                const rowWatts = calcApplianceTotalWatts(item);
                const rowKWh = calcApplianceDailyKWh(item);
                return (
                  <motion.div
                    key={item.id}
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
                        value={item.name}
                        onChange={(e) => handleFieldChange(item.id, 'name', e.target.value)}
                        className="flex-1 text-sm font-semibold text-[#0F172A] bg-transparent focus:outline-none focus:ring-2 focus:ring-[#0B5FFF] rounded-lg px-1 -mx-1"
                      />
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.88 }}
                        onClick={() => handleRemoveAppliance(item.id)}
                        className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#EF4444]"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </motion.button>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                          Qty
                        </label>
                        <div className="flex items-center border border-[#E2E8F0] rounded-xl overflow-hidden h-11 bg-white">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.88 }}
                            onClick={() => handleStepQty(item.id, -1)}
                            className="w-9 h-full flex items-center justify-center text-[#64748B] active:bg-[#F1F5F9]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </motion.button>
                          <input
                            type="number"
                            min={0}
                            value={item.quantity}
                            onChange={(e) =>
                              handleFieldChange(item.id, 'quantity', e.target.value)
                            }
                            className="w-full text-center text-sm font-semibold tabular-nums focus:outline-none"
                          />
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.88 }}
                            onClick={() => handleStepQty(item.id, 1)}
                            className="w-9 h-full flex items-center justify-center text-[#0B5FFF] active:bg-[#E8F0FF]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </motion.button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                          Watts Each
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={item.wattsEach}
                          onChange={(e) =>
                            handleFieldChange(item.id, 'wattsEach', e.target.value)
                          }
                          className="w-full h-11 px-2.5 rounded-xl border border-[#E2E8F0] text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                          Hrs / Day
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={24}
                          step={0.5}
                          value={item.hoursPerDay}
                          onChange={(e) =>
                            handleFieldChange(item.id, 'hoursPerDay', e.target.value)
                          }
                          className="w-full h-11 px-2.5 rounded-xl border border-[#E2E8F0] text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-[#E2E8F0] text-xs">
                      <span className="text-[#64748B]">
                        Load:{' '}
                        <strong className="text-[#0F172A] tabular-nums">
                          {rowWatts.toLocaleString()} W
                        </strong>
                      </span>
                      <span className="text-[#0B5FFF] font-bold tabular-nums">
                        {formatNumber(rowKWh, 2)} kWh/day
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </>
      )}

      {/* Load Summary Insights & Notes */}
      <motion.div variants={fadeUpItem} className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 elevated-card p-4 sm:p-5">
          <label className="block text-xs font-semibold text-[#64748B] mb-1.5">
            Site & Load Notes
          </label>
          <textarea
            rows={2}
            value={activeLoad.notes}
            onChange={(e) =>
              saveLoadCalculation({ ...activeLoad, notes: e.target.value })
            }
            placeholder="Record heavy motor surge notes, AC tonnage, or daytime vs nighttime split..."
            className="w-full px-3 py-2 rounded-xl border border-[#E2E8F0] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
          />
        </div>

        <div className="lg:col-span-5 elevated-card p-4 sm:p-5 flex flex-col justify-between bg-[#F8FAFC]/80">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>Raw Connected Load</span>
            <span className="font-semibold text-[#0F172A] tabular-nums">
              {totals.rawTotalWatts.toLocaleString()} W (
              {formatNumber(totals.rawTotalWatts / 1000, 2)} kW)
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-[#64748B] mt-2">
            <span>Demand Factor Applied</span>
            <span className="font-semibold text-[#0B5FFF] tabular-nums">
              × {activeLoad.demandFactor.toFixed(2)}
            </span>
          </div>
          {topConsumer && (
            <div className="flex items-center justify-between text-xs text-[#64748B] mt-2 pt-2 border-t border-[#E2E8F0]">
              <span>Top Energy Consumer</span>
              <span className="font-semibold text-[#0F172A] truncate max-w-[190px]">
                {topConsumer.name} ({formatNumber(calcApplianceDailyKWh(topConsumer), 1)} kWh)
              </span>
            </div>
          )}
        </div>
      </motion.div>

      {/* Sticky Bottom Glass Totals Bar — Smooth Slide-Up Entrance */}
      <motion.div
        variants={stickyBarVariants}
        initial="hidden"
        animate="show"
        className="fixed bottom-[64px] lg:bottom-4 inset-x-0 lg:left-64 z-20 px-3 sm:px-6 pointer-events-none"
      >
        <div className="max-w-[1160px] mx-auto pointer-events-auto glass-strong rounded-2xl p-3.5 sm:px-6 sm:py-4 border border-[#CBD5E1]/70">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Live Animated Totals */}
            <div className="flex items-center justify-between sm:justify-start gap-5 sm:gap-8">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#F59E0B] flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Effective Load
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <AnimatedNumber
                      value={totals.effectiveWatts.toLocaleString()}
                      className="text-xl sm:text-2xl font-extrabold text-[#0F172A]"
                    />
                    <span className="text-xs font-semibold text-[#64748B] tabular-nums">
                      W ({formatNumber(totals.effectiveKw, 2)} kW)
                    </span>
                  </div>
                </div>
              </div>

              <div className="h-9 w-px bg-[#E2E8F0] hidden sm:block" />

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Daily Energy
                </div>
                <div className="flex items-baseline gap-1.5">
                  <AnimatedNumber
                    value={formatNumber(totals.effectiveDailyKWh, 2)}
                    className="text-xl sm:text-2xl font-extrabold text-[#0B5FFF]"
                  />
                  <span className="text-xs font-semibold text-[#0B5FFF]">kWh / day</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                whileTap={buttonTap}
                onClick={handleSaveSnapshot}
                className="h-11 px-3.5 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {savedPulse ? (
                    <motion.span
                      key="saved"
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ duration: 0.15 }}
                      className="inline-flex items-center gap-1.5 text-[#10B981]"
                    >
                      <Check className="w-4 h-4" />
                      <span>Saved</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="save"
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ duration: 0.15 }}
                      className="inline-flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-[#64748B]" />
                      <span>Save</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              <motion.button
                type="button"
                whileTap={buttonTap}
                onClick={() => navigate('estimator')}
                className="flex-1 sm:flex-none h-11 px-5 rounded-xl bg-[#0B5FFF] hover:bg-[#0842C0] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm shadow-[#0B5FFF]/30 transition-colors cursor-pointer"
              >
                <BatteryCharging className="w-4 h-4" />
                <span>Estimate System</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Add Custom Appliance Modal */}
      <Modal
        open={showAddCustomModal}
        onClose={() => setShowAddCustomModal(false)}
        title="Add Custom Appliance"
        subtitle="Enter appliance rating and estimated daily runtime"
      >
        <form onSubmit={handleAddCustomSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Appliance Name *
            </label>
            <input
              type="text"
              required
              value={customAppliance.name}
              onChange={(e) =>
                setCustomAppliance({ ...customAppliance, name: e.target.value })
              }
              placeholder="e.g., Deep Freezer or Microwave Oven"
              className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Quantity
              </label>
              <input
                type="number"
                min={1}
                required
                value={customAppliance.quantity}
                onChange={(e) =>
                  setCustomAppliance({
                    ...customAppliance,
                    quantity: Math.max(1, Number(e.target.value) || 1),
                  })
                }
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Watts Each (W)
              </label>
              <input
                type="number"
                min={1}
                required
                value={customAppliance.wattsEach}
                onChange={(e) =>
                  setCustomAppliance({
                    ...customAppliance,
                    wattsEach: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Hours / Day
              </label>
              <input
                type="number"
                min={0}
                max={24}
                step={0.5}
                required
                value={customAppliance.hoursPerDay}
                onChange={(e) =>
                  setCustomAppliance({
                    ...customAppliance,
                    hoursPerDay: Math.max(0, Math.min(24, Number(e.target.value) || 0)),
                  })
                }
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between text-xs">
            <span className="text-[#64748B]">Preview Contribution</span>
            <span className="font-bold text-[#0B5FFF] tabular-nums">
              {calcApplianceTotalWatts(customAppliance).toLocaleString()} W ·{' '}
              {formatNumber(calcApplianceDailyKWh(customAppliance), 2)} kWh/day
            </span>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setShowAddCustomModal(false)}
              className="h-11 px-4 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#64748B] cursor-pointer"
            >
              Cancel
            </button>
            <motion.button
              type="submit"
              whileTap={buttonTap}
              className="h-11 px-5 rounded-xl bg-[#0B5FFF] hover:bg-[#0842C0] text-white text-sm font-semibold cursor-pointer"
            >
              Add to Load
            </motion.button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
};
