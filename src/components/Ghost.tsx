// The ghost companion. One SVG body, costume layers drawn on top.
// Costume ids: witch, pumpkin, vampire, pirate, chef, wizard, santa, snowman, reindeer.
// The face follows the timer phase (see src/lib/expressions.ts).

import {
  blushForMood,
  eyesForMood,
  zForMood,
  type GhostMood,
} from '../lib/expressions';

interface GhostProps {
  costume: string;
  mood: GhostMood;
  ariaLabel: string;
  /** Late-night window (9 PM to 5 AM): the Vampire's eyes glow. */
  lateNightGlow?: boolean;
  /** True for a short moment after the 5-minute extension is used. */
  wizardTip?: boolean;
  /** True for a short moment after a costume is unlocked: sparkles. */
  sparkle?: boolean;
}

export default function Ghost({
  costume,
  mood,
  ariaLabel,
  lateNightGlow = false,
  wizardTip = false,
  sparkle = false,
}: GhostProps) {
  const eyes = eyesForMood(mood);
  const blush = blushForMood(mood);
  const showZ = zForMood(mood);
  const glow = costume === 'vampire' && lateNightGlow;
  const eyeFill = glow ? '#e04040' : '#2b2140';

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

      {/* Cheeks, deeper and wider when a treat is earned */}
      <circle cx="76" cy="128" r={blush ? 12 : 10} fill="#ffb3c7" opacity={blush ? 0.95 : 0.7} />
      <circle cx="144" cy="128" r={blush ? 12 : 10} fill="#ffb3c7" opacity={blush ? 0.95 : 0.7} />

      {/* Eyes: determined while focusing, sleepy closed during breaks, happy closed when done */}
      {eyes === 'determined' && (
        <g className={`ghost-eyes ${glow ? 'vampire-glow' : ''}`}>
          <ellipse cx="88" cy="114" rx="8" ry="10" fill={eyeFill} />
          <ellipse cx="132" cy="114" rx="8" ry="10" fill={eyeFill} />
          <circle cx="91" cy="110" r="3" fill="#ffffff" />
          <circle cx="135" cy="110" r="3" fill="#ffffff" />
          {/* Focused brows, angled toward the center */}
          <path d="M78 100 L98 106" stroke={eyeFill} strokeWidth="4" strokeLinecap="round" />
          <path d="M142 100 L122 106" stroke={eyeFill} strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {eyes === 'sleepy' && (
        <g className={`ghost-eyes ${glow ? 'vampire-glow' : ''}`}>
          <path d="M79 110 Q88 120 97 110" stroke={eyeFill} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M123 110 Q132 120 141 110" stroke={eyeFill} strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      )}
      {eyes === 'happy' && (
        <g className={`ghost-eyes ${glow ? 'vampire-glow' : ''}`}>
          <path d="M79 112 Q88 100 97 112" stroke={eyeFill} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M123 112 Q132 100 141 112" stroke={eyeFill} strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      )}

      {/* Tiny floating Z during breaks */}
      {showZ && (
        <g className="ghost-z-group" aria-hidden="true">
          <text x="172" y="52" className="ghost-z z1">z</text>
          <text x="184" y="34" className="ghost-z z2">z</text>
        </g>
      )}

      {/* Mouth */}
      {mood === 'focus' && <ellipse cx="110" cy="138" rx="7" ry="9" fill={eyeFill} />}
      {mood === 'break' && <path d="M98 140 Q110 148 122 140" stroke={eyeFill} strokeWidth="4" fill="none" strokeLinecap="round" />}
      {mood === 'done' && (
        <>
          <path d="M96 134 Q110 150 124 134" stroke={eyeFill} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M104 148 L110 158 L116 148" fill="#ffffff" stroke={eyeFill} strokeWidth="2" />
        </>
      )}

      {/* Unlock sparkles, drawn around the body */}
      {sparkle && (
        <g className="ghost-sparks" aria-hidden="true">
          <path className="spark s1" d="M28 42 L32 54 L44 58 L32 62 L28 74 L24 62 L12 58 L24 54 Z" fill="#f2b95e" />
          <path className="spark s2" d="M196 70 L199 79 L208 82 L199 85 L196 94 L193 85 L184 82 L193 79 Z" fill="#f5e9d3" />
          <path className="spark s3" d="M36 160 L39 169 L48 172 L39 175 L36 184 L33 175 L24 172 L33 169 Z" fill="#c9b8ee" />
          <path className="spark s4" d="M192 150 L196 161 L207 165 L196 169 L192 180 L188 169 L177 165 L188 161 Z" fill="#f2b95e" />
        </g>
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
          <path d="M104 146 L110 156 L116 146" fill="#ffffff" stroke={eyeFill} strokeWidth="1.5" />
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

      {/* Wizard hat with stars, tips when the 5-minute extension is used */}
      {costume === 'wizard' && (
        <g className={`wizard-hat ${wizardTip ? 'tipped' : ''}`}>
          <path d="M110 2 L86 82 Q110 66 134 82 Z" fill="#4c1d95" stroke="#2e1065" strokeWidth="3" />
          <ellipse cx="110" cy="80" rx="52" ry="12" fill="#4c1d95" stroke="#2e1065" strokeWidth="3" />
          <path d="M108 30 L110 36 L116 36 L111 40 L113 46 L108 42 L103 46 L105 40 L100 36 L106 36 Z" fill="#fbbf24" />
          <path d="M124 52 L125 56 L129 56 L126 59 L127 63 L124 60 L121 63 L122 59 L119 56 L123 56 Z" fill="#fbbf24" />
          <path d="M92 54 L93 57 L96 57 L94 59 L95 62 L92 60 L90 62 L91 59 L89 57 L92 57 Z" fill="#fbbf24" />
        </g>
      )}

      {/* Santa hat with white trim and beard, bounces gently */}
      {costume === 'santa' && (
        <g className="santa-hat bouncy">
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
