// Intent events distinguish a manual seek/stop from the cursor reset on a real wrap.
export type TransportIntent = 'stop' | 'seek' | 'wrap' | 'end';
const listeners = new Set<(intent: TransportIntent) => void>();
export function listenTransport(listener: (intent: TransportIntent) => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export function transportIntent(intent: TransportIntent) {
  for (const listener of listeners) listener(intent);
}
