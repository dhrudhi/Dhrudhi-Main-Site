import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import PicksShell from './PicksShell';

interface PicksInfoSection {
  heading: string;
  body: string[];
}

interface PicksInfoPageProps {
  title: string;
  subtitle: string;
  sections: PicksInfoSection[];
}

export default function PicksInfoPage({ title, subtitle, sections }: PicksInfoPageProps) {
  return (
    <PicksShell>
      <article className="max-w-[800px] mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="space-y-3 border-b border-[#e9ddc3] pb-6">
          <Link
            href="/picks/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1b6d56] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Dhrudhi Picks</span>
          </Link>
          <h1 className="picks-serif font-bold text-3xl sm:text-4xl text-[#191917] tracking-tight">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-[#5a5b56] leading-relaxed">{subtitle}</p>
        </div>

        <div className="space-y-6">
          {sections.map((sec) => (
            <section key={sec.heading} className="space-y-2">
              <h2 className="text-lg font-bold text-[#191917]">{sec.heading}</h2>
              {sec.body.map((para, idx) => (
                <p key={idx} className="text-sm text-[#5a5b56] leading-relaxed">
                  {para}
                </p>
              ))}
            </section>
          ))}
        </div>
      </article>
    </PicksShell>
  );
}
