import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Boxes,
  CalendarDays,
  Check,
  ChevronRight,
  Coffee,
  DollarSign,
  Download,
  FileBarChart,
  Home,
  LogOut,
  Menu,
  MessageCircle,
  PackagePlus,
  Plus,
  ReceiptText,
  Search,
  Settings,
  ShieldCheck,
  ShoppingCart,
  TrendingUp,
  Users,
  WalletCards,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import clsx from "clsx";

type Role = "Owner" | "Kasir" | "Admin Operasional" | "Gudang / Stok" | "Purchasing";
type Route =
  | "login"
  | "dashboard"
  | "sales"
  | "expenses"
  | "stock"
  | "purchases"
  | "reports"
  | "whatsapp"
  | "users"
  | "settings";
type StockStatus = "Aman" | "Menipis" | "Kritis";

type Sale = {
  id: string;
  date: string;
  time: string;
  item: string;
  category: string;
  qty: number;
  price: number;
  discount: number;
  payment: string;
  channel: string;
  cashier: string;
  note: string;
};

type Expense = {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
  payment: string;
  paidBy: string;
  receipt: string;
  note: string;
  status: string;
};

type StockItem = {
  id: string;
  name: string;
  category: string;
  unit: string;
  current: number;
  minimum: number;
  updatedAt: string;
  updatedBy: string;
};

type Purchase = {
  id: string;
  date: string;
  item: string;
  supplier: string;
  category: string;
  qty: number;
  unit: string;
  price: number;
  payment: string;
  status: string;
  createdBy: string;
  note: string;
};

type CafeUser = {
  id: string;
  name: string;
  email: string;
  division: string;
  role: Role;
  status: "Aktif" | "Nonaktif";
  lastLogin: string;
};

type WhatsAppLog = {
  id: string;
  time: string;
  template: string;
  recipient: string;
  message: string;
  status: string;
};

type Toast = { id: string; message: string };

type AppData = {
  sales: Sale[];
  expenses: Expense[];
  stock: StockItem[];
  purchases: Purchase[];
  users: CafeUser[];
  whatsAppLogs: WhatsAppLog[];
};

