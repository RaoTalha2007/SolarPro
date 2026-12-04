# API & Interface Specification
**Solar Pro**

**Version:** 1.0 | 02 December 2026

> In the AppSheet MVP the “API” is largely internal (AppSheet expressions, actions, and Google services). This document describes the logical interfaces and the external surfaces that exist or can be exposed later.

---

## 1. Internal Interfaces (AppSheet MVP)

| Interface | Direction | Purpose |
|-----------|-----------|---------|
| AppSheet ↔ Google Sheets | Bi-directional | Read/write all business tables |
| AppSheet ↔ Google Drive | Write primarily | Store generated PDFs and export files |
| AppSheet Automation | Triggered | PDF generation, notifications, status changes |
| AppSheet Expressions | Internal | Calculations, validations, virtual columns |

## 2. Logical Service Boundaries

Even in low-code form, treat these as logical services:

1. **Client Service** – CRUD + search + archive
2. **Load Service** – Appliance management + load/energy calculation
3. **Design Service** – System & battery estimation
4. **Rate Service** – Catalog management
5. **Quotation Service** – Header + lines + status + snapshot pricing
6. **Payment Service** – Record payments + balance
7. **Document Service** – PDF generation + file storage
8. **Export Service** – Filtered multi-table export
9. **Auth Service** – Identity & access

## 3. Key Operations (Logical API)

### Clients
- `createClient(payload)`
- `updateClient(clientId, payload)`
- `getClient(clientId)`
- `searchClients(query)`
- `archiveClient(clientId)`

### Load & Appliances
- `createLoadCalculation(clientId)`
- `addAppliance(loadId, appliance)`
- `updateAppliance(applianceId, data)`
- `recalculateLoad(loadId)` → returns TotalWatts, DailyKWh

### System & Battery
- `createSystemDesign(loadId, assumptions)`
- `updateAssumptions(designId, assumptions)`
- `estimateBattery(designId, params)` → CapacityKWh, BackupHours, etc.

### Rates
- `createRateItem(item)`
- `updateRateItem(rateId, data)`
- `deactivateRateItem(rateId)`
- `listActiveRates(category?)`

### Quotations
- `createQuotation(clientId, designId?)`
- `addQuoteLine(quoteId, {description, qty, unitPrice})`  // snapshot
- `updateQuoteHeader(quoteId, {discount, status, notes})`
- `changeStatus(quoteId, newStatus)`  // validated transitions
- `getQuoteWithLines(quoteId)`

### Payments
- `addPayment(quoteId, {amount, date, method, reference})`
- `getBalance(quoteId)`

### Documents & Export
- `generateQuotationPDF(quoteId)` → Drive file URL
- `exportRecords(filters, format)` → CSV / XLSX link

## 4. Status Transition Rules (Quotation)

Allowed transitions (enforce in actions):

```
Draft      → Pending | Cancelled
Pending    → Approved | Rejected | Cancelled
Approved   → Completed | Cancelled
Rejected   → Draft (re-open) | Cancelled
Completed  → (terminal)
Cancelled  → (terminal)
```

## 5. External Integration Points (Future / Optional)

| Integration | Purpose | Notes |
|-------------|---------|-------|
| WhatsApp / Email share | Send PDF link to customer | Manual or automation |
| Google Drive API | Advanced file management | Already used via AppSheet |
| Webhook / Cloud Function | Complex sizing or custom PDF | Post-MVP |
| Accounting export | QuickBooks / local software | Via clean CSV/XLSX |
| SMS gateway | Payment reminders | Future |

## 6. Error Handling Principles

- Validation errors returned before write
- Calculation failures surface clear messages (“Efficiency must be between 0 and 1”)
- PDF generation failure → allow manual retry + fallback export
- Auth failures → redirect to sign-in

## 7. Versioning & Evolution

- MVP: No public REST API
- Later: Introduce versioned REST or GraphQL layer in front of a proper database while keeping AppSheet as one possible client

## 8. Security Notes for Interfaces

- All write operations require authenticated session
- File links should be restricted or time-limited where possible
- Never expose raw Sheet IDs or service account keys to the client
