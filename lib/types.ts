export type Basvuru = {
  tip: "Sürekli" | "Dönemsel" | "Çağrı" | "Belirsiz" | string;
  acilis: string | null;
  kapanis: string | null;
};

export type Program = {
  id: string;
  kurum: string;
  ad: string;
  kategori: string[];
  ihtiyac: string[];
  destekTuru: string[];
  hedefKitle: string[];
  olcek: string[];
  sektor: string[];
  bolge: string[];
  firmaYasiMaxYil: number | null;
  calisanMin: number | null;
  calisanMax: number | null;
  oranMin: number | null;
  oranMax: number | null;
  ustLimitTL: number | null;
  ustLimitDoviz?: { tutar: number; birim: string; not: string } | null;
  basvuru: Basvuru;
  yillik?: boolean;
  gecmisCagrilar?: { yil: number; kapanis: string | null; not: string }[];
  tahminiAcilis?: string | null;
  digerSartlar: string;
  kaynak: string;
  sonKontrol: string;
  dogrulandi: boolean;
  anahtar?: string[];
  ortaklik?: { gerekli: boolean; enAzUlke?: number; not?: string } | null;
};

export type Musteri = {
  id: string;
  ad: string;
  tur: string;
  olcek: string;
  sektor: string;
  il: string;
  kurulusYili: number;
  calisan: number;
  ciro: number | null;
  ihracatOrani: number;
  ihtiyaclar: string[];
  yatirimTL: number | null;
  oncekiDestekler: string;
  vergiBorcu: boolean;
  ortakVar?: boolean;
  ortakUlkeler?: string;
  durum: string;
  iletisim: string;
  notlar: string;
  ornek?: boolean;
};

/** musteriId -> programId -> aşama */
export type Takipler = Record<string, Record<string, string>>;

/** Hızlı soru kaydı: telefonla gelen ilk talep */
export type Soru = {
  id: string;
  soru: string;
  arayan: string;
  iletisim: string;
  referans: string;
  profil: { tur: string; olcek: string; sektor: string; il: string; yatirimTL: number | null; ihtiyaclar: string[]; kurulusYili?: number | null; calisan?: number | null };
  oneriler: string[]; // ilk programların id'leri
  musteriId: string | null;
  olusturan?: string | null;
  olusturuldu: string;
};
