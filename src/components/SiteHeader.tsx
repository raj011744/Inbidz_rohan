"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { showDesigner } from "@/lib/features";
import { EnquireLink } from "./EnquireLink";
import { LogoMark } from "./Logo";

const links = [
  { href: "/gallery", label: "Gallery" },
  ...(showDesigner ? [{ href: "/design", label: "Design your canvas" }] : []),
];

export function SiteHeader() {
  const path = usePathname();
  const items = [
    ...links.map((l) => (
    <Link
      key={l.href}
      href={l.href}
      aria-current={path === l.href ? "page" : undefined}
      className="py-2 transition-colors hover:text-copper aria-[current=page]:text-copper"
    >
      {l.label}
    </Link>
    )),
    <EnquireLink key="enquire" className="py-2 transition-colors hover:text-copper">Enquire</EnquireLink>,
  ];
  return (
    <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between bg-obsidian px-5 md:px-10">
      <Link href="/" className="flex items-center gap-3 font-title text-lg tracking-wide">
        <LogoMark className="h-8 w-auto" />
        Rohan Sharma
      </Link>
      <nav aria-label="Main" className="hidden gap-9 md:flex">
        {items}
      </nav>
      {/* Keyed by route so the menu closes after navigating. */}
      <details key={path} className="group md:hidden">
        <summary className="flex min-h-11 list-none items-center px-2 [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">Menu</span>
          <span className="hidden group-open:inline">Close</span>
        </summary>
        <nav
          aria-label="Main"
          className="absolute inset-x-0 top-16 flex flex-col gap-2 border-b border-seam bg-obsidian px-5 pb-8 pt-4 font-serif text-2xl"
        >
          {items}
        </nav>
      </details>
    </header>
  );
}
