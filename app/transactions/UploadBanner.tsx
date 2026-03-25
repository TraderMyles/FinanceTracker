"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function UploadBanner() {
  const [dismissed, setDismissed] = useState(false);
  const router = useRouter();

  if (dismissed) return null;

  return (
    <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl px-4 py-4 flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-semibold text-blue-800 mb-1">
          Upload complete — review categories, then view your dashboard.
        </p>
        <p className="text-xs text-blue-600">
          Transactions categorized as <strong>Revenue</strong> count toward profit. Transfers are excluded from expenses.
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => router.push("/dashboard")}
          className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700 transition-colors"
        >
          View Dashboard
        </button>
        <button
          onClick={() => setDismissed(true)}
          className="text-blue-400 hover:text-blue-600 text-lg leading-none"
          aria-label="Dismiss"
        >
          ×
        </button>
      </div>
    </div>
  );
}
