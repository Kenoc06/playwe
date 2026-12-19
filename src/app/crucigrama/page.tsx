import type { Metadata } from "next";
import { connection } from "next/server";
import { CrosswordScreen } from "@/components/games/CrosswordScreen";
import { getChallengeDate } from "@/lib/date/panama";

export const metadata: Metadata = { title: "Crucigrama" };

export default async function CrosswordPage() {
  await connection();
  const today = getChallengeDate();
  return <CrosswordScreen date={today} today={today} />;
}
