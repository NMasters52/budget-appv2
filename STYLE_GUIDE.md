# Household Budget App — Style Guide
> Cash Emerald · iOS White · Cosmic Dark · Tailwind v4

---

## 1. Design Philosophy

The light mode borrows its language from iOS — clean white surfaces, generous breathing room, and hierarchy built through typography weight and spacing rather than heavy colour. The dark mode shifts to a cosmic palette: deep space blues that feel like a financial terminal. Green appears at moderate frequency — it marks what matters without painting the whole screen.

**Three words:** Clean · Trustworthy · Focused

### Where green lives
- Primary button backgrounds
- Active sidebar navigation item and left indicator
- Key financial figures — account balances, totals due
- Positive transaction amounts
- Focus rings on form inputs

### Where green does NOT go
- Body text
- Card backgrounds
- Icons (unless the icon itself is a status indicator)
- Decorative elements

---

## 2. Color Palette

### 2.1 Cash Emerald — Brand Green

| Token | Hex | Use |
|---|---|---|
| `green-700` | `#145C38` | Pressed / active state |
| `green-600` | `#1A7A4A` | **PRIMARY brand green** |
| `green-500` | `#1E9057` | Hover state |
| `green-400` | `#2BAD6A` | Dark mode active text |
| `green-100` | `#D6F0E4` | Light badge background |
| `green-50`  | `#F0FAF5` | Very subtle tint |

### 2.2 Light Mode — iOS White

| Token | Hex | Use |
|---|---|---|
| `ios-base` | `#F2F2F7` | Page background (iOS grouped bg) |
| `ios-surface` | `#FFFFFF` | Card / surface white |
| `ios-muted` | `#F2F2F7` | Secondary fill |
| `ios-divider` | `#C6C6C8` | Separators |
| `text-primary` | `#000000` | Primary label |
| `text-secondary` | `#3C3C43` | Secondary label |
| `text-tertiary` | `#787880` | Tertiary label / captions |
| `text-quaternary` | `#AEAEB2` | Placeholders |

### 2.3 Dark Mode — Cosmic

| Token | Hex | Use |
|---|---|---|
| `cosmic-base` | `#080C14` | Page background — deepest |
| `cosmic-surface` | `#0F1724` | Cards, sidebar |
| `cosmic-elevated` | `#172033` | Modals, dropdowns, hover |
| `cosmic-muted` | `#1C2A40` | Input backgrounds, secondary fills |
| `cosmic-border` | `#1E2D45` | Subtle border |
| `cosmic-border-strong` | `#2A3F5E` | Stronger border |
| `dark-text-primary` | `#FFFFFF` | Primary label |
| `dark-text-secondary` | `#EBEBF5` | Secondary label |
| `dark-text-tertiary` | `#8E8E93` | Tertiary |

### 2.4 Semantic Colors

| Token | Hex | Use |
|---|---|---|
| `positive` | `#1A7A4A` (dark: `#2BAD6A`) | Money in, credit transactions |
| `negative` | `#FF3B30` (dark: `#FF453A`) | Money out, debit transactions |
| `danger` | `#FF3B30` (dark: `#FF453A`) | Errors, delete actions |
| `danger-bg` | `#FFF1F0` (dark: `#1A0A09`) | Danger badge background |
| `warning` | `#FF9500` (dark: `#FF9F0A`) | Due soon, caution states |
| `warning-bg` | `#FFF8ED` (dark: `#1A1200`) | Warning badge background |

> **Rule:** Green is never used for danger. Amber/orange is never used for positive money amounts.

---

## 3. Tailwind v4 Setup

Tailwind v4 is **CSS-first**. There is no `tailwind.config.ts`. All configuration — colors, fonts, radii, shadows — lives in `src/index.css` using the `@theme` directive.

### 3.1 Installation

```bash
npm install tailwindcss @tailwindcss/vite
```

### 3.2 Vite Config

