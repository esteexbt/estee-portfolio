// Source: Aceternity UI, ui.aceternity.com/components/focus-cards (free component).
// Adapted: cards link to project pages, show a coloured name cover until a cover image
// exists, play a muted loop on hover, and carry a status badge.
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type FocusCard = {
  title: string;
  subtitle: string;
  href: string;
  tint: string;
  src?: string;
  loop?: string;
  badge?: React.ReactNode;
};

export const Card = React.memo(
  ({
    card,
    index,
    hovered,
    setHovered,
  }: {
    card: FocusCard;
    index: number;
    hovered: number | null;
    setHovered: React.Dispatch<React.SetStateAction<number | null>>;
  }) => (
    <Link
      href={card.href}
      onMouseEnter={() => setHovered(index)}
      onMouseLeave={() => setHovered(null)}
      className={cn(
        "relative block h-72 w-full overflow-hidden rounded-3xl transition-all duration-300 ease-out md:h-80",
        hovered !== null && hovered !== index && "scale-[0.98] blur-sm"
      )}
      style={{
        background: card.src
          ? card.tint
          : `radial-gradient(130% 95% at 25% 0%, color-mix(in srgb, ${card.tint} 70%, transparent), transparent 72%), var(--secondary)`,
      }}
    >
      {card.src ? (
         
        <img src={card.src} alt={card.title} className="absolute inset-0 size-full object-cover" />
      ) : (
        <div className="absolute inset-0 grid place-items-center px-6 text-center text-3xl font-semibold tracking-tight text-foreground/40 md:text-4xl">
          {card.title}
        </div>
      )}
      {card.loop && hovered === index && (
        <video src={card.loop} autoPlay muted loop playsInline className="absolute inset-0 size-full object-cover" />
      )}
      {card.badge && <div className="absolute left-5 top-5">{card.badge}</div>}
      <div
        className={cn(
          "absolute inset-0 flex items-end justify-between gap-4 bg-black/45 px-6 py-7 transition-opacity duration-300",
          hovered === index ? "opacity-100" : "opacity-0"
        )}
      >
        <div>
          <div className="bg-gradient-to-b from-neutral-50 to-neutral-200 bg-clip-text text-xl font-medium text-transparent md:text-2xl">
            {card.title}
          </div>
          <div className="mt-1 text-sm text-neutral-200">{card.subtitle}</div>
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-black">
          <ArrowUpRight className="size-4" />
        </span>
      </div>
    </Link>
  )
);

Card.displayName = "Card";

export function FocusCards({ cards }: { cards: FocusCard[] }) {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
      {cards.map((card, index) => (
        <Card key={card.title} card={card} index={index} hovered={hovered} setHovered={setHovered} />
      ))}
    </div>
  );
}
