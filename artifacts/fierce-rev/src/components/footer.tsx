import { Link } from "wouter";
import { CarFront, Facebook, Instagram, Twitter, Youtube, ArrowRight, Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useSubscribeNewsletter } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export function Footer() {
  const [email, setEmail] = useState("");
  const { mutate: subscribe, isPending } = useSubscribeNewsletter();
  const { toast } = useToast();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    subscribe(
      { data: { email } },
      {
        onSuccess: () => {
          toast({
            title: "Subscribed successfully",
            description: "Welcome to the Fierce Rev crew.",
          });
          setEmail("");
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Failed to subscribe. Please try again.",
            variant: "destructive",
          });
        }
      }
    );
  };

  return (
    <footer className="bg-background border-t border-white/5 pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2 text-primary">
              <CarFront className="h-8 w-8" />
              <span className="font-display font-bold text-2xl text-white tracking-wider">FIERCE<span className="text-primary">REV</span></span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
              Premium automotive gear for those who live for the drive. We don't just sell parts; we fuel the obsession.
            </p>
            <a href="mailto:fiercerevhub@gmail.com" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 text-sm font-bold break-all">
              <Mail className="h-4 w-4" /> fiercerevhub@gmail.com
            </a>
            <div className="flex items-center gap-4 pt-2">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors"><Instagram className="h-5 w-5" /></a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors"><Facebook className="h-5 w-5" /></a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors"><Twitter className="h-5 w-5" /></a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors"><Youtube className="h-5 w-5" /></a>
            </div>
          </div>

          <div>
            <h4 className="font-display font-bold text-white uppercase tracking-widest mb-6">Explore</h4>
            <ul className="space-y-3">
              <li><Link href="/products" className="text-muted-foreground hover:text-white transition-colors text-sm">All Gear</Link></li>
              <li><Link href="/products?category=performance-gear" className="text-muted-foreground hover:text-white transition-colors text-sm">Performance Parts</Link></li>
              <li><Link href="/products?category=interior-mods" className="text-muted-foreground hover:text-white transition-colors text-sm">Interior Mods</Link></li>
              <li><Link href="/products?category=exterior-mods" className="text-muted-foreground hover:text-white transition-colors text-sm">Exterior Mods</Link></li>
              <li><Link href="/products?category=services" className="text-muted-foreground hover:text-white transition-colors text-sm">Services</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-white uppercase tracking-widest mb-6">Support</h4>
            <ul className="space-y-3">
              <li><Link href="/cart" className="text-muted-foreground hover:text-white transition-colors text-sm">Track Order</Link></li>
              <li><a href="mailto:fiercerevhub@gmail.com?subject=Returns%20and%20Exchanges" className="text-muted-foreground hover:text-white transition-colors text-sm">Returns & Exchanges</a></li>
              <li><a href="mailto:fiercerevhub@gmail.com?subject=Shipping%20Question" className="text-muted-foreground hover:text-white transition-colors text-sm">Shipping Policy</a></li>
              <li><Link href="/contact" className="text-muted-foreground hover:text-white transition-colors text-sm">Contact Us</Link></li>
              <li><a href="mailto:fiercerevhub@gmail.com?subject=Fierce%20Rev%20Question" className="text-muted-foreground hover:text-white transition-colors text-sm">FAQ</a></li>
              <li><Link href="/suppliers/apply" className="text-primary hover:text-primary/80 transition-colors text-sm font-bold uppercase tracking-wider">Become a Supplier →</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-white uppercase tracking-widest mb-6">Join the Crew</h4>
            <p className="text-muted-foreground text-sm mb-4">
              Get exclusive drops, early access to limited runs, and build inspiration.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <Input 
                type="email" 
                placeholder="Enter your email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-black/50 border-white/10 focus-visible:ring-primary rounded-none"
              />
              <Button type="submit" disabled={isPending} className="rounded-none bg-primary hover:bg-primary/90 text-white">
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-muted-foreground text-xs">
            &copy; {new Date().getFullYear()} Fierce Rev Gear Hub. All rights reserved.
          </p>
          <div className="flex gap-4">
            <a href="mailto:fiercerevhub@gmail.com?subject=Privacy%20Question" className="text-muted-foreground hover:text-white transition-colors text-xs">Privacy Policy</a>
            <a href="mailto:fiercerevhub@gmail.com?subject=Terms%20Question" className="text-muted-foreground hover:text-white transition-colors text-xs">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