No PostCSS needed. Use the first-party Vite plugin.

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),  // replaces PostCSS entirely
  ],
})
```

### 3.3 Full CSS Entry File

The config lives in `src/index.css` in three parts:

**Part 1 — Import and dark variant**

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap');

@import "tailwindcss";

/* Activates dark: utilities when .dark class is on an ancestor element */
@variant dark (&:where(.dark, .dark *));
```

**Part 2 — Light and dark token definitions**

```css
:root {
  /* Surfaces */
  --bg-base:          #F2F2F7;
  --bg-surface:       #FFFFFF;
  --bg-elevated:      #FFFFFF;
  --bg-muted:         #F2F2F7;

  /* Text */
  --text-primary:     #000000;
  --text-secondary:   #3C3C43;
  --text-tertiary:    #787880;
  --text-quaternary:  #AEAEB2;

  /* Borders */
  --border:           #E5E5EA;
  --border-strong:    #C6C6C8;

  /* Brand */
  --green:            #1A7A4A;
  --green-hover:      #145C38;
  --green-light:      #1E9057;
  --green-muted:      #F0FAF5;
  --green-text:       #FFFFFF;

  /* Semantic */
  --positive:         #1A7A4A;
  --negative:         #FF3B30;
  --danger:           #FF3B30;
  --danger-bg:        #FFF1F0;
  --warning:          #FF9500;
  --warning-bg:       #FFF8ED;
}

.dark {
  /* Surfaces */
  --bg-base:          #080C14;
  --bg-surface:       #0F1724;
  --bg-elevated:      #172033;
  --bg-muted:         #1C2A40;

  /* Text */
  --text-primary:     #FFFFFF;
  --text-secondary:   #EBEBF5;
  --text-tertiary:    #8E8E93;
  --text-quaternary:  #48484A;

  /* Borders */
  --border:           #1E2D45;
  --border-strong:    #2A3F5E;

  /* Brand — slightly lighter for contrast on dark */
  --green:            #1E9057;
  --green-hover:      #2BAD6A;
  --green-light:      #1A7A4A;
  --green-muted:      #0A1F14;
  --green-text:       #FFFFFF;

  /* Semantic */
  --positive:         #2BAD6A;
  --negative:         #FF453A;
  --danger:           #FF453A;
  --danger-bg:        #1A0A09;
  --warning:          #FF9F0A;
  --warning-bg:       #1A1200;
}
```

**Part 3 — @theme inline block**

> `@theme inline` keeps `var()` references intact so dark mode swaps work at runtime without JavaScript rerenders. Always use `inline` when your theme variables point to CSS variables that change.

```css
@theme inline {
  /* Fonts */
  --font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", ui-sans-serif;
  --font-mono: "JetBrains Mono", "SF Mono", ui-monospace;

  /* Surfaces — generates bg-bg-base, bg-bg-surface, bg-bg-elevated, bg-bg-muted */
  --color-bg-base:      var(--bg-base);
  --color-bg-surface:   var(--bg-surface);
  --color-bg-elevated:  var(--bg-elevated);
  --color-bg-muted:     var(--bg-muted);

  /* Text — generates text-text-primary, text-text-secondary, text-text-tertiary */
  --color-text-primary:   var(--text-primary);
  --color-text-secondary: var(--text-secondary);
  --color-text-tertiary:  var(--text-tertiary);

  /* Brand — generates bg-brand, text-brand, hover:bg-brand-hover, bg-brand-muted */
  --color-brand:        var(--green);
  --color-brand-hover:  var(--green-hover);
  --color-brand-light:  var(--green-light);
  --color-brand-muted:  var(--green-muted);
  --color-brand-text:   var(--green-text);

  /* Borders — generates border-border, border-border-strong */
  --color-border:        var(--border);
  --color-border-strong: var(--border-strong);

  /* Semantic */
  --color-positive:   var(--positive);
  --color-negative:   var(--negative);
  --color-danger:     var(--danger);
  --color-danger-bg:  var(--danger-bg);
  --color-warning:    var(--warning);
  --color-warning-bg: var(--warning-bg);

  /* Border radii — generates rounded-ios, rounded-card, rounded-btn, rounded-pill */
  --radius-ios:  0.6875rem;
  --radius-card: 0.75rem;
  --radius-btn:  0.5rem;
  --radius-pill: 9999px;

  /* Shadows */
  --shadow-ios:       0 1px 0 rgba(0,0,0,0.04), 0 2px 8px rgba(0,0,0,0.06);
  --shadow-dark-card: inset 0 1px 0 rgba(255,255,255,0.04);
}
```

