import { DailyStatus } from "@/components/shared/DailyStatus";
import { GameCard } from "@/components/shared/GameCard";
import { GAME_MODES } from "@/config/games";
import { TodayProgress } from "@/components/shared/TodayProgress";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-6 pt-5 md:pt-10">
      <section className="flex flex-col gap-3">
        <DailyStatus />
        <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
          Tus desafíos de hoy
        </h1>
      </section>
       <TodayProgress />
      <ul className="grid gap-4 md:grid-cols-3">
        {GAME_MODES.map((mode, index) => (
          <li key={mode.id} className="flex">
            <GameCard mode={mode} tilt={index % 2 === 0 ? "left" : "right"} />
          </li>
        ))}
      </ul>
    </div>
  );
}
