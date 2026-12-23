"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TopNav } from "@/components/navigation/TopNav";
import { ArrowLeftIcon } from "@/components/shared/icons";
import { iconButtonClass } from "@/components/shared/styles";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { appConfig } from "@/config/app";
import { getGameModeByPath } from "@/config/games";
import { cn } from "@/utils/cn";

export function SiteHeader() {
  const pathname = usePathname();
  const inGame = getGameModeByPath(pathname) !== undefined;

  return (
    <header className="mx-auto flex w-full max-w-5xl items-center gap-3 px-5 pt-5 md:px-8 md:pt-6">
      {inGame ? (
        <Link href="/" aria-label="Volver al inicio" className={cn(iconButtonClass, "lg:hidden")}>
          <ArrowLeftIcon />
        </Link>
      ) : null}
      <Link href="/" className="flex items-center gap-2">
        <Image
          src={appConfig.logo}
          alt=""
          width={44}
          height={35}
          loading="eager"
          className={cn(inGame && "hidden sm:block")}
        />
        <span className="font-display text-c1 text-[34px] leading-none font-extrabold tracking-tight [text-shadow:3px_3px_0_var(--line)]">
          {appConfig.name}
        </span>
      </Link>
      <TopNav />
      <div className="ml-auto lg:ml-0">
        <ThemeToggle />
      </div>
    </header>
  );
}
