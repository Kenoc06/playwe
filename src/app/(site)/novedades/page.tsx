import type { Metadata } from "next";
import { releaseNotes } from "@/config/release-notes";

export const metadata: Metadata = { title: "Notas de parche" };

export default function ReleaseNotesPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 pt-5 md:pt-10">
      <h1 className="font-display text-[32px] leading-[1.05] font-extrabold tracking-tight md:text-5xl">
        Notas de parche
      </h1>
      <ul className="flex flex-col gap-4">
        {releaseNotes.map((note) => (
          <li key={note.version} className="border-line bg-surface rounded-2xl border-2 p-5">
            <p className="text-mute text-sm font-bold">
              Versión {note.version} · {note.date}
            </p>
            <h2 className="font-display mt-1 text-2xl font-extrabold">{note.title}</h2>
            <ul className="mt-3 list-disc space-y-1 pl-5">
              {note.changes.map((change) => (
                <li key={change}>{change}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
