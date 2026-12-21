"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import SmoothButton from "@/components/ui/smooth-button";

// Every button on the site is Smooth UI's SmoothButton at one size (44px), pill shaped.
export function Btn({ href, children, outline, className = "" }: { href: string; children: ReactNode; outline?: boolean; className?: string }) {
  const external = /^(https?:|mailto:)/.test(href);
  return (
    <SmoothButton asChild size="lg" shape="pill" variant={outline ? "outline" : "default"} className={`px-6 text-[15px] font-medium ${outline ? "hover:bg-secondary" : ""} ${className}`}>
      {external ? (
        <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
          {children}
        </a>
      ) : (
        <Link href={href}>{children}</Link>
      )}
    </SmoothButton>
  );
}

// Clickable text gets the side's accent colour so it reads as a link.
export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  const external = /^(https?:|mailto:)/.test(href);
  const cls = "tap font-medium text-accent underline-offset-4 hover:underline";
  return external ? (
    <a href={href} className={cls} target="_blank" rel="noreferrer">
      {children}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}
