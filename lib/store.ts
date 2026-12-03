import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import seed from "./programlar.json";
import type { Musteri, Program, Soru, Takipler } from "./types";

export type Data = { programs: Program[]; clients: Musteri[]; tracks: Takipler; sorular: Soru[] };

export interface Store {
  mode: "supabase" | "demo";
  load(): Promise<Data>;
  saveClient(c: Musteri | Omit<Musteri, "id">): Promise<Musteri>;
  deleteClient(id: string): Promise<void>;
  setTrack(clientId: string, programId: string, asama: string | null): Promise<void>;
  saveProgram(p: Program): Promise<Program>;
  deleteProgram(id: string): Promise<void>;
  saveSoru(s: Omit<Soru, "id" | "olusturuldu"> & { id?: string }): Promise<Soru>;
  deleteSoru(id: string): Promise<void>;
}

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY_ = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const isDemo = process.env.NEXT_PUBLIC_DEMO === "1" || !URL_ || !KEY_;

let _sb: SupabaseClient | null = null;
export function supabase() {
  if (!_sb) _sb = createClient(URL_!, KEY_!, { auth: { persistSession: true, autoRefreshToken: true } });
  return _sb;
}

function fail(e: { message: string } | null) {
  if (e) throw new Error(e.message);
}

/* ---------- Supabase ---------- */
export const supabaseStore: Store = {
  mode: "supabase",
  async load() {
    const sb = supabase();
    const [p, c, t, q] = await Promise.all([
      sb.from("programlar").select("id, veri"),
      sb.from("musteriler").select("id, veri").order("olusturuldu"),
      sb.from("takipler").select("musteri_id, program_id, asama"),
      sb.from("sorular").select("*").order("olusturuldu", { ascending: false }).limit(200),
    ]);
    fail(p.error); fail(c.error); fail(t.error);
    // sorular tablosu henüz kurulmadıysa (04_sorular.sql) uygulama yine çalışsın
    const sorular: Soru[] = q.error ? [] : q.data!.map(soruRow);
    const tracks: Takipler = {};
    for (const r of t.data!) (tracks[r.musteri_id] ||= {})[r.program_id] = r.asama;
    return {
      programs: p.data!.map((r) => ({ ...r.veri, id: r.id }) as Program),
      clients: c.data!.map((r) => ({ ...r.veri, id: r.id }) as Musteri),
      tracks,
      sorular,
    };
  },
  async saveClient(c) {
    const sb = supabase();
    const { id, ...veri } = c as Musteri;
    if (id) {
      const { error } = await sb.from("musteriler").update({ veri, guncellendi: new Date().toISOString() }).eq("id", id);
      fail(error);
      return c as Musteri;
    }
    const { data, error } = await sb.from("musteriler").insert({ veri }).select("id").single();
    fail(error);
    return { ...veri, id: data!.id } as Musteri;
  },
  async deleteClient(id) {
    const { error } = await supabase().from("musteriler").delete().eq("id", id);
    fail(error);
  },
  async setTrack(musteri_id, program_id, asama) {
    const sb = supabase();
    const { error } = asama
      ? await sb.from("takipler").upsert({ musteri_id, program_id, asama, guncellendi: new Date().toISOString() })
      : await sb.from("takipler").delete().eq("musteri_id", musteri_id).eq("program_id", program_id);
    fail(error);
  },
  async saveProgram(p) {
    const { id, ...veri } = p;
    const { error } = await supabase().from("programlar").upsert({ id, veri, guncellendi: new Date().toISOString() });
    fail(error);
    return p;
  },
  async deleteProgram(id) {
    const { error } = await supabase().from("programlar").delete().eq("id", id);
    fail(error);
  },
  async saveSoru(q) {
    const row = { soru: q.soru, arayan: q.arayan, iletisim: q.iletisim, referans: q.referans, profil: q.profil, oneriler: q.oneriler, musteri_id: q.musteriId };
    const sb = supabase();
    const res = q.id
      ? await sb.from("sorular").update(row).eq("id", q.id).select("*").single()
      : await sb.from("sorular").insert(row).select("*").single();
    fail(res.error);
    return soruRow(res.data);
  },
  async deleteSoru(id) {
    const { error } = await supabase().from("sorular").delete().eq("id", id);
    fail(error);
  },
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function soruRow(r: any): Soru {
  return { id: r.id, soru: r.soru, arayan: r.arayan ?? "", iletisim: r.iletisim ?? "", referans: r.referans ?? "", profil: r.profil, oneriler: r.oneriler ?? [], musteriId: r.musteri_id, olusturan: r.olusturan, olusturuldu: r.olusturuldu };
}

/* ---------- Demo (yalnızca bu tarayıcı) ---------- */
const KEY = "danismanlik-demo-v1";
const SAMPLE_CLIENTS: Musteri[] = [
  { id: "c1", ornek: true, ad: "Ege Makine Ltd.", tur: "KOBİ", olcek: "Küçük", sektor: "İmalat", il: "Manisa", kurulusYili: 2019, calisan: 42, ciro: 25000000, ihracatOrani: 30, ihtiyaclar: ["Makine/ekipman yatırımı", "Fuar/yurt dışı tanıtım", "Enerji verimliliği/yeşil dönüşüm"], yatirimTL: 8000000, oncekiDestekler: "KOSGEB Girişimci 2021", vergiBorcu: false, durum: "Görüşüldü", iletisim: "Örnek kişi", notlar: "Yeni CNC hattı planlıyor; Almanya fuarına katılmak istiyor." },
  { id: "c2", ornek: true, ad: "Kodatölye Yazılım A.Ş.", tur: "KOBİ", olcek: "Mikro", sektor: "Yazılım/Bilişim", il: "İstanbul", kurulusYili: 2025, calisan: 6, ciro: 4000000, ihracatOrani: 10, ihtiyaclar: ["Ar-Ge ve ürün geliştirme", "İhracat ve pazarlama", "Girişim kurma"], yatirimTL: 3000000, oncekiDestekler: "", vergiBorcu: false, durum: "Aday", iletisim: "Örnek kişi", notlar: "Kurucular 32 ve 34 yaşında; e-ihracat düşünüyorlar." },
  { id: "c3", ornek: true, ad: "Kars Peynir Kadın Kooperatifi", tur: "Kooperatif", olcek: "Mikro", sektor: "Tarım ve gıda", il: "Kars", kurulusYili: 2017, calisan: 9, ciro: 6000000, ihracatOrani: 0, ihtiyaclar: ["Enerji verimliliği/yeşil dönüşüm", "Makine/ekipman yatırımı", "Eğitim/danışmanlık"], yatirimTL: 1500000, oncekiDestekler: "SERKA 2023", vergiBorcu: true, durum: "Aday", iletisim: "Örnek kişi", notlar: "Güneş paneli ve soğuk hava deposu istiyor." },
];
function readDemo(): Data {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "null");
    if (s && Array.isArray(s.clients)) return { sorular: [], ...s };
  } catch {}
  return { programs: structuredClone((seed as { programlar: Program[] }).programlar), clients: structuredClone(SAMPLE_CLIENTS), tracks: {}, sorular: [] };
}
function writeDemo(d: Data) {
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {}
}
export const demoStore: Store = {
  mode: "demo",
  async load() { return readDemo(); },
  async saveClient(c) {
    const d = readDemo();
    const rec = { ...c, id: (c as Musteri).id || "c" + Date.now() } as Musteri;
    d.clients = (c as Musteri).id ? d.clients.map((x) => (x.id === rec.id ? rec : x)) : [...d.clients, rec];
    writeDemo(d);
    return rec;
  },
  async deleteClient(id) {
    const d = readDemo();
    d.clients = d.clients.filter((x) => x.id !== id);
    delete d.tracks[id];
    writeDemo(d);
  },
  async setTrack(cid, pid, asama) {
    const d = readDemo();
    d.tracks[cid] ||= {};
    if (asama) d.tracks[cid][pid] = asama; else delete d.tracks[cid][pid];
    writeDemo(d);
  },
  async saveProgram(p) {
    const d = readDemo();
    d.programs = d.programs.some((x) => x.id === p.id) ? d.programs.map((x) => (x.id === p.id ? p : x)) : [...d.programs, p];
    writeDemo(d);
    return p;
  },
  async deleteProgram(id) {
    const d = readDemo();
    d.programs = d.programs.filter((x) => x.id !== id);
    writeDemo(d);
  },
  async saveSoru(q) {
    const d = readDemo();
    const old = q.id ? d.sorular.find((x) => x.id === q.id) : undefined;
    const rec: Soru = { ...q, id: q.id || "s" + Date.now(), olusturuldu: old?.olusturuldu || new Date().toISOString(), olusturan: "demo" };
    d.sorular = old ? d.sorular.map((x) => (x.id === rec.id ? rec : x)) : [rec, ...d.sorular];
    writeDemo(d);
    return rec;
  },
  async deleteSoru(id) {
    const d = readDemo();
    d.sorular = d.sorular.filter((x) => x.id !== id);
    writeDemo(d);
  },
};

export const store: Store = isDemo ? demoStore : supabaseStore;
