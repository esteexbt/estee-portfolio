import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import "./globals.css";
import { iconsFor } from "@/lib/icons";
import { PERSON, SITE_URL, VERIFY } from "@/lib/seo";
import { ImageGuard } from "@/components/image-guard";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${PERSON.name} (${PERSON.alias}) | ${PERSON.role}`,
  authors: [{ name: PERSON.name, url: SITE_URL }],
  creator: PERSON.name,
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  verification: { google: VERIFY.google || undefined, other: VERIFY.bing ? { "msvalidate.01": VERIFY.bing } : undefined },
  icons: iconsFor("estee"),
};

// Only the font the site uses loads.
const fonts = GeistSans.variable;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fonts}>
      <body>
        {/* Always open at the top on a reload, so the hero and the scroll story start in place. */}
        <script dangerouslySetInnerHTML={{ __html: "try{history.scrollRestoration='manual';if(!location.hash)window.scrollTo(0,0)}catch(e){}" }} />
        {children}
        <ImageGuard />
      </body>
    </html>
  );
}
