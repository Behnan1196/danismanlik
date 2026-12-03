"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useData } from "@/components/Providers";
import { LISTS, emptyClient, evaluate, limitTxt, oranTxt, thisYear, type Eval } from "@/lib/logic";
import { bilinmeyenler, profilCikar, type Profil } from "@/lib/sozluk";
import type { Musteri, Program, Soru } from "@/lib/types";

type OkEval = Extract<Eval, { ok: true }>;
type Ov = Partial<Omit<Profil, "bulunan">>;

const ORNEKLER = ["Manisa'da CNC tezgah almak istiyor, küçük işletme", "Konya'da sucuk fabrikası kurmak istiyor", "Dernek, kadınlara yönelik sosyal proje için destek arıyor"];
const SORU_ETIKET: Record<string, string> = { tur: "İşletme mi, girişimci mi, kooperatif/dernek mi?", olcek: "İşletmenin ölçeği (çalışan ve ciro)", sektor: "Faaliyet alanı", il: "Hangi il?", kurulusYili: "Firma kuruluş yılı", calisan: "Çalışan sayısı", yatirimTL: "Planlanan yatırım tutarı", ihtiyac: "Tam olarak neye ihtiyacı var?" };

export default function QuickQuestionPage() {
  const { programs, sorular, saveSoru, deleteSoru, saveClient, select, demo } = useData();
  const router = useRouter();
  const [text, setText] = useState("");
  const [ov, setOv] = useState<Ov>({});
  const [kisi, setKisi] = useState({ arayan: "", iletisim: "", referans: "" });
  const [editId, setEditId] = useState<string | null>(null);
  const [linked, setLinked] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const parsed = useMemo(() => profilCikar(text), [text]);
  const prof: Profil = { ...parsed, ...ov, bulunan: parsed.bulunan };
  const bil = bilinmeyenler(prof);

  // 61 program için her çizimde hesaplamak yeterince hızlı
  const { ihtiyacli, diger } = (() => {
    if (!text.trim() && !Object.keys(ov).length) return { ihtiyacli: [] as { p: Program; r: OkEval }[], diger: [] as { p: Program; r: OkEval }[] };
    const c: Musteri = {
      ...emptyClient(), id: "tmp", ad: kisi.arayan || "Arayan",
      tur: prof.tur, olcek: prof.olcek, sektor: prof.sektor, il: prof.il,
      kurulusYili: prof.kurulusYili ?? thisYear(), calisan: prof.calisan ?? 0, yatirimTL: prof.yatirimTL, ihtiyaclar: prof.ihtiyaclar,
    };
    const rows = programs
      .map((p) => ({ p, r: evaluate(c, p, bil) }))
      .filter((x): x is { p: Program; r: OkEval } => x.r.ok)
      .sort((a, b) => b.r.total - a.r.total || a.r.sor.length - b.r.sor.length);
    return { ihtiyacli: rows.filter((x) => x.r.ortak.length), diger: rows.filter((x) => !x.r.ortak.length) };
  })();

  const sorulacak = (() => {
    const top = (ihtiyacli.length ? ihtiyacli : diger).slice(0, 10);
    const alanlar = [...bil].filter((b) => b !== "yatirimTL" || top.some((x) => x.p.ustLimitTL));
    const sartlar = new Map<string, number>();
    top.forEach(({ r }) => r.sor.forEach((s) => sartlar.set(s, (sartlar.get(s) || 0) + 1)));
    return { alanlar, sartlar: [...sartlar.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6) };
  })();

  const set = <K extends keyof Ov>(k: K, v: Ov[K]) => setOv((o) => ({ ...o, [k]: v }));
  const toggleIht = (i: string) => set("ihtiyaclar", prof.ihtiyaclar.includes(i) ? prof.ihtiyaclar.filter((x) => x !== i) : [...prof.ihtiyaclar, i]);

  function reset() {
    setText(""); setOv({}); setKisi({ arayan: "", iletisim: "", referans: "" }); setEditId(null); setLinked(null); setMsg(null); setShowAll(false);
  }
  function open(s: Soru) {
    setText(s.soru); setOv({ ...s.profil }); setKisi({ arayan: s.arayan, iletisim: s.iletisim, referans: s.referans });
    setEditId(s.id); setLinked(s.musteriId); setMsg(null); window.scrollTo({ top: 0, behavior: "smooth" });
  }
  const profilKayit = () => ({ tur: prof.tur, olcek: prof.olcek, sektor: prof.sektor, il: prof.il, yatirimTL: prof.yatirimTL, ihtiyaclar: prof.ihtiyaclar, kurulusYili: prof.kurulusYili, calisan: prof.calisan });

  async function kaydet() {
    if (!text.trim()) { setMsg("Önce soruyu yazın."); return null; }
    setBusy(true);
    try {
      const rec = await saveSoru({ id: editId || undefined, soru: text.trim(), ...kisi, profil: profilKayit(), oneriler: ihtiyacli.slice(0, 10).map((x) => x.p.id), musteriId: linked });
      setEditId(rec.id); setMsg("Soru kaydedildi."); return rec;
    } catch { return null; } finally { setBusy(false); }
  }
  async function musteriYap() {
    const q = await kaydet();
    if (!q) return;
    setBusy(true);
    try {
      const c = await saveClient({
        ...emptyClient(), ad: kisi.arayan || "Yeni müşteri",
        tur: prof.tur || "KOBİ", olcek: prof.olcek || "Mikro", sektor: prof.sektor || "Diğer", il: prof.il || "Ankara",
        kurulusYili: prof.kurulusYili ?? thisYear(), calisan: prof.calisan ?? 1, yatirimTL: prof.yatirimTL, ihtiyaclar: prof.ihtiyaclar,
        iletisim: [kisi.iletisim].filter(Boolean).join(" · "),
        notlar: [`İlk soru (${new Date().toLocaleDateString("tr-TR")}): ${text.trim()}`, kisi.referans && `Referans: ${kisi.referans}`].filter(Boolean).join("\n"),
      });
      await saveSoru({ ...q, musteriId: c.id });
      select(c.id);
      router.push(`/musteriler/${c.id}`);
    } catch { setBusy(false); }
  }

  const liste = showAll ? [...ihtiyacli, ...diger] : ihtiyacli.slice(0, 15);
  const sel = (k: "tur" | "olcek" | "sektor" | "il", label: string, opts: string[]) => (
    <label htmlFor={`q-${k}`}>{label}
      <select id={`q-${k}`} value={prof[k]} onChange={(e) => set(k, e.target.value)} className={prof[k] ? "" : "unknown"}>
        <option value="">Bilinmiyor</option>{opts.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );

  return (
    <div className="quick">
      <div className="head">
        <div className="sub"><h1>Hızlı soru</h1><span className="muted">Telefondaki ilk soruya katalogdan hızlı cevap</span></div>
        {(text || editId) && <button className="btn" onClick={reset}>Yeni soru</button>}
      </div>

      <div className="quick-grid">
        <section className="stack">
          <div className="panel pad stack">
            <label className="field" htmlFor="q-text">Arayanın sorusu
              <textarea id="q-text" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder={"Örn. " + ORNEKLER[0]} />
            </label>
            {!text && <div className="chips">{ORNEKLER.map((o) => <button key={o} type="button" className="chip btn-chip" onClick={() => setText(o)}>{o}</button>)}</div>}
            {parsed.bulunan.length > 0 && <div className="small muted">Anlaşılan: {parsed.bulunan.map((b) => <span key={b} className="chip acc" style={{ marginRight: 4 }}>{b}</span>)}</div>}
          </div>

          <details className="panel pad more" open={!!text}>
            <summary>Profil {bil.size ? <span className="muted">· {bil.size} bilgi eksik</span> : null}</summary>
            <div className="qprof">
              {sel("tur", "Tür", LISTS.tur)}
              {sel("olcek", "Ölçek", LISTS.olcek)}
              {sel("sektor", "Sektör", LISTS.sektor)}
              {sel("il", "İl", LISTS.il)}
              <label htmlFor="q-yatirim">Yatırım (TL)<input id="q-yatirim" type="number" inputMode="numeric" value={prof.yatirimTL ?? ""} onChange={(e) => set("yatirimTL", e.target.value === "" ? null : Number(e.target.value))} /></label>
              <label htmlFor="q-yil">Kuruluş yılı<input id="q-yil" type="number" inputMode="numeric" value={prof.kurulusYili ?? ""} onChange={(e) => set("kurulusYili", e.target.value === "" ? null : Number(e.target.value))} /></label>
              <label htmlFor="q-cal">Çalışan<input id="q-cal" type="number" inputMode="numeric" value={prof.calisan ?? ""} onChange={(e) => set("calisan", e.target.value === "" ? null : Number(e.target.value))} /></label>
            </div>
            <div className="label" style={{ margin: "12px 0 6px" }}>İhtiyaçlar</div>
            <div className="chips">{LISTS.ihtiyac.map((i) => (
              <button key={i} type="button" aria-pressed={prof.ihtiyaclar.includes(i)} className={`chip btn-chip ${prof.ihtiyaclar.includes(i) ? "acc" : ""}`} onClick={() => toggleIht(i)}>{prof.ihtiyaclar.includes(i) ? "✓ " : ""}{i}</button>
            ))}</div>
          </details>

          {(sorulacak.alanlar.length > 0 || sorulacak.sartlar.length > 0) && text && (
            <div className="panel pad">
              <div className="label" style={{ marginBottom: 6 }}>Arayana sorulacaklar</div>
              <ul className="asklist">
                {sorulacak.alanlar.map((a) => <li key={a}>{SORU_ETIKET[a]}</li>)}
                {sorulacak.sartlar.map(([s, n]) => <li key={s} className="muted">{s} <span className="small">({n} programda şart)</span></li>)}
              </ul>
            </div>
          )}

          <div className="panel pad stack">
            <div className="label">Arayan kişi</div>
            <div className="qprof">
              <label htmlFor="q-arayan">Ad / firma<input id="q-arayan" value={kisi.arayan} onChange={(e) => setKisi({ ...kisi, arayan: e.target.value })} /></label>
              <label htmlFor="q-ilet">Telefon / e-posta<input id="q-ilet" value={kisi.iletisim} onChange={(e) => setKisi({ ...kisi, iletisim: e.target.value })} /></label>
              <label htmlFor="q-ref" className="full">Referans (kim yönlendirdi)<input id="q-ref" value={kisi.referans} placeholder="Örn. Ege Makine'den Ahmet Bey" onChange={(e) => setKisi({ ...kisi, referans: e.target.value })} /></label>
            </div>
            <div className="form-acts">
              <button className="btn primary" onClick={kaydet} disabled={busy}>{editId ? "Soruyu güncelle" : "Soruyu kaydet"}</button>
              {linked ? <Link className="btn" href={`/musteriler/${linked}`}>Müşteri kaydını aç</Link>
                : <button className="btn" onClick={musteriYap} disabled={busy}>Müşteriye dönüştür</button>}
            </div>
            {msg && <p className="small muted" role="status">{msg}</p>}
          </div>
        </section>

        <section className="results">
          {!text.trim() && !Object.keys(ov).length ? (
            <div className="panel pad muted">Soruyu yazdıkça uygun programlar burada listelenir. Bilinmeyen bilgiler programı elemez, &quot;arayana sorulacaklar&quot; listesine eklenir.</div>
          ) : (
            <>
              <div className="sub"><h2>{ihtiyacli.length} program ihtiyaca uyuyor</h2><span className="muted">{diger.length} program ihtiyaç dışı ama şartları tutuyor</span></div>
              {!prof.ihtiyaclar.length && <div className="note">İhtiyaç anlaşılamadı. Profil bölümünden ihtiyaç seçin.</div>}
              {liste.map(({ p, r }) => <QuickCard key={p.id} p={p} r={r} />)}
              {(ihtiyacli.length > 15 || diger.length > 0) && (
                <button className="btn" onClick={() => setShowAll(!showAll)}>{showAll ? "Yalnızca ihtiyaca uyanları göster" : `Tümünü göster (${ihtiyacli.length + diger.length})`}</button>
              )}
              <p className="small muted">Bu liste katalogdaki bilgilere dayanır; firmaya özel kesin cevap için soruyu kaydedip uzman değerlendirmesine bırakın.</p>
            </>
          )}
        </section>
      </div>

      <section style={{ marginTop: 28 }}>
        <div className="head"><div className="sub"><h2>Son sorular</h2><span className="muted">{sorular.length} kayıt{demo ? " · bu tarayıcıda" : ""}</span></div></div>
        {sorular.length === 0 ? <div className="panel pad muted">Henüz kayıtlı soru yok.</div> : (
          <div className="qlist">{sorular.slice(0, 30).map((s) => (
            <article key={s.id} className="panel qitem">
              <div className="small muted">{new Date(s.olusturuldu).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}{s.olusturan && !demo ? " · " + s.olusturan : ""}{s.referans ? " · Ref: " + s.referans : ""}</div>
              <b>{s.arayan || "İsimsiz"}</b>
              <div>{s.soru}</div>
              <div className="chips">{s.profil.il && <span className="chip">{s.profil.il}</span>}{s.profil.ihtiyaclar.slice(0, 3).map((i) => <span key={i} className="chip acc">{i}</span>)}{s.musteriId && <span className="chip ok">Müşteri</span>}</div>
              <div className="form-acts">
                <button className="btn" onClick={() => open(s)}>Aç</button>
                <button className="btn ghost danger" onClick={() => { if (editId === s.id) reset(); deleteSoru(s.id); }}>Sil</button>
              </div>
            </article>
          ))}</div>
        )}
      </section>
    </div>
  );
}

function QuickCard({ p, r }: { p: Program; r: OkEval }) {
  return (
    <article className="panel qcard">
      <div className="score"><b>{r.total}</b></div>
      <div className="res-body" style={{ gap: 6 }}>
        <div className="kurum">{p.kurum}</div>
        <Link href={`/katalog/${p.id}`} className="qtitle">{p.ad}{!p.dogrulandi && <span className="chip warn" style={{ marginLeft: 6 }}>✱</span>}</Link>
        <div className="terms"><span className={`chip ${r.st.cls}`}>{r.st.txt}</span><span>Oran <span className="num">{oranTxt(p)}</span></span><span>Limit <span className="num">{limitTxt(p)}</span></span></div>
        {r.ortak.length > 0 && <div className="small muted">Uyan ihtiyaç: {r.ortak.join(", ")}</div>}
        {r.sor.length > 0 && <div className="warns">{r.sor.map((s) => <div key={s}>Teyit: {s}</div>)}</div>}
      </div>
    </article>
  );
}

