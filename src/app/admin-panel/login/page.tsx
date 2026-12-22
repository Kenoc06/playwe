import { redirect } from "next/navigation";
import { adminCardClass } from "@/components/admin/styles";
import { getAdminSession } from "@/lib/admin/session";
import { ADMIN_BASE } from "@/lib/admin/routes";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Acceso" };

export default async function AdminLoginPage() {
  // Si ya iniciaste sesión, te lleva directo al panel.
  const session = await getAdminSession();
  if (session) redirect(ADMIN_BASE);

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 pt-10">
      <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-tight">
        Panel de administración
      </h1>
      <div className={adminCardClass}>
        <LoginForm />
      </div>
    </div>
  );
}
