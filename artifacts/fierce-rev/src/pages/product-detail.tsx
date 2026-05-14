import { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetProduct, useGetRelatedProducts, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { getSessionId } from "@/lib/cart";
import { Star, Truck, ShieldCheck, ChevronRight, Minus, Plus, ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";

export default function ProductDetail() {
  const { id } = useParams();
  const productId = parseInt(id || "0", 10);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const sessionId = getSessionId();

  const { data: product, isLoading } = useGetProduct(productId, {
    query: { enabled: !!productId }
  });
  
  const { data: relatedProducts } = useGetRelatedProducts(productId, { limit: 4 }, {
    query: { enabled: !!productId }
  });

  const { mutate: addToCart, isPending: isAdding } = useAddToCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
        toast({
          title: "Added to cart",
          description: `${quantity}x ${product?.name} has been added to your cart.`,
        });
      },
      onError: () => {
        toast({
          title: "Failed to add to cart",
          description: "There was an error adding this item to your cart.",
          variant: "destructive",
        });
      }
    }
  });

  const handleAddToCart = () => {
    if (!product) return;
    addToCart({ data: { sessionId, productId, quantity } });
  };

  const incrementQuantity = () => {
    if (product && quantity < product.stockCount) {
      setQuantity(q => q + 1);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(q => q - 1);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <Skeleton className="aspect-square bg-white/5 rounded-none" />
          <div className="space-y-6">
            <Skeleton className="h-8 w-1/4 bg-white/5 rounded-none" />
            <Skeleton className="h-12 w-3/4 bg-white/5 rounded-none" />
            <Skeleton className="h-24 w-full bg-white/5 rounded-none" />
            <Skeleton className="h-12 w-1/2 bg-white/5 rounded-none" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-display font-bold text-white mb-4">Product Not Found</h1>
        <p className="text-muted-foreground mb-8">The gear you're looking for doesn't exist or has been removed.</p>
        <Link href="/products">
          <Button className="bg-primary hover:bg-primary/90 text-white rounded-none uppercase font-bold tracking-widest">
            Back to All Gear
          </Button>
        </Link>
      </div>
    );
  }

  const allImages = [product.imageUrl, ...(product.images || [])];
  const isSoldOut = !product.inStock || product.stockCount === 0;
  const isService = product.categoryName.toLowerCase().includes("service");
  const isB2B = product.categoryName.toLowerCase().includes("b2b");

  return (
    <div className="container mx-auto px-4 py-12">
      <Link href="/products" className="inline-flex items-center text-muted-foreground hover:text-white transition-colors mb-8 text-sm uppercase tracking-widest font-bold">
        <ArrowLeft className="h-4 w-4 mr-2" /> Back to Offers
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 mb-24">
        {/* Images */}
        <div className="space-y-4">
          <div className="aspect-square bg-black/40 border border-white/5 overflow-hidden relative">
            <img 
              src={allImages[activeImage]} 
              alt={product.name} 
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 flex flex-col gap-2">
              {product.badge && (
                <Badge variant="secondary" className="bg-white text-black font-bold uppercase tracking-wider rounded-none px-3 py-1">
                  {product.badge}
                </Badge>
              )}
              {isSoldOut && (
                <Badge variant="destructive" className="bg-red-600 text-white font-bold uppercase tracking-wider rounded-none px-3 py-1">
                  Sold Out
                </Badge>
              )}
            </div>
          </div>
          
          {allImages.length > 1 && (
            <div className="grid grid-cols-4 gap-4">
              {allImages.map((img, i) => (
                <button 
                  key={i} 
                  onClick={() => setActiveImage(i)}
                  className={`aspect-square bg-black/40 border overflow-hidden transition-all ${activeImage === i ? "border-primary" : "border-white/5 hover:border-white/20"}`}
                >
                  <img src={img} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover opacity-80 hover:opacity-100" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <div className="mb-8 border-b border-white/5 pb-8">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-muted-foreground text-xs uppercase tracking-widest font-bold">{product.categoryName}</span>
              <ChevronRight className="h-3 w-3 text-muted-foreground" />
              <div className="flex items-center gap-1">
                <Star className="h-3 w-3 fill-primary text-primary" />
                <span className="text-white text-xs font-bold">{product.rating.toFixed(1)}</span>
                <span className="text-muted-foreground text-xs">({product.reviewCount} reviews)</span>
              </div>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-display font-black text-white uppercase tracking-tight mb-4 leading-tight">
              {product.name}
            </h1>
            
            <div className="flex items-end gap-4 mb-6">
              <span className="text-3xl font-display font-bold text-white">{(isService || isB2B) ? "From " : ""}${product.price.toFixed(2)}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-lg text-muted-foreground line-through mb-1">${product.originalPrice.toFixed(2)}</span>
              )}
            </div>
            
            <p className="text-muted-foreground leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <span className="text-white font-bold uppercase tracking-wider text-sm">{isService || isB2B ? "Slots" : "Quantity"}</span>
              {product.inStock && product.stockCount > 0 ? (
                <span className="text-green-500 text-xs font-bold uppercase tracking-widest">{isService || isB2B ? `${product.stockCount} slots available` : `${product.stockCount} in stock`}</span>
              ) : (
                <span className="text-red-500 text-xs font-bold uppercase tracking-widest">Out of stock</span>
              )}
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex items-center border border-white/10 bg-black/50 h-14 w-full sm:w-32">
                <button 
                  onClick={decrementQuantity} 
                  disabled={quantity <= 1 || isSoldOut}
                  className="w-10 h-full flex items-center justify-center text-muted-foreground hover:text-white disabled:opacity-50 transition-colors"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <div className="flex-1 text-center text-white font-bold font-display">{quantity}</div>
                <button 
                  onClick={incrementQuantity} 
                  disabled={quantity >= product.stockCount || isSoldOut}
                  className="w-10 h-full flex items-center justify-center text-muted-foreground hover:text-white disabled:opacity-50 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              
              <Button 
                size="lg" 
                disabled={isSoldOut || isAdding} 
                onClick={handleAddToCart}
                className="h-14 flex-1 bg-primary hover:bg-primary/90 text-white rounded-none font-bold uppercase tracking-widest text-base"
              >
                {isAdding ? "Adding..." : isSoldOut ? "Unavailable" : isService ? "Book Service" : isB2B ? "Request Program" : "Add to Cart"}
              </Button>
            </div>
          </div>

          <div className="space-y-4 bg-white/5 border border-white/10 p-6">
            <div className="flex items-start gap-4">
              <Truck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-1">{isService || isB2B ? "Fast Response" : "Free Shipping"}</h4>
                <p className="text-muted-foreground text-xs">{isService || isB2B ? "Our crew will confirm availability, fitment, and next steps after checkout." : "On orders over $250. Express delivery available."}</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-1">Fitment Guarantee</h4>
                <p className="text-muted-foreground text-xs">100% money back if it doesn't fit your vehicle.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts && relatedProducts.length > 0 && (
        <div className="pt-16 border-t border-white/5">
          <h2 className="text-2xl md:text-3xl font-display font-black text-white uppercase tracking-tight mb-8">Related Gear</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((rp) => (
              <ProductCard key={rp.id} product={rp} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
