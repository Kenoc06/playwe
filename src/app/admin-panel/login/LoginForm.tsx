"use client";

import { useActionState } from "react";
import { adminInputClass, adminLabelClass } from "@/components/admin/styles";
import { primaryButtonClass } from "@/components/shared/styles";
import { initialFormState } from "@/modules/admin/form-state";
import { signInAction } from "./actions";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(signInAction, initialFormState);

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <label className={adminLabelClass}>
        Correo
        <input
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={state.values?.email ?? ""}
          required
          className={adminInputClass}
        />
        {state.fieldErrors.email ? (
          <span role="alert" className="text-miss text-sm font-bold">
            {state.fieldErrors.email.join(" ")}
          </span>
        ) : null}
      </label>

      <label className={adminLabelClass}>
        Contraseña
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={adminInputClass}
        />
        {state.fieldErrors.password ? (
          <span role="alert" className="text-miss text-sm font-bold">
            {state.fieldErrors.password.join(" ")}
          </span>
        ) : null}
      </label>

      {state.error ? (
        <p role="alert" className="text-miss font-bold">
          {state.error}
        </p>
      ) : null}

      <div>
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Entrando…" : "Entrar"}
        </button>
      </div>
    </form>
  );
}
