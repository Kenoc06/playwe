import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CrosswordScreen } from "@/components/games/CrosswordScreen";
import { getChallengeDate, isValidChallengeDate } from "@/lib/date/panama";

export const metadata: Metadata = { title: "Crucigrama" };

export default async function PastCrosswordPage({
  params,
}: {
  params: Promise<{ fecha: string }>;
}) {
  await connection();
  const { fecha } = await params;
  if (!isValidChallengeDate(fecha)) notFound();
  return <CrosswordScreen date={fecha} today={getChallengeDate()} />;
}
