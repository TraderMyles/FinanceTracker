"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase, Transaction } from "@/lib/supabase";
import { ExpensesByCategoryChart, CashFlowBySourceChart } from "./Charts";

function fmt(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function isUncategorized(t: Transaction) {
  return !t.category || t.category === "Uncategorized";
}

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .order("date", { ascending: false });
    if (error) setError(error.message);
    else setTransactions((data ?? []) as Transaction[]);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  if (error) return <p className="text-red-600 text-sm">Error: {error}</p>;

  // KPIs — intentional MVP logic to avoid double-counting
  const revenue = transactions
    .filter((t) => t.category === "Revenue" && t.amount > 0)
    .reduce((s, t) => s + t.amount, 0);

  const expenses = transactions
    .filter((t) => t.amount < 0 && t.category !== "Transfer")
    .reduce((s, t) => s + Math.abs(t.amount), 0);

  const profit = revenue - expenses;

  const uncategorizedCount = transactions.filter(isUncategorized).length;

  // Expenses by category (exclude Transfer)
  const categoryMap: Record<string, number> = {};
  transactions
    .filter((t) => t.amount < 0 && t.category !== "Transfer")
    .forEach((t) => {
      const cat = t.category && t.category !== "Uncategorized" ? t.category : "Uncategorized";
      categoryMap[cat] = (categoryMap[cat] ?? 0) + Math.abs(t.amount);
    });
  const categoryData = Object.entries(categoryMap)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  // Cash flow by source
  const sourceMap: Record<string, { inflow: number; outflow: number }> = {};
  transactions.forEach((t) => {
    if (!sourceMap[t.source]) sourceMap[t.source] = { inflow: 0, outflow: 0 };
    if (t.amount > 0) sourceMap[t.source].inflow += t.amount;
    else sourceMap[t.source].outflow += Math.abs(t.amount);
  });
  const sourceData = Object.entries(sourceMap).map(([source, vals]) => ({ source, ...vals }));

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">All time</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={load}
            disabled={loading}
            className="text-sm border border-gray-200 px-3 py-1.5 rounded hover:bg-gray-50 disabled:opacity-50 transition-colors"
          >
            {loading ? "Refreshing…" : "Refresh"}
          </button>
          <a
            href="/upload"
            className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700 transition-colors"
          >
            Upload CSV
          </a>
        </div>
      </div>

      {/* Uncategorized warning */}
      {!loading && uncategorizedCount > 0 && (
        <div className="mb-6 flex items-center justify-between bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-amber-800">
            <span>⚠️</span>
            <span>
              You have <strong>{uncategorizedCount}</strong> uncategorized transaction{uncategorizedCount !== 1 ? "s" : ""} — revenue and expense totals may be incomplete.
            </span>
          </div>
          <a
            href="/transactions"
            className="text-xs font-medium text-amber-700 underline hover:text-amber-900 whitespace-nowrap ml-4"
          >
            Categorize now →
          </a>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-3 gap-4 mb-3">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-2">Revenue</p>
          <p className="text-3xl font-bold text-green-600">
            {loading ? <span className="text-gray-200">—</span> : fmt(revenue)}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-2">Expenses</p>
          <p className="text-3xl font-bold text-red-500">
            {loading ? <span className="text-gray-200">—</span> : fmt(expenses)}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-2">Profit / Loss</p>
          <p className={`text-3xl font-bold ${profit >= 0 ? "text-blue-600" : "text-red-500"}`}>
            {loading ? <span className="text-gray-200">—</span> : fmt(profit)}
          </p>
        </div>
      </div>

      {/* Helper text */}
      <p className="text-xs text-gray-400 mb-8">
        Revenue counts only transactions categorized as <strong>Revenue</strong>. Transfers are excluded from expenses.
      </p>

      {!loading && transactions.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <p className="text-gray-500 font-medium mb-1">No transactions yet</p>
          <p className="text-sm text-gray-400 mb-6">
            Upload a CSV or load demo data to get started.
          </p>
          <div className="flex justify-center gap-3">
            <a
              href="/upload"
              className="text-sm bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
            >
              Upload CSV
            </a>
            <a
              href="/api/seed"
              className="text-sm border border-gray-200 px-4 py-2 rounded hover:bg-gray-50 transition-colors text-gray-600"
            >
              Load demo data
            </a>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold mb-4">Expenses by Category</h2>
            {loading ? (
              <div className="h-64 flex items-center justify-center text-sm text-gray-300">Loading…</div>
            ) : categoryData.length === 0 ? (
              <p className="text-sm text-gray-400">No expenses to display.</p>
            ) : (
              <ExpensesByCategoryChart data={categoryData} />
            )}
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="text-sm font-semibold mb-4">Cash Flow by Source</h2>
            {loading ? (
              <div className="h-64 flex items-center justify-center text-sm text-gray-300">Loading…</div>
            ) : sourceData.length === 0 ? (
              <p className="text-sm text-gray-400">No data to display.</p>
            ) : (
              <CashFlowBySourceChart data={sourceData} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