const routes: { route: Route; label: string; icon: typeof Home }[] = [
  { route: "dashboard", label: "Dashboard", icon: Home },
  { route: "sales", label: "Penjualan", icon: ReceiptText },
  { route: "expenses", label: "Pengeluaran", icon: WalletCards },
  { route: "stock", label: "Stok", icon: Boxes },
  { route: "purchases", label: "Pembelian", icon: PackagePlus },
  { route: "reports", label: "Laporan", icon: FileBarChart },
  { route: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { route: "users", label: "User & Divisi", icon: Users },
  { route: "settings", label: "Pengaturan", icon: Settings },
];

const permissions: Record<Role, Route[]> = {
  Owner: ["dashboard", "sales", "expenses", "stock", "purchases", "reports", "whatsapp", "users", "settings"],
  Kasir: ["dashboard", "sales"],
  "Admin Operasional": ["dashboard", "expenses", "reports"],
  "Gudang / Stok": ["dashboard", "stock"],
  Purchasing: ["dashboard", "purchases", "stock"],
};

const routeNames = routes.map((item) => item.route);

const menuItems = [
  "Kopi Susu Gula Aren",
  "Americano",
  "Cafe Latte",
  "Cappuccino",
  "Matcha Latte",
  "Chocolate",
  "Croissant",
  "French Fries",
  "Rice Bowl Chicken",
  "Mineral Water",
];
const menuCategories = ["Coffee", "Non Coffee", "Snack", "Meals", "Beverage"];
const expenseCategories = ["Bahan baku", "Gaji / upah", "Listrik & air", "Internet", "Maintenance", "Transportasi", "Packaging", "Marketing", "Operasional lain"];
const stockCategories = ["Bahan utama", "Susu & dairy", "Syrup", "Powder", "Packaging", "Perlengkapan", "Makanan"];
const suppliers = ["Supplier Kopi Nusantara", "Toko Bahan Kue Sentosa", "Fresh Milk Distributor", "Packaging Mart", "Pasar Induk Supplier"];
const units = ["gram", "kg", "liter", "ml", "pcs", "pack", "botol"];
const payments = ["Cash", "QRIS", "Transfer", "E-Wallet"];
const channels = ["Dine In", "Take Away", "Online Order"];

const today = "2026-05-07";
const dataVersion = "client-presentation-v2";

const initialData: AppData = {
  sales: [
    ["2026-05-01", "08:15", "Kopi Susu Gula Aren", "Coffee", 18, 28000, 0, "QRIS", "Dine In", "Sinta Kasir"],
    ["2026-05-01", "11:10", "Croissant", "Snack", 12, 22000, 0, "Cash", "Take Away", "Rian Kasir"],
    ["2026-05-02", "09:20", "Cafe Latte", "Coffee", 24, 32000, 20000, "E-Wallet", "Dine In", "Sinta Kasir"],
    ["2026-05-02", "19:05", "Rice Bowl Chicken", "Meals", 16, 45000, 0, "QRIS", "Online Order", "Rian Kasir"],
    ["2026-05-03", "10:35", "Americano", "Coffee", 21, 24000, 0, "Cash", "Dine In", "Sinta Kasir"],
    ["2026-05-03", "15:10", "Matcha Latte", "Non Coffee", 19, 33000, 15000, "QRIS", "Take Away", "Rian Kasir"],
    ["2026-05-04", "12:05", "Chocolate", "Non Coffee", 17, 30000, 0, "E-Wallet", "Dine In", "Sinta Kasir"],
    ["2026-05-04", "18:40", "French Fries", "Snack", 23, 26000, 0, "QRIS", "Online Order", "Rian Kasir"],
    ["2026-05-05", "08:55", "Cappuccino", "Coffee", 20, 33000, 0, "Transfer", "Dine In", "Sinta Kasir"],
    ["2026-05-05", "14:30", "Mineral Water", "Beverage", 35, 8000, 0, "Cash", "Take Away", "Rian Kasir"],
    ["2026-05-06", "10:00", "Kopi Susu Gula Aren", "Coffee", 42, 28000, 30000, "QRIS", "Dine In", "Sinta Kasir"],
    ["2026-05-06", "17:45", "Rice Bowl Chicken", "Meals", 22, 45000, 0, "E-Wallet", "Online Order", "Rian Kasir"],
    ["2026-05-07", "09:05", "Kopi Susu Gula Aren", "Coffee", 34, 28000, 0, "QRIS", "Dine In", "Sinta Kasir"],
    ["2026-05-07", "12:20", "Cafe Latte", "Coffee", 26, 32000, 10000, "E-Wallet", "Take Away", "Rian Kasir"],
    ["2026-05-07", "13:15", "Croissant", "Snack", 18, 22000, 0, "Cash", "Dine In", "Sinta Kasir"],
    ["2026-05-07", "18:05", "Rice Bowl Chicken", "Meals", 28, 45000, 0, "QRIS", "Online Order", "Rian Kasir"],
  ].map((s, i) => ({
    id: `S-${i + 1}`,
    date: s[0] as string,
    time: s[1] as string,
    item: s[2] as string,
    category: s[3] as string,
    qty: s[4] as number,
    price: s[5] as number,
    discount: s[6] as number,
    payment: s[7] as string,
    channel: s[8] as string,
    cashier: s[9] as string,
    note: "Data demo transaksi cafe",
  })),
  expenses: [
    ["2026-05-01", "Bahan baku", "Belanja gula aren dan susu", 870000, "Transfer", "Dimas Admin", "Disetujui"],
    ["2026-05-02", "Packaging", "Cup 16 oz dan lid", 650000, "QRIS", "Dimas Admin", "Disetujui"],
    ["2026-05-03", "Listrik & air", "Tagihan utilitas awal bulan", 1250000, "Transfer", "Raka Owner", "Disetujui"],
    ["2026-05-04", "Marketing", "Iklan Instagram promo weekday", 450000, "Transfer", "Dimas Admin", "Menunggu review"],
    ["2026-05-05", "Transportasi", "Ongkir supplier bahan baku", 175000, "Cash", "Bima Purchasing", "Disetujui"],
    ["2026-05-06", "Maintenance", "Servis grinder dan mesin kasir", 720000, "Transfer", "Dimas Admin", "Draft"],
    ["2026-05-07", "Bahan baku", "Restock susu fresh harian", 725000, "QRIS", "Dimas Admin", "Disetujui"],
    ["2026-05-07", "Operasional lain", "Perlengkapan closing shift", 400000, "Cash", "Sinta Kasir", "Menunggu review"],
  ].map((e, i) => ({
    id: `E-${i + 1}`,
    date: e[0] as string,
    category: e[1] as string,
    description: e[2] as string,
    amount: e[3] as number,
    payment: e[4] as string,
    paidBy: e[5] as string,
    receipt: "nota-demo.jpg",
    note: "Pengeluaran operasional cafe",
    status: e[6] as string,
  })),
  stock: [
    ["Biji Kopi Arabica", "Bahan utama", "kg", 18, 10, "Wulan Gudang"],
    ["Biji Kopi Robusta", "Bahan utama", "kg", 14, 8, "Wulan Gudang"],
    ["Susu Fresh", "Susu & dairy", "liter", 2, 5, "Wulan Gudang"],
    ["Gula Aren", "Bahan utama", "liter", 7, 5, "Wulan Gudang"],
    ["Syrup Vanilla", "Syrup", "botol", 5, 4, "Wulan Gudang"],
    ["Matcha Powder", "Powder", "gram", 1800, 1200, "Wulan Gudang"],
    ["Chocolate Powder", "Powder", "gram", 900, 1000, "Wulan Gudang"],
    ["Cup 16 oz", "Packaging", "pcs", 80, 150, "Wulan Gudang"],
    ["Lid Cup 16 oz", "Packaging", "pcs", 210, 150, "Wulan Gudang"],
    ["Sedotan", "Packaging", "pack", 6, 4, "Wulan Gudang"],
    ["Tissue", "Perlengkapan", "pack", 3, 5, "Wulan Gudang"],
  ].map((s, i) => ({
    id: `ST-${i + 1}`,
    name: s[0] as string,
    category: s[1] as string,
    unit: s[2] as string,
    current: s[3] as number,
    minimum: s[4] as number,
    updatedAt: i < 4 ? "2026-05-07" : "2026-05-06",
    updatedBy: s[5] as string,
  })),
  purchases: [
    ["2026-05-01", "Biji Kopi Arabica", "Supplier Kopi Nusantara", "Bahan utama", 12, "kg", 125000, "Transfer", "Diterima", "Bima Purchasing"],
    ["2026-05-02", "Cup 16 oz", "Packaging Mart", "Packaging", 500, "pcs", 850, "QRIS", "Diterima", "Bima Purchasing"],
    ["2026-05-03", "Susu Fresh", "Fresh Milk Distributor", "Susu & dairy", 40, "liter", 18000, "Transfer", "Diterima", "Bima Purchasing"],
    ["2026-05-05", "Matcha Powder", "Toko Bahan Kue Sentosa", "Powder", 3000, "gram", 350, "Transfer", "Dibeli", "Bima Purchasing"],
    ["2026-05-06", "Gula Aren", "Pasar Induk Supplier", "Bahan utama", 20, "liter", 22000, "Cash", "Diajukan", "Bima Purchasing"],
    ["2026-05-07", "Biji Kopi Robusta", "Supplier Kopi Nusantara", "Bahan utama", 8, "kg", 98000, "Transfer", "Diterima", "Bima Purchasing"],
  ].map((p, i) => ({
    id: `P-${i + 1}`,
    date: p[0] as string,
    item: p[1] as string,
    supplier: p[2] as string,
    category: p[3] as string,
    qty: p[4] as number,
    unit: p[5] as string,
    price: p[6] as number,
    payment: p[7] as string,
    status: p[8] as string,
    createdBy: p[9] as string,
    note: "Pembelian untuk kebutuhan operasional",
  })),
  users: [
    { id: "U-1", name: "Raka Owner", email: "raka@cafeflow.id", division: "Manajemen", role: "Owner", status: "Aktif", lastLogin: "Hari ini, 08:12" },
    { id: "U-2", name: "Sinta Kasir", email: "sinta@cafeflow.id", division: "Kasir", role: "Kasir", status: "Aktif", lastLogin: "Hari ini, 13:20" },
    { id: "U-3", name: "Dimas Admin", email: "dimas@cafeflow.id", division: "Operasional", role: "Admin Operasional", status: "Aktif", lastLogin: "Kemarin, 17:44" },
    { id: "U-4", name: "Wulan Gudang", email: "wulan@cafeflow.id", division: "Gudang", role: "Gudang / Stok", status: "Aktif", lastLogin: "Hari ini, 09:01" },
    { id: "U-5", name: "Bima Purchasing", email: "bima@cafeflow.id", division: "Purchasing", role: "Purchasing", status: "Nonaktif", lastLogin: "06 Mei 2026" },
  ],
  whatsAppLogs: [
    {
      id: "W-1",
      time: "2026-05-07 08:00",
      template: "Laporan harian",
      recipient: "Owner",
      status: "Terkirim",
      message: "Rekap Harian CafeFlow: omzet Rp 3.430.000, pengeluaran Rp 1.125.000, estimasi laba Rp 2.305.000, stok kritis 4 item.",
    },
    {
      id: "W-2",
      time: "2026-05-07 10:10",
      template: "Stok menipis",
      recipient: "Gudang",
      status: "Simulasi",
      message: "Susu Fresh tersisa 2 liter. Mohon segera lakukan restock.",
    },
  ],
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
const formatDate = (value: string) =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${value}T00:00:00`));
const formatDateTime = (value: string) => {
  const [date, time] = value.split(" ");
  return `${formatDate(date)}${time ? `, ${time}` : ""}`;
};
const saleTotal = (sale: Sale) => sale.qty * sale.price - sale.discount;
const purchaseTotal = (purchase: Purchase) => purchase.qty * purchase.price;
const stockStatus = (item: StockItem): StockStatus => {
  if (item.current <= item.minimum) return "Kritis";
  if (item.current <= item.minimum * 1.5) return "Menipis";
  return "Aman";
};
const id = (prefix: string) => `${prefix}-${Date.now()}-${Math.round(Math.random() * 999)}`;

function useLocalData() {
  const [data, setData] = useState<AppData>(() => {
    const stored = localStorage.getItem("cafeflow-data");
    if (!stored) return initialData;
    try {
      const parsed = JSON.parse(stored);
      return parsed.version === dataVersion ? parsed.data : initialData;
    } catch {
      return initialData;
    }
  });

  useEffect(() => {
    localStorage.setItem("cafeflow-data", JSON.stringify({ version: dataVersion, data }));
  }, [data]);

  return [data, setData] as const;
}

function App() {
  const [data, setData] = useLocalData();
  const [role, setRole] = useState<Role | null>(() => (localStorage.getItem("cafeflow-role") as Role | null) || null);
  const [route, setRoute] = useState<Route>(() => {
    const path = window.location.pathname.replace("/", "") as Route;
    if (!role) return "login";
    return routeNames.includes(path) ? path : "dashboard";
  });
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = (message: string) => {
    const next = { id: id("T"), message };
    setToasts((items) => [...items, next]);
    window.setTimeout(() => setToasts((items) => items.filter((item) => item.id !== next.id)), 2800);
  };

  const navigate = (next: Route) => {
    if (!role && next !== "login") {
      setRoute("login");
      return;
    }
    if (role && !permissions[role].includes(next) && next !== "login") {
      setRoute(next);
      window.history.replaceState(null, "", `/${next}`);
      return;
    }
    setRoute(next);
    window.history.replaceState(null, "", next === "login" ? "/login" : `/${next}`);
  };

  const login = (nextRole: Role) => {
    setRole(nextRole);
    localStorage.setItem("cafeflow-role", nextRole);
    setRoute("dashboard");
    window.history.replaceState(null, "", "/dashboard");
  };

  const logout = () => {
    setRole(null);
    localStorage.removeItem("cafeflow-role");
    setRoute("login");
    window.history.replaceState(null, "", "/login");
  };

  if (!role || route === "login") {
    return <Login onLogin={login} />;
  }

  const isAllowed = permissions[role].includes(route);
  const activeRoute = isAllowed ? route : route;

  return (
    <>
      <AppLayout role={role} route={activeRoute} navigate={navigate} logout={logout}>
        {!isAllowed && <AccessDenied role={role} navigate={navigate} />}
        {isAllowed && activeRoute === "dashboard" && <Dashboard data={data} navigate={navigate} role={role} />}
        {isAllowed && activeRoute === "sales" && <Sales data={data} setData={setData} toast={toast} />}
        {isAllowed && activeRoute === "expenses" && <Expenses data={data} setData={setData} toast={toast} />}
        {isAllowed && activeRoute === "stock" && <Stock data={data} setData={setData} toast={toast} role={role} />}
        {isAllowed && activeRoute === "purchases" && <Purchases data={data} setData={setData} toast={toast} role={role} />}
        {isAllowed && activeRoute === "reports" && <Reports data={data} toast={toast} />}
        {isAllowed && activeRoute === "whatsapp" && <WhatsApp data={data} setData={setData} toast={toast} />}
        {isAllowed && activeRoute === "users" && <UsersPage data={data} setData={setData} toast={toast} />}
        {isAllowed && activeRoute === "settings" && <SettingsPage toast={toast} />}
      </AppLayout>
      <ToastStack toasts={toasts} />
    </>
  );
}

function Login({ onLogin }: { onLogin: (role: Role) => void }) {
  const [selectedRole, setSelectedRole] = useState<Role>("Owner");
  return (
    <main className="min-h-screen p-4 sm:p-6 lg:p-10">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-6xl items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="hidden lg:block">
          <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-emerald-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-700 shadow-sm">
            <Coffee size={18} /> Cafe Operations & Finance
          </div>
          <h1 className="max-w-3xl text-5xl font-bold leading-tight text-slate-950">
            Pantau operasional cafe, penjualan, stok, dan keuangan dalam satu dashboard.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            Aplikasi operasional dan keuangan cafe berbasis web untuk membantu owner dan tim memantau penjualan,
            pengeluaran, stok, pembelian, dan koordinasi divisi dalam satu sistem sederhana.
          </p>
          <div className="mt-8 grid max-w-2xl grid-cols-3 gap-3">
            {["Omzet harian", "Stok kritis", "Rekap WhatsApp"].map((item) => (
              <div key={item} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                <Check className="mb-3 text-emerald-500" size={20} />
                <p className="text-sm font-semibold text-slate-700">{item}</p>
              </div>
            ))}
          </div>
        </section>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onLogin(selectedRole);
          }}
          className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8"
        >
          <div className="mb-8 flex items-center gap-3">
            <Logo />
            <div>
              <h2 className="text-2xl font-bold text-slate-950">CafeFlow</h2>
              <p className="text-sm text-slate-500">Sistem operasional dan keuangan cafe</p>
            </div>
          </div>
          <Field label="Email">
            <input className="input" defaultValue="demo@cafeflow.id" type="email" />
          </Field>
          <Field label="Password">
            <input className="input" defaultValue="password" type="password" />
          </Field>
          <Field label="Pilih role">
            <select className="input" value={selectedRole} onChange={(event) => setSelectedRole(event.target.value as Role)}>
              {Object.keys(permissions).map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </Field>
          <button className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-5 py-3 font-semibold text-white shadow-lg shadow-emerald-200 transition hover:bg-emerald-600">
            Masuk ke Dashboard <ChevronRight size={18} />
          </button>
          <p className="mt-5 text-center text-xs text-slate-500">Untuk presentasi, login dapat dipilih sesuai divisi.</p>
        </form>
      </div>
    </main>
  );
}

function AppLayout({
  role,
  route,
  navigate,
  logout,
  children,
}: {
  role: Role;
  route: Route;
  navigate: (route: Route) => void;
  logout: () => void;
  children: ReactNode;
}) {
  const allowedRoutes = routes.filter((item) => permissions[role].includes(item.route));
  const pageTitle = routes.find((item) => item.route === route)?.label || "Dashboard";
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[272px_1fr]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[272px] border-r border-slate-200 bg-slate-950 px-4 py-5 text-white lg:block">
        <div className="mb-7 flex items-center gap-3 px-2">
          <Logo />
          <div>
            <p className="text-xl font-bold">CafeFlow</p>
            <p className="text-xs text-slate-400">Cafe management</p>
          </div>
        </div>
        <nav className="space-y-1">
          {allowedRoutes.map((item) => (
            <button
              key={item.route}
              onClick={() => navigate(item.route)}
              className={clsx(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition",
                route === item.route ? "bg-emerald-500 text-white shadow-lg shadow-emerald-950/30" : "text-slate-300 hover:bg-white/10 hover:text-white",
              )}
            >
              <item.icon size={18} /> {item.label}
            </button>
          ))}
        </nav>
        <div className="absolute bottom-5 left-4 right-4 rounded-xl border border-white/10 bg-white/5 p-4">
          <RoleBadge role={role} />
          <p className="mt-3 text-xs leading-5 text-slate-400">Akses menu mengikuti divisi yang sedang digunakan.</p>
          <button onClick={logout} className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold text-white hover:bg-white/15">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>
      <div className="min-w-0 lg:col-start-2">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-600">CafeFlow</p>
              <h1 className="text-xl font-bold text-slate-950 sm:text-2xl">{pageTitle}</h1>
            </div>
            <div className="hidden flex-1 justify-end gap-3 md:flex">
              <div className="flex min-w-64 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500">
                <Search size={17} /> Cari data cafe
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600">
                <CalendarDays size={17} /> 7 Mei 2026
              </div>
              <button className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50" title="Notifikasi">
                <Bell size={19} />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <RoleBadge role={role} compact />
              <button onClick={logout} className="hidden rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 sm:block" title="Logout">
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </header>
        <main className="max-w-full overflow-x-hidden px-3 py-4 pb-24 sm:px-6 lg:px-8 lg:pb-8">{children}</main>
        <MobileNav items={allowedRoutes} current={route} navigate={navigate} />
      </div>
    </div>
  );
}

function MobileNav({ items, current, navigate }: { items: typeof routes; current: Route; navigate: (route: Route) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const primary: Route[] = ["dashboard", "sales", "stock", "reports"];
  const visible = primary.map((route) => items.find((item) => item.route === route)).filter(Boolean) as typeof routes;
  const overflow = items.filter((item) => !visible.some((visibleItem) => visibleItem.route === item.route));
  return (
    <>
      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden" onClick={() => setMenuOpen(false)}>
          <div className="absolute bottom-[76px] left-3 right-3 max-h-[70vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="mb-2 flex items-center justify-between px-2">
              <p className="font-bold text-slate-950">Menu CafeFlow</p>
              <button onClick={() => setMenuOpen(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
              {overflow.map((item) => (
                <button
                  key={item.route}
                  onClick={() => {
                    setMenuOpen(false);
                    navigate(item.route);
                  }}
                  className={clsx(
                    "flex min-h-12 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold",
                    current === item.route ? "bg-emerald-50 text-emerald-700" : "bg-slate-50 text-slate-600",
                  )}
                >
                  <item.icon size={18} /> {item.label}
                </button>
              ))}
              {overflow.length === 0 && (
                <p className="col-span-2 rounded-lg bg-slate-50 p-4 text-sm font-medium text-slate-500">
                  Semua menu untuk role ini sudah tampil di navigasi bawah.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 grid border-t border-slate-200 bg-white px-2 py-2 shadow-[0_-8px_30px_rgba(15,23,42,0.08)] lg:hidden"
        style={{ gridTemplateColumns: `repeat(${Math.min(visible.length + 1, 5)}, minmax(0, 1fr))` }}
      >
        {visible.slice(0, 4).map((item) => (
          <button key={item.route} onClick={() => navigate(item.route)} className={clsx("flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 text-[11px] font-semibold", current === item.route ? "text-emerald-600" : "text-slate-500")}>
            <item.icon size={20} /> {item.label.split(" ")[0]}
          </button>
        ))}
        <button
          onClick={() => setMenuOpen(true)}
          className={clsx("flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 text-[11px] font-semibold", overflow.some((item) => item.route === current) ? "text-emerald-600" : "text-slate-500")}
        >
          <Menu size={20} /> Menu
        </button>
      </nav>
    </>
  );
}

function AccessDenied({ role, navigate }: { role: Role; navigate: (route: Route) => void }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center">
      <section className="w-full rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <ShieldCheck size={28} />
        </div>
        <h2 className="text-2xl font-bold text-slate-950">Akses Ditolak</h2>
        <p className="mt-3 text-sm leading-6 text-slate-500">
          Role <span className="font-semibold text-slate-700">{role}</span> tidak memiliki akses ke halaman ini.
          Silakan kembali ke dashboard atau masuk dengan role yang sesuai.
        </p>
        <button onClick={() => navigate("dashboard")} className="btn-primary mt-6 min-h-11 justify-center">
          Kembali ke Dashboard
        </button>
      </section>
    </div>
  );
}

function Dashboard({ data, navigate, role }: { data: AppData; navigate: (route: Route) => void; role: Role }) {
  const summary = useSummary(data);
  const latestSales = [...data.sales].slice(-5).reverse();
  const latestExpenses = [...data.expenses].slice(-4).reverse();
  const latestPurchases = [...data.purchases].slice(-4).reverse();
  const critical = [...data.stock].sort((a, b) => a.current / a.minimum - b.current / b.minimum).slice(0, 5);
  const actions: { label: string; route: Route; icon: typeof Plus }[] = [
    { label: "Input Penjualan", route: "sales", icon: ReceiptText },
    { label: "Input Pengeluaran", route: "expenses", icon: WalletCards },
    { label: "Update Stok", route: "stock", icon: Boxes },
    { label: "Input Pembelian", route: "purchases", icon: PackagePlus },
    { label: "Kirim Rekap WhatsApp", route: "whatsapp", icon: MessageCircle },
  ];
  const availableActions = actions.filter((action) => permissions[role].includes(action.route));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 md:gap-4 xl:grid-cols-6">
        <StatCard title="Omzet Hari Ini" value={formatCurrency(summary.todaySales)} icon={TrendingUp} tone="green" />
        <StatCard title="Pengeluaran Hari Ini" value={formatCurrency(summary.todayExpenses)} icon={WalletCards} tone="amber" />
        <StatCard title="Estimasi Laba Kotor" value={formatCurrency(summary.todaySales - summary.todayExpenses)} icon={DollarSign} tone="blue" />
        <StatCard title="Sisa Stok Kritis" value={`${summary.criticalStock} item`} icon={AlertTriangle} tone="red" />
        <StatCard title="Pembelian Minggu Ini" value={formatCurrency(summary.weekPurchases)} icon={ShoppingCart} tone="coffee" />
        <StatCard title="Transaksi Hari Ini" value={`${summary.todayTransactions} transaksi`} icon={ReceiptText} tone="slate" />
      </div>
      <div className="grid min-w-0 gap-4 md:gap-6 xl:grid-cols-[1.45fr_0.85fr]">
        <Panel title="Tren Penjualan 7 Hari" action="Omzet harian">
          <ChartBox>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={summary.salesTrend}>
                <defs>
                  <linearGradient id="sales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v) => `${Number(v) / 1000000}jt`} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Area type="monotone" dataKey="total" stroke="#10B981" strokeWidth={3} fill="url(#sales)" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartBox>
        </Panel>
        <Panel title="Breakdown Pengeluaran" action="Bulan berjalan">
          <ChartBox>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={summary.expenseBreakdown} dataKey="total" nameKey="category" innerRadius={52} outerRadius={84} paddingAngle={3}>
                  {summary.expenseBreakdown.map((_, index) => (
                    <Cell key={index} fill={["#10B981", "#F59E0B", "#2563EB", "#92400E", "#EF4444"][index % 5]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </ChartBox>
        </Panel>
      </div>
      <Panel title="Aksi Cepat" action="Aksi utama">
        <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 xl:grid-cols-5">
          {availableActions.map((action) => (
            <button key={action.label} onClick={() => navigate(action.route)} className="flex min-h-14 items-center justify-between rounded-lg border border-slate-200 bg-white p-3 text-left shadow-sm transition hover:border-emerald-300 hover:shadow-md sm:p-4">
              <span className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                <action.icon className="text-emerald-500" size={19} /> {action.label}
              </span>
              <ChevronRight size={17} className="text-slate-400" />
            </button>
          ))}
        </div>
      </Panel>
      <div className="grid min-w-0 gap-4 md:gap-6 xl:grid-cols-3">
        <Panel title="Stok Kritis & Menipis" action="Prioritas gudang">
          <List>
            {critical.map((item) => (
              <Row key={item.id} title={item.name} detail={`${item.current} ${item.unit} tersisa`} right={<StatusBadge status={stockStatus(item)} />} />
            ))}
          </List>
        </Panel>
        <Panel title="Penjualan Terbaru" action="Transaksi kasir">
          <List>{latestSales.map((sale) => <Row key={sale.id} title={sale.item} detail={`${sale.qty} item - ${sale.channel}`} right={formatCurrency(saleTotal(sale))} />)}</List>
        </Panel>
        <Panel title="Preview WhatsApp" action="Simulasi">
          <WhatsAppBubble
            message={`Rekap Harian CafeFlow\nOmzet hari ini: ${formatCurrency(summary.todaySales)}\nPengeluaran: ${formatCurrency(summary.todayExpenses)}\nEstimasi laba: ${formatCurrency(summary.todaySales - summary.todayExpenses)}\nStok kritis: ${summary.criticalStock} item`}
          />
        </Panel>
      </div>
      <div className="grid min-w-0 gap-4 md:gap-6 xl:grid-cols-2">
        <Panel title="Pengeluaran Terbaru" action="Aktivitas admin">
          <DataTable
            headers={["Tanggal", "Kategori", "Nominal", "Status"]}
            rows={latestExpenses.map((expense) => [formatDate(expense.date), expense.category, formatCurrency(expense.amount), <StatusBadge status={expense.status} />])}
          />
        </Panel>
        <Panel title="Pembelian Terbaru" action="Restocking">
          <DataTable
            headers={["Tanggal", "Barang", "Supplier", "Total"]}
            rows={latestPurchases.map((purchase) => [formatDate(purchase.date), purchase.item, purchase.supplier, formatCurrency(purchaseTotal(purchase))])}
          />
        </Panel>
      </div>
      <Panel title="Aktivitas Terbaru" action="Log operasional">
        <div className="grid gap-3 md:grid-cols-4">
          {[
            "Kasir input penjualan Kopi Susu Gula Aren",
            "Gudang update stok Susu Fresh",
            "Purchasing input pembelian Biji Kopi Robusta",
            "Admin input pengeluaran operasional",
          ].map((activity) => (
            <div key={activity} className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm font-medium text-slate-700">{activity}</div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function Sales({ data, setData, toast }: PageProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [payment, setPayment] = useState("Semua");
  const [channel, setChannel] = useState("Semua");
  const [date, setDate] = useState("");
  const filtered = data.sales.filter((sale) =>
    (query ? sale.item.toLowerCase().includes(query.toLowerCase()) : true) &&
    (payment === "Semua" || sale.payment === payment) &&
    (channel === "Semua" || sale.channel === channel) &&
    (!date || sale.date === date),
  );
  const todaySales = data.sales.filter((sale) => sale.date === today);
  const totalToday = todaySales.reduce((sum, sale) => sum + saleTotal(sale), 0);
  const mostPayment = mostCommon(todaySales.map((sale) => sale.payment));

  return (
    <CrudPage
      title="Input Penjualan Harian"
      subtitle="Catat transaksi kasir, metode pembayaran, dan channel penjualan."
      button="Tambah Penjualan"
      onAdd={() => setOpen(true)}
      filters={<>
        <SearchInput value={query} onChange={setQuery} placeholder="Cari menu atau item" />
        <Select value={payment} onChange={setPayment} options={["Semua", ...payments]} />
        <Select value={channel} onChange={setChannel} options={["Semua", ...channels]} />
        <input className="input min-w-40" lang="id" type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Filter tanggal format Indonesia" />
      </>}
      stats={[
        ["Total penjualan hari ini", formatCurrency(totalToday), TrendingUp],
        ["Jumlah transaksi", `${todaySales.length} transaksi`, ReceiptText],
        ["Rata-rata transaksi", formatCurrency(todaySales.length ? totalToday / todaySales.length : 0), BarChart3],
        ["Pembayaran terbanyak", mostPayment || "QRIS", WalletCards],
      ]}
    >
      <DataTable headers={["Tanggal", "Menu", "Qty", "Channel", "Pembayaran", "Kasir", "Total", "Aksi"]} rows={filtered.map((sale) => [formatDate(sale.date), sale.item, sale.qty, sale.channel, sale.payment, sale.cashier, formatCurrency(saleTotal(sale)), <GhostAction />])} />
      <Modal title="Tambah Penjualan" open={open} onClose={() => setOpen(false)}>
        <SalesForm onSubmit={(sale) => {
          setData((prev) => ({ ...prev, sales: [{ ...sale, id: id("S") }, ...prev.sales] }));
          setOpen(false);
          toast("Penjualan berhasil ditambahkan.");
        }} />
      </Modal>
    </CrudPage>
  );
}

function Expenses({ data, setData, toast }: PageProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [date, setDate] = useState("");
  const filtered = data.expenses.filter((expense) =>
    (query ? expense.description.toLowerCase().includes(query.toLowerCase()) : true) &&
    (category === "Semua" || expense.category === category) &&
    (!date || expense.date === date),
  );
  const total = data.expenses.reduce((sum, expense) => sum + expense.amount, 0);
  return (
    <CrudPage
      title="Input Pengeluaran Harian"
      subtitle="Pantau biaya operasional cafe dengan status review sederhana."
      button="Tambah Pengeluaran"
      onAdd={() => setOpen(true)}
      filters={<>
        <SearchInput value={query} onChange={setQuery} placeholder="Cari deskripsi" />
        <Select value={category} onChange={setCategory} options={["Semua", ...expenseCategories]} />
        <input className="input min-w-40" lang="id" type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Filter tanggal format Indonesia" />
      </>}
      stats={[
        ["Total pengeluaran", formatCurrency(total), WalletCards],
        ["Hari ini", formatCurrency(data.expenses.filter((e) => e.date === today).reduce((s, e) => s + e.amount, 0)), CalendarDays],
        ["Menunggu review", `${data.expenses.filter((e) => e.status === "Menunggu review").length} catatan`, AlertTriangle],
        ["Kategori aktif", `${new Set(data.expenses.map((e) => e.category)).size} kategori`, BarChart3],
      ]}
    >
      <DataTable headers={["Tanggal", "Kategori", "Deskripsi", "Nominal", "Dibayar oleh", "Status", "Aksi"]} rows={filtered.map((expense) => [formatDate(expense.date), expense.category, expense.description, formatCurrency(expense.amount), expense.paidBy, <StatusBadge status={expense.status} />, <GhostAction />])} />
      <Modal title="Tambah Pengeluaran" open={open} onClose={() => setOpen(false)}>
        <ExpenseForm onSubmit={(expense) => {
          setData((prev) => ({ ...prev, expenses: [{ ...expense, id: id("E") }, ...prev.expenses] }));
          setOpen(false);
          toast("Pengeluaran berhasil dicatat.");
        }} />
      </Modal>
    </CrudPage>
  );
}

function Stock({ data, setData, toast, role }: PageProps & { role: Role }) {
  const [open, setOpen] = useState<"update" | "add" | null>(null);
  const [status, setStatus] = useState("Semua");
  const [category, setCategory] = useState("Semua");
  const filtered = data.stock.filter((item) => (status === "Semua" || stockStatus(item) === status) && (category === "Semua" || item.category === category));
  const counts = {
    total: data.stock.length,
    Aman: data.stock.filter((item) => stockStatus(item) === "Aman").length,
    Menipis: data.stock.filter((item) => stockStatus(item) === "Menipis").length,
    Kritis: data.stock.filter((item) => stockStatus(item) === "Kritis").length,
  };
  return (
    <CrudPage
      title="Input Sisa Stok"
      subtitle="Update stok gudang dan lihat status otomatis berdasarkan batas minimum."
      button="Update Stok"
      onAdd={() => setOpen("update")}
      secondaryButton="Tambah Item"
      onSecondary={() => setOpen("add")}
      filters={<>
        <Select value={status} onChange={setStatus} options={["Semua", "Aman", "Menipis", "Kritis"]} />
        <Select value={category} onChange={setCategory} options={["Semua", ...stockCategories]} />
      </>}
      stats={[
        ["Total item stok", `${counts.total} item`, Boxes],
        ["Item aman", `${counts.Aman} item`, Check],
        ["Item menipis", `${counts.Menipis} item`, AlertTriangle],
        ["Item kritis", `${counts.Kritis} item`, AlertTriangle],
      ]}
    >
      <DataTable headers={["Barang", "Kategori", "Stok", "Minimum", "Status", "Update", "Aksi"]} rows={filtered.map((item) => [item.name, item.category, `${item.current} ${item.unit}`, `${item.minimum} ${item.unit}`, <StatusBadge status={stockStatus(item)} />, `${formatDate(item.updatedAt)} oleh ${item.updatedBy}`, <GhostAction />])} />
      <div className="mt-6 border-t border-slate-100 pt-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-bold text-slate-950">Log Pergerakan Stok</h3>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">Riwayat update</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {data.stock.slice(0, 6).map((item) => (
            <Row key={item.id} title={`${item.name} diperbarui`} detail={`${item.current} ${item.unit} oleh ${item.updatedBy}`} right={<StatusBadge status={stockStatus(item)} />} />
          ))}
        </div>
      </div>
      <Modal title={open === "add" ? "Tambah Item Stok" : "Update Stok"} open={!!open} onClose={() => setOpen(null)}>
        <StockForm data={data} mode={open || "update"} role={role} onSubmit={(item) => {
          setData((prev) => {
            if (open === "update") {
              return { ...prev, stock: prev.stock.map((stockItem) => (stockItem.id === item.id ? { ...stockItem, ...item } : stockItem)) };
            }
            return { ...prev, stock: [{ ...item, id: id("ST") }, ...prev.stock] };
          });
          setOpen(null);
          toast("Stok berhasil diperbarui.");
        }} />
      </Modal>
    </CrudPage>
  );
}

function Purchases({ data, setData, toast, role }: PageProps & { role: Role }) {
  const [open, setOpen] = useState(false);
  const [supplier, setSupplier] = useState("Semua");
  const [status, setStatus] = useState("Semua");
  const [date, setDate] = useState("");
  const filtered = data.purchases.filter((purchase) => (supplier === "Semua" || purchase.supplier === supplier) && (status === "Semua" || purchase.status === status) && (!date || purchase.date === date));
  const monthTotal = data.purchases.reduce((sum, purchase) => sum + purchaseTotal(purchase), 0);
  const weekTotal = data.purchases.filter((purchase) => purchase.date >= "2026-05-01").reduce((sum, purchase) => sum + purchaseTotal(purchase), 0);
  return (
    <CrudPage
      title="Input Pembelian Barang"
      subtitle="Catat restocking dan pembelian supplier untuk kebutuhan cafe."
      button="Tambah Pembelian"
      onAdd={() => setOpen(true)}
      filters={<>
        <Select value={supplier} onChange={setSupplier} options={["Semua", ...suppliers]} />
        <Select value={status} onChange={setStatus} options={["Semua", "Diajukan", "Dibeli", "Diterima", "Dibatalkan"]} />
        <input className="input min-w-40" lang="id" type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Filter tanggal format Indonesia" />
      </>}
      stats={[
        ["Total pembelian bulan ini", formatCurrency(monthTotal), ShoppingCart],
        ["Pembelian minggu ini", formatCurrency(weekTotal), CalendarDays],
        ["Transaksi pembelian", `${data.purchases.length} transaksi`, ReceiptText],
        ["Menunggu diterima", `${data.purchases.filter((p) => p.status !== "Diterima" && p.status !== "Dibatalkan").length} transaksi`, AlertTriangle],
      ]}
    >
      <DataTable headers={["Tanggal", "Barang", "Supplier", "Qty", "Total", "Status", "Dibuat oleh", "Aksi"]} rows={filtered.map((purchase) => [formatDate(purchase.date), purchase.item, purchase.supplier, `${purchase.qty} ${purchase.unit}`, formatCurrency(purchaseTotal(purchase)), <StatusBadge status={purchase.status} />, purchase.createdBy, <GhostAction />])} />
      <Modal title="Tambah Pembelian" open={open} onClose={() => setOpen(false)}>
        <PurchaseForm role={role} onSubmit={(purchase) => {
          setData((prev) => {
            const nextPurchases = [{ ...purchase, id: id("P") }, ...prev.purchases];
            const nextStock = purchase.status === "Diterima"
              ? prev.stock.map((stockItem) => stockItem.name === purchase.item ? { ...stockItem, current: stockItem.current + purchase.qty, updatedAt: purchase.date, updatedBy: purchase.createdBy } : stockItem)
              : prev.stock;
            return { ...prev, purchases: nextPurchases, stock: nextStock };
          });
          setOpen(false);
          toast("Pembelian berhasil dicatat.");
        }} />
      </Modal>
    </CrudPage>
  );
}

function Reports({ data, toast }: { data: AppData; toast: (message: string) => void }) {
  const summary = useSummary(data);
  const [type, setType] = useState("Ringkasan Laba Rugi Sederhana");
  const grossToday = summary.todaySales - summary.todayExpenses;
  const net = summary.totalSales - summary.totalExpenses - summary.totalPurchases;
  return (
    <div className="space-y-6">
      <PageHeader title="Laporan Bisnis" subtitle="Ringkasan penjualan, pengeluaran, stok, pembelian, dan estimasi laba rugi sederhana." />
      <Panel title="Filter Laporan" action="Periode laporan">
        <div className="grid grid-cols-1 gap-3 md:flex md:flex-wrap">
          <input className="input w-full md:max-w-48" lang="id" type="date" defaultValue="2026-05-01" aria-label="Tanggal mulai format Indonesia" />
          <input className="input w-full md:max-w-48" lang="id" type="date" defaultValue="2026-05-07" aria-label="Tanggal akhir format Indonesia" />
          <Select value={type} onChange={setType} options={["Laporan Penjualan", "Laporan Pengeluaran", "Laporan Stok", "Laporan Pembelian", "Ringkasan Laba Rugi Sederhana"]} />
          <div className="grid grid-cols-2 gap-2 md:flex">
            <button onClick={() => toast("Fitur export akan tersedia pada versi pengembangan berikutnya.")} className="btn-secondary justify-center"><Download size={17} /> PDF</button>
            <button onClick={() => toast("Fitur export akan tersedia pada versi pengembangan berikutnya.")} className="btn-secondary justify-center"><Download size={17} /> Excel</button>
          </div>
        </div>
      </Panel>
      <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 md:gap-4 xl:grid-cols-5">
        <StatCard title="Omzet Hari Ini" value={formatCurrency(summary.todaySales)} icon={TrendingUp} tone="green" />
        <StatCard title="Pengeluaran Hari Ini" value={formatCurrency(summary.todayExpenses)} icon={WalletCards} tone="amber" />
        <StatCard title="Pembelian Minggu Ini" value={formatCurrency(summary.weekPurchases)} icon={ShoppingCart} tone="coffee" />
        <StatCard title="Estimasi Laba Kotor" value={formatCurrency(grossToday)} icon={DollarSign} tone="blue" />
        <StatCard title="Item stok kritis" value={`${summary.criticalStock} item`} icon={AlertTriangle} tone="red" />
      </div>
      <div className="grid min-w-0 gap-4 md:gap-6 xl:grid-cols-[1.3fr_0.9fr]">
        <Panel title={type} action="Grafik">
          <ChartBox>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.salesTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v) => `${Number(v) / 1000000}jt`} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Bar dataKey="total" fill="#10B981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartBox>
        </Panel>
        <Panel title="Catatan Laba" action="Estimasi sederhana">
          <div className="space-y-4">
            <Row title="Total Penjualan" detail="Periode terpilih" right={formatCurrency(summary.totalSales)} />
            <Row title="Total Pengeluaran" detail="Operasional dan biaya" right={formatCurrency(summary.totalExpenses)} />
            <Row title="Total Pembelian" detail="Restocking supplier" right={formatCurrency(summary.totalPurchases)} />
            <div className="rounded-lg bg-emerald-50 p-4 text-sm leading-6 text-emerald-900">
              Angka laba masih berupa estimasi sederhana dan dapat disesuaikan dengan kebutuhan akuntansi bisnis.
            </div>
          </div>
        </Panel>
      </div>
      <Panel title="Tabel Ringkasan">
        <DataTable headers={["Kategori", "Nominal", "Keterangan"]} rows={[
          ["Omzet hari ini", formatCurrency(summary.todaySales), "Akumulasi transaksi kasir hari ini"],
          ["Pengeluaran hari ini", formatCurrency(summary.todayExpenses), "Biaya operasional hari ini"],
          ["Pembelian minggu ini", formatCurrency(summary.weekPurchases), "Pembelian supplier minggu berjalan"],
          ["Estimasi laba kotor", formatCurrency(grossToday), "Omzet hari ini - pengeluaran hari ini"],
          ["Estimasi laba bersih sementara", formatCurrency(net), "Total penjualan - pengeluaran - pembelian"],
        ]} />
      </Panel>
    </div>
  );
}

function WhatsApp({ data, setData, toast }: PageProps) {
  const summary = useSummary(data);
  const [template, setTemplate] = useState("Laporan harian");
  const templates: Record<string, string> = {
    "Laporan harian": `Rekap Harian CafeFlow\nOmzet hari ini: ${formatCurrency(summary.todaySales)}\nPengeluaran: ${formatCurrency(summary.todayExpenses)}\nEstimasi laba: ${formatCurrency(summary.todaySales - summary.todayExpenses)}\nStok kritis: ${summary.criticalStock} item`,
    "Stok menipis": `Stok Menipis\nSusu Fresh tersisa 2 liter.\nMohon segera lakukan restock.`,
    "Pembelian barang": `Pembelian Baru\nBarang: Biji Kopi Arabica\nTotal: Rp 1.250.000\nStatus: Diterima`,
    "Reminder input data": `Reminder\nData penjualan hari ini belum lengkap.\nMohon kasir melakukan input sebelum closing.`,
  };
  return (
    <div className="space-y-6">
      <PageHeader title="Integrasi WhatsApp" subtitle="Integrasi WhatsApp pada prototype ini masih berupa simulasi notifikasi." />
      <div className="grid min-w-0 gap-4 md:gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Panel title="Pengaturan Notifikasi" action="Preview konfigurasi">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Nomor owner"><input className="input" defaultValue="+62 812-3456-7890" /></Field>
            <Field label="Nomor manager"><input className="input" defaultValue="+62 813-8821-1122" /></Field>
            <Field label="Jam kirim laporan harian"><input className="input" type="time" defaultValue="21:30" /></Field>
            {["Aktifkan laporan harian", "Aktifkan notifikasi stok menipis", "Aktifkan reminder input data"].map((label) => <Toggle key={label} label={label} />)}
          </div>
        </Panel>
        <Panel title="WhatsApp Preview Chat" action="Simulasi pesan">
          <div className="mb-4 flex flex-wrap gap-2">
            {Object.keys(templates).map((item) => (
              <button key={item} onClick={() => setTemplate(item)} className={clsx("min-h-10 rounded-full border px-3 py-1.5 text-sm font-semibold", template === item ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-white text-slate-600")}>{item}</button>
            ))}
          </div>
          <WhatsAppBubble message={templates[template]} />
          <button
            onClick={() => {
              setData((prev) => ({ ...prev, whatsAppLogs: [{ id: id("W"), time: "2026-05-07 14:55", template, recipient: "Owner", message: templates[template], status: "Simulasi" }, ...prev.whatsAppLogs] }));
              toast("Simulasi pesan WhatsApp berhasil dibuat.");
            }}
            className="btn-primary mt-4 w-full justify-center sm:w-auto"
          >
            <MessageCircle size={17} /> Kirim Tes WhatsApp
          </button>
        </Panel>
      </div>
      <Panel title="Log Notifikasi" action="Riwayat simulasi">
        <DataTable headers={["Waktu", "Template", "Penerima", "Status", "Pesan"]} rows={data.whatsAppLogs.map((log) => [formatDateTime(log.time), log.template, log.recipient, <StatusBadge status={log.status} />, log.message])} />
      </Panel>
    </div>
  );
}

function UsersPage({ data, setData, toast }: PageProps) {
  const [open, setOpen] = useState(false);
  const [matrixRole, setMatrixRole] = useState<Role>("Owner");
  return (
    <div className="space-y-6">
      <PageHeader title="User & Divisi" subtitle="Kelola akses role untuk owner, kasir, operasional, gudang, dan purchasing." action={<button onClick={() => setOpen(true)} className="btn-primary"><Plus size={17} /> Tambah User</button>} />
      <Panel title="Daftar User" action="Khusus owner">
        <DataTable headers={["Nama", "Email", "Divisi", "Role", "Status", "Terakhir login"]} rows={data.users.map((user) => [user.name, user.email, user.division, <RoleBadge role={user.role} compact />, <StatusBadge status={user.status} />, user.lastLogin])} />
      </Panel>
      <Panel title="Permission Matrix" action="Hak akses divisi">
        <div className="md:hidden">
          <Field label="Pilih role">
            <Select value={matrixRole} onChange={(value) => setMatrixRole(value as Role)} options={Object.keys(permissions)} />
          </Field>
          <div className="mt-4 space-y-2">
            {routes.map((item) => {
              const allowed = permissions[matrixRole].includes(item.route);
              return (
                <div key={item.route} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-3">
                  <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <item.icon size={17} className={allowed ? "text-emerald-500" : "text-slate-300"} /> {item.label}
                  </span>
                  {allowed ? <Check className="text-emerald-500" size={18} /> : <X className="text-slate-300" size={18} />}
                </div>
              );
            })}
          </div>
        </div>
        <div className="hidden md:block">
          <DataTable
            headers={["Halaman", "Owner", "Kasir", "Admin Operasional", "Gudang / Stok", "Purchasing"]}
            rows={routes.map((route) => [
              route.label,
              ...Object.keys(permissions).map((role) => permissions[role as Role].includes(route.route) ? <Check className="text-emerald-500" size={18} /> : <X className="text-slate-300" size={18} />),
            ])}
          />
        </div>
      </Panel>
      <Modal title="Tambah User" open={open} onClose={() => setOpen(false)}>
        <UserForm onSubmit={(user) => {
          setData((prev) => ({ ...prev, users: [{ ...user, id: id("U") }, ...prev.users] }));
          setOpen(false);
          toast("User demo berhasil ditambahkan.");
        }} />
      </Modal>
    </div>
  );
}

function SettingsPage({ toast }: { toast: (message: string) => void }) {
  return (
    <div className="space-y-6">
      <PageHeader title="Pengaturan" subtitle="Pengaturan dasar cafe, kategori, notifikasi, dan branding sederhana." />
      <div className="grid min-w-0 gap-4 md:gap-6 xl:grid-cols-2">
        <Panel title="Profil Cafe" action="Bisa disesuaikan">
          <div className="grid gap-4">
            <Field label="Nama cafe"><input className="input" defaultValue="CafeFlow Coffee House" /></Field>
            <Field label="Alamat"><textarea className="input min-h-24" defaultValue="Jl. Kenanga No. 18, Bandung" /></Field>
            <Field label="Nomor WhatsApp owner"><input className="input" defaultValue="+62 812-3456-7890" /></Field>
            <Field label="Jam operasional"><input className="input" defaultValue="08:00 - 22:00" /></Field>
            <Field label="Mata uang"><input className="input" defaultValue="Rupiah" /></Field>
          </div>
        </Panel>
        <Panel title="Branding Sederhana" action="Preview">
          <div className="space-y-4">
            <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm font-semibold text-slate-500">Upload logo cafe</div>
            <Field label="Primary color"><input className="input h-12" type="color" defaultValue="#10B981" /></Field>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3"><Logo /><div><p className="font-bold text-slate-950">CafeFlow Coffee House</p><p className="text-sm text-slate-500">Preview nama cafe</p></div></div>
            </div>
          </div>
        </Panel>
        <Panel title="Metode Pembayaran" action="Contoh data"><TagList items={payments} /></Panel>
        <Panel title="Kategori Pengeluaran" action="Contoh data"><TagList items={expenseCategories} /></Panel>
        <Panel title="Kategori Stok" action="Contoh data"><TagList items={stockCategories} /></Panel>
        <Panel title="Pengaturan Notifikasi" action="Pengaturan notifikasi">
          <div className="space-y-3"><Toggle label="Laporan harian ke owner" /><Toggle label="Alert stok kritis" /><Toggle label="Reminder closing kasir" /></div>
          <button onClick={() => toast("Pengaturan demo berhasil disimpan.")} className="btn-primary mt-5 w-full justify-center sm:w-auto">Simpan Pengaturan</button>
        </Panel>
      </div>
    </div>
  );
}

type PageProps = { data: AppData; setData: React.Dispatch<React.SetStateAction<AppData>>; toast: (message: string) => void };

function SalesForm({ onSubmit }: { onSubmit: (sale: Omit<Sale, "id">) => void }) {
  const [qty, setQty] = useState(1);
  const [price, setPrice] = useState(28000);
  const [discount, setDiscount] = useState(0);
  return (
    <FormGrid onSubmit={() => onSubmit({ date: today, time: "14:30", item: (document.getElementById("saleItem") as HTMLSelectElement).value, category: "Coffee", qty, price, discount, payment: (document.getElementById("salePayment") as HTMLSelectElement).value, channel: (document.getElementById("saleChannel") as HTMLSelectElement).value, cashier: "Sinta Kasir", note: "Input harian" })}>
      <Field label="Tanggal"><input className="input" lang="id" type="date" defaultValue={today} /></Field>
      <Field label="Jam"><input className="input" type="time" defaultValue="14:30" /></Field>
      <Field label="Nama menu / item"><select id="saleItem" className="input">{menuItems.map((item) => <option key={item}>{item}</option>)}</select></Field>
      <Field label="Kategori menu"><select className="input">{menuCategories.map((item) => <option key={item}>{item}</option>)}</select></Field>
      <Field label="Jumlah"><input className="input" type="number" value={qty} onChange={(e) => setQty(Number(e.target.value))} /></Field>
      <Field label="Harga satuan"><input className="input" type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} /></Field>
      <Field label="Diskon"><input className="input" type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} /></Field>
      <Field label="Total otomatis"><input className="input bg-slate-50 font-bold" value={formatCurrency(qty * price - discount)} readOnly /></Field>
      <Field label="Metode pembayaran"><select id="salePayment" className="input">{payments.map((item) => <option key={item}>{item}</option>)}</select></Field>
      <Field label="Channel penjualan"><select id="saleChannel" className="input">{channels.map((item) => <option key={item}>{item}</option>)}</select></Field>
      <Field label="Nama kasir"><input className="input" defaultValue="Sinta Kasir" /></Field>
      <Field label="Catatan"><textarea className="input" defaultValue="Input harian" /></Field>
    </FormGrid>
  );
}

function ExpenseForm({ onSubmit }: { onSubmit: (expense: Omit<Expense, "id">) => void }) {
  return (
    <FormGrid onSubmit={() => onSubmit({ date: today, category: (document.getElementById("expenseCategory") as HTMLSelectElement).value, description: (document.getElementById("expenseDesc") as HTMLInputElement).value, amount: Number((document.getElementById("expenseAmount") as HTMLInputElement).value), payment: "Transfer", paidBy: "Dimas Admin", receipt: "nota-demo.jpg", note: "Input harian", status: "Menunggu review" })}>
      <Field label="Tanggal"><input className="input" lang="id" type="date" defaultValue={today} /></Field>
      <Field label="Kategori pengeluaran"><select id="expenseCategory" className="input">{expenseCategories.map((item) => <option key={item}>{item}</option>)}</select></Field>
      <Field label="Deskripsi"><input id="expenseDesc" className="input" defaultValue="Belanja bahan baku harian" /></Field>
      <Field label="Nominal"><input id="expenseAmount" className="input" type="number" defaultValue="350000" /></Field>
      <Field label="Metode pembayaran"><select className="input"><option>Cash</option><option>Transfer</option><option>QRIS</option></select></Field>
      <Field label="Dibayar oleh"><input className="input" defaultValue="Dimas Admin" /></Field>
      <Field label="Upload bukti / nota"><input className="input" defaultValue="nota-demo.jpg" /></Field>
      <Field label="Status"><select className="input"><option>Draft</option><option>Menunggu review</option><option>Disetujui</option></select></Field>
      <Field label="Catatan"><textarea className="input" defaultValue="Input harian" /></Field>
    </FormGrid>
  );
}

function StockForm({ data, mode, role, onSubmit }: { data: AppData; mode: "update" | "add"; role: Role; onSubmit: (item: StockItem) => void }) {
  const first = data.stock[0];
  const [selected, setSelected] = useState(first.id);
  const item = data.stock.find((stockItem) => stockItem.id === selected) || first;
  const [current, setCurrent] = useState(item.current);
  return (
    <FormGrid onSubmit={() => onSubmit(mode === "update" ? { ...item, current, updatedAt: today, updatedBy: role === "Gudang / Stok" ? "Wulan Gudang" : "Raka Owner" } : { id: id("ST"), name: (document.getElementById("stockName") as HTMLInputElement).value, category: "Packaging", unit: "pcs", current, minimum: 50, updatedAt: today, updatedBy: "Wulan Gudang" })}>
      {mode === "update" ? <Field label="Nama barang"><select className="input" value={selected} onChange={(e) => {
        setSelected(e.target.value);
        setCurrent(data.stock.find((stockItem) => stockItem.id === e.target.value)?.current || 0);
      }}>{data.stock.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field> : <Field label="Nama barang"><input id="stockName" className="input" defaultValue="Paper Bag" /></Field>}
      <Field label="Kategori"><select className="input" defaultValue={item.category}>{stockCategories.map((cat) => <option key={cat}>{cat}</option>)}</select></Field>
      <Field label="Satuan"><select className="input" defaultValue={item.unit}>{units.map((unit) => <option key={unit}>{unit}</option>)}</select></Field>
      <Field label="Stok saat ini"><input className="input" type="number" value={current} onChange={(e) => setCurrent(Number(e.target.value))} /></Field>
      <Field label="Batas minimum"><input className="input" type="number" defaultValue={item.minimum} /></Field>
      <Field label="Status stok"><input className="input bg-slate-50 font-bold" value={stockStatus({ ...item, current })} readOnly /></Field>
    </FormGrid>
  );
}

function PurchaseForm({ role, onSubmit }: { role: Role; onSubmit: (purchase: Omit<Purchase, "id">) => void }) {
  const [qty, setQty] = useState(10);
  const [price, setPrice] = useState(125000);
  return (
    <FormGrid onSubmit={() => onSubmit({ date: today, item: (document.getElementById("purchaseItem") as HTMLSelectElement).value, supplier: (document.getElementById("purchaseSupplier") as HTMLSelectElement).value, category: "Bahan utama", qty, unit: "kg", price, payment: "Transfer", status: (document.getElementById("purchaseStatus") as HTMLSelectElement).value, createdBy: role === "Purchasing" ? "Bima Purchasing" : "Raka Owner", note: "Input harian" })}>
      <Field label="Tanggal pembelian"><input className="input" lang="id" type="date" defaultValue={today} /></Field>
      <Field label="Nama barang"><select id="purchaseItem" className="input"><option>Biji Kopi Arabica</option><option>Susu Fresh</option><option>Cup 16 oz</option><option>Gula Aren</option></select></Field>
      <Field label="Supplier"><select id="purchaseSupplier" className="input">{suppliers.map((item) => <option key={item}>{item}</option>)}</select></Field>
      <Field label="Kategori barang"><select className="input">{stockCategories.map((item) => <option key={item}>{item}</option>)}</select></Field>
      <Field label="Jumlah beli"><input className="input" type="number" value={qty} onChange={(e) => setQty(Number(e.target.value))} /></Field>
      <Field label="Satuan"><select className="input">{units.map((item) => <option key={item}>{item}</option>)}</select></Field>
      <Field label="Harga satuan"><input className="input" type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} /></Field>
      <Field label="Total otomatis"><input className="input bg-slate-50 font-bold" value={formatCurrency(qty * price)} readOnly /></Field>
      <Field label="Metode pembayaran"><select className="input">{payments.map((item) => <option key={item}>{item}</option>)}</select></Field>
      <Field label="Status pembelian"><select id="purchaseStatus" className="input"><option>Diajukan</option><option>Dibeli</option><option>Diterima</option><option>Dibatalkan</option></select></Field>
      <Field label="Dibuat oleh"><input className="input" defaultValue={role === "Purchasing" ? "Bima Purchasing" : "Raka Owner"} /></Field>
      <Field label="Catatan"><textarea className="input" defaultValue="Input harian" /></Field>
    </FormGrid>
  );
}

function UserForm({ onSubmit }: { onSubmit: (user: CafeUser) => void }) {
  return (
    <FormGrid onSubmit={() => onSubmit({ id: id("U"), name: (document.getElementById("userName") as HTMLInputElement).value, email: "demo@cafeflow.id", division: "Operasional", role: (document.getElementById("userRole") as HTMLSelectElement).value as Role, status: "Aktif", lastLogin: "Baru ditambahkan" })}>
      <Field label="Nama"><input id="userName" className="input" defaultValue="Nadia Staff" /></Field>
      <Field label="Email"><input className="input" defaultValue="nadia@cafeflow.id" /></Field>
      <Field label="Divisi"><input className="input" defaultValue="Operasional" /></Field>
      <Field label="Role"><select id="userRole" className="input">{Object.keys(permissions).map((role) => <option key={role}>{role}</option>)}</select></Field>
    </FormGrid>
  );
}

function useSummary(data: AppData) {
  return useMemo(() => {
    const todaySales = data.sales.filter((sale) => sale.date === today);
    const todayExpenses = data.expenses.filter((expense) => expense.date === today);
    const totalSales = data.sales.reduce((sum, sale) => sum + saleTotal(sale), 0);
    const totalExpenses = data.expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const totalPurchases = data.purchases.reduce((sum, purchase) => sum + purchaseTotal(purchase), 0);
    const salesTrend = ["2026-05-01", "2026-05-02", "2026-05-03", "2026-05-04", "2026-05-05", "2026-05-06", "2026-05-07"].map((date) => ({
      day: new Date(date).toLocaleDateString("id-ID", { day: "2-digit", month: "short" }),
      total: data.sales.filter((sale) => sale.date === date).reduce((sum, sale) => sum + saleTotal(sale), 0),
    }));
    const expenseBreakdown = expenseCategories
      .map((category) => ({ category, total: data.expenses.filter((expense) => expense.category === category).reduce((sum, expense) => sum + expense.amount, 0) }))
      .filter((item) => item.total > 0)
      .slice(0, 5);
    return {
      todaySales: todaySales.reduce((sum, sale) => sum + saleTotal(sale), 0),
      todayExpenses: todayExpenses.reduce((sum, expense) => sum + expense.amount, 0),
      todayTransactions: todaySales.length,
      criticalStock: data.stock.filter((item) => stockStatus(item) === "Kritis").length,
      weekPurchases: data.purchases.filter((purchase) => purchase.date >= "2026-05-01").reduce((sum, purchase) => sum + purchaseTotal(purchase), 0),
      totalSales,
      totalExpenses,
      totalPurchases,
      salesTrend,
      expenseBreakdown,
    };
  }, [data]);
}

function CrudPage({ title, subtitle, button, secondaryButton, onAdd, onSecondary, filters, stats, children }: { title: string; subtitle: string; button: string; secondaryButton?: string; onAdd: () => void; onSecondary?: () => void; filters: ReactNode; stats: [string, string, typeof Home][]; children: ReactNode }) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} subtitle={subtitle} action={<div className="grid w-full grid-cols-1 gap-2 min-[380px]:grid-cols-2 sm:flex sm:w-auto">{secondaryButton && <button onClick={onSecondary} className="btn-secondary justify-center"><Plus size={17} /> {secondaryButton}</button>}<button onClick={onAdd} className="btn-primary justify-center"><Plus size={17} /> {button}</button></div>} />
      <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 md:gap-4 xl:grid-cols-4">{stats.map(([title, value, Icon]) => <StatCard key={title} title={title} value={value} icon={Icon} tone="green" />)}</div>
      <Panel title="Filter Data" action="Pencarian cepat"><div className="grid grid-cols-1 gap-3 md:flex md:flex-wrap">{filters}</div></Panel>
      <Panel title="Tabel Data" action="Data demo">{children}</Panel>
    </div>
  );
}

function PageHeader({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 md:flex-row md:items-center">
      <div className="min-w-0">
        <h2 className="text-xl font-bold text-slate-950 sm:text-2xl">{title}</h2>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-500">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, tone }: { title: string; value: string; icon: typeof Home; tone: "green" | "amber" | "blue" | "red" | "coffee" | "slate" }) {
  const tones = {
    green: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    blue: "bg-blue-50 text-blue-600",
    red: "bg-red-50 text-red-600",
    coffee: "bg-orange-50 text-amber-800",
    slate: "bg-slate-100 text-slate-600",
  };
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={clsx("rounded-lg p-2", tones[tone])}><Icon size={18} /></div>
      </div>
      <p className="break-words text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">{value}</p>
    </div>
  );
}

function Panel({ title, action, children }: { title: string; action?: string; children: ReactNode }) {
  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5">
      <div className="mb-4 flex min-w-0 items-start justify-between gap-3">
        <h3 className="min-w-0 font-bold text-slate-950">{title}</h3>
        {action && <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">{action}</span>}
      </div>
      {children}
    </section>
  );
}

function ChartBox({ children }: { children: ReactNode }) {
  return <div className="h-56 min-w-0 max-w-full sm:h-64 lg:h-72">{children}</div>;
}

function DataTable({ headers, rows }: { headers: ReactNode[]; rows: ReactNode[][] }) {
  const valueHeaders = ["Total", "Nominal", "Status"];
  const valueIndex = headers.findIndex((header) => typeof header === "string" && valueHeaders.includes(header));
  const safeValueIndex = valueIndex >= 0 ? valueIndex : Math.min(1, headers.length - 1);
  const metaIndexes = headers.map((_, index) => index).filter((index) => index !== 0 && index !== safeValueIndex);

  return (
    <>
      <div className="space-y-3 md:hidden">
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase text-slate-400">{headers[0]}</p>
                <div className="mt-1 break-words text-sm font-bold text-slate-950">{row[0]}</div>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-xs font-semibold uppercase text-slate-400">{headers[safeValueIndex]}</p>
                <div className="mt-1 text-sm font-bold text-slate-900">{row[safeValueIndex]}</div>
              </div>
            </div>
            <div className="mt-3 grid gap-2">
              {metaIndexes.map((index) => (
                <div key={index} className="flex items-start justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2">
                  <span className="shrink-0 text-xs font-semibold text-slate-500">{headers[index]}</span>
                  <span className="min-w-0 break-words text-right text-xs font-medium text-slate-700">{row[index]}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="hidden overflow-x-auto md:block">
      <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left text-sm">
        <thead>
          <tr>{headers.map((header, index) => <th key={index} className="border-b border-slate-200 bg-slate-50 px-4 py-3 font-semibold text-slate-600 first:rounded-l-lg last:rounded-r-lg">{header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="hover:bg-slate-50/70">
              {row.map((cell, cellIndex) => <td key={cellIndex} className="border-b border-slate-100 px-4 py-3 align-middle text-slate-700">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  );
}

function Modal({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-0 backdrop-blur-sm md:items-center md:p-4">
      <div className="flex h-[100dvh] w-full max-w-3xl flex-col overflow-hidden border border-slate-200 bg-white shadow-2xl md:h-auto md:max-h-[92vh] md:rounded-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-4 py-4 md:px-5">
          <h3 className="text-xl font-bold text-slate-950">{title}</h3>
          <button onClick={onClose} className="min-h-11 min-w-11 rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={20} /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4 md:px-5">
          {children}
        </div>
      </div>
    </div>
  );
}

function FormGrid({ children, onSubmit }: { children: ReactNode; onSubmit: () => void }) {
  return (
    <form onSubmit={(event: FormEvent) => { event.preventDefault(); onSubmit(); }} className="grid gap-4 md:grid-cols-2">
      {children}
      <div className="sticky bottom-0 -mx-4 bg-white pb-1 pt-3 md:static md:col-span-2 md:mx-0 md:p-0"><button className="btn-primary w-full justify-center">Simpan Data</button></div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block text-sm font-semibold text-slate-700"><span className="mb-2 block">{label}</span>{children}</label>;
}

function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return <div className="flex min-h-11 w-full min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm md:min-w-64"><Search size={17} className="text-slate-400" /><input className="w-full min-w-0 outline-none" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} /></div>;
}

function Select({ value, onChange, options }: { value: string; onChange: (value: string) => void; options: string[] }) {
  return <select className="input w-full min-w-0 md:min-w-44" value={value} onChange={(e) => onChange(e.target.value)}>{options.map((item) => <option key={item}>{item}</option>)}</select>;
}

function StatusBadge({ status }: { status: string }) {
  const color = status.includes("Kritis") || status.includes("Dibatalkan") ? "bg-red-50 text-red-700 ring-red-200" : status.includes("Menipis") || status.includes("Menunggu") || status.includes("Diajukan") || status.includes("Draft") ? "bg-amber-50 text-amber-700 ring-amber-200" : status.includes("Aman") || status.includes("Diterima") || status.includes("Disetujui") || status.includes("Aktif") || status.includes("Terkirim") ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-slate-100 text-slate-600 ring-slate-200";
  return <span className={clsx("inline-flex rounded-full px-2.5 py-1 text-xs font-bold ring-1", color)}>{status}</span>;
}

function RoleBadge({ role, compact }: { role: Role; compact?: boolean }) {
  return <span className="inline-flex max-w-[140px] items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200 sm:max-w-none sm:px-3"><ShieldCheck size={compact ? 13 : 15} className="shrink-0" /> <span className="truncate">{role}</span></span>;
}

function Logo() {
  return <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-lg shadow-emerald-200/50"><Coffee size={24} /></div>;
}

function Row({ title, detail, right }: { title: string; detail: string; right: ReactNode }) {
  return <div className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-slate-100 bg-white p-3"><div className="min-w-0"><p className="break-words font-semibold text-slate-800">{title}</p><p className="mt-0.5 break-words text-xs text-slate-500">{detail}</p></div><div className="shrink-0 text-right text-sm font-bold text-slate-800">{right}</div></div>;
}

function List({ children }: { children: ReactNode }) {
  return <div className="space-y-3">{children}</div>;
}

function WhatsAppBubble({ message }: { message: string }) {
  return (
    <div className="max-w-full rounded-xl border border-emerald-100 bg-[#e8fff1] p-3 sm:p-4">
      <div className="mb-3 flex items-center gap-2 text-sm font-bold text-emerald-800"><MessageCircle size={18} /> CafeFlow Bot</div>
      <div className="max-w-full whitespace-pre-line rounded-lg bg-white p-3 text-sm leading-6 text-slate-700 shadow-sm sm:max-w-md sm:p-4">{message}</div>
    </div>
  );
}

function Toggle({ label }: { label: string }) {
  const [on, setOn] = useState(true);
  return <button onClick={() => setOn(!on)} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3 text-left text-sm font-semibold text-slate-700"><span>{label}</span><span className={clsx("relative h-6 w-11 rounded-full transition", on ? "bg-emerald-500" : "bg-slate-300")}><span className={clsx("absolute top-1 h-4 w-4 rounded-full bg-white transition", on ? "left-6" : "left-1")} /></span></button>;
}

function TagList({ items }: { items: string[] }) {
  return <div className="flex flex-wrap gap-2">{items.map((item) => <span key={item} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-600">{item}</span>)}</div>;
}

function GhostAction() {
  return <button className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">Detail</button>;
}

function ToastStack({ toasts }: { toasts: Toast[] }) {
  return <div className="fixed right-4 top-4 z-[70] space-y-2">{toasts.map((toast) => <div key={toast.id} className="rounded-lg border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-xl"><Check className="mr-2 inline text-emerald-500" size={17} />{toast.message}</div>)}</div>;
}

function mostCommon(items: string[]) {
  return Object.entries(items.reduce<Record<string, number>>((acc, item) => ({ ...acc, [item]: (acc[item] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1])[0]?.[0];
}

export default App;
