import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BottomNav } from "@/components/navigation/BottomNav";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a
        href="#contenido"
        className="focus:border-line focus:bg-c3 focus:text-on-accent sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-xl focus:border-2 focus:px-4 focus:py-2 focus:font-bold"
      >
        Saltar al contenido
      </a>
      <Suspense fallback={<div aria-hidden="true" className="h-16" />}>
        <SiteHeader />
      </Suspense>
      <main
        id="contenido"
        tabIndex={-1}
        className="mx-auto w-full max-w-5xl flex-1 px-5 pb-10 focus:outline-none md:px-8"
      >
        {children}
      </main>
      <Suspense fallback={null}>
        <BottomNav />
      </Suspense>
    </>
  );
}
