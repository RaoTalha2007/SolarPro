import React from 'react';
import {
  BatteryCharging,
  Calculator,
  FileText,
  LayoutDashboard,
  LogOut,
  Plus,
  Sun,
  Tag,
  Users,
} from 'lucide-react';
import { useSolarPro } from '../../context/SolarProContext';
import { ScreenId } from '../../types/solar';

interface NavItem {
  id: ScreenId;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
  matchScreens?: ScreenId[];
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Home',
    icon: <LayoutDashboard className="w-5 h-5" />,
  },
  {
    id: 'clients',
    label: 'Clients',
    shortLabel: 'Clients',
    icon: <Users className="w-5 h-5" />,
    matchScreens: ['clients', 'client-detail'],
  },
  {
    id: 'load-calculator',
    label: 'Load Calculator',
    shortLabel: 'Load',
    icon: <Calculator className="w-5 h-5" />,
  },
  {
    id: 'estimator',
    label: 'System Estimator',
    shortLabel: 'System',
    icon: <BatteryCharging className="w-5 h-5" />,
  },
  {
    id: 'rates',
    label: 'Rates & Materials',
    shortLabel: 'Rates',
    icon: <Tag className="w-5 h-5" />,
  },
  {
    id: 'quotations',
    label: 'Quotations',
    shortLabel: 'Quotes',
    icon: <FileText className="w-5 h-5" />,
    matchScreens: ['quotations', 'quotation-create', 'quotation-detail'],
  },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentScreen, navigate, user, logout } = useSolarPro();

  const isNavActive = (item: NavItem) => {
    if (item.matchScreens) return item.matchScreens.includes(currentScreen);
    return currentScreen === item.id;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-[#E2E8F0] z-30 no-print">
        <div className="px-5 py-5 border-b border-[#E2E8F0] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0B5FFF] flex items-center justify-center text-white shadow-sm shadow-[#0B5FFF]/25">
            <Sun className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-base tracking-tight text-[#0F172A] leading-tight">
              Solar Pro
            </div>
            <div className="text-[11px] font-medium text-[#64748B]">
              Business & Sizing Suite
            </div>
          </div>
        </div>

        <div className="px-4 pt-4">
          <button
            type="button"
            onClick={() => navigate('quotation-create')}
            className="w-full h-11 rounded-xl bg-[#0B5FFF] hover:bg-[#0842C0] active:scale-[0.98] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm shadow-[#0B5FFF]/25 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Quotation</span>
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[#E8F0FF] text-[#0B5FFF] font-semibold'
                    : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                <span className={active ? 'text-[#0B5FFF]' : 'text-[#64748B]'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC]/60">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-[#E8F0FF] text-[#0B5FFF] font-bold text-xs flex items-center justify-center shrink-0">
              {user?.name
                .split(' ')
                .map((n) => n[0])
                .join('') || 'SP'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#0F172A] truncate">{user?.name}</p>
              <p className="text-xs text-[#64748B] truncate">{user?.company}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#64748B] hover:text-[#EF4444] hover:bg-[#FEE2E2]/50 border border-[#E2E8F0] bg-white transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out / Login View</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 glass-strong border-b border-[#E2E8F0] px-4 py-3 flex items-center justify-between no-print">
        <button
          type="button"
          onClick={() => navigate('dashboard')}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-[#0B5FFF] flex items-center justify-center text-white">
            <Sun className="w-4 h-4" />
          </div>
          <div className="text-left">
            <div className="text-sm font-bold text-[#0F172A] leading-tight">Solar Pro</div>
            <div className="text-[11px] text-[#64748B] leading-tight">{user?.company}</div>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('quotation-create')}
            className="h-9 px-3 rounded-lg bg-[#0B5FFF] text-white text-xs font-semibold flex items-center gap-1.5 active:scale-[0.98] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Quote</span>
          </button>
          <button
            type="button"
            onClick={logout}
            aria-label="Sign out"
            className="h-9 w-9 rounded-lg border border-[#E2E8F0] bg-white flex items-center justify-center text-[#64748B] hover:text-[#0F172A] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-64 pb-24 lg:pb-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 glass-strong border-t border-[#E2E8F0] px-1 py-1.5 flex items-center justify-around no-print"
        aria-label="Mobile Navigation"
      >
        {NAV_ITEMS.map((item) => {
          const active = isNavActive(item);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 px-2 rounded-xl min-w-[52px] transition-colors cursor-pointer ${
                active ? 'text-[#0B5FFF] bg-[#E8F0FF]/70' : 'text-[#64748B]'
              }`}
            >
              {item.icon}
              <span className="text-[10px] font-medium leading-none mt-0.5">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
