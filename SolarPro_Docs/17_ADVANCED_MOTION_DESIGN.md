# Advanced Motion Design Patterns
**Solar Pro — Motion System Expansion**

**Version:** 1.0 | 02 December 2026

This document expands the basic motion guidelines from the UI/UX Design System into advanced, production-ready patterns suitable for a professional solar business application.

---

## 1. Motion Design Philosophy for Solar Pro

**Core Intent**
Motion should communicate **state, hierarchy, and causality** — never decorate.

**Guiding Rules**
1. **Purposeful** — Every animation answers “what just changed?” or “where did this come from?”
2. **Fast & interruptible** — Users must be able to act immediately
3. **Data-respectful** — Numbers and money must remain readable during motion
4. **Platform-native feel** — Prefer system-like physics over custom bouncy effects
5. **Accessible by default** — Honor `prefers-reduced-motion` and provide instant alternatives

**Emotional Tone**
Calm confidence. Technical precision. Subtle satisfaction on successful actions (quote created, payment recorded, PDF ready).

---

## 2. Motion Categories

| Category | Purpose | Typical Duration |
|----------|---------|------------------|
| Micro-interactions | Button, toggle, input feedback | 80–160 ms |
| State transitions | Status badges, tabs, expand/collapse | 180–280 ms |
| Content choreography | List updates, card appearance, number changes | 200–350 ms |
| Navigation / Page | Screen enter/exit, modal, bottom sheet | 250–400 ms |
| Feedback loops | Success, error, loading completion | 300–600 ms |
| Continuous | Subtle progress, skeleton shimmer | Looping or long-running |

---

## 3. Advanced Micro-Interaction Patterns

### 3.1 Button Press Physics
```
Default → Hover (scale 1.02 + shadow lift) → Active (scale 0.97) → Release (spring back)
```
- Use a short spring (stiffness high, damping medium)
- On mobile: only scale + opacity change (no hover)
- Loading state: replace label with spinner, keep button width stable to avoid layout shift

### 3.2 Toggle / Switch
- Thumb slides with slight overshoot then settles
- Track color cross-fades simultaneously
- Haptic tick on supported devices (iOS/Android)

### 3.3 Input Focus
- Border color + subtle glow (2px primary ring)
- Label moves or stays (prefer static labels for technical forms)
- Error state: gentle horizontal shake (amplitude 4–6 px, 2–3 oscillations) + red border

### 3.4 Icon Button Feedback
- Icon scales down slightly then returns
- Optional background circle expands from center (Material-style ripple adapted to brand)

---

## 4. Number & Data Motion Patterns (Critical for Solar Pro)

Because Solar Pro is calculation-heavy, number changes need special care.

### 4.1 Live Total Updates (Load Calculator, Quote Totals)
**Preferred pattern: Cross-fade + subtle scale**
- Old value fades out + scales down slightly (0.96)
- New value fades in + scales from 1.04 → 1.0
- Duration: 180–220 ms
- Avoid continuous counting animations on every keystroke (too noisy)

**Alternative for large jumps:** Brief highlight flash (accent color background) then settle.

### 4.2 Counting / Odometer Effect
Use sparingly — only for final “wow” moments:
- Dashboard KPI first load
- Quote Total after applying discount
- Payment success screen

Implementation tips:
- Ease-out cubic
- Duration proportional to magnitude (max 800 ms)
- Can be disabled via reduced-motion

### 4.3 Progress Toward Goal
Example: “Battery backup hours” or “Quote balance remaining”
- Thin progress bar that animates width
- Color shifts from warning → success as it approaches target
- Optional subtle pulse when reaching 100%

---

## 5. List & Collection Motion

### 5.1 Item Entrance (Staggered)
When a list loads or filters:
- Items appear with fade + 8–12 px upward movement
- Stagger delay: 30–50 ms per item
- Cap total stagger at ~300–400 ms (don’t make long lists feel slow)

### 5.2 Item Addition
- New item expands height from 0 → full while fading in
- Existing items below gently push down (shared element / layout animation)

### 5.3 Item Removal
- Collapse height + fade out
- Remaining items reflow smoothly
- Optional: brief red flash before removal for destructive actions

### 5.4 Reordering (Future)
- Lifted card with shadow
- Other items shift with spring physics
- Drop with soft landing

### 5.5 Filter / Search Transitions
- Cross-fade between result sets
- Or morph existing items that remain (FLIP technique)

---

## 6. Status & State Transition Patterns

### 6.1 Status Badge Change
```
Old badge → scale down + fade → New badge scale up + fade in
```
 simultaneous color transition on the badge itself.

### 6.2 Quotation Lifecycle Visual Language
| Transition | Motion Suggestion |
|------------|-------------------|
| Draft → Pending | Badge color + subtle upward “submit” motion |
| Pending → Approved | Green checkmark scale-in + confetti-free success pulse |
| Any → Rejected / Cancelled | Gentle shake or downward settle + muted color |
| → Completed | Soft celebratory scale + check |

### 6.3 Expand / Collapse (Assumptions, Notes, Line Details)
- Height animation with overflow hidden
- Chevron rotates 180°
- Content fades slightly delayed (staggered)

---

## 7. Navigation & Overlay Motion

### 7.1 Screen / View Transitions
**Mobile (AppSheet / future app)**
- Forward: new screen slides in from right + slight fade
- Back: current screen slides out to right
- Duration ~300 ms, ease-in-out

