import type { Musteri, Program } from "./types";

export const LISTS = {
  tur: ["KOBİ", "Büyük işletme", "Girişimci", "Kooperatif", "STK", "Üniversite/araştırmacı"],
  olcek: ["Mikro", "Küçük", "Orta", "Büyük"],
  sektor: ["İmalat", "Yazılım/Bilişim", "Tarım ve gıda", "Turizm", "Sağlık", "Enerji", "Lojistik", "Ticaret/Hizmet", "Yaratıcı endüstriler", "Diğer"],
  ihtiyac: ["Makine/ekipman yatırımı", "Ar-Ge ve ürün geliştirme", "Dijitalleşme", "İhracat ve pazarlama", "Fuar/yurt dışı tanıtım", "İstihdam", "Eğitim/danışmanlık", "Enerji verimliliği/yeşil dönüşüm", "Girişim kurma", "Finansmana erişim", "Sosyal proje/toplumsal fayda", "Kurumsal kapasite geliştirme"],
  durum: ["Aday", "Görüşüldü", "Sözleşme imzalandı", "Pasif"],
  asama: ["Önerildi", "Müşteri ilgileniyor", "Başvuru hazırlanıyor", "Başvuruldu", "Onaylandı", "Reddedildi"],
  basvuruTip: ["Sürekli", "Dönemsel", "Çağrı", "Belirsiz"],
  il: ["Adana", "Adıyaman", "Afyonkarahisar", "Ağrı", "Aksaray", "Amasya", "Ankara", "Antalya", "Ardahan", "Artvin", "Aydın", "Balıkesir", "Bartın", "Batman", "Bayburt", "Bilecik", "Bingöl", "Bitlis", "Bolu", "Burdur", "Bursa", "Çanakkale", "Çankırı", "Çorum", "Denizli", "Diyarbakır", "Düzce", "Edirne", "Elazığ", "Erzincan", "Erzurum", "Eskişehir", "Gaziantep", "Giresun", "Gümüşhane", "Hakkari", "Hatay", "Iğdır", "Isparta", "İstanbul", "İzmir", "Kahramanmaraş", "Karabük", "Karaman", "Kars", "Kastamonu", "Kayseri", "Kilis", "Kırıkkale", "Kırklareli", "Kırşehir", "Kocaeli", "Konya", "Kütahya", "Malatya", "Manisa", "Mardin", "Mersin", "Muğla", "Muş", "Nevşehir", "Niğde", "Ordu", "Osmaniye", "Rize", "Sakarya", "Samsun", "Şanlıurfa", "Siirt", "Sinop", "Şırnak", "Sivas", "Tekirdağ", "Tokat", "Trabzon", "Tunceli", "Uşak", "Van", "Yalova", "Yozgat", "Zonguldak"],
};

export const AJANS: Record<string, string[]> = {
  "İstanbul Kalkınma Ajansı (İSTKA)": ["İstanbul"], "Ankara Kalkınma Ajansı": ["Ankara"], "İzmir Kalkınma Ajansı (İZKA)": ["İzmir"],
  "Bursa Eskişehir Bilecik KA (BEBKA)": ["Bursa", "Eskişehir", "Bilecik"], "Doğu Marmara KA (MARKA)": ["Kocaeli", "Sakarya", "Düzce", "Bolu", "Yalova"],
  "Trakya KA": ["Tekirdağ", "Edirne", "Kırklareli"], "Güney Marmara KA (GMKA)": ["Balıkesir", "Çanakkale"], "Güney Ege KA (GEKA)": ["Aydın", "Denizli", "Muğla"],
  "Zafer KA (ZEKA)": ["Afyonkarahisar", "Kütahya", "Manisa", "Uşak"], "Batı Akdeniz KA (BAKA)": ["Antalya", "Isparta", "Burdur"], "Mevlana KA (MEVKA)": ["Konya", "Karaman"],
  "Ahiler KA (AHİKA)": ["Kırıkkale", "Aksaray", "Niğde", "Nevşehir", "Kırşehir"], "Batı Karadeniz KA (BAKKA)": ["Zonguldak", "Karabük", "Bartın"],
  "Kuzey Anadolu KA (KUZKA)": ["Kastamonu", "Çankırı", "Sinop"], "Orta Karadeniz KA (OKA)": ["Samsun", "Tokat", "Çorum", "Amasya"],
  "Doğu Karadeniz KA (DOKA)": ["Trabzon", "Ordu", "Giresun", "Rize", "Artvin", "Gümüşhane"], "Orta Anadolu KA (ORAN)": ["Kayseri", "Sivas", "Yozgat"],
  "Çukurova KA (ÇKA)": ["Adana", "Mersin"], "Doğu Akdeniz KA (DOĞAKA)": ["Hatay", "Kahramanmaraş", "Osmaniye"], "İpekyolu KA (İKA)": ["Gaziantep", "Adıyaman", "Kilis"],
  "Karacadağ KA": ["Şanlıurfa", "Diyarbakır"], "Dicle KA (DİKA)": ["Mardin", "Batman", "Şırnak", "Siirt"], "Fırat KA (FKA)": ["Malatya", "Elazığ", "Bingöl", "Tunceli"],
  "Kuzeydoğu Anadolu KA (KUDAKA)": ["Erzurum", "Erzincan", "Bayburt"], "Serhat KA (SERKA)": ["Kars", "Ağrı", "Iğdır", "Ardahan"], "Doğu Anadolu KA (DAKA)": ["Van", "Muş", "Bitlis", "Hakkari"],
};
export const ajansOf = (il: string) => Object.keys(AJANS).find((k) => AJANS[k].includes(il)) || "—";
const ORG_TYPES = ["STK", "Kooperatif"]; // ölçek bu türler için eleme nedeni değil

