import { Link, NavLink } from "react-router";
import {
  Box,
  Boxes,
  ChartColumn,
  FolderTree,
  LayoutGrid,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Store,
  Truck,
  Users,
} from "lucide-react";
import { useInventory } from "@/features/inventory/query/useInventory";
import type { NavItem } from "@/types/navigation";

const navItems: NavItem[] = [
  { label: "Overview", to: "/dashboard", icon: LayoutGrid },
  { label: "Products", to: "/products", icon: Box },
  { label: "Categories", to: "/categories", icon: FolderTree },
  { label: "Inventory", to: "/inventory", icon: Boxes },
  { label: "Sales Orders", to: "/sales-orders", icon: ShoppingBag },
  { label: "Purchases", to: "/purchases", icon: ShoppingCart },
  { label: "Suppliers", to: "/suppliers", icon: Truck },
  { label: "Customers", to: "/customers", icon: Users },
  { label: "Reports", to: "/reports", icon: ChartColumn },
  { label: "Settings", to: "/settings", icon: Settings },
];

function AppSidebar() {
  const { data: inventoryItems = [] } = useInventory();

  const lowStockCount = inventoryItems.filter((item) => {
    if (!item.is_active || item.products?.is_active === false) return false;
    const inv = Array.isArray(item.inventory)
      ? item.inventory[0]
      : item.inventory;
    const quantity = inv?.quantity ?? 0;
    const threshold = inv?.low_stock_threshold ?? 5;
    return quantity > 0 && quantity <= threshold;
  }).length;
  return (
    <aside className="flex h-full w-full flex-col bg-white px-3 py-5">
      <Link to="/dashboard" className="mb-5 flex items-center gap-2.5 px-1">
        <div className="flex size-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
          <Boxes className="size-5" strokeWidth={1.9} />
        </div>
        <span className="text-[22px] font-bold tracking-tight text-slate-900">
          Vendra
        </span>
      </Link>

      <div className="mb-6 flex items-center ps-3 gap-3 rounded-xl border border-slate-200 bg-white p-2.5">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <Store className="size-[18px]" strokeWidth={1.85} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold leading-tight text-slate-900">
            Ahmed Store
          </p>
        </div>
      </div>

      <p className="mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        Main Menu
      </p>

      <nav className="flex flex-col gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const badge = item.to === "/inventory" ? lowStockCount : item.badge;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${isActive
                  ? "bg-indigo-50 font-semibold text-indigo-600"
                  : "font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`size-[18px] shrink-0 ${isActive ? "text-indigo-600" : "text-slate-500"
                      }`}
                    strokeWidth={isActive ? 2 : 1.75}
                  />
                  <span>{item.label}</span>
                  {badge !== undefined && badge > 0 && (
                    <span
                      className={`ml-auto inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-md px-1.5 text-xs font-semibold tabular-nums ${isActive
                        ? "bg-indigo-600 text-white"
                        : "bg-indigo-100/80 text-indigo-600"
                        }`}
                    >
                      {badge > 999 ? "999+" : badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}

export default AppSidebar;
