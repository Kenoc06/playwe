import Link from "next/link";
import { primaryButtonClass } from "@/components/shared/styles";
import { adminHref } from "@/lib/admin/routes";
import { requireAdmin } from "@/lib/admin/session";
import { signOutAction } from "../login/actions";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link href={adminHref()} className="font-display text-2xl font-extrabold">
          Panel
        </Link>
        <nav aria-label="Secciones del panel" className="flex flex-wrap gap-1 text-sm font-bold">
          <Link href={adminHref("/palabras")} className="rounded-xl px-3 py-2">
            Palabras
          </Link>
          <Link href={adminHref("/personajes")} className="rounded-xl px-3 py-2">
            Personajes
          </Link>
          <Link href={adminHref("/crucigramas")} className="rounded-xl px-3 py-2">
            Crucigramas
          </Link>
          <Link href={adminHref("/desafios")} className="rounded-xl px-3 py-2">
            Desafíos
          </Link>
          <Link href={adminHref("/rankings")} className="rounded-xl px-3 py-2">
            Rankings
          </Link>
          <Link href={adminHref("/historial")} className="rounded-xl px-3 py-2">
            Historial
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-mute hidden text-sm sm:inline">{session.email}</span>
          <form action={signOutAction}>
            <button type="submit" className={primaryButtonClass}>
              Cerrar sesión
            </button>
          </form>
        </div>
      </header>
      {children}
    </div>
  );
}
