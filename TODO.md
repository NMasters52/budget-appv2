# Household Budget App — Initialization Checklist

> Reference: SPEC.md | STYLE_GUIDE.md

---

## Phase 1 — Project Scaffold

- [ ] **Create Vite + React + TypeScript project**
  ```bash
  npm create vite@latest . -- --template react-ts
  ```

- [ ] **Install core dependencies**
  ```bash
  npm install
  ```

- [ ] **Install Tailwind CSS v4 + Vite plugin**
  ```bash
  npm install tailwindcss @tailwindcss/vite
  ```

- [ ] **Install React Router v6**
  ```bash
  npm install react-router-dom
  ```

- [ ] **Install TanStack Query**
  ```bash
  npm install @tanstack/react-query
  ```

- [ ] **Install Supabase JS client**
  ```bash
  npm install @supabase/supabase-js
  ```

- [ ] **Install Papa Parse (CSV parsing)**
  ```bash
  npm install papaparse
  npm install -D @types/papaparse
  ```

- [ ] **Install Lucide React (icons)**
  ```bash
  npm install lucide-react
  ```

---

## Phase 2 — Configuration

- [ ] **Update `vite.config.ts`** — Add Tailwind v4 plugin
  ```ts
  import { defineConfig } from 'vite'
  import react from '@vitejs/plugin-react'
  import tailwindcss from '@tailwindcss/vite'

  export default defineConfig({
    plugins: [react(), tailwindcss()],
  })
  ```

- [ ] **Create `src/index.css`** — Full theme with CSS variables
  - Import Google Fonts (Inter, JetBrains Mono)
  - `@import "tailwindcss"`
  - `@variant dark` rule
  - `:root` light mode tokens
  - `.dark` dark mode tokens
  - `@theme inline` block with all custom tokens
  - See STYLE_GUIDE.md Section 3.3 for full CSS

- [ ] **Create `.env` file** (never commit this)
  ```bash
  VITE_SUPABASE_URL=https://your-project.supabase.co
  VITE_SUPABASE_ANON_KEY=your-anon-key-here
  ```

- [ ] **Add `.env` to `.gitignore`**
  ```bash
  echo ".env" >> .gitignore
  ```

---

## Phase 3 — shadcn/ui Setup

- [ ] **Initialize shadcn/ui** (Tailwind v4 compatible)
  ```bash
  npx shadcn@latest init
  ```
  - Style: Default
  - Base color: Neutral (or custom)
  - CSS variables: Yes

- [ ] **Install commonly needed components**
  ```bash
  npx shadcn@latest add button
  npx shadcn@latest add input
  npx shadcn@latest add select
  npx shadcn@latest add dialog
  npx shadcn@latest add dropdown-menu
  npx shadcn@latest add table
  npx shadcn@latest add card
  npx shadcn@latest add badge
  npx shadcn@latest add toast
  ```

---

## Phase 4 — Initial File Structure

- [ ] **Create Supabase client singleton** — `src/lib/supabaseClient.ts`
  ```ts
  import { createClient } from '@supabase/supabase-js'

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

  export const supabase = createClient(supabaseUrl, supabaseAnonKey)
  ```

- [ ] **Create `src/lib/` directory** (if not exists)
  - `supabaseClient.ts`
  - `csvAdapters.ts` (later)

- [ ] **Create `src/hooks/` directory**
  - `useTheme.ts` — See STYLE_GUIDE.md Section 10

- [ ] **Create `src/components/` directory**
  - `Layout/` — App shell with sidebar
  - `ui/` — shadcn components auto-generated

- [ ] **Create `src/pages/` directory**
  - `Dashboard.tsx`
  - `Bills.tsx`
  - `Transactions.tsx`
  - `Upload.tsx`
  - `Accounts.tsx`
  - `Login.tsx`

- [ ] **Set up React Router in `src/App.tsx`**
  - Root layout with sidebar
  - Protected route wrapper
  - Routes: `/login`, `/dashboard`, `/bills`, `/transactions`, `/upload`, `/accounts`

- [ ] **Wrap app with QueryClientProvider** in `main.tsx`

---

## Phase 5 — Supabase Setup (Manual)

These steps require your Supabase account:

- [ ] **Create Supabase project**
  - Go to supabase.com
  - Create new project named `household-budget`
  - Save the database password

- [ ] **Get API credentials**
  - Settings → API → Copy Project URL
  - Settings → API → Copy anon public key
  - Add both to `.env`

- [ ] **Run schema SQL** (Section 3 of SPEC.md)
  - SQL Editor → Run `CREATE TABLE` for all 6 tables:
    - `households`
    - `profiles`
    - `accounts`
    - `bills`
    - `transactions`
    - `bill_payments`

- [ ] **Enable RLS and create policies** (Section 4 of SPEC.md)
  - Run RLS policy for each table

- [ ] **Enable Email auth**
  - Authentication → Settings
  - Enable Email provider
  - Disable email confirmation for local dev

---

## Quick Reference — All Install Commands

```bash
# Core
npm create vite@latest . -- --template react-ts
npm install

# All dependencies at once
npm install tailwindcss @tailwindcss/vite \
  react-router-dom \
  @tanstack/react-query \
  @supabase/supabase-js \
  papaparse \
  lucide-react

# Types
npm install -D @types/papaparse

# shadcn/ui
npx shadcn@latest init
npx shadcn@latest add button input select dialog dropdown-menu table card badge toast
```

---

## Next Steps After Init

1. Build **Phase 1 — Foundation** (SPEC.md Section 8)
   - Epic 1.1: Project Scaffold ← You are here
   - Epic 1.2: Authentication
   - Epic 1.3: Database and RLS

2. Then **Phase 2 — Bills Manager** (core feature)

3. Then **Phase 3 — CSV Upload and Transactions**

4. Then **Phase 4 — Dashboard**

5. Then **Phase 5 — Credit Card View**
