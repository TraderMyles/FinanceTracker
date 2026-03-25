"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Papa from "papaparse";
import { supabase } from "@/lib/supabase";

type CsvRow = {
  date: string;
  description: string;
  amount: string;
  [key: string]: string;
};

export default function UploadForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [source, setSource] = useState<"Stripe" | "Bank">("Stripe");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleUpload() {
    if (!file) return;

    setStatus("loading");
    setErrorMsg("");

    Papa.parse<CsvRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const rows = results.data;

        if (rows.length === 0) {
          setErrorMsg("CSV is empty or has no valid rows.");
          setStatus("error");
          return;
        }

        const transactions = rows.map((row) => ({
          date: row.date,
          description: row.description,
          amount: parseFloat(row.amount),
          source,
        }));

        const { error } = await supabase.from("transactions").insert(transactions);

        if (error) {
          setErrorMsg(error.message);
          setStatus("error");
          return;
        }

        setStatus("success");
        setTimeout(() => router.push("/transactions?uploaded=true"), 1200);
      },
      error: (err) => {
        setErrorMsg(err.message);
        setStatus("error");
      },
    });
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6 w-full max-w-md">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">CSV File</label>
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="block w-full text-sm text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-sm file:bg-gray-100 file:font-medium hover:file:bg-gray-200"
          />
          <p className="mt-1 text-xs text-gray-400">Required columns: date, description, amount</p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Source</label>
          <select
            value={source}
            onChange={(e) => setSource(e.target.value as "Stripe" | "Bank")}
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Stripe">Stripe</option>
            <option value="Bank">Bank</option>
          </select>
        </div>

        <button
          onClick={handleUpload}
          disabled={!file || status === "loading"}
          className="w-full bg-blue-600 text-white text-sm font-medium py-2 px-4 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {status === "loading" ? "Uploading…" : "Upload"}
        </button>

        {status === "success" && (
          <p className="text-sm text-green-600 font-medium">
            Upload successful! Redirecting…
          </p>
        )}
        {status === "error" && (
          <p className="text-sm text-red-600">{errorMsg || "Something went wrong."}</p>
        )}
      </div>
    </div>
  );
}
