// Lets any Contact Me button tell the portrait it is being hovered or pressed
// without the two components knowing about each other.

import type { ContactMode } from './brain';

export interface ContactSignal {
  mode: ContactMode;
  /** Centre of the button in viewport (client) coordinates. */
  x: number;
  y: number;
}

type Listener = (signal: ContactSignal) => void;

const listeners = new Set<Listener>();

export const portraitBus = {
  emit(signal: ContactSignal): void {
    for (const listener of [...listeners]) {
      try {
        listener(signal);
      } catch {
        // One broken subscriber must not silence the rest.
      }
    }
  },
  on(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
