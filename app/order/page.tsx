"use client";

import { useState } from "react";

export default function OrderPage() {
  const [service, setService] = useState("");
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [details, setDetails] = useState("");

  const sendOrder = () => {
    const message = `Сәлем! PRINTSPACE_KZ-ке тапсырыс бергім келеді.
Қызмет: ${service}
Өлшем: ${size || "Көрсетілмеген"}
Саны: ${quantity}
Қосымша ақпарат: ${details || "Жоқ"}`;

    window.open(
      `https://wa.me/77775413011?text=${encodeURIComponent(message)}`,
      "_blank"
    );
  };

  return (
    <main className="min-h-screen bg-[#f5f8ff] px-5 py-16 text-[#14234b]">
      <div className="mx-auto max-w-3xl">
        <p className="mb-3 text-sm font-bold tracking-[0.25em] text-blue-600">
          PRINTSPACE_KZ · ORDER
        </p>

        <h1 className="mb-4 text-4xl font-black md:text-6xl">
          Тапсырыс <span className="text-blue-600">беру.</span>
        </h1>

        <p className="mb-10 text-gray-500">
          Төмендегі ақпаратты толтырыңыз. Тапсырысыңыз WhatsApp арқылы жіберіледі.
        </p>

        <div className="space-y-6 rounded-3xl border border-gray-100 bg-white p-6 md:p-10">
          <div>
            <label className="mb-2 block font-semibold">Қызмет түрі</label>
            <select
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-blue-500"
            >
              <option value="">Қызметті таңдаңыз</option>
              <option>Фото басып шығару</option>
              <option>Құжат басып шығару</option>
              <option>Ламинация</option>
              <option>Сатин ленталар</option>
              <option>Шақыру билеттері</option>
              <option>Стикерлер</option>
              <option>Жеке қаптамалар</option>
              <option>Брошюра және журнал</option>
              <option>Түптеу</option>
              <option>Басқа қызмет</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-semibold">
              Өлшем / формат
            </label>
            <input
              value={size}
              onChange={(e) => setSize(e.target.value)}
              placeholder="Мысалы: 10×15, A4, A5..."
              className="w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold">Саны</label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold">
              Қосымша ақпарат
            </label>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Қандай түсті, дизайн, қағаз түрі немесе басқа қалауыңыз..."
              rows={4}
              className="w-full rounded-xl border border-gray-200 p-4 outline-none focus:border-blue-500"
            />
          </div>

          <button
            onClick={sendOrder}
            disabled={!service || !quantity || Number(quantity) < 1}
            className="w-full rounded-full bg-blue-600 py-4 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            WhatsApp арқылы тапсырыс жіберу ↗
          </button>
        </div>
      </div>
    </main>
  );
}