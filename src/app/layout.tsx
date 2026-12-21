import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource-variable/newsreader/opsz-italic.css";
import "./globals.css";
import { iconsFor } from "@/lib/icons";

export const metadata: Metadata = {
  title: "Estee / Chimbuzor: brands, products and motion",
  description: "Portfolio of Estee (Web3) and Chimbuzor Ogodo (Web2): brand identity, products and motion graphics.",
  icons: iconsFor("estee"),
};

// Only the fonts the site uses load: Geist for text, Newsreader for the hero headline.
const fonts = [GeistSans, GeistMono]
  .map((f) => f.variable)
  .join(" ");

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fonts}>
      <body>
        {/* Always open at the top on a reload, so the hero and the scroll story start in place. */}
        <script dangerouslySetInnerHTML={{ __html: "try{history.scrollRestoration='manual';if(!location.hash)window.scrollTo(0,0)}catch(e){}" }} />
        {children}
      </body>
    </html>
  );
}
