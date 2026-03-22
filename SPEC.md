# Household Budget App — Build Specification
> v1.0 · Masters Household

---

## 1. Overview

A shared household budgeting application that replaces a local-storage React app. The system ingests bank CSV exports from VyStar and Bank of America, normalises them into a structured transaction ledger, tracks recurring bills with reliable recurrence logic, and presents a shared dashboard accessible to both household members with full auth.

### Problems being solved
- Bill tracking dates drift — `next_due` was stored rather than computed
- Data does not persist or sync between household members
- Manual bill input is error-prone and inconsistent
- No way to ingest real bank data as the source of truth
- Credit card charges have no dedicated view or account separation

### Design principles
- Raw CSV files **never leave the browser** — only normalised rows are sent to Supabase
- `next_due` is always computed at render time, **never stored**
- All data is scoped to a `household_id` — both members see the same state
- Auth is handled entirely by Supabase — no custom auth code
- No Express/Node backend — frontend talks directly to Supabase via the JS client

---

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React + TypeScript |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Data fetching | TanStack Query (React Query) |
| Routing | React Router v6 |
| CSV parsing | Papa Parse (client-side) |
| Backend / DB | Supabase (Postgres + Auth + RLS) |
| Hosting | Vercel or Netlify |

---

## 3. Database Schema

All tables live in Supabase Postgres. Every table includes `household_id` as a foreign key — the anchor for row-level security. RLS policies ensure a user can only read and write rows belonging to their household.

### 3.1 `households`

The shared unit. One row per household.

```sql
CREATE TABLE households (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### 3.2 `profiles`

One row per user. `id` matches `auth.users.id`. Connects a user to a household.

```sql
CREATE TABLE profiles (
  id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  household_id UUID NOT NULL REFERENCES households(id),
  display_name TEXT,
  email        TEXT,
  created_at   TIMESTAMPTZ DEFAULT now()
);
```

### 3.3 `accounts`

One row per bank account or credit card. Every transaction belongs to an account.

```sql
CREATE TABLE accounts (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID NOT NULL REFERENCES households(id),
  name         TEXT NOT NULL,         -- e.g. "VyStar Checking", "BoA Credit Card"
  type         TEXT NOT NULL          -- checking | savings | credit
               CHECK (type IN ('checking', 'savings', 'credit')),
  last_four    TEXT,                  -- optional, display only
  created_at   TIMESTAMPTZ DEFAULT now()
);
```

### 3.4 `bills`

Recurring obligations. `next_due` is **never stored** — computed at render time from `last_paid + frequency + anchor_day`.

```sql
CREATE TABLE bills (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID NOT NULL REFERENCES households(id),
  title        TEXT NOT NULL,         -- e.g. "Rent", "Netflix"
  amount       NUMERIC(10,2) NOT NULL,
  frequency    TEXT NOT NULL          -- weekly | biweekly | monthly | annual
               CHECK (frequency IN ('weekly', 'biweekly', 'monthly', 'annual')),
  anchor_day   INTEGER,               -- day of month it's due (1–31)
  last_paid    DATE,
  category     TEXT,
  is_active    BOOLEAN DEFAULT true,
  created_at   TIMESTAMPTZ DEFAULT now()
);
```

### 3.5 `transactions`

Every row ingested from a CSV upload. Tagged to an account. Raw CSV files are never stored.

```sql
CREATE TABLE transactions (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID NOT NULL REFERENCES households(id),
  account_id   UUID NOT NULL REFERENCES accounts(id),
  date         DATE NOT NULL,
  amount       NUMERIC(10,2) NOT NULL,  -- always positive
  direction    TEXT NOT NULL            -- debit | credit
               CHECK (direction IN ('debit', 'credit')),
  merchant     TEXT NOT NULL,
  category     TEXT,
  created_at   TIMESTAMPTZ DEFAULT now()
);
```

### 3.6 `bill_payments`

A log entry created every time a bill is marked paid. Source of truth for `last_paid`. Optionally links to a matching transaction.

```sql
CREATE TABLE bill_payments (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id        UUID NOT NULL REFERENCES bills(id),
  household_id   UUID NOT NULL REFERENCES households(id),
  paid_on        DATE NOT NULL,
  amount_paid    NUMERIC(10,2) NOT NULL,
  transaction_id UUID REFERENCES transactions(id),  -- nullable
  created_at     TIMESTAMPTZ DEFAULT now()
);
```

### Schema relationships

```
households
  ├── profiles        (users)
  ├── accounts
  │     └── transactions
  ├── bills
  │     └── bill_payments
  │           └── transactions  (optional link)
  └── transactions
```

---

## 4. Row-Level Security (RLS)

Apply this policy pattern to every table. The policy reads the user's `household_id` from `profiles` and restricts all operations to matching rows.

```sql
-- Enable RLS
ALTER TABLE bills ENABLE ROW LEVEL SECURITY;

