# Debugging & Troubleshooting Guide
**Solar Pro**

**Version:** 1.0 | 02 December 2026

---

## 1. General Approach

1. Reproduce with the smallest possible data set
2. Check whether the issue is data, expression, permission, or platform limit
3. Verify in both mobile app and browser when relevant
4. Keep a sandbox Sheet for safe experimentation

## 2. Common Issues & Fixes

### Calculations look wrong
- Confirm units (W vs kW, hours/day)
- Check that virtual columns / App formulas are evaluating
- Verify no blank numeric fields are being treated as zero incorrectly
- Re-save the parent record to force recalculation

### Old quotation prices changed
- This should never happen. Check that QuoteLines store `UnitPriceSnapshot` and `DescriptionSnapshot` and that no action is updating them from RateItems.

### PDF generation fails
- Verify AppSheet plan supports the automation
- Check template placeholders match column names exactly
- Confirm Drive folder permissions
- Look at automation run history for error messages
- Fallback: export quote data and generate PDF manually

### Export is incomplete or messy
- Test single-table export first
- Check column headers for special characters
- Verify date and number formats
- Try CSV if XLSX is problematic on the current plan

### Cannot find a client / record
- Check Active / archive flags
- Clear search filters
- Confirm security filters / slices are not hiding rows
- Verify the user is signed in with an authorized account

### Sync or performance problems
- Reduce number of virtual columns on large tables
- Archive old completed quotations
- Avoid overly complex nested SELECT expressions
- Check internet connectivity and AppSheet status

### Permission denied
- Confirm the Google account is added to both the AppSheet app and the underlying Sheet/Drive folder
- Re-share the Sheet with Editor rights if needed
- Sign out and sign in again

## 3. Useful Diagnostic Steps

1. Open the Google Sheet directly and inspect raw values
2. In AppSheet, use “View data” / test expressions in the editor
3. Check Automation → History for failed runs
4. Create a brand-new simple record and see if the problem still occurs
5. Compare behavior in a fresh browser / incognito window

## 4. Logging Recommendations

- Add a simple “LastError” or “Notes” field on critical tables for manual notes
- For future custom backend: structured application logs + correlation IDs
- Keep a change log of rate updates (who/when)

## 5. Recovery Procedures

**Accidental rate change impact (should be prevented by design):**  
Historical quotes are protected by snapshots. Only new quotes are affected.

**Accidental archive:**  
Set Active = Yes again.

**Lost PDF:**  
Re-run the generation action from the quote record.

**Corrupted Sheet:**  
Restore from Google Drive version history or from the latest Excel backup.

## 6. When to Escalate / Redesign

- Frequent formula complexity hitting platform limits
- Multiple concurrent users causing sync conflicts
- Need for complex multi-step transactions
- Requirement for official certified design outputs

At that point evaluate moving core logic to a proper database + backend while keeping AppSheet or a custom UI as the front end.
