"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useData } from "./Providers";
import { LISTS } from "@/lib/logic";
import type { Program } from "@/lib/types";

const blank: Program = {
  id: "", kurum: "", ad: "", kategori: [], ihtiyac: [], destekTuru: ["Hibe"], hedefKitle: ["KOBİ"], olcek: [], sektor: ["Tümü"], bolge: ["Tüm Türkiye"],
  firmaYasiMaxYil: null, calisanMin: null, calisanMax: null, oranMin: null, oranMax: null, ustLimitTL: null, ustLimitDoviz: null,
  basvuru: { tip: "Çağrı", acilis: null, kapanis: null }, yillik: false, gecmisCagrilar: [], tahminiAcilis: null,
  digerSartlar: "", kaynak: "", sonKontrol: "", dogrulandi: false, anahtar: [], ortaklik: null,
};

const list = (s: FormDataEntryValue | null) => String(s ?? "").split(",").map((x) => x.trim()).filter(Boolean);
const slug = (s: string) =>
  s.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);

export default function ProgramForm({ program, onDone }: { program?: Program; onDone?: () => void }) {
  const p = program || blank;
  const isNew = !program;
  const { programs, saveProgram, deleteProgram } = useData();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const num = (k: string) => (fd.get(k) === "" || fd.get(k) == null ? null : Number(fd.get(k)));
    const str = (k: string) => (String(fd.get(k) ?? "").trim() || null);
    const sektor = fd.getAll("sektor").map(String);
    const gecmis = String(fd.get("gecmis") || "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
      const [yil, kapanis, ...not] = l.split("|").map((x) => x.trim());
      return { yil: Number(yil), kapanis: kapanis || null, not: not.join(" | ") };
    }).filter((g) => g.yil);
    let id = p.id;
    if (isNew) {
      const base = slug(String(fd.get("kurum")).split(" ")[0] + " " + String(fd.get("ad"))) || "program";
      id = base;
      for (let i = 2; programs.some((x) => x.id === id); i++) id = base + "-" + i;
    }
    const rec: Program = {
      ...p, id,
      ad: String(fd.get("ad")).trim(), kurum: String(fd.get("kurum")).trim(),
      kategori: list(fd.get("kategori")), destekTuru: list(fd.get("destekTuru")), anahtar: list(fd.get("anahtar")),
      ihtiyac: fd.getAll("ihtiyac").map(String), hedefKitle: fd.getAll("hedefKitle").map(String), olcek: fd.getAll("olcek").map(String),
      sektor: sektor.length ? sektor : ["Tümü"], bolge: list(fd.get("bolge")).length ? list(fd.get("bolge")) : ["Tüm Türkiye"],
      firmaYasiMaxYil: num("firmaYasiMaxYil"), calisanMin: num("calisanMin"), calisanMax: num("calisanMax"),
      oranMin: num("oranMin"), oranMax: num("oranMax"), ustLimitTL: num("ustLimitTL"),
      basvuru: { tip: String(fd.get("tip")), acilis: str("acilis"), kapanis: str("kapanis") },
      yillik: fd.get("yillik") === "on", tahminiAcilis: str("tahminiAcilis"), gecmisCagrilar: gecmis,
      digerSartlar: String(fd.get("digerSartlar")).trim(), kaynak: String(fd.get("kaynak")).trim(),
      dogrulandi: fd.get("dogrulandi") === "on", sonKontrol: new Date().toISOString().slice(0, 10),
      ortaklik: fd.get("ortakGerekli") === "on" ? { gerekli: true, enAzUlke: num("enAzUlke") ?? 1, not: String(fd.get("ortakNot")).trim() } : null,
    };
    setBusy(true);
    try {
      await saveProgram(rec);
      if (isNew) router.push(`/katalog/${id}`); else onDone?.();
    } catch { setBusy(false); }
  }

  async function onDelete() {
    setBusy(true);
    try { await deleteProgram(p.id); router.push("/katalog"); } catch { setBusy(false); }
  }

  const checks = (name: string, opts: string[], vals: string[]) => (
    <div className="checks">{opts.map((o, i) => (
      <label key={o} htmlFor={`pf-${name}-${i}`}><input id={`pf-${name}-${i}`} type="checkbox" name={name} value={o} defaultChecked={vals.includes(o)} />{o}</label>
    ))}</div>
  );

  return (
    <div style={{ maxWidth: 760 }}>
      {isNew ? <Link className="back" href="/katalog">← Katalog</Link> : <button className="btn link back" onClick={onDone}>← Vazgeç</button>}
      <h1 style={{ marginBottom: 14 }}>{isNew ? "Yeni program" : "Programı düzenle"}</h1>
      <form className="cf" onSubmit={onSubmit}>
        <label className="full" htmlFor="pf-ad">Program adı<input id="pf-ad" name="ad" required defaultValue={p.ad} /></label>
        <label className="full" htmlFor="pf-kurum">Kurum<input id="pf-kurum" name="kurum" required defaultValue={p.kurum} /></label>
        <label htmlFor="pf-kategori">Kategoriler (virgülle)<input id="pf-kategori" name="kategori" defaultValue={p.kategori.join(", ")} /></label>
        <label htmlFor="pf-destekTuru">Destek türü (virgülle)<input id="pf-destekTuru" name="destekTuru" defaultValue={p.destekTuru.join(", ")} /></label>
        <fieldset className="full"><legend className="label">Karşıladığı ihtiyaçlar</legend>{checks("ihtiyac", LISTS.ihtiyac, p.ihtiyac)}</fieldset>
        <fieldset className="full"><legend className="label">Hedef kitle</legend>{checks("hedefKitle", LISTS.tur, p.hedefKitle)}</fieldset>
        <fieldset className="full"><legend className="label">Ölçek (boş = sınır yok)</legend>{checks("olcek", LISTS.olcek, p.olcek)}</fieldset>
        <fieldset className="full"><legend className="label">Sektör (boş = tümü)</legend>{checks("sektor", LISTS.sektor, p.sektor.includes("Tümü") ? [] : p.sektor)}</fieldset>
        <label className="full" htmlFor="pf-bolge">Bölge: iller virgülle (boş = Tüm Türkiye)<input id="pf-bolge" name="bolge" defaultValue={p.bolge.includes("Tüm Türkiye") ? "" : p.bolge.join(", ")} /></label>
        <label htmlFor="pf-firmaYasi">En fazla firma yaşı (yıl)<input id="pf-firmaYasi" name="firmaYasiMaxYil" type="number" inputMode="numeric" defaultValue={p.firmaYasiMaxYil ?? ""} /></label>
        <label htmlFor="pf-calisanMin">Çalışan en az<input id="pf-calisanMin" name="calisanMin" type="number" inputMode="numeric" defaultValue={p.calisanMin ?? ""} /></label>
        <label htmlFor="pf-calisanMax">Çalışan en fazla<input id="pf-calisanMax" name="calisanMax" type="number" inputMode="numeric" defaultValue={p.calisanMax ?? ""} /></label>
        <label htmlFor="pf-oranMin">Destek oranı en az (%)<input id="pf-oranMin" name="oranMin" type="number" inputMode="numeric" defaultValue={p.oranMin ?? ""} /></label>
        <label htmlFor="pf-oranMax">Destek oranı en fazla (%)<input id="pf-oranMax" name="oranMax" type="number" inputMode="numeric" defaultValue={p.oranMax ?? ""} /></label>
        <label htmlFor="pf-ustLimitTL">Üst limit (TL)<input id="pf-ustLimitTL" name="ustLimitTL" type="number" inputMode="numeric" defaultValue={p.ustLimitTL ?? ""} /></label>
        <label htmlFor="pf-tip">Başvuru tipi<select id="pf-tip" name="tip" defaultValue={p.basvuru.tip}>{LISTS.basvuruTip.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label htmlFor="pf-acilis">Açılış tarihi<input id="pf-acilis" name="acilis" type="date" defaultValue={p.basvuru.acilis ?? ""} /></label>
        <label htmlFor="pf-kapanis">Son başvuru tarihi<input id="pf-kapanis" name="kapanis" type="date" defaultValue={p.basvuru.kapanis ?? ""} /></label>
        <label htmlFor="pf-tahmini">Tahmini açılış (biliniyorsa)<input id="pf-tahmini" name="tahminiAcilis" type="date" defaultValue={p.tahminiAcilis ?? ""} /></label>
        <div className="full checks"><label htmlFor="pf-yillik"><input id="pf-yillik" type="checkbox" name="yillik" defaultChecked={!!p.yillik} />Her yıl tekrarlanıyor</label></div>
        <label className="full" htmlFor="pf-gecmis">Geçmiş çağrılar: her satıra &quot;yıl | son başvuru (YYYY-AA-GG) | not&quot;
          <textarea id="pf-gecmis" name="gecmis" rows={3} defaultValue={(p.gecmisCagrilar || []).map((g) => [g.yil, g.kapanis || "", g.not].join(" | ")).join("\n")} />
        </label>
        <div className="full checks"><label htmlFor="pf-ortak"><input id="pf-ortak" type="checkbox" name="ortakGerekli" defaultChecked={!!p.ortaklik?.gerekli} />Yurt dışı ortak gerekli</label></div>
        <label htmlFor="pf-enAzUlke">En az ülke sayısı<input id="pf-enAzUlke" name="enAzUlke" type="number" inputMode="numeric" defaultValue={p.ortaklik?.enAzUlke ?? ""} /></label>
        <label htmlFor="pf-ortakNot">Ortaklık notu<input id="pf-ortakNot" name="ortakNot" defaultValue={p.ortaklik?.not ?? ""} /></label>
        <label className="full" htmlFor="pf-diger">Diğer şartlar<textarea id="pf-diger" name="digerSartlar" rows={4} defaultValue={p.digerSartlar} /></label>
        <label className="full" htmlFor="pf-kaynak">Resmi kaynak (bağlantı)<input id="pf-kaynak" name="kaynak" type="url" defaultValue={p.kaynak} /></label>
        <label className="full" htmlFor="pf-anahtar">Önceki destek eşleşmesi için anahtar kelimeler (virgülle)<input id="pf-anahtar" name="anahtar" defaultValue={(p.anahtar || []).join(", ")} /></label>
        {p.ustLimitDoviz && <p className="full note">Döviz cinsinden üst limit ({p.ustLimitDoviz.tutar} {p.ustLimitDoviz.birim}) korunur.</p>}
        <div className="full checks"><label htmlFor="pf-dogrulandi"><input id="pf-dogrulandi" type="checkbox" name="dogrulandi" defaultChecked={p.dogrulandi} />Oran ve limit resmi metinden doğrulandı</label></div>
        <p className="full muted small">Kaydedince &quot;son kontrol&quot; tarihi bugün olur.</p>
        <div className="full form-acts sticky-acts">
          <button className="btn primary" type="submit" disabled={busy}>{busy ? "Kaydediliyor…" : "Kaydet"}</button>
          {!isNew && <button className="btn danger" type="button" onClick={() => setConfirm(true)} disabled={busy}>Programı sil</button>}
        </div>
        {confirm && (
          <div className="full note" role="alert">Bu program katalogdan silinsin mi? Takip kayıtları da silinir.{" "}
            <button className="btn danger" type="button" onClick={onDelete} disabled={busy}>Evet, sil</button>{" "}
            <button className="btn" type="button" onClick={() => setConfirm(false)}>Hayır</button>
          </div>
        )}
      </form>
    </div>
  );
}
