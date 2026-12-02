"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useData } from "@/components/Providers";
import { LISTS, ajansOf, evaluate, fmtTL, limitTxt, oranTxt, thisYear, type Eval } from "@/lib/logic";
import type { Musteri, Program } from "@/lib/types";

export default function MatchPage() {
  const { clients, programs, tracks, selected, select, setTrack } = useData();
  const c = clients.find((x) => x.id === selected) || clients[0];

  const { ok, out } = useMemo(() => {
    if (!c) return { ok: [], out: [] };
    const all = programs.map((p) => ({ p, r: evaluate(c, p) }));
    return {
      ok: all.filter((x) => x.r.ok).sort((a, b) => (b.r as OkEval).total - (a.r as OkEval).total) as { p: Program; r: OkEval }[],
      out: all.filter((x) => !x.r.ok) as { p: Program; r: Extract<Eval, { ok: false }> }[],
    };
  }, [c, programs]);

  if (!c)
    return (
      <div className="panel pad stack" style={{ maxWidth: 480 }}>
        <h2>Henüz müşteri yok</h2>
        <p className="muted">Eşleştirme için önce bir müşteri ekleyin.</p>
        <Link className="btn primary" href="/musteriler/yeni">Müşteri ekle</Link>
      </div>
    );

  const tr = tracks[c.id] || {};
  return (
    <div className="match">
      <aside className="side">
        <div className="panel client-pick">
          <label className="label" htmlFor="pick">Müşteri</label>
          <select id="pick" value={c.id} onChange={(e) => select(e.target.value)}>
            {clients.map((x) => <option key={x.id} value={x.id}>{x.ad}</option>)}
          </select>
          <ClientFacts c={c} />
          <Link className="btn" href={`/musteriler/${c.id}`}>Müşteriyi düzenle</Link>
        </div>
        <div className="note">Puan: ihtiyaç uyumu 50 · başvuru zamanı 20 · destek tutarı 20 · sektör/bölge özelliği 10. Zorunlu şartı tutmayan programlar listenin altında, nedeniyle birlikte.</div>
      </aside>
      <div className="results">
        <div className="head" style={{ marginBottom: 0 }}>
          <div className="sub"><h2>{ok.length} uygun program</h2><span className="muted">{out.length} program elendi · {programs.length} program tarandı</span></div>
        </div>
        {ok.length ? ok.map(({ p, r }) => <ResultCard key={p.id} p={p} r={r} asama={tr[p.id]} onTrack={(v) => setTrack(c.id, p.id, v || null)} />)
          : <div className="panel pad">Bu müşteri için zorunlu şartları sağlayan program yok.</div>}
        <details className="panel elim">
          <summary>Elenen programlar ({out.length})</summary>
          <ul>{out.map(({ p, r }) => <li key={p.id}><b>{p.ad}</b> <span className="muted">— {r.reasons.join("; ")}</span></li>)}</ul>
        </details>
      </div>
    </div>
  );
}

type OkEval = Extract<Eval, { ok: true }>;

function ClientFacts({ c }: { c: Musteri }) {
  return (
    <>
      <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <h2 style={{ fontSize: 18 }}>{c.ad}</h2>{c.ornek && <span className="ex">örnek</span>}
      </div>
      <div className="chips">{c.ihtiyaclar.map((i) => <span key={i} className="chip acc">{i}</span>)}</div>
      <details className="more">
        <summary>Müşteri bilgileri</summary>
        <dl className="facts">
          <dt>Tür / ölçek</dt><dd>{c.tur} · {c.olcek}</dd>
          <dt>Sektör</dt><dd>{c.sektor}</dd>
          <dt>İl</dt><dd>{c.il}</dd>
          <dt>Ajans</dt><dd>{ajansOf(c.il)}</dd>
          <dt>Firma yaşı</dt><dd className="num">{thisYear() - c.kurulusYili} yıl</dd>
          <dt>Çalışan</dt><dd className="num">{c.calisan}</dd>
          <dt>Yatırım</dt><dd className="num">{fmtTL(c.yatirimTL)}</dd>
          <dt>Yurt dışı ortak</dt><dd>{c.ortakVar ? c.ortakUlkeler || "Var" : <span className="muted">Yok</span>}</dd>
          <dt>Vergi/SGK</dt><dd>{c.vergiBorcu ? <span className="chip bad">Borç var</span> : <span className="chip ok">Borç yok</span>}</dd>
        </dl>
      </details>
    </>
  );
}

function Bar({ lbl, v, max }: { lbl: string; v: number; max: number }) {
  return (
    <div className="bar-item">{lbl} <span className="num">{v}/{max}</span>
      <div className="track"><div className="fill" style={{ width: `${(v / max) * 100}%` }} /></div>
    </div>
  );
}

function ResultCard({ p, r, asama, onTrack }: { p: Program; r: OkEval; asama?: string; onTrack(v: string): void }) {
  const pt = r.parts;
  return (
    <article className="panel res">
      <div className="score"><b>{r.total}</b><span>/ 100</span></div>
      <div className="res-body">
        <div className="res-top">
          <div><div className="kurum">{p.kurum}</div><h3>{p.ad}</h3></div>
          <div className="chips">
            {p.ortaklik?.gerekli && <span className="chip">Ortaklık: en az {p.ortaklik.enAzUlke} ülke</span>}
            <span className={`chip ${r.st.cls}`}>{r.st.txt}</span>
          </div>
        </div>
        <div className="bars"><Bar lbl="İhtiyaç" v={pt.sIht} max={50} /><Bar lbl="Zaman" v={pt.sZam} max={20} /><Bar lbl="Tutar" v={pt.sTut} max={20} /><Bar lbl="Özellik" v={pt.sOz} max={10} /></div>
        <div className="terms">
          <span><span className="muted">Destek:</span> {p.destekTuru.join(", ")}</span>
          <span><span className="muted">Oran:</span> <span className="num">{oranTxt(p)}</span></span>
          <span><span className="muted">Üst limit:</span> <span className="num">{limitTxt(p)}</span></span>
        </div>
        {r.ortak.length > 0 && <div className="chips">{r.ortak.map((i) => <span key={i} className="chip acc">✓ {i}</span>)}</div>}
        {r.warns.length > 0 && <div className="warns">{r.warns.map((w) => <div key={w}>{w}</div>)}</div>}
        <div className="res-foot">
          <label htmlFor={`t-${p.id}`} className="muted">Takip:</label>
          <select id={`t-${p.id}`} value={asama || ""} onChange={(e) => onTrack(e.target.value)}>
            <option value="">Takipte değil</option>
            {LISTS.asama.map((a) => <option key={a}>{a}</option>)}
          </select>
          <Link href={`/katalog/${p.id}`}>Program ayrıntısı</Link>
          <a href={p.kaynak} target="_blank" rel="noopener noreferrer">Kaynak ↗</a>
        </div>
      </div>
    </article>
  );
}
