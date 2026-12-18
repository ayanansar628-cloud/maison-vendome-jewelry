import React from "react";
import Link from "next/link";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";
import { ShieldCheck, ArrowLeft } from "lucide-react";

export interface PolicySection {
  title: string;
  body: string[];
}

interface PolicyPageLayoutProps {
  eyebrow: string;
  title: string;
  lastUpdated: string;
  intro: string;
  sections: PolicySection[];
}

export function PolicyPageLayout({
  eyebrow,
  title,
  lastUpdated,
  intro,
  sections,
}: PolicyPageLayoutProps) {
  return (
    <main className="min-h-screen bg-[#000000] text-white flex flex-col justify-between overflow-x-hidden">
      <Header />

      <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-white/60 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to BRUIN</span>
        </Link>

        <div className="rounded-3xl bg-[#0a0a0d] border border-white/10 p-6 sm:p-10 md:p-12 shadow-2xl space-y-8">
          <div className="border-b border-white/10 pb-6 space-y-3">
            <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.25em] text-[#BFC3C8]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{eyebrow}</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-white font-light leading-tight">
              {title}
            </h1>
            <p className="text-xs font-mono text-white/45">
              Last Updated: {lastUpdated} • Brand: BRUIN (https://bruin.co.in)
            </p>
            <p className="text-sm text-white/80 leading-relaxed pt-2">{intro}</p>
          </div>

          <div className="space-y-8">
            {sections.map((section, idx) => (
              <section key={idx} className="space-y-3">
                <h2 className="font-serif text-lg sm:text-xl text-white font-medium">
                  {section.title}
                </h2>
                <div className="space-y-2.5 text-sm text-white/75 leading-relaxed">
                  {section.body.map((para, pIdx) => (
                    <p key={pIdx}>{para}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-white/60">
            <div>
              <p className="text-white font-medium">Need assistance with an order or policy?</p>
              <p className="font-mono text-white/50 mt-0.5">
                Email: support@bruin.co.in • Website: https://bruin.co.in/contact
              </p>
            </div>
            <Link
              href="/contact"
              className="px-5 py-2.5 rounded-full bg-white text-black hover:bg-[#BFC3C8] font-semibold text-xs uppercase tracking-wider text-center transition-colors shrink-0"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