**Desktop**
- Prefer fade + subtle scale (0.98 → 1.0) or shared element transitions for master-detail

### 7.2 Modal / Dialog
- Backdrop fades in (opacity 0 → 0.4–0.5)
- Modal scales from 0.95 → 1.0 + fades in
- Exit reverses quickly

### 7.3 Bottom Sheet (Mobile)
- Slides up from bottom with spring
- Drag-to-dismiss with velocity-based close
- Backdrop dims progressively with drag distance

### 7.4 Toast / Snackbar
- Slides up from bottom (or down from top)
- Auto-dismiss with progress indicator optional
- Swipe to dismiss

---

## 8. Loading & Skeleton Patterns

### 8.1 Skeleton Screens
- Pulsing opacity (0.4 ↔ 0.8) or shimmer gradient moving left → right
- Match exact layout of final content (important for perceived performance)
- Use for: Client list, Quote detail, Dashboard KPIs

### 8.2 Progressive Loading
- Show structure immediately
- Animate numbers / charts in when data arrives
- Avoid full-page spinners after first load

### 8.3 Action Loading States
- Button shows spinner + disabled state
- Keep original width
- On success: spinner → checkmark (morph) → optional brief success color

### 8.4 PDF Generation Feedback
Longer process → dedicated pattern:
1. Button → “Generating…” with progress
2. Optional linear progress bar
3. Success: check + “PDF Ready” + quick link appearance

---

## 9. Gesture-Driven Motion (Mobile)

| Gesture | Response |
|---------|----------|
| Pull to refresh | Native rubber-band + spinner |
| Swipe on list item | Reveal actions (Edit / Archive) with resistance |
| Long press | Subtle scale + context menu |
| Drag bottom sheet | Follow finger with damping |

---

## 10. Success & Error Feedback Choreography

### Success Sequence (Recommended)
1. Immediate micro feedback (button state)
2. Short success animation (checkmark scale-in, 200–300 ms)
3. Optional subtle background flash or border highlight
4. Content updates with data motion
5. Toast confirmation (optional)

### Error Sequence
1. Field-level: shake + red border + message
2. Form-level: scroll to first error + highlight
3. System error: toast with retry action

---

## 11. Advanced Techniques Worth Considering

### 11.1 FLIP Technique
First → Last → Invert → Play  
Excellent for smooth list reordering and shared element transitions without complex absolute positioning.

### 11.2 Shared Element / Hero Transitions
Example: Tapping a quote card → Quote Detail. The card morphs into the detail header.

### 11.3 Layout Animations (Auto-animate)
Libraries such as Framer Motion’s `layout` or React Native Reanimated Layout Animations automatically animate position/size changes when the React tree updates.

### 11.4 Spring Physics vs Duration-based
- Prefer springs for interactive gestures and press states
- Prefer duration + easing for predictable data transitions

### 11.5 Orchestration / Timeline
For complex success moments (e.g. “Quote Approved + PDF Generated”):
- Sequence multiple small animations with slight delays instead of one long animation

---

## 12. Reduced Motion & Accessibility

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

Additional practices:
- Replace motion with instant state changes
- Keep focus indicators strong
- Ensure success/error is still clear without animation
- Avoid relying on motion alone to convey meaning

---

## 13. Implementation Guidance

### AppSheet Constraints
- Limited custom animation support
- Focus on:
  - Clean state changes
  - Native loading indicators
  - Status badge color changes
  - Simple show/hide
- Do not fight the platform with heavy custom JS

### Future Custom Web / React Native
Recommended libraries:
- **Web:** Framer Motion, Motion One, or pure CSS + View Transitions API
- **React Native:** Reanimated 3 + Moti or React Native Gesture Handler
- Design tokens for duration and easing stored centrally

### Performance Rules
- Prefer `transform` and `opacity` only
- Avoid animating `height`, `width`, `top`, `left` when possible (use scale or FLIP)
- Use `will-change` sparingly
- Test on mid-range Android devices

---

## 14. Motion Design Tokens (Suggested)

```css
:root {
  /* Durations */
  --motion-fast: 120ms;
  --motion-normal: 220ms;
  --motion-slow: 320ms;
  --motion-enter: 280ms;

  /* Easings */
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1); /* mild overshoot */

  /* Springs (for JS libraries) */
  --spring-snappy: 400 / 30;   /* stiffness / damping conceptual */
  --spring-gentle: 300 / 25;
}
```

---

## 15. Priority Implementation Order for Solar Pro

1. **Button & form micro-interactions** (highest daily impact)
2. **Live total updates** on Load Calculator and Quote
3. **Status badge transitions**
4. **List item enter/exit**
5. **Success feedback** after PDF generation and payment
6. **Skeleton loading** for main lists
7. **Page / modal transitions**
8. Advanced shared-element and gesture polish (later)

---

## 16. Anti-Patterns to Avoid

- Continuous floating or breathing animations on static data
- Long entrance animations that delay interaction
- Bouncy springs on financial numbers
- Motion that causes layout shift while user is typing
- Celebratory confetti or excessive particles (breaks professional tone)
- Animating everything “because we can”

---

**Summary**  
Advanced motion in Solar Pro should feel like a precise instrument — responsive, informative, and quietly satisfying. Prioritize clarity of data changes and status transitions over decorative flair.
