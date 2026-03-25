import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Finance MVP",
  description: "Upload and view transactions",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 min-h-screen">
        <nav className="bg-white border-b border-gray-200 px-4 sm:px-6 py-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium">
          <div className="flex items-center gap-2">
            <a href="/dashboard" className="text-blue-600 font-semibold text-base">Finance MVP</a>
            <span className="text-xs font-medium bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full tracking-wide">
              DEMO
            </span>
          </div>
          <div className="flex gap-3 sm:gap-4 sm:ml-4">
            <a href="/dashboard" className="hover:text-blue-600">Dashboard</a>
            <a href="/transactions" className="hover:text-blue-600">Transactions</a>
            <a href="/upload" className="hover:text-blue-600">Upload</a>
          </div>
        </nav>
        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">{children}</main>
      </body>
    </html>
  );
}
