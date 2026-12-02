
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const menu = [
  { id: "dashboard", title: "Басты бет", icon: "⌂" },
  { id: "orders", title: "Тапсырыстар", icon: "▤" },
  { id: "products", title: "Тауарлар", icon: "□" },
  { id: "finance", title: "Табыс және статистика", icon: "↗" },
  { id: "invoices", title: "PDF накладной", icon: "▧" },
];

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number | null;
  category: string | null;
  price_label: string | null;
  image_url?: string | null;
};

type OrderItem = {
  name?: string;
  product_name?: string;
  title?: string;
  price?: number | string;
  quantity?: number;
  count?: number;
  qty?: number;
};

type Order = {
  id: number;
  created_at: string;
  customer_name: string;
  phone: string;
  items: OrderItem[] | string;
  total: number;
  comment: string | null;
  status: string;
};

const money = (value: number) =>
  `${Math.round(value || 0).toLocaleString("kk-KZ")} ₸`;

const safe = (value: unknown) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => {
    const chars: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return chars[char];
  });

export default function AdminPage() {
  const router = useRouter();

  const [active, setActive] = useState("dashboard");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [error, setError] = useState("");
  const [now, setNow] = useState<Date | null>(null);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [priceLabel, setPriceLabel] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [reportFrom, setReportFrom] = useState("");
  const [reportTo, setReportTo] = useState("");

  useEffect(() => {
    const current = new Date();
    setNow(current);

    const firstDay = new Date(
      current.getFullYear(),
      current.getMonth(),
      1
    );

    const dateString = (date: Date) => {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    };

    setReportFrom(dateString(firstDay));
    setReportTo(dateString(current));
  }, []);

  useEffect(() => {
    let mounted = true;

    async function checkAuth() {
      const { data, error } = await supabase.auth.getSession();

      if (error || !data.session) {
        router.replace("/admin/login");
        return;
      }

      if (mounted) setAuthChecking(false);

      await loadProducts();
      await loadOrders();
    }

    checkAuth();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!session) router.replace("/admin/login");
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [router]);

  async function loadProducts() {
    setLoading(true);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      setError("Тауарларды жүктеу қатесі: " + error.message);
    } else {
      setProducts((data || []) as Product[]);
    }

    setLoading(false);
  }

  async function loadOrders() {
    setOrdersLoading(true);

    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError("Тапсырыстарды жүктеу қатесі: " + error.message);
    } else {
      setOrders((data || []) as Order[]);
    }

    setOrdersLoading(false);
  }

  function getOrderItems(items: OrderItem[] | string): OrderItem[] {
    if (typeof items === "string") {
      try {
        const parsed = JSON.parse(items);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }

    return Array.isArray(items) ? items : [];
  }

  function itemName(item: OrderItem) {
    return item.name || item.product_name || item.title || "Тауар";
  }

  function itemQuantity(item: OrderItem) {
    return Math.max(
      1,
      Number(item.quantity || item.count || item.qty || 1)
    );
  }

  function itemPrice(item: OrderItem) {
    return Number(item.price || 0);
  }

  function formatDate(value: string) {
    return new Date(value).toLocaleString("kk-KZ");
  }

  function clearForm() {
    setName("");
    setPrice("");
    setCategory("");
    setPriceLabel("");
    setDescription("");
    setImageUrl("");
    setEditingId(null);
  }

  async function saveProduct(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const product = {
      name,
      description,
      price: price === "" ? null : Number(price),
      category,
      price_label: priceLabel || (price ? `${price} ₸` : "Келісім бойынша"),
      image_url: imageUrl || null,
    };

    const result = editingId
      ? await supabase.from("products").update(product).eq("id", editingId)
      : await supabase.from("products").insert([product]);

    if (result.error) {
      setError(result.error.message);
      return;
    }

    clearForm();
    await loadProducts();
  }

  async function uploadProductImage(file: File) {
    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Тек сурет файлдарын таңдаңыз.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Сурет көлемі 5 МБ-тан аспауы керек.");
      return;
    }

    setUploadingImage(true);
    const safeFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-");
    const filePath = `${Date.now()}-${safeFileName}`;

    const { error: uploadError } = await supabase.storage
      .from("products")
      .upload(filePath, file, { upsert: false });

    if (uploadError) {
      setError("Суретті жүктеу қатесі: " + uploadError.message);
      setUploadingImage(false);
      return;
    }

    const { data } = supabase.storage
      .from("products")
      .getPublicUrl(filePath);

    setImageUrl(data.publicUrl);
    setUploadingImage(false);
  }

  function startEdit(product: Product) {
    setEditingId(product.id);
    setName(product.name);
    setPrice(product.price?.toString() || "");
    setCategory(product.category || "");
    setPriceLabel(product.price_label || "");
    setDescription(product.description || "");
    setImageUrl(product.image_url || "");
    setActive("products");
  }

  async function deleteProduct(id: number) {
    if (!confirm("Бұл тауарды өшіргің келе ме?")) return;

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
      return;
    }

    await loadProducts();
  }

  async function updateOrderStatus(id: number, status: string) {
    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", id);

    if (error) {
      setError("Мәртебені өзгерту қатесі: " + error.message);
      return;
    }

    await loadOrders();
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
  }

  const totalRevenue = orders.reduce(
    (sum, order) => sum + Number(order.total || 0),
    0
  );

  const newOrders = orders.filter((order) =>
    ["Жаңа тапсырыс", "Жаңа", "new"].includes(order.status)
  ).length;

  const completedAll = orders.filter((order) =>
    ["Аяқталды", "Дайын"].includes(order.status)
  );

  const completedRevenueAll = completedAll.reduce(
    (sum, order) => sum + Number(order.total || 0),
    0
  );

  const periodOrders = orders.filter((order) => {
    if (!reportFrom || !reportTo) return true;

    const date = order.created_at.slice(0, 10);
    return date >= reportFrom && date <= reportTo;
  });

  const periodTotal = periodOrders.reduce(
    (sum, order) => sum + Number(order.total || 0),
    0
  );

  const completedOrders = periodOrders.filter((order) =>
    ["Аяқталды", "Дайын"].includes(order.status)
  );

  const completedRevenue = completedOrders.reduce(
    (sum, order) => sum + Number(order.total || 0),
    0
  );

  const averageOrder = periodOrders.length
    ? periodTotal / periodOrders.length
    : 0;

  const cancelledOrders = periodOrders.filter(
    (order) => order.status === "Бас тартылды"
  ).length;

  const inProgressOrders = periodOrders.filter((order) =>
    ["Қабылданды", "Дайындалуда"].includes(order.status)
  ).length;

  const productStats = new Map<
    string,
    { quantity: number; revenue: number }
  >();

  periodOrders.forEach((order) => {
    getOrderItems(order.items).forEach((item) => {
      const title = itemName(item);
      const quantity = itemQuantity(item);
      const revenue = itemPrice(item) * quantity;
      const old = productStats.get(title) || {
        quantity: 0,
        revenue: 0,
      };

      productStats.set(title, {
        quantity: old.quantity + quantity,
        revenue: old.revenue + revenue,
      });
    });
  });

  const topProducts = Array.from(productStats.entries())
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 8);

  const customerStats = new Map<
    string,
    { phone: string; orders: number; total: number }
  >();

  periodOrders.forEach((order) => {
    const key = order.customer_name || "Клиент";
    const old = customerStats.get(key) || {
      phone: order.phone,
      orders: 0,
      total: 0,
    };

    customerStats.set(key, {
      phone: order.phone || old.phone,
      orders: old.orders + 1,
      total: old.total + Number(order.total || 0),
    });
  });

  const topCustomers = Array.from(customerStats.entries())
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 8);

  const statusStats = [
    "Жаңа тапсырыс",
    "Қабылданды",
    "Дайындалуда",
    "Дайын",
    "Аяқталды",
    "Бас тартылды",
  ].map((status) => ({
    status,
    count: periodOrders.filter((order) => order.status === status).length,
  }));

  const monthlyStats = Array.from({ length: 6 }, (_, index) => {
    const date = now
      ? new Date(now.getFullYear(), now.getMonth() - (5 - index), 1)
      : null;

    const key = date
      ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
      : "";

    const monthOrders = orders.filter(
      (order) => order.created_at.slice(0, 7) === key
    );

    return {
      label: date
        ? date.toLocaleDateString("kk-KZ", { month: "short" })
        : "",
      count: monthOrders.length,
      total: monthOrders.reduce(
        (sum, order) => sum + Number(order.total || 0),
        0
      ),
    };
  });

  const maxMonthRevenue = Math.max(
    1,
    ...monthlyStats.map((month) => month.total)
  );

  function printInvoice(order: Order) {
    const items = getOrderItems(order.items);

    const rows = items
      .map((item, index) => {
        const quantity = itemQuantity(item);
        const price = itemPrice(item);

        return `
          <tr>
            <td>${index + 1}</td>
            <td>${safe(itemName(item))}</td>
            <td class="number">${quantity}</td>
            <td class="number">${money(price)}</td>
            <td class="number">${money(price * quantity)}</td>
          </tr>
        `;
      })
      .join("");

    const popup = window.open("", "_blank", "width=900,height=750");

    if (!popup) {
      setError("Қалқымалы терезеге браузерден рұқсат беріңіз.");
      return;
    }

    popup.document.write(`
      <!DOCTYPE html>
      <html lang="kk">
      <head>
        <meta charset="UTF-8">
        <title>Накладной №${order.id}</title>
        <style>
          @page { size: A4 portrait; margin: 18mm; }
          body { font-family: Arial, sans-serif; color: #172033; }
          h1 { text-align: center; margin-bottom: 5px; }
          .subtitle { text-align: center; color: #64748b; }
          .info { margin: 30px 0 20px; line-height: 1.8; }
          table { width: 100%; border-collapse: collapse; }
          th, td { border: 1px solid #cbd5e1; padding: 10px 8px; }
          th { background: #eff6ff; text-align: left; }
          .number { text-align: right; white-space: nowrap; }
          .total { text-align: right; font-size: 19px; font-weight: bold; margin-top: 22px; }
          .comment { margin-top: 20px; padding: 12px; background: #f8fafc; }
          .signatures { display: flex; justify-content: space-between; margin-top: 70px; }
          .signatures div { width: 42%; border-top: 1px solid #64748b; padding-top: 8px; }
          @media print { button { display: none; } }
        </style>
      </head>
      <body>
        <h1>PRINTSPACE_KZ</h1>
        <p class="subtitle">Тапсырыс накладнойы</p>

        <div class="info">
          <b>Тапсырыс №:</b> ${order.id}<br>
          <b>Күні:</b> ${safe(formatDate(order.created_at))}<br>
          <b>Клиент:</b> ${safe(order.customer_name)}<br>
          <b>Телефон:</b> ${safe(order.phone)}<br>
          <b>Мәртебесі:</b> ${safe(order.status)}
        </div>

        <table>
          <thead>
            <tr>
              <th>№</th>
              <th>Тауар / қызмет атауы</th>
              <th>Саны</th>
              <th>Бірлік бағасы</th>
              <th>Жалпы сомасы</th>
            </tr>
          </thead>
          <tbody>
            ${rows || '<tr><td colspan="5">Тауарлар көрсетілмеген</td></tr>'}
          </tbody>
        </table>

        <div class="total">
          Жалпы төлем: ${money(Number(order.total || 0))}
        </div>

        ${
          order.comment
            ? `<div class="comment"><b>Ескерту:</b> ${safe(order.comment)}</div>`
            : ""
        }

        <div class="signatures">
          <div>Тапсырысты қабылдады</div>
          <div>Клиенттің қолы</div>
        </div>

        <p style="text-align:center;margin-top:50px;color:#64748b">
          PRINTSPACE_KZ — сапалы баспа қызметі
        </p>

        <script>
          window.onload = function() { window.print(); };
        <\/script>
      </body>
      </html>
    `);

    popup.document.close();
  }

  function exportFinancePdf() {
    const popup = window.open("", "_blank", "width=900,height=750");

    if (!popup) {
      setError("Қалқымалы терезеге браузерден рұқсат беріңіз.");
      return;
    }

    const rows = periodOrders
      .map(
        (order) => `
          <tr>
            <td>#${order.id}</td>
            <td>${safe(formatDate(order.created_at))}</td>
            <td>${safe(order.customer_name)}</td>
            <td>${safe(order.status)}</td>
            <td class="number">${money(Number(order.total || 0))}</td>
          </tr>
        `
      )
      .join("");

    popup.document.write(`
      <!DOCTYPE html>
      <html lang="kk">
      <head>
        <meta charset="UTF-8">
        <title>PRINTSPACE_KZ — Қаржы есебі</title>
        <style>
          @page { size: A4 portrait; margin: 15mm; }
          body { font-family: Arial, sans-serif; color: #172033; }
          h1 { text-align: center; }
          .stats { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 25px 0; }
          .stat { border: 1px solid #cbd5e1; padding: 14px; }
          .value { font-size: 19px; font-weight: bold; margin-top: 8px; }
          table { width: 100%; border-collapse: collapse; font-size: 11px; }
          th, td { border: 1px solid #cbd5e1; padding: 8px; }
          th { background: #eff6ff; }
          .number { text-align: right; }
          @media print { button { display: none; } }
        </style>
      </head>
      <body>
        <h1>PRINTSPACE_KZ</h1>
        <p style="text-align:center">Қаржы және тапсырыстар есебі</p>
        <p>Есеп кезеңі: ${safe(reportFrom)} — ${safe(reportTo)}</p>

        <div class="stats">
          <div class="stat">Тапсырыстар саны<div class="value">${periodOrders.length}</div></div>
          <div class="stat">Жалпы тапсырыс сомасы<div class="value">${money(periodTotal)}</div></div>
          <div class="stat">Аяқталған тапсырыстар түсімі<div class="value">${money(completedRevenue)}</div></div>
          <div class="stat">Орташа чек<div class="value">${money(averageOrder)}</div></div>
        </div>

        <h3>Тапсырыстар тізімі</h3>
        <table>
          <thead>
            <tr>
              <th>№</th><th>Күні</th><th>Клиент</th><th>Мәртебесі</th><th>Сомасы</th>
            </tr>
          </thead>
          <tbody>
            ${rows || '<tr><td colspan="5">Тапсырыс жоқ</td></tr>'}
          </tbody>
        </table>

        <br>
        <button onclick="window.print()">PDF ретінде сақтау</button>
        <script>
          window.onload = function() { window.print(); };
        <\/script>
      </body>
      </html>
    `);

    popup.document.close();
  }

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        Әкімші аккаунты тексерілуде...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800 md:flex">
      <aside className="w-full bg-slate-950 p-6 text-white md:min-h-screen md:w-64">
        <h1 className="text-2xl font-bold">
          PRINTSPACE<span className="text-blue-400">_KZ</span>
        </h1>

        <p className="mb-8 mt-2 text-xs text-slate-400">ADMIN PANEL</p>

        <nav className="space-y-2">
          {menu.map((item) => (
            <button
              key={item.id}
              onClick={() => setActive(item.id)}
              className={`w-full rounded-xl px-4 py-3 text-left ${
                active === item.id
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <span className="mr-3">{item.icon}</span>
              {item.title}
            </button>
          ))}
        </nav>

        <button
          onClick={logout}
          className="mt-8 w-full rounded-xl bg-slate-800 px-4 py-3 text-left hover:bg-red-700"
        >
          Шығу
        </button>

        <p className="mt-10 text-xs text-slate-500">
          PRINTSPACE_KZ © 2026
        </p>
      </aside>

      <section className="min-w-0 flex-1 p-5 md:p-10">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Басқару жүйесі</p>
            <h2 className="mt-1 text-3xl font-bold">
              {menu.find((item) => item.id === active)?.title}
            </h2>
          </div>

          <div className="rounded-xl bg-white px-4 py-3 shadow-sm">
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-green-500" />
            Admin
          </div>
        </header>

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            Қате: {error}
            <button
              onClick={() => setError("")}
              className="ml-3 font-bold"
            >
              Жабу
            </button>
          </div>
        )}

        {active === "dashboard" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Барлық тапсырыс", String(orders.length)],
                ["Жаңа тапсырыс", String(newOrders)],
                ["Тауарлар саны", String(products.length)],
                ["Жалпы тапсырыс сомасы", money(totalRevenue)],
              ].map(([title, value]) => (
                <div key={title} className="rounded-2xl bg-white p-6 shadow-sm">
                  <p className="text-sm text-slate-500">{title}</p>
                  <p className="my-3 text-2xl font-bold">{value}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-sm text-slate-500">Аяқталған тапсырыстар</p>
                <p className="mt-3 text-3xl font-bold">{completedAll.length}</p>
              </div>
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-sm text-slate-500">Аяқталған тапсырыстар түсімі</p>
                <p className="mt-3 text-3xl font-bold">{money(completedRevenueAll)}</p>
              </div>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="mb-4 flex justify-between">
                <h3 className="text-lg font-bold">Соңғы тапсырыстар</h3>
                <button onClick={() => setActive("orders")} className="text-blue-600">
                  Барлығын көру →
                </button>
              </div>

              {orders.slice(0, 5).map((order) => (
                <div key={order.id} className="flex flex-wrap justify-between gap-3 border-b py-4 last:border-0">
                  <div>
                    <p className="font-semibold">{order.customer_name}</p>
                    <p className="text-sm text-slate-500">№{order.id} · {formatDate(order.created_at)}</p>
                  </div>
                  <p className="font-bold">{money(Number(order.total || 0))}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {active === "orders" && (
          <div className="rounded-2xl bg-white p-5 shadow-sm md:p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xl font-bold">Барлық тапсырыс ({orders.length})</h3>
              <button onClick={loadOrders} className="rounded-xl bg-blue-600 px-5 py-3 text-white">
                Жаңарту
              </button>
            </div>

            {ordersLoading ? (
              <p>Тапсырыстар жүктелуде...</p>
            ) : orders.length === 0 ? (
              <p className="py-8 text-slate-500">Әзірге тапсырыстар жоқ.</p>
            ) : (
              <div className="space-y-5">
                {orders.map((order) => (
                  <div key={order.id} className="rounded-2xl border p-5">
                    <div className="flex flex-wrap justify-between gap-4">
                      <div>
                        <p className="text-sm text-slate-400">Тапсырыс №{order.id}</p>
                        <h4 className="text-lg font-bold">{order.customer_name}</h4>
                        <a href={`tel:${order.phone}`} className="text-blue-600">{order.phone}</a>
                      </div>
                      <div className="text-sm text-slate-500">
                        {formatDate(order.created_at)}
                      </div>
                    </div>

                    <div className="my-4 border-t" />
                    <h5 className="mb-3 font-semibold">Тапсырыс құрамы</h5>

                    {getOrderItems(order.items).map((item, index) => (
                      <div key={index} className="flex justify-between gap-3 py-1 text-sm">
                        <span>{itemName(item)}</span>
                        <span>
                          {itemQuantity(item)} × {money(itemPrice(item))}
                          {" = "}
                          {money(itemQuantity(item) * itemPrice(item))}
                        </span>
                      </div>
                    ))}

                    {order.comment && (
                      <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">
                        <b>Ескерту:</b> {order.comment}
                      </p>
                    )}

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t pt-4">
                      <div>
                        <p className="text-sm text-slate-500">Жалпы сома</p>
                        <p className="text-xl font-bold text-blue-700">
                          {money(Number(order.total || 0))}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={order.status || "Жаңа тапсырыс"}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                          className="rounded-xl border p-2 text-sm"
                        >
                          <option value="Жаңа тапсырыс">Жаңа тапсырыс</option>
                          <option value="Қабылданды">Қабылданды</option>
                          <option value="Дайындалуда">Дайындалуда</option>
                          <option value="Дайын">Дайын</option>
                          <option value="Аяқталды">Аяқталды</option>
                          <option value="Бас тартылды">Бас тартылды</option>
                        </select>

                        <button
                          onClick={() => printInvoice(order)}
                          className="rounded-xl bg-blue-600 px-4 py-2 text-sm text-white"
                        >
                          Накладной PDF
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {active === "products" && (
          <>
            <div className="mb-6 rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="mb-5 text-lg font-bold">
                {editingId ? "Тауарды өзгерту" : "Жаңа тауар қосу"}
              </h3>

              <form onSubmit={saveProduct} className="grid gap-4 md:grid-cols-2">
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Тауар атауы" className="rounded-xl border p-3" />
                <input value={price} onChange={(e) => setPrice(e.target.value)} type="number" min="0" placeholder="Бағасы (теңге)" className="rounded-xl border p-3" />
                <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Санаты" className="rounded-xl border p-3" />
                <input value={priceLabel} onChange={(e) => setPriceLabel(e.target.value)} placeholder="Баға түсіндірмесі" className="rounded-xl border p-3" />
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Сипаттамасы" className="rounded-xl border p-3 md:col-span-2" />

                <div className="rounded-xl border border-dashed border-slate-300 p-4 md:col-span-2">
                  <label className="mb-3 block text-sm font-semibold">
                    Тауар суреті (PNG, JPG, WEBP · ең көбі 5 МБ)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingImage}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) uploadProductImage(file);
                      e.currentTarget.value = "";
                    }}
                    className="block w-full text-sm"
                  />
                  {uploadingImage && (
                    <p className="mt-3 text-sm text-blue-600">Сурет жүктелуде...</p>
                  )}
                  {imageUrl && (
                    <div className="mt-4 flex flex-wrap items-center gap-4">
                      <img
                        src={imageUrl}
                        alt="Тауар суретінің алдын ала көрінісі"
                        className="h-28 w-28 rounded-xl border object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setImageUrl("")}
                        className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
                      >
                        Суретті алып тастау
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 md:col-span-2">
                  <button type="submit" disabled={uploadingImage} className="rounded-xl bg-blue-600 px-6 py-3 text-white disabled:opacity-50">
                    {editingId ? "Өзгерісті сақтау" : "Тауар қосу"}
                  </button>
                  {editingId && (
                    <button type="button" onClick={clearForm} className="rounded-xl bg-slate-200 px-6 py-3">
                      Болдырмау
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="mb-5 flex justify-between">
                <h3 className="text-lg font-bold">Барлық тауар ({products.length})</h3>
                <button onClick={loadProducts} className="rounded-lg bg-slate-100 px-4 py-2">
                  Жаңарту
                </button>
              </div>

              {loading ? (
                <p>Тауарлар жүктелуде...</p>
              ) : products.length === 0 ? (
                <p className="text-slate-500">Тауар табылмады.</p>
              ) : (
                <div className="space-y-3">
                  {products.map((product) => (
                    <div key={product.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4">
                      <div className="flex items-center gap-4">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="h-16 w-16 rounded-xl border object-cover"
                          />
                        ) : (
                          <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-blue-50 text-2xl">
                            🖨️
                          </div>
                        )}
                        <div>
                          <h4 className="font-semibold">{product.name}</h4>
                          <p className="text-sm text-slate-500">{product.category}</p>
                          <p className="mt-1 font-medium text-blue-700">
                            {product.price_label || money(Number(product.price || 0))}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => startEdit(product)} className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700">
                          Өзгерту
                        </button>
                        <button onClick={() => deleteProduct(product.id)} className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                          Өшіру
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {active === "finance" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm">
              <div>
                <h3 className="text-lg font-bold">Қаржы есебі</h3>
                <p className="text-sm text-slate-500">Есеп кезеңін таңдаңыз</p>
              </div>

              <div className="flex flex-wrap items-end gap-3">
                <label className="text-sm">
                  Басталу күні
                  <input type="date" value={reportFrom} onChange={(e) => setReportFrom(e.target.value)} className="mt-1 block rounded-xl border p-2" />
                </label>
                <label className="text-sm">
                  Аяқталу күні
                  <input type="date" value={reportTo} min={reportFrom} onChange={(e) => setReportTo(e.target.value)} className="mt-1 block rounded-xl border p-2" />
                </label>
                <button onClick={exportFinancePdf} className="rounded-xl bg-blue-600 px-5 py-3 text-white">
                  PDF есеп
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Тапсырыстар саны", String(periodOrders.length)],
                ["Жалпы тапсырыс сомасы", money(periodTotal)],
                ["Аяқталған тапсырыстар түсімі", money(completedRevenue)],
                ["Орташа чек", money(averageOrder)],
              ].map(([title, value]) => (
                <div key={title} className="rounded-2xl bg-white p-6 shadow-sm">
                  <p className="text-sm text-slate-500">{title}</p>
                  <p className="mt-3 text-2xl font-bold">{value}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl bg-green-50 p-5">
                <p className="text-sm text-green-700">Аяқталған тапсырыс</p>
                <p className="mt-2 text-3xl font-bold text-green-800">{completedOrders.length}</p>
              </div>
              <div className="rounded-2xl bg-blue-50 p-5">
                <p className="text-sm text-blue-700">Орындалуда</p>
                <p className="mt-2 text-3xl font-bold text-blue-800">{inProgressOrders}</p>
              </div>
              <div className="rounded-2xl bg-red-50 p-5">
                <p className="text-sm text-red-700">Бас тартылған</p>
                <p className="mt-2 text-3xl font-bold text-red-800">{cancelledOrders}</p>
              </div>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="mb-5 text-lg font-bold">Соңғы 6 айдың статистикасы</h3>
              <div className="space-y-4">
                {monthlyStats.map((month, index) => (
                  <div key={index}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span>{month.label}</span>
                      <span>{money(month.total)} · {month.count} тапсырыс</span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-blue-600"
                        style={{ width: `${(month.total / maxMonthRevenue) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <h3 className="mb-4 text-lg font-bold">Көп сатылған тауарлар</h3>
                {topProducts.length === 0 ? (
                  <p className="text-sm text-slate-500">Тауар статистикасы жоқ.</p>
                ) : (
                  topProducts.map((item) => (
                    <div key={item.name} className="flex justify-between gap-3 border-b py-3 text-sm">
                      <span>{item.name}</span>
                      <span className="text-right font-semibold">
                        {item.quantity} дана · {money(item.revenue)}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-sm">
                <h3 className="mb-4 text-lg font-bold">Үздік клиенттер</h3>
                {topCustomers.length === 0 ? (
                  <p className="text-sm text-slate-500">Клиент статистикасы жоқ.</p>
                ) : (
                  topCustomers.map((customer) => (
                    <div key={customer.name} className="flex justify-between gap-3 border-b py-3 text-sm">
                      <div>
                        <p className="font-semibold">{customer.name}</p>
                        <p className="text-slate-500">{customer.phone}</p>
                        <p className="text-slate-500">{customer.orders} тапсырыс</p>
                      </div>
                      <p className="font-bold">{money(customer.total)}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="mb-4 text-lg font-bold">Тапсырыстар мәртебесі</h3>
              {statusStats.map((item) => (
                <div key={item.status} className="flex justify-between border-b py-3 text-sm">
                  <span>{item.status}</span>
                  <b>{item.count}</b>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="mb-4 text-lg font-bold">Кезеңдегі барлық тапсырыс</h3>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead>
                    <tr className="border-b text-slate-500">
                      <th className="p-3">№</th>
                      <th className="p-3">Күні</th>
                      <th className="p-3">Клиент</th>
                      <th className="p-3">Мәртебесі</th>
                      <th className="p-3 text-right">Сомасы</th>
                    </tr>
                  </thead>
                  <tbody>
                    {periodOrders.map((order) => (
                      <tr key={order.id} className="border-b">
                        <td className="p-3">#{order.id}</td>
                        <td className="p-3">{formatDate(order.created_at)}</td>
                        <td className="p-3">{order.customer_name}</td>
                        <td className="p-3">{order.status}</td>
                        <td className="p-3 text-right font-semibold">{money(Number(order.total || 0))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {active === "invoices" && (
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h3 className="mb-2 text-xl font-bold">Клиент накладнойлары</h3>
            <p className="mb-5 text-sm text-slate-500">
              Әр тапсырысқа жеке A4 форматындағы накладной шығарылады.
            </p>

            {orders.length === 0 ? (
              <p className="text-slate-500">Тапсырыстар әлі жоқ.</p>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <div key={order.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4">
                    <div>
                      <p className="font-bold">{order.customer_name}</p>
                      <p className="text-sm text-slate-500">
                        №{order.id} · {formatDate(order.created_at)}
                      </p>
                      <p className="text-sm text-slate-500">
                        {getOrderItems(order.items).length} түрлі тауар · {money(Number(order.total || 0))}
                      </p>
                    </div>
                    <button
                      onClick={() => printInvoice(order)}
                      className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
                    >
                      PDF накладной шығару
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
