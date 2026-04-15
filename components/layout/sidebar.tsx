"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  BrainCircuit,
  LayoutDashboard,
  Menu,
  Package,
  Receipt,
  ShoppingCart,
  TrendingUp,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
};

const posNav: NavItem[] = [
  {
    label: "Produk",
    href: "/products",
    icon: <Package className="h-5 w-5" />,
  },
  {
    label: "Transaksi",
    href: "/transactions",
    icon: <ShoppingCart className="h-5 w-5" />,
  },
  {
    label: "Pengeluaran",
    href: "/expenses",
    icon: <Receipt className="h-5 w-5" />,
  },
  {
    label: "Jurnal SAK",
    href: "/journal",
    icon: <BrainCircuit className="h-5 w-5" />,
  },
];

const dashboardNav: NavItem[] = [
  {
    label: "Dashboard",
    href: "/overview",
    icon: <LayoutDashboard className="h-5 w-5" />,
  },
  {
    label: "Virtual CFO",
    href: "/virtual-cfo",
    icon: <BarChart3 className="h-5 w-5" />,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="fixed left-3 top-3 z-50 md:hidden"
        onClick={() => setMobileOpen((open) => !open)}
        id="sidebar-toggle"
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Tutup sidebar"
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r bg-card transition-transform duration-300 md:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center gap-2 border-b px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <TrendingUp className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold tracking-tight">PakarSakumu</span>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Point of Sale
          </p>
          {posNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all hover:bg-accent",
                isActive(item.href)
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}

          <div className="my-4 border-t" />

          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Analisis Keuangan
          </p>
          {dashboardNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all hover:bg-accent",
                isActive(item.href)
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="border-t p-4">
          <p className="text-center text-xs text-muted-foreground">
            PakarSakumu v1.0
          </p>
        </div>
      </aside>
    </>
  );
}
