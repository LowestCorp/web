/** Picture side of the chart and mood shelves, drawn for lowest. */
const ART: Record<string, [string, string, React.ReactNode]> = {
  worldwide: ["#3b1d7a", "#8b5cf6", <g key="a" fill="none" stroke="#e9ddff" strokeWidth="3"><circle cx="50" cy="50" r="30" /><ellipse cx="50" cy="50" rx="13" ry="30" /><path d="M20 50H80M25 34H75M25 66H75" /></g>],
  usa: ["#1e2a6b", "#c0487a", <path key="a" fill="#f5e9ff" d="M10 100V62h14V46h12v30h8V30h6V18h4v12h6v46h8V52h16v48z" />],
  latin: ["#8a2b5c", "#f08a4b", <g key="a" fill="#ffe3b0"><circle cx="50" cy="48" r="20" /><path d="M48 8h4v14h-4zM48 74h4v14h-4zM10 46h14v4H10zM76 46h14v4H76zM20 21l3-3 10 10-3 3zM67 68l3-3 10 10-3 3zM77 18l3 3-10 10-3-3zM30 65l3 3-10 10-3-3z" /></g>],
  now: ["#2d1457", "#a855f7", <path key="a" fill="#f0e6ff" d="M14 84V62h12v22zM32 84V46h12v38zM50 84V56h12v28zM68 84V20h12v64z" />],
  chill: ["#123c5a", "#5fb8b0", <path key="a" fill="none" stroke="#e6fffb" strokeWidth="4" d="M0 40q17-16 34 0t33 0t33 0M0 58q17-16 34 0t33 0t33 0M0 76q17-16 34 0t33 0t33 0" />],
  workout: ["#5a1030", "#e0524d", <path key="a" fill="#ffe0c2" d="M58 10L24 56h20l-8 36 38-50H52z" />],
  focus: ["#201a4d", "#6366f1", <g key="a" fill="none" stroke="#dfe0ff" strokeWidth="3"><circle cx="50" cy="50" r="34" /><circle cx="50" cy="50" r="21" /><circle cx="50" cy="50" r="8" fill="#dfe0ff" /></g>],
  love: ["#6b1d52", "#ec6f9e", <path key="a" fill="#ffe4ef" d="M50 80C24 62 16 50 16 38a17 17 0 0 1 34-6 17 17 0 0 1 34 6c0 12-8 24-34 42z" />],
  sleep: ["#0e0b2a", "#4c3a8f", <g key="a" fill="#f4e9c1"><path d="M60 18a32 32 0 1 0 22 50 27 27 0 0 1-22-50z" /><circle cx="76" cy="26" r="2.5" /><circle cx="86" cy="44" r="1.5" /><circle cx="22" cy="18" r="1.5" /></g>],
}

export function ShelfArt({ name, className = "" }: { name: string; className?: string }) {
  const [from, to, shapes] = ART[name] ?? ART.now
  return (
    <span aria-hidden className={`flex items-center justify-center ${className}`} style={{ background: `linear-gradient(150deg, ${from}, ${to})` }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className="h-full w-full">{shapes}</svg>
    </span>
  )
}
