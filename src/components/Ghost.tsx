// The ghost companion. One SVG body, costume layers drawn on top.
// Costume ids: witch, pumpkin, vampire, pirate, chef, wizard, santa, snowman, reindeer.

interface GhostProps {
  costume: string;
  mood: 'focus' | 'break' | 'done';
  ariaLabel: string;
}

export default function Ghost({ costume, mood, ariaLabel }: GhostProps) {
  const eyes = mood === 'done' ? 'happy' : 'normal';
  return (
    <svg
      viewBox="0 0 220 260"
      width="220"
      height="260"
      role="img"
      aria-label={ariaLabel}
      className={`ghost ghost-${costume}`}
    >
      {/* Vampire cape, drawn behind the body */}
      {costume === 'vampire' && (
        <path
          d="M55 120 L35 235 Q60 215 75 235 Q90 215 110 235 Q130 215 145 235 Q160 215 185 235 L165 120 Z"
          fill="#5b2333"
          stroke="#2b0f16"
          strokeWidth="3"
        />
      )}

      {/* Ghost body */}
      <path
        d="M110 18 C60 18 38 62 38 118 L38 210 Q50 196 62 212 Q74 226 86 210 Q98 196 110 212 Q122 196 134 210 Q146 226 158 212 Q170 196 182 210 L182 118 C182 62 160 18 110 18 Z"
        fill="#f7f4ff"
        stroke="#cfc4f0"
        strokeWidth="3"
      />

      {/* Cheeks */}
      <circle cx="78" cy="128" r="10" fill="#ffb3c7" opacity="0.7" />
      <circle cx="142" cy="128" r="10" fill="#ffb3c7" opacity="0.7" />

      {/* Eyes */}
      {eyes === 'normal' ? (
        <g className="ghost-eyes">
          <ellipse cx="88" cy="112" rx="9" ry="13" fill="#2b2140" />
          <ellipse cx="132" cy="112" rx="9" ry="13" fill="#2b2140" />
          <circle cx="91" cy="107" r="3" fill="#ffffff" />
          <circle cx="135" cy="107" r="3" fill="#ffffff" />
        </g>
      ) : (
        <>
          <path d="M79 112 Q88 100 97 112" stroke="#2b2140" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M123 112 Q132 100 141 112" stroke="#2b2140" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      )}

      {/* Mouth */}
      {mood === 'focus' && <ellipse cx="110" cy="138" rx="7" ry="9" fill="#2b2140" />}
      {mood === 'break' && <path d="M98 136 Q110 148 122 136" stroke="#2b2140" strokeWidth="4" fill="none" strokeLinecap="round" />}
      {mood === 'done' && (
        <>
          <path d="M96 134 Q110 150 124 134" stroke="#2b2140" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M104 148 L110 158 L116 148" fill="#ffffff" stroke="#2b2140" strokeWidth="2" />
        </>
      )}

      {/* Witch hat */}
      {costume === 'witch' && (
        <g>
          <path d="M110 8 L78 78 Q110 62 142 78 Z" fill="#6d28d9" stroke="#4c1d95" strokeWidth="3" />
          <ellipse cx="110" cy="76" rx="52" ry="12" fill="#6d28d9" stroke="#4c1d95" strokeWidth="3" />
          <path d="M82 58 Q110 46 138 58 L136 68 Q110 56 84 68 Z" fill="#f59e0b" />
          <rect x="104" y="52" width="12" height="12" rx="2" fill="#f59e0b" stroke="#92400e" strokeWidth="2" />
        </g>
      )}

      {/* Pumpkin hat */}
      {costume === 'pumpkin' && (
        <g>
          <path d="M62 62 Q60 30 110 26 Q160 30 158 62 Q135 48 110 48 Q85 48 62 62 Z" fill="#f97316" stroke="#9a3412" strokeWidth="3" />
          <path d="M110 26 Q108 12 120 8 Q114 20 116 28" fill="#16a34a" stroke="#14532d" strokeWidth="2" />
          <circle cx="88" cy="44" r="4" fill="#7c2d12" />
          <circle cx="132" cy="44" r="4" fill="#7c2d12" />
          <path d="M96 44 Q110 52 124 44" stroke="#7c2d12" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      )}

      {/* Vampire collar and fangs */}
      {costume === 'vampire' && (
        <g>
          <path d="M70 96 L48 76 L84 88 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
          <path d="M150 96 L172 76 L136 88 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
          <path d="M104 146 L110 156 L116 146" fill="#ffffff" stroke="#2b2140" strokeWidth="1.5" />
        </g>
      )}

      {/* Pirate bandana and eyepatch */}
      {costume === 'pirate' && (
        <g>
          <path d="M58 66 Q60 28 110 26 Q160 28 162 66 Q135 50 110 50 Q85 50 58 66 Z" fill="#1f2937" stroke="#000000" strokeWidth="3" />
          <path d="M158 58 L176 74 L160 76 Z" fill="#1f2937" />
          <circle cx="132" cy="112" r="12" fill="#111827" />
          <path d="M120 104 L142 100" stroke="#111827" strokeWidth="3" />
          <circle cx="72" cy="150" r="4" fill="#f59e0b" stroke="#92400e" strokeWidth="1.5" />
        </g>
      )}

      {/* Chef hat */}
      {costume === 'chef' && (
        <g>
          <ellipse cx="110" cy="52" rx="46" ry="18" fill="#ffffff" stroke="#d1d5db" strokeWidth="3" />
          <circle cx="76" cy="34" r="20" fill="#ffffff" stroke="#d1d5db" strokeWidth="3" />
          <circle cx="110" cy="26" r="24" fill="#ffffff" stroke="#d1d5db" strokeWidth="3" />
          <circle cx="144" cy="34" r="20" fill="#ffffff" stroke="#d1d5db" strokeWidth="3" />
        </g>
      )}

      {/* Wizard hat with stars */}
      {costume === 'wizard' && (
        <g>
          <path d="M110 2 L86 82 Q110 66 134 82 Z" fill="#4c1d95" stroke="#2e1065" strokeWidth="3" />
          <ellipse cx="110" cy="80" rx="52" ry="12" fill="#4c1d95" stroke="#2e1065" strokeWidth="3" />
          <path d="M108 30 L110 36 L116 36 L111 40 L113 46 L108 42 L103 46 L105 40 L100 36 L106 36 Z" fill="#fbbf24" />
          <path d="M124 52 L125 56 L129 56 L126 59 L127 63 L124 60 L121 63 L122 59 L119 56 L123 56 Z" fill="#fbbf24" />
          <path d="M92 54 L93 57 L96 57 L94 59 L95 62 L92 60 L90 62 L91 59 L89 57 L92 57 Z" fill="#fbbf24" />
        </g>
      )}

      {/* Santa hat with white trim and beard */}
      {costume === 'santa' && (
        <g>
          {/* Hat body */}
          <path d="M110 10 L84 76 Q110 60 136 76 Z" fill="#dc2626" stroke="#991b1b" strokeWidth="3" />
          {/* Hat brim */}
          <ellipse cx="110" cy="74" rx="52" ry="12" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
          {/* Pompom */}
          <circle cx="110" cy="10" r="8" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
          {/* Beard arc */}
          <path d="M78 162 Q110 188 142 162" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M82 162 Q110 192 138 162 Q128 178 110 182 Q92 178 82 162 Z" fill="#f1f5f9" />
        </g>
      )}

      {/* Snowman scarf and carrot nose */}
      {costume === 'snowman' && (
        <g>
          {/* Scarf base */}
          <rect x="58" y="148" width="104" height="14" rx="7" fill="#dc2626" stroke="#991b1b" strokeWidth="2" />
          {/* Scarf stripes */}
          <rect x="70" y="148" width="8" height="14" rx="2" fill="#f1f5f9" opacity="0.6" />
          <rect x="88" y="148" width="8" height="14" rx="2" fill="#f1f5f9" opacity="0.6" />
          <rect x="106" y="148" width="8" height="14" rx="2" fill="#f1f5f9" opacity="0.6" />
          <rect x="124" y="148" width="8" height="14" rx="2" fill="#f1f5f9" opacity="0.6" />
          {/* Scarf tail hanging down */}
          <rect x="130" y="156" width="10" height="28" rx="5" fill="#dc2626" stroke="#991b1b" strokeWidth="2" />
          <rect x="132" y="158" width="6" height="6" rx="2" fill="#f1f5f9" opacity="0.6" />
          {/* Carrot nose */}
          <path d="M110 132 L102 138 L110 142 L118 138 Z" fill="#f97316" stroke="#9a3412" strokeWidth="1.5" />
        </g>
      )}

      {/* Reindeer antlers and red nose */}
      {costume === 'reindeer' && (
        <g>
          {/* Left antler */}
          <path d="M72 72 L52 32 M52 32 L40 16 M52 32 L46 20 M52 32 L60 18" stroke="#92400e" strokeWidth="5" fill="none" strokeLinecap="round" />
          {/* Right antler */}
          <path d="M148 72 L168 32 M168 32 L180 16 M168 32 L174 20 M168 32 L160 18" stroke="#92400e" strokeWidth="5" fill="none" strokeLinecap="round" />
          {/* Red nose */}
          <circle cx="110" cy="134" r="10" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
          <circle cx="107" cy="131" r="3" fill="#fca5a5" opacity="0.6" />
        </g>
      )}
    </svg>
  );
}
