import { Link } from "wouter";
import { ShoppingCart, Menu, X, CarFront } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetCart } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart";
import { useState } from "react";

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const sessionId = getSessionId();
  const { data: cart } = useGetCart({ sessionId }, { query: { enabled: !!sessionId } });

  const itemCount = cart?.totalItems || 0;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-primary">
          <CarFront className="h-6 w-6" />
          <span className="font-display font-bold text-xl text-white tracking-wider">FIERCE<span className="text-primary">REV</span></span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors uppercase tracking-widest">Home</Link>
          <Link href="/products" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors uppercase tracking-widest">Gear</Link>
          <Link href="/products?category=performance-gear" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors uppercase tracking-widest">Performance</Link>
          <Link href="/products?category=services" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors uppercase tracking-widest">Services</Link>
          <Link href="/products?category=b2b" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors uppercase tracking-widest">B2B</Link>
          <Link href="/contact" className="text-sm font-medium text-muted-foreground hover:text-white transition-colors uppercase tracking-widest">Contact</Link>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/cart" className="relative text-white hover:text-primary transition-colors p-2">
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute top-0 right-0 h-4 w-4 bg-primary text-primary-foreground rounded-full text-[10px] flex items-center justify-center font-bold">
                {itemCount}
              </span>
            )}
          </Link>
          
          <Button variant="ghost" size="icon" className="md:hidden text-white" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-background py-4 px-4 flex flex-col gap-4">
          <Link href="/" className="text-sm font-medium text-white hover:text-primary uppercase tracking-widest py-2 border-b border-white/5" onClick={() => setIsMenuOpen(false)}>Home</Link>
          <Link href="/products" className="text-sm font-medium text-white hover:text-primary uppercase tracking-widest py-2 border-b border-white/5" onClick={() => setIsMenuOpen(false)}>Gear</Link>
          <Link href="/products?category=performance-gear" className="text-sm font-medium text-white hover:text-primary uppercase tracking-widest py-2 border-b border-white/5" onClick={() => setIsMenuOpen(false)}>Performance</Link>
          <Link href="/products?category=services" className="text-sm font-medium text-white hover:text-primary uppercase tracking-widest py-2 border-b border-white/5" onClick={() => setIsMenuOpen(false)}>Services</Link>
          <Link href="/products?category=b2b" className="text-sm font-medium text-white hover:text-primary uppercase tracking-widest py-2 border-b border-white/5" onClick={() => setIsMenuOpen(false)}>B2B</Link>
          <Link href="/contact" className="text-sm font-medium text-white hover:text-primary uppercase tracking-widest py-2" onClick={() => setIsMenuOpen(false)}>Contact</Link>
        </div>
      )}
    </nav>
  );
}
