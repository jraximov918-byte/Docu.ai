"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Archive, ChevronDown, Clock3, Download, FilePlus2, FileText, Folder,
  Languages, LayoutDashboard, LogOut, Menu, Settings, Sparkles, Upload, WandSparkles,
  X,
} from "lucide-react";

type DocumentItem = { id: number; title: string; type: string; content: string; created_at: string };

export default function Dashboard() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [content, setContent] = useState("");
  const [language, setLanguage] = useState("uz");
  const [status, setStatus] = useState("");
  const [sidebar, setSidebar] = useState(false);

  async function load() {
    const res = await fetch("/api/documents");
    if (res.ok) {
      const data = await res.json();
      setDocuments(data.documents);
    } else if (res.status === 401) window.location.href = "/login";
  }

  useEffect(() => { load(); }, []);

  async function generate() {
    if (!prompt.trim()) return setStatus("Avval hujjat mavzusini kiriting");
    setStatus("Hujjat tayyorlanmoqda...");
    const res = await fetch("/api/ai/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, language, action: "generate" }),
    });
    const data = await res.json();
    if (!res.ok) setStatus(data.error || "AI ulanmadi");
    else {
      setContent(data.content);
      setTitle(prompt.slice(0, 50));
      setStatus("Hujjat tayyor");
    }
  }

  async function save() {
    if (!title.trim() || !content.trim()) return setStatus("Sarlavha va matn majburiy");
    const res = await fetch("/api/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content, language, type: "AI hujjat" }),
    });
    if (res.ok) { setStatus("Saqlangan"); load(); }
  }

  async function exportDocument(format: "docx" | "pdf") {
    if (!content.trim()) return setStatus("Avval hujjat matnini yarating");
    setStatus(`${format.toUpperCase()} tayyorlanmoqda...`);
    const res = await fetch("/api/documents/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title || "DocuAI hujjati", content, format }),
    });
    if (!res.ok) { setStatus("Faylni yuklab bo‘lmadi"); return; }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${title || "docuai"}.${format}`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb]">
      <aside className={`fixed inset-y-0 left-0 z-50 w-[250px] border-r border-slate-200 bg-white transition-transform ${sidebar ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}>
        <div className="flex h-[72px] items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2"><span className="grid size-9 place-items-center rounded-lg bg-[#1d64c5] text-white"><FileText size={18} /></span><b className="text-lg">DocuAI</b></Link>
          <button onClick={() => setSidebar(false)} className="lg:hidden"><X size={18} /></button>
        </div>
        <nav className="space-y-1 px-3">
          <Link href="/dashboard" className="flex items-center gap-3 rounded-lg bg-blue-50 px-3 py-3 text-sm font-semibold text-[#1d64c5]"><LayoutDashboard size={18} /> Panel</Link>
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-600"><FilePlus2 size={18} /> Yangi hujjat</button>
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-600"><Archive size={18} /> Arxiv</button>
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-600"><Folder size={18} /> Shablonlar</button>
        </nav>
        <div className="absolute bottom-5 left-3 right-3">
          <div className="mb-3 rounded-xl border border-slate-200 p-3">
            <p className="text-xs font-bold">FREE rejasi</p>
            <div className="mt-2 h-1.5 rounded-full bg-slate-100"><div className="h-full w-1/4 rounded-full bg-[#1d64c5]" /></div>
            <p className="mt-2 text-[11px] text-slate-500">5 ta hujjatdan 2 tasi ishlatilgan</p>
          </div>
          <button onClick={logout} className="flex w-full items-center gap-3 px-3 py-2 text-sm text-slate-600"><LogOut size={18} /> Chiqish</button>
        </div>
      </aside>

      <div className="lg:pl-[250px]">
        <header className="flex h-[72px] items-center justify-between border-b border-slate-200 bg-white px-5 lg:px-8">
          <button onClick={() => setSidebar(true)} className="lg:hidden"><Menu /></button>
          <div><p className="text-xs text-slate-400">Xush kelibsiz</p><b>DocuAI paneli</b></div>
          <div className="flex items-center gap-3">
            <button className="hidden items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold sm:flex"><Languages size={15} /> O‘zbekcha <ChevronDown size={13} /></button>
            <span className="grid size-9 place-items-center rounded-full bg-[#dfeafd] text-sm font-bold text-[#1d64c5]">D</span>
          </div>
        </header>

        <div className="p-5 lg:p-8">
          <div className="mb-6 flex items-end justify-between">
            <div><p className="text-sm text-slate-500">Boshqaruv paneli</p><h1 className="mt-1 text-2xl font-bold">Yangi hujjat yarating</h1></div>
            <button onClick={save} className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold shadow-sm">Saqlash</button>
          </div>

          <div className="grid gap-5 xl:grid-cols-[350px_1fr]">
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2 font-bold"><Sparkles size={18} className="text-[#1d64c5]" /> AI yaratish</div>
                <label className="mt-5 block text-xs font-bold text-slate-500">HUJJAT MAVZUSI</label>
                <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} className="mt-2 min-h-28 w-full resize-none rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-400" placeholder="Masalan: Ishga qabul qilish to'g'risida ariza..." />
                <label className="mt-4 block text-xs font-bold text-slate-500">TIL</label>
                <select value={language} onChange={(e) => setLanguage(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm">
                  <option value="uz">O‘zbekcha</option><option value="ru">Русский</option><option value="en">English</option>
                </select>
                <button onClick={generate} className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1d64c5] text-sm font-semibold text-white"><WandSparkles size={16} /> Hujjat yaratish</button>
              </div>
              {status && <p className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700">{status}</p>}
            </div>

            <div className="min-h-[560px] rounded-2xl border border-slate-200 bg-white">
              <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4">
                <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full max-w-md text-sm font-semibold outline-none" placeholder="Hujjat nomi" />
                <div className="flex gap-2">
                  <button onClick={() => exportDocument("pdf")} className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold"><Download size={14} /> PDF</button>
                  <button onClick={() => exportDocument("docx")} className="flex items-center gap-1.5 rounded-lg bg-[#17233a] px-3 py-2 text-xs font-semibold text-white"><Download size={14} /> DOCX</button>
                </div>
              </div>
              <textarea value={content} onChange={(e) => setContent(e.target.value)} className="h-[500px] w-full resize-none p-6 text-[15px] leading-7 outline-none" placeholder="Yaratilgan hujjat matni shu yerda paydo bo‘ladi..." />
            </div>
          </div>

          <div className="mt-8">
            <h2 className="mb-4 flex items-center gap-2 font-bold"><Clock3 size={18} /> So‘nggi hujjatlar</h2>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {documents.length === 0 ? (
                <p className="p-8 text-center text-sm text-slate-400">Hali saqlangan hujjatlar yo‘q</p>
              ) : documents.slice(0, 6).map((doc) => (
                <button key={doc.id} onClick={() => { setTitle(doc.title); setContent(doc.content); }} className="flex w-full items-center justify-between border-b border-slate-100 px-5 py-4 text-left last:border-0 hover:bg-slate-50">
                  <span className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-lg bg-blue-50 text-[#1d64c5]"><FileText size={17} /></span><span><b className="block text-sm">{doc.title}</b><small className="text-slate-400">{doc.type}</small></span></span>
                  <span className="text-xs text-slate-400">{new Date(doc.created_at).toLocaleDateString()}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