-- Household isolation policy (repeat for each table)
CREATE POLICY household_isolation ON bills
  USING (
    household_id = (
      SELECT household_id FROM profiles
      WHERE id = auth.uid()
    )
  );
```

Tables to apply RLS to: `households`, `profiles`, `accounts`, `bills`, `transactions`, `bill_payments`

---

## 5. CSV Adapter Layer

CSV parsing runs entirely in the browser. Papa Parse reads the file into raw row objects. An adapter maps those rows to the normalised `Transaction` shape. The user selects their bank before uploading — no auto-detection.

### Normalised Transaction shape

```ts
type NormalisedTransaction = {
  date:         Date
  amount:       number   // always positive
  direction:    'debit' | 'credit'
  merchant:     string   // trimmed and cleaned
  category?:    string   // bank-provided if available
  account_id:   string   // selected before upload
  household_id: string
}
```

### Adapter pattern

```ts
const adapters: Record<string, (row: Record<string, string>) => Omit<NormalisedTransaction, 'account_id' | 'household_id'>> = {
  vystar: (row) => ({
    date:      new Date(row['Date']),
    amount:    Math.abs(parseFloat(row['Amount'])),
    direction: parseFloat(row['Amount']) < 0 ? 'debit' : 'credit',
    merchant:  row['Description'].trim(),
    category:  row['Category'] ?? undefined,
  }),

  boa: (row) => ({
    date:      new Date(row['Posted Date']),
    amount:    Math.abs(parseFloat(row['Amount'])),
    direction: parseFloat(row['Amount']) < 0 ? 'debit' : 'credit',
    merchant:  row['Payee'].trim(),
    category:  row['Transaction Category'] ?? undefined,
  }),
}

// Usage
const normalised = results.data.map(adapters[selectedBank])
```

Adding a new bank = add one entry to `adapters` and one option to the UI selector. Nothing else changes.

### Upload flow

```
User selects bank → User drops/selects CSV file
  → Papa Parse (raw rows)
  → adapter[selectedBank] (normalised rows)
  → preview table shown to user
  → user confirms
  → supabase.from('transactions').insert(normalisedRows)
