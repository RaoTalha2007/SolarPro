export type ScreenId =
  | 'login'
  | 'dashboard'
  | 'clients'
  | 'client-detail'
  | 'load-calculator'
  | 'estimator'
  | 'rates'
  | 'quotations'
  | 'quotation-create'
  | 'quotation-detail';

export type FollowUpStatus = 'Scheduled' | 'Due Today' | 'Overdue' | 'Completed' | 'None';

export type QuoteStatus =
  | 'Draft'
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Completed'
  | 'Cancelled';

export type SystemType = 'Hybrid' | 'On-grid' | 'Off-grid';

export type BatteryChemistry = 'LiFePO4' | 'Tubular Lead-Acid' | 'GEL';

export type RateCategory = 'Panel' | 'Inverter' | 'Battery' | 'Mounting & BOS' | 'Labour';

export type PaymentMethod = 'Cash' | 'Bank' | 'JazzCash' | 'EasyPaisa';

export interface Client {
  id: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  gps?: string;
  budget: number;
  createdAt: string;
  followUpDate?: string;
  followUpStatus: FollowUpStatus;
  notes: string;
  active: boolean;
}

export interface ApplianceItem {
  id: string;
  name: string;
  category?: 'Cooling' | 'Lighting' | 'Kitchen' | 'Utility' | 'Electronics';
  quantity: number;
  wattsEach: number;
  hoursPerDay: number;
}

export interface LoadCalculation {
  id: string;
  clientId: string;
  title: string;
  date: string;
  demandFactor: number; // e.g., 0.8 or 1.0
  appliances: ApplianceItem[];
  notes: string;
}

export interface SystemAssumptions {
  systemType: SystemType;
  peakSunHours: number; // PSH, e.g. 5.0
  performanceRatio: number; // e.g. 0.78
  panelWatt: number; // e.g. 585
  batteryVoltage: 12 | 24 | 48;
  dodPercent: number; // e.g. 80 for LiFePO4, 50 for Tubular
  efficiencyPercent: number; // e.g. 92
  targetBackupHours: number; // e.g. 6
  backupLoadSharePercent: number; // % of connected load on backup, e.g. 60
  chemistry: BatteryChemistry;
}

export interface SystemDesign {
  id: string;
  loadId: string;
  clientId: string;
  name: string;
  date: string;
  assumptions: SystemAssumptions;
  pvKw: number;
  panelCount: number;
  inverterKw: number;
  batteryKwh: number;
  batteryAh: number;
  estimatedBackupHours: number;
  notes?: string;
}

export interface RateItem {
  id: string;
  category: RateCategory;
  itemName: string;
  spec?: string;
  unit: string;
  unitPrice: number;
  currency: 'PKR';
  active: boolean;
  updatedAt: string;
}

export interface QuoteLine {
  id: string;
  rateId?: string;
  category?: RateCategory;
  descriptionSnapshot: string;
  unitSnapshot: string;
  qty: number;
  unitPriceSnapshot: number;
}

export interface Payment {
  id: string;
  quoteId: string;
  date: string;
  amount: number;
  method: PaymentMethod;
  reference: string;
  notes?: string;
}

export interface Quotation {
  id: string;
  quoteNumber: string;
  clientId: string;
  designId?: string;
  date: string;
  validUntil: string;
  status: QuoteStatus;
  lines: QuoteLine[];
  discount: number;
  taxPercent: number;
  currency: 'PKR';
  notes: string;
  payments: Payment[];
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}
