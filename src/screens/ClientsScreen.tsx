import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  MapPin,
  Phone,
  Plus,
  Search,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { useSolarPro } from '../context/SolarProContext';
import { FollowUpBadge } from '../components/ui/StatusBadge';
import { formatPKR } from '../utils/calculations';
import { Modal } from '../components/ui/Modal';
import {
  buttonTap,
  createStaggerContainer,
  fadeUpItem,
} from '../motion/variants';

type ClientFilter = 'Active' | 'Follow-up Due' | 'All' | 'Archived';

const clientListStagger = createStaggerContainer(0.04, 0.02);

export const ClientsScreen: React.FC = () => {
  const { clients, loads, quotations, navigate, addClient } = useSolarPro();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ClientFilter>('Active');
  const [showAddModal, setShowAddModal] = useState(false);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    city: 'Lahore',
    address: '',
    budget: '1500000',
    followUpDate: '2026-12-08',
    notes: '',
  });

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      if (filter === 'Active' && !c.active) return false;
      if (filter === 'Archived' && c.active) return false;
      if (
        filter === 'Follow-up Due' &&
        (!c.active ||
          (c.followUpStatus !== 'Due Today' &&
            c.followUpStatus !== 'Overdue' &&
            c.followUpStatus !== 'Scheduled'))
      ) {
        return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q)
      );
    });
  }, [clients, filter, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    const created = addClient({
      name: form.name.trim(),
      phone: form.phone.trim(),
      city: form.city.trim() || 'Lahore',
      address: form.address.trim() || 'Site address pending',
      budget: Math.max(0, Number(form.budget) || 0),
      followUpDate: form.followUpDate || undefined,
      followUpStatus: form.followUpDate ? 'Scheduled' : 'None',
      notes: form.notes.trim(),
      active: true,
    });
    setShowAddModal(false);
    setForm({
      name: '',
      phone: '',
      city: 'Lahore',
      address: '',
      budget: '1500000',
      followUpDate: '2026-12-08',
      notes: '',
    });
    navigate('client-detail', { clientId: created.id });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Clients</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            {clients.filter((c) => c.active).length} active customers · Search by name, phone, or city
          </p>
        </div>
        <motion.button
          type="button"
          whileTap={buttonTap}
          onClick={() => setShowAddModal(true)}
          className="h-11 px-4 rounded-xl bg-[#0B5FFF] hover:bg-[#0842C0] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Client</span>
        </motion.button>
      </div>

      {/* Sticky Search & Filter Chips */}
      <div className="sticky top-[57px] lg:top-3 z-20 glass-card p-3.5 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client name, phone number, city, or ID..."
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#E2E8F0] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['Active', 'Follow-up Due', 'All', 'Archived'] as ClientFilter[]).map((chip) => {
            const active = filter === chip;
            return (
              <motion.button
                key={chip}
                type="button"
                whileTap={buttonTap}
                onClick={() => setFilter(chip)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B5FFF] text-white shadow-xs'
                    : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {chip}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Client Cards List */}
      {filteredClients.length === 0 ? (
        <div className="elevated-card p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#E8F0FF] text-[#0B5FFF] flex items-center justify-center mx-auto mb-3">
            <Users className="w-6 h-6" />
          </div>
          <h2 className="text-base font-semibold text-[#0F172A]">No matching clients found</h2>
          <p className="text-sm text-[#64748B] mt-1">
            Try clearing your search filter or add a new customer enquiry.
          </p>
          <motion.button
            type="button"
            whileTap={buttonTap}
            onClick={() => setShowAddModal(true)}
            className="mt-4 h-11 px-5 rounded-xl bg-[#0B5FFF] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add First Client</span>
          </motion.button>
        </div>
      ) : (
        <motion.div
          key={`${filter}-${search}`}
          variants={clientListStagger}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {filteredClients.map((client) => {
            const clientLoads = loads.filter((l) => l.clientId === client.id).length;
            const clientQuotes = quotations.filter((q) => q.clientId === client.id).length;
            return (
              <motion.button
                key={client.id}
                type="button"
                variants={fadeUpItem}
                whileHover={{ y: -2 }}
                whileTap={buttonTap}
                onClick={() => navigate('client-detail', { clientId: client.id })}
                className="elevated-card p-5 text-left hover:border-[#0B5FFF]/50 transition-colors flex flex-col justify-between gap-4 cursor-pointer group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold text-[#64748B] bg-[#F1F5F9] px-2 py-0.5 rounded">
                          {client.id}
                        </span>
                        {!client.active && (
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#64748B]">
                            Archived
                          </span>
                        )}
                      </div>
                      <h2 className="text-base font-bold text-[#0F172A] group-hover:text-[#0B5FFF] transition-colors mt-1.5">
                        {client.name}
                      </h2>
                    </div>
                    <FollowUpBadge status={client.followUpStatus} />
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-[#64748B]">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[#94A3B8]" />
                      <span className="tabular-nums font-medium text-[#0F172A]">
                        {client.phone}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
                      <span className="truncate">
                        {client.address}, {client.city}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#64748B]">
                    <Wallet className="w-3.5 h-3.5 text-[#0B5FFF]" />
                    <span>Budget:</span>
                    <strong className="text-[#0F172A] tabular-nums">
                      {formatPKR(client.budget)}
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-2 text-[#64748B] font-medium">
                    <UserCheck className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>
                      {clientLoads} loads · {clientQuotes} quotes
                    </span>
                  </span>
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      )}

      {/* Add Client Modal */}
      <Modal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Client"
        subtitle="All records use stable IDs and soft-archiving"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Client Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Customer or business name"
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Phone *
              </label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+92 300 0000000"
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">City</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Budget (PKR)
              </label>
              <input
                type="number"
                min={0}
                step={10000}
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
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
                value={form.followUpDate}
                onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Notes</label>
              <input
                type="text"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="h-11 px-4 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#64748B] cursor-pointer"
            >
              Cancel
            </button>
            <motion.button
              type="submit"
              whileTap={buttonTap}
              className="h-11 px-5 rounded-xl bg-[#0B5FFF] hover:bg-[#0842C0] text-white text-sm font-semibold cursor-pointer"
            >
              Create Client
            </motion.button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
