import Link from "next/link";
import { Chip } from "./Chip";
import { primaryButtonClass } from "./styles";

export function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <section className="flex flex-col items-start gap-4 pt-8 md:pt-14">
      <Chip>Próximamente</Chip>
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