export function today() {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return t;
}
const YEAR = () => new Date().getFullYear();
export const thisYear = YEAR;

export const fmtTL = (n: number | null | undefined) => (n == null ? "—" : new Intl.NumberFormat("tr-TR").format(n) + " TL");
export const fmtDate = (s: string | null | undefined) =>
  s ? new Date(s + "T00:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" }) : "";
const d = (s: string | null | undefined) => (s ? new Date(s + "T00:00:00") : null);
const days = (a: Date, b: Date) => Math.round((a.getTime() - b.getTime()) / 86400000);
const fmtMonth = (dt: Date) => dt.toLocaleDateString("tr-TR", { month: "long", year: "numeric" });

export function nextEstimate(p: Program) {
  if (p.tahminiAcilis) return d(p.tahminiAcilis);
  if (!p.yillik || !p.basvuru.kapanis) return null;
  const n = d(p.basvuru.kapanis)!;
  const t = today();
  while (n < t) n.setFullYear(n.getFullYear() + 1);
  return n;
}

export type Status = { key: "acik" | "yakinda" | "ileride" | "tahmini" | "kapali" | "belirsiz"; txt: string; cls: "" | "ok" | "warn" | "bad" };

export function programStatus(p: Program): Status {
  const T = today();
  const b = p.basvuru, ac = d(b.acilis), ka = d(b.kapanis);
  const est = (ka && ka < T) || (!ka && !ac) ? nextEstimate(p) : null;
  if (est) {
    const n = days(est, T);
    return { key: n <= 120 ? "tahmini" : "kapali", txt: (p.tahminiAcilis ? "Tahmini açılış: " : "Tahmini son başvuru: ") + fmtMonth(est), cls: n <= 120 ? "warn" : "" };
  }
  if (b.tip === "Belirsiz") return { key: "belirsiz", txt: "Tarih belirsiz", cls: "" };
  if (ka && ka < T) return { key: "kapali", txt: "Kapandı · " + fmtDate(b.kapanis), cls: "bad" };
  if (ac && ac > T) {
    const n = days(ac, T);
    return { key: n <= 90 ? "yakinda" : "ileride", txt: "Açılış " + fmtDate(b.acilis), cls: "warn" };
  }
  if (b.tip === "Sürekli") return { key: "acik", txt: "Sürekli açık", cls: "ok" };
  if (ac && ac <= T && !ka) return { key: "acik", txt: "Açık · son tarih teyit edilecek", cls: "ok" };
  if (ka) {
    const n = days(ka, T);
    return { key: "acik", txt: n <= 14 ? "Açık · " + n + " gün kaldı" : "Açık · son " + fmtDate(b.kapanis), cls: n <= 14 ? "warn" : "ok" };
  }
  return { key: "belirsiz", txt: b.tip === "Çağrı" ? "Çağrı bekleniyor" : "Dönem takvimi bekleniyor", cls: "" };
}

export function limitTxt(p: Program) {
  if (p.ustLimitTL) return fmtTL(p.ustLimitTL);
  const x = p.ustLimitDoviz;
  return x ? new Intl.NumberFormat("tr-TR").format(x.tutar) + " " + x.birim : "—";
}
export function oranTxt(p: Program) {
  if (p.oranMin == null && p.oranMax == null) return "—";
  if (p.oranMin == null || p.oranMin === p.oranMax) return "%" + (p.oranMax ?? p.oranMin);
  return "%" + p.oranMin + "–" + p.oranMax;
}

export type Eval =
  | { ok: false; reasons: string[] }
  | { ok: true; total: number; parts: { sIht: number; sZam: number; sTut: number; sOz: number }; ortak: string[]; st: Status; warns: string[]; sor: string[] };

/**
 * bilinmeyen: hızlı soruda henüz bilinmeyen müşteri alanları. Bu alanlardaki şartlar
 * programı elemez, "arayana sorulacaklar" listesine (sor) yazılır.
 */
