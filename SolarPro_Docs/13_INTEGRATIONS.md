# Integrations
**Solar Pro**

**Version:** 1.0 | 02 December 2026

---

## 1. Native Integrations (MVP)

| System | Purpose | How |
|--------|---------|-----|
| Google Sheets | Primary database | AppSheet data source |
| Google Drive | PDF & export storage | AppSheet automation + folder |
| Google Identity | Authentication | AppSheet sign-in |
| AppSheet Automation | PDF generation, notifications | Built-in bots |

## 2. Sharing & Communication

- **Manual share:** Owner downloads PDF or copies Drive link and sends via WhatsApp / Email / SMS
- **Future:** AppSheet + Zapier / Make.com / custom webhook to auto-send messages

## 3. Export Targets

- Microsoft Excel / Google Sheets (via CSV or XLSX)
- Local accounting software (via clean columnar export)
- Backup archives

## 4. Possible Future Integrations

| Integration | Value | Complexity |
|-------------|-------|------------|
| WhatsApp Business API | Auto-send quotation PDFs | Medium–High |
| Email (Gmail / SMTP) | Formal quotation delivery | Medium |
| JazzCash / EasyPaisa / Bank webhooks | Payment confirmation | High |
| Solar irradiation APIs | Better PV estimates | Medium |
| Equipment vendor catalogs | Live pricing | High |
| Accounting (QuickBooks, Xero, local) | Invoice sync | Medium–High |
| Google Maps | Address / GPS enrichment | Low–Medium |

## 5. Integration Principles

1. Prefer export + manual import over brittle real-time sync in early stages
2. Keep customer PII inside controlled Google resources
3. Any external system that receives data must be under the owner’s control or have a clear data-processing understanding
4. Snapshot commercial data before sending externally

## 6. Recommended First External Integration

After MVP is stable:
1. Reliable PDF → WhatsApp/Email sharing flow (even if semi-manual)
2. Clean multi-table export that accountants can use without cleanup
