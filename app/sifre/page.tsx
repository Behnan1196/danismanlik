"use client";

import { useState } from "react";
import { supabase } from "@/lib/store";

export default function PasswordPage() {
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase().auth.updateUser({ password: pw });
    setMsg(error ? error.message : "Şifreniz güncellendi.");
  }
  return (
    <form className="panel pad stack" style={{ maxWidth: 420 }} onSubmit={submit}>
      <h1>Yeni şifre</h1>
      <label className="field" htmlFor="pw">Yeni şifre (en az 8 karakter)
        <input id="pw" type="password" autoComplete="new-password" minLength={8} required value={pw} onChange={(e) => setPw(e.target.value)} />
      </label>
      <button className="btn primary" type="submit">Şifreyi kaydet</button>
      {msg && <p className="note" role="status">{msg}</p>}
    </form>
  );
}
