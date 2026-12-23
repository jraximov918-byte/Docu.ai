"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Mode = "login" | "register" | "verify" | "resend" | "forgot" | "reset";
const headings: Record<Mode, string> = {
  login: "Аккаунтга кириш", register: "Рўйхатдан ўтиш", verify: "Электрон почтани тасдиқлаш",
  resend: "Тасдиқлаш хатини қайта юбориш", forgot: "Паролни тиклаш", reset: "Янги пароль ўрнатиш",
};
const buttons: Record<Mode, string> = {
  login: "Кириш", register: "Аккаунт яратиш", verify: "Тасдиқлаш",
  resend: "Хатни қайта юбориш", forgot: "Тиклаш ҳаволасини юбориш", reset: "Паролни сақлаш",
};
const inputClass = "mt-1 w-full rounded-lg border border-slate-300 p-3 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100";
export default function LoginPage() {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.hash.slice(1));
    const action = params.get("mode");
    const value = params.get("token");
    if ((action === "verify" || action === "reset") && value) {
      setMode(action);
      setToken(value);
    }
  }, []);

  function switchMode(next: Mode) {
    setMode(next); setError(""); setMessage(""); setPassword(""); setConfirm(""); setToken("");
    if (location.hash) history.replaceState(null, "", location.pathname);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setMessage("");
    if (mode === "reset" && password !== confirm) { setError("Пароллар бир хил бўлиши керак."); return; }
    if ((mode === "register" || mode === "reset") && new TextEncoder().encode(password).length > 72) {
      setError("Пароль жуда узун. Кўпи билан 72 байт."); return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/auth/" + mode, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, token }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Хатолик юз берди.");
      if (mode === "login") { location.href = "/dashboard"; return; }
      if (mode === "verify" || mode === "reset") {
        switchMode("login");
      } else {
        setPassword(""); setConfirm("");
      }
      setMessage(result.message || "Сўров қабул қилинди.");
    } catch (err) { setError(err instanceof Error ? err.message : "Хатолик."); }
    finally { setBusy(false); }
  }

  const needsEmail = ["login", "register", "resend", "forgot"].includes(mode);
  const needsPassword = ["login", "register", "verify", "reset"].includes(mode);
  const newPassword = mode === "register" || mode === "reset";

  return <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
    <form onSubmit={submit} className="w-full max-w-md rounded-2xl border bg-white p-8 shadow-sm">
      <Link href="/" className="font-bold text-blue-600">← DocuAI</Link>
      <h1 className="mt-6 text-2xl font-bold">{headings[mode]}</h1>
      {mode === "verify" && <p className="mt-3 text-sm text-slate-600">Аккаунт учун аввал танланган паролни киритинг.</p>}
      {mode === "register" && <p className="mt-3 text-sm text-slate-600">Электрон почтангизни хат орқали тасдиқлашингиз керак.</p>}
      {mode === "register" && <label className="mt-5 block text-sm font-medium">Исм
        <input required maxLength={100} autoComplete="name" value={name} onChange={e => setName(e.target.value)} className={inputClass}/>
      </label>}
      {needsEmail && <label className="mt-4 block text-sm font-medium">Электрон почта
        <input required type="email" maxLength={254} autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className={inputClass}/>
      </label>}
      {needsPassword && <label className="mt-4 block text-sm font-medium">{newPassword ? "Янги пароль (камида 12 белги)" : "Пароль"}
        <input required type="password" minLength={newPassword ? 12 : 1} maxLength={72} autoComplete={newPassword ? "new-password" : "current-password"} value={password} onChange={e => setPassword(e.target.value)} className={inputClass}/>
      </label>}
      {mode === "reset" && <label className="mt-4 block text-sm font-medium">Паролни такрорланг
        <input required type="password" autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} className={inputClass}/>
      </label>}
      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {message && <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{message}</p>}
      <button type="submit" disabled={busy || ((mode === "verify" || mode === "reset") && !token)} className="mt-5 w-full rounded-lg bg-blue-600 p-3 font-semibold text-white disabled:opacity-50">{busy ? "Кутинг..." : buttons[mode]}</button>
      <div className="mt-5 flex flex-col gap-3 text-center text-sm text-blue-700">
        {mode !== "login" && <button disabled={busy} type="button" onClick={() => switchMode("login")}>Аккаунтга кириш</button>}
        {mode === "login" && <button disabled={busy} type="button" onClick={() => switchMode("register")}>Янги аккаунт очиш</button>}
        {(mode === "login" || mode === "register" || mode === "verify") && <button disabled={busy} type="button" onClick={() => switchMode("resend")}>Тасдиқлаш хатини қайта юбориш</button>}
        {mode !== "forgot" && mode !== "reset" && <button disabled={busy} type="button" onClick={() => switchMode("forgot")}>Паролни унутдим</button>}
      </div>
    </form>
  </main>;
}
