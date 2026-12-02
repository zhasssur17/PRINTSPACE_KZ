
"use client";

import { useState } from "react";
import { motion } from "framer-motion";

export default function Home() {
  const [lang, setLang] = useState<"KZ" | "RU">("KZ");
  const [menuOpen, setMenuOpen] = useState(false);
  const kz = lang === "KZ";

  const services = [
    {
      icon: "📸",
      title: kz ? "Фото басып шығару" : "Печать фотографий",
      desc: kz ? "10×15, A5, A4 және кез келген өлшем" : "10×15, A5, A4 и любые размеры",
    },
    {
      icon: "🖨️",
      title: kz ? "Құжаттар басып шығару" : "Печать документов",
      desc: kz ? "Ақ-қара және түрлі-түсті басып шығару" : "Чёрно-белая и цветная печать",
    },
    {
      icon: "✨",
      title: "Ламинация",
      desc: kz ? "Жылтыр, күңгірт және берік қорғаныс" : "Глянцевая, матовая и защитная",
    },
    {
      icon: "🎀",
      title: kz ? "Сатин ленталар" : "Сатиновые ленты",
      desc: kz ? "Есімдер мен арнайы мәтіндер" : "Имена и персональные надписи",
    },
    {
      icon: "💌",
      title: kz ? "Шақыру & стикерлер" : "Приглашения & стикеры",
      desc: kz ? "Ерекше күндерге арналған дизайн" : "Дизайн для особенных событий",
    },
    {
      icon: "🎁",
      title: kz ? "Жеке қаптамалар" : "Персональная упаковка",
      desc: kz ? "Kinder, сыйлық және креативті қаптама" : "Kinder, подарочная и креативная упаковка",
    },
    {
      icon: "📚",
      title: kz ? "Брошюра & журнал" : "Брошюры & журналы",
      desc: kz ? "Фотоальбом, журнал, жинақ" : "Фотоальбомы, журналы, сборники",
    },
    {
      icon: "📎",
      title: kz ? "Түптеу" : "Переплёт",
      desc: kz ? "Құжат, кітап және материалдарды түптеу" : "Переплёт документов, книг и материалов",
    },
  ];

  const closeMenu = () => setMenuOpen(false);

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f8f9fc] text-[#101828]">
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-gray-200/70 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 md:px-10 md:py-4">
          <a href="#" className="text-lg font-black tracking-[-1px] sm:text-xl">
            PRINTSPACE<span className="text-blue-600">_KZ</span>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
            <a href="/catalog" className="transition hover:text-blue-600">
              {kz ? "Каталог" : "Каталог"}
            </a>
            <a href="#services" className="transition hover:text-blue-600">
              {kz ? "Қызметтер" : "Услуги"}
            </a>
            <a href="#about" className="transition hover:text-blue-600">
              {kz ? "Біз туралы" : "О нас"}
            </a>
            <a href="#contact" className="transition hover:text-blue-600">
              {kz ? "Байланыс" : "Контакты"}
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setLang(kz ? "RU" : "KZ")}
              className="rounded-full border border-gray-200 px-3 py-2 text-xs font-bold transition hover:border-blue-600 hover:text-blue-600"
            >
              {kz ? "KZ / RU" : "RU / KZ"}
            </button>

            <a
              href="https://wa.me/77775413011"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 sm:inline-flex"
            >
              {kz ? "Тапсырыс беру ↗" : "Заказать ↗"}
            </a>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Мәзірді ашу"
              aria-expanded={menuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-xl md:hidden"
            >
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-gray-100 bg-white px-5 py-5 shadow-lg md:hidden">
            <div className="flex flex-col gap-4 text-sm font-semibold">
              <a href="/catalog" onClick={closeMenu}>
                {kz ? "Каталог" : "Каталог"}
              </a>
              <a href="#services" onClick={closeMenu}>
                {kz ? "Қызметтер" : "Услуги"}
              </a>
              <a href="#about" onClick={closeMenu}>
                {kz ? "Біз туралы" : "О нас"}
              </a>
              <a href="#contact" onClick={closeMenu}>
                {kz ? "Байланыс" : "Контакты"}
              </a>
              <a
                href="https://wa.me/77775413011"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 rounded-full bg-blue-600 px-5 py-3 text-center text-white"
              >
                {kz ? "WhatsApp арқылы тапсырыс беру ↗" : "Заказать через WhatsApp ↗"}
              </a>
            </div>
          </nav>
        )}
      </header>

      {/* HERO */}
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:py-16 md:grid-cols-2 md:items-center md:gap-12 md:px-10 md:py-24">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-[11px] font-semibold text-blue-700 sm:text-xs">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            {kz ? "Түркістан • Баспа студиясы" : "Туркестан • Print studio"}
          </div>

          <h1 className="text-[clamp(3.2rem,12vw,5.5rem)] font-black leading-[0.98] tracking-[-3px] md:text-7xl">
            IDEA.
            <br />
            PRINT.
            <br />
            <span className="text-blue-600">INSPIRE.</span>
          </h1>

          <p className="mt-6 max-w-lg text-sm leading-7 text-gray-500 sm:text-base md:mt-7 md:text-lg">
            {kz
              ? "Идеяңызды сапалы баспа өніміне айналдырамыз. Әр деталь — сіз үшін."
              : "Превращаем ваши идеи в качественную печатную продукцию. Каждая деталь — для вас."}
          </p>

          <div className="mt-7 flex flex-col gap-3 min-[420px]:flex-row md:mt-9">
            <a
              href="/catalog"
              className="inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-4 text-sm font-bold text-white transition hover:bg-blue-700 sm:px-7"
            >
              {kz ? "Каталогты көру ↗" : "Смотреть каталог ↗"}
            </a>

            <a
              href="https://wa.me/77775413011"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-full border border-gray-200 bg-white px-6 py-4 text-sm font-bold transition hover:border-blue-500 sm:px-7"
            >
              WhatsApp ↗
            </a>
          </div>

          <div className="mt-9 flex gap-8 sm:mt-12 sm:gap-10">
            <div>
              <p className="text-2xl font-black sm:text-3xl">∞</p>
              <p className="mt-1 text-[11px] text-gray-500 sm:text-xs">
                {kz ? "Шексіз идеялар" : "Безграничные идеи"}
              </p>
            </div>
            <div>
              <p className="text-2xl font-black sm:text-3xl">100%</p>
              <p className="mt-1 text-[11px] text-gray-500 sm:text-xs">
                {kz ? "Жеке көзқарас" : "Индивидуальный подход"}
              </p>
            </div>
          </div>
        </motion.div>

        {/* VISUAL COLLAGE */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="relative mx-auto min-h-[340px] w-full max-w-[520px] overflow-hidden rounded-[28px] bg-[#e9efff] p-4 sm:min-h-[440px] sm:rounded-[32px] sm:p-6 md:min-h-[540px]"
        >
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-blue-300/50 blur-3xl" />
          <div className="absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-white blur-3xl" />

          <motion.div
            animate={{ y: [0, -8, 0], rotate: [3, 5, 3] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute right-4 top-8 z-10 w-[43%] rounded-2xl bg-white p-2 shadow-xl sm:right-10 sm:top-12 sm:w-56 sm:p-3"
          >
            <div className="flex h-32 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-800 text-5xl sm:h-52 sm:text-6xl">
              🖼️
            </div>
            <p className="mt-2 text-xs font-bold sm:mt-3 sm:text-sm">PHOTO PRINT</p>
            <p className="mt-1 text-[10px] text-gray-400 sm:text-xs">
              Your memories, printed.
            </p>
          </motion.div>

          <motion.div
            animate={{ y: [0, 10, 0], rotate: [-5, -3, -5] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-8 left-4 z-20 w-[46%] rounded-2xl bg-white p-2 shadow-2xl sm:bottom-16 sm:left-12 sm:w-56 sm:p-3"
          >
            <div className="flex h-32 flex-col items-center justify-center rounded-xl bg-[#142b61] text-white sm:h-48">
              <span className="text-3xl sm:text-4xl">✳</span>
              <span className="mt-2 text-[10px] font-black tracking-[3px] sm:mt-3 sm:text-xs sm:tracking-[4px]">
                PRINTSPACE
              </span>
              <span className="mt-1 text-[8px] tracking-widest text-blue-200">
                MADE WITH LOVE
              </span>
            </div>
            <p className="mt-2 text-xs font-bold sm:mt-3 sm:text-sm">
              SPECIAL DESIGN
            </p>
          </motion.div>

          <motion.div
            animate={{ rotate: [7, 10, 7], y: [0, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-20 right-3 rounded-xl bg-blue-600 px-3 py-3 text-white shadow-lg sm:bottom-24 sm:right-12 sm:px-5 sm:py-4"
          >
            <p className="text-[9px] font-medium opacity-70 sm:text-xs">CREATE</p>
            <p className="text-sm font-black tracking-tight sm:text-xl">
              YOUR IDEA.
            </p>
          </motion.div>

          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-7xl font-black text-blue-200/40 sm:text-[100px]">
            PS
          </div>
        </motion.div>
      </section>

      {/* SERVICES */}
      <section id="services" className="bg-white px-5 py-16 sm:py-20 md:px-10 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-black tracking-[3px] text-blue-600 sm:text-xs sm:tracking-[4px]">
                {kz ? "БІЗДІҢ ҚЫЗМЕТТЕР" : "OUR SERVICES"}
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-[-1.5px] sm:mt-4 sm:text-4xl md:text-6xl md:tracking-[-2px]">
                {kz ? "Не басып шығарамыз?" : "Что мы печатаем?"}
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-gray-500">
              {kz
                ? "Қарапайым құжаттан ерекше сыйлыққа дейін — барлығы бір жерде."
                : "От обычного документа до особенного подарка — всё в одном месте."}
            </p>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:mt-12 sm:gap-4 lg:grid-cols-4">
            {services.map((service, i) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="group rounded-2xl border border-gray-100 bg-[#fafbfe] p-5 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:bg-blue-50 sm:rounded-3xl sm:p-6"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm transition group-hover:scale-110 sm:h-14 sm:w-14">
                  {service.icon}
                </div>
                <h3 className="mt-4 text-base font-bold sm:mt-6 sm:text-lg">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {service.desc}
                </p>
                <a
                  href="/catalog"
                  className="mt-5 inline-block text-sm font-bold text-blue-600 hover:text-blue-800"
                >
                  {kz ? "Каталогтан көру ↗" : "Смотреть в каталоге ↗"}
                </a>
              </motion.div>
            ))}
          </div>

          <div className="mt-8 text-center sm:mt-10">
            <a
              href="/catalog"
              className="inline-flex w-full items-center justify-center rounded-full border border-blue-600 px-7 py-4 text-sm font-bold text-blue-600 transition hover:bg-blue-600 hover:text-white sm:w-auto sm:px-8"
            >
              {kz ? "Барлық өнімдерді көру ↗" : "Посмотреть все товары ↗"}
            </a>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="px-5 py-16 sm:py-20 md:px-10 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-2 md:items-center md:gap-10">
          <div className="rounded-[26px] bg-[#142b61] p-7 text-white sm:rounded-[32px] sm:p-10 md:p-14">
            <p className="text-xs font-bold tracking-[4px] text-blue-300">
              PRINTSPACE_KZ
            </p>
            <h2 className="mt-5 text-3xl font-black leading-tight tracking-[-1px] sm:text-4xl md:text-5xl">
              {kz
                ? "Сіз ойлайсыз. Біз басып шығарамыз."
                : "Вы придумываете. Мы печатаем."}
            </h2>
            <p className="mt-5 text-sm leading-7 text-blue-100/70">
              {kz
                ? "Сапа, креатив және ұқыптылық — әр тапсырысымыздың негізі. Біз әр идеяға ерекше көңіл бөлеміз."
                : "Качество, креатив и аккуратность — основа каждого заказа. Мы уделяем внимание каждой идее."}
            </p>
          </div>

          <div className="space-y-6 sm:space-y-7">
            {[
              {
                n: "01",
                t: kz ? "Сапалы баспа" : "Качественная печать",
                d: kz
                  ? "Әр материал мен детальға мұқият қараймыз."
                  : "Внимание к каждому материалу и детали.",
              },
              {
                n: "02",
                t: kz ? "Жеке дизайн" : "Индивидуальный дизайн",
                d: kz
                  ? "Сіздің қалауыңыз бойынша жасаймыз."
                  : "Создаём в соответствии с вашими пожеланиями.",
              },
              {
                n: "03",
                t: kz ? "Ұқыпты орындау" : "Аккуратное исполнение",
                d: kz
                  ? "Әр тапсырысқа жауапкершілікпен қараймыз."
                  : "Подходим к каждому заказу ответственно.",
              },
            ].map((item) => (
              <div
                key={item.n}
                className="flex gap-5 border-b border-gray-200 pb-6"
              >
                <span className="text-sm font-bold text-blue-600">{item.n}</span>
                <div>
                  <h3 className="font-bold">{item.t}</h3>
                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    {item.d}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="contact" className="px-5 pb-16 sm:pb-20 md:px-10 md:pb-28">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[26px] bg-blue-600 px-6 py-11 text-white sm:rounded-[32px] sm:px-10 sm:py-14 md:px-16 md:py-20">
          <p className="text-xs font-bold tracking-[4px] text-blue-200">
            LET&apos;S MAKE IT
          </p>
          <h2 className="mt-5 max-w-3xl text-3xl font-black tracking-[-1.5px] sm:text-4xl md:text-6xl md:tracking-[-2px]">
            {kz ? "Идеяңыз дайын ба?" : "Есть идея?"}
            <br />
            {kz ? "Бізге жіберіңіз." : "Давайте напечатаем."}
          </h2>
          <p className="mt-5 max-w-lg text-sm leading-6 text-blue-100">
            {kz
              ? "Бізбен байланысып, өз идеяңызды талқылаңыз. Оны бірге жүзеге асырайық."
              : "Свяжитесь с нами и расскажите о своей идее. Давайте воплотим её вместе."}
          </p>

          <div className="mt-7 flex flex-col gap-3 min-[420px]:flex-row sm:mt-8">
            <a
              href="/catalog"
              className="inline-flex items-center justify-center rounded-full bg-white px-7 py-4 text-sm font-bold text-blue-700 transition hover:-translate-y-1"
            >
              {kz ? "Каталогты ашу ↗" : "Открыть каталог ↗"}
            </a>
            <a
              href="https://wa.me/77775413011"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-full border border-white/40 px-7 py-4 text-sm font-bold text-white transition hover:-translate-y-1 hover:bg-white/10"
            >
              WhatsApp — {kz ? "бізге жазыңыз" : "написать нам"} ↗
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-gray-200 bg-white px-5 py-8 md:px-10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <p className="text-lg font-black tracking-[-1px]">
            PRINTSPACE<span className="text-blue-600">_KZ</span>
          </p>

          <p className="text-xs text-gray-400">
            © 2026 PRINTSPACE_KZ ·{" "}
            {kz ? "Барлық құқықтар қорғалған" : "Все права защищены"}
          </p>

          <div className="flex items-center gap-5 text-sm font-semibold">
            <a href="/catalog" className="transition hover:text-blue-600">
              {kz ? "Каталог" : "Каталог"}
            </a>
            <a
              href="https://instagram.com/printspace_kz"
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-blue-600"
            >
              Instagram ↗
            </a>
          </div>
        </div>
      </footer>

      {/* MOBILE WHATSAPP BUTTON */}
      <a
        href="https://wa.me/77775413011"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp арқылы жазу"
        className="fixed bottom-4 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-2xl text-white shadow-xl transition hover:scale-105 sm:hidden"
      >
        ☎
      </a>
    </main>
  );
}
