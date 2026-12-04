import {
  ApplianceItem,
  Payment,
  QuoteLine,
  SystemAssumptions,
} from '../types/solar';

export function calcApplianceTotalWatts(item: Pick<ApplianceItem, 'quantity' | 'wattsEach'>): number {
  const qty = Math.max(0, Number(item.quantity) || 0);
  const watts = Math.max(0, Number(item.wattsEach) || 0);
  return Math.round(qty * watts);
}

export function calcApplianceDailyKWh(
  item: Pick<ApplianceItem, 'quantity' | 'wattsEach' | 'hoursPerDay'>
): number {
  const qty = Math.max(0, Number(item.quantity) || 0);
  const watts = Math.max(0, Number(item.wattsEach) || 0);
  const hours = Math.max(0, Math.min(24, Number(item.hoursPerDay) || 0));
  return (qty * watts * hours) / 1000;
}

export function calcLoadTotals(appliances: ApplianceItem[], demandFactor = 1) {
  const rawTotalWatts = appliances.reduce((sum, item) => sum + calcApplianceTotalWatts(item), 0);
  const clampedFactor = Math.max(0.1, Math.min(1, Number(demandFactor) || 1));
  const effectiveWatts = Math.round(rawTotalWatts * clampedFactor);
  const dailyKWh = appliances.reduce((sum, item) => sum + calcApplianceDailyKWh(item), 0);
  const effectiveDailyKWh = dailyKWh * clampedFactor;

  return {
    rawTotalWatts,
    effectiveWatts,
    effectiveKw: effectiveWatts / 1000,
    dailyKWh,
    effectiveDailyKWh,
    totalUnits: appliances.reduce((sum, item) => sum + Math.max(0, item.quantity), 0),
  };
}

export function calcSystemEstimate(
  connectedWatts: number,
  dailyKWh: number,
  assumptions: SystemAssumptions
) {
  const safePsh = Math.max(1, assumptions.peakSunHours || 5);
  const safePr = Math.max(0.4, Math.min(0.95, assumptions.performanceRatio || 0.78));
  const safePanelWatt = Math.max(100, assumptions.panelWatt || 585);
  const safeDod = Math.max(0.2, Math.min(0.95, (assumptions.dodPercent || 80) / 100));
  const safeEff = Math.max(0.5, Math.min(0.99, (assumptions.efficiencyPercent || 92) / 100));
  const backupShare = Math.max(0.1, Math.min(1, (assumptions.backupLoadSharePercent || 60) / 100));

  // PV kW = Daily kWh / (PSH * PR)
  const rawPvKw = dailyKWh > 0 ? dailyKWh / (safePsh * safePr) : 0;
  const panelCount = rawPvKw > 0 ? Math.ceil((rawPvKw * 1000) / safePanelWatt) : 0;
  const pvKw = Number(((panelCount * safePanelWatt) / 1000).toFixed(2));

  // Preliminary inverter sizing: max of peak load (1.2x headroom) or PV capacity, snapped to standard kW steps
  const loadKw = connectedWatts / 1000;
  const minInverterKw = Math.max(loadKw * 1.15, pvKw * 0.9);
  const standardSizes = [1.5, 3, 5, 6, 8, 10, 12, 15, 20, 25, 30, 50];
  const inverterKw =
    minInverterKw <= 0
      ? 0
      : standardSizes.find((s) => s >= minInverterKw) ?? Math.ceil(minInverterKw / 5) * 5;

  // Battery sizing (0 for On-grid)
  const backupLoadKw = loadKw * backupShare;
  const requiredBackupEnergyKWh =
    assumptions.systemType === 'On-grid' ? 0 : backupLoadKw * Math.max(0, assumptions.targetBackupHours);

  const nominalBatteryKWh =
    assumptions.systemType === 'On-grid' || requiredBackupEnergyKWh <= 0
      ? 0
      : Number((requiredBackupEnergyKWh / (safeDod * safeEff)).toFixed(2));

  const batteryAh =
    nominalBatteryKWh > 0
      ? Math.round((nominalBatteryKWh * 1000) / assumptions.batteryVoltage)
      : 0;

  const estimatedBackupHours =
    nominalBatteryKWh > 0 && backupLoadKw > 0
      ? Number(((nominalBatteryKWh * safeDod * safeEff) / backupLoadKw).toFixed(1))
      : 0;

  return {
    pvKw,
    rawPvKw: Number(rawPvKw.toFixed(2)),
    panelCount,
    inverterKw,
    backupLoadKw: Number(backupLoadKw.toFixed(2)),
    requiredBackupEnergyKWh: Number(requiredBackupEnergyKWh.toFixed(2)),
    nominalBatteryKWh,
    batteryAh,
    estimatedBackupHours,
  };
}

export function calcQuotationTotals(
  lines: QuoteLine[],
  discount = 0,
  taxPercent = 0,
  payments: Payment[] = []
) {
  const subtotal = lines.reduce(
    (sum, line) => sum + Math.max(0, line.qty) * Math.max(0, line.unitPriceSnapshot),
    0
  );
  const safeDiscount = Math.max(0, Math.min(subtotal, Number(discount) || 0));
  const taxableBase = Math.max(0, subtotal - safeDiscount);
  const safeTaxPercent = Math.max(0, Math.min(100, Number(taxPercent) || 0));
  const taxAmount = Math.round((taxableBase * safeTaxPercent) / 100);
  const total = Math.round(taxableBase + taxAmount);
  const paidAmount = payments.reduce((sum, p) => sum + Math.max(0, p.amount), 0);
  const balance = Math.max(0, total - paidAmount);
  const overpaid = Math.max(0, paidAmount - total);

  return {
    subtotal,
    discount: safeDiscount,
    taxAmount,
    total,
    paidAmount,
    balance,
    overpaid,
    paidPercent: total > 0 ? Math.min(100, Math.round((paidAmount / total) * 100)) : 0,
  };
}

export function formatPKR(amount: number): string {
  const rounded = Math.round(Number(amount) || 0);
  return `PKR ${rounded.toLocaleString('en-PK')}`;
}

export function formatNumber(val: number, decimals = 1): string {
  return (Number(val) || 0).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
