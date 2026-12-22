import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SidePage } from "@/components/side-page";
import { getSide, sideKeys } from "@/content/site";
import { iconsFor } from "@/lib/icons";
import { JsonLd } from "@/components/json-ld";
import { pageMeta, sideData, SIDE_SEO } from "@/lib/seo";

export function generateStaticParams() {
  return sideKeys.map((side) => ({ side }));
}

export async function generateMetadata(props: PageProps<"/[side]">): Promise<Metadata> {
  const s = getSide((await props.params).side);
  if (!s) return {};
  return { ...pageMeta({ ...SIDE_SEO[s.key], path: `/${s.key}`, image: `/og/${s.key}.jpg`, alt: SIDE_SEO[s.key].title }), icons: iconsFor(s.key) };
}

export default async function Page(props: PageProps<"/[side]">) {
  const s = getSide((await props.params).side);
  if (!s) notFound();
  return (
    <>
      <JsonLd data={sideData(s)} />
      <SidePage sideKey={s.key} />
    </>
  );
}
