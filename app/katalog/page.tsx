"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useData } from "@/components/Providers";
import { limitTxt, oranTxt, programStatus } from "@/lib/logic";

const FKEY = "danismanlik-katalog-filtre";
type F = { q: string; kurum: string; kat: string; durum: string };

function initial(): F {
  try { return { q: "", kurum: "", kat: "", durum: "", ...JSON.parse(sessionStorage.getItem(FKEY) || "{}") }; } catch { return { q: "", kurum: "", kat: "", durum: "" }; }
}

export default function CatalogPage() {
  const { programs } = useData();
  const [f, setF] = useState<F>(initial);
  const upd = (k: keyof F, v: string) => {
    const n = { ...f, [k]: v };
    setF(n);
    try { sessionStorage.setItem(FKEY, JSON.stringify(n)); } catch {}
  };
  const kurumlar = useMemo(() => [...new Set(programs.map((p) => p.kurum))].sort((a, b) => a.localeCompare(b, "tr")), [programs]);
  const kats = useMemo(() => [...new Set(programs.flatMap((p) => p.kategori))].sort((a, b) => a.localeCompare(b, "tr")), [programs]);
  const rows = programs
    .map((p) => ({ p, st: programStatus(p) }))
    .filter(({ p, st }) => {
      if (f.kurum && p.kurum !== f.kurum) return false;
      if (f.kat && !p.kategori.includes(f.kat)) return false;
      if (f.durum === "acik" && st.key !== "acik") return false;
      if (f.durum === "kapali" && st.key !== "kapali") return false;
      if (f.durum === "tahmini" && !["tahmini", "yakinda"].includes(st.key)) return false;
      if (f.durum === "dogrulanmadi" && p.dogrulandi) return false;
      if (f.q && !(p.ad + " " + p.kurum + " " + p.digerSartlar).toLocaleLowerCase("tr").includes(f.q.toLocaleLowerCase("tr"))) return false;
      return true;
    })
    .sort((a, b) => a.p.kurum.localeCompare(b.p.kurum, "tr") || a.p.ad.localeCompare(b.p.ad, "tr"));

  return (
    <>
      <div className="head">
        <div className="sub"><h1>Program kataloğu</h1><span className="muted">{rows.length} / {programs.length} program</span></div>
        <Link className="btn" href="/katalog/yeni">Program ekle</Link>
      </div>
      <div className="filters">
        <label className="q" htmlFor="f-q">Ara<input id="f-q" type="search" value={f.q} placeholder="Program, kurum, şart" onChange={(e) => upd("q", e.target.value)} /></label>
        <label htmlFor="f-kurum">Kurum<select id="f-kurum" value={f.kurum} onChange={(e) => upd("kurum", e.target.value)}><option value="">Tümü</option>{kurumlar.map((k) => <option key={k}>{k}</option>)}</select></label>
        <label htmlFor="f-kat">Kategori<select id="f-kat" value={f.kat} onChange={(e) => upd("kat", e.target.value)}><option value="">Tümü</option>{kats.map((k) => <option key={k}>{k}</option>)}</select></label>
        <label htmlFor="f-durum">Durum<select id="f-durum" value={f.durum} onChange={(e) => upd("durum", e.target.value)}>
          <option value="">Tümü</option><option value="acik">Şu an açık</option><option value="tahmini">4 ay içinde bekleniyor</option><option value="kapali">Kapandı</option><option value="dogrulanmadi">✱ Doğrulanmadı</option>
        </select></label>
      </div>
      <div className="panel tbl-wrap">
        <table>
          <thead><tr><th>Program</th><th>Kurum</th><th>Destek</th><th className="r">Oran</th><th className="r">Üst limit</th><th>Başvuru</th></tr></thead>
          <tbody>{rows.map(({ p, st }) => (
            <tr key={p.id}>
              <td><Link href={`/katalog/${p.id}`}>{p.ad}</Link>{!p.dogrulandi && <> <span className="chip warn" title="Doğrulanmadı">✱</span></>}</td>
              <td>{p.kurum}</td><td>{p.destekTuru.join(", ")}</td>
              <td className="r num">{oranTxt(p)}</td><td className="r num">{limitTxt(p)}</td>
              <td><span className={`chip ${st.cls}`}>{st.txt}</span></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <div className="plist">{rows.map(({ p, st }) => (
        <Link key={p.id} href={`/katalog/${p.id}`} className="panel pcard">
          <div className="kurum">{p.kurum}</div>
          <b>{p.ad}{!p.dogrulandi && <span className="chip warn" style={{ marginLeft: 6 }}>✱</span>}</b>
          <div className="row2"><span>Oran <span className="num">{oranTxt(p)}</span></span><span>Limit <span className="num">{limitTxt(p)}</span></span></div>
          <div><span className={`chip ${st.cls}`}>{st.txt}</span></div>
        </Link>
      ))}</div>
      <p className="muted small" style={{ marginTop: 10 }}>✱ Oran veya limit resmi metinden doğrulanmadı.</p>
    </>
  );
}
