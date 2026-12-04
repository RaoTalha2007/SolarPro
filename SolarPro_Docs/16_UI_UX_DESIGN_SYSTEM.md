# UI / UX Design System
**Solar Pro — Visual Design, Patterns, Themes & Motion**

**Version:** 1.0 | 02 December 2026  
**Status:** Design System for AppSheet + future custom web UI

---

## 1. Design Philosophy

**Core Principles**

1. **Clarity over decoration** — Solar calculations and money must be instantly readable.
2. **Trust & professionalism** — Clean, technical, reliable feel (not playful or consumer-flashy).
3. **Speed on mobile** — Large touch targets, minimal steps, progressive disclosure.
4. **Data hierarchy** — Important numbers (Total, Balance, kWh, kW) stand out.
5. **Consistent patterns** — Same interaction language everywhere.

**Tone**
- Professional solar business tool
- Calm, precise, trustworthy
- Suitable for both field use (bright sun) and office use

---

## 2. Color System

### 2.1 Primary Palette

| Role | Name | Hex | Usage |
|------|------|-----|-------|
| Primary | Solar Blue | `#0B5FFF` | Main actions, links, active states, primary buttons |
| Primary Dark | Deep Blue | `#0842C0` | Hover / pressed states |
| Primary Light | Soft Blue | `#E8F0FF` | Selected rows, light backgrounds, chips |
| Accent | Solar Amber | `#F59E0B` | Highlights, warnings, important numbers, “Estimate” badges |
| Accent Soft | Warm Amber | `#FEF3C7` | Subtle accent backgrounds |

### 2.2 Neutral Palette

| Role | Name | Hex | Usage |
|------|------|-----|-------|
| Background | Pure White | `#FFFFFF` | Main app background |
| Surface | Light Gray | `#F8FAFC` | Cards, secondary surfaces |
| Border | Cool Gray | `#E2E8F0` | Dividers, input borders |
| Text Primary | Near Black | `#0F172A` | Headings, important text |
| Text Secondary | Slate | `#64748B` | Labels, secondary info |
| Text Muted | Soft Slate | `#94A3B8` | Placeholders, disabled |

### 2.3 Semantic Colors

| Role | Hex | Usage |
|------|-----|-------|
| Success | `#10B981` | Paid, Completed, positive balance |
| Warning | `#F59E0B` | Pending, follow-up due, estimates |
| Danger | `#EF4444` | Overdue, Rejected, Cancelled, errors |
| Info | `#3B82F6` | Neutral informational states |

### 2.4 Status Colors (Quotations)

| Status | Background | Text | Badge Style |
|--------|------------|------|-------------|
| Draft | `#F1F5F9` | `#475569` | Neutral gray |
| Pending | `#FEF3C7` | `#92400E` | Amber |
| Approved | `#D1FAE5` | `#065F46` | Green |
| Rejected | `#FEE2E2` | `#991B1B` | Red |
| Completed | `#DBEAFE` | `#1E40AF` | Blue |
| Cancelled | `#F1F5F9` | `#64748B` | Muted |

### 2.5 Dark Mode (Optional Future)

Keep the same structure but invert:
- Background: `#0F172A`
- Surface: `#1E293B`
- Text Primary: `#F8FAFC`
- Primary remains `#3B82F6` or slightly brighter for contrast

---

## 3. Typography

### 3.1 Font Stack

**Primary:** Inter / system-ui / -apple-system / BlinkMacSystemFont / "Segoe UI" / Roboto / sans-serif

**Monospace (for IDs & numbers):** ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace

### 3.2 Type Scale

| Level | Size | Weight | Usage |
|-------|------|--------|-------|
| Display | 28–32 px | 700 | Dashboard big numbers |
| H1 | 22–24 px | 700 | Screen titles |
| H2 | 18–20 px | 600 | Section headers |
| H3 | 16 px | 600 | Card titles |
| Body | 15–16 px | 400 | Main content |
| Body Small | 13–14 px | 400 | Secondary text |
| Caption | 12 px | 500 | Labels, badges, timestamps |
| Numeric Emphasis | 20–28 px | 700 | Totals, balances, kWh, kW |

### 3.3 Number Styling Rules

