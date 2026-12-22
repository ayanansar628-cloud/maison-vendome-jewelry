"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { GenderTarget } from "@/types";

export type GenderFilter = "all" | "male" | "female";

interface GenderContextType {
  gender: GenderFilter;
  setGender: (g: GenderFilter) => void;
  matchesGender: (target?: GenderTarget | string) => boolean;
}

const GenderContext = createContext<GenderContextType | undefined>(undefined);

const STORAGE_KEY = "bruin_gender_pref";

export function GenderProvider({ children }: { children: React.ReactNode }) {
  const [gender, setGenderState] = useState<GenderFilter>("all");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "male" || saved === "female" || saved === "all") {
        setGenderState(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setGender = useCallback((next: GenderFilter) => {
    setGenderState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const matchesGender = useCallback(
    (target?: GenderTarget | string) => {
      if (gender === "all") return true;
      const norm = String(target || "unisex").toLowerCase();
      return norm === gender || norm === "unisex";
    },
    [gender]
  );

  return (
    <GenderContext.Provider value={{ gender, setGender, matchesGender }}>
      {children}
    </GenderContext.Provider>
  );
}

export function useGender() {
  const ctx = useContext(GenderContext);
  if (!ctx) {
    throw new Error("useGender must be used inside GenderProvider");
  }
  return ctx;
}
