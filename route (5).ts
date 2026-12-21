"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight, BadgeCheck, BriefcaseBusiness, ChevronDown, FileCheck2,
  FileText, Languages, LayoutTemplate, Menu, Scale, ShieldCheck,
  Sparkles, WandSparkles, X,
} from "lucide-react";

const copy = {
  uz: {
    navTools: "Vositalar", navPricing: "Narxlar", navLogin: "Kirish",
    navStart: "Bepul boshlash", badge: "DocuAI bilan sun'iy intellekt",
    title1: "Hujjatlar uchun bir", title2: "aqlli hamkor",
    desc: "Ariza, shartnoma, hujjat va hisobotlarni professional ko'rinishda yaratish, tahrirlash va tarjima qilish — bir necha soniyada.",
    try: "Bepul sinab ko'ring", demo: "Qanday ishlaydi",
    trust: "Soz faylni import qilish, 3 tilni qo'llab-quvvatlash",
  },
  ru: {
    navTools: "Инструменты", navPricing: "Цены", navLogin: "Войти",
    navStart: "Начать бесплатно", badge: "Искусственный интеллект от DocuAI",
    title1: "Умный помощник", title2: "для всех документов",
    desc: "Создавайте, редактируйте и переводите заявления, договоры, отчеты и документы в профессиональном формате за секунды.",
    try: "Попробовать бесплатно", demo: "Как это работает",
    trust: "Импорт PDF и Word, поддержка 3 языков",
  },
  en: {
    navTools: "Tools", navPricing: "Pricing", navLogin: "Sign in",
    navStart: "Start for free", badge: "AI-powered document assistant",
    title1: "A smart partner", title2: "for every document",
    desc: "Create, edit and translate applications, contracts, reports and documents in a professional format in seconds.",
    try: "Try for free", demo: "See how it works",
    trust: "Import PDF and Word, support for 3 languages",
  },
};

const tools = [
  { icon: Sparkles, title: "AI hujjat yaratish", text: "Sodda so‘zdan tayyor professional hujjat", color: "blue" },
  { icon: FileText, title: "Ariza va taklif", text: "Rasmiy arizalar uchun tayyor shablonlar", color: "violet" },
  { icon: LayoutTemplate, title: "Shablonlar kutubxonasi", text: "Sud, ish, biznes va ta'lim shablonlari", color: "orange" },
  { icon: Languages, title: "Ko'p tilli tarjima", text: "O‘zbek, rus va ingliz tillari orasida", color: "green" },
  { icon: WandSparkles, title: "Matnni yaxshilash", text: "Tahrirlash, formatlash va xatolarni to'g'rilash", color: "pink" },
  { icon: ShieldCheck, title: "Xavfsiz saqlash", text: "Hujjatlar hisobingizda himoyalangan holda", color: "cyan" },
];

