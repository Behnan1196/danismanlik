"use client";

import { useState } from "react";
import { supabase } from "@/lib/store";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const { error } = await supabase().auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setMsg(error.message === "Invalid login credentials" ? "E-posta veya şifre hatalı." : error.message);
  }

  async function reset() {
    if (!email.trim()) { setMsg("Önce e-posta adresinizi yazın."); return; }
    const { error } = await supabase().auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin + "/sifre" });
    setMsg(error ? error.message : "Şifre sıfırlama bağlantısı e-postanıza gönderildi.");
  }

  return (
    <main className="wrap login">
      <form className="panel pad stack" onSubmit={submit}>
        <div className="brand">Destek Eşleştirme<small>Ekip girişi</small></div>
        <label className="field" htmlFor="l-email">E-posta
          <input id="l-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="field" htmlFor="l-pass">Şifre
          <input id="l-pass" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button className="btn primary" type="submit" disabled={busy}>{busy ? "Giriş yapılıyor…" : "Giriş yap"}</button>
        <button className="btn link" type="button" onClick={reset}>Şifremi unuttum</button>
        {msg && <p className="note" role="status">{msg}</p>}
      </form>
    </main>
  );
}
