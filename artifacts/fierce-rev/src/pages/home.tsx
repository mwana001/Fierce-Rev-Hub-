import { Link } from "wouter";
import { 
  useListProducts, 
  useGetBestSellers, 
  useListCategories, 
  useListTestimonials,
  useGetStoreStats
} from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap, Shield, Trophy, CarFront, Star } from "lucide-react";

export default function Home() {
  const { data: featuredData } = useListProducts({ featured: true, limit: 4 });
  const { data: bestSellers } = useGetBestSellers({ limit: 4 });
  const { data: categories } = useListCategories();
  const { data: testimonials } = useListTestimonials();
  const { data: stats } = useGetStoreStats();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
          <img 
            src="/images/hero-car.png" 
            alt="High performance car" 
            className="w-full h-full object-cover object-center scale-105 animate-in fade-in zoom-in duration-1000"
          />
        </div>
        
        <div className="container relative z-20 px-4">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-sm border border-white/20 text-xs font-bold uppercase tracking-widest text-primary animate-in slide-in-from-left duration-700 delay-150 fill-mode-both">
              <Zap className="h-3 w-3" /> Uncompromising Performance
            </div>
            
            <h1 className="text-5xl md:text-7xl font-display font-black text-white leading-[1.1] uppercase tracking-tight animate-in slide-in-from-left duration-700 delay-300 fill-mode-both">
              Dominate <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-500">The Asphalt</span>
            </h1>
            
            <p className="text-lg md:text-xl text-gray-300 max-w-xl animate-in slide-in-from-left duration-700 delay-500 fill-mode-both leading-relaxed">
              Premium parts, aggressive aesthetics, and race-proven gear for those who refuse to blend in. Your build starts here.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 pt-4 animate-in slide-in-from-left duration-700 delay-700 fill-mode-both">
              <Link href="/products">
                <Button size="lg" className="h-14 px-8 text-base font-bold uppercase tracking-widest rounded-none bg-primary hover:bg-primary/90 text-white w-full sm:w-auto">
                  Shop All Gear <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/products?category=services">
                <Button variant="outline" size="lg" className="h-14 px-8 text-base font-bold uppercase tracking-widest rounded-none border-white/20 text-white hover:bg-white/10 w-full sm:w-auto backdrop-blur-sm">
                  Book Services
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <div className="bg-black/50 border-y border-white/5 py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-white/5">
            <div className="text-center px-4">
              <div className="text-3xl md:text-4xl font-display font-bold text-white mb-1">{stats?.totalProducts || 120}+</div>
              <div className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Premium Parts</div>
            </div>
            <div className="text-center px-4">
              <div className="text-3xl md:text-4xl font-display font-bold text-white mb-1">24/7</div>
              <div className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Expert Support</div>
            </div>
            <div className="text-center px-4">
              <div className="text-3xl md:text-4xl font-display font-bold text-white mb-1">100%</div>
              <div className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Fitment Guarantee</div>
            </div>
            <div className="text-center px-4">
              <div className="text-3xl md:text-4xl font-display font-bold text-white mb-1">Fast</div>
              <div className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Global Shipping</div>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Products */}
      <section className="py-24 container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-display font-black text-white uppercase tracking-tight mb-2">Featured Gear</h2>
            <p className="text-muted-foreground">Handpicked upgrades for maximum impact.</p>
          </div>
          <Link href="/products?featured=true" className="group flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-primary hover:text-white transition-colors">
            View All Featured <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredData?.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="py-24 bg-black/40 border-y border-white/5">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-black text-white uppercase tracking-tight mb-4">Shop By Category</h2>
            <p className="text-muted-foreground">Find parts, services, and business support to take your build or garage to the next level.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {categories?.map((category) => (
              <Link key={category.id} href={`/products?category=${category.slug}`}>
                <div className="group relative h-80 overflow-hidden bg-zinc-900 border border-white/5 cursor-pointer">
                  <div className="absolute inset-0 bg-black/60 group-hover:bg-black/40 transition-colors duration-500 z-10" />
                  <img 
                    src={category.imageUrl} 
                    alt={category.name} 
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-70"
                  />
                  <div className="relative z-20 h-full flex flex-col items-center justify-center p-6 text-center">
                    <h3 className="text-2xl font-display font-bold text-white uppercase tracking-widest mb-2 group-hover:text-primary transition-colors">{category.name}</h3>
                    <p className="text-sm text-gray-300 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">{category.productCount} Offers</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="py-24 container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-display font-black text-white uppercase tracking-tight mb-2">Best Sellers</h2>
            <p className="text-muted-foreground">The parts everyone is running.</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers?.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-24 bg-gradient-to-b from-transparent to-black/80 border-t border-white/5">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-5xl font-display font-black text-white uppercase tracking-tight mb-6">
                Built By Enthusiasts, <br />
                <span className="text-primary">For Enthusiasts.</span>
              </h2>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                We know the pain of cheap parts, bad fitment, and shops that do not understand the build. That's why we connect drivers with gear, service help, detailing, performance garages, and body specialists we'd trust with our own cars.
              </p>
              
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="shrink-0 w-12 h-12 bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                    <Shield className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-white mb-1">Track-Tested Quality</h4>
                    <p className="text-muted-foreground text-sm">Every product undergoes rigorous testing to ensure it stands up to intense driving conditions.</p>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <div className="shrink-0 w-12 h-12 bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                    <Trophy className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-white mb-1">Premium Brands Only</h4>
                    <p className="text-muted-foreground text-sm">We partner exclusively with top-tier manufacturers who share our obsession with performance.</p>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <div className="shrink-0 w-12 h-12 bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                    <CarFront className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-white mb-1">Expert Build & Service Advice</h4>
                    <p className="text-muted-foreground text-sm">Our network supports mechanical help, detailing, servicing, tuning, wraps, and body mods.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <div className="aspect-[4/5] bg-zinc-900 border border-white/10 p-2 relative z-10">
                <img src="/images/racing-seat.png" alt="Racing Seat" className="w-full h-full object-cover grayscale contrast-125 brightness-75" />
              </div>
              <div className="absolute -bottom-8 -left-8 w-64 aspect-square bg-primary/20 blur-3xl z-0" />
              <div className="absolute -top-8 -right-8 w-64 aspect-square bg-red-900/20 blur-3xl z-0" />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {testimonials && testimonials.length > 0 && (
        <section className="py-24 container mx-auto px-4 border-t border-white/5">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-black text-white uppercase tracking-tight mb-4">From The Streets</h2>
            <p className="text-muted-foreground">See what other builders are saying about our gear.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.slice(0, 3).map((testimonial) => (
              <div key={testimonial.id} className="bg-black/40 border border-white/5 p-8 relative">
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`h-4 w-4 ${i < testimonial.rating ? "fill-primary text-primary" : "text-white/20"}`} />
                  ))}
                </div>
                <p className="text-gray-300 italic mb-6">"{testimonial.comment}"</p>
                <div className="flex items-center gap-4">
                  <img src={testimonial.avatar} alt={testimonial.name} className="w-12 h-12 rounded-none grayscale border border-white/20" />
                  <div>
                    <h4 className="font-bold text-white text-sm uppercase tracking-wider">{testimonial.name}</h4>
                    <p className="text-primary text-xs font-medium uppercase tracking-widest">{testimonial.carModel}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
