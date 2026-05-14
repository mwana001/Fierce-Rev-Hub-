import { useState } from "react";
import { useLocation } from "wouter";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter, X } from "lucide-react";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

export default function Products() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [sort, setSort] = useState("featured");

  const { data: categories } = useListCategories();
  
  const selectedCategoryId = category !== "all" 
    ? categories?.find(c => c.slug === category)?.id 
    : undefined;

  const { data, isLoading } = useListProducts({
    search: search || undefined,
    categoryId: selectedCategoryId,
    limit: 50,
  });

  const clearFilters = () => {
    setSearch("");
    setCategory("all");
    setSort("featured");
    window.history.pushState({}, "", "/products");
  };

  const hasFilters = search || category !== "all" || sort !== "featured";

  let sortedProducts = [...(data?.products || [])];
  if (sort === "price-asc") {
    sortedProducts.sort((a, b) => a.price - b.price);
  } else if (sort === "price-desc") {
    sortedProducts.sort((a, b) => b.price - a.price);
  } else if (sort === "newest") {
    sortedProducts.sort((a, b) => new Date(b.createdAt || "").getTime() - new Date(a.createdAt || "").getTime());
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12">
        <div>
          <h1 className="text-4xl md:text-5xl font-display font-black text-white uppercase tracking-tight mb-2">Gear, Services & B2B</h1>
          <p className="text-muted-foreground max-w-2xl">Upgrade your build, book expert automotive help, or connect your garage with premium supply and partner programs.</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters Sidebar */}
        <div className="w-full lg:w-64 shrink-0 space-y-8">
          <div className="space-y-4">
            <h3 className="font-display font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <Filter className="h-4 w-4" /> Filters
            </h3>
            
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search gear..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-black/50 border-white/10 rounded-none focus-visible:ring-primary"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Category</h4>
            <div className="space-y-2">
              <button 
                onClick={() => setCategory("all")}
                className={`block w-full text-left text-sm py-2 px-3 border-l-2 transition-colors ${category === "all" ? "border-primary text-white bg-white/5" : "border-transparent text-muted-foreground hover:text-white hover:bg-white/5"}`}
              >
                All Offers
              </button>
              {categories?.map((c) => (
                <button 
                  key={c.id}
                  onClick={() => setCategory(c.slug)}
                  className={`block w-full text-left text-sm py-2 px-3 border-l-2 transition-colors ${category === c.slug ? "border-primary text-white bg-white/5" : "border-transparent text-muted-foreground hover:text-white hover:bg-white/5"}`}
                >
                  {c.name} <span className="text-muted-foreground/50 text-xs ml-1">({c.productCount})</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Sort By</h4>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="w-full bg-black/50 border-white/10 rounded-none focus:ring-primary">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-white/10 rounded-none">
                <SelectItem value="featured" className="focus:bg-primary focus:text-white rounded-none cursor-pointer">Featured</SelectItem>
                <SelectItem value="newest" className="focus:bg-primary focus:text-white rounded-none cursor-pointer">Newest Arrivals</SelectItem>
                <SelectItem value="price-asc" className="focus:bg-primary focus:text-white rounded-none cursor-pointer">Price: Low to High</SelectItem>
                <SelectItem value="price-desc" className="focus:bg-primary focus:text-white rounded-none cursor-pointer">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {hasFilters && (
            <Button 
              variant="outline" 
              onClick={clearFilters}
              className="w-full border-white/10 text-white hover:bg-white/5 rounded-none font-bold uppercase tracking-wider text-xs"
            >
              <X className="h-4 w-4 mr-2" /> Clear All Filters
            </Button>
          )}
        </div>

        {/* Product Grid */}
        <div className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="aspect-square rounded-none bg-white/5" />
                  <Skeleton className="h-6 w-2/3 rounded-none bg-white/5" />
                  <Skeleton className="h-4 w-1/3 rounded-none bg-white/5" />
                </div>
              ))}
            </div>
          ) : sortedProducts.length > 0 ? (
            <div>
              <p className="text-sm text-muted-foreground mb-6">Showing {sortedProducts.length} offers</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {sortedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center bg-black/20 border border-white/5">
              <Search className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-xl font-display font-bold text-white mb-2">No offers found</h3>
              <p className="text-muted-foreground max-w-md mb-6">We couldn't find any products or services matching your current filters. Try adjusting your search or category.</p>
              <Button onClick={clearFilters} className="bg-primary hover:bg-primary/90 text-white rounded-none font-bold uppercase tracking-wider">
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
