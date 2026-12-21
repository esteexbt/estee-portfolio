import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Side } from "@/content/site";

// One row of pill buttons in the middle of the page, all the same height (38px).
export function Nav({ side, other, base = "" }: { side: Side; other: Side; base?: string }) {
  const items = [
    ["Work", "#work"],
    ["Services", "#services"],
    ["About", "#about"],
    ["Reel", "#reel"],
  ];
  const pill = "nav-pill flex !h-[38px] items-center whitespace-nowrap rounded-full px-3.5 text-[13.5px] font-medium transition-colors";
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3">
      <nav className="site-nav pointer-events-auto flex items-center gap-1 rounded-full border p-1 shadow-[var(--shadow)]" aria-label={`${side.name} menu`}>
        {items.map(([label, hash]) => (
          <Link key={label} href={`${base}${hash}`} className={`${pill} hidden text-foreground/70 hover:bg-secondary hover:text-foreground md:flex`}>
            {label}
          </Link>
        ))}
        <Link href={`/${other.key}`} className={`${pill} text-accent hover:bg-secondary`}>
          {other.label} side
        </Link>
        <Link href={`${base}#contact`} className={`${pill} gap-1.5 bg-primary text-primary-foreground hover:opacity-90`}>
          Get in touch <ArrowUpRight className="size-4" />
        </Link>
      </nav>
    </header>
  );
}
