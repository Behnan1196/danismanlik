# Destek Eşleştirme

Müşterileri devlet desteği, hibe ve kredi programlarıyla eşleştiren ekip uygulaması.
Next.js 16 + Supabase + Vercel; telefonda ana ekrana eklenebilir.

## Ekranlar
- **Hızlı soru** (`/soru`): telefondaki ilk soruyu yaz ("Konya'da sucuk fabrikası kurmak istiyor"); sözlük il, sektör, ihtiyaç ve tutarı çıkarır, bilinmeyen bilgiler elemez, "arayana sorulacaklar" listesine düşer. Soru kaydedilir ve müşteriye dönüştürülebilir. Yeni kelimeler `lib/sozluk.ts` içindeki KURALLAR listesine eklenir.
- **Eşleştirme** (`/`): müşteri seç, uygun programları puana göre sırala, programı takibe al.
- **Müşteriler** (`/musteriler`): ekle, düzenle, sil; takipteki programlar.
- **Katalog** (`/katalog`): filtrele, program ayrıntısı, program ekle/düzenle/sil.

Puan: ihtiyaç uyumu 50 · başvuru zamanı 20 · destek tutarı 20 · sektör/bölge özelliği 10. Mantık `lib/logic.ts` içinde.

## Kurulum (bir kez)

### 1. Supabase
1. **SQL Editor**'de `supabase/01_sema.sql` dosyasının içeriğini çalıştırın (tablolar ve güvenlik kuralları).
2. Aynı yerde `supabase/02_programlar.sql` (programlar) ve `supabase/04_sorular.sql` (hızlı soru kayıtları) dosyalarını çalıştırın.
3. **Authentication > Users > Add user > Create new user**: her ekip üyesi için e-posta ve şifre girin, "Auto Confirm User" işaretli olsun.
4. SQL Editor'de ekibi ekleyin (yalnızca bu listedeki e-postalar veriyi görür):
   ```sql
   insert into public.ekip (email, ad) values ('sizin@eposta.com', 'Ad');
   ```
5. **Authentication > Sign In / Providers**: "Allow new users to sign up" kapalı olsun.
6. **Authentication > URL Configuration**: Site URL olarak Vercel adresini yazın (şifre sıfırlama bağlantısı için).

### 2. Vercel
1. vercel.com > **Add New > Project** > bu GitHub deposunu seçin.
2. **Environment Variables** bölümüne `.env.example`'daki iki değeri (Supabase URL ve publishable key) girin.
3. **Deploy**.

## Yerel geliştirme
```bash
npm install
cp .env.example .env.local   # değerleri doldurun ya da NEXT_PUBLIC_DEMO=1 yapın
npm run dev
```

## Katalog verisini güncellemek
Uygulama içinden düzenleme Supabase'e yazılır. Toplu güncelleme için `lib/programlar.json` düzenlenip
`node scripts/seed-sql.mjs` ile `supabase/02_programlar.sql` yeniden üretilir ve SQL Editor'de çalıştırılır
(aynı id'li programların üzerine yazar).
