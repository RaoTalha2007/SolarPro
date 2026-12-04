# Design Document
**Solar Pro**

**Version:** 1.0 | 02 December 2026

> Note: This document intentionally excludes detailed visual UI/UX, color themes, typography, and pixel-level design. Focus is on information architecture, interaction flows, and logical screen structure.

---

## 1. Design Principles

1. **Speed over beauty** — Common tasks reachable in ≤ 3 taps/clicks from dashboard.
2. **Transparency of calculation** — Always show units, formulas, and assumptions.
3. **Data integrity first** — Snapshots, stable keys, no silent overwrites.
4. **Mobile-first forms** — Large touch targets, progressive disclosure.
5. **Exportable by design** — Every important entity must be exportable cleanly.

## 2. Information Architecture

```
Dashboard
├── Clients
│   ├── Client List / Search
│   ├── Client Detail
│   │   ├── Load Calculations (child)
│   │   ├── Quotations (child)
│   │   └── Follow-ups
│   └── New Client Form
├── Load Calculator
│   ├── Appliance Table
│   └── Totals (Watts / kWh)
├── System & Battery Calculator
│   ├── Design Assumptions
│   ├── PV / Inverter Estimate
│   └── Battery Estimate
├── Rates & Materials
│   ├── Rate List
│   └── Rate Form
├── Quotations
│   ├── Quote List (filter by status)
│   ├── Quote Detail + Lines
│   ├── Payment History
│   └── Generate PDF
└── Reports & Export
    ├── Filtered Reports
    └── Export Actions
```

## 3. Core Screens (Logical)

| Screen | Purpose | Key Elements |
|--------|---------|--------------|
| Dashboard | Overview + shortcuts | Summary cards, pending follow-ups, quick actions |
| Clients List | Find & open clients | Search, status chips, last activity |
| Client Detail | Single source of truth for a customer | Header info, tabs/sections for loads, quotes, notes |
| Load Calculator | Capture appliances | Inline editable table, live totals |
| System Design | Size the system | Input assumptions, calculated outputs, warnings |
| Rate Catalog | Maintain prices | Searchable table, active/inactive toggle |
| Quotation Form | Build commercial offer | Header + line items + discount + totals |
| Quote Detail | View issued quote | Snapshot lines, payments, status actions, PDF button |
| Export | Data out | Date range, entity selectors, format choice |

## 4. Key Interaction Flows

### 4.1 Client → Quotation (Happy Path)
1. Dashboard → New Client
2. Fill basic info → Save
3. Add Load Calculation → Add appliances
4. Review totals → Create System Design
5. Adjust assumptions if needed
6. Create Quotation → Select design + rates → Add lines
7. Apply discount → Save as Draft
8. Change status → Generate PDF → Share

### 4.2 Rate Change Safety
- Editing a RateItem never modifies existing QuoteLines.
- Only new quotations pull current prices.
- UI must clearly indicate “Snapshot price” on historical quotes.

### 4.3 Payment Flow
- From Quote Detail → Add Payment
- Amount, date, method, reference
- Balance recalculates live
- Status can auto-suggest “Completed” when balance ≤ 0 (optional rule)

## 5. Validation & Feedback Rules

- Block negative Qty, Watts, Hours, Price, Payment amounts
- Percentage fields (discount, DoD, efficiency) constrained 0–100
- Required fields highlighted before save
- Calculation results show units (W, kWh, Ah, kW)
- Warning banners for “Estimate only – not certified design”

## 6. Empty & Error States

- Empty client list → clear CTA “Add first client”
- No appliances → prompt to add first appliance
- Failed PDF generation → retry + fallback to CSV export of quote
- Sync / connectivity issues → clear offline/online indicator

## 7. Accessibility & Platform Notes

- Forms usable with keyboard on desktop
- Touch-friendly on mobile
- Avoid relying solely on color for status (use icons/labels)
- Language: English primary; Roman Urdu labels optional later

## 8. Future Design Extensions (Post-MVP)

- Role-based views (Installer sees only assigned jobs)
- Customer-facing shareable quote page (read-only)
- Visual system diagram generator
- Multi-currency & tax configuration UI
