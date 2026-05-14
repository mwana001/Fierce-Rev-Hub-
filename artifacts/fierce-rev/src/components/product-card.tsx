import { Link } from "wouter";
import { Product } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const isSoldOut = !product.inStock || product.stockCount === 0;
  const isService = product.categoryName.toLowerCase().includes("service");
  const isB2B = product.categoryName.toLowerCase().includes("b2b");

  return (
    <Link href={`/products/${product.id}`}>
      <div className="group relative flex flex-col gap-4 cursor-pointer">
        <div className="relative aspect-square overflow-hidden bg-black/40 border border-white/5">
          <img 
            src={product.imageUrl} 
            alt={product.name} 
            className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100"
            loading="lazy"
          />
          
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {product.badge && (
              <Badge variant="secondary" className="bg-white text-black font-bold uppercase tracking-wider text-[10px] rounded-none">
                {product.badge}
              </Badge>
            )}
            {isSoldOut && (
              <Badge variant="destructive" className="bg-red-600 text-white font-bold uppercase tracking-wider text-[10px] rounded-none">
                Sold Out
              </Badge>
            )}
            {product.isTrending && !isSoldOut && (
              <Badge className="bg-primary text-white font-bold uppercase tracking-wider text-[10px] rounded-none">
                Trending
              </Badge>
            )}
          </div>
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
            <span className="text-white font-display font-bold uppercase tracking-widest text-sm flex items-center gap-2">
              {isService ? "Book Service" : isB2B ? "View Program" : "View Details"} <span className="text-primary">&rarr;</span>
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex justify-between items-start gap-2">
            <h3 className="font-bold text-white leading-tight line-clamp-2 group-hover:text-primary transition-colors">
              {product.name}
            </h3>
            <div className="flex flex-col items-end shrink-0">
              {(isService || isB2B) && (
                <span className="text-[10px] uppercase tracking-widest text-primary font-bold">From</span>
              )}
              <span className="font-display font-bold text-lg text-white">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs text-muted-foreground line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground uppercase tracking-wider">{product.categoryName}</span>
            <div className="flex items-center gap-1">
              <Star className="h-3 w-3 fill-primary text-primary" />
              <span className="text-xs text-white font-medium">{product.rating.toFixed(1)}</span>
              <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
