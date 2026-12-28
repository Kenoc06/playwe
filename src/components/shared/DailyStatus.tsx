"use client";

import { useServerNow } from "@/hooks/use-server-now";
import { formatChallengeDateLabel, formatCountdown } from "@/lib/date/format";
import { getChallengeDate, msUntilNextChallenge } from "@/lib/date/panama";
import { Chip } from "./Chip";
import { ClockIcon } from "./icons";

export function DailyStatus() {
  const now = useServerNow();

  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-mute min-h-5 text-sm font-medium">
        {now ? formatChallengeDateLabel(getChallengeDate(now)) : null}
      </p>
      <Chip>
        <ClockIcon size={16} />
        Nuevo desafío en{" "}
        <span className="tabular-nums">
          {now ? formatCountdown(msUntilNextChallenge(now)) : "--:--:--"}
        </span>
      </Chip>
    </div>
  );
}
