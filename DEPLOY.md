# Deploying to Vercel

## 1. Push to GitHub

```powershell
cd "C:\Users\Windows 11\Coding\csv-transactions"
git init
git add .
git commit -m "initial commit"
```

Create a new repo at github.com/new, then:

```powershell
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git branch -M main
git push -u origin main
```

---

## 2. Import into Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **Import** next to your GitHub repo
3. Next.js is detected automatically — no config needed
4. Click **Deploy**

The first deploy may fail if env vars aren't set yet — that's expected, fix in step 3.

---

## 3. Add environment variables

In your Vercel project: **Settings → Environment Variables**

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://your-project.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `your-anon-key` |

Get these from your Supabase project under **Settings → API**.

After saving, go to **Deployments → Redeploy** (select your latest deployment → Redeploy).

---

## 4. Set up the Supabase demo project

Run this in **Supabase → SQL Editor** on your demo project:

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

---

## 5. Load demo data

**Option A — from the deployed app** (easiest):

Visit your Vercel URL → the empty dashboard shows a **Load demo data** button. Click it.

**Option B — from your local terminal:**

```powershell
npm run seed          # inserts 28 sample transactions
npm run seed:clear    # wipes existing data and re-seeds
```

---

## 6. Redeploy after changes

Push to `main` — Vercel auto-deploys:

```powershell
git add .
git commit -m "your change"
git push
```

Or trigger manually: Vercel dashboard → **Deployments → Redeploy**.
