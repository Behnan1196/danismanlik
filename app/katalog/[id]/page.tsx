"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useData } from "@/components/Providers";
import ProgramForm from "@/components/ProgramForm";
import { fmtDate, limitTxt, oranTxt, programStatus } from "@/lib/logic";

export default function ProgramPage() {
  const { id } = useParams<{ id: string }>();
  const { programs } = useData();
  const [edit, setEdit] = useState(false);
  if (id === "yeni") return <ProgramForm />;
  const p = programs.find((x) => x.id === id);
  if (!p) return <div className="panel pad">Program bulunamadı. <Link href="/katalog">Kataloğa dön</Link></div>;
  if (edit) return <ProgramForm program={p} onDone={() => setEdit(false)} />;

  const st = programStatus(p);
  const row = (k: string, v: React.ReactNode) => <><dt>{k}</dt><dd>{v}</dd></>;
  return (
    <div style={{ maxWidth: 760 }} className="stack">
      <Link className="back" href="/katalog">← Katalog</Link>
      <div className="head" style={{ marginBottom: 0 }}>
        <div><div className="kurum">{p.kurum}</div><h1>{p.ad}</h1></div>
        <button className="btn" onClick={() => setEdit(true)}>Düzenle</button>
      </div>
      <div className="chips">
        <span className={`chip ${st.cls}`}>{st.txt}</span>
        {p.dogrulandi ? <span className="chip ok">Doğrulandı</span> : <span className="chip warn">✱ Doğrulanmadı</span>}
      </div>
      <div className="panel pad">
        <dl className="facts">
          {row("Kategori", p.kategori.join(", "))}
          {row("Karşıladığı ihtiyaçlar", p.ihtiyac.join(", "))}
          {row("Destek türü", p.destekTuru.join(", "))}
          {row("Hedef kitle", p.hedefKitle.join(", "))}
          {row("Ölçek", p.olcek.join(", ") || "Sınır yok")}
          {row("Sektör", p.sektor.join(", "))}
          {row("Bölge", p.bolge.join(", "))}
          {row("Firma yaşı", p.firmaYasiMaxYil != null ? `En fazla ${p.firmaYasiMaxYil} yıl` : "Sınır yok")}
          {row("Çalışan", p.calisanMin != null || p.calisanMax != null ? <span className="num">{p.calisanMin ?? 0}–{p.calisanMax ?? "∞"}</span> : "Sınır yok")}
          {row("Destek oranı", <span className="num">{oranTxt(p)}</span>)}
          {row("Üst limit", <span className="num">{limitTxt(p)}</span>)}
          {row("Başvuru", p.basvuru.tip + (p.basvuru.acilis ? " · açılış " + fmtDate(p.basvuru.acilis) : "") + (p.basvuru.kapanis ? " · son " + fmtDate(p.basvuru.kapanis) : ""))}
          {row("Ortaklık", p.ortaklik?.gerekli ? "Gerekli: " + (p.ortaklik.not || "") : "Gerekmiyor")}
          {row("Diğer şartlar", p.digerSartlar || "—")}
          {row("Son kontrol", fmtDate(p.sonKontrol))}
        </dl>
      </div>
      {(p.gecmisCagrilar || []).length > 0 && (
        <div className="panel pad">
          <div className="label" style={{ marginBottom: 6 }}>Geçmiş çağrılar{p.yillik ? " · her yıl tekrarlanıyor" : ""}</div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, display: "flex", flexDirection: "column", gap: 4 }}>
            {p.gecmisCagrilar!.map((g, i) => <li key={i}><b className="num">{g.yil}</b>{g.kapanis ? " · son başvuru " + fmtDate(g.kapanis) : ""} · {g.not}</li>)}
          </ul>
        </div>
      )}
      <a className="btn" style={{ alignSelf: "start" }} href={p.kaynak} target="_blank" rel="noopener noreferrer">Resmi kaynağı aç ↗</a>
    </div>
  );
}
