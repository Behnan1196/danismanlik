"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { isDemo, store, supabase, type Data } from "@/lib/store";
import type { Musteri, Program, Soru } from "@/lib/types";
import Login from "./Login";

type Ctx = Data & {
  demo: boolean;
  email: string | null;
  selected: string | null;
  select(id: string): void;
  saveClient(c: Musteri | Omit<Musteri, "id">): Promise<Musteri>;
  deleteClient(id: string): Promise<void>;
  setTrack(cid: string, pid: string, asama: string | null): Promise<void>;
  saveProgram(p: Program): Promise<void>;
  deleteProgram(id: string): Promise<void>;
  saveSoru(q: Omit<Soru, "id" | "olusturuldu"> & { id?: string }): Promise<Soru>;
  deleteSoru(id: string): Promise<void>;
  signOut(): Promise<void>;
};

const DataCtx = createContext<Ctx | null>(null);
export const useData = () => {
  const c = useContext(DataCtx);
  if (!c) throw new Error("useData outside provider");
  return c;
};

const SEL_KEY = "danismanlik-secili-musteri";

export default function Providers({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(isDemo ? null : undefined);
  const [data, setData] = useState<Data | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [notTeam, setNotTeam] = useState(false);

  useEffect(() => {
    if (isDemo) return;
    const sb = supabase();
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  const loggedIn = isDemo || !!session;

  useEffect(() => {
    if (!loggedIn) return;
    let alive = true;
    (async () => {
      try {
        if (!isDemo) {
          const { data: me, error } = await supabase().from("ekip").select("email").limit(1);
          if (error) throw error;
          if (!me?.length) { if (alive) setNotTeam(true); return; }
        }
        const d = await store.load();
        if (!alive) return;
        setData(d);
        let sel: string | null = null;
        try { sel = localStorage.getItem(SEL_KEY); } catch {}
        setSelected(d.clients.some((c) => c.id === sel) ? sel : d.clients[0]?.id ?? null);
      } catch (e) {
        if (alive) setErr((e as Error).message);
      }
    })();
    return () => { alive = false; };
  }, [loggedIn]);

  const select = useCallback((id: string) => {
    setSelected(id);
    try { localStorage.setItem(SEL_KEY, id); } catch {}
  }, []);

  const run = useCallback(async <T,>(fn: () => Promise<T>): Promise<T> => {
    try { setErr(null); return await fn(); }
    catch (e) { setErr((e as Error).message); throw e; }
  }, []);

  if (session === undefined) return <div className="wrap center muted">Yükleniyor…</div>;
  if (!loggedIn) return <Login />;
  if (notTeam)
    return (
      <div className="wrap center">
        <div className="panel pad stack">
          <h2>Erişim yok</h2>
          <p className="muted">{session?.user.email} ekip listesinde değil. Yöneticiden Supabase&apos;deki <code>ekip</code> tablosuna e-postanızı eklemesini isteyin.</p>
          <button className="btn" onClick={() => supabase().auth.signOut()}>Çıkış yap</button>
        </div>
      </div>
    );
  if (!data) return <div className="wrap center muted">{err ? "Veri yüklenemedi: " + err : "Veriler yükleniyor…"}</div>;

  const ctx: Ctx = {
    ...data,
    demo: isDemo,
    email: session?.user.email ?? null,
    selected,
    select,
    async saveClient(c) {
      const rec = await run(() => store.saveClient(c));
      setData((d) => d && { ...d, clients: d.clients.some((x) => x.id === rec.id) ? d.clients.map((x) => (x.id === rec.id ? rec : x)) : [...d.clients, rec] });
      return rec;
    },
    async deleteClient(id) {
      await run(() => store.deleteClient(id));
      setData((d) => {
        if (!d) return d;
        const tracks = { ...d.tracks };
        delete tracks[id];
        return { ...d, clients: d.clients.filter((x) => x.id !== id), tracks };
      });
      if (selected === id) setSelected(data.clients.find((x) => x.id !== id)?.id ?? null);
    },
    async setTrack(cid, pid, asama) {
      await run(() => store.setTrack(cid, pid, asama));
      setData((d) => {
        if (!d) return d;
        const m = { ...(d.tracks[cid] || {}) };
        if (asama) m[pid] = asama; else delete m[pid];
        return { ...d, tracks: { ...d.tracks, [cid]: m } };
      });
    },
    async saveProgram(p) {
      await run(() => store.saveProgram(p));
      setData((d) => d && { ...d, programs: d.programs.some((x) => x.id === p.id) ? d.programs.map((x) => (x.id === p.id ? p : x)) : [...d.programs, p] });
    },
    async deleteProgram(id) {
      await run(() => store.deleteProgram(id));
      setData((d) => d && { ...d, programs: d.programs.filter((x) => x.id !== id) });
    },
    async saveSoru(q) {
      const rec = await run(() => store.saveSoru(q));
      setData((d) => d && { ...d, sorular: d.sorular.some((x) => x.id === rec.id) ? d.sorular.map((x) => (x.id === rec.id ? rec : x)) : [rec, ...d.sorular] });
      return rec;
    },
    async deleteSoru(id) {
      await run(() => store.deleteSoru(id));
      setData((d) => d && { ...d, sorular: d.sorular.filter((x) => x.id !== id) });
    },
    async signOut() {
      if (!isDemo) await supabase().auth.signOut();
      setData(null);
    },
  };

  return (
    <DataCtx.Provider value={ctx}>
      {err && <div className="toast" role="alert">İşlem kaydedilemedi: {err} <button className="btn" onClick={() => setErr(null)}>Kapat</button></div>}
      {children}
    </DataCtx.Provider>
  );
}
