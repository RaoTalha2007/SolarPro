# MCP & Tool Integration Notes
**Solar Pro**

**Version:** 1.0 | 02 December 2026

> MCP = Model Context Protocol (or more generally, structured tool/context interfaces for AI agents).

---

## 1. Purpose of this Document

Define how future AI agents or external tools can safely interact with Solar Pro data and actions. Even though the MVP is pure AppSheet, designing clean boundaries now makes later AI assistance much easier.

## 2. Recommended Context Objects

When an AI agent needs to work with Solar Pro, provide it with structured context:

```json
{
  "client": { "ClientID": "...", "Name": "...", "Phone": "...", "Budget": ... },
  "load": { "LoadID": "...", "TotalWatts": ..., "DailyKWh": ... },
  "appliances": [ ... ],
  "design": { "PVkW": ..., "InverterkW": ..., "Assumptions": "..." },
  "battery": { "CapacityKWh": ..., "DoD": ..., "BackupHours": ... },
  "quote": { "QuoteID": "...", "Total": ..., "Status": "...", "Balance": ... },
  "rates": [ { "ItemName": "...", "UnitPrice": ... } ]
}
```

## 3. Safe Tool Surface (Future)

Expose only high-level, validated operations:

| Tool | Description | Risk Level |
|------|-------------|------------|
| `get_client` | Fetch client + related summary | Low |
| `calculate_load` | Recompute from appliance list | Low |
| `suggest_system` | Return estimated PV + battery | Medium |
| `create_draft_quote` | Create draft with snapshot lines | Medium |
| `add_payment` | Record payment | Medium |
| `generate_pdf` | Trigger PDF generation | Medium |
| `export_records` | Filtered export | Medium |
| `update_rate` | Change catalog price | High (needs confirmation) |

## 4. Guardrails for AI Agents

1. Never allow an agent to overwrite historical QuoteLine prices
2. Require human confirmation for rate changes and status moves to Completed/Cancelled
3. Always return units and assumptions with any sizing suggestion
4. Log every agent-initiated write
5. Prefer “suggest → human approve → execute” pattern for commercial actions

## 5. Current MVP Reality

- No public MCP server yet
- All logic lives inside AppSheet expressions and automations
- External AI can still help by:
  - Drafting WhatsApp messages from exported quote data
  - Reviewing exported CSVs
  - Suggesting rate structures offline

## 6. Future Implementation Path

1. Move critical business logic behind a small authenticated API
2. Expose MCP-compatible tools on top of that API
3. Allow an AI assistant (with proper auth) to help the owner create quotes faster while still keeping humans in the loop for final approval
