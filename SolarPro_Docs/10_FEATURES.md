# Features Catalog
**Solar Pro**

**Version:** 1.0 | 02 December 2026

---

## 1. Client Management
- Create client with unique ClientID
- Capture name, phone, address, optional GPS, budget, notes
- Search by name, phone, location
- Follow-up date and status
- Soft archive (Active flag)
- View related loads and quotations from client detail

## 2. Load Calculator
- Multiple appliance rows per load calculation
- Fields: Name, Quantity, Watts each, Hours per day
- Auto-calculate:
  - Total Watts per appliance
  - Daily kWh per appliance
  - Connected load (sum of watts)
  - Total daily energy (kWh)
- Optional demand factor
- Notes per calculation

## 3. System & Battery Estimator
- System type (On-grid / Hybrid / Off-grid)
- Configurable assumptions:
  - Peak Sun Hours
  - Performance Ratio
  - Panel wattage
  - Battery voltage
  - Depth of Discharge (DoD)
  - System efficiency
- Outputs:
  - Estimated PV kW
  - Panel count (rounded up)
  - Inverter kW (preliminary)
  - Battery capacity (kWh / Ah)
  - Estimated backup hours
- Clear “Estimate only” labeling

## 4. Rate & Materials Catalog
- Create / edit / deactivate rate items
- Category, Item name, Unit, Unit price, Currency
- Active / Inactive flag
- Search and filter
- Last updated timestamp

## 5. Quotation Engine
- Create quotation linked to client (and optionally design)
- Itemized lines with:
  - Description snapshot
  - Quantity
  - Unit price snapshot
  - Line total
- Header: Subtotal, Discount, Tax (optional), Final Total
- Status workflow: Draft → Pending → Approved / Rejected → Completed / Cancelled
- Validity date
- Notes / terms

## 6. Payment Tracking
- Multiple payments per quotation
- Date, Amount, Method, Reference, Notes
- Running balance = Total − Sum of payments
- Visual indication when fully paid

## 7. Document Generation
- Generate printable / shareable quotation PDF
- Uses snapshot data (never live rates)
- Stored in controlled Google Drive folder
- Link or attachment available from quote record

## 8. Export & Reporting
- Export clients, loads, designs, rates, quotations, payments
- Filtered export by date range or status
- Excel-compatible (XLSX or CSV)
- Dashboard summaries: client count, open quotes, pending amounts, follow-ups due

## 9. Dashboard
- High-level KPIs
- Quick action buttons (New Client, New Quote, etc.)
- List of upcoming follow-ups
- Recent activity (optional)

## 10. Validation & Data Quality
- Prevent negative quantities, wattages, hours, prices, payments
- Percentage fields constrained
- Required field enforcement
- Stable ID relationships
- Audit fields (Created / Updated) where supported

## 11. Security & Access
- Google account authentication required
- Restricted Sheet and Drive permissions
- No public anonymous access in MVP

## Future Feature Candidates
- Staff roles & job assignment
- Customer-facing quote view
- WhatsApp / email message templates
- Advanced tax & multi-currency
- Inventory linkage
- Official engineering report generation
