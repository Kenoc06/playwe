"use client";

import { useState, useSyncExternalStore } from "react";
import { Dialog } from "@/components/modals/Dialog";
import { releaseNotes } from "@/config/release-notes";
import { readRaw, subscribeToStore, writeRaw } from "@/lib/storage/local-store";
import { MegaphoneIcon } from "./icons";
import { iconButtonClass } from "./styles";

const SEEN_KEY = "playwe:seen:notes";
const RELEASES_URL = "https://github.com/Kenoc06/playwe/releases";
const latest = releaseNotes[0];

export function ReleaseNotesButton() {
  const [open, setOpen] = useState(false);
  const seen = useSyncExternalStore(
    subscribeToStore,
    () => readRaw(SEEN_KEY),
    () => latest.version,
  );
  const unseen = seen !== latest.version;

  function show() {
    setOpen(true);
    writeRaw(SEEN_KEY, latest.version);
  }

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label={unseen ? "Notas de parche, hay novedades" : "Notas de parche"}
        className={`${iconButtonClass} relative`}
      >
        <MegaphoneIcon />
        {unseen ? (
          <span
            aria-hidden="true"
            className="bg-c3 border-line absolute -top-1.5 -right-1.5 size-4 rounded-full border-2"
          />
        ) : null}
      </button>

      <Dialog open={open} onClose={() => setOpen(false)} title="Notas de parche">
        <p className="text-mute text-sm font-bold">
          Versión {latest.version} · {latest.date}
        </p>
        <h3 className="font-display mt-1 text-xl font-extrabold">{latest.title}</h3>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          {latest.changes.map((change) => (
            <li key={change}>{change}</li>
          ))}
        </ul>
        <p className="mt-4 text-sm">
          <a
            href={RELEASES_URL}
            target="_blank"
            rel="noreferrer"
            className="font-bold underline underline-offset-4"
          >
            Mira las notas de parche anteriores
          </a>
        </p>
      </Dialog>
    </>
  );
}
