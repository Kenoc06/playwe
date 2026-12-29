import type { Metadata } from "next";
import { RandomWordGame } from "@/components/games/RandomWordGame";

export const metadata: Metadata = { title: "Palabra aleatoria" };

export default function RandomWordPage() {
  return <RandomWordGame />;
}
