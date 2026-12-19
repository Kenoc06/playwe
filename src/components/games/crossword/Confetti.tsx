const COLORS = ["bg-c1", "bg-c2", "bg-c3", "bg-correct", "bg-miss"] as const;

const PIECES = Array.from({ length: 24 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  delay: (i * 53) % 450,
  duration: 1100 + ((i * 29) % 700),
  color: COLORS[i % COLORS.length],
}));

export function Confetti() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-48 overflow-hidden"
    >
      {PIECES.map((piece, index) => (
        <span
          key={index}
          className={`confetti-piece absolute top-0 block h-2.5 w-1.5 rounded-[1px] ${piece.color}`}
          style={{
            left: `${piece.left}%`,
            animationDelay: `${piece.delay}ms`,
            animationDuration: `${piece.duration}ms`,
          }}
        />
      ))}
    </div>
  );
}
