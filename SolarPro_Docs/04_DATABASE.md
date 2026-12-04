# Database Design
**Solar Pro**

**Version:** 1.0 | 02 December 2026

---

## 1. Design Principles

- Stable unique keys (never use name or row number as primary key)
- Normalized parent–child relationships via foreign keys / Refs
- Snapshot pattern for commercial documents (quotations)
- Soft delete / archive via `Active` or `Status` flags
- Explicit units and assumption fields stored with calculations

## 2. Entity Relationship Overview

```
Clients 1──* LoadCalculations 1──* Appliances
                │
                └──* SystemDesigns 1──* BatteryDesigns

Clients 1──* Quotations 1──* QuoteLines
                │
                └──* Payments

RateItems (optional Ref) ──► QuoteLines (snapshot)
```

## 3. Table Definitions

### 3.1 Clients
| Column | Type | Notes |
|--------|------|-------|
| ClientID | Text (Key) | UNIQUEID() |
| Name | Text | Required |
| Phone | Text | Searchable |
| Address | Text | |
| GPS | LatLong / Text | Optional |
| Budget | Number | |
| CreatedAt | DateTime | |
| FollowUpDate | Date | |
| FollowUpStatus | Enum | |
| Notes | LongText | |
| Active | Yes/No | Default Yes |
| CreatedBy / UpdatedBy | Text | Where supported |

### 3.2 LoadCalculations
| Column | Type | Notes |
|--------|------|-------|
| LoadID | Text (Key) | |
| ClientID | Ref → Clients | |
| Date | Date | |
| TotalWatts | Number | Computed |
| DailyKWh | Number | Computed |
| DemandFactor | Number | Optional |
| Notes | LongText | |

### 3.3 Appliances
| Column | Type | Notes |
|--------|------|-------|
| ApplianceID | Text (Key) | |
| LoadID | Ref → LoadCalculations | |
| Name | Text | |
| Quantity | Number | ≥ 0 |
| WattsEach | Number | ≥ 0 |
| HoursPerDay | Number | ≥ 0 |
| TotalWatts | Number | Qty × WattsEach |
| DailyKWh | Number | (Qty × Watts × Hours) / 1000 |

### 3.4 SystemDesigns
| Column | Type | Notes |
|--------|------|-------|
| DesignID | Text (Key) | |
| LoadID | Ref | |
| SystemType | Enum | On-grid / Hybrid / Off-grid |
| PVkW | Number | Estimated |
| PanelWatt | Number | Assumption |
| PanelCount | Number | Ceiling calculation |
| InverterkW | Number | Estimated |
| PeakSunHours | Number | Assumption |
| PerformanceRatio | Number | Assumption |
| Assumptions | LongText | Free text or structured |

### 3.5 BatteryDesigns
| Column | Type | Notes |
|--------|------|-------|
| BatteryID | Text (Key) | |
| DesignID | Ref | |
| Voltage | Number | 12/24/48 etc. |
| CapacityAh | Number | |
| CapacityKWh | Number | |
| DoD | Percent | Depth of Discharge |
| Efficiency | Percent | |
| BackupHours | Number | Estimated |
| Chemistry | Enum | Optional |

### 3.6 RateItems
| Column | Type | Notes |
|--------|------|-------|
| RateID | Text (Key) | |
| Category | Text / Enum | Panel, Inverter, Battery, Labour… |
| ItemName | Text | |
| Unit | Text | pc, kW, set, day… |
| UnitPrice | Number | |
| Currency | Text | Default PKR |
| Active | Yes/No | |
| UpdatedAt | DateTime | |

### 3.7 Quotations
| Column | Type | Notes |
|--------|------|-------|
| QuoteID | Text (Key) | |
| ClientID | Ref | |
| DesignID | Ref (optional) | |
| Date | Date | |
| Status | Enum | Draft, Pending, Approved, Rejected, Completed, Cancelled |
| Subtotal | Number | |
| Discount | Number | |
| Tax | Number | Optional |
| Total | Number | |
| Currency | Text | |
| ValidUntil | Date | |
| Notes | LongText | |

### 3.8 QuoteLines
| Column | Type | Notes |
|--------|------|-------|
| QuoteLineID | Text (Key) | |
| QuoteID | Ref | |
| RateID | Ref (optional) | For traceability only |
| DescriptionSnapshot | Text | **Immutable after creation** |
| Qty | Number | |
| UnitPriceSnapshot | Number | **Immutable after creation** |
| LineTotal | Number | Qty × UnitPriceSnapshot |

### 3.9 Payments
| Column | Type | Notes |
|--------|------|-------|
| PaymentID | Text (Key) | |
| QuoteID | Ref | |
| Date | Date | |
| Amount | Number | > 0 |
| Method | Enum | Cash, Bank, JazzCash, EasyPaisa… |
| Reference | Text | |
| Notes | LongText | |

## 4. Calculated Fields (Business Logic)

**Load**
- Appliance.TotalWatts = Quantity × WattsEach
- Appliance.DailyKWh = (Quantity × WattsEach × HoursPerDay) / 1000
- Load.TotalWatts = SUM(Appliances.TotalWatts)
- Load.DailyKWh = SUM(Appliances.DailyKWh)

**Battery (simplified)**
- Required Energy = Load energy during backup period
- Nominal kWh ≈ Required Energy / (DoD × Efficiency)
- Backup Hours ≈ (Nominal kWh × DoD × Efficiency) / Load kW

**PV (simplified)**
- PV kW ≈ Daily kWh / (Peak Sun Hours × Performance Ratio)
- Panel Count = CEILING(PV kW × 1000 / PanelWatt)

**Quotation**
- LineTotal = Qty × UnitPriceSnapshot
- Subtotal = SUM(LineTotals) + labour if separate
- Total = Subtotal − Discount (+ Tax)
- Balance = Total − SUM(Payments.Amount)

## 5. Indexing & Search Recommendations

- Searchable: Client.Name, Client.Phone, RateItems.ItemName
- Filterable: Quotation.Status, Client.Active, RateItems.Active
- Sort: CreatedAt, Date descending for lists

## 6. Data Integrity Rules

1. Child rows must reference valid parent keys
2. QuoteLines prices are written once and never updated from RateItems
3. Soft-archive only (Active = No)
4. Payment Amount cannot exceed remaining balance (soft warning or hard block — decide in implementation)
5. All monetary values stored with consistent currency per quotation

## 7. Migration / Export Considerations

- Every table must be exportable independently
- Relationships preserved via ID columns
- Prefer ISO dates and clear column headers for Excel compatibility
