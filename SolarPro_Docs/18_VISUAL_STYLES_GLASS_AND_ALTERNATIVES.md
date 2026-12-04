# Visual Styles Exploration
**Glassmorphism & Alternatives for Solar Pro**

**Version:** 1.0 | 02 December 2026

---

## 1. Goal

Choose a modern visual language that feels premium and contemporary while remaining **professional, readable, and practical** for a solar business tool used in the field and office.

---

## 2. Style Candidates

### A. Glassmorphism (Frosted Glass)

**Characteristics**
- Semi-transparent surfaces
- Background blur (`backdrop-filter: blur()`)
- Soft border (1px white/light opacity)
- Light shadow
- Layered depth

**Pros**
- Modern and premium feel
- Excellent for cards, modals, navigation bars, floating action buttons
- Works beautifully with the Solar Blue + Amber palette
- Creates clear visual hierarchy

**Cons**
- Can reduce readability if overused
- Performance cost on low-end Android devices
- Harder to implement perfectly inside pure AppSheet
- Needs careful contrast management

**Best used for**
- Floating cards
- Bottom sheets / modals
- Top navigation or dashboard KPI cards
- Quote summary floating bar

---

### B. Soft UI / Modern Flat with Depth (Recommended Base)

**Characteristics**
- Clean flat surfaces
- Very subtle shadows and borders
- Soft rounded corners (12–16 px)
- Clear hierarchy through spacing and typography
- Minimal decoration

**Pros**
- Excellent readability (critical for numbers and money)
- Fast performance
- Easy to implement in AppSheet and custom web
- Timeless and professional
- Works in bright sunlight (field use)

**Cons**
- Less “wow” than pure glass or neumorphism

**Best used for**
- Main app background and primary content
- Forms, tables, lists

---

### C. Neumorphism (Soft Emboss)

**Characteristics**
- Elements appear extruded from or pressed into the background
- Light + dark dual shadows
- Low contrast

**Pros**
- Unique tactile feel

**Cons**
- Poor accessibility and contrast
- Hard to read numbers
- Feels dated in 2025–2026
- Bad for data-heavy interfaces

**Verdict for Solar Pro:** Avoid as primary style.

---

### D. Claymorphism

**Characteristics**
- Soft 3D “clay” look
- Inner + outer shadows
- Very rounded, playful

**Pros**
- Friendly and modern

**Cons**
- Too playful for a professional B2B solar tool
- Can feel childish next to financial data

**Verdict:** Not recommended as main style.

---

### E. Aurora / Gradient Mesh + Glass Hybrid

**Characteristics**
- Soft colorful gradient backgrounds (blues, soft ambers, cyans)
- Glass cards floating on top
- Atmospheric and premium

**Pros**
- Very distinctive and high-end
- Can reinforce “solar / energy” feeling

**Cons**
- Risk of looking consumer/app-store instead of business tool
- Harder to keep text readable
- More complex to maintain

**Best used for**
- Login / splash / marketing screens
- Optional dashboard hero (lightly)

---

## 3. Recommended Direction for Solar Pro

### Primary Style: **Soft Modern + Selective Glassmorphism**

| Layer | Style |
|-------|-------|
| App background | Clean soft gray / white (`#F8FAFC`) |
| Main content cards | Soft elevated white cards (subtle border + light shadow) |
| Floating elements | Glassmorphism (KPI cards, sticky totals bar, modals, bottom sheets) |
| Primary actions | Solid Solar Blue (high contrast) |
| Status badges | Soft filled pills (already defined) |
| Special moments | Very light aurora gradient only on dashboard header or login (optional) |

This combination gives:
- Excellent readability for calculations and money
- Modern premium feel where it matters
- Good performance
- Easy progressive enhancement (glass only where supported)

---

## 4. Glassmorphism Specifications (Solar Pro Version)

### 4.1 Standard Glass Card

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

### 4.2 Darker / Stronger Glass (for overlays)

```css
.glass-strong {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(20px) saturate(160%);
  border: 1px solid rgba(255, 255, 255, 0.5);
}
```

### 4.3 Tinted Glass (Brand)

```css
.glass-primary {
  background: rgba(11, 95, 255, 0.12);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(11, 95, 255, 0.2);
}
```

### 4.4 Usage Rules

**Use glass for:**
- Dashboard floating KPI cards
- Sticky quotation totals bar
- Modals and bottom sheets
- Floating action buttons container
- Navigation bar (optional)

**Do NOT use glass for:**
- Long data tables
- Forms with many inputs
- Critical numerical results (prefer solid high-contrast)
- Primary content that must remain readable in bright sunlight

---

## 5. Soft Elevated Card (Main Workhorse)

```css
.card {
  background: #FFFFFF;
  border: 1px solid #E2E8F0;
  border-radius: 14px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04),
              0 4px 12px rgba(15, 23, 42, 0.03);
}
```

This should be the default for Client cards, Quote cards, Rate items, etc.

---

## 6. Optional Aurora Background (Very Light)

Only for dashboard header or login:

```css
.aurora-header {
  background: 
    radial-gradient(at 0% 0%, rgba(11, 95, 255, 0.12) 0px, transparent 50%),
    radial-gradient(at 100% 0%, rgba(245, 158, 11, 0.10) 0px, transparent 50%),
    radial-gradient(at 50% 100%, rgba(16, 185, 129, 0.06) 0px, transparent 50%),
    #F8FAFC;
}
```

Keep it extremely subtle so it doesn’t compete with data.

---

## 7. Implementation Reality Check

| Platform | Glassmorphism Feasibility |
|----------|---------------------------|
| **Custom Web (React/Next)** | Excellent – full CSS support |
| **React Native** | Good with `BlurView` (expo-blur) |
| **AppSheet** | Limited – can approximate with semi-transparent colors and shadows, but true backdrop blur is not available |

**Recommendation:**
- Design the system with glass in mind
- In pure AppSheet MVP → use soft elevated cards + solid colors
- When moving to custom web or React Native → activate real glassmorphism

---

## 8. Final Visual Hierarchy Proposal

```
Background          → Soft gray / very light aurora
Main content        → White elevated cards (soft UI)
Floating layers     → Glassmorphism
Primary CTAs        → Solid Solar Blue
Accent highlights   → Solar Amber
Status              → Soft semantic pills
```

---

## 9. Quick Decision Summary

| Style | Use in Solar Pro? | Where |
|-------|-------------------|-------|
| Glassmorphism | **Yes (selective)** | Floating cards, modals, sticky bars |
| Soft Modern / Flat+Depth | **Yes (primary)** | Most of the app |
| Neumorphism | No | — |
| Claymorphism | No | — |
| Strong Aurora | Optional & very light | Dashboard header / login only |

---

**Recommended path:**  
Adopt **Soft Modern as the foundation** + **Selective Glassmorphism** for depth and premium feel. This keeps the app professional, highly readable, and future-proof.