export function evaluate(c: Musteri, p: Program, bilinmeyen?: Set<string>): Eval {
  const reasons: string[] = [];
  const sor: string[] = [];
  const check = (alan: string, gecti: boolean, metin: string) => {
    if (gecti) return;
    if (bilinmeyen?.has(alan)) sor.push(metin); else reasons.push(metin);
  };
  check("tur", p.hedefKitle.includes(c.tur), "Hedef kitle: " + p.hedefKitle.join(", "));
  check("olcek", !p.olcek.length || ORG_TYPES.includes(c.tur) || p.olcek.includes(c.olcek), "Ölçek: " + p.olcek.join(", "));
  check("sektor", p.sektor.includes("Tümü") || p.sektor.includes(c.sektor), "Sektör: " + p.sektor.join(", "));
  check("il", p.bolge.includes("Tüm Türkiye") || p.bolge.includes(c.il), "Bölge: " + (p.bolge.length > 6 ? p.bolge.length + " il (" + p.bolge.slice(0, 5).join(", ") + "…)" : p.bolge.join(", ")));
  const yas = YEAR() - Number(c.kurulusYili || YEAR());
  if (p.firmaYasiMaxYil != null) check("kurulusYili", yas <= p.firmaYasiMaxYil, "Firma yaşı en fazla " + p.firmaYasiMaxYil + " yıl" + (bilinmeyen?.has("kurulusYili") ? "" : " (müşteri " + yas + " yıl)"));
  if (p.calisanMin != null) check("calisan", c.calisan >= p.calisanMin, "En az " + p.calisanMin + " çalışan");
  if (p.calisanMax != null) check("calisan", c.calisan <= p.calisanMax, "En fazla " + p.calisanMax + " çalışan");
  if (reasons.length) return { ok: false, reasons };

  const ortak = p.ihtiyac.filter((x) => c.ihtiyaclar.includes(x));
  const sIht = ortak.length ? 50 : 0;
  const st = programStatus(p);
  const sZam = st.key === "acik" ? 20 : st.key === "yakinda" || st.key === "tahmini" ? 10 : 0;
  let sTut = 0;
  if (p.ustLimitTL && c.yatirimTL) sTut = Math.round(Math.min(1, p.ustLimitTL / c.yatirimTL) * 20);
  const ozel = !p.sektor.includes("Tümü") || !p.bolge.includes("Tüm Türkiye");
  const sOz = ozel ? 10 : 0;

  const warns: string[] = [];
  if (c.vergiBorcu) warns.push("Müşterinin vergi/SGK borcu var; çoğu programda başvuru şartı.");
  const once = (c.oncekiDestekler || "").toLocaleLowerCase("tr");
  const keys = (p.anahtar || [p.kurum.split(" ")[0]]).map((k) => k.toLocaleLowerCase("tr"));
  if (once && keys.some((k) => once.includes(k)))
    warns.push("Müşteri bu kurumla daha önce çalışmış: deneyim artı puan olabilir; devam eden proje ve mükerrerlik şartını kontrol edin.");
  if (p.ortaklik && p.ortaklik.gerekli && !c.ortakVar) warns.push("Uluslararası ortak gerekli (" + (p.ortaklik.not || "") + "); müşterinin kayıtlı ortağı yok.");
  if (p.id === "ajans-genel") warns.push("Müşterinin ajansı: " + ajansOf(c.il) + ". Güncel çağrıları ajansın sitesinden kontrol edin.");
  if (!p.dogrulandi) warns.push("Oran veya limit resmi metinden doğrulanmadı.");
  if (p.sonKontrol && days(today(), d(p.sonKontrol)!) > 182) warns.push("Bilgi 6 aydan eski (" + fmtDate(p.sonKontrol) + ").");
  if (p.digerSartlar) warns.push("Diğer şartları elle kontrol edin.");
  if (!p.ustLimitTL)
    warns.push(
      p.ustLimitDoviz
        ? "Üst limit döviz cinsinden (" + p.ustLimitDoviz.not + " " + p.ustLimitDoviz.birim + "); tutar puanı verilmedi."
        : "Üst limit bilinmiyor; tutar puanı verilmedi.",
    );
  return { ok: true, total: sIht + sZam + sTut + sOz, parts: { sIht, sZam, sTut, sOz }, ortak, st, warns, sor };
}

export function emptyClient(): Omit<Musteri, "id"> {
  return { ad: "", tur: "KOBİ", olcek: "Mikro", sektor: "İmalat", il: "Ankara", kurulusYili: YEAR(), calisan: 1, ciro: null, ihracatOrani: 0, ihtiyaclar: [], yatirimTL: null, oncekiDestekler: "", vergiBorcu: false, ortakVar: false, ortakUlkeler: "", durum: "Aday", iletisim: "", notlar: "" };
}
