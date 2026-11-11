"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Currency } from "@/types";

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  formatPrice: (amountInUSD: number) => string;
  symbol: string;
}

const RATES: Record<Currency, { rate: number; symbol: string; prefix: boolean }> = {
  USD: { rate: 1.0, symbol: "$", prefix: true },
  EUR: { rate: 0.92, symbol: "€", prefix: false },
  GBP: { rate: 0.79, symbol: "£", prefix: true },
  JPY: { rate: 154.5, symbol: "¥", prefix: true },
};

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("USD");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("maison_currency") as Currency;
      if (saved && RATES[saved]) {
        setCurrencyState(saved);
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
    const { rate, symbol, prefix } = RATES[currency];
    const converted = Math.round(amountInUSD * rate);
    const formatted = converted.toLocaleString("en-US");
    return prefix ? `${symbol}${formatted}` : `${formatted} ${symbol}`;
  };

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        formatPrice,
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

