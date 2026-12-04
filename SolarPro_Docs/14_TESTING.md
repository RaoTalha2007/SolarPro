# Testing Strategy
**Solar Pro**

**Version:** 1.0 | 02 December 2026

---

## 1. Testing Goals

- Verify calculation correctness
- Guarantee quotation price immutability
- Confirm end-to-end business flow
- Catch permission and export problems early
- Validate mobile + desktop usability

## 2. Test Levels

### 2.1 Unit / Expression Tests
- Appliance TotalWatts = Qty × Watts
- Daily kWh formula
- Battery nominal kWh formula
- PV kW and panel count (ceiling)
- LineTotal, Subtotal, Total, Balance

### 2.2 Integration Tests
- Client → Load → Appliances → Design → Quote → Lines → Payments → PDF
- Rate change does **not** affect existing QuoteLines
- Status transitions only allow legal moves
- Archive hides record but keeps history

### 2.3 End-to-End / Acceptance Tests
Use the official checklist from the SRS:

1. Create client and find by name/phone
2. Add multiple appliances → verify totals
3. Change DoD/efficiency → battery estimate updates
4. Change a rate → new quote uses new price; old quote unchanged
5. Record multiple payments → balance correct
6. Generate PDF → customer + line items correct
7. Export → opens cleanly in Excel with proper headers
8. Test on Android phone and desktop browser

### 2.4 Non-Functional Tests
- Form save time under normal conditions
- Behavior with 100–500 rows per major table
- Permission denial when accessing as unauthorized account
- PDF generation failure handling

## 3. Test Data

Maintain a dedicated **Sandbox** Google Sheet with:
- 5–10 realistic clients
- Varied appliance mixes (lights, fans, fridge, AC, pumps)
- Multiple rate versions
- Quotes in every status
- Partial and full payments

## 4. Regression Suite (Minimum)

Run after any change to expressions or automations:

- Load calculation with known inputs
- Battery calculation with known DoD/efficiency
- Snapshot test (rate change)
- Balance test
- PDF content spot-check
- Export header check

## 5. User Acceptance

- Owner performs real quotations for 5–10 actual enquiries
- Collect feedback on speed, missing fields, confusing labels
- Confirm that exported data is usable by the accountant

## 6. Sign-off Criteria

MVP can be considered accepted when:
- All high-priority functional requirements pass
- Snapshot and balance rules are solid
- PDF and export work reliably
- Owner is comfortable performing daily work in the app
