"use client";
import ButtonCopy from "@/components/ui/button-copy";
import { PixelHeading } from "@/components/ui/pixel-heading";
import { Badge as BitBadge } from "@/components/ui/8bit-badge";
import { Badge } from "@/components/ui/badge";
import type { ReactNode } from "react";

// Section titles: pixel type that shifts style on hover for Estee (Cult UI's Pixel Heading),
// clean sans with a serif italic word for Chimbuzor.
export function SectionHeading({ pixel, plain, italic }: { pixel: boolean; plain: string; italic: string }) {
  if (pixel)
    return (
      <PixelHeading as="h2" initialFont="square" hoverFont="circle" className="text-[clamp(40px,6vw,84px)] leading-none">
        {`${plain} ${italic}`}
      </PixelHeading>
    );
  return (
    <h2 className="text-[clamp(40px,6vw,84px)] font-semibold leading-none tracking-[-0.045em]">
      {plain} <span className="serif-i">{italic}</span>
    </h2>
  );
}

export function StatusBadge({ pixel, children }: { pixel: boolean; children: ReactNode }) {
  return pixel ? (
    <BitBadge font="retro" className="text-[11px]">{children}</BitBadge>
  ) : (
    <Badge className="rounded-full bg-white/90 px-2.5 py-1 text-black">{children}</Badge>
  );
}

export function CopyEmail({ email }: { email: string }) {
  return (
    <div className="flex items-center justify-center gap-3">
      <span className="text-lg text-muted-foreground">{email}</span>
      <ButtonCopy onCopy={() => navigator.clipboard.writeText(email)} />
    </div>
  );
}
