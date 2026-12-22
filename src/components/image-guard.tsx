"use client";

import { useEffect } from "react";

const MEDIA = "img, video, canvas, svg image";

// Is there a picture under this point? Looks through overlays, and leaves text links alone unless they sit on a photo.
function onMedia(e: MouseEvent) {
  const el = e.target instanceof Element ? e.target : null;
  if (!el) return false;
  if (el.closest("input, textarea")) return false;
  const link = el.closest("a");
  const textLink = link && !link.querySelector(MEDIA);
  return document.elementsFromPoint(e.clientX, e.clientY).some((n) => n.matches(textLink ? "img, video" : MEDIA));
}

/** Stops the easy ways to save the work: right-click, long-press and dragging a picture out.
 *  Text can still be selected and copied. Screenshots and browser dev tools can't be blocked by any site. */
export function ImageGuard() {
  useEffect(() => {
    const menu = (e: MouseEvent) => {
      if (onMedia(e)) e.preventDefault();
    };
    const drag = (e: DragEvent) => {
      if (e.target instanceof Element && (e.target.matches(MEDIA) || e.target.querySelector(MEDIA))) e.preventDefault();
    };
    document.addEventListener("contextmenu", menu);
    document.addEventListener("dragstart", drag);
    return () => {
      document.removeEventListener("contextmenu", menu);
      document.removeEventListener("dragstart", drag);
    };
  }, []);
  return null;
}
