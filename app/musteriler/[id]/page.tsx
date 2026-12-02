"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useData } from "@/components/Providers";
import { LISTS, emptyClient, thisYear } from "@/lib/logic";
import type { Musteri } from "@/lib/types";

export default function ClientFormPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "yeni";
  const { clients, saveClient, deleteClient, select } = useData();
  const router = useRouter();
  const existing = clients.find((x) => x.id === id);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);

  if (!isNew && !existing) return <div className="panel pad">Müşteri bulunamadı. <Link href="/musteriler">Müşterilere dön</Link></div>;
  const c: Omit<Musteri, "id"> & { id?: string } = existing || emptyClient();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const num = (k: string) => (fd.get(k) === "" ? null : Number(fd.get(k)));
    const rec = {
      ...c,
      ad: String(fd.get("ad")).trim(), tur: String(fd.get("tur")), olcek: String(fd.get("olcek")), sektor: String(fd.get("sektor")), il: String(fd.get("il")),
      kurulusYili: num("kurulusYili") ?? thisYear(), calisan: num("calisan") ?? 0, ciro: num("ciro"), yatirimTL: num("yatirimTL"), ihracatOrani: num("ihracatOrani") ?? 0,
      durum: String(fd.get("durum")), ihtiyaclar: fd.getAll("ihtiyac").map(String), oncekiDestekler: String(fd.get("oncekiDestekler")),
      vergiBorcu: fd.get("vergiBorcu") === "on", ortakVar: fd.get("ortakVar") === "on", ortakUlkeler: String(fd.get("ortakUlkeler")),
      iletisim: String(fd.get("iletisim")), notlar: String(fd.get("notlar")), ornek: isNew ? false : c.ornek,
    };
    setBusy(true);
    try {
      const saved = await saveClient(rec);
      select(saved.id);
      router.push(isNew ? "/" : "/musteriler");
    } catch { setBusy(false); }
  }

  async function onDelete() {
    setBusy(true);
    try { await deleteClient(id); router.push("/musteriler"); } catch { setBusy(false); }
  }

  const sel = (n: keyof typeof LISTS, label: string, v: string) => (
    <label htmlFor={`cf-${n}`}>{label}
      <select id={`cf-${n}`} name={n} defaultValue={v}>{LISTS[n].map((o) => <option key={o}>{o}</option>)}</select>
    </label>
  );

  return (
    <div style={{ maxWidth: 720 }}>
      <Link className="back" href="/musteriler">← Müşteriler</Link>
      <h1 style={{ marginBottom: 14 }}>{isNew ? "Yeni müşteri" : "Müşteriyi düzenle"}</h1>
      <form className="cf" onSubmit={onSubmit}>
        <label className="full" htmlFor="cf-ad">Firma / kişi adı<input id="cf-ad" name="ad" required defaultValue={c.ad} /></label>
        {sel("tur", "Tür", c.tur)}
        {sel("olcek", "Ölçek", c.olcek)}
        {sel("sektor", "Sektör", c.sektor)}
        {sel("il", "İl", c.il)}
        <label htmlFor="cf-kurulusYili">Kuruluş yılı<input id="cf-kurulusYili" name="kurulusYili" type="number" inputMode="numeric" min={1900} max={thisYear()} defaultValue={c.kurulusYili ?? ""} /></label>
        <label htmlFor="cf-calisan">Çalışan sayısı<input id="cf-calisan" name="calisan" type="number" inputMode="numeric" min={0} defaultValue={c.calisan ?? ""} /></label>
        <label htmlFor="cf-ciro">Yıllık ciro (TL)<input id="cf-ciro" name="ciro" type="number" inputMode="numeric" min={0} defaultValue={c.ciro ?? ""} /></label>
        <label htmlFor="cf-yatirimTL">Planlanan yatırım (TL)<input id="cf-yatirimTL" name="yatirimTL" type="number" inputMode="numeric" min={0} defaultValue={c.yatirimTL ?? ""} /></label>
        <label htmlFor="cf-ihracatOrani">İhracat oranı (%)<input id="cf-ihracatOrani" name="ihracatOrani" type="number" inputMode="numeric" min={0} max={100} defaultValue={c.ihracatOrani ?? 0} /></label>
        {sel("durum", "Durum", c.durum)}
        <fieldset className="full"><legend className="label">İhtiyaçlar</legend>
          <div className="checks">{LISTS.ihtiyac.map((i, n) => (
            <label key={i} htmlFor={`cf-i${n}`}><input id={`cf-i${n}`} type="checkbox" name="ihtiyac" value={i} defaultChecked={c.ihtiyaclar.includes(i)} />{i}</label>
          ))}</div>
        </fieldset>
        <label className="full" htmlFor="cf-oncekiDestekler">Daha önce aldığı destekler<input id="cf-oncekiDestekler" name="oncekiDestekler" defaultValue={c.oncekiDestekler} placeholder="Örn. KOSGEB Girişimci 2021" /></label>
        <div className="full checks"><label htmlFor="cf-ortakVar"><input id="cf-ortakVar" type="checkbox" name="ortakVar" defaultChecked={!!c.ortakVar} />Yurt dışında proje ortağı var</label></div>
        <label className="full" htmlFor="cf-ortakUlkeler">Ortak kuruluş ve ülkeler<input id="cf-ortakUlkeler" name="ortakUlkeler" defaultValue={c.ortakUlkeler || ""} placeholder="Örn. Hamburg Ticaret Odası (Almanya)" /></label>
        <div className="full checks"><label htmlFor="cf-vergiBorcu"><input id="cf-vergiBorcu" type="checkbox" name="vergiBorcu" defaultChecked={c.vergiBorcu} />Vergi/SGK borcu var</label></div>
        <label className="full" htmlFor="cf-iletisim">İletişim kişisi<input id="cf-iletisim" name="iletisim" defaultValue={c.iletisim} /></label>
        <label className="full" htmlFor="cf-notlar">Notlar<textarea id="cf-notlar" name="notlar" rows={3} defaultValue={c.notlar} /></label>
        <div className="full form-acts sticky-acts">
          <button className="btn primary" type="submit" disabled={busy}>{busy ? "Kaydediliyor…" : "Kaydet"}</button>
          {!isNew && <button className="btn danger" type="button" onClick={() => setConfirm(true)} disabled={busy}>Müşteriyi sil</button>}
        </div>
        {confirm && (
          <div className="full note" role="alert">Bu müşteri ve takip kayıtları silinsin mi?{" "}
            <button className="btn danger" type="button" onClick={onDelete} disabled={busy}>Evet, sil</button>{" "}
            <button className="btn" type="button" onClick={() => setConfirm(false)}>Hayır</button>
          </div>
        )}
      </form>
    </div>
  );
}
