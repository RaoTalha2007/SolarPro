# Architecture Document
**Solar Pro**

**Version:** 1.0 | 02 December 2026

---

## 1. Architecture Style

**Low-code / data-centric cloud application**  
Primary proposed stack for MVP:  
**AppSheet + Google Sheets + Google Drive**

The architecture is intentionally simple so a non-developer owner can maintain rates and data. It can evolve to a dedicated backend (Node/Python + PostgreSQL/Firestore) if scale or complex logic demands it.

## 2. Architectural Goals

- Rapid delivery of working mobile + web app
- Stable relationships via unique IDs (no name-based keys)
- Editable business rates and sizing assumptions
- Immutable quotation pricing (snapshots)
- Easy Excel-compatible export
- Controlled access to customer data

## 3. High-Level System Context

```
[ Business User ]
       │
       ▼
[ AppSheet App (UI + Logic + Auth) ]
       │
       ├──► Google Sheets (primary data store)
       │
       └──► Google Drive (PDF quotations + export files)
```

Customers only receive generated PDFs or shared links; they do not log into the app in MVP.

## 4. Component Architecture (Logical)

| Component | Responsibility | Implementation |
|-----------|----------------|----------------|
| Presentation | Forms, tables, dashboard, navigation | AppSheet Views |
| Business Logic | Calculations, validations, status transitions | AppSheet Expressions, Actions, Automation |
| Data Layer | Persistent records + relationships | Google Sheets tables + Ref columns |
| File Layer | Quotation PDFs, export artifacts | Google Drive |
| Identity | Authentication & access control | Google / AppSheet sign-in |
| Export | CSV / XLSX generation | AppSheet export or automation |

## 5. Data Architecture Principles

- Stable primary keys (`UNIQUEID()` or equivalent)
- Parent–child relationships via Ref columns
- Snapshot pattern for quotation lines
- Soft archive (Active flag) instead of hard delete
- Visible assumption fields for all sizing calculations

## 6. Key Workflows (Architectural View)

### 6.1 Client-to-Quotation
Client → LoadCalculation → Appliances → SystemDesign → BatteryDesign → Quotation → QuoteLines → PDF

### 6.2 Load & Battery Calculation
User inputs → AppSheet virtual/persisted columns → Real-time totals & estimates

### 6.3 Quotation Generation
Select client + design + rates → Create header + snapshot lines → Calculate totals → Optional automation → PDF in Drive

### 6.4 Quotation Lifecycle (State Machine)
Draft → Pending → Approved / Rejected → Completed / Cancelled

## 7. Deployment Architecture

- User accesses via AppSheet mobile app or browser
- AppSheet runtime executes configuration and talks to Google APIs
- Internet required for sync and automation
- Source Google Sheet and Drive folder kept private (not public)

## 8. Security Architecture

- Mandatory authenticated access
- Google Sheet & Drive folder permissions restricted to authorized accounts
- Least privilege for any future staff roles
- Minimal PII collection; GPS optional
- Shared PDF links controlled by owner

## 9. Performance & Scaling Considerations

- Keep tables lean; avoid heavy virtual columns on large datasets
- Use slices / security filters carefully
- Archive old records
- Migration path: AppSheet Database or external SQL/NoSQL when needed

## 10. Architecture Decision Records (Summary)

| Decision | Choice | Rationale |
|----------|--------|-----------|
| UI Runtime | AppSheet | Fastest path to mobile + web forms |
| Database | Google Sheets | Visible, portable, low setup cost |
| File Storage | Google Drive | Native PDF & export support |
| Calculations | Expressions + virtual columns | Sufficient for MVP sizing |
| Quotation Pricing | Snapshot columns | Protects historical integrity |
| Auth | Google accounts | Simple & secure for small team |

## 11. Evolution Path

1. MVP on AppSheet + Sheets
2. Add AppSheet Database if concurrency grows
3. Extract complex sizing into Cloud Function / external service
4. Full custom web app (React/Next + backend) if required

## 12. Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Sheet row / complexity limits | Archive + lean design + migration plan |
| Formula drift | Versioned assumption fields + test cases |
| Plan export limits | Early validation + CSV fallback |
| Accidental data exposure | Strict sharing + auth only |

---

**Related Documents:** `04_DATABASE.md`, `05_API.md`, `08_PLAN.md`
