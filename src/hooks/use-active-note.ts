import { useSyncExternalStore } from "react";

/**
 * The article pairs one inline reference with one right-margin sidenote.
 * A tiny external store lets the two halves live in separate subtrees — the
 * reference sits inside a paragraph, the note in the margin column — without
 * wrapping the whole article in a provider or re-rendering the prose.
 */
let activeNote: string | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const read = () => activeNote;

export function setActiveNote(note: string | null) {
  if (activeNote === note) return;
  activeNote = note;
  for (const listener of listeners) listener();
}

export function useActiveNote() {
  return useSyncExternalStore(subscribe, read, () => null);
}
