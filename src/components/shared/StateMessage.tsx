import Link from "next/link";
import { primaryButtonClass } from "./styles";

export function StateMessage({ title, description }: { title: string; description: string }) {
  return (
    <section className="flex flex-col items-start gap-4 pt-8 md:pt-14">
      <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
        {title}
      </h1>
      <p className="text-mute max-w-prose">{description}</p>
      <Link href="/" className={primaryButtonClass}>
        Volver al inicio
      </Link>
    </section>
  );
}
