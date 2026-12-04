# Solar Pro
**Solar Business Management & Calculator App**

Version 1.0 | 02 December 2026

---

## Overview

Solar Pro is a practical web/mobile application designed for small solar businesses. It helps owners manage customers, calculate electrical loads, estimate solar + battery systems, maintain material rates, create professional quotations, track payments, and export clean records.

**MVP Platform:** Google AppSheet + Google Sheets + Google Drive

> Important: All solar and battery calculations are **preliminary estimates**. Final designs must be verified against equipment datasheets, site conditions, local codes, and qualified engineering judgment.

## Documentation Package

| File | Description |
|------|-------------|
| `01_PRD.md` | Product Requirements Document |
| `02_DESIGN.md` | Information architecture & interaction design |
| `03_ARCHITECTURE.md` | System architecture |
| `04_DATABASE.md` | Data model & relationships |
| `05_API.md` | Logical interfaces & operations |
| `06_AGENTS.md` | Automations & future agents |
| `07_README.md` | This file |
| `08_PLAN.md` | Implementation plan & roadmap |
| `09_SETUP.md` | Setup & configuration guide |
| `10_FEATURES.md` | Detailed feature list |
| `11_AUTH.md` | Authentication & authorization |
| `12_MCP.md` | Model Context Protocol / tool integration notes |
| `13_INTEGRATIONS.md` | External integrations |
| `14_TESTING.md` | Testing strategy |
| `15_DEBUGGING.md` | Debugging & troubleshooting |
| `16_UI_UX_DESIGN_SYSTEM.md` | UI/UX Design System (colors, themes, patterns, animations) |
| `17_ADVANCED_MOTION_DESIGN.md` | Advanced Motion Design Patterns |
| `18_VISUAL_STYLES_GLASS_AND_ALTERNATIVES.md` | Glassmorphism & Visual Style Alternatives |

Also included from original package:
- `SolarPro_SRS.docx` – Software Requirements Specification
- `SolarPro_SAD.docx` – Software Architecture Description
- UML-style diagrams (Use Case, Class, Activity, Sequence, State, Component, Deployment, Package)

## Quick Start (High Level)

1. Create Google Sheet with the tables defined in `04_DATABASE.md`
2. Build AppSheet app on top of the Sheet
3. Configure views, expressions, actions, and security
4. Set up Drive folder for PDFs
5. Create document template for quotations
6. Test the full client → quote → PDF → payment flow

See `09_SETUP.md` for detailed steps.

## Key Business Rules

- Quotation prices are **snapshots** — historical quotes never change when rates are updated
- All calculations display units and assumptions
- Records are archived, not deleted
- Default currency = PKR (configurable)

## Status

Baseline documentation package ready for prototype construction and verification.

## License / Ownership

Project documents for internal use by the Solar Pro project owner. Update ownership and licensing as needed.
