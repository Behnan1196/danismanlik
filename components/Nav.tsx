"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useData } from "./Providers";

const LINKS = [
  { href: "/soru", label: "Hızlı soru", icon: "M12 18h.01M9.5 9a2.5 2.5 0 115 0c0 2-2.5 2-2.5 4M12 2a10 10 0 100 20 10 10 0 000-20z" },
  { href: "/", label: "Eşleştirme", icon: "M4 12h6m4 0h6M10 6l4 6-4 6" },
  { href: "/musteriler", label: "Müşteriler", icon: "M8 11a3 3 0 100-6 3 3 0 000 6zm8 0a3 3 0 100-6M2 20c0-3 3-5 6-5s6 2 6 5m2-5c3 0 6 2 6 5" },
  { href: "/katalog", label: "Katalog", icon: "M5 4h10l4 4v12H5zM9 10h6M9 14h6" },
];

export default function Nav() {
  const path = usePathname();
  const { demo, email, signOut } = useData();
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  return (
    <>
      <header className="top">
        <div className="wrap bar">
          <Link href="/" className="brand">Destek Eşleştirme<small>{demo ? "Demo · kayıtlar bu tarayıcıda" : email}</small></Link>
          <nav className="topnav" aria-label="Ana menü">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} aria-current={active(l.href) ? "page" : undefined}>{l.label}</Link>
            ))}
          </nav>
          {!demo && <button className="btn ghost out" onClick={signOut}>Çıkış</button>}
        </div>
      </header>
      <nav className="tabbar" aria-label="Ana menü">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} aria-current={active(l.href) ? "page" : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={l.icon} /></svg>
            {l.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