### 3.4 Generated Utility Classes

| Category | Classes |
|---|---|
| Surfaces | `bg-bg-base` `bg-bg-surface` `bg-bg-elevated` `bg-bg-muted` |
| Text | `text-text-primary` `text-text-secondary` `text-text-tertiary` |
| Brand | `bg-brand` `text-brand` `border-brand` `hover:bg-brand-hover` `bg-brand-muted` |
| Borders | `border-border` `border-border-strong` |
| Semantic | `text-positive` `text-negative` `bg-danger` `bg-danger-bg` `text-warning` |
| Radii | `rounded-ios` `rounded-card` `rounded-btn` `rounded-pill` |
| Shadows | `shadow-ios` `shadow-dark-card` |
| Fonts | `font-sans` `font-mono` |

> **Note:** Tailwind v4 auto-detects template files. There is no `content: []` array to maintain.

---

## 4. shadcn/ui with Tailwind v4

shadcn/ui fully supports Tailwind v4. Init it fresh — do not copy v3 component code into a v4 project.

```bash
npx shadcn@latest init
```

shadcn will add its own `@theme inline` block to `index.css` alongside yours. Keep them separate — do not merge them into your brand token block.

---

## 5. Typography

| Role | Font | Weight | Size | Tailwind |
|---|---|---|---|---|
| Page title | System / Inter | 700 | 28px | `text-2xl font-bold tracking-tight` |
| Section heading | System / Inter | 600 | 20px | `text-xl font-semibold` |
| Card heading | System / Inter | 600 | 17px | `text-[17px] font-semibold` |
| Body | System / Inter | 400 | 15px | `text-[15px]` |
| Label / caption | System / Inter | 500 | 13px | `text-[13px] font-medium uppercase tracking-wide` |
| Subtext | System / Inter | 400 | 12px | `text-xs text-text-tertiary` |
| Balance hero | JetBrains Mono | 700 | 34px | `font-mono text-[34px] font-bold` |
| Amount — table | JetBrains Mono | 500 | 15px | `font-mono text-[15px]` |
| Date | JetBrains Mono | 400 | 13px | `font-mono text-[13px] text-text-tertiary` |

---

## 6. Spacing & Layout

Standard Tailwind spacing scale — no custom config needed.

| px | Tailwind | Use |
|---|---|---|
| 8px | `p-2` / `gap-2` | Tight padding, badge gaps |
| 12px | `p-3` / `gap-3` | Button padding, row padding |
| 16px | `p-4` / `gap-4` | Card padding, form fields |
| 24px | `p-6` / `gap-6` | Card outer padding, section gaps |
| 32px | `p-8` / `gap-8` | Page horizontal padding |
| 48px | `p-12` / `gap-12` | Between major page sections |

```css
.app-shell {
  display:               grid;
  grid-template-columns: 260px 1fr;
  min-height:            100vh;
  background:            var(--bg-base);
}

.main-content {
  padding:        2rem;
  max-width:      1200px;
  display:        flex;
  flex-direction: column;
  gap:            1.5rem;
}
```

---

## 7. Component Patterns

### 7.1 Cards

