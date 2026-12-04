import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  ApplianceItem,
  Client,
  LoadCalculation,
  Payment,
  Quotation,
  QuoteLine,
  QuoteStatus,
  RateItem,
  ScreenId,
  SystemAssumptions,
  SystemDesign,
  ToastMessage,
} from '../types/solar';
import {
  DEFAULT_ASSUMPTIONS,
  INITIAL_CLIENTS,
  INITIAL_DESIGNS,
  INITIAL_LOADS,
  INITIAL_QUOTATIONS,
  INITIAL_RATES,
} from '../data/mockData';
import { AuthUser, authService } from '../services/authService';

interface SolarProContextValue {
  user: AuthUser | null;
  loginWithEmail: (email: string, password: string, remember?: boolean) => Promise<void>;
  loginWithGoogle: (remember?: boolean) => Promise<void>;
  logout: () => Promise<void>;

  currentScreen: ScreenId;
  navigate: (screen: ScreenId, opts?: { clientId?: string; quoteId?: string }) => void;

  selectedClientId: string;
  setSelectedClientId: (id: string) => void;
  selectedQuoteId: string;
  setSelectedQuoteId: (id: string) => void;

  clients: Client[];
  addClient: (client: Omit<Client, 'id' | 'createdAt'>) => Client;
  updateClient: (id: string, patch: Partial<Client>) => void;

  loads: LoadCalculation[];
  activeLoadId: string;
  setActiveLoadId: (id: string) => void;
  saveLoadCalculation: (load: LoadCalculation) => void;
  createNewLoad: (clientId: string, title?: string) => LoadCalculation;

  designs: SystemDesign[];
  activeAssumptions: SystemAssumptions;
  setActiveAssumptions: React.Dispatch<React.SetStateAction<SystemAssumptions>>;
  saveSystemDesign: (design: Omit<SystemDesign, 'id' | 'date'>) => SystemDesign;

  rates: RateItem[];
  addRate: (rate: Omit<RateItem, 'id' | 'updatedAt'>) => void;
  updateRate: (id: string, patch: Partial<RateItem>) => void;

  quotations: Quotation[];
  createQuotation: (
    payload: Omit<Quotation, 'id' | 'quoteNumber' | 'date' | 'payments'>
  ) => Quotation;
  updateQuotationStatus: (quoteId: string, status: QuoteStatus) => void;
  addPayment: (quoteId: string, payment: Omit<Payment, 'id' | 'quoteId'>) => void;

  quoteDraftPrefill: {
    clientId?: string;
    designId?: string;
    lines?: QuoteLine[];
  } | null;
  setQuoteDraftPrefill: (
    prefill: { clientId?: string; designId?: string; lines?: QuoteLine[] } | null
  ) => void;

  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const SolarProContext = createContext<SolarProContextValue | undefined>(undefined);

export const SolarProProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialSession = authService.getStoredSession();
  const [user, setUser] = useState<AuthUser | null>(initialSession?.user ?? null);
  const [currentScreen, setCurrentScreen] = useState<ScreenId>(
    initialSession?.user ? 'dashboard' : 'login'
  );
  const [selectedClientId, setSelectedClientId] = useState<string>(INITIAL_CLIENTS[0].id);
  const [selectedQuoteId, setSelectedQuoteId] = useState<string>(INITIAL_QUOTATIONS[0].id);

  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [loads, setLoads] = useState<LoadCalculation[]>(INITIAL_LOADS);
  const [activeLoadId, setActiveLoadId] = useState<string>(INITIAL_LOADS[0].id);
  const [designs, setDesigns] = useState<SystemDesign[]>(INITIAL_DESIGNS);
  const [activeAssumptions, setActiveAssumptions] = useState<SystemAssumptions>(DEFAULT_ASSUMPTIONS);
  const [rates, setRates] = useState<RateItem[]>(INITIAL_RATES);
  const [quotations, setQuotations] = useState<Quotation[]>(INITIAL_QUOTATIONS);
  const [quoteDraftPrefill, setQuoteDraftPrefill] = useState<{
    clientId?: string;
    designId?: string;
    lines?: QuoteLine[];
  } | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loginWithEmail = useCallback(
    async (email: string, password: string, remember = true) => {
      const session = await authService.signInWithEmail(email, password, remember);
      setUser(session.user);
      setCurrentScreen('dashboard');
      pushToast({
        title: `Welcome, ${session.user.name.split(' ')[0]}`,
        description: `Signed in to ${session.user.company}.`,
        variant: 'success',
      });
    },
    [pushToast]
  );

