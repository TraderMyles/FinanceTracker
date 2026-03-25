"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

const CATEGORIES = [
  "Uncategorized",
  "Revenue",
  "Software",
  "Marketing",
  "Office",
  "Travel",
  "Meals",
  "Contractors",
  "Banking Fees",
  "Transfer",
];

export default function CategorySelect({
  id,
  category,
}: {
  id: string;
  category: string | null;
}) {
  const [value, setValue] = useState(category ?? "Uncategorized");
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");

  async function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value;
    setValue(next);
    setStatus("saving");
    await supabase.from("transactions").update({ category: next }).eq("id", id);
    setStatus("saved");
    setTimeout(() => setStatus("idle"), 1500);
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={value}
        onChange={handleChange}
        className="border border-gray-200 rounded px-2 py-1.5 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-blue-400 min-w-[120px]"
      >
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
      {status === "saving" && <span className="text-xs text-gray-400">saving…</span>}
      {status === "saved" && <span className="text-xs text-green-500">saved</span>}
    </div>
  );
}
