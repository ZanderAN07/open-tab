export function Vinyl({ artist, palette }: { artist: string; palette: string }) {
  const hash = Array.from(artist + palette).reduce(
    (sum, ch) => (sum * 31 + ch.charCodeAt(0)) >>> 0,
    0,
  );
  const color = ['#efb195', '#9dd9c1', '#cac0ef', '#f1cc88', '#9cc6eb', '#efa6ba'][hash % 6];
  return (
    <svg className="vinyl" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="6" fill={color} />
      <circle cx="16" cy="16" r="14" fill="#22221f" />
      {[10, 12].map((r) => (
        <circle
          key={r}
          cx="16"
          cy="16"
          r={r}
          fill="none"
          stroke={color}
          strokeOpacity=".42"
          strokeDasharray="13 6 4 9"
          transform={`rotate(${hash % 360} 16 16)`}
        />
      ))}
      <circle cx="16" cy="16" r="7.5" fill={color} />
      <text x="16" y="19.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#161613">
        {artist.charAt(0).toUpperCase()}
      </text>
    </svg>
  );
}
