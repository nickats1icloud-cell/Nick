import { useId } from 'react'

/**
 * Πλαϊνό προφίλ αυτοκινήτου σε SVG (το μπροστινό μέρος δεξιά). Με `covered`
 * το αυτοκίνητο είναι σκεπασμένο με κουκούλα, σηκωμένη στη μπροστινή γωνία
 * ώστε να φαίνεται ο τροχός και ο προφυλακτήρας.
 *
 * Τα σχήματα είναι σιλουέτες αναλογιών (τετράγωνο σεντάν, κοντό hatchback,
 * χαμηλή σφήνα) — χωρίς σήματα κατασκευαστών.
 * viewBox 400×150, έδαφος στο y=130, τροχοί κέντρο y=106 / ακτίνα 22.
 */

const MODELS = {
  ke70: {
    x0: 20,
    x1: 382,
    wheels: [92, 318],
    body:
      'M20,104 L20,84 Q20,76 30,75 L112,71 L150,47 Q154,43 162,43 L258,43 Q266,43 271,48 L304,71 L372,73 Q382,74 382,84 L382,104 Q382,108 376,108 L344,108 A26,26 0 0 0 292,108 L118,108 A26,26 0 0 0 66,108 L26,108 Q20,108 20,104 Z',
    glass: [
      'M120,71 L153,49 Q156,46 162,46 L205,46 L205,71 Z',
      'M211,46 L256,46 Q263,46 267,50 L296,71 L211,71 Z',
    ],
    doors: [208, 140, 262],
    belt: 'M22,86 L380,86',
  },
  eg5: {
    // hatchback: σχεδόν κάθετη πλάτη, μηδενικό πορτμπαγκάζ, πιο κοντό
    x0: 50,
    x1: 358,
    wheels: [98, 300],
    body:
      'M50,104 L50,80 Q50,72 58,70 L68,69 L92,45 Q96,41 104,41 L236,42 Q244,42 250,47 L290,70 L348,76 Q358,78 358,88 L358,104 Q358,108 352,108 L326,108 A26,26 0 0 0 274,108 L124,108 A26,26 0 0 0 72,108 L56,108 Q50,108 50,104 Z',
    glass: [
      'M76,67 L95,48 Q98,45 104,45 L170,45 L170,68 Z',
      'M176,45 L234,45 Q241,45 246,49 L280,69 L176,69 Z',
    ],
    doors: [173, 248],
    belt: 'M52,84 L356,88',
  },
  e36: {
    x0: 16,
    x1: 386,
    wheels: [88, 320],
    body:
      'M16,104 L16,86 Q16,77 28,76 L104,72 L146,49 Q151,46 160,46 L250,46 Q262,46 270,53 L320,71 L376,77 Q386,79 386,90 L386,104 Q386,108 380,108 L346,108 A26,26 0 0 0 294,108 L114,108 A26,26 0 0 0 62,108 L22,108 Q16,108 16,104 Z',
    // κουπέ: μία μεγάλη πόρτα και μικρό πίσω πλαϊνό τζάμι
    glass: [
      'M112,72 L148,52 Q152,50 160,50 L178,50 L178,72 Z',
      'M184,50 L248,50 Q258,50 265,56 L306,72 L184,72 Z',
    ],
    doors: [180, 270],
    belt: 'M18,88 L384,90',
  },
}

function Wheel({ x }) {
  return (
    <g transform={`translate(${x} 106)`}>
      <circle r="22" fill="#0d0d0f" />
      <circle r="14.5" fill="#8f949c" />
      <circle r="14.5" fill="none" stroke="#c9ccd1" strokeWidth="1.2" />
      {[0, 72, 144, 216, 288].map((a) => (
        <rect key={a} x="-1.6" y="-13" width="3.2" height="10" rx="1" fill="#5b6068" transform={`rotate(${a})`} />
      ))}
      <circle r="3.4" fill="#3a3e45" />
    </g>
  )
}

