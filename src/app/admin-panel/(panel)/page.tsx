import { adminCardClass } from "@/components/admin/styles";
import { requireAdmin } from "@/lib/admin/session";

export const metadata = { title: "Resumen" };

export default async function AdminHomePage() {
  const session = await requireAdmin();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
        Resumen
      </h1>
      <div className={adminCardClass}>
        <p>
          Sesión iniciada como <strong>{session.email}</strong>.
        </p>
        <p className="text-mute mt-2 text-sm">
          Las secciones (palabras, personajes, crucigramas…) irán apareciendo en las próximas subfases.
        </p>
      </div>
    </div>
  );
}