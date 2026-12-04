# Agents & Automation
**Solar Pro**

**Version:** 1.0 | 02 December 2026

---

## 1. Purpose

This document describes the automated “agents” (AppSheet bots / automations and future intelligent agents) that reduce manual work and enforce business rules.

## 2. MVP Automations (AppSheet Bots)

| Agent / Bot | Trigger | Action | Notes |
|-------------|---------|--------|-------|
| Quotation PDF Generator | Status changes to Approved or manual button | Populate document template → save PDF to Drive → optionally attach link to quote | Core delivery mechanism |
| Balance Recalculator | Payment added / edited / deleted | Update Quote.Balance and possibly suggest status change | Keep financials consistent |
| Follow-up Reminder | Scheduled (daily) or on FollowUpDate | Notify owner of due follow-ups | Simple email/push if supported |
| Archive Helper | Manual or scheduled | Soft-archive old completed/cancelled quotes older than X months | Optional housekeeping |
| Export Packager | Manual action | Generate multi-table CSV/XLSX package | Useful for accounting |

## 3. Calculation Agents (Expression-based)

These are not traditional bots but always-on calculation agents:

- **Load Agent** – Recomputes TotalWatts and DailyKWh whenever appliances change
- **Battery Agent** – Recomputes Capacity and BackupHours when DoD, efficiency, or load changes
- **PV Agent** – Recomputes array size and panel count from daily energy + assumptions
- **Quote Total Agent** – Maintains Subtotal / Total / Balance from lines + payments

## 4. Future Intelligent Agents (Post-MVP)

| Agent | Capability | Possible Implementation |
|-------|------------|-------------------------|
| Sizing Advisor | Suggests system configurations based on load profile + budget | Cloud Function + simple rules or LLM |
| Rate Watcher | Alerts when material prices change significantly | Scheduled check + notification |
| Quote Quality Checker | Flags missing lines, unrealistic discounts, incomplete client data | Validation bot |
| Follow-up Copilot | Drafts WhatsApp/email messages from quote context | LLM + template |
| Anomaly Detector | Unusual payment patterns or extreme load values | Simple statistical rules |

## 5. Agent Design Principles

1. **Idempotent** where possible
2. **Auditable** – log important automated actions
3. **Fail gracefully** – never leave data in half-updated state
4. **Human override** – owner can always manually correct
5. **Visible** – user should understand when an agent has acted

## 6. Recommended Implementation Order

1. PDF Generator (highest business value)
2. Balance & Total calculators (data integrity)
3. Follow-up reminders
4. Export packaging
5. Smarter advisory agents

## 7. Monitoring

- Track failed PDF generations
- Monitor automation quota usage (AppSheet plan limits)
- Log status transition attempts that violate rules