- Monetary values: always show currency symbol or code (PKR)
- Energy: always show unit (kWh, W, kW, Ah)
- Use tabular figures where possible for alignment in tables
- Important totals use larger weight + primary or accent color

---

## 4. Spacing & Layout

### 4.1 Spacing Scale (8-point)

`4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64`

### 4.2 Layout Rules

- **Mobile first**: content max-width ~420–480 px on phone
- **Desktop**: content max-width 1100–1280 px, side navigation or top tabs
- **Card padding**: 16–20 px
- **Section gaps**: 24–32 px
- **Form field vertical gap**: 16 px
- **Touch target minimum**: 44 × 44 px

### 4.3 Grid

- Mobile: single column
- Tablet: 2-column for lists + detail where useful
- Desktop: optional left navigation (220–260 px) + main content

---

## 5. Design Patterns & Components

### 5.1 Buttons

| Type | Style | When to use |
|------|-------|-------------|
| Primary | Filled Solar Blue, white text | Main action (Save, Create Quote, Generate PDF) |
| Secondary | Outline blue or light fill | Secondary actions |
| Ghost | Text only / light hover | Tertiary actions |
| Danger | Red outline or filled | Delete / Cancel / Reject |
| Success | Green | Mark Paid / Complete |

**States:** Default → Hover → Active → Disabled → Loading (spinner)

### 5.2 Cards

- White background
- 1 px border `#E2E8F0` or very subtle shadow
- 12–16 px radius
- Clear header + content + optional footer actions
- Used for: Client summary, Quote summary, Dashboard KPI, Design result

### 5.3 Status Badges / Chips

- Pill shape (full rounded)
- Small padding (6–10 px horizontal)
- Status color background + matching text
- Always include text label (never color alone)

### 5.4 Form Inputs

- Height: 44–48 px on mobile
- Border: 1 px `#E2E8F0`
- Focus: 2 px Solar Blue ring
- Error: red border + helper text below
- Labels above fields (not floating for better readability of technical data)
- Units shown as suffix or helper text (W, kWh, PKR, %)

### 5.5 Tables / Lists

- Mobile: Card-style list items (not dense tables)
- Desktop: Clean table with sticky header
- Alternating row subtle background optional
- Important columns (Total, Balance, Status) right-aligned or emphasized
- Inline actions on hover / swipe

### 5.6 Empty States

- Simple illustration or icon
- Short message
- Primary CTA button
- Example: “No clients yet — Add your first client”

### 5.7 Dashboard KPI Cards

- Large number
- Small label underneath
- Optional trend or status indicator
- Tap → filtered list

---

## 6. Iconography

**Style:** Outlined / dual-tone, 24 px base size, 1.5–2 px stroke

**Recommended set:** Heroicons, Lucide, or Phosphor (consistent)

**Key icons:**
- Client / User
- Lightning / Bolt (load & energy)
- Solar Panel / Sun
- Battery
- Document / Quote
- Money / Payment
- Chart / Dashboard
- Settings
- Search
- Plus / Add
- PDF / Download
- Check / Status

Icons should always be paired with text labels on primary navigation.

---

## 7. Animation & Motion

### 7.1 Motion Principles

- **Subtle & fast** — never delay the user
- **Meaningful** — only animate to show state change or hierarchy
- **Respect reduced motion** — honor `prefers-reduced-motion`

### 7.2 Timing

| Type | Duration | Easing |
|------|----------|--------|
| Micro (hover, press) | 100–150 ms | ease-out |
| Standard transitions | 200–250 ms | ease-in-out |
| Page / view enter | 250–300 ms | ease-out |
| Complex (PDF generating) | up to 400 ms | ease |

### 7.3 Recommended Animations

| Interaction | Animation |
|-------------|-----------|
| Button press | Slight scale (0.98) + color darken |
| Card appear | Fade + slight upward move (8–12 px) |
| List item add | Fade + height expand |
| Status change | Badge color cross-fade |
| Number update (totals) | Subtle count-up or quick fade |
| Modal / bottom sheet | Slide up + fade backdrop |
| Success feedback | Green check scale-in |
| Loading | Skeleton or circular spinner (primary color) |
| Pull to refresh | Native platform behavior |

### 7.4 Forbidden / Avoid

