"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useData } from "@/components/Providers";

export default function ClientsPage() {
  const { clients, programs, tracks, select, demo } = useData();
  const router = useRouter();
  const [q, setQ] = useState("");
  const list = clients.filter((c) => !q || (c.ad + " " + c.il + " " + c.sektor + " " + c.notlar).toLocaleLowerCase("tr").includes(q.toLocaleLowerCase("tr")));
  return (
    <>
      <div className="head">
        <div className="sub"><h1>Müşteriler</h1><span className="muted">{clients.length} kayıt</span></div>
        <Link className="btn primary" href="/musteriler/yeni">Müşteri ekle</Link>
      </div>
      {demo && <p className="note" style={{ marginBottom: 12 }}>Demo modu: kayıtlar yalnızca bu tarayıcıda saklanır.</p>}
      {clients.length > 4 && (
        <input type="search" aria-label="Müşteri ara" placeholder="Ara: ad, il, sektör, not" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: "100%", marginBottom: 12 }} />
      )}
      {clients.length === 0 && <div className="panel pad muted">Henüz müşteri yok.</div>}
      <div className="cgrid">
        {list.map((c) => {
          const tr = tracks[c.id] || {};
          const ids = Object.keys(tr);
          return (
            <article key={c.id} className="panel ccard">
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "start" }}>
                <h3>{c.ad}</h3>{c.ornek && <span className="ex">örnek</span>}
              </div>
              <div className="chips">{[c.tur, c.olcek, c.sektor, c.il, c.durum].map((x, i) => <span key={i} className="chip">{x}</span>)}</div>
              {c.notlar && <div className="muted small">{c.notlar}</div>}
              <div>
                <div className="label" style={{ marginBottom: 4 }}>Takipteki programlar ({ids.length})</div>
                <div className="track-list">
                  {ids.length ? ids.map((pid) => {
                    const p = programs.find((x) => x.id === pid);
                    return p ? <div key={pid}>{p.ad} · <span className="chip acc">{tr[pid]}</span></div> : null;
                  }) : <span className="muted">Henüz yok</span>}
                </div>
              </div>
              <div className="acts">
                <button className="btn primary" onClick={() => { select(c.id); router.push("/"); }}>Programları eşleştir</button>
                <Link className="btn" href={`/musteriler/${c.id}`}>Düzenle</Link>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
