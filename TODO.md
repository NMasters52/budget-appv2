# Household Budget App — Initialization Checklist

> Reference: SPEC.md | STYLE_GUIDE.md

---

## Phase 1 — Project Scaffold ✅ DONE

- [x] **Create Vite + React + TypeScript project**
- [x] **Install core dependencies**
- [x] **Install Tailwind CSS v4 + Vite plugin**
- [x] **Install React Router v6**
- [x] **Install TanStack Query**
- [x] **Install Supabase JS client**
- [x] **Install Papa Parse (CSV parsing)**
- [x] **Install Lucide React (icons)**

---

## Phase 2 — Configuration ✅ DONE

- [x] **Update `vite.config.ts`** — Tailwind v4 plugin + path alias
- [x] **Create `src/index.css`** — Full theme with CSS variables
- [x] **Create `.env` file** (template created — add your Supabase credentials)
- [x] **Add `.env` to `.gitignore`**

---

## Phase 3 — shadcn/ui Setup ✅ DONE

- [x] **Initialize shadcn/ui** (Tailwind v4 compatible)
- [x] **Install components**: button, input, select, dialog, dropdown-menu, table, card, badge, sonner

---

## Phase 4 — Initial File Structure ✅ DONE

- [x] **Create Supabase client singleton** — `src/lib/supabaseClient.ts`
- [x] **Create `src/hooks/useTheme.ts`**
- [x] **Create `src/components/Layout/Sidebar.tsx`**
- [x] **Create page components**: Dashboard, Bills, Transactions, Upload, Accounts, Login
- [x] **Set up React Router in `src/App.tsx`**
- [x] **Wrap app with QueryClientProvider** in `main.tsx`

---

## Phase 5 — Supabase Setup (Manual — YOU NEED TO DO THIS)

These steps require your Supabase account:

- [ ] **Create Supabase project**
  - Go to supabase.com
  - Create new project named `household-budget`
  - Save the database password

- [ ] **Get API credentials**
  - Settings → API → Copy Project URL
  - Settings → API → Copy anon public key
  - Update `.env` with your actual credentials:
    ```
    VITE_SUPABASE_URL=https://your-project.supabase.co
    VITE_SUPABASE_ANON_KEY=your-anon-key-here
    ```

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

## Running the App

```bash
# Start dev server
npm run dev

# Build for production
npm run build
```

---

## Next Steps After Supabase Setup

1. Build **Phase 1 — Foundation** (SPEC.md Section 8)
   - ~~Epic 1.1: Project Scaffold~~ ✅
   - Epic 1.2: Authentication (login/signup flow)
   - Epic 1.3: Database and RLS (run SQL scripts)

2. Then **Phase 2 — Bills Manager** (core feature)

3. Then **Phase 3 — CSV Upload and Transactions**

4. Then **Phase 4 — Dashboard**

5. Then **Phase 5 — Credit Card View**

---

## Current File Structure

```
src/
├── components/
│   ├── Layout/
│   │   ├── Sidebar.tsx
│   │   └── index.ts
│   └── ui/           # shadcn components
├── hooks/
│   └── useTheme.ts
├── lib/
│   ├── supabaseClient.ts
│   └── utils.ts     # shadcn utils
├── pages/
│   ├── Accounts.tsx
│   ├── Bills.tsx
│   ├── Dashboard.tsx
│   ├── Login.tsx
│   ├── Transactions.tsx
│   └── Upload.tsx
├── App.tsx
├── index.css
├── main.tsx
└── vite-env.d.ts
```
