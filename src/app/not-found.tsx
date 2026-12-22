import type { Metadata } from "next";
import { Suspense } from "react";
import { Lost } from "@/components/lost";

export const metadata: Metadata = { title: "Page not found | Chimbuzor Ogodo (Estee)" };

export default function NotFound() {
  return (
    <Suspense>
      <Lost />
    </Suspense>
  );
}
