/** Αναλογικό ρολόι τοίχου που δείχνει την πραγματική ώρα. */
export default function WallClock({ date }) {
  const s = date.getSeconds()
  const m = date.getMinutes() + s / 60
  const h = (date.getHours() % 12) + m / 60

  return (
    <div className="desk__clock" role="img" aria-label={`Ρολόι: ${date.toLocaleTimeString('el-GR')}`}>
      <svg viewBox="-50 -50 100 100">
        <circle r="47" fill="#f8fafc" stroke="#1f2937" strokeWidth="5" />
        {Array.from({ length: 12 }, (_, i) => (
          <line
            key={i}
            y1="-40"
            y2={i % 3 === 0 ? '-32' : '-36'}
            stroke="#1f2937"
            strokeWidth={i % 3 === 0 ? 3 : 1.5}
            transform={`rotate(${i * 30})`}
          />
        ))}
        <line y1="4" y2="-22" stroke="#111827" strokeWidth="4.5" strokeLinecap="round" transform={`rotate(${h * 30})`} />
        <line y1="6" y2="-33" stroke="#111827" strokeWidth="3" strokeLinecap="round" transform={`rotate(${m * 6})`} />
        <line y1="9" y2="-37" stroke="#dc2626" strokeWidth="1.4" strokeLinecap="round" transform={`rotate(${s * 6})`} />
        <circle r="3" fill="#dc2626" />
      </svg>
    </div>
  )
}