- Long decorative animations
- Parallax
- Continuous looping animations on static screens
- Motion that moves content while user is reading numbers

---

## 8. Screen-Level Design Patterns

### 8.1 Dashboard
- Top: greeting + date
- KPI row (2×2 or horizontal scroll on mobile)
- Quick actions (New Client, New Quote)
- “Follow-ups due” list
- Recent activity (optional)

### 8.2 Client List
- Search bar sticky
- Filter chips (Active / All / Follow-up)
- Card list with Name, Phone, Last activity, Status

### 8.3 Client Detail
- Header with name + actions
- Tabs or sections: Overview · Loads · Quotes · Notes
- Sticky “Create Quote” button

### 8.4 Load Calculator
- Appliance list as editable cards or simple table
- Live totals bar at bottom (Total Watts + Daily kWh) — always visible
- “Add Appliance” prominent

### 8.5 System & Battery Result
- Clear “Estimate” badge
- Big numbers for PV kW, Battery kWh, Backup Hours
- Assumptions shown in collapsible section
- Warning text: “Preliminary estimate only”

### 8.6 Quotation
- Header info
- Line items
- Sticky totals footer (Subtotal → Discount → Total → Balance)
- Status badge + actions (Generate PDF, Add Payment, Change Status)

---

## 9. Accessibility

- Minimum contrast ratio 4.5:1 for text
- Status never conveyed by color alone
- All interactive elements keyboard accessible (desktop)
- Touch targets ≥ 44 px
- Form errors announced clearly
- Support dynamic type / large text where platform allows

---

## 10. Platform-Specific Notes

### AppSheet
- Follow AppSheet’s native components as much as possible
- Use brand colors via AppSheet theme settings where available
- Keep custom formatting minimal to stay maintainable

### Future Custom Web App
- Implement this design system with Tailwind or CSS variables
- Use the exact color tokens above
- Component library: Headless UI + custom styling or shadcn/ui adapted to this palette

---

## 11. Design Tokens (Summary for Developers)

```css
:root {
  --color-primary: #0B5FFF;
  --color-primary-dark: #0842C0;
  --color-primary-light: #E8F0FF;
  --color-accent: #F59E0B;
  --color-success: #10B981;
  --color-warning: #F59E0B;
  --color-danger: #EF4444;
  --color-bg: #FFFFFF;
  --color-surface: #F8FAFC;
  --color-border: #E2E8F0;
  --color-text: #0F172A;
  --color-text-secondary: #64748B;
  --radius-md: 12px;
  --radius-lg: 16px;
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.06);
}
```

---

## 12. Deliverables Checklist for Design Implementation

- [ ] Color theme applied in AppSheet (or CSS variables)
- [ ] Status badge styles for all 6 quotation states
- [ ] Consistent button hierarchy
- [ ] Live totals bar on Load Calculator
- [ ] Clear “Estimate only” treatment on design screens
- [ ] Empty states for all major lists
- [ ] Loading & success feedback
- [ ] Mobile touch targets verified
- [ ] Contrast checked

---

**This design system prioritizes clarity, speed, and trust for a solar business tool.**  
It can be applied first in AppSheet theme settings and later fully realized in a custom web frontend.

---

## 13. Visual Style Direction (Updated)

**Chosen Approach: Soft Modern + Selective Glassmorphism**

| Layer | Style | Notes |
|-------|-------|-------|
| App background | Soft gray `#F8FAFC` | Clean, high readability |
| Main content cards | Soft elevated white cards | Default for most UI |
| Floating elements | Glassmorphism | KPI cards, sticky totals, modals, bottom sheets |
| Primary buttons | Solid Solar Blue | Maximum contrast |
| Special surfaces | Very light aurora (optional) | Dashboard header / login only |

### Glassmorphism Tokens

```css
.glass-card {
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(16px) saturate(180%);
  -webkit-backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(15, 23, 42, 0.08);
}
```

**Rules**
- Use glass only on floating / overlay layers
- Never use glass on long data tables or primary calculation results
- In pure AppSheet MVP → approximate with semi-transparent surfaces + shadow
- Full glassmorphism activates in custom web / React Native version

See full exploration in `18_VISUAL_STYLES_GLASS_AND_ALTERNATIVES.md`