export default function Home() {
  const [lang, setLang] = useState<"uz" | "ru" | "en">("uz");
  const [menuOpen, setMenuOpen] = useState(false);
  const t = copy[lang];

  return (
    <main className="min-h-screen overflow-hidden bg-[#fbfcfe] text-[#172033]">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <nav className="mx-auto flex h-[76px] max-w-[1180px] items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-[#1967d2] text-white shadow-sm">
              <FileText size={19} strokeWidth={2.4} />
            </span>
            <span className="text-[21px] font-bold tracking-tight">Docu<span className="text-[#1967d2]">AI</span></span>
          </Link>
          <div className="hidden items-center gap-8 md:flex">
            <a href="#tools" className="text-sm font-medium text-slate-600 hover:text-[#1967d2]">{t.navTools}</a>
            <a href="#pricing" className="text-sm font-medium text-slate-600 hover:text-[#1967d2]">{t.navPricing}</a>
            <Link href="/login" className="text-sm font-semibold text-slate-700">{t.navLogin}</Link>
            <button onClick={() => setLang(lang === "uz" ? "ru" : lang === "ru" ? "en" : "uz")} className="flex items-center gap-1 text-sm font-semibold text-slate-600">
              {lang.toUpperCase()} <ChevronDown size={14} />
            </button>
            <Link href="/login" className="rounded-xl bg-[#17233a] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2456a6]">
              {t.navStart}
            </Link>
          </div>
          <button aria-label="Menu" onClick={() => setMenuOpen(!menuOpen)} className="md:hidden">
            {menuOpen ? <X /> : <Menu />}
          </button>
        </nav>
        {menuOpen && (
          <div className="border-t border-slate-100 bg-white px-5 py-4 md:hidden">
            <div className="flex flex-col gap-4">
              <a href="#tools" onClick={() => setMenuOpen(false)}>Vositalar</a>
              <a href="#pricing" onClick={() => setMenuOpen(false)}>Narxlar</a>
              <Link href="/login">Kirish</Link>
            </div>
          </div>
        )}
      </header>

      <section className="relative mx-auto max-w-[1180px] px-5 pb-16 pt-32 md:pt-36">
        <div className="hero-grid absolute left-1/2 top-14 -z-10 h-[610px] w-[1180px] -translate-x-1/2 opacity-55" />
        <div className="grid items-center gap-12 md:grid-cols-[1.05fr_.95fr]">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/80 px-3 py-1.5 text-xs font-semibold text-[#3569b1]">
              <Sparkles size={14} /> {t.badge}
            </div>
            <h1 className="max-w-[620px] text-[46px] font-bold leading-[1.05] tracking-[-0.045em] md:text-[68px]">
              {t.title1}<br /><span className="text-[#2d67ba]">{t.title2}</span>
            </h1>
            <p className="mt-7 max-w-[560px] text-[17px] leading-7 text-slate-600 md:text-[18px]">{t.desc}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login" className="flex items-center gap-2 rounded-xl bg-[#1d64c5] px-6 py-4 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(29,100,197,.22)] transition hover:-translate-y-0.5">
                {t.try} <ArrowRight size={17} />
              </Link>
              <Link href="/dashboard" className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-4 text-sm font-semibold text-slate-700 shadow-sm">
                {t.demo}
              </Link>
            </div>
            <div className="mt-5 flex items-center gap-2 text-xs font-medium text-slate-500">
              <BadgeCheck size={15} className="text-emerald-500" /> {t.trust}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[470px]">
            <div className="absolute -left-5 top-16 z-10 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold shadow-lg">
              <span className="mr-2 inline-block size-2 rounded-full bg-emerald-500" /> Tayyorgarlik 100%
            </div>
            <div className="absolute -right-3 bottom-12 z-10 rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-lg">
              <div className="flex items-center gap-2 text-xs"><Scale size={15} className="text-[#2d67ba]" /><b>Huquqiy ariza</b></div>
            </div>
            <div className="rounded-[24px] border border-slate-200/80 bg-white p-5 shadow-[0_24px_70px_rgba(30,65,120,.13)]">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2"><span className="grid size-8 place-items-center rounded-lg bg-blue-50 text-[#2866b9]"><Sparkles size={16} /></span><b className="text-sm">AI yordamchi</b></div>
                <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-600">FAOL</span>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-[#f8fafc] p-4">
                <p className="text-xs font-semibold text-slate-500">NIMA YARATISH KERAK?</p>
                <p className="mt-3 rounded-lg bg-white p-3 text-sm text-slate-700 shadow-sm">Ishga ariza: bosh buxgalterni lavozimiga</p>
                <div className="mt-3 flex gap-2">
                  <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px]">O‘zbekcha</span>
                  <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px]">Rasmiy uslub</span>
                </div>
              </div>
              <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1d64c5] py-3 text-sm font-semibold text-white">
                <WandSparkles size={16} /> Hujjat yaratish
              </button>
            </div>
          </div>
        </div>
      </section>

      <section id="tools" className="mx-auto max-w-[1180px] px-5 py-16">
        <div className="text-center">
          <p className="text-sm font-bold text-[#2d67ba]">HAMMA VOSITALAR BIRJOYDA</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-[42px]">Hujjat uchun kerak bo‘lgan hammasi</h2>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <div key={tool.title} className="group rounded-2xl border border-slate-200/80 bg-white p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_16px_40px_rgba(30,65,120,.08)]">
              <div className={`tool-icon ${tool.color}`}><tool.icon size={21} /></div>
              <h3 className="mt-5 text-[16px] font-bold">{tool.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">{tool.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" className="border-y border-slate-100 bg-white py-16">
        <div className="mx-auto max-w-[1180px] px-5">
          <h2 className="text-center text-3xl font-bold">Shaffof va sodda narxlar</h2>
          <div className="mx-auto mt-10 grid max-w-[900px] gap-5 md:grid-cols-3">
            {[["FREE", "$0", "5 ta hujjat / oy"], ["STANDARD", "$5", "100 ta hujjat / oy"], ["PRO", "$10", "Cheksiz hujjatlar"]].map((plan, i) => (
              <div key={plan[0]} className={`rounded-2xl border p-6 ${i === 1 ? "border-blue-500 shadow-[0_16px_40px_rgba(29,100,197,.12)]" : "border-slate-200"}`}>
                {i === 1 && <span className="float-right rounded-full bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-600">OMMABOP</span>}
                <p className="text-xs font-bold text-slate-500">{plan[0]}</p>
                <p className="mt-4 text-4xl font-bold">{plan[1]}<span className="text-sm font-normal text-slate-400"> / oy</span></p>
                <p className="mt-4 text-sm text-slate-600">{plan[2]}</p>
                <Link href="/login" className={`mt-6 block rounded-xl py-3 text-center text-sm font-semibold ${i === 1 ? "bg-[#1d64c5] text-white" : "border border-slate-200"}`}>
                  Tanlash
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-[#172033] py-8 text-white">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between px-5 text-sm">
          <b>DocuAI</b><span className="text-slate-400">© 2026 DocuAI</span>
        </div>
      </footer>
    </main>
  );
}