```tsx
{/* Light mode — shadow lifts card off F2F2F7 base */}
<div className="bg-bg-surface rounded-ios shadow-ios overflow-hidden">
  ...
</div>

{/* Both modes — dark overrides shadow with border + inset highlight */}
<div className="bg-bg-surface rounded-ios shadow-ios overflow-hidden
                dark:shadow-dark-card dark:border dark:border-border">
  ...
</div>

{/* Accent card — green left bar, e.g. total due this month */}
<div className="bg-bg-surface rounded-ios shadow-ios overflow-hidden
                dark:shadow-dark-card dark:border dark:border-border
                border-l-4 border-brand">
  ...
</div>
```

### 7.2 Buttons

| Variant | Use | Classes |
|---|---|---|
| Primary | Save, Confirm, Mark Paid | `bg-brand text-brand-text hover:bg-brand-hover font-semibold px-4 py-2.5 rounded-btn transition-colors` |
| Secondary | Cancel, Back | `bg-bg-muted text-text-primary border border-border hover:bg-bg-elevated px-4 py-2.5 rounded-btn transition-colors` |
| Ghost | Table actions, inline | `text-text-secondary hover:text-text-primary hover:bg-bg-muted px-3 py-1.5 rounded-btn transition-colors` |
| Danger | Delete, Remove | `bg-danger text-white hover:opacity-90 px-4 py-2.5 rounded-btn transition-opacity` |
| Text | View all, subtle CTA | `text-brand font-medium hover:underline` |

### 7.3 Status Badges

| State | Light | Dark | Base classes |
|---|---|---|---|
| Paid | `#D6F0E4` bg / `#145C38` text | `#0A1F14` bg / `#2BAD6A` text | `rounded-pill px-2 py-0.5 text-xs font-semibold font-mono` |
| Due Soon | `#FFF8ED` bg / `#92400E` text | `#1A1200` bg / `#FF9F0A` text | `rounded-pill px-2 py-0.5 text-xs font-semibold font-mono` |
| Overdue | `#FFF1F0` bg / `#991B1B` text | `#1A0A09` bg / `#FF453A` text | `rounded-pill px-2 py-0.5 text-xs font-semibold font-mono` |
| Inactive | `#F2F2F7` bg / `#787880` text | `#1C2A40` bg / `#48484A` text | `rounded-pill px-2 py-0.5 text-xs font-semibold font-mono` |

### 7.4 Data Tables

```tsx
{/* thead th */}
className="bg-bg-muted text-text-tertiary text-[11px] font-semibold
           tracking-[0.06em] uppercase px-4 py-2 border-b border-border-strong"

{/* tbody td */}
className="px-4 py-3 text-[15px] border-b border-border"

{/* Amount cell — positive */}
className="font-mono text-right text-positive"

{/* Amount cell — negative */}
className="font-mono text-right text-negative"
```

---

## 8. Sidebar

The sidebar is **always `#0F1724`** in both light and dark modes. Do not apply `dark:` variants to sidebar elements.

| Element | Value |
|---|---|
| Width | `260px` fixed |
| Background | `bg-[#0F1724]` — same in both modes |
| Nav text idle | `text-[#64748B]` |
| Nav text hover | `text-[#EBEBF5]` |
| Nav bg hover | `bg-[#172033]` |
| Active bg | `bg-[#1A7A4A]/15` |
| Active text | `text-[#2BAD6A]` |
| Active left bar | `border-l-[3px] border-l-[#1A7A4A]` |
| Header area | `border-b border-[#1E2D45] py-5 px-4` |
| Settings (pinned) | `border-t border-[#1E2D45]` fixed to bottom |

**Nav order:** Dashboard · Bills · Transactions · Upload · Accounts · Settings (pinned bottom)

---

## 9. Cosmic Dark — Detail

### Depth layers

| Layer | Hex | Use |
|---|---|---|
| Base | `#080C14` | Page background — deepest |
| Surface | `#0F1724` | Cards, sidebar |
| Elevated | `#172033` | Modals, dropdowns, row hover |
| Muted | `#1C2A40` | Input backgrounds, secondary fills |

### Optional base texture

```css
.dark body {
  background-color: #080C14;
  background-image:
    radial-gradient(
      ellipse at 15% 10%,
      rgba(26, 122, 74, 0.05) 0%,
      transparent 55%
    );
}
```

