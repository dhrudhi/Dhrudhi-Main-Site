import React from 'react';
import Link from 'next/link';
import { Leaf, ArrowLeft } from 'lucide-react';

interface PicksShellProps {
  children: React.ReactNode;
}

export default function PicksShell({ children }: PicksShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1B2620]">
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E5EBE6]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/picks/"
              className="inline-flex items-center gap-2.5 text-[#1B2620] hover:text-[#2F5D46] transition-colors"
            >
              <span className="w-9 h-9 rounded-xl bg-[#2F5D46] text-white flex items-center justify-center shadow-xs">
                <Leaf className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="font-semibold text-lg tracking-tight">
                Dhrudhi Picks
              </span>
            </Link>
          </div>

          <nav aria-label="Picks navigation" className="flex items-center gap-4 text-sm font-medium">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[#4B5951] hover:text-[#2F5D46] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Dhrudhi Home</span>
            </Link>
          </nav>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-[#E5EBE6] bg-[#F4F2ED] text-[#4B5951]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm">
          <div className="space-y-1">
            <p className="font-medium text-[#1B2620]">Dhrudhi Picks</p>
            <p className="text-xs text-[#5B6860] max-w-xl">
              Affiliate Disclosure: Dhrudhi Picks may earn a commission from qualifying purchases made through verified affiliate links at no extra cost to you.
            </p>
          </div>
          <div className="flex items-center gap-5 text-xs font-medium">
            <Link href="/" className="hover:text-[#2F5D46] transition-colors">
              Home
            </Link>
            <Link href="/picks/" className="hover:text-[#2F5D46] transition-colors">
              All Deals
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
