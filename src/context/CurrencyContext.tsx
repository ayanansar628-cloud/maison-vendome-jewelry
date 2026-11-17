"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Currency } from "@/types";

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  formatPrice: (amountInUSD: number) => string;
  formatUSD: (amountInUSD: number) => string;
  symbol: string;
}

const RATES: Record<Currency, { rate: number; symbol: string; prefix: boolean; locale: string }> = {
  USD: { rate: 1.0, symbol: "$", prefix: true, locale: "en-US" },
  INR: { rate: 86.5, symbol: "₹", prefix: true, locale: "en-IN" },
  EUR: { rate: 0.92, symbol: "€", prefix: false, locale: "de-DE" },
  GBP: { rate: 0.79, symbol: "£", prefix: true, locale: "en-GB" },
  JPY: { rate: 154.5, symbol: "¥", prefix: true, locale: "ja-JP" },
};

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  // Always default to Indian Rupee (INR) as primary currency as per client requirements
  const [currency, setCurrencyState] = useState<Currency>("INR");

  useEffect(() => {
    try {
      // Enforce INR as primary currency across sessions
      const saved = localStorage.getItem("maison_currency") as Currency;
      if (saved !== "INR") {
        setCurrencyState("INR");
        localStorage.setItem("maison_currency", "INR");
      }
    } catch {
      // LocalStorage unavailable in SSR
    }
  }, []);

  const setCurrency = (c: Currency) => {
    setCurrencyState(c);
    try {
      localStorage.setItem("maison_currency", c);
    } catch {
      // ignore
    }
  };

  const formatPrice = (amountInUSD: number): string => {
    const config = RATES[currency] || RATES.INR;
    const converted = Math.round(amountInUSD * config.rate);
    const formatted = converted.toLocaleString(config.locale || "en-IN");
    return config.prefix ? `${config.symbol}${formatted}` : `${formatted} ${config.symbol}`;
  };

  const formatUSD = (amountInUSD: number): string => {
    return `$${Math.round(amountInUSD).toLocaleString("en-US")}`;
  };

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        formatPrice,
        formatUSD,
        symbol: RATES[currency].symbol,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return context;
}