### Dark card rules
- No drop shadows — they're invisible on dark backgrounds
- Use `1px border var(--border)` to define card edges
- Use `inset 0 1px 0 rgba(255,255,255,0.04)` to simulate elevation
- Elevated elements use `#172033`, never pure black

---

## 10. Theme Toggle Hook

```ts
// src/hooks/useTheme.ts
import { useState, useEffect } from 'react'

export function useTheme() {
  const [dark, setDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('theme')
    if (saved) return saved === 'dark'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    // Toggles .dark on <html>, activating @variant dark in index.css
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  return { dark, toggle: () => setDark(d => !d) }
}
```

Place the toggle in the top-right of the header. Use `Moon` icon in light mode, `Sun` in dark. Transition is instant — no body fade animation.

---

## 11. Iconography

Lucide React only. **Always set `strokeWidth={1.5}`** — the default `2` is too heavy for this aesthetic.

| Use | Icon | Size |
|---|---|---|
| Dashboard | `LayoutDashboard` | 20px |
| Bills | `Receipt` | 20px |
| Transactions | `ArrowLeftRight` | 20px |
| Upload CSV | `FileUp` | 20px |
| Accounts | `Landmark` | 20px |
| Settings | `Settings` | 20px |
| Mark paid | `CheckCircle` | 16px |
| Overdue | `AlertCircle` | 16px |
| Due soon | `Clock` | 16px |
| Edit | `Pencil` | 16px |
| Delete | `Trash2` | 16px |
| Dark toggle | `Moon` / `Sun` | 20px |
| Upload dropzone | `CloudUpload` | 32px |
| Bank selector | `Building2` | 20px |

---

## 12. Motion

| Interaction | Animation | Timing |
|---|---|---|
| Page transition | Fade only | `120ms ease-out` |
| Modal open | Fade + scale 97%→100% | `180ms cubic-bezier(.34,1.56,.64,1)` |
| Modal close | Fade + scale 100%→97% | `120ms ease-in` |
| Toast | Slide from top + fade | `200ms ease-out` |
| Button press | `:active scale(0.97)` | `60ms ease` |
| Sidebar hover | bg colour shift | `80ms ease` |
| Theme icon | Rotate 180deg | `200ms ease-in-out` |
| Currency values | **No animation — instant** | — |

---

## 13. Agent Rules

> Paste this block at the start of every Claude Code session involving UI work.

```
STYLE RULES — Household Budget App (Tailwind v4)

STACK: Vite + React + TypeScript + Tailwind v4 + shadcn/ui
Tailwind config is CSS-first. There is NO tailwind.config.ts.
All tokens are in src/index.css using @theme inline.

1. Never hardcode hex values in components.
   Use token classes: bg-bg-surface, text-text-primary,
   border-border, bg-brand, text-positive, etc.

2. Green (brand) is ONLY used for:
   primary buttons, active nav, key financial figures,
   positive amounts, focus rings.
   NOT: body text, card backgrounds, icons, decorations.

3. All currency and date values: font-mono. No exceptions.

4. Positive amounts -> text-positive.
   Negative amounts -> text-negative.

5. Light cards: bg-bg-surface rounded-ios shadow-ios
   Dark cards: add dark:shadow-dark-card dark:border dark:border-border

6. Sidebar is ALWAYS bg-[#0F1724] in both modes.
   Do NOT apply dark: variants to sidebar elements.

7. Every Lucide icon: strokeWidth={1.5}

8. Use shadcn/ui for all inputs, selects, dialogs, dropdowns.
   shadcn was initialised for Tailwind v4 — do not use v3 component code.

9. No Framer Motion. Use Tailwind transition-* classes only.

10. Section gaps: gap-6 (24px). No mb-/mt- on section wrappers.

11. Dark mode works via .dark class on <html>.
    The @variant dark rule in index.css handles all dark: utilities.
```
