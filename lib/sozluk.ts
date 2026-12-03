import { LISTS } from "./logic";

/**
 * Serbest metin sorudan ("Manisa'da CNC tezgah almak istiyor") eşleştirme profili çıkarır.
 * Kurallar basit kelime eşleşmesidir; yeni kelime eklemek için KURALLAR listesine satır ekleyin.
 */

type Kural = { k: string[]; ihtiyac?: string[]; sektor?: string; tur?: string; olcek?: string };

export const KURALLAR: Kural[] = [
  // Makine ve üretim
  { k: ["cnc", "tezgah", "torna", "freze", "pres", "lazer kesim", "abkant", "enjeksiyon makine", "kaynak makine", "robot", "otomasyon"], ihtiyac: ["Makine/ekipman yatırımı"], sektor: "İmalat" },
  { k: ["makine", "ekipman", "cihaz", "forklift", "üretim hattı", "hat kur", "jeneratör"], ihtiyac: ["Makine/ekipman yatırımı"] },
  { k: ["fabrika", "atölye", "imalathane", "tesis"], ihtiyac: ["Makine/ekipman yatırımı"] },
  { k: ["tekstil", "konfeksiyon", "mobilya", "metal", "plastik", "otomotiv", "döküm", "ambalaj", "kimya", "makine imalat"], sektor: "İmalat" },
  // Gıda ve tarım
  { k: ["sucuk", "pastırma", "salam", "et ürün", "kesimhane", "mezbaha", "süt", "peynir", "mandıra", "yoğurt", "gıda", "un ", "ekmek", "fırın", "zeytin", "salça", "konserve", "bal ", "kuru meyve", "lokum", "baklava", "unlu mamul"], sektor: "Tarım ve gıda" },
  { k: ["sera", "tarla", "hayvancılık", "ahır", "büyükbaş", "küçükbaş", "besi", "arıcılık", "kümes", "tavuk", "yumurta", "tohum", "fide", "fidan", "bahçe", "çiftçi", "çiftlik", "tarım", "su ürün", "balık"], sektor: "Tarım ve gıda" },
  { k: ["traktör", "sulama", "damla sulama", "biçerdöver", "soğuk hava", "paketleme"], ihtiyac: ["Makine/ekipman yatırımı"] },
  // Kuruluş
  { k: ["kurmak", "kuracak", "kurmayı", "kurulum", "yeni iş", "iş kur", "girişim", "açmak", "açacak", "açmayı", "sıfırdan", "yeni firma", "şirket kur"], ihtiyac: ["Girişim kurma"] },
  // Pazar
  { k: ["ihracat", "ihraç", "yurt dışına sat", "e-ihracat", "pazarlama", "marka", "dış pazar"], ihtiyac: ["İhracat ve pazarlama"] },
  { k: ["fuar", "yurt dışı tanıtım", "b2b", "ticaret heyeti"], ihtiyac: ["Fuar/yurt dışı tanıtım"] },
  // Dijital ve Ar-Ge
  { k: ["yazılım", "uygulama", "mobil uygulama", "saas"], ihtiyac: ["Dijitalleşme"], sektor: "Yazılım/Bilişim" },
  { k: ["dijital", "e-ticaret", "erp", "web sitesi", "internet sitesi", "otomasyon yazılım", "yapay zeka"], ihtiyac: ["Dijitalleşme"] },
  { k: ["ar-ge", "arge", "patent", "prototip", "ürün geliştir", "inovasyon", "yenilik", "tasarım tescil"], ihtiyac: ["Ar-Ge ve ürün geliştirme"] },
  // Enerji
  { k: ["güneş", "ges", "panel", "enerji verim", "yeşil", "karbon", "atık", "geri dönüşüm", "rüzgar", "yalıtım", "ısı pompa"], ihtiyac: ["Enerji verimliliği/yeşil dönüşüm"] },
  // İnsan
  { k: ["istihdam", "personel", "eleman", "işçi", "çalışan al"], ihtiyac: ["İstihdam"] },
  { k: ["eğitim", "danışmanlık", "sertifika", "kurs", "mentor"], ihtiyac: ["Eğitim/danışmanlık"] },
  // Finansman
  { k: ["kredi", "finansman", "faiz", "kefalet", "nakit", "sermaye", "borç", "teminat", "leasing"], ihtiyac: ["Finansmana erişim"] },
  // Kuruluş türleri
  { k: ["dernek", "vakıf", "stk", "sivil toplum", "federasyon"], tur: "STK", ihtiyac: ["Sosyal proje/toplumsal fayda"] },
  { k: ["kooperatif"], tur: "Kooperatif" },
  { k: ["üniversite", "akademisyen", "öğretim üyesi", "araştırmacı"], tur: "Üniversite/araştırmacı", ihtiyac: ["Ar-Ge ve ürün geliştirme"] },
  { k: ["sosyal proje", "engelli", "kadın", "genç", "mülteci", "dezavantajlı"], ihtiyac: ["Sosyal proje/toplumsal fayda"] },
  { k: ["kapasite"], ihtiyac: ["Kurumsal kapasite geliştirme"] },
  // Diğer sektörler
  { k: ["otel", "pansiyon", "turizm", "butik otel", "kamp", "agroturizm"], sektor: "Turizm" },
  { k: ["klinik", "sağlık", "medikal", "tıbbi", "hastane", "eczane"], sektor: "Sağlık" },
  { k: ["lojistik", "depo", "nakliye", "kargo", "antrepo"], sektor: "Lojistik" },
  { k: ["mağaza", "dükkan", "kafe", "restoran", "berber", "kuaför", "market", "bakkal"], sektor: "Ticaret/Hizmet", olcek: "Mikro" },
  { k: ["esnaf", "zanaat", "usta"], olcek: "Mikro", sektor: "Ticaret/Hizmet" },
  { k: ["film", "oyun", "müzik", "yayıncılık", "reklam", "moda tasarım"], sektor: "Yaratıcı endüstriler" },
  { k: ["enerji santral", "elektrik üretim", "biyogaz"], sektor: "Enerji" },
  // Ölçek
  { k: ["mikro"], olcek: "Mikro", tur: "KOBİ" }, { k: ["küçük işletme", "küçük ölçek", "küçük firma"], olcek: "Küçük", tur: "KOBİ" }, { k: ["orta ölçek", "orta büyüklük"], olcek: "Orta", tur: "KOBİ" }, { k: ["büyük firma", "büyük işletme", "holding"], olcek: "Büyük", tur: "Büyük işletme" },
  { k: ["kobi", "işletme", "firma", "şirket", "ltd", "a ş", "limited", "fabrikası var", "üretici"], tur: "KOBİ" }, { k: ["girişimci"], tur: "Girişimci" },
];

