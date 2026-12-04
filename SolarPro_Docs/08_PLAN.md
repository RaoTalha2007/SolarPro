# Implementation Plan & Roadmap
**Solar Pro**

**Version:** 1.0 | 02 December 2026

---

## 1. Overall Approach

Build a working MVP on AppSheet + Google Sheets as fast as possible, validate with real client data, then iterate. Keep a clear migration path to a more robust backend if needed.

## 2. Phased Plan

### Phase 0 – Preparation (1–3 days)
- [ ] Confirm AppSheet plan capabilities (PDF automation, export limits, user seats)
- [ ] Finalize currency, tax treatment, quotation numbering format
- [ ] Collect sample rate list and typical appliance data
- [ ] Decide language (English primary / Roman Urdu labels)

### Phase 1 – Foundation (3–7 days)
- [ ] Create Google Sheet with all tables + sample data
- [ ] Define keys, Refs, and basic column types
- [ ] Build AppSheet app and connect data source
- [ ] Implement Clients + basic search
- [ ] Implement Appliances + Load calculation expressions
- [ ] Basic Dashboard skeleton

### Phase 2 – Core Calculations (3–5 days)
- [ ] SystemDesign table + PV estimate expressions
- [ ] BatteryDesign table + backup estimate expressions
- [ ] Visible assumption fields and unit labels
- [ ] Validation rules (no negatives, percentage ranges)

### Phase 3 – Commercial Module (4–7 days)
- [ ] RateItems catalog with Active flag
- [ ] Quotations + QuoteLines (snapshot pattern)
- [ ] Payment recording + balance calculation
- [ ] Status workflow actions
- [ ] Quotation PDF template + automation

### Phase 4 – Polish & Export (2–4 days)
- [ ] Dashboard summaries and quick actions
- [ ] Follow-up fields and simple reminders
- [ ] Export actions (CSV / XLSX)
- [ ] Mobile + desktop testing
- [ ] Security hardening (Sheet/Drive permissions)

### Phase 5 – Verification & Handover
- [ ] Run full acceptance checklist from SRS
- [ ] Real-world trial with 5–10 actual clients
- [ ] Document known limitations
- [ ] Train owner on rate updates and backup routine

## 3. Priority Order of Features

1. Client + Load Calculator (immediate daily value)
2. Rate Catalog + Quotation with snapshots
3. PDF generation
4. Payments & Balance
5. Dashboard & Export
6. Battery/PV refinements
7. Follow-up automation

## 4. Success Criteria for MVP Exit

- Owner can complete a full quotation in < 10 minutes
- Historical quotes remain unchanged after rate updates
- PDF is generated and shareable
- Export opens correctly in Excel
- No critical data-loss or permission issues in first 30 days

## 5. Post-MVP Roadmap (Indicative)

| Timeframe | Focus |
|-----------|-------|
| +1–2 months | Role-based access, better reporting, WhatsApp share templates |
| +3–6 months | AppSheet Database or external DB if scale requires |
| Later | Customer portal, advanced sizing engine, inventory, multi-branch |

## 6. Resource Notes

- Primary builder: AppSheet-proficient person or owner + consultant
- Owner must supply real rates and typical load examples early
- Keep a parallel “sandbox” Sheet for experiments
