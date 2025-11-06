"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/auth", label: "Auth" },
  { href: "/projects", label: "Projects" },
  { href: "/options", label: "Options" },
  { href: "/report", label: "Report" },
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <header className="w-full border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-sm font-semibold text-gray-900">
          Linear POC
        </Link>
        <nav className="flex items-center gap-4">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={
                  "text-sm px-2 py-1 rounded-md " +
                  (active
                    ? "bg-black text-white"
                    : "text-gray-900 hover:bg-gray-100")
                }
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}


