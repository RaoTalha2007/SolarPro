import React, { useMemo, useState } from 'react';
import { Check, Edit3, Plus, Search, ShieldCheck, Tag } from 'lucide-react';
import { useSolarPro } from '../context/SolarProContext';
import { RateCategory, RateItem } from '../types/solar';
import { formatPKR } from '../utils/calculations';
import { Modal } from '../components/ui/Modal';

const CATEGORIES: Array<'All' | RateCategory> = [
  'All',
  'Panel',
  'Inverter',
  'Battery',
  'Mounting & BOS',
  'Labour',
];

export const RatesMaterialsScreen: React.FC = () => {
  const { rates, addRate, updateRate } = useSolarPro();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | RateCategory>('All');
  const [showInactive, setShowInactive] = useState(false);

  const [editingRate, setEditingRate] = useState<RateItem | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const [form, setForm] = useState({
    category: 'Panel' as RateCategory,
    itemName: '',
    spec: '',
    unit: 'pc',
    unitPrice: '20000',
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rates.filter((r) => {
      if (!showInactive && !r.active) return false;
      if (category !== 'All' && r.category !== category) return false;
      if (!q) return true;
      return (
        r.itemName.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        (r.spec || '').toLowerCase().includes(q)
      );
    });
  }, [rates, search, category, showInactive]);

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRate) return;
    updateRate(editingRate.id, {
      itemName: editingRate.itemName.trim(),
      spec: editingRate.spec?.trim(),
      unit: editingRate.unit.trim(),
      unitPrice: Math.max(0, Number(editingRate.unitPrice) || 0),
    });
    setEditingRate(null);
  };

  const handleCreateRate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.itemName.trim()) return;
    addRate({
      category: form.category,
      itemName: form.itemName.trim(),
      spec: form.spec.trim(),
      unit: form.unit.trim() || 'pc',
      unitPrice: Math.max(0, Number(form.unitPrice) || 0),
      currency: 'PKR',
      active: true,
    });
    setShowAddModal(false);
    setForm({ category: 'Panel', itemName: '', spec: '', unit: 'pc', unitPrice: '20000' });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Rates & Materials Catalog
          </h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Maintain current equipment and installation pricing in PKR.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="h-11 px-4 rounded-xl bg-[#0B5FFF] hover:bg-[#0842C0] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Rate Item</span>
        </button>
      </div>

      {/* Snapshot Integrity Banner */}
      <div className="rounded-xl border border-[#0B5FFF]/20 bg-[#E8F0FF]/60 px-4 py-3 flex items-center gap-3 text-xs text-[#0842C0]">
        <ShieldCheck className="w-4 h-4 text-[#0B5FFF] shrink-0" />
        <span>
          <strong>Quote Snapshot Protection:</strong> Updating prices here only applies to new
          quotations. Previously issued quotes preserve their original snapshot rates.
        </span>
      </div>

      {/* Search & Filters */}
      <div className="elevated-card p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search panels, inverters, batteries, cables..."
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#64748B] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(e) => setShowInactive(e.target.checked)}
              className="w-4 h-4 rounded accent-[#0B5FFF]"
            />
            <span>Show inactive items</span>
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0B5FFF] text-white'
                    : 'bg-[#F8FAFC] border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block elevated-card overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              <th className="py-3.5 px-4">Item & Specification</th>
              <th className="py-3.5 px-3">Category</th>
              <th className="py-3.5 px-3">Unit</th>
              <th className="py-3.5 px-3 text-right">Unit Price</th>
              <th className="py-3.5 px-3 text-center">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {filtered.map((item) => (
              <tr
                key={item.id}
                className={`hover:bg-[#F8FAFC]/80 transition-colors ${
                  !item.active ? 'opacity-60' : ''
                }`}
              >
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-[#64748B]">{item.id}</span>
                    <span className="text-sm font-semibold text-[#0F172A]">{item.itemName}</span>
                  </div>
                  {item.spec && <div className="text-xs text-[#64748B] mt-0.5">{item.spec}</div>}
                </td>
                <td className="py-3.5 px-3">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F1F5F9] text-[#475569]">
                    <Tag className="w-3 h-3" />
                    {item.category}
                  </span>
                </td>
                <td className="py-3.5 px-3 text-xs font-medium text-[#64748B]">{item.unit}</td>
                <td className="py-3.5 px-3 text-right text-sm font-bold text-[#0F172A] tabular-nums">
                  {formatPKR(item.unitPrice)}
                </td>
                <td className="py-3.5 px-3 text-center">
                  <button
                    type="button"
                    onClick={() => updateRate(item.id, { active: !item.active })}
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      item.active
                        ? 'bg-[#D1FAE5] text-[#065F46]'
                        : 'bg-[#F1F5F9] text-[#64748B]'
                    }`}
                  >
                    {item.active ? 'Active' : 'Inactive'}
                  </button>
                </td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => setEditingRate({ ...item })}
                    className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] hover:border-[#0B5FFF] text-xs font-semibold text-[#0B5FFF] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden space-y-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            className={`elevated-card p-4 space-y-2.5 ${!item.active ? 'opacity-65' : ''}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-semibold text-[#64748B]">
                  {item.category} · {item.id}
                </span>
                <h3 className="text-sm font-bold text-[#0F172A] mt-0.5">{item.itemName}</h3>
                {item.spec && <p className="text-xs text-[#64748B] mt-0.5">{item.spec}</p>}
              </div>
              <button
                type="button"
                onClick={() => updateRate(item.id, { active: !item.active })}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                  item.active
                    ? 'bg-[#D1FAE5] text-[#065F46]'
                    : 'bg-[#F1F5F9] text-[#64748B]'
                }`}
              >
                {item.active ? 'Active' : 'Inactive'}
              </button>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0]">
              <div>
                <span className="text-base font-bold text-[#0F172A] tabular-nums">
                  {formatPKR(item.unitPrice)}
                </span>
                <span className="text-xs text-[#64748B]"> / {item.unit}</span>
              </div>
              <button
                type="button"
                onClick={() => setEditingRate({ ...item })}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#0B5FFF]"
              >
                Edit Price
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Rate Modal */}
      <Modal
        open={Boolean(editingRate)}
        onClose={() => setEditingRate(null)}
        title="Edit Material Rate"
        subtitle={editingRate ? `${editingRate.id} · ${editingRate.category}` : ''}
      >
        {editingRate && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Item Name
              </label>
              <input
                type="text"
                required
                value={editingRate.itemName}
                onChange={(e) =>
                  setEditingRate({ ...editingRate, itemName: e.target.value })
                }
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Specification
              </label>
              <input
                type="text"
                value={editingRate.spec || ''}
                onChange={(e) => setEditingRate({ ...editingRate, spec: e.target.value })}
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Unit</label>
                <input
                  type="text"
                  required
                  value={editingRate.unit}
                  onChange={(e) => setEditingRate({ ...editingRate, unit: e.target.value })}
                  className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Unit Price (PKR)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={editingRate.unitPrice}
                  onChange={(e) =>
                    setEditingRate({
                      ...editingRate,
                      unitPrice: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditingRate(null)}
                className="h-11 px-4 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#64748B] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-11 px-5 rounded-xl bg-[#0B5FFF] hover:bg-[#0842C0] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Update Rate</span>
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Add Rate Modal */}
      <Modal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Rate Item"
        subtitle="Available immediately for new quotations"
      >
        <form onSubmit={handleCreateRate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as RateCategory })
                }
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] bg-white text-sm"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">Unit</label>
              <input
                type="text"
                required
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                placeholder="pc, set, kW, meter..."
                className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Item Name *
            </label>
            <input
              type="text"
              required
              value={form.itemName}
              onChange={(e) => setForm({ ...form, itemName: e.target.value })}
              placeholder="e.g., Canadian Solar 610W TOPCon"
              className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Specification
            </label>
            <input
              type="text"
              value={form.spec}
              onChange={(e) => setForm({ ...form, spec: e.target.value })}
              placeholder="Technical details or warranty"
              className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Unit Price (PKR) *
            </label>
            <input
              type="number"
              min={0}
              required
              value={form.unitPrice}
              onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
              className="w-full h-11 px-3 rounded-xl border border-[#E2E8F0] text-sm font-bold tabular-nums"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="h-11 px-4 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#64748B] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-11 px-5 rounded-xl bg-[#0B5FFF] hover:bg-[#0842C0] text-white text-sm font-semibold cursor-pointer"
            >
              Save Item
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
