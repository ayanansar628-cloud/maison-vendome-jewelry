"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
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
    city: "Paris Flagship",
    address: "12 Place Vendôme, 75001 Paris, France",
    phone: "8810381949",
    email: "vendome@maisonvendome.com",
    hours: "Monday – Saturday: 10:30 – 19:00 (Private viewing by appointment)",
  },
  {
    city: "London Salon",
    address: "164 New Bond Street, Mayfair, London W1S 2UU",
    phone: "+44 (0)20 7493 0012",
    email: "london@maisonvendome.com",
    hours: "Monday – Saturday: 10:00 – 18:30",
  },
  {
    city: "Geneva Salon",
    address: "38 Rue du Rhône, 1204 Genève, Switzerland",
    phone: "+41 (0)22 819 0088",
    email: "geneve@maisonvendome.com",
    hours: "Tuesday – Saturday: 10:00 – 18:30",
  },
  {
    city: "New York Fifth Avenue",
    address: "712 Fifth Avenue, New York, NY 10019",
    phone: "+1 (212) 581-0024",
    email: "newyork@maisonvendome.com",
    hours: "Monday – Saturday: 10:00 – 18:00",
  },
];

const FAQS = [
  {
    q: "How does Maison Vendôme guarantee the authenticity and quality of diamonds?",
    a: "Every diamond exceeding 0.50 carats is accompanied by a full GIA (Gemological Institute of America) grading dossier certifying color, clarity, carat weight, and cut symmetry. In addition, our master gemologist strikes the official French State hallmark and Maison Vendôme maker's mark into the precious metal.",
  },
  {
    q: "What security measures are taken during transit for high-value orders?",
    a: "All online and private desk acquisitions are transported by specialized armored courier services (Brinks / Malca-Amit) with armed escorts and 100% full-value insurance coverage. Deliveries require direct photo identification upon handover.",
  },
  {
    q: "Can I commission a bespoke one-of-one high jewellery creation?",
    a: "Yes. Our Master Joaillier accepts a limited number of bespoke commissions each year. The process begins with private gouache design sketches and custom gemstone sourcing, taking between 8 and 16 weeks to complete.",
  },
  {
    q: "What is your resizing and adjustment policy?",
    a: "We offer lifetime complimentary ring resizing and chain length adjustments on all Maison Vendôme creations at any of our global private salons.",
  },
];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    salon: "Paris Flagship (Place Vendôme)",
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
        salon: "Paris Flagship (Place Vendôme)",
        message: "",
      });
    }, 4000);
  };

  return (
    <main className="min-h-screen bg-[#050505] text-white">
      <Header />

      <div className="pt-28 pb-24 max-w-7xl mx-auto px-6 md:px-12">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-[#BFA77A] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Salons Privés & Concierge</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl text-white">
            Connect with Our
            <br />
            <span className="italic font-light text-gradient-gold">
              Master Joailliers.
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-white/70 mt-4 font-sans leading-relaxed">
            Our international private salons in Paris, London, Geneva, and New York
            welcome you for confidential viewings, bespoke commissions, and heirloom consultations.
          </p>
        </div>

        {/* Global Salons Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {SALONS.map((salon, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-[#09090c] border border-white/10 space-y-3 flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFA77A] font-semibold block">
                  International Salon
                </span>
                <h3 className="font-serif text-xl text-white mt-1">{salon.city}</h3>
                <p className="text-xs text-white/60 mt-2">{salon.address}</p>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-1.5 text-xs text-white/70">
                <p className="text-[#DFCCA4]">{salon.phone}</p>
                <p className="text-white/40">{salon.email}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Contact Form Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 bg-[#09090c] border border-white/10 rounded-3xl p-8 md:p-14 mb-24 shadow-[0_25px_60px_rgba(0,0,0,0.9)]">
          <div className="lg:col-span-5 space-y-6">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFA77A]">
              Direct Inquiries
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-white">
              Request a Confidential Salon Appointment
            </h2>
            <p className="text-xs sm:text-sm text-white/70 leading-relaxed font-sans">
              Our Private Client Concierge is at your service to prepare an exclusive viewing of our
              high jewellery collections or coordinate bespoke commissions with our design atelier.
            </p>

            <div className="space-y-3 pt-4 border-t border-white/10 text-xs">
              <div className="flex items-center gap-3 text-white/80">
                <Phone className="w-4 h-4 text-[#BFA77A]" />
                <span>
                  Direct Telephone:{" "}
                  <a
                    href="tel:8810381949"
                    className="text-[#DFCCA4] hover:text-white font-mono tracking-wider font-semibold transition-colors"
                  >
                    8810381949
                  </a>
                </span>
              </div>
              <div className="flex items-center gap-3 text-white/80">
                <Mail className="w-4 h-4 text-[#BFA77A]" />
                <span>Private Desk: concierge@maisonvendome.com</span>
              </div>
              <div className="flex items-center gap-3 text-white/80">
                <ShieldCheck className="w-4 h-4 text-[#BFA77A]" />
                <span>Strict Confidentiality & Client Discretion Guaranteed</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {isSent ? (
              <div className="py-16 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#BFA77A]/20 border border-[#BFA77A] flex items-center justify-center mx-auto text-[#DFCCA4]">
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
                      className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white focus:border-[#BFA77A] focus:outline-none"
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
                      className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white focus:border-[#BFA77A] focus:outline-none"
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
                      className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white focus:border-[#BFA77A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                      Salon Preference
                    </label>
                    <select
                      value={formData.salon}
                      onChange={(e) => setFormData({ ...formData, salon: e.target.value })}
                      className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white focus:border-[#BFA77A] focus:outline-none"
                    >
                      <option value="Paris Flagship (Place Vendôme)">Paris Flagship (Place Vendôme)</option>
                      <option value="London Salon (New Bond St)">London Salon (New Bond St)</option>
                      <option value="Geneva Salon (Rue du Rhône)">Geneva Salon (Rue du Rhône)</option>
                      <option value="New York Fifth Avenue">New York Fifth Avenue</option>
                      <option value="Virtual Concierge Consultation">Virtual Concierge Consultation</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                    Inquiry Details or Specific Creation
                  </label>
                  <textarea
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Specify diamond carat preferences, preferred appointment dates, or questions regarding our collection..."
                    className="w-full bg-[#121217] border border-white/15 rounded-lg p-3 text-white placeholder-white/30 focus:border-[#BFA77A] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 px-6 rounded-full bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-[0.2em] transition-all cursor-pointer shadow-lg"
                >
                  Submit Confidential Inquiry
                </button>
              </form>
            )}
          </div>
        </div>

        {/* FAQs */}
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#BFA77A]">
              Frequently Inquired
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl text-white mt-1">
              Place Vendôme Standards & Guarantees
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
                  className="w-full p-5 text-left flex items-center justify-between text-sm font-serif text-white hover:text-[#DFCCA4] transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#BFA77A] transition-transform ${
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

