# Product Requirements Document (PRD)
**Solar Pro — Solar Business Management & Calculator Web App**

**Version:** 1.0  
**Date:** 02 December 2026  
**Status:** Baseline for MVP  

---

## 1. Product Vision

Solar Pro is a mobile-first web application that helps small-to-medium solar businesses manage customers, estimate electrical loads, size solar + battery systems, maintain material rates, generate quotations, track payments, and export data — all in one place.

**Primary Goal of MVP:**  
Enable a single business owner (or small team) to go from customer enquiry → load calculation → system estimate → itemized quotation → payment tracking → export/PDF in under 10 minutes per client.

## 2. Target Users

| Role | Description | Access in MVP |
|------|-------------|---------------|
| Business Owner / Sales Engineer | Creates clients, calculations, rates, quotations, payments | Full access |
| Installer / Staff (future) | Views assigned jobs, updates status | Read + limited update |
| Customer | Receives quotation PDF/link | No direct app login |

## 3. Problem Statement

Solar businesses currently rely on scattered Excel sheets, WhatsApp notes, and manual calculations. This leads to:
- Inconsistent load estimates
- Rate changes breaking old quotations
- Lost payment history
- Slow quotation turnaround
- Difficulty exporting clean records for accounting

## 4. Goals & Success Metrics

| Goal | Metric |
|------|--------|
| Fast quotation cycle | < 10 min from client creation to PDF |
| Calculation accuracy | Load & battery formulas match documented rules ±1% |
| Data integrity | Old quotations never change when rates update |
| Export reliability | 100% of filtered records exportable to Excel-compatible format |
| Adoption | Owner uses app for ≥80% of new enquiries within 30 days |

## 5. Scope

### In Scope (MVP)
- Client CRM (create, search, follow-up, archive)
- Multi-appliance load & daily energy calculation
- Configurable PV / inverter / battery sizing estimates
- Material & labour rate catalog
- Itemized quotations with status workflow
- Payment recording & balance tracking
- PDF quotation generation
- Excel/CSV export
- Dashboard summaries
- Google authentication

### Out of Scope (MVP)
- Customer self-service portal
- Live solar irradiation or utility tariff integration
- Certified engineering design / compliance certificates
- Inventory / stock management
- Multi-currency advanced tax engines
- Offline-first mobile with complex conflict resolution
- Role-based multi-staff permissions (beyond basic)

## 6. Key Features (High Level)

1. **Client Management** – Unique ID, contact, location, budget, notes, follow-up
2. **Load Calculator** – Appliance list → Total Watts + Daily kWh
3. **System & Battery Estimator** – Editable assumptions (PSH, PR, DoD, efficiency, voltage)
4. **Rate Catalog** – Active/inactive items with category, unit, price
5. **Quotation Engine** – Snapshot pricing, discounts, status machine
6. **Payment Tracker** – Multiple payments per quote, running balance
7. **PDF & Export** – Automated quotation PDF + multi-table export
8. **Dashboard** – Counts, pending amounts, follow-ups

## 7. Business Rules Summary

- Quotation line prices are **snapshots** — never recalculate from live rates after issue.
- All calculations must show units and assumptions.
- Negative quantities, prices, or percentages are blocked.
- Records are archived, not hard-deleted, to protect history.
- Default currency = PKR (configurable).

## 8. Assumptions & Constraints

- Platform: AppSheet + Google Sheets + Google Drive (or evolved web stack)
- Solar/battery numbers are **preliminary estimates only**
- Single primary user / small team in MVP
- Internet required for normal operation

## 9. Risks

| Risk | Mitigation |
|------|------------|
| Spreadsheet scale limits | Lean tables + archive + migration path to DB |
| Formula errors | Visible assumptions + validation + test cases |
| Export plan limitations | Early testing + CSV fallback |
| Data exposure | Strict Sheet/Drive permissions + auth |

## 10. Acceptance Criteria (MVP)

- Create client → searchable by name/phone
- Add appliances → correct Total Watts & Daily kWh
- Change DoD/efficiency → battery estimate updates
- Change rate → new quote uses new price; old quote unchanged
- Multiple payments → balance correct
- Generate PDF with correct customer + line items
- Export opens cleanly in Excel
- Works on Android + desktop browser

---

**Document Owner:** Project Owner  
**Next Review:** After prototype verification