```

---

## 6. Recurrence Logic

This is the fix for the date drift bug. `next_due` is **never stored**. It is always computed at render time.

### Stored on a bill
- `last_paid` — date of most recent payment (from `bill_payments`)
- `frequency` — `weekly | biweekly | monthly | annual`
- `anchor_day` — the day of month the bill is normally due

### Computed at render time
- `next_due` — derived from the three stored values above
- `is_overdue` — `next_due < today`
- `days_until_due` — `next_due - today`

### Mark as paid flow
1. Insert a row into `bill_payments`
2. Update `bills.last_paid` to today
3. `next_due` recomputes automatically on next render
4. No drift, no mutation bugs, full payment history preserved

---

## 7. Steps You Must Do Manually

These require your credentials and cannot be done by the agent.

### 7.1 Supabase Project Setup
1. Go to [supabase.com](https://supabase.com) and create a new project named `household-budget`
2. Choose a strong database password — save it somewhere safe
3. In **Settings → API**, copy your **Project URL** and **anon public key**
4. In the **SQL Editor**, run the `CREATE TABLE` statements for all 6 tables
5. In the **SQL Editor**, run the RLS `CREATE POLICY` statements for all 6 tables
6. In **Authentication → Settings**, enable Email auth. Disable email confirmation for local dev.

### 7.2 Create Your Household
1. Sign up in the app with your email — this creates your `auth.users` row
2. In the **Supabase Table Editor**, manually insert one row into `households` with your household name
3. In `profiles`, insert a row linking your `auth.uid()` to the `household_id`
4. Have your wife sign up, then insert her `profiles` row pointing to the same `household_id`

### 7.3 Create Accounts
1. In the app or Table Editor, insert your accounts:
   - `VyStar Checking` — type: `checking`
   - `BoA Credit Card` — type: `credit`
2. Note the account `id` values — you'll select these when uploading CSVs

### 7.4 Hosting
1. Create a Vercel or Netlify account and connect your GitHub repo
2. Add environment variables in the hosting dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Deploy — subsequent pushes to `main` auto-deploy

### 7.5 Environment Variables

Create a `.env` file at the project root:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

**Never commit `.env` to git.** Add `.env` to `.gitignore`.

---

## 8. Build Phases, Epics, and User Stories

Complete and test each phase before starting the next.

---

### Phase 1 — Foundation

Scaffold the project, connect Supabase, implement auth. No features yet — a working skeleton with login.

#### Epic 1.1 — Project Scaffold
- As a developer, I want a Vite + React + TypeScript project with Tailwind v4 and shadcn/ui initialised, so I have a consistent base to build on
- As a developer, I want a `.env` pattern with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, so credentials are never hardcoded
- As a developer, I want a `supabaseClient.ts` singleton initialised with env vars, so all queries use a single client instance
- As a developer, I want React Router configured with a root layout and placeholder routes for `/login`, `/dashboard`, `/bills`, `/transactions`, `/upload`, and `/accounts`

#### Epic 1.2 — Authentication
- As a user, I want to sign up with email and password so I can create my account
- As a user, I want to log in with email and password so I can access my household data
- As a user, I want to be redirected to `/dashboard` after logging in
- As a user, I want to be redirected to `/login` if I try to access a protected route while unauthenticated
- As a user, I want a logout button so I can end my session

#### Epic 1.3 — Database and RLS
- As a developer, I want SQL scripts for all 6 tables so the schema is reproducible
- As a developer, I want RLS enabled and household isolation policies applied to all 6 tables
- As a developer, I want a `profiles` row created on signup via a Supabase trigger or the auth callback, so new users are linked to a household

---

### Phase 2 — Bills Manager

The core feature. Full CRUD for recurring bills with correct recurrence logic.

#### Epic 2.1 — Bills CRUD
- As a user, I want to create a bill with title, amount, frequency, anchor day, and category
- As a user, I want to see all active bills in a table
- As a user, I want to edit any field on an existing bill
- As a user, I want to deactivate a bill without deleting it, preserving its history

#### Epic 2.2 — Recurrence and Payment
- As a user, I want to see the computed `next_due` date for each bill
- As a user, I want overdue bills highlighted visually
- As a user, I want to mark a bill as paid with a single action, logging the payment and recomputing `next_due` automatically
- As a user, I want to see the payment history for any bill

#### Epic 2.3 — Bill Forecast
- As a user, I want to select a date range and see all bills due in that period with a total
- As a user, I want the forecast to group bills by week so I can see which pay period covers which bills

---

### Phase 3 — CSV Upload and Transactions

The CSV ingestion pipeline.

#### Epic 3.1 — Upload Flow
- As a user, I want to select my bank before choosing a file so the correct adapter is applied
- As a user, I want to drag and drop or click to upload a CSV file
- As a user, I want to preview the normalised rows before confirming
- As a user, I want to confirm the upload and have rows saved to the database
- As a user, I want duplicate transactions to be detected and skipped

#### Epic 3.2 — Transactions View
- As a user, I want to see all transactions in a paginated table sorted by date descending
- As a user, I want to filter by account, date range, and category
- As a user, I want to see which account each transaction belongs to

---

### Phase 4 — Dashboard

The summary view. Bills and transactions in one overview.

#### Epic 4.1 — Overview Cards
- As a user, I want to see total bills due this month
- As a user, I want to see total spending this month from transactions
- As a user, I want to see upcoming bills in the next 14 days
- As a user, I want overdue bills shown prominently

#### Epic 4.2 — Spending Breakdown
- As a user, I want spending grouped by category for the current month
- As a user, I want spending broken down by account (checking vs credit)

---

### Phase 5 — Credit Card View

Dedicated view for the BoA credit card account.

#### Epic 5.1 — Credit Account View
- As a user, I want a dedicated page for my credit card account
- As a user, I want to see a running total of charges since the last payment
- As a user, I want to see the BoA monthly payment in bills and understand it corresponds to these charges

---

## 9. Agent Context Block

> Paste this at the start of every Claude Code session.

```
You are building a household budget web app for the Masters household.

STACK:
- Vite + React + TypeScript
- Tailwind CSS v4 (CSS-first, no tailwind.config.ts)
- shadcn/ui (initialised for Tailwind v4)
- TanStack Query for data fetching
- React Router v6
- Supabase JS client (direct, no Express backend)
- Papa Parse for CSV parsing

ARCHITECTURE RULES:
- No Express server. All data operations go through the Supabase JS client directly.
- All tables have household_id as a foreign key. RLS enforces household isolation.
- next_due on bills is NEVER stored — always compute from last_paid + frequency + anchor_day.
- CSV files never leave the browser. Only normalised Transaction rows are sent to Supabase.
- The CSV adapter is a plain object of functions keyed by bank name (vystar, boa).
- Marking a bill paid = insert into bill_payments + update bills.last_paid.

CURRENT PHASE: [replace with Phase 1 / 2 / 3 / 4 / 5]
Do not build features from other phases.

STYLE: Refer to STYLE_GUIDE.md for all colours, tokens, component patterns, and rules.
```

---

## 10. Environment Variables Reference

| Variable | Where to find it |
|---|---|
| `VITE_SUPABASE_URL` | Supabase → Settings → API → Project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase → Settings → API → anon public key |

Add to `.env` for local dev. Add to hosting dashboard env vars for production.