const low = (s: string) => s.toLocaleLowerCase("tr");

export type Bilinmeyen = "tur" | "olcek" | "sektor" | "il" | "kurulusYili" | "calisan" | "yatirimTL" | "ihtiyac";

export type Profil = {
  tur: string; olcek: string; sektor: string; il: string;
  kurulusYili: number | null; calisan: number | null; yatirimTL: number | null; ihtiyaclar: string[];
  bulunan: string[]; // ekranda gösterilecek eşleşen kelimeler
};

function tutar(text: string): number | null {
  const m = low(text).match(/(\d+(?:[.,]\d+)?)\s*(milyar|milyon|bin)\s*(tl|lira|₺)?/);
  if (!m) return null;
  const n = Number(m[1].replace(",", "."));
  return Math.round(n * (m[2] === "milyar" ? 1e9 : m[2] === "milyon" ? 1e6 : 1e3));
}

export function profilCikar(text: string): Profil {
  const t = " " + low(text).replace(/[^\p{L}\p{N}-]+/gu, " ") + " ";
  const p: Profil = { tur: "", olcek: "", sektor: "", il: "", kurulusYili: null, calisan: null, yatirimTL: tutar(text), ihtiyaclar: [], bulunan: [] };
  for (const r of KURALLAR) {
    const hit = r.k.find((k) => t.includes(" " + k));
    if (!hit) continue;
    p.bulunan.push(hit.trim());
    for (const i of r.ihtiyac || []) if (!p.ihtiyaclar.includes(i)) p.ihtiyaclar.push(i);
    if (r.sektor && !p.sektor) p.sektor = r.sektor;
    if (r.tur && !p.tur) p.tur = r.tur;
    if (r.olcek && !p.olcek) p.olcek = r.olcek;
  }
  const il = LISTS.il.find((x) => t.includes(" " + low(x)));
  if (il) { p.il = il; p.bulunan.push(il); }
  const cal = t.match(/(\d+)\s*(çalışan|kişi|personel|işçi)/);
  if (cal) p.calisan = Number(cal[1]);
  const yil = t.match(/(19\d\d|20\d\d)\s*(yılında|de|da|te|ta)?\s*kurul/);
  if (yil) p.kurulusYili = Number(yil[1]);
  // Çalışan sayısı biliniyorsa ölçeği ve türü tahmin et (KOBİ tanımı: <10 mikro, <50 küçük, <250 orta)
  if (p.calisan != null) {
    if (!p.olcek) p.olcek = p.calisan < 10 ? "Mikro" : p.calisan < 50 ? "Küçük" : p.calisan < 250 ? "Orta" : "Büyük";
    if (!p.tur) p.tur = p.olcek === "Büyük" ? "Büyük işletme" : "KOBİ";
  }
  // "Kurmak istiyor" tek başına türü belirlemez: yeni şirket de olabilir, girişimci de.
  // Tür bilinmiyor kalır; hem girişimci hem şirket programları "teyit" notuyla listelenir.
  if (p.tur === "Girişimci" && p.kurulusYili == null) p.kurulusYili = new Date().getFullYear();
  if (p.yatirimTL) p.bulunan.push(new Intl.NumberFormat("tr-TR").format(p.yatirimTL) + " TL");
  return p;
}

export function bilinmeyenler(p: Profil): Set<Bilinmeyen> {
  const s = new Set<Bilinmeyen>();
  if (!p.tur) s.add("tur");
  if (!p.olcek) s.add("olcek");
  if (!p.sektor) s.add("sektor");
  if (!p.il) s.add("il");
  if (p.kurulusYili == null) s.add("kurulusYili");
  if (p.calisan == null) s.add("calisan");
  if (p.yatirimTL == null) s.add("yatirimTL");
  if (!p.ihtiyaclar.length) s.add("ihtiyac");
  return s;
}
