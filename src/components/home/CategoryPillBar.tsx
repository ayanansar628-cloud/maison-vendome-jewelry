"use client";

import React from "react";
import Link from "next/link";

interface CategoryPill {
  id: string;
  label: string;
  href: string;
  isActive?: boolean;
}

const PILLS: CategoryPill[] = [
  { id: "all", label: "All Collections", href: "/shop" },
  { id: "rings", label: "Rings", href: "/shop?category=rings" },
  { id: "pendents-chains", label: "Pendents & Chains", href: "/shop?category=pendents-chains" },
  { id: "earphones", label: "Earphones", href: "/shop?category=earphones" },
  { id: "bracelet", label: "Bracelet", href: "/shop?category=bracelet" },
  { id: "ear-accessories", label: "Ear accessories", href: "/shop?category=ear-accessories" },
  { id: "caps", label: "Caps", href: "/shop?category=caps" },
  { id: "belts", label: "Belts", href: "/shop?category=belts" },
  { id: "keychains", label: "Keychains", href: "/shop?category=keychains" },
  { id: "exclusive", label: "Exclusive", href: "/shop?category=exclusive" },
];

export function CategoryPillBar({
  activeId = "bestsellers",
  onSelect,
}: {
  activeId?: string;
  onSelect?: (id: string) => void;
}) {
  return (
    <div className="w-full bg-[#000000] py-5 px-4 sm:px-8 border-b border-white/10 select-none">
      <div className="max-w-7xl mx-auto flex items-center gap-2 sm:gap-2.5 overflow-x-auto scrollbar-none py-1">
        {PILLS.map((pill) => {
          const isActive = activeId === pill.id;
          if (onSelect) {
            return (
              <button
                key={pill.id}
                onClick={() => onSelect(pill.id)}
                className={`px-4 sm:px-5 py-2 rounded-full text-xs font-sans font-medium whitespace-nowrap transition-all duration-200 cursor-pointer active:scale-95 ${
                  isActive
                    ? "bg-white text-black font-semibold shadow-[0_0_20px_rgba(255,255,255,0.4)]"
                    : "bg-[#161616] hover:bg-[#222222] text-white/80 hover:text-white border border-white/10"
                }`}
              >
                {pill.label}
              </button>
            );
          }
          return (
            <Link
              key={pill.id}
              href={pill.href}
              className={`px-4 sm:px-5 py-2 rounded-full text-xs font-sans font-medium whitespace-nowrap transition-all duration-200 cursor-pointer active:scale-95 ${
                isActive
                  ? "bg-white text-black font-semibold shadow-[0_0_20px_rgba(255,255,255,0.4)]"
                  : "bg-[#161616] hover:bg-[#222222] text-white/80 hover:text-white border border-white/10"
              }`}
            >
              {pill.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