export default function CarArt({ model, covered = false, paint = '#c8c8c8', tag, className }) {
  const m = MODELS[model]
  const uid = useId().replace(/:/g, '')
  if (!m) return null
  const [rear, front] = m.wheels

  return (
    <svg className={className} viewBox="0 0 400 150" role="img" aria-label={tag ?? model}>
      <defs>
        <linearGradient id={`p${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={paint} />
          <stop offset="1" stopColor={paint} stopOpacity="0.72" />
        </linearGradient>
        <linearGradient id={`c${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a5e66" />
          <stop offset="0.55" stopColor="#3b3e45" />
          <stop offset="1" stopColor="#25272c" />
        </linearGradient>
        {/* Η κουκούλα κόβεται διαγώνια στη μπροστινή-κάτω γωνία (σηκωμένη). */}
        <clipPath id={`k${uid}`}>
          <polygon points={`-10,-10 410,-10 410,50 ${front - 62},134 -10,134`} />
        </clipPath>
      </defs>

      <ellipse cx="200" cy="130" rx="196" ry="7" fill="rgba(0,0,0,0.45)" />

      {/* Το ίδιο το αυτοκίνητο */}
      <path d={m.body} fill={`url(#p${uid})`} stroke="rgba(0,0,0,0.55)" strokeWidth="1.2" />
      {m.glass.map((d) => (
        <path key={d} d={d} fill="#1b222c" stroke="rgba(0,0,0,0.5)" strokeWidth="1" />
      ))}
      {/* λεπτή ανταύγεια στο περίγραμμα, ώστε και το μαύρο E36 να διαβάζεται σε σκούρο φόντο */}
      <path d={m.body} stroke="rgba(255,255,255,0.16)" strokeWidth="0.9" fill="none" />
      <path d={m.belt} stroke="rgba(255,255,255,0.1)" strokeWidth="1.4" fill="none" />
      {m.doors.map((x) => (
        <line key={x} x1={x} y1="72" x2={x - 2} y2="104" stroke="rgba(0,0,0,0.3)" strokeWidth="1.2" />
      ))}
      <rect x={m.x1 - 7} y="80" width="7" height="6" rx="1.5" fill="#fff4cf" />
      <rect x={m.x0} y="80" width="6" height="7" rx="1.5" fill="#c81e1e" />
      <rect x={m.x0 - 1} y="96" width="34" height="8" rx="3" fill="#1d1f23" />
      <rect x={m.x1 - 33} y="96" width="34" height="8" rx="3" fill="#1d1f23" />
      <Wheel x={rear} />
      <Wheel x={front} />

      {covered && (
        <g clipPath={`url(#k${uid})`}>
          {/* Σώμα κουκούλας: το περίγραμμα «φουσκωμένο» με χοντρό στρογγυλό stroke,
              και μια φούστα που πέφτει ως κάτω, πάνω από τους τροχούς. */}
          <path
            d={`M${m.x0 - 3},86 L${m.x0 - 1},124 Q${(m.x0 + m.x1) / 2},128 ${m.x1 + 1},122 L${m.x1 + 3},86 Z`}
            fill={`url(#c${uid})`}
          />
          <path
            d={m.body}
            fill={`url(#c${uid})`}
            stroke="#41444b"
            strokeWidth="9"
            strokeLinejoin="round"
          />
          {/* πτυχές */}
          <path d={`M${rear - 24},86 Q${rear - 30},106 ${rear - 22},124`} stroke="rgba(0,0,0,0.35)" strokeWidth="2.4" fill="none" />
          <path d={`M${rear + 26},84 Q${rear + 34},104 ${rear + 28},125`} stroke="rgba(0,0,0,0.3)" strokeWidth="2" fill="none" />
          <path d={`M${(rear + front) / 2},74 Q${(rear + front) / 2 + 8},100 ${(rear + front) / 2 - 2},126`} stroke="rgba(0,0,0,0.28)" strokeWidth="2" fill="none" />
          <path d={`M${(rear + front) / 2 + 40},70 Q${(rear + front) / 2 + 30},96 ${(rear + front) / 2 + 44},126`} stroke="rgba(255,255,255,0.07)" strokeWidth="3" fill="none" />
          <path d={m.glass[0].split('Z')[0]} stroke="rgba(255,255,255,0.08)" strokeWidth="2.5" fill="none" />
          <path d={`M${m.x0},123 Q${(m.x0 + m.x1) / 2},128 ${m.x1},121`} stroke="rgba(0,0,0,0.5)" strokeWidth="2" fill="none" />
        </g>
      )}
      {covered && (
        /* η σηκωμένη άκρη της κουκούλας */
        <path
          d={`M${front - 64},126 Q${front - 14},92 ${m.x1 + 2},50`}
          stroke="#2a2c31"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {covered && tag && (
        <g transform={`translate(${(rear + front) / 2 - 26} 80) rotate(-4)`}>
          <rect width="52" height="20" rx="1.5" fill="#f3ead7" />
          <rect width="52" height="4" fill="#e8231f" />
          <text x="26" y="16" textAnchor="middle" fontSize="11" fontWeight="800" fill="#111" fontFamily="system-ui, sans-serif">
            {tag}
          </text>
        </g>
      )}
    </svg>
  )
}
