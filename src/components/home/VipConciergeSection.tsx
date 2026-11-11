"use client";

import React, { useState } from "react";
import { Sparkles, Calendar, Clock, MapPin, Phone, Check, ShieldCheck } from "lucide-react";

export function VipConciergeSection() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    city: "Paris - 12 Place Vendôme",
    interest: "Haute Joaillerie Commission",
    preferredDate: "",
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setFormData({
        name: "",
        email: "",
        phone: "",
        city: "Paris - 12 Place Vendôme",
        interest: "Haute Joaillerie Commission",
        preferredDate: "",
      });
    }, 4000);
  };

  return (
    <section className="relative w-full py-28 md:py-36 bg-[#050505] text-white">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="rounded-3xl bg-gradient-to-br from-[#121217] via-[#09090c] to-black border border-white/10 p-8 md:p-16 relative overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.95)]">
          {/* Subtle gold radial shimmer */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-[radial-gradient(circle,rgba(191,167,122,0.1)_0%,transparent_70%)] pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
            {/* Left Column: Salon Invitation */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.25em] text-[#BFA77A]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Salons Privés • Private Joaillier</span>
              </div>

              <h2 className="font-serif text-3xl sm:text-5xl text-white leading-tight">
                Experience Bespoke
                <br />
                <span className="italic font-light text-gradient-gold">
                  In Our Private Salons.
                </span>
              </h2>

              <p className="text-sm text-white/70 font-sans leading-relaxed">
                Whether you seek an exceptional engagement diamond, a bespoke
                one-of-one high jewellery parure, or a private salon viewing, our
                master joailliers welcome you in Paris, London, Geneva, and New York.
              </p>

              <div className="space-y-3 pt-4 border-t border-white/10 text-xs">
                <div className="flex items-center gap-3 text-white/80">
                  <MapPin className="w-4 h-4 text-[#BFA77A] shrink-0" />
                  <span>Historic Flagship: 12 Place Vendôme, 75001 Paris, France</span>
                </div>
                <div className="flex items-center gap-3 text-white/80">
                  <Phone className="w-4 h-4 text-[#BFA77A] shrink-0" />
                  <span>
                    VIP Private Desk:{" "}
                    <a
                      href="tel:8810381949"
                      className="text-[#DFCCA4] hover:text-white font-mono tracking-wider font-semibold transition-colors"
                    >
                      8810381949
                    </a>
                  </span>
                </div>
                <div className="flex items-center gap-3 text-white/80">
                  <ShieldCheck className="w-4 h-4 text-[#BFA77A] shrink-0" />
                  <span>Armed Courier & Discretionary Worldwide Delivery</span>
                </div>
              </div>
            </div>

            {/* Right Column: Appointment Booking Form */}
            <div className="lg:col-span-6 bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6 md:p-8">
              <h3 className="font-serif text-xl text-white mb-1">
                Request Private Appointment
              </h3>
              <p className="text-xs text-white/50 mb-6">
                Our Private Client Concierge will contact you within 4 hours.
              </p>

              {isSubmitted ? (
                <div className="py-12 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#BFA77A]/20 border border-[#BFA77A] flex items-center justify-center mx-auto text-[#DFCCA4]">
                    <Check className="w-6 h-6" />
                  </div>
                  <h4 className="font-serif text-xl text-white">
                    Private Appointment Requested
                  </h4>
                  <p className="text-xs text-white/60 max-w-xs mx-auto">
                    Your concierge will contact you with confidential salon arrangements.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Lady / Lord..."
                        className="w-full bg-white/5 border border-white/15 rounded-lg px-3.5 py-2.5 text-white placeholder-white/30 focus:border-[#BFA77A] focus:outline-none"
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
                        placeholder="client@vendome.com"
                        className="w-full bg-white/5 border border-white/15 rounded-lg px-3.5 py-2.5 text-white placeholder-white/30 focus:border-[#BFA77A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                        Private Salon Location
                      </label>
                      <select
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white focus:border-[#BFA77A] focus:outline-none"
                      >
                        <option value="Paris - 12 Place Vendôme">Paris - 12 Place Vendôme</option>
                        <option value="London - New Bond Street">London - New Bond Street</option>
                        <option value="Geneva - Rue du Rhône">Geneva - Rue du Rhône</option>
                        <option value="New York - Fifth Avenue">New York - Fifth Avenue</option>
                        <option value="Tokyo - Ginza">Tokyo - Ginza</option>
                        <option value="Virtual Private Consultation">Virtual Private Salon</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                        Preferred Date
                      </label>
                      <input
                        type="date"
                        value={formData.preferredDate}
                        onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                        className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2 text-white focus:border-[#BFA77A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-white/60 mb-1 text-[11px] uppercase tracking-wider">
                      Area of Interest
                    </label>
                    <select
                      value={formData.interest}
                      onChange={(e) => setFormData({ ...formData, interest: e.target.value })}
                      className="w-full bg-[#121217] border border-white/15 rounded-lg px-3.5 py-2.5 text-white focus:border-[#BFA77A] focus:outline-none"
                    >
                      <option value="Haute Joaillerie Commission">Haute Joaillerie Bespoke Commission</option>
                      <option value="Engagement & Solitaire Ring">Engagement & Solitaire Selection</option>
                      <option value="Bridal Tiara & Parure">Royal Bridal Tiara & Parure</option>
                      <option value="Rare Colored Gemstones">Rare Colored Gemstones (Emerald/Sapphire/Ruby)</option>
                      <option value="Private Vault Viewing">Private Vault Viewing</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-4 py-3.5 px-6 rounded-full bg-[#BFA77A] hover:bg-white text-black font-semibold text-xs uppercase tracking-[0.2em] transition-all duration-300 shadow-lg cursor-pointer"
                  >
                    Confirm Private Invitation
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

