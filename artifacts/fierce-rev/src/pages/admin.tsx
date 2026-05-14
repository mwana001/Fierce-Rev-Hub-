import { useState, useEffect, useCallback } from "react";
import { Link } from "wouter";
import { Shield, CheckCircle2, XCircle, Trash2, RefreshCw, ChevronDown, ChevronUp, Mail, Phone, Globe, MapPin, Package, Clock, Award, Building2, ArrowLeft, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface Supplier {
  id: number;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  website: string;
  country: string;
  city: string;
  categories: string;
  productTypes: string;
  minOrderValue: string;
  leadTime: string;
  certifications: string;
  notes: string;
  status: string;
  approved: boolean;
  createdAt: string;
}

function statusBadge(status: string) {
  if (status === "approved") return <Badge className="bg-green-500/20 text-green-400 border-green-500/30 rounded-none uppercase tracking-widest text-[10px]">Approved</Badge>;
  if (status === "rejected") return <Badge className="bg-red-500/20 text-red-400 border-red-500/30 rounded-none uppercase tracking-widest text-[10px]">Rejected</Badge>;
  return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 rounded-none uppercase tracking-widest text-[10px]">Pending</Badge>;
}

function SupplierRow({ supplier, adminKey, onRefresh }: { supplier: Supplier; adminKey: string; onRefresh: () => void }) {
  const { toast } = useToast();
  const [expanded, setExpanded] = useState(false);

  const action = async (endpoint: string, method = "PATCH") => {
    const res = await fetch(`${BASE}/api/admin/suppliers/${supplier.id}/${endpoint}`, {
      method,
      headers: { "x-admin-key": adminKey },
    });
    if (!res.ok) { toast({ title: "Action failed", variant: "destructive" }); return; }
    onRefresh();
    toast({ title: endpoint === "approve" ? "Supplier approved" : endpoint === "reject" ? "Supplier rejected" : "Supplier removed" });
  };

  return (
    <div className="border border-white/10 bg-white/5">
      <div
        className="flex flex-wrap items-center gap-3 p-4 cursor-pointer hover:bg-white/[0.04] transition-colors"
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-display font-bold text-white">{supplier.companyName}</span>
            {statusBadge(supplier.status)}
          </div>
          <div className="text-sm text-muted-foreground mt-0.5">{supplier.contactName} · {supplier.email}</div>
        </div>
        <div className="text-xs text-muted-foreground hidden sm:block">{supplier.categories || "—"}</div>
        <div className="text-xs text-muted-foreground">{new Date(supplier.createdAt).toLocaleDateString()}</div>
        {expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
      </div>

      {expanded && (
        <div className="border-t border-white/10 p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            {supplier.phone && (
              <div className="flex items-start gap-2">
                <Phone className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div><div className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Phone</div><div className="text-white">{supplier.phone}</div></div>
              </div>
            )}
            {supplier.website && (
              <div className="flex items-start gap-2">
                <Globe className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div><div className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Website</div><a href={supplier.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline break-all">{supplier.website}</a></div>
              </div>
            )}
            {(supplier.country || supplier.city) && (
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div><div className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Location</div><div className="text-white">{[supplier.city, supplier.country].filter(Boolean).join(", ")}</div></div>
              </div>
            )}
            {supplier.productTypes && (
              <div className="flex items-start gap-2">
                <Package className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div><div className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Product Types</div><div className="text-white">{supplier.productTypes}</div></div>
              </div>
            )}
            {supplier.minOrderValue && (
              <div className="flex items-start gap-2">
                <Building2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div><div className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Min Order</div><div className="text-white">{supplier.minOrderValue}</div></div>
              </div>
            )}
            {supplier.leadTime && (
              <div className="flex items-start gap-2">
                <Clock className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div><div className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Lead Time</div><div className="text-white">{supplier.leadTime}</div></div>
              </div>
            )}
            {supplier.certifications && (
              <div className="flex items-start gap-2 sm:col-span-2">
                <Award className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div><div className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Certifications</div><div className="text-white">{supplier.certifications}</div></div>
              </div>
            )}
            {supplier.notes && (
              <div className="flex items-start gap-2 sm:col-span-2 lg:col-span-3">
                <Mail className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div><div className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">Notes</div><div className="text-muted-foreground">{supplier.notes}</div></div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-white/10">
            {supplier.status !== "approved" && (
              <Button size="sm" onClick={() => action("approve")} className="bg-green-600 hover:bg-green-700 text-white rounded-none font-bold uppercase tracking-wider h-9 px-4 text-xs">
                <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" /> Approve
              </Button>
            )}
            {supplier.status !== "rejected" && (
              <Button size="sm" onClick={() => action("reject")} className="bg-yellow-600/80 hover:bg-yellow-600 text-white rounded-none font-bold uppercase tracking-wider h-9 px-4 text-xs">
                <XCircle className="h-3.5 w-3.5 mr-1.5" /> Reject
              </Button>
            )}
            <a href={`mailto:${supplier.email}?subject=Re: Fierce Rev Supplier Application`}>
              <Button size="sm" variant="outline" className="rounded-none border-white/20 font-bold uppercase tracking-wider h-9 px-4 text-xs">
                <Mail className="h-3.5 w-3.5 mr-1.5" /> Email
              </Button>
            </a>
            <Button size="sm" variant="ghost" onClick={() => action("", "DELETE")} className="text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-none h-9 px-4 text-xs font-bold uppercase tracking-wider ml-auto">
              <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Delete
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Admin() {
  const { toast } = useToast();
  const [adminKey, setAdminKey] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const fetchSuppliers = useCallback(async (key: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE}/api/admin/suppliers`, {
        headers: { "x-admin-key": key },
      });
      if (res.status === 401) { toast({ title: "Invalid admin key", variant: "destructive" }); setAuthenticated(false); setLoading(false); return; }
      const data = await res.json();
      setSuppliers(data);
      setAuthenticated(true);
    } catch {
      toast({ title: "Failed to load suppliers", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    fetchSuppliers(adminKey);
  };

  useEffect(() => {
    if (authenticated) {
      const interval = setInterval(() => fetchSuppliers(adminKey), 30000);
      return () => clearInterval(interval);
    }
  }, [authenticated, adminKey, fetchSuppliers]);

  const filtered = suppliers.filter((s) => {
    const matchesSearch =
      !search ||
      s.companyName.toLowerCase().includes(search.toLowerCase()) ||
      s.contactName.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.categories.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === "all" || s.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const counts = {
    all: suppliers.length,
    pending: suppliers.filter((s) => s.status === "pending").length,
    approved: suppliers.filter((s) => s.status === "approved").length,
    rejected: suppliers.filter((s) => s.status === "rejected").length,
  };

  if (!authenticated) {
    return (
      <div className="container mx-auto px-4 py-24 max-w-sm text-center">
        <div className="w-20 h-20 bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-8">
          <Shield className="h-10 w-10 text-primary" />
        </div>
        <h1 className="text-3xl font-display font-black text-white uppercase tracking-tight mb-2">Admin Access</h1>
        <p className="text-muted-foreground mb-8 text-sm">Enter your admin key to manage supplier applications.</p>
        <form onSubmit={handleLogin} className="flex flex-col gap-3">
          <Input
            type="password"
            placeholder="Admin key"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            className="bg-black/50 border-white/10 rounded-none text-center"
            autoFocus
          />
          <Button type="submit" className="bg-primary hover:bg-primary/90 text-white rounded-none font-bold uppercase tracking-widest h-12">
            Enter
          </Button>
        </form>
        <div className="mt-6">
          <Link href="/" className="text-muted-foreground hover:text-white text-xs uppercase tracking-widest transition-colors">
            ← Back to Store
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <div className="flex items-center justify-between mb-8 gap-4">
        <div>
          <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-white transition-colors text-sm uppercase tracking-widest font-bold mb-3">
            <ArrowLeft className="h-4 w-4 mr-2" /> Store
          </Link>
          <h1 className="text-3xl md:text-4xl font-display font-black text-white uppercase tracking-tight">Supplier Admin</h1>
        </div>
        <Button onClick={() => fetchSuppliers(adminKey)} disabled={loading} variant="outline" className="rounded-none border-white/20 font-bold uppercase tracking-widest h-10 px-4 text-xs shrink-0">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {(["all", "pending", "approved", "rejected"] as const).map((key) => (
          <button key={key} onClick={() => setFilterStatus(key)} className={`p-4 border text-left transition-all ${filterStatus === key ? "border-primary bg-primary/10" : "border-white/10 bg-white/5 hover:border-white/20"}`}>
            <div className="text-3xl font-display font-black text-white">{counts[key]}</div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground mt-1 capitalize">{key}</div>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by company, contact, email or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-black/50 border-white/10 rounded-none"
          />
        </div>
      </div>

      {/* Supplier list */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Package className="h-12 w-12 mx-auto mb-4 opacity-30" />
          <p className="uppercase tracking-widest text-sm">{suppliers.length === 0 ? "No supplier applications yet" : "No suppliers match your filter"}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((supplier) => (
            <SupplierRow key={supplier.id} supplier={supplier} adminKey={adminKey} onRefresh={() => fetchSuppliers(adminKey)} />
          ))}
        </div>
      )}
    </div>
  );
}
