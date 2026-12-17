export function TypingIndicator({ label = 'Aria is typing' }: { label?: string }) {
  return (
    <span className="typing" role="status" aria-label={label}>
      <span className="typing__dot" aria-hidden="true" />
      <span className="typing__dot" aria-hidden="true" />
      <span className="typing__dot" aria-hidden="true" />
    </span>
  )
}
