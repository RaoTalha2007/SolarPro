import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BatteryCharging,
  ChevronDown,
  Cpu,
  FilePlus2,
  Save,
  Sun,
} from 'lucide-react';
import { useSolarPro } from '../context/SolarProContext';
import { BatteryChemistry, QuoteLine, SystemType } from '../types/solar';
import { calcLoadTotals, calcSystemEstimate, formatNumber } from '../utils/calculations';
import { AnimatedNumber } from '../components/ui/AnimatedNumber';
import {
  SOLAR_EASE,
  buttonTap,
  createStaggerContainer,
  kpiCardVariants,
} from '../motion/variants';

const estimatorCardsStagger = createStaggerContainer(0.05, 0.03);

export const SystemEstimatorScreen: React.FC = () => {
  const {
    loads,
    clients,
    rates,
    activeLoadId,
    setActiveLoadId,
    activeAssumptions,
    setActiveAssumptions,
    saveSystemDesign,
    setQuoteDraftPrefill,
    navigate,
  } = useSolarPro();

  const activeLoad = useMemo(
    () => loads.find((l) => l.id === activeLoadId) || loads[0],
    [loads, activeLoadId]
  );
  const client = clients.find((c) => c.id === activeLoad.clientId);

  const loadTotals = useMemo(
    () => calcLoadTotals(activeLoad.appliances, activeLoad.demandFactor),
    [activeLoad.appliances, activeLoad.demandFactor]
  );

  const estimate = useMemo(
    () =>
      calcSystemEstimate(
        loadTotals.effectiveWatts,
        loadTotals.effectiveDailyKWh,
        activeAssumptions
      ),
    [loadTotals.effectiveWatts, loadTotals.effectiveDailyKWh, activeAssumptions]
  );

  const [showAssumptionsMath, setShowAssumptionsMath] = useState(false);

  const handleChemistryChange = (chemistry: BatteryChemistry) => {
    const defaults: Record<BatteryChemistry, { dod: number; eff: number }> = {
      LiFePO4: { dod: 80, eff: 92 },
      'Tubular Lead-Acid': { dod: 50, eff: 80 },
      GEL: { dod: 60, eff: 85 },
    };
    setActiveAssumptions((prev) => ({
      ...prev,
      chemistry,
      dodPercent: defaults[chemistry].dod,
      efficiencyPercent: defaults[chemistry].eff,
    }));
  };

  const buildDesignObject = () => ({
    loadId: activeLoad.id,
    clientId: activeLoad.clientId,
    name: `${estimate.inverterKw}kW ${activeAssumptions.systemType}${
      activeAssumptions.systemType !== 'On-grid' && estimate.nominalBatteryKWh > 0
        ? ` + ${estimate.nominalBatteryKWh}kWh ${activeAssumptions.chemistry}`
        : ''
    }`,
    assumptions: { ...activeAssumptions },
    pvKw: estimate.pvKw,
    panelCount: estimate.panelCount,
    inverterKw: estimate.inverterKw,
    batteryKwh: estimate.nominalBatteryKWh,
    batteryAh: estimate.batteryAh,
    estimatedBackupHours: estimate.estimatedBackupHours,
  });

  const handleSaveDesign = () => {
    saveSystemDesign(buildDesignObject());
  };

  const handleCreateQuotation = () => {
    const saved = saveSystemDesign(buildDesignObject());
    const activeRates = rates.filter((r) => r.active);
    const panelRate = activeRates.find((r) => r.category === 'Panel') || activeRates[0];
    const inverterRate =
      activeRates.find(
        (r) =>
          r.category === 'Inverter' &&
          (activeAssumptions.systemType === 'On-grid'
            ? r.itemName.toLowerCase().includes('on-grid')
            : r.itemName.toLowerCase().includes('hybrid'))
      ) || activeRates.find((r) => r.category === 'Inverter');
    const batteryRate = activeRates.find(
      (r) =>
        r.category === 'Battery' &&
        (activeAssumptions.chemistry === 'LiFePO4'
          ? r.itemName.toLowerCase().includes('lifepo4')
          : r.itemName.toLowerCase().includes('tubular'))
    );
    const structureRate = activeRates.find(
      (r) => r.category === 'Mounting & BOS' && r.unit === 'panel'
    );
    const bosKitRate = activeRates.find(
      (r) => r.category === 'Mounting & BOS' && r.unit === 'kit'
    );
    const labourRate = activeRates.find(
      (r) => r.category === 'Labour' && r.unit === 'kW'
    );

    const lines: QuoteLine[] = [];
    if (panelRate && estimate.panelCount > 0) {
      lines.push({
        id: `ql-${Date.now()}-1`,
        rateId: panelRate.id,
        category: panelRate.category,
        descriptionSnapshot: panelRate.itemName,
        unitSnapshot: panelRate.unit,
        qty: estimate.panelCount,
        unitPriceSnapshot: panelRate.unitPrice,
      });
    }
    if (inverterRate && estimate.inverterKw > 0) {
      lines.push({
        id: `ql-${Date.now()}-2`,
        rateId: inverterRate.id,
        category: inverterRate.category,
        descriptionSnapshot: inverterRate.itemName,
        unitSnapshot: inverterRate.unit,
        qty: 1,
        unitPriceSnapshot: inverterRate.unitPrice,
      });
    }
    if (
      activeAssumptions.systemType !== 'On-grid' &&
      batteryRate &&
      estimate.nominalBatteryKWh > 0
    ) {
      const unitKwh = activeAssumptions.chemistry === 'LiFePO4' ? 5.12 : 2.76;
      const qty = Math.max(1, Math.ceil(estimate.nominalBatteryKWh / unitKwh));
      lines.push({
        id: `ql-${Date.now()}-3`,
        rateId: batteryRate.id,
        category: batteryRate.category,
        descriptionSnapshot: batteryRate.itemName,
        unitSnapshot: batteryRate.unit,
        qty,
        unitPriceSnapshot: batteryRate.unitPrice,
      });
    }
    if (structureRate && estimate.panelCount > 0) {
      lines.push({
        id: `ql-${Date.now()}-4`,
        rateId: structureRate.id,
        category: structureRate.category,
        descriptionSnapshot: structureRate.itemName,
        unitSnapshot: structureRate.unit,
        qty: estimate.panelCount,
        unitPriceSnapshot: structureRate.unitPrice,
      });
    }
    if (bosKitRate) {
      lines.push({
        id: `ql-${Date.now()}-5`,
        rateId: bosKitRate.id,
        category: bosKitRate.category,
        descriptionSnapshot: bosKitRate.itemName,
        unitSnapshot: bosKitRate.unit,
        qty: 1,
        unitPriceSnapshot: bosKitRate.unitPrice,
      });
    }
    if (labourRate && estimate.inverterKw > 0) {
      lines.push({
        id: `ql-${Date.now()}-6`,
        rateId: labourRate.id,
        category: labourRate.category,
        descriptionSnapshot: labourRate.itemName,
        unitSnapshot: labourRate.unit,
        qty: Math.ceil(estimate.inverterKw),
        unitPriceSnapshot: labourRate.unitPrice,
      });
    }

    setQuoteDraftPrefill({
      clientId: activeLoad.clientId,
      designId: saved.id,
      lines,
    });
    navigate('quotation-create');
  };

  const backupProgressPct =
    activeAssumptions.targetBackupHours > 0
      ? Math.min(
          100,
          Math.round(
            (estimate.estimatedBackupHours / activeAssumptions.targetBackupHours) * 100
          )
        )
      : 0;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
              System & Battery Estimator
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FEF3C7] text-[#92400E]">
              Preliminary Estimate
            </span>
          </div>
          <p className="text-sm text-[#64748B] mt-0.5">
            Adjust site irradiation, panel wattage, and battery DoD assumptions live.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            whileTap={buttonTap}
            onClick={handleSaveDesign}
            className="h-10 px-4 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#0B5FFF] text-xs font-semibold text-[#0F172A] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4 text-[#0B5FFF]" />
            <span>Save Design</span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={buttonTap}
            onClick={handleCreateQuotation}
            className="h-10 px-4 rounded-xl bg-[#0B5FFF] hover:bg-[#0842C0] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <FilePlus2 className="w-4 h-4" />
            <span>Create Quote</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Warning Banner */}
      <div className="rounded-xl border border-[#F59E0B]/40 bg-[#FEF3C7]/60 px-4 py-3 flex items-start gap-3 text-xs text-[#92400E]">
        <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
        <div>
          <strong>Preliminary estimate only — not a certified engineering design.</strong> Verify
          roof shading, inverter MPPT string voltage limits, and surge currents before final
          procurement.
        </div>
      </div>

      {/* Source Load Selector */}
      <div className="elevated-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1">
          <label className="block text-xs font-semibold text-[#64748B] mb-1">
            Source Load Calculation
          </label>
          <select
            value={activeLoad.id}
            onChange={(e) => setActiveLoadId(e.target.value)}
            className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-sm font-semibold text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
          >
            {loads.map((l) => (
              <option key={l.id} value={l.id}>
                {l.id} — {l.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-6 px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <div>
            <div className="text-[11px] font-medium text-[#64748B]">Client</div>
            <div className="text-xs font-bold text-[#0F172A]">{client?.name}</div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-[#64748B]">Effective Load</div>
            <div className="text-sm font-bold text-[#0F172A] tabular-nums">
              {formatNumber(loadTotals.effectiveKw, 2)} kW
            </div>
          </div>
          <div>
            <div className="text-[11px] font-medium text-[#64748B]">Daily Energy</div>
            <div className="text-sm font-bold text-[#0B5FFF] tabular-nums">
              {formatNumber(loadTotals.effectiveDailyKWh, 1)} kWh
            </div>
          </div>
        </div>
      </div>

      {/* Staggered Big Estimated Output Cards */}
      <motion.div
        variants={estimatorCardsStagger}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <motion.div
          variants={kpiCardVariants}
          className="elevated-card p-5 border-t-4 border-t-[#0B5FFF]"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
            <span>ESTIMATED PV ARRAY</span>
            <Sun className="w-4 h-4 text-[#F59E0B]" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <AnimatedNumber
              value={formatNumber(estimate.pvKw, 2)}
              className="text-3xl font-extrabold text-[#0F172A]"
            />
            <span className="text-sm font-semibold text-[#64748B]">kW</span>
          </div>
          <div className="mt-2 text-xs font-medium text-[#0B5FFF] tabular-nums">
            {estimate.panelCount} × {activeAssumptions.panelWatt}W panels
          </div>
        </motion.div>

        <motion.div
          variants={kpiCardVariants}
          className="elevated-card p-5 border-t-4 border-t-[#0F172A]"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
            <span>SUGGESTED INVERTER</span>
            <Cpu className="w-4 h-4 text-[#0B5FFF]" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <AnimatedNumber
              value={formatNumber(estimate.inverterKw, 1)}
              className="text-3xl font-extrabold text-[#0F172A]"
            />
            <span className="text-sm font-semibold text-[#64748B]">kW</span>
          </div>
          <div className="mt-2 text-xs font-medium text-[#64748B]">
            {activeAssumptions.systemType} architecture
          </div>
        </motion.div>

        <motion.div
          variants={kpiCardVariants}
          className="elevated-card p-5 border-t-4 border-t-[#10B981]"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
            <span>BATTERY BANK</span>
            <BatteryCharging className="w-4 h-4 text-[#10B981]" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <AnimatedNumber
              value={
                activeAssumptions.systemType === 'On-grid'
                  ? '0.0'
                  : formatNumber(estimate.nominalBatteryKWh, 2)
              }
              className="text-3xl font-extrabold text-[#0F172A]"
            />
            <span className="text-sm font-semibold text-[#64748B]">kWh</span>
          </div>
          <div className="mt-2 text-xs font-medium text-[#64748B] tabular-nums">
            {activeAssumptions.systemType === 'On-grid'
              ? 'No battery required (On-grid)'
              : `${estimate.batteryAh} Ah @ ${activeAssumptions.batteryVoltage}V (${activeAssumptions.chemistry})`}
          </div>
        </motion.div>

        <motion.div
          variants={kpiCardVariants}
          className="elevated-card p-5 border-t-4 border-t-[#F59E0B]"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[#64748B]">
            <span>EST. BACKUP TIME</span>
            <span className="text-[11px] font-semibold text-[#F59E0B] tabular-nums">
              {estimate.backupLoadKw} kW load
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <AnimatedNumber
              value={
                activeAssumptions.systemType === 'On-grid'
                  ? '0.0'
                  : formatNumber(estimate.estimatedBackupHours, 1)
              }
              className="text-3xl font-extrabold text-[#0F172A]"
            />
            <span className="text-sm font-semibold text-[#64748B]">hrs</span>
          </div>
          <div className="mt-3 h-1.5 rounded-full bg-[#F1F5F9] overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-[#10B981]"
              initial={{ width: 0 }}
              animate={{
                width: `${activeAssumptions.systemType === 'On-grid' ? 0 : backupProgressPct}%`,
              }}
              transition={{ duration: 0.35, ease: SOLAR_EASE }}
            />
          </div>
        </motion.div>
      </motion.div>

      {/* Assumptions Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 elevated-card p-5 space-y-4">
          <h2 className="text-base font-semibold text-[#0F172A]">PV & Inverter Assumptions</h2>

          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-2">
              System Architecture
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Hybrid', 'On-grid', 'Off-grid'] as SystemType[]).map((type) => {
                const active = activeAssumptions.systemType === type;
                return (
                  <motion.button
                    key={type}
                    type="button"
                    whileTap={buttonTap}
                    onClick={() =>
                      setActiveAssumptions((prev) => ({ ...prev, systemType: type }))
                    }
                    className={`h-11 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0B5FFF] border-[#0B5FFF] text-white'
                        : 'bg-white border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    {type}
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Peak Sun Hours
              </label>
              <input
                type="number"
                min={2}
                max={8}
                step={0.1}
                value={activeAssumptions.peakSunHours}
                onChange={(e) =>
                  setActiveAssumptions((prev) => ({
                    ...prev,
                    peakSunHours: Math.max(1, Number(e.target.value) || 4),
                  }))
                }
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Performance Ratio
              </label>
              <input
                type="number"
                min={0.5}
                max={0.95}
                step={0.01}
                value={activeAssumptions.performanceRatio}
                onChange={(e) =>
                  setActiveAssumptions((prev) => ({
                    ...prev,
                    performanceRatio: Math.max(
                      0.4,
                      Math.min(0.95, Number(e.target.value) || 0.78)
                    ),
                  }))
                }
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Panel Watt (W)
              </label>
              <select
                value={activeAssumptions.panelWatt}
                onChange={(e) =>
                  setActiveAssumptions((prev) => ({
                    ...prev,
                    panelWatt: Number(e.target.value),
                  }))
                }
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-white text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              >
                <option value={550}>550 W</option>
                <option value={580}>580 W</option>
                <option value={585}>585 W</option>
                <option value={610}>610 W</option>
                <option value={700}>700 W</option>
              </select>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 elevated-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#0F172A]">Battery Bank Assumptions</h2>
            {activeAssumptions.systemType === 'On-grid' && (
              <span className="text-xs font-medium text-[#64748B]">Disabled for On-grid</span>
            )}
          </div>

          <div
            className={
              activeAssumptions.systemType === 'On-grid'
                ? 'opacity-45 pointer-events-none space-y-4'
                : 'space-y-4'
            }
          >
            <div className="grid grid-cols-3 gap-2">
              {(['LiFePO4', 'Tubular Lead-Acid', 'GEL'] as BatteryChemistry[]).map((chem) => {
                const active = activeAssumptions.chemistry === chem;
                return (
                  <motion.button
                    key={chem}
                    type="button"
                    whileTap={buttonTap}
                    onClick={() => handleChemistryChange(chem)}
                    className={`h-11 px-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#E8F0FF] border-[#0B5FFF] text-[#0B5FFF]'
                        : 'bg-white border-[#E2E8F0] text-[#64748B]'
                    }`}
                  >
                    {chem}
                  </motion.button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Voltage
                </label>
                <select
                  value={activeAssumptions.batteryVoltage}
                  onChange={(e) =>
                    setActiveAssumptions((prev) => ({
                      ...prev,
                      batteryVoltage: Number(e.target.value) as 12 | 24 | 48,
                    }))
                  }
                  className="w-full h-11 px-2.5 rounded-xl border border-[#E2E8F0] bg-white text-sm font-semibold tabular-nums"
                >
                  <option value={12}>12 V</option>
                  <option value={24}>24 V</option>
                  <option value={48}>48 V</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  DoD (%)
                </label>
                <input
                  type="number"
                  min={20}
                  max={95}
                  value={activeAssumptions.dodPercent}
                  onChange={(e) =>
                    setActiveAssumptions((prev) => ({
                      ...prev,
                      dodPercent: Math.max(20, Math.min(95, Number(e.target.value) || 80)),
                    }))
                  }
                  className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm font-semibold tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Eff. (%)
                </label>
                <input
                  type="number"
                  min={50}
                  max={99}
                  value={activeAssumptions.efficiencyPercent}
                  onChange={(e) =>
                    setActiveAssumptions((prev) => ({
                      ...prev,
                      efficiencyPercent: Math.max(
                        50,
                        Math.min(99, Number(e.target.value) || 92)
                      ),
                    }))
                  }
                  className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm font-semibold tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Backup Hrs
                </label>
                <input
                  type="number"
                  min={0}
                  max={24}
                  step={0.5}
                  value={activeAssumptions.targetBackupHours}
                  onChange={(e) =>
                    setActiveAssumptions((prev) => ({
                      ...prev,
                      targetBackupHours: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm font-semibold tabular-nums"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-[#64748B]">
                  Critical Backup Load Share (% of connected load)
                </span>
                <span className="font-bold text-[#0B5FFF] tabular-nums">
                  {activeAssumptions.backupLoadSharePercent}% ({estimate.backupLoadKw} kW)
                </span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                step={5}
                value={activeAssumptions.backupLoadSharePercent}
                onChange={(e) =>
                  setActiveAssumptions((prev) => ({
                    ...prev,
                    backupLoadSharePercent: Number(e.target.value),
                  }))
                }
                className="w-full accent-[#0B5FFF]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Formulas & Assumptions */}
      <div className="elevated-card overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAssumptionsMath((s) => !s)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-sm font-semibold text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
        >
          <span>Transparent Formulas & Calculation Basis</span>
          <motion.span
            animate={{ rotate: showAssumptionsMath ? 180 : 0 }}
            transition={{ duration: 0.2, ease: SOLAR_EASE }}
          >
            <ChevronDown className="w-4 h-4 text-[#64748B]" />
          </motion.span>
        </button>

        <AnimatePresence initial={false}>
          {showAssumptionsMath && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: SOLAR_EASE }}
              className="overflow-hidden"
            >
              <div className="px-5 pb-5 pt-2 border-t border-[#E2E8F0] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#64748B]">
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] space-y-1.5">
                  <div className="font-semibold text-[#0F172A]">PV Array Formula</div>
                  <p className="font-mono">
                    PV kW = Daily kWh / (PSH × PR) = {formatNumber(loadTotals.effectiveDailyKWh, 2)} / (
                    {activeAssumptions.peakSunHours} × {activeAssumptions.performanceRatio}) ={' '}
                    {estimate.rawPvKw} kW
                  </p>
                  <p className="font-mono">
                    Panel Count = CEILING({estimate.rawPvKw * 1000}W / {activeAssumptions.panelWatt}W)
                    = {estimate.panelCount} panels ({estimate.pvKw} kW installed)
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] space-y-1.5">
                  <div className="font-semibold text-[#0F172A]">Battery Sizing Formula</div>
                  <p className="font-mono">
                    Required Energy = {estimate.backupLoadKw} kW ×{' '}
                    {activeAssumptions.targetBackupHours} h = {estimate.requiredBackupEnergyKWh} kWh
                  </p>
                  <p className="font-mono">
                    Nominal Battery = {estimate.requiredBackupEnergyKWh} / (
                    {activeAssumptions.dodPercent / 100} × {activeAssumptions.efficiencyPercent / 100})
                    = {estimate.nominalBatteryKWh} kWh ({estimate.batteryAh} Ah @{' '}
                    {activeAssumptions.batteryVoltage}V)
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
