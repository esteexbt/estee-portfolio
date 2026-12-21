import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SidePage } from "@/components/side-page";
import { getSide, sideKeys } from "@/content/site";

export function generateStaticParams() {
  return sideKeys.map((side) => ({ side }));
}

export async function generateMetadata(props: PageProps<"/[side]">): Promise<Metadata> {
  const s = getSide((await props.params).side);
  if (!s) return {};
  return { title: `${s.fullName}: brands, products and motion`, description: s.intro };
}

export default async function Page(props: PageProps<"/[side]">) {
  const s = getSide((await props.params).side);
  if (!s) notFound();
  return <SidePage sideKey={s.key} />;
}
