import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { useGetCart, useUpdateCartItem, useRemoveCartItem, useCreateOrder, getGetCartQueryKey } from "@workspace/api-client-react";
import type { OrderConfirmation } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/cart";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Trash2, Minus, Plus, ArrowRight, ShieldCheck, ArrowLeft, ShoppingCart, CheckCircle2, Smartphone, Loader2, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

type MpesaStatus = "idle" | "pushing" | "waiting" | "success" | "failed";

export default function Cart() {
  const sessionId = getSessionId();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);
  const [mpesaStatus, setMpesaStatus] = useState<MpesaStatus>("idle");
  const [mpesaMessage, setMpesaMessage] = useState("");
  const [mpesaReceipt, setMpesaReceipt] = useState("");
  const [checkoutRequestId, setCheckoutRequestId] = useState("");
  const [pendingOrderId, setPendingOrderId] = useState<number | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    vehicle: "",
    address: "",
    notes: "",
  });

  const { data: cart, isLoading } = useGetCart({ sessionId }, {
    query: { enabled: !!sessionId }
  });

  const { mutate: updateItem, isPending: isUpdating } = useUpdateCartItem({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
      },
      onError: () => {
        toast({ title: "Update failed", description: "Could not update item quantity.", variant: "destructive" });
      }
    }
  });

  const { mutate: removeItem, isPending: isRemoving } = useRemoveCartItem({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
        toast({ title: "Item removed", description: "The item has been removed from your cart." });
      },
      onError: () => {
        toast({ title: "Remove failed", description: "Could not remove item from cart.", variant: "destructive" });
      }
    }
  });

  const { mutate: createOrder, isPending: isCheckingOut } = useCreateOrder({
    mutation: {
      onSuccess: async (order) => {
        setPendingOrderId(order.id);
        setConfirmation(order);
        setCheckoutOpen(false);
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });

        // Auto-initiate M-Pesa STK push
        await initiateMpesa(order.id, order.orderNumber, order.total, form.customerPhone);

        setForm({ customerName: "", customerEmail: "", customerPhone: "", vehicle: "", address: "", notes: "" });
      },
      onError: () => {
        toast({ title: "Checkout failed", description: "Please check your details and try again.", variant: "destructive" });
      }
    }
  });

  const initiateMpesa = async (orderId: number, orderNumber: string, total: number, phone: string) => {
    setMpesaStatus("pushing");
    setMpesaMessage("Sending payment request to your phone…");

    try {
      const amount = Math.ceil(total); // M-Pesa requires whole KES amount
      const resp = await fetch(`${import.meta.env.BASE_URL}api/mpesa/stk-push`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, amount, orderNumber, orderId }),
      });
      const data = await resp.json() as { success?: boolean; checkoutRequestId?: string; customerMessage?: string; error?: string };

      if (!resp.ok || !data.success) {
        setMpesaStatus("failed");
        setMpesaMessage(data.error ?? "M-Pesa request failed. You can retry below.");
        return;
      }

      setCheckoutRequestId(data.checkoutRequestId ?? "");
      setMpesaStatus("waiting");
      setMpesaMessage(data.customerMessage ?? "Check your phone and enter your M-Pesa PIN to complete payment.");
      startPolling(data.checkoutRequestId ?? "");
    } catch {
      setMpesaStatus("failed");
      setMpesaMessage("Could not reach M-Pesa. Please try again.");
    }
  };

  const startPolling = (reqId: string) => {
    if (pollRef.current) clearInterval(pollRef.current);
    let attempts = 0;
    pollRef.current = setInterval(async () => {
      attempts++;
      if (attempts > 20) {
        clearInterval(pollRef.current!);
        setMpesaStatus("failed");
        setMpesaMessage("Payment timed out. Please retry or contact us.");
        return;
      }
      try {
        const r = await fetch(`${import.meta.env.BASE_URL}api/mpesa/status/${reqId}`);
        const d = await r.json() as { status?: string; mpesaReceiptNumber?: string };
        if (d.status === "paid") {
          clearInterval(pollRef.current!);
          setMpesaStatus("success");
          setMpesaReceipt(d.mpesaReceiptNumber ?? "");
          setMpesaMessage("Payment confirmed! Your order is paid.");
        } else if (d.status === "payment_failed") {
          clearInterval(pollRef.current!);
          setMpesaStatus("failed");
          setMpesaMessage("Payment was declined or cancelled. Please retry.");
        }
      } catch { /* keep polling */ }
    }, 5000);
  };

  useEffect(() => () => { if (pollRef.current) clearInterval(pollRef.current); }, []);

  const handleUpdateQuantity = (itemId: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    updateItem({ itemId, data: { quantity: newQuantity } });
  };

  const handleRemove = (itemId: number) => { removeItem({ itemId }); };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    createOrder({ data: { sessionId, ...form } });
  };

  const handleRetryMpesa = async () => {
    if (!confirmation || !pendingOrderId) return;
    await initiateMpesa(pendingOrderId, confirmation.orderNumber, confirmation.total, form.customerPhone || confirmation.customerPhone || "");
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <h1 className="text-4xl font-display font-black text-white uppercase tracking-tight mb-8">Your Cart</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-6">
            {[1, 2].map(i => (
              <div key={i} className="flex gap-4 p-4 border border-white/10 bg-white/5">
                <Skeleton className="h-24 w-24 bg-white/10 rounded-none" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-6 w-1/2 bg-white/10 rounded-none" />
                  <Skeleton className="h-4 w-1/4 bg-white/10 rounded-none" />
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-6">
            <Skeleton className="h-64 w-full bg-white/5 border border-white/10 rounded-none" />
          </div>
        </div>
      </div>
    );
  }

  const isEmpty = !cart || cart.items.length === 0;

  if (isEmpty && !confirmation) {
    return (
      <div className="container mx-auto px-4 py-24 max-w-3xl text-center">
        <div className="w-24 h-24 bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-8">
          <ShoppingCart className="h-10 w-10 text-muted-foreground" />
        </div>
        <h1 className="text-3xl md:text-4xl font-display font-black text-white uppercase tracking-tight mb-4">Your Cart Is Empty</h1>
        <p className="text-muted-foreground mb-8">Looks like you haven't added any gear to your cart yet. Let's fix that.</p>
        <Link href="/products">
          <Button size="lg" className="bg-primary hover:bg-primary/90 text-white rounded-none font-bold uppercase tracking-widest h-14 px-8">
            Shop Performance Gear <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </Link>
      </div>
    );
  }

  if (confirmation) {
    return (
      <div className="container mx-auto px-4 py-24 max-w-3xl">
        {/* Order confirmed header */}
        <div className="text-center mb-10">
          <div className="w-24 h-24 bg-green-500/10 border border-green-500/30 flex items-center justify-center mx-auto mb-8">
            <CheckCircle2 className="h-12 w-12 text-green-500" />
          </div>
          <h1 className="text-3xl md:text-5xl font-display font-black text-white uppercase tracking-tight mb-4">Order Received</h1>
          <p className="text-muted-foreground">Order <span className="text-primary font-bold font-display">{confirmation.orderNumber}</span> — complete payment via M-Pesa below.</p>
        </div>

        {/* M-Pesa Payment Status Panel */}
        <div className="bg-white/5 border border-white/10 p-6 mb-6">
          <div className="flex items-center gap-3 mb-4 pb-4 border-b border-white/10">
            <div className="w-10 h-10 bg-green-500/10 border border-green-500/30 flex items-center justify-center shrink-0">
              <Smartphone className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <div className="font-display font-bold text-white uppercase tracking-wide">M-Pesa Payment</div>
              <div className="text-xs text-muted-foreground">Lipa Na M-Pesa · Paybill 174379</div>
            </div>
            <div className="ml-auto font-display font-black text-2xl text-primary">
              KES {Math.ceil(confirmation.total).toLocaleString()}
            </div>
          </div>

          {mpesaStatus === "idle" && (
            <div className="text-center py-4">
              <p className="text-muted-foreground mb-4 text-sm">Ready to send payment prompt to your phone.</p>
              <Button onClick={handleRetryMpesa} className="bg-green-600 hover:bg-green-500 text-white rounded-none font-bold uppercase tracking-widest h-12 px-8">
                <Smartphone className="h-4 w-4 mr-2" /> Send M-Pesa Prompt
              </Button>
            </div>
          )}

          {mpesaStatus === "pushing" && (
            <div className="flex flex-col items-center gap-3 py-4">
              <Loader2 className="h-8 w-8 animate-spin text-green-500" />
              <p className="text-white font-bold">{mpesaMessage}</p>
            </div>
          )}

          {mpesaStatus === "waiting" && (
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="flex items-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin text-green-500" />
                <span className="text-green-400 font-bold uppercase tracking-wider text-sm">Awaiting PIN</span>
              </div>
              <p className="text-white text-center text-sm max-w-sm">{mpesaMessage}</p>
              <p className="text-muted-foreground text-xs">This page will update automatically when payment is confirmed.</p>
            </div>
          )}

          {mpesaStatus === "success" && (
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="w-14 h-14 bg-green-500/20 border border-green-500/40 flex items-center justify-center">
                <CheckCircle2 className="h-7 w-7 text-green-500" />
              </div>
              <p className="text-green-400 font-bold text-lg uppercase tracking-wide">Payment Confirmed!</p>
              {mpesaReceipt && (
                <div className="bg-green-500/10 border border-green-500/20 px-4 py-2 text-sm text-center">
                  <span className="text-muted-foreground">M-Pesa Receipt: </span>
                  <span className="text-white font-bold font-display">{mpesaReceipt}</span>
                </div>
              )}
              <p className="text-muted-foreground text-xs text-center">A confirmation email will be sent to {confirmation.customerEmail}.</p>
            </div>
          )}

          {mpesaStatus === "failed" && (
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="w-12 h-12 bg-red-500/10 border border-red-500/30 flex items-center justify-center">
                <AlertCircle className="h-6 w-6 text-red-500" />
              </div>
              <p className="text-red-400 font-bold">{mpesaMessage}</p>
              <Button onClick={handleRetryMpesa} variant="outline" className="border-green-500/40 text-green-400 hover:bg-green-500/10 rounded-none font-bold uppercase tracking-wider h-10 px-6">
                <Smartphone className="h-4 w-4 mr-2" /> Retry M-Pesa
              </Button>
              <p className="text-muted-foreground text-xs">
                Or contact us at <a href="mailto:fiercerevhub@gmail.com" className="text-primary hover:underline">fiercerevhub@gmail.com</a>
              </p>
            </div>
          )}
        </div>

        {/* Order summary */}
        <div className="bg-white/5 border border-white/10 p-6 mb-8">
          <h2 className="font-display font-bold text-white uppercase tracking-tight mb-4 pb-4 border-b border-white/10 text-sm">Order Summary</h2>
          <div className="space-y-3">
            {confirmation.items.map((item) => (
              <div key={`${item.productId}-${item.productName}`} className="flex justify-between gap-4 text-sm">
                <span className="text-white">{item.quantity}x {item.productName}</span>
                <span className="text-muted-foreground font-display">${item.subtotal.toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between border-t border-white/10 pt-4 mt-4 text-lg font-bold">
            <span>Total</span>
            <span className="text-primary font-display">${confirmation.total.toFixed(2)}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/products">
            <Button className="bg-primary hover:bg-primary/90 text-white rounded-none font-bold uppercase tracking-widest h-12 px-8">Keep Shopping</Button>
          </Link>
          <Link href="/contact">
            <Button variant="outline" className="rounded-none font-bold uppercase tracking-widest h-12 px-8 border-white/20">Contact Us</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <Link href="/products" className="inline-flex items-center text-muted-foreground hover:text-white transition-colors mb-8 text-sm uppercase tracking-widest font-bold">
        <ArrowLeft className="h-4 w-4 mr-2" /> Continue Shopping
      </Link>

      <h1 className="text-4xl md:text-5xl font-display font-black text-white uppercase tracking-tight mb-8">Your Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-6">
          <div className="hidden md:grid grid-cols-12 gap-4 pb-4 border-b border-white/10 text-sm font-bold text-muted-foreground uppercase tracking-wider">
            <div className="col-span-6">Product</div>
            <div className="col-span-3 text-center">Quantity</div>
            <div className="col-span-2 text-right">Total</div>
            <div className="col-span-1"></div>
          </div>

          {cart.items.map((item) => (
            <div key={item.id} className="flex flex-col md:grid md:grid-cols-12 gap-4 items-center py-6 border-b border-white/5">
              <div className="col-span-6 flex items-center gap-6 w-full">
                <Link href={`/products/${item.productId}`} className="shrink-0 block bg-black/40 border border-white/5 p-1 group">
                  <img src={item.productImage} alt={item.productName} className="w-20 h-20 md:w-24 md:h-24 object-cover group-hover:opacity-80 transition-opacity" />
                </Link>
                <div className="flex-1">
                  <Link href={`/products/${item.productId}`} className="font-bold text-white hover:text-primary transition-colors line-clamp-2 mb-1">
                    {item.productName}
                  </Link>
                  <div className="font-display font-bold text-muted-foreground">${item.price.toFixed(2)}</div>
                </div>
              </div>

              <div className="col-span-3 flex items-center justify-center w-full md:w-auto mt-4 md:mt-0">
                <div className="flex items-center border border-white/10 bg-black/50 h-10 w-32">
                  <button
                    onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                    disabled={item.quantity <= 1 || isUpdating}
                    className="w-10 h-full flex items-center justify-center text-muted-foreground hover:text-white disabled:opacity-50 transition-colors"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <div className="flex-1 text-center text-white font-bold font-display text-sm">{item.quantity}</div>
                  <button
                    onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                    disabled={isUpdating}
                    className="w-10 h-full flex items-center justify-center text-muted-foreground hover:text-white disabled:opacity-50 transition-colors"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <div className="col-span-2 flex items-center justify-between md:justify-end w-full md:w-auto mt-4 md:mt-0">
                <span className="md:hidden text-muted-foreground font-bold uppercase tracking-wider text-xs">Total:</span>
                <span className="font-display font-bold text-white text-lg">${item.subtotal.toFixed(2)}</span>
              </div>

              <div className="col-span-1 flex justify-end w-full md:w-auto mt-4 md:mt-0">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemove(item.id)}
                  disabled={isRemoving}
                  className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-5 w-5" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white/5 border border-white/10 p-6 sticky top-24">
            <h2 className="font-display font-bold text-xl text-white uppercase tracking-tight mb-6 pb-4 border-b border-white/10">Order Summary</h2>

            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal ({cart.totalItems} items)</span>
                <span className="font-display text-white">${cart.totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span className="text-white uppercase font-bold text-xs tracking-widest">Confirmed after order</span>
              </div>
            </div>

            <div className="flex justify-between items-end pt-6 border-t border-white/10 mb-6">
              <span className="font-bold text-white uppercase tracking-wider">Total</span>
              <span className="font-display font-black text-3xl text-primary">${cart.totalPrice.toFixed(2)}</span>
            </div>

            {/* M-Pesa badge */}
            <div className="flex items-center gap-2 bg-green-500/5 border border-green-500/20 px-3 py-2 mb-4">
              <Smartphone className="h-4 w-4 text-green-500 shrink-0" />
              <span className="text-green-400 text-xs font-bold uppercase tracking-wider">Pay via M-Pesa STK Push</span>
            </div>

            <Button size="lg" onClick={() => setCheckoutOpen(true)} className="w-full bg-primary hover:bg-primary/90 text-white rounded-none font-bold uppercase tracking-widest h-14 mb-4">
              Proceed to Checkout
            </Button>

            <div className="flex items-center justify-center gap-2 text-muted-foreground text-xs uppercase tracking-wider mt-4">
              <ShieldCheck className="h-4 w-4 text-green-500" /> Secure Checkout
            </div>
          </div>
        </div>
      </div>

      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent className="bg-background border-white/10 text-white rounded-none sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display font-black text-3xl uppercase tracking-tight">Checkout</DialogTitle>
            <DialogDescription>
              Fill in your details. Payment will be requested via M-Pesa STK Push to your phone.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCheckout} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="customerName">Full Name</Label>
              <Input id="customerName" required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} className="bg-black/50 border-white/10 rounded-none" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="customerEmail">Email</Label>
              <Input id="customerEmail" type="email" required value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })} className="bg-black/50 border-white/10 rounded-none" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="customerPhone">M-Pesa Phone Number</Label>
              <div className="relative">
                <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500" />
                <Input
                  id="customerPhone"
                  required
                  placeholder="07XXXXXXXX or 2547XXXXXXXX"
                  value={form.customerPhone}
                  onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                  className="bg-black/50 border-white/10 rounded-none pl-10"
                />
              </div>
              <p className="text-xs text-muted-foreground">You'll receive an M-Pesa PIN prompt on this number after placing your order.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="vehicle">Vehicle <span className="text-muted-foreground font-normal">(optional)</span></Label>
              <Input id="vehicle" placeholder="2019 Mustang GT" value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })} className="bg-black/50 border-white/10 rounded-none" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Shipping Address <span className="text-muted-foreground font-normal">(optional)</span></Label>
              <Input id="address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="bg-black/50 border-white/10 rounded-none" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="notes">Order Notes <span className="text-muted-foreground font-normal">(optional)</span></Label>
              <Textarea id="notes" placeholder="Tell us about fitment, service needs, or garage location." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="bg-black/50 border-white/10 rounded-none min-h-20" />
            </div>
            <div className="md:col-span-2 bg-green-500/5 border border-green-500/20 p-3 flex items-start gap-3">
              <Smartphone className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
              <div className="text-xs text-green-300">
                <p className="font-bold mb-1 uppercase tracking-wider">M-Pesa STK Push</p>
                <p>After placing your order, you'll receive a payment prompt on your phone. Enter your M-Pesa PIN to complete the transaction. Total: <strong>${cart?.totalPrice.toFixed(2)} (KES {Math.ceil(cart?.totalPrice ?? 0).toLocaleString()})</strong></p>
              </div>
            </div>
            <div className="md:col-span-2 flex flex-col sm:flex-row gap-3 items-center justify-between pt-4 border-t border-white/10">
              <p className="text-xs text-muted-foreground">Need help? <a href="mailto:fiercerevhub@gmail.com" className="text-primary hover:underline">fiercerevhub@gmail.com</a></p>
              <Button type="submit" disabled={isCheckingOut} className="bg-primary hover:bg-primary/90 text-white rounded-none font-bold uppercase tracking-widest h-12 px-8">
                {isCheckingOut ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Placing Order…</> : "Place Order & Pay via M-Pesa"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
