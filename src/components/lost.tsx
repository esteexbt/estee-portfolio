"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

const COPY = {
  estee: { line: "This page wandered off the chain.", back: "Back to Estee" },
  chimbuzor: { line: "This page isn't here. It may have moved, or it isn't out yet.", back: "Back to Chimbuzor" },
};
const nothing = () => () => {};

/** The 404 page, in the colours of whichever side the visitor was on. */
export function Lost() {
  const path = usePathname();
  // One 404 page is built for every address, so the side is only known in the browser.
  // It stays hidden until then, so the wrong colours never flash.
  const ready = useSyncExternalStore(nothing, () => true, () => false);
  const side = ready && path?.split("/")[1] === "chimbuzor" ? "chimbuzor" : "estee";
  const c = COPY[side];
  return (
    <main data-side={side} className="grid min-h-svh place-items-center bg-background p-6 text-center text-foreground" style={ready ? undefined : { visibility: "hidden" }}>
      <div>
        <h1 className="text-[clamp(80px,16vw,200px)] font-semibold leading-none tracking-[-0.05em] text-primary">404</h1>
        <p className="mt-4 text-muted-foreground">{c.line}</p>
        <Link href={`/${side}`} className="mt-8 inline-flex h-11 items-center rounded-full bg-primary px-6 font-medium text-primary-foreground">
          {c.back}
        </Link>
      </div>
    </main>
  );
}
