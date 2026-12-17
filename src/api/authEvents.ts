export type AuthEvent = 'unauthorized'

type AuthListener = (event: AuthEvent) => void

const listeners = new Set<AuthListener>()

export function onAuthEvent(listener: AuthListener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function emitAuthEvent(event: AuthEvent): void {
  for (const listener of listeners) {
    listener(event)
  }
}
