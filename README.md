# Finance MVP

Upload CSVs, categorize transactions, and track revenue, expenses, and profit.

---

## Local Setup

**1. Install dependencies**

```powershell
npm install
```

**2. Set environment variables**

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```powershell
copy .env.example .env.local
```

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Find these in Supabase under **Settings → API**.

**3. Create the database table**

Run in **Supabase → SQL Editor**:

```sql
create table if not exists transactions (
  id          uuid primary key default gen_random_uuid(),
  date        date not null,
  description text not null,
  amount      numeric not null,
  category    text,
  source      text not null,
  created_at  timestamptz default now()
);
```

**4. Start the dev server**

```powershell
npm run dev
```

Open http://localhost:3000

---

## Demo Data

Load 28 pre-categorized sample transactions (Stripe revenue, bank expenses, transfers):

```powershell
npm run seed          # insert demo data (skips if data already exists)
npm run seed:clear    # wipe all data and re-seed fresh
```

Or click **Load demo data** on the empty dashboard — no terminal needed.

---

## Deployment

See [DEPLOY.md](./DEPLOY.md) for full Vercel deployment steps.

---

## Dashboard Logic

| Metric   | Rule |
|----------|------|
| Revenue  | Transactions where `category = "Revenue"` and `amount > 0` |
| Expenses | Negative transactions, excluding `category = "Transfer"` |
| Profit   | Revenue − Expenses |

Transfers are excluded to avoid double-counting Stripe payouts that appear in both Stripe and Bank exports.
