
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number | null;
  price_label: string | null;
  category: string | null;
  image_url?: string | null;
};

type CartItem = {
  product: Product;
  quantity: number;
};

export default function CatalogPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState("Барлығы");
  const [cart, setCart] = useState<Record<string, CartItem>>({});
  const [showCart, setShowCart] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [comment, setComment] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState("");

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      console.error(error);
      setError("Тауарларды жүктеу мүмкін болмады.");
    } else {
      setProducts(data || []);
    }

    setLoading(false);
  }

  const categories = [
    "Барлығы",
    ...(
      Array.from(
        new Set(products.map((p) => p.category).filter(Boolean))
      ) as string[]
    ),
  ];

  const filteredProducts =
    activeCategory === "Барлығы"
      ? products
      : products.filter((p) => p.category === activeCategory);

  const cartItems = Object.values(cart);

  const cartCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const totalPrice = cartItems.reduce(
    (sum, item) =>
      sum + (Number(item.product.price) || 0) * item.quantity,
    0
  );

  function getPrice(product: Product) {
    if (product.price_label?.trim()) {
      return product.price_label;
    }

    if (Number(product.price) > 0) {
      return `${Number(product.price).toLocaleString("ru-RU")} ₸`;
    }

    return "Бағасы келісім бойынша";
  }

  function addToCart(product: Product) {
    const id = String(product.id);

    setCart((previous) => ({
      ...previous,
      [id]: {
        product,
        quantity: (previous[id]?.quantity || 0) + 1,
      },
    }));

    setOrderSuccess(false);
  }

  function changeQuantity(id: string, amount: number) {
    setCart((previous) => {
      const item = previous[id];

      if (!item) return previous;

      const newQuantity = item.quantity + amount;

      if (newQuantity <= 0) {
        const updated = { ...previous };
        delete updated[id];
        return updated;
      }

      return {
        ...previous,
        [id]: { ...item, quantity: newQuantity },
      };
    });

    setOrderSuccess(false);
  }

  async function submitOrder() {
    setOrderError("");
    setWhatsappUrl("");
    setOrderSuccess(false);

    if (cartItems.length === 0) {
      setOrderError("Алдымен себетке тауар қосыңыз.");
      return;
    }

    if (!customerName.trim() || !phone.trim()) {
      setOrderError("Аты-жөніңіз бен телефон нөміріңізді енгізіңіз.");
      return;
    }

    if (phone.replace(/\D/g, "").length < 10) {
      setOrderError("Телефон нөмірін дұрыс енгізіңіз.");
      return;
    }

    setSubmitting(true);

    const orderItems = cartItems.map((item) => ({
      product_id: item.product.id,
      name: item.product.name,
      quantity: item.quantity,
      price: Number(item.product.price) || 0,
      price_label: getPrice(item.product),
    }));

    const { error } = await supabase.from("orders").insert({
      customer_name: customerName.trim(),
      phone: phone.trim(),
      items: orderItems,
      total: totalPrice,
      comment: comment.trim() || null,
      status: "Жаңа тапсырыс",
    });

    if (error) {
      console.error("Order error:", error);
      setOrderError(
        "Тапсырыс сақталмады. Қайта көріңіз немесе бізге WhatsApp арқылы жазыңыз."
      );
      setSubmitting(false);
      return;
    }

    const orderText = orderItems
      .map(
        (item) =>
          `${item.name} — ${item.quantity} дана, ${item.price_label}`
      )
      .join("\n");

    const message = `Сәлеметсіз бе! PRINTSPACE_KZ жаңа тапсырысы:\n\nКлиент: ${customerName}\nТелефон: ${phone}\n\nТапсырыс:\n${orderText}\n\nЖалпы сома: ${totalPrice.toLocaleString("ru-RU")} ₸\n\nҚосымша ақпарат: ${comment || "Жоқ"}`;

    const url = `https://wa.me/77775413011?text=${encodeURIComponent(message)}`;

    setWhatsappUrl(url);
    setOrderSuccess(true);
    setCart({});
    setCustomerName("");
    setPhone("");
    setComment("");
    setSubmitting(false);
  }

  return (
    <main className="min-h-screen bg-[#f7f9fc] px-5 py-12 text-[#101828] md:px-8 md:py-16">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <a
            href="/"
            className="text-lg font-black tracking-tight"
          >
            PRINTSPACE<span className="text-blue-600">_KZ</span>
          </a>

          <a
            href="/"
            className="text-sm font-semibold text-gray-500 hover:text-blue-600"
          >
            ← Басты бет
          </a>
        </div>

        <p className="mb-4 text-sm font-bold tracking-[0.25em] text-blue-600">
          PRINTSPACE_KZ · CATALOG
        </p>

        <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-5xl font-black tracking-tight md:text-7xl">
              Біздің <span className="text-blue-600">өнімдер.</span>
            </h1>

            <p className="mt-4 max-w-md text-gray-500">
              Идеяңызға сай баспа қызметін таңдаңыз.
              Әр тапсырыс сіздің қалауыңыз бойынша жасалады.
            </p>
          </div>

          <button
            onClick={() => setShowCart(!showCart)}
            className="rounded-2xl bg-blue-600 px-6 py-4 font-bold text-white transition hover:bg-blue-700"
          >
            🛒 Себет ({cartCount})
          </button>
        </div>

        {/* CART */}
        {showCart && (
          <section className="mb-10 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:p-8">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-black">Себетім</h2>

              <button
                onClick={() => setShowCart(false)}
                className="text-2xl text-gray-500"
              >
                ×
              </button>
            </div>

            {cartItems.length === 0 ? (
              <p className="text-gray-500">
                Себетіңіз әзірге бос.
              </p>
            ) : (
              <>
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div
                      key={item.product.id}
                      className="flex flex-col justify-between gap-4 border-b pb-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <h3 className="font-bold">
                          {item.product.name}
                        </h3>

                        <p className="mt-1 text-sm text-blue-600">
                          {getPrice(item.product)}
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <button
                          onClick={() =>
                            changeQuantity(String(item.product.id), -1)
                          }
                          className="h-9 w-9 rounded-full bg-gray-100 font-bold"
                        >
                          −
                        </button>

                        <span className="font-bold">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() =>
                            changeQuantity(String(item.product.id), 1)
                          }
                          className="h-9 w-9 rounded-full bg-gray-100 font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 border-t pt-6">
                  <p className="text-sm text-gray-500">
                    Жалпы сома
                  </p>

                  <p className="mb-2 text-2xl font-black">
                    {totalPrice.toLocaleString("ru-RU")} ₸
                  </p>

                  <p className="mb-7 text-xs text-gray-400">
                    Келісімді бағалар тапсырыс кезінде нақтыланады.
                  </p>

                  <h3 className="mb-5 text-xl font-black">
                    Тапсырыс мәліметтері
                  </h3>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-semibold">
                        Аты-жөніңіз *
                      </label>

                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Аты-жөніңізді енгізіңіз"
                        className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold">
                        Телефон нөміріңіз *
                      </label>

                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+7 777 123 45 67"
                        className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="mb-2 block text-sm font-semibold">
                      Қосымша ақпарат
                    </label>

                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Тапсырыс туралы қосымша ақпарат..."
                      rows={3}
                      className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-blue-500"
                    />
                  </div>

                  {orderError && (
                    <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                      {orderError}
                    </p>
                  )}

                  <button
                    onClick={submitOrder}
                    disabled={submitting}
                    className="mt-6 w-full rounded-xl bg-blue-600 py-4 font-bold text-white transition hover:bg-blue-700 disabled:opacity-50"
                  >
                    {submitting
                      ? "Тапсырыс жіберілуде..."
                      : "Тапсырысты растау"}
                  </button>

                  <p className="mt-3 text-center text-xs text-gray-400">
                    Тапсырыс біздің жүйеге сақталады.
                  </p>
                </div>
              </>
            )}
          </section>
        )}

        {/* ORDER SUCCESS */}
        {orderSuccess && (
          <section className="mb-8 rounded-2xl border border-green-200 bg-green-50 p-6">
            <h2 className="text-xl font-black text-green-700">
              ✓ Тапсырысыңыз қабылданды!
            </h2>

            <p className="mt-2 text-green-700">
              Тапсырыс жүйеге сәтті сақталды. Жақын арада сізбен байланысамыз.
            </p>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-block rounded-xl bg-green-600 px-6 py-3 font-bold text-white"
            >
              WhatsApp арқылы да жіберу ↗
            </a>
          </section>
        )}

        {/* CATEGORIES */}
        <div className="mb-10 flex flex-wrap gap-3">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`rounded-full border px-6 py-3 transition-all ${
                activeCategory === category
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-gray-200 bg-white text-gray-600 hover:border-blue-500"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* LOADING */}
        {loading && (
          <div className="py-20 text-center text-gray-500">
            Тауарлар жүктелуде...
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="mb-8 rounded-2xl bg-red-50 p-6 text-red-600">
            {error}

            <button
              onClick={loadProducts}
              className="mt-3 block font-bold underline"
            >
              Қайта жүктеу
            </button>
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && products.length === 0 && (
          <p className="py-20 text-center text-gray-500">
            Әзірге тауарлар жоқ.
          </p>
        )}

        {/* PRODUCTS */}
        {!loading && !error && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product, index) => (
              <div
                key={product.id}
                className="group overflow-hidden rounded-3xl border border-gray-100 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {/* PRODUCT IMAGE */}
                <div className="mb-6 flex h-52 w-full items-center justify-center overflow-hidden rounded-2xl bg-blue-50">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <span className="text-6xl">🖨️</span>
                  )}
                </div>

                <p className="mb-3 text-xs font-bold text-blue-600">
                  {String(index + 1).padStart(2, "0")} /{" "}
                  {(product.category || "Баспа").toUpperCase()}
                </p>

                <h2 className="mb-3 text-xl font-bold">
                  {product.name}
                </h2>

                <p className="mb-5 min-h-12 text-sm leading-6 text-gray-500">
                  {product.description || "Сапалы баспа қызметі."}
                </p>

                <p className="mb-6 text-lg font-black text-blue-700">
                  {getPrice(product)}
                </p>

                <button
                  onClick={() => addToCart(product)}
                  className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700"
                >
                  + Себетке қосу
                </button>

                <a
                  href={`https://wa.me/77775413011?text=${encodeURIComponent(
                    `Сәлеметсіз бе! ${product.name} қызметіне тапсырыс бергім келеді.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 block text-center text-sm text-gray-500 transition hover:text-blue-600"
                >
                  Жеке тапсырыс беру ↗
                </a>
              </div>
            ))}
          </div>
        )}

        {/* CUSTOM ORDER */}
        <div className="mt-16 rounded-[32px] bg-[#172f68] p-10 text-white md:p-14">
          <p className="mb-5 text-xs font-bold tracking-[0.3em] text-blue-300">
            YOUR IDEA — OUR PRINT
          </p>

          <h2 className="mb-6 max-w-3xl text-3xl font-black md:text-5xl">
            Өз идеяңызды бізбен бірге жүзеге асырыңыз.
          </h2>

          <p className="mb-8 max-w-xl text-blue-100">
            Керекті өнімді таппадыңыз ба? Біз сізге жеке дизайн және арнайы
            тапсырыс дайындаймыз.
          </p>

          <a
            href="https://wa.me/77775413011"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-full bg-white px-7 py-4 font-bold text-[#172f68] transition hover:bg-blue-50"
          >
            Жеке тапсырыс беру ↗
          </a>
        </div>

        {/* FOOTER */}
        <footer className="mt-12 flex flex-col justify-between gap-4 border-t border-gray-200 pt-7 sm:flex-row sm:items-center">
          <p className="font-black">
            PRINTSPACE<span className="text-blue-600">_KZ</span>
          </p>

          <p className="text-xs text-gray-400">
            © 2026 PRINTSPACE_KZ · Барлық құқықтар қорғалған
          </p>

          <a
            href="https://instagram.com/printspace_kz"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold hover:text-blue-600"
          >
            Instagram ↗
          </a>
        </footer>
      </div>
    </main>
  );
}
