# Setup & Configuration Guide
**Solar Pro**

**Version:** 1.0 | 02 December 2026

---

## 1. Prerequisites

- Google account with access to Google Sheets and Google Drive
- AppSheet account (Core or higher recommended for automation & PDF)
- Sample rate list and a few real client/appliance examples
- Decision on default currency (PKR recommended)

## 2. Google Sheet Setup

1. Create a new Google Spreadsheet named `SolarPro_Data`
2. Create one tab per table (see `04_DATABASE.md`):
   - Clients
   - LoadCalculations
   - Appliances
   - SystemDesigns
   - BatteryDesigns
   - RateItems
   - Quotations
   - QuoteLines
   - Payments
3. Add header row with exact column names
4. Set first data row with sample records
5. Protect the header row
6. Share the Sheet only with accounts that will use the app (Editor access)

## 3. AppSheet App Creation

1. Go to AppSheet → Create → App → start from existing Google Sheet
2. Select `SolarPro_Data`
3. AppSheet will auto-detect tables
4. Manually set:
   - Key columns
   - Label columns
   - Ref columns (ClientID, LoadID, QuoteID, etc.)
5. Turn on “Require user sign-in”

## 4. Core Configuration Checklist

### Data
- [ ] All keys unique and stable
- [ ] Refs correctly point to parent tables
- [ ] Virtual columns or App formulas for TotalWatts, DailyKWh, LineTotal, Balance
- [ ] Enum columns for Status, SystemType, Payment Method

### Views
- [ ] Dashboard (primary landing)
- [ ] Clients (Deck or Table + Detail + Form)
- [ ] Inline child views for Appliances and QuoteLines
- [ ] Rates list with Active filter
- [ ] Quotations list with status filter

### Actions
- [ ] “Create Quotation from Client / Design”
- [ ] “Add Payment”
- [ ] “Generate PDF”
- [ ] “Archive Client / Quote”
- [ ] Status change actions with conditions

### Security
- [ ] Require sign-in
- [ ] Restrict Sheet sharing
- [ ] Create dedicated Drive folder for PDFs and restrict sharing
- [ ] Test that anonymous access is impossible

## 5. PDF Quotation Setup

1. Create a Google Doc template with placeholders for:
   - Client name, phone, address
   - Quote number, date, valid until
   - Line items table
   - Subtotal, discount, total
   - Terms & notes
2. Create AppSheet automation:
   - Trigger: Button or status change
   - Task: “Create a new file from a template”
   - Save to dedicated Drive folder
   - Optionally write the file URL back to the Quotation record

## 6. Export Setup

- Use AppSheet’s built-in export where available
- Or create an automation / script that produces CSV files of filtered tables
- Test opening the files in Excel / Google Sheets

## 7. Initial Data Load

1. Enter 10–20 real or realistic RateItems
2. Create 3–5 sample Clients with appliances
3. Run full calculation and quotation flow
4. Verify snapshot behavior (change a rate → old quote unchanged)

## 8. Backup Routine

- Weekly: File → Download → Excel or make a copy of the Sheet
- Keep PDF folder backed up or synced
- Document the restore procedure

## 9. Go-Live Checklist

- [ ] Real rates loaded
- [ ] PDF looks professional
- [ ] Mobile app tested on Android
- [ ] Desktop browser tested
- [ ] Permissions verified
- [ ] Owner trained on rate updates and archive process
