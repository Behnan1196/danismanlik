// lib/programlar.json -> supabase/02_programlar.sql
// Kullanım: node scripts/seed-sql.mjs
import { readFileSync, writeFileSync } from "node:fs";

const data = JSON.parse(readFileSync(new URL("../lib/programlar.json", import.meta.url), "utf8"));
const q = (s) => "'" + String(s).replaceAll("'", "''") + "'";
const rows = data.programlar.map(({ id, ...veri }) => `  (${q(id)}, ${q(JSON.stringify(veri))}::jsonb)`);
const sql = `-- ${data.programlar.length} program (katalog sürümü ${data.surum}).
-- 01_sema.sql'den sonra SQL Editor'de çalıştırın. Aynı id'li programlar güncellenir.
insert into public.programlar (id, veri) values
${rows.join(",\n")}
on conflict (id) do update set veri = excluded.veri, guncellendi = now();
`;
writeFileSync(new URL("../supabase/02_programlar.sql", import.meta.url), sql);
console.log(data.programlar.length, "program yazıldı");
