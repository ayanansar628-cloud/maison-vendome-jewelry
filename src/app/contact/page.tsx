"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Check,
  ShieldCheck,
  ChevronDown,
  Building2,
} from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/navigation/Footer";

const SALONS = [
  {
    city: "BRUIN Customer Care (India)",
    address: "BRUIN Official Storefront — https://bruin.co.in (Pan-India Dispatch)",
    phone: "+91 8829015069",
    email: "support@bruin.co.in",
    hours: "Monday – Saturday: 10:00 AM – 7:00 PM IST",
  },
  {
    city: "Help & Order Support Desk",
    address: "Order inquiries, Partially COD support & shipping updates",
    phone: "+91 8829015069",
    email: "orders@bruin.co.in",
    hours: "Monday – Saturday: 10:00 AM – 7:00 PM IST",
  },
];

const FAQS = [
  {
    q: "What materials are BRUIN rings, chains, and pendants made from?",
    a: "We craft our pieces using 316L stainless steel, oxidized zinc alloy, mirror-chrome finishes, champagne-plated steel, and faceted cubic zirconia / crystal accents for lasting everyday shine.",
  },
  {
    q: "How are orders packed and shipped across India?",
    a: "All orders ship pan-India in a protective BRUIN box with a drawstring storage pouch. Flat shipping is ₹99 with both Razorpay online checkout and Partial COD (₹99 advance) available.",
  },
  {
    q: "What is the minimum order value?",
    a: "Our minimum order value is ₹199 across all collections.",
  },
  {
    q: "How should I care for my BRUIN pieces?",
    a: "Wipe with a soft dry cloth after wear and store inside your BRUIN pouch away from direct perfume spray or harsh chemicals to keep the finish fresh.",
  },
];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    salon: "Order & Shipping Support",
    message: "",
  });
  const [isSent, setIsSent] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSent(true);
    setTimeout(() => {
      setIsSent(false);
      setFormData({
        name: "",
        email: "",
        phone: "",
        salon: "Order & Shipping Support",
        message: "",
      });
    }, 4000);
  };

  return (
    <main className="min-h-screen bg-[#000000] text-white">
      <Header />

      <div className="pt-28 pb-24 max-w-7xl mx-auto px-6 md:px-12">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center text-[10px] uppercase tracking-[0.3em] text-[#BFC3C8] mb-3">
            <span>BRUIN Customer Care &amp; Help</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white">
            Connect with
            <br />
            <span className="italic font-light silver-gradient-text">
              BRUIN Support.
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-white/70 mt-4 font-sans leading-relaxed">
            Our international private salons in Paris, London, Geneva, and New York
            welcome you for confidential viewings, bespoke commissions, and heirloom consultations.
          </p>
        </div>

        {/* Public Contact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-6 mb-16">
          {SALONS.map((salon, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-[#09090c] border border-white/10 space-y-3 flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8] font-semibold block">
                  Help &amp; Support
                </span>
                <h3 className="font-serif text-xl text-white mt-1">{salon.city}</h3>
                <p className="text-xs text-white/60 mt-2">{salon.address}</p>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-1.5 text-xs text-white/70">
                <p>
                  <a href="tel:+918829015069" className="text-white font-mono hover:underline">
                    {salon.phone}
                  </a>
                </p>
                <p className="text-[#E8E8E8]">{salon.email}</p>
                <p className="text-white/40">{salon.hours}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Contact Form Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 bg-[#09090c] border border-white/10 rounded-3xl p-8 md:p-14 mb-24 shadow-[0_25px_60px_rgba(0,0,0,0.9)]">
          <div className="lg:col-span-5 space-y-6">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8]">
              Direct Inquiries
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-white">
              Reach Our Support Team
            </h2>
            <p className="text-xs sm:text-sm text-white/70 leading-relaxed font-sans">
              Have a question about sizing, shipping timelines, or your BRUIN order?
              Write to us or call +91 8829015069 during business hours.
            </p>

            <div className="space-y-3 pt-4 border-t border-white/10 text-xs">
              <div className="flex items-center gap-3 text-white/80">
                <Phone className="w-4 h-4 text-[#BFC3C8]" />
                <a href="tel:+918829015069" className="hover:text-white font-mono">
                  Help &amp; Support: +91 8829015069
                </a>
              </div>
              <div className="flex items-center gap-3 text-white/80">
                <Mail className="w-4 h-4 text-[#BFC3C8]" />
                <span>Support Email: support@bruin.co.in</span>
              </div>
              <div className="flex items-center gap-3 text-white/80">
                <MapPin className="w-4 h-4 text-[#BFC3C8]" />
                <span>BRUIN India • Pan-India Tracked Delivery</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {isSent ? (
              <div className="py-16 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#BFC3C8]/20 border border-[#BFC3C8] flex items-center justify-center mx-auto text-[#E8E8E8]">
                  <Check className="w-7 h-7" />
                </div>
                <h3 className="font-serif text-2xl text-white">Inquiry Received</h3>
                <p className="text-xs text-white/60 max-w-sm mx-auto">
                  Our Private Client Director will contact you within four business hours to finalize salon arrangements.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                      Your Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white focus:border-[#BFC3C8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white focus:border-[#BFC3C8] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                      Telephone
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white focus:border-[#BFC3C8] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                      Inquiry Topic
                    </label>
                    <select
                      value={formData.salon}
                      onChange={(e) => setFormData({ ...formData, salon: e.target.value })}
                      className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white focus:border-[#BFC3C8] focus:outline-none"
                    >
                      <option value="Order & Shipping Support">Order &amp; Shipping Support</option>
                      <option value="Partial COD / Payment Help">Partial COD / Payment Help</option>
                      <option value="Product Sizing Question">Product Sizing Question</option>
                      <option value="Bulk / Gift Orders">Bulk / Gift Orders</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                    Your Message
                  </label>
                  <textarea
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Share your order ID, sizing question, or feedback..."
                    className="w-full bg-[#121217] border border-white/15 rounded-lg p-3 text-white placeholder-white/30 focus:border-[#BFC3C8] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 px-6 rounded-full bg-[#BFC3C8] hover:bg-white text-black font-semibold text-xs uppercase tracking-[0.2em] transition-all cursor-pointer shadow-lg"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>

        {/* FAQs */}
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8]">
              Frequently Asked
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl text-white mt-1">
              BRUIN Quality &amp; Shipping Standards
            </h3>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, idx) => (
              <div
                key={idx}
                className="border border-white/10 rounded-xl bg-[#09090c] overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between text-sm font-serif text-white hover:text-[#E8E8E8] transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#BFC3C8] transition-transform ${
                      openFaq === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-5 text-xs text-white/70 font-sans leading-relaxed border-t border-white/5 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}

