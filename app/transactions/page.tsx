import { supabase, Transaction } from "@/lib/supabase";
import CategorySelect from "./CategorySelect";
import UploadBanner from "./UploadBanner";

export const revalidate = 0;

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ uploaded?: string }>;
}) {
  const params = await searchParams;
  const showBanner = params.uploaded === "true";

  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .order("date", { ascending: false });

  if (error) {
    return <p className="text-red-600 text-sm">Error loading transactions: {error.message}</p>;
  }

  const transactions = (data ?? []) as Transaction[];

  return (
    <div>
      {showBanner && <UploadBanner />}

      <div className="flex items-center justify-between mb-5 sm:mb-6">
        <h1 className="text-xl font-semibold">Transactions</h1>
        <a
          href="/upload"
          className="text-sm bg-blue-600 text-white px-3 py-1.5 rounded hover:bg-blue-700 transition-colors"
        >
          Upload CSV
        </a>
      </div>

      {transactions.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 sm:p-12 text-center">
          <p className="text-gray-500 font-medium mb-1">No transactions yet</p>
          <p className="text-sm text-gray-400 mb-5">Upload a CSV to get started.</p>
          <a
            href="/upload"
            className="text-sm bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
          >
            Upload CSV
          </a>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 -mx-4 sm:mx-0">
          <table className="w-full text-sm min-w-[560px]">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-3 sm:px-4 py-3 font-medium text-gray-600">Date</th>
                <th className="text-left px-3 sm:px-4 py-3 font-medium text-gray-600">Description</th>
                <th className="text-right px-3 sm:px-4 py-3 font-medium text-gray-600">Amount</th>
                <th className="text-left px-3 sm:px-4 py-3 font-medium text-gray-600">Source</th>
                <th className="text-left px-3 sm:px-4 py-3 font-medium text-gray-600">Category</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-gray-500 tabular-nums whitespace-nowrap">{tx.date}</td>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-gray-900 max-w-[160px] sm:max-w-none truncate">{tx.description}</td>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-right font-mono tabular-nums whitespace-nowrap">
                    <span className={tx.amount < 0 ? "text-red-500" : "text-green-600"}>
                      {tx.amount < 0 ? "−" : "+"}
                      {Math.abs(tx.amount).toLocaleString("en-US", {
                        style: "currency",
                        currency: "USD",
                      })}
                    </span>
                  </td>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-gray-500 whitespace-nowrap">{tx.source}</td>
                  <td className="px-3 sm:px-4 py-2.5 sm:py-3">
                    <CategorySelect id={tx.id} category={tx.category} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