  const loginWithGoogle = useCallback(
    async (remember = true) => {
      const session = await authService.signInWithGoogle(remember);
      setUser(session.user);
      setCurrentScreen('dashboard');
      pushToast({
        title: 'Signed in with Google',
        description: `Workspace ready for ${session.user.email}.`,
        variant: 'success',
      });
    },
    [pushToast]
  );

  const logout = useCallback(async () => {
    await authService.signOut();
    setUser(null);
    setCurrentScreen('login');
    pushToast({
      title: 'Signed out',
      description: 'Your session has been closed safely.',
      variant: 'info',
    });
  }, [pushToast]);

  const navigate = useCallback(
    (screen: ScreenId, opts?: { clientId?: string; quoteId?: string }) => {
      if (opts?.clientId) setSelectedClientId(opts.clientId);
      if (opts?.quoteId) setSelectedQuoteId(opts.quoteId);
      setCurrentScreen(screen);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const addClient = useCallback(
    (payload: Omit<Client, 'id' | 'createdAt'>) => {
      const nextNum = 101 + clients.length;
      const created: Client = {
        ...payload,
        id: `CL-${nextNum}`,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setClients((prev) => [created, ...prev]);
      pushToast({
        title: 'Client added',
        description: `${created.name} (${created.id}) saved to directory.`,
        variant: 'success',
      });
      return created;
    },
    [clients.length, pushToast]
  );

  const updateClient = useCallback(
    (id: string, patch: Partial<Client>) => {
      setClients((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
      pushToast({
        title: 'Client updated',
        variant: 'info',
      });
    },
    [pushToast]
  );

  const saveLoadCalculation = useCallback((updated: LoadCalculation) => {
    setLoads((prev) => {
      const exists = prev.some((l) => l.id === updated.id);
      return exists ? prev.map((l) => (l.id === updated.id ? updated : l)) : [updated, ...prev];
    });
  }, []);

  const createNewLoad = useCallback(
    (clientId: string, title?: string) => {
      const client = clients.find((c) => c.id === clientId);
      const id = `LD-${301 + loads.length + Math.floor(Math.random() * 10)}`;
      const defaultAppliances: ApplianceItem[] = [
        {
          id: `ap-${Date.now()}-1`,
          name: 'DC Inverter Ceiling Fan',
          category: 'Cooling',
          quantity: 4,
          wattsEach: 35,
          hoursPerDay: 12,
        },
        {
          id: `ap-${Date.now()}-2`,
          name: 'LED Bulb (12W)',
          category: 'Lighting',
          quantity: 8,
          wattsEach: 12,
          hoursPerDay: 6,
        },
      ];
      const newLoad: LoadCalculation = {
        id,
        clientId,
        title: title || `${client?.name || 'New Site'} — Load Profile`,
        date: new Date().toISOString().slice(0, 10),
        demandFactor: 0.85,
        appliances: defaultAppliances,
        notes: '',
      };
      setLoads((prev) => [newLoad, ...prev]);
      setActiveLoadId(id);
      pushToast({
        title: 'New load worksheet created',
        description: newLoad.title,
        variant: 'success',
      });
      return newLoad;
    },
    [clients, loads.length, pushToast]
  );

  const saveSystemDesign = useCallback(
    (design: Omit<SystemDesign, 'id' | 'date'>) => {
      const created: SystemDesign = {
        ...design,
        id: `DS-${401 + designs.length}`,
        date: new Date().toISOString().slice(0, 10),
      };
      setDesigns((prev) => [created, ...prev]);
      pushToast({
        title: 'System estimate saved',
        description: `${created.pvKw} kW PV · ${created.inverterKw} kW Inverter`,
        variant: 'success',
      });
      return created;
    },
    [designs.length, pushToast]
  );

  const addRate = useCallback(
    (rate: Omit<RateItem, 'id' | 'updatedAt'>) => {
      const created: RateItem = {
        ...rate,
        id: `RT-${String(rates.length + 1).padStart(2, '0')}`,
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      setRates((prev) => [created, ...prev]);
      pushToast({
        title: 'Rate item added',
        description: `${created.itemName} added to catalog.`,
        variant: 'success',
      });
    },
    [rates.length, pushToast]
  );

  const updateRate = useCallback(
    (id: string, patch: Partial<RateItem>) => {
      setRates((prev) =>
        prev.map((r) =>
          r.id === id ? { ...r, ...patch, updatedAt: new Date().toISOString().slice(0, 10) } : r
        )
      );
      pushToast({
        title: 'Rate updated',
        description: 'New quotations will use this price; existing quotes remain locked.',
        variant: 'info',
      });
    },
    [pushToast]
  );

  const createQuotation = useCallback(
    (payload: Omit<Quotation, 'id' | 'quoteNumber' | 'date' | 'payments'>) => {
      const num = 44 + quotations.length;
      const created: Quotation = {
        ...payload,
        id: `QT-2026-0${num}`,
        quoteNumber: `SP-2026-0${num}`,
        date: new Date().toISOString().slice(0, 10),
        payments: [],
      };
      setQuotations((prev) => [created, ...prev]);
      setSelectedQuoteId(created.id);
      setQuoteDraftPrefill(null);
      pushToast({
        title: `Quotation ${created.quoteNumber} created`,
        description: `Status: ${created.status} · Snapshot prices locked.`,
        variant: 'success',
      });
      return created;
    },
    [quotations.length, pushToast]
  );

  const updateQuotationStatus = useCallback(
    (quoteId: string, status: QuoteStatus) => {
      setQuotations((prev) => prev.map((q) => (q.id === quoteId ? { ...q, status } : q)));
      pushToast({
        title: `Status updated to ${status}`,
        variant: status === 'Approved' || status === 'Completed' ? 'success' : 'info',
      });
    },
    [pushToast]
  );

  const addPayment = useCallback(
    (quoteId: string, payment: Omit<Payment, 'id' | 'quoteId'>) => {
      const created: Payment = {
        ...payment,
        id: `PM-${Math.floor(100 + Math.random() * 900)}`,
        quoteId,
      };
      setQuotations((prev) =>
        prev.map((q) => (q.id === quoteId ? { ...q, payments: [...q.payments, created] } : q))
      );
      pushToast({
        title: 'Payment recorded',
        description: `PKR ${payment.amount.toLocaleString()} via ${payment.method}`,
        variant: 'success',
      });
    },
    [pushToast]
  );

  return (
    <SolarProContext.Provider
      value={{
        user,
        loginWithEmail,
        loginWithGoogle,
        logout,
        currentScreen,
        navigate,
        selectedClientId,
        setSelectedClientId,
        selectedQuoteId,
        setSelectedQuoteId,
        clients,
        addClient,
        updateClient,
        loads,
        activeLoadId,
        setActiveLoadId,
        saveLoadCalculation,
        createNewLoad,
        designs,
        activeAssumptions,
        setActiveAssumptions,
        saveSystemDesign,
        rates,
        addRate,
        updateRate,
        quotations,
        createQuotation,
        updateQuotationStatus,
        addPayment,
        quoteDraftPrefill,
        setQuoteDraftPrefill,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </SolarProContext.Provider>
  );
};

export function useSolarPro() {
  const ctx = useContext(SolarProContext);
  if (!ctx) {
    throw new Error('useSolarPro must be used inside SolarProProvider');
  }
  return ctx;
}
