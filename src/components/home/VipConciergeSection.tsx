"use client";

import React, { useState, useRef, useEffect } from "react";
import { Calendar, Clock, MapPin, Phone, Check, ShieldCheck } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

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

  const sectionRef = useRef<HTMLElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isMobile = window.innerWidth < 768;
    const offset = isMobile ? 50 : 130;

    const ctx = gsap.context(() => {
      if (leftColRef.current && rightColRef.current) {
        const trigger = {
          trigger: leftColRef.current,
          start: "top 85%",
          end: "center 50%",
          scrub: 0.8,
        };

        gsap.fromTo(
          leftColRef.current,
          { x: -offset, opacity: 0.15, scale: 0.95 },
          { x: 0, opacity: 1, scale: 1, ease: "none", scrollTrigger: trigger }
        );

        gsap.fromTo(
          rightColRef.current,
          { x: offset, opacity: 0.15, scale: 0.95 },
          { x: 0, opacity: 1, scale: 1, ease: "none", scrollTrigger: trigger }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const [conciergeError, setConciergeError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setConciergeError("");
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        setConciergeError(data.error || "Unable to register consultation request.");
        setIsSubmitting(false);
        return;
      }

      setIsSubmitted(true);
      setIsSubmitting(false);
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
      }, 4500);
    } catch {
      setConciergeError("Network connection interrupted. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <section ref={sectionRef} className="relative w-full py-12 md:py-36 bg-[#000000] text-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12">
        <div className="rounded-2xl md:rounded-3xl bg-gradient-to-br from-[#121217] via-[#09090c] to-black border border-white/10 p-5 sm:p-8 md:p-16 relative overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.95)]">
          {/* Subtle silver radial shimmer */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-[radial-gradient(circle,rgba(191,195,200,0.1)_0%,transparent_70%)] pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-center relative z-10">
            {/* Left Column: Salon Invitation (Scrubbed from Left) */}
            <div ref={leftColRef} className="lg:col-span-6 space-y-6 will-change-transform">
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-[0.25em] text-[#BFC3C8]">
                <span>Salons Privés • Private Joaillier</span>
              </div>

              <h2 className="font-serif text-3xl sm:text-5xl text-white leading-tight">
                Experience Bespoke
                <br />
                <span className="italic font-light silver-gradient-text">
                  In Our Private Salons.
                </span>
              </h2>

              <p className="hidden md:block text-sm text-white/70 font-sans leading-relaxed">
                Whether you seek an exceptional engagement diamond, a bespoke
                one-of-one high jewellery parure, or a private salon viewing, our
                master joailliers welcome you in Paris, London, Geneva, and New York.
              </p>

              <div className="space-y-3 pt-4 border-t border-white/10 text-xs">
                <div className="flex items-center gap-3 text-white/80">
                  <MapPin className="w-4 h-4 text-[#BFC3C8] shrink-0" />
                  <span>Historic Flagship: 12 Place Vendôme, 75001 Paris, France</span>
                </div>
                <div className="flex items-center gap-3 text-white/80">
                  <Check className="w-4 h-4 text-[#BFC3C8] shrink-0" />
                  <span>Private Viewings & Bespoke Salon Consultations by Appointment</span>
                </div>
                <div className="flex items-center gap-3 text-white/80">
                  <ShieldCheck className="w-4 h-4 text-[#BFC3C8] shrink-0" />
                  <span>Armed Courier & Discretionary Worldwide Delivery</span>
                </div>
              </div>
            </div>

            {/* Right Column: Appointment Booking Form (Scrubbed from Right) */}
            <div ref={rightColRef} className="lg:col-span-6 bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-4 sm:p-6 md:p-8 will-change-transform">
              <h3 className="font-serif text-xl text-white mb-1">
                Request Private Appointment
              </h3>
              <p className="text-xs text-white/50 mb-6">
                Our Private Client Concierge will contact you within 4 hours.
              </p>

              {isSubmitted ? (
                <div className="p-8 rounded-xl bg-white/5 border border-[#BFC3C8] text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-[#BFC3C8]/20 flex items-center justify-center mx-auto text-[#E8E8E8]">
                    <Check className="w-6 h-6" />
                  </div>
                  <h4 className="font-serif text-lg text-white">
                    Appointment Requested
                  </h4>
                  <p className="text-xs text-white/70 max-w-sm mx-auto">
                    A private joaillier from our Place Vendôme concierge has received your request and will contact you discreetly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-white/60 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="e.g. Lady Vivienne Montgomery"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-xs text-white placeholder-white/30 focus:border-[#BFC3C8] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-white/60 mb-1.5">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="vivienne@domain.com"
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-xs text-white placeholder-white/30 focus:border-[#BFC3C8] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-white/60 mb-1.5">
                        Direct Telephone
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        placeholder="+33 1 42 68 00 00"
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-xs text-white placeholder-white/30 focus:border-[#BFC3C8] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-white/60 mb-1.5">
                        Preferred Salon
                      </label>
                      <select
                        value={formData.city}
                        onChange={(e) =>
                          setFormData({ ...formData, city: e.target.value })
                        }
                        className="w-full bg-[#121216] border border-white/10 rounded-lg px-4 py-2.5 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
                      >
                        <option value="Paris - 12 Place Vendôme">Paris - 12 Place Vendôme</option>
                        <option value="London - New Bond Street">London - New Bond Street</option>
                        <option value="Geneva - Rue du Rhône">Geneva - Rue du Rhône</option>
                        <option value="New York - Fifth Avenue">New York - Fifth Avenue</option>
                        <option value="Virtual Atelier Consultation">Virtual Atelier Consultation</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-white/60 mb-1.5">
                        Interest
                      </label>
                      <select
                        value={formData.interest}
                        onChange={(e) =>
                          setFormData({ ...formData, interest: e.target.value })
                        }
                        className="w-full bg-[#121216] border border-white/10 rounded-lg px-4 py-2.5 text-xs text-white focus:border-[#BFC3C8] focus:outline-none"
                      >
                        <option value="Haute Joaillerie Commission">Haute Joaillerie Commission</option>
                        <option value="Solitaire Engagement Ring">Solitaire Engagement Ring</option>
                        <option value="Rare Colored Gemstones">Rare Colored Gemstones</option>
                        <option value="Heritage Atelier Restoration">Heritage Atelier Restoration</option>
                        <option value="Private Salon Viewing">Private Salon Viewing</option>
                      </select>
                    </div>
                  </div>

                  {conciergeError && (
                    <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                      {conciergeError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full mt-2 py-3.5 rounded-full bg-[#BFC3C8] hover:bg-white disabled:opacity-60 text-black font-semibold text-xs uppercase tracking-[0.2em] transition-all cursor-pointer shadow-lg active:scale-95"
                  >
                    {isSubmitting ? "Registering Request..." : "Confirm Private Appointment Request"}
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
