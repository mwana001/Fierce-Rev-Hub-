import { Link } from "wouter";
import { ArrowRight, Mail, MapPin, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Contact() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-5xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        <div>
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 px-3 py-1 text-primary text-xs font-bold uppercase tracking-widest mb-6">
            <Mail className="h-4 w-4" /> Contact Fierce Rev
          </div>
          <h1 className="text-4xl md:text-6xl font-display font-black text-white uppercase tracking-tight mb-6">Contact Us</h1>
          <p className="text-lg text-muted-foreground leading-relaxed mb-8">
            Need help with fitment, service bookings, garage sourcing, B2B supply, wraps, detailing, or performance upgrades? Send your vehicle details and what you want to build.
          </p>
          <a href="mailto:fiercerevhub@gmail.com" className="inline-flex items-center gap-3 text-2xl font-display font-black text-primary hover:text-primary/80 transition-colors break-all">
            fiercerevhub@gmail.com <ArrowRight className="h-6 w-6 shrink-0" />
          </a>
        </div>

        <div className="bg-white/5 border border-white/10 p-8 space-y-6">
          <div className="flex gap-4">
            <div className="w-12 h-12 bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <Wrench className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="font-display font-bold text-white uppercase tracking-wide mb-2">Parts + Fitment</h2>
              <p className="text-muted-foreground text-sm leading-relaxed">Ask for recommendations by vehicle, goal, budget, and preferred style.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-12 h-12 bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <MapPin className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="font-display font-bold text-white uppercase tracking-wide mb-2">Garage + Service Help</h2>
              <p className="text-muted-foreground text-sm leading-relaxed">Share your city or service area for mechanical, detailing, car care, wrap/body mod, and performance garage routing.</p>
            </div>
          </div>
          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row gap-3">
            <Link href="/products?category=services">
              <Button className="rounded-none bg-primary hover:bg-primary/90 text-white font-bold uppercase tracking-widest h-12 px-6">View Services</Button>
            </Link>
            <Link href="/products?category=b2b">
              <Button variant="outline" className="rounded-none border-white/20 font-bold uppercase tracking-widest h-12 px-6">B2B Programs</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
