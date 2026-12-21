import Link from "next/link";

export default function NotFound() {
  return (
    <main data-side="estee" className="grid min-h-svh place-items-center bg-background p-6 text-center text-foreground">
      <div>
        <h1 className="text-[clamp(80px,16vw,200px)] font-semibold leading-none tracking-[-0.05em] text-primary">
          404
        </h1>
        <p className="mt-4 text-muted-foreground">This page wandered off the chain.</p>
        <Link href="/" className="mt-8 inline-flex h-11 items-center rounded-full bg-primary px-6 font-medium text-primary-foreground">
          Back home
        </Link>
      </div>
    </main>
  );
}
