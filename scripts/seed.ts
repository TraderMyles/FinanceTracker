/**
 * Seed script — inserts realistic demo transactions into Supabase.
 *
 * Usage:
 *   npm run seed           # insert demo data (skips if data already exists)
 *   npm run seed:clear     # wipe all transactions, then re-seed
 */

import { config } from "dotenv";
import { resolve } from "path";
import { createClient } from "@supabase/supabase-js";

config({ path: resolve(process.cwd(), ".env.local") });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(url, key);
const shouldClear = process.argv.includes("--clear");

const SEED_DATA = [
  // Stripe — revenue
  { date: "2025-03-01", description: "Stripe — Acme Corp invoice #1042",      amount:  4200.00, category: "Revenue",      source: "Stripe" },
  { date: "2025-03-05", description: "Stripe — Bright Labs subscription",      amount:   299.00, category: "Revenue",      source: "Stripe" },
  { date: "2025-03-10", description: "Stripe — NovaTech onboarding fee",       amount:  1500.00, category: "Revenue",      source: "Stripe" },
  { date: "2025-03-14", description: "Stripe — Renewal: Acme Corp",            amount:  4200.00, category: "Revenue",      source: "Stripe" },
  { date: "2025-03-20", description: "Stripe — Morrow & Co project",           amount:  2750.00, category: "Revenue",      source: "Stripe" },
  // Bank — transfers (Stripe payouts, excluded from expenses)
  { date: "2025-03-04", description: "Stripe payout to bank",                  amount: -4100.00, category: "Transfer",     source: "Bank"   },
  { date: "2025-03-11", description: "Stripe payout to bank",                  amount: -1750.00, category: "Transfer",     source: "Bank"   },
  { date: "2025-03-21", description: "Stripe payout to bank",                  amount: -2600.00, category: "Transfer",     source: "Bank"   },
  // Software
  { date: "2025-03-01", description: "Vercel Pro plan",                        amount:   -20.00, category: "Software",     source: "Bank"   },
  { date: "2025-03-01", description: "GitHub Teams",                           amount:   -16.00, category: "Software",     source: "Bank"   },
  { date: "2025-03-02", description: "Linear — workspace",                     amount:    -8.00, category: "Software",     source: "Bank"   },
  { date: "2025-03-02", description: "Figma — Professional",                   amount:   -45.00, category: "Software",     source: "Bank"   },
  { date: "2025-03-03", description: "Notion — Team plan",                     amount:   -16.00, category: "Software",     source: "Bank"   },
  { date: "2025-03-05", description: "Supabase Pro",                           amount:   -25.00, category: "Software",     source: "Bank"   },
  { date: "2025-03-07", description: "Loom Business",                          amount:   -12.50, category: "Software",     source: "Bank"   },
  // Contractors
  { date: "2025-03-08", description: "Freelance — design work (Sarah K.)",     amount:  -850.00, category: "Contractors",  source: "Bank"   },
  { date: "2025-03-15", description: "Freelance — backend contract (Dev Co)",  amount: -2200.00, category: "Contractors",  source: "Bank"   },
  { date: "2025-03-22", description: "Freelance — copywriting (J. Morris)",    amount:  -400.00, category: "Contractors",  source: "Bank"   },
  // Meals
  { date: "2025-03-06", description: "Team lunch — Tartine",                   amount:   -87.50, category: "Meals",        source: "Bank"   },
  { date: "2025-03-13", description: "Client dinner — The Progress",           amount:  -214.00, category: "Meals",        source: "Bank"   },
  { date: "2025-03-19", description: "Team coffee / snacks",                   amount:   -32.00, category: "Meals",        source: "Bank"   },
  // Office
  { date: "2025-03-03", description: "WeWork hot desks — March",               amount:  -350.00, category: "Office",       source: "Bank"   },
  { date: "2025-03-09", description: "Printer paper + supplies",               amount:   -44.99, category: "Office",       source: "Bank"   },
  // Marketing
  { date: "2025-03-11", description: "Google Ads — March campaign",            amount:  -320.00, category: "Marketing",    source: "Bank"   },
  { date: "2025-03-17", description: "LinkedIn sponsored post",                amount:  -150.00, category: "Marketing",    source: "Bank"   },
  // Travel
  { date: "2025-03-18", description: "Flight SFO→NYC (client meeting)",        amount:  -389.00, category: "Travel",       source: "Bank"   },
  { date: "2025-03-19", description: "Hotel — 2 nights NYC",                   amount:  -428.00, category: "Travel",       source: "Bank"   },
  // Banking fees
  { date: "2025-03-01", description: "Monthly account fee",                    amount:   -15.00, category: "Banking Fees", source: "Bank"   },
  { date: "2025-03-15", description: "Wire transfer fee",                      amount:   -25.00, category: "Banking Fees", source: "Bank"   },
];

async function seed() {
  if (shouldClear) {
    console.log("Clearing existing transactions…");
    const { error } = await supabase.from("transactions").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    if (error) { console.error("Clear failed:", error.message); process.exit(1); }
    console.log("Cleared.");
  } else {
    const { count } = await supabase.from("transactions").select("*", { count: "exact", head: true });
    if (count && count > 0) {
      console.log(`Skipping seed — ${count} transactions already exist. Run with --clear to reset.`);
      return;
    }
  }

  console.log(`Inserting ${SEED_DATA.length} transactions…`);
  const { error } = await supabase.from("transactions").insert(SEED_DATA);
  if (error) { console.error("Seed failed:", error.message); process.exit(1); }
  console.log("✅ Seed complete.");
}

seed();
