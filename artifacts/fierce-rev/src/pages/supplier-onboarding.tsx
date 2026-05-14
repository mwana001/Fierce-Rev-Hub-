import { useState } from "react";
import { Link } from "wouter";
import { Truck, CheckCircle2, ArrowLeft, Building2, User, Mail, Phone, Globe, MapPin, Package, Clock, Award, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

const CATEGORIES = [
  "Car Accessories",
  "Interior Mods",
  "Exterior Mods",
  "Performance Gear",
  "Services",
  "B2B Garage Supply",
];

export default function SupplierOnboarding() {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [form, setForm] = useState({
    companyName: "",
    contactName: "",
    email: "",
    phone: "",
    website: "",
    country: "",
    city: "",
    productTypes: "",
    minOrderValue: "",
    leadTime: "",
    certifications: "",
    notes: "",
  });

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCategories.length === 0) {
      toast({ title: "Select at least one category", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/suppliers`.replace("//", "/"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, categories: selectedCategories.join(", ") }),
      });
      if (!res.ok) throw new Error("Server error");
      setSubmitted(true);
      toast({ title: "Application submitted!", description: "We'll review and follow up within 3–5 business days." });
    } catch {
      toast({ title: "Submission failed", description: "Please email fiercerevhub@gmail.com directly.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="container mx-auto px-4 py-24 max-w-2xl text-center">
        <div className="w-24 h-24 bg-green-500/10 border border-green-500/30 flex items-center justify-center mx-auto mb-8">
          <CheckCircle2 className="h-12 w-12 text-green-500" />
        </div>
        <h1 className="text-4xl font-display font-black text-white uppercase tracking-tight mb-4">Application Received</h1>
        <p className="text-muted-foreground mb-6">Your supplier application is under review. Our team will reach out within 3–5 business days at the email you provided.</p>
        <p className="text-muted-foreground text-sm mb-8">Questions? Email <a href="mailto:fiercerevhub@gmail.com" className="text-primary hover:underline">fiercerevhub@gmail.com</a></p>
        <Link href="/">
          <Button className="bg-primary hover:bg-primary/90 text-white rounded-none font-bold uppercase tracking-widest h-12 px-8">Back to Home</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-white transition-colors mb-8 text-sm uppercase tracking-widest font-bold">
        <ArrowLeft className="h-4 w-4 mr-2" /> Back to Store
      </Link>

      <div className="mb-12">
        <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 px-3 py-1 text-primary text-xs font-bold uppercase tracking-widest mb-6">
          <Truck className="h-4 w-4" /> Become a Supplier
        </div>
        <h1 className="text-4xl md:text-6xl font-display font-black text-white uppercase tracking-tight mb-4">Supplier Onboarding</h1>
        <p className="text-muted-foreground text-lg max-w-2xl">Partner with Fierce Rev to supply automotive parts, accessories, performance gear, or services to our growing customer base. Fill in your details and we'll be in touch.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="space-y-10">
          {/* Company Info */}
          <section className="bg-white/5 border border-white/10 p-6">
            <h2 className="font-display font-black text-xl text-white uppercase tracking-tight mb-6 flex items-center gap-3">
              <Building2 className="h-5 w-5 text-primary" /> Company Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name <span className="text-primary">*</span></Label>
                <Input id="companyName" required value={form.companyName} onChange={set("companyName")} className="bg-black/50 border-white/10 rounded-none" placeholder="Acme Auto Parts Ltd." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="website" className="flex items-center gap-1"><Globe className="h-3.5 w-3.5" /> Website</Label>
                <Input id="website" value={form.website} onChange={set("website")} className="bg-black/50 border-white/10 rounded-none" placeholder="https://example.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country" className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Country <span className="text-primary">*</span></Label>
                <Input id="country" required value={form.country} onChange={set("country")} className="bg-black/50 border-white/10 rounded-none" placeholder="United States" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city" className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> City</Label>
                <Input id="city" value={form.city} onChange={set("city")} className="bg-black/50 border-white/10 rounded-none" placeholder="Los Angeles" />
              </div>
            </div>
          </section>

          {/* Contact Info */}
          <section className="bg-white/5 border border-white/10 p-6">
            <h2 className="font-display font-black text-xl text-white uppercase tracking-tight mb-6 flex items-center gap-3">
              <User className="h-5 w-5 text-primary" /> Contact Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="contactName">Contact Name <span className="text-primary">*</span></Label>
                <Input id="contactName" required value={form.contactName} onChange={set("contactName")} className="bg-black/50 border-white/10 rounded-none" placeholder="Jane Smith" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> Business Email <span className="text-primary">*</span></Label>
                <Input id="email" type="email" required value={form.email} onChange={set("email")} className="bg-black/50 border-white/10 rounded-none" placeholder="sales@company.com" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="phone" className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> Phone</Label>
                <Input id="phone" value={form.phone} onChange={set("phone")} className="bg-black/50 border-white/10 rounded-none" placeholder="+1 (555) 000-0000" />
              </div>
            </div>
          </section>

          {/* Product Categories */}
          <section className="bg-white/5 border border-white/10 p-6">
            <h2 className="font-display font-black text-xl text-white uppercase tracking-tight mb-2 flex items-center gap-3">
              <Package className="h-5 w-5 text-primary" /> Product Categories
            </h2>
            <p className="text-muted-foreground text-sm mb-6">Select all categories you can supply to Fierce Rev.</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {CATEGORIES.map((cat) => {
                const active = selectedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`px-4 py-3 text-sm font-bold uppercase tracking-wider border transition-all text-left ${
                      active
                        ? "bg-primary/20 border-primary text-white"
                        : "bg-black/30 border-white/10 text-muted-foreground hover:border-white/30 hover:text-white"
                    }`}
                  >
                    {active && <span className="text-primary mr-1">✓</span>}
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="space-y-2">
                <Label htmlFor="productTypes">Product Types / Brands</Label>
                <Input id="productTypes" value={form.productTypes} onChange={set("productTypes")} className="bg-black/50 border-white/10 rounded-none" placeholder="e.g. Cold air intakes, brake kits, exhausts" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="certifications" className="flex items-center gap-1"><Award className="h-3.5 w-3.5" /> Certifications / Standards</Label>
                <Input id="certifications" value={form.certifications} onChange={set("certifications")} className="bg-black/50 border-white/10 rounded-none" placeholder="ISO 9001, IATF 16949, SAE..." />
              </div>
            </div>
          </section>

          {/* Terms */}
          <section className="bg-white/5 border border-white/10 p-6">
            <h2 className="font-display font-black text-xl text-white uppercase tracking-tight mb-6 flex items-center gap-3">
              <Clock className="h-5 w-5 text-primary" /> Supply Terms
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="minOrderValue">Minimum Order Value</Label>
                <Input id="minOrderValue" value={form.minOrderValue} onChange={set("minOrderValue")} className="bg-black/50 border-white/10 rounded-none" placeholder="e.g. $500, No minimum" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="leadTime">Typical Lead Time</Label>
                <Input id="leadTime" value={form.leadTime} onChange={set("leadTime")} className="bg-black/50 border-white/10 rounded-none" placeholder="e.g. 5–7 business days" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="notes" className="flex items-center gap-1"><FileText className="h-3.5 w-3.5" /> Additional Notes</Label>
                <Textarea id="notes" value={form.notes} onChange={set("notes")} className="bg-black/50 border-white/10 rounded-none min-h-28" placeholder="Anything else you'd like Fierce Rev to know — drop sizes, exclusivity, bulk pricing, regional coverage, etc." />
              </div>
            </div>
          </section>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-white/10">
            <p className="text-xs text-muted-foreground">Questions first? Email <a href="mailto:fiercerevhub@gmail.com" className="text-primary hover:underline">fiercerevhub@gmail.com</a></p>
            <Button type="submit" disabled={loading} size="lg" className="bg-primary hover:bg-primary/90 text-white rounded-none font-bold uppercase tracking-widest h-14 px-10">
              {loading ? "Submitting..." : "Submit Application"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
