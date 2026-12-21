import type { Metadata } from "next";

// The tab icon follows the side: the duck on the first page and the Web3 side, the portrait on
// the Web2 side. Each is a square with softly rounded corners (the corners are see-through).
export function iconsFor(key: "estee" | "chimbuzor"): Metadata["icons"] {
  return {
    icon: [
      { url: `/icons/${key}-icon-32.png`, sizes: "32x32", type: "image/png" },
      { url: `/icons/${key}-icon-64.png`, sizes: "64x64", type: "image/png" },
    ],
    apple: [{ url: `/icons/${key}-apple-180.png`, sizes: "180x180", type: "image/png" }],
  };
}
