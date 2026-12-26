import { motion } from 'motion/react';
import { useId } from 'react';
import { getSpeciesDef } from '../../../shared/pets.ts';
import type { PetAccessory, PetSpecies } from '../../../shared/types.ts';

interface Props {
  species: PetSpecies;
  stage: 1 | 2 | 3 | 4 | 5;
  accessory?: PetAccessory;
  size?: number;
  bounceKey?: number;
  animateIdle?: boolean;
  className?: string;
}

export function PetSVG({
  species,
  stage,
  accessory = 'none',
  size = 180,
  bounceKey = 0,
  animateIdle = true,
  className = '',
}: Props) {
  const uid = useId().replace(/:/g, '');
  const def = getSpeciesDef(species);
  const gradId = `petGrad_${uid}`;
  const glowId = `petGlow_${uid}`;
  const outline = '#1e293b';

  const renderAccessory = () => {
    if (accessory === 'none' || stage < 2) return null;
    const isEgg = stage === 2;
    const headY = isEgg ? 66 : stage === 3 ? 62 : 52;
    const eyeY = isEgg ? 116 : stage === 3 ? 102 : 92;
    const neckY = stage === 3 ? 132 : 124;

    return (
      <g>
        {accessory === 'crown' && (
          <g transform={`translate(100, ${headY - 12})`}>
            <polygon
              points="-20,12 -24,-8 -10,2 0,-14 10,2 24,-8 20,12"
              fill="#fbbf24"
              stroke={outline}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <circle cx="0" cy="-1" r="3.5" fill="#ef4444" />
            <circle cx="-12" cy="4" r="2.5" fill="#38bdf8" />
            <circle cx="12" cy="4" r="2.5" fill="#38bdf8" />
          </g>
        )}
        {accessory === 'ribbon' && (
          <g transform={`translate(124, ${headY + 4}) rotate(14)`}>
            <polygon points="0,0 -16,-9 -14,9" fill="#f43f5e" stroke={outline} strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="0,0 16,-9 14,9" fill="#f43f5e" stroke={outline} strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="0" cy="0" r="5" fill="#fda4af" stroke={outline} strokeWidth="2.2" />
          </g>
        )}
        {accessory === 'glasses' && (
          <g transform={`translate(100, ${eyeY})`} stroke={outline} strokeWidth="3" fill="rgba(255,255,255,0.28)">
            <circle cx="-17" cy="0" r="13" />
            <circle cx="17" cy="0" r="13" />
            <line x1="-4" y1="-2" x2="4" y2="-2" strokeWidth="3" />
          </g>
        )}
        {accessory === 'scarf' && !isEgg && (
          <g transform={`translate(100, ${neckY})`}>
            <path d="M-30,-4 Q0,10 30,-4 L34,8 Q0,20 -34,8 Z" fill="#ef4444" stroke={outline} strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M10,6 L22,28 L8,31 L2,10 Z" fill="#dc2626" stroke={outline} strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        )}
        {accessory === 'backpack' && !isEgg && (
          <g stroke={outline} strokeWidth="2.8">
            <path d="M68,122 Q64,142 74,158" fill="none" stroke="#92400e" strokeWidth="5" strokeLinecap="round" />
            <path d="M132,122 Q136,142 126,158" fill="none" stroke="#92400e" strokeWidth="5" strokeLinecap="round" />
            <circle cx="136" cy="144" r="9" fill="#fbbf24" />
          </g>
        )}
      </g>
    );
  };

  const renderEgg = (cracked: boolean) => (
    <g>
      {/* Cozy nest / leaves underneath */}
      <ellipse cx="100" cy="168" rx="48" ry="12" fill="#86efac" stroke={outline} strokeWidth="3" />
      <path d="M58,168 Q75,158 92,168 Q108,158 126,168 Q138,160 144,168" fill="none" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" />

      {/* Egg body */}
      <path
        d="M100,48 C134,48 148,96 144,130 C140,158 124,166 100,166 C76,166 60,158 56,130 C52,96 66,48 100,48 Z"
        fill={`url(#${gradId})`}
        stroke={outline}
        strokeWidth="4"
      />
      {/* Glossy highlight */}
      <ellipse cx="82" cy="80" rx="9" ry="18" transform="rotate(-18 82 80)" fill="#ffffff" opacity="0.45" />

      {/* Species shell pattern */}
      {species === 'owl' && (
        <polygon points="100,66 105,78 118,78 107,85 111,97 100,90 89,97 93,85 82,78 95,78" fill={def.accent} opacity="0.85" />
      )}
      {species === 'fox' && (
        <path d="M64,130 Q82,118 100,130 Q118,142 136,128" fill="none" stroke={def.eggPattern} strokeWidth="7" strokeLinecap="round" />
      )}
      {species === 'dragon' && (
        <g fill={def.eggPattern} opacity="0.85">
          <polygon points="100,72 110,86 100,100 90,86" />
          <polygon points="78,120 88,132 78,144 68,132" />
          <polygon points="122,120 132,132 122,144 112,132" />
        </g>
      )}
      {species === 'bunny' && (
        <g fill={def.eggPattern} opacity="0.9">
          <circle cx="80" cy="134" r="8" />
          <circle cx="118" cy="132" r="9" />
          <circle cx="102" cy="82" r="7" />
        </g>
      )}

      {/* Stage 2 Cracks & Peeking Eyes */}
      {cracked && (
        <g>
          <path d="M62,102 L78,94 L92,106 L108,92 L124,104 L138,96" fill="none" stroke={outline} strokeWidth="3.5" strokeLinejoin="round" />
          {/* Dark peek slot with bright eyes */}
          <rect x="68" y="106" width="64" height="20" rx="10" fill="#0f172a" />
          <circle cx="83" cy="116" r="6.5" fill="#fef08a" />
          <circle cx="85" cy="115" r="3" fill="#0f172a" />
          <circle cx="86" cy="113" r="1.5" fill="#ffffff" />
          <circle cx="117" cy="116" r="6.5" fill="#fef08a" />
          <circle cx="115" cy="115" r="3" fill="#0f172a" />
          <circle cx="116" cy="113" r="1.5" fill="#ffffff" />
        </g>
      )}
    </g>
  );

  const renderCreature = () => {
    const isBaby = stage === 3;
    const isMythic = stage === 5;
    const scale = isBaby ? 0.88 : stage === 4 ? 0.98 : 1.05;
    const offsetY = isBaby ? 16 : 6;

    return (
      <g transform={`translate(100, ${104 + offsetY}) scale(${scale}) translate(-100, -104)`}>
        {/* Mythic Stage 5 Aura & Crown Wings */}
        {isMythic && (
          <g>
            <circle cx="100" cy="108" r="74" fill={`url(#${glowId})`} opacity="0.55" />
            <circle cx="100" cy="108" r="68" fill="none" stroke="#fde047" strokeWidth="3" strokeDasharray="8 8" opacity="0.85" />
          </g>
        )}

        {/* Background Wings / Tail per species */}
        {species === 'owl' && (
          <g stroke={outline} strokeWidth="3.5" strokeLinejoin="round">
            <path d={stage >= 4 ? 'M48,108 C22,94 20,144 52,152 Z' : 'M54,116 C38,112 36,144 56,148 Z'} fill={def.secondary} />
            <path d={stage >= 4 ? 'M152,108 C178,94 180,144 148,152 Z' : 'M146,116 C162,112 164,144 144,148 Z'} fill={def.secondary} />
          </g>
        )}
        {species === 'fox' && (
          <g stroke={outline} strokeWidth="3.5" strokeLinejoin="round">
            <path
              d={
                stage >= 4
                  ? 'M132,146 C176,136 184,84 152,78 C142,104 134,122 126,132 Z'
                  : 'M130,148 C164,142 168,108 148,104 C140,122 132,134 126,140 Z'
              }
              fill={def.primary}
            />
            <path
              d={stage >= 4 ? 'M152,78 C162,79 169,88 166,102 L145,94 Z' : 'M148,104 C156,106 161,114 157,124 L141,118 Z'}
              fill="#ffffff"
              stroke="none"
            />
          </g>
        )}
        {species === 'dragon' && (
          <g stroke={outline} strokeWidth="3.5" strokeLinejoin="round">
            <path
              d={
                stage >= 4
                  ? 'M56,112 L18,74 L30,104 L18,120 L54,138 Z'
                  : 'M58,118 L32,94 L38,118 L56,132 Z'
              }
              fill={def.accent}
            />
            <path
              d={
                stage >= 4
                  ? 'M144,112 L182,74 L170,104 L182,120 L146,138 Z'
                  : 'M142,118 L168,94 L162,118 L144,132 Z'
              }
              fill={def.accent}
            />
            <path d="M134,146 Q170,152 164,126" fill="none" stroke={def.secondary} strokeWidth="9" strokeLinecap="round" />
          </g>
        )}
        {species === 'bunny' && (
          <g>
            {/* Fluffy cotton tail */}
            <circle cx="138" cy="146" r="12" fill="#ffffff" stroke={outline} strokeWidth="3.2" />
          </g>
        )}

        {/* Ears / Horns */}
        {species === 'owl' && (
          <g fill={def.secondary} stroke={outline} strokeWidth="3.5" strokeLinejoin="round">
            <polygon points="58,72 48,46 76,62" />
            <polygon points="142,72 152,46 124,62" />
          </g>
        )}
        {species === 'fox' && (
          <g stroke={outline} strokeWidth="3.5" strokeLinejoin="round">
            <polygon points="58,82 48,38 86,62" fill={def.primary} />
            <polygon points="62,74 55,48 79,63" fill="#fef3c7" stroke="none" />
            <polygon points="142,82 152,38 114,62" fill={def.primary} />
            <polygon points="138,74 145,48 121,63" fill="#fef3c7" stroke="none" />
          </g>
        )}
        {species === 'dragon' && (
          <g fill="#fde047" stroke={outline} strokeWidth="3.2" strokeLinejoin="round">
            <polygon points="70,64 62,38 84,58" />
            <polygon points="130,64 138,38 116,58" />
          </g>
        )}
        {species === 'bunny' && (
          <g stroke={outline} strokeWidth="3.5">
            <ellipse cx="76" cy="48" rx="13" ry="34" transform="rotate(-10 76 48)" fill={def.primary} />
            <ellipse cx="76" cy="50" rx="7" ry="23" transform="rotate(-10 76 50)" fill="#fbcfe8" stroke="none" />
            <ellipse cx="124" cy="48" rx="13" ry="34" transform="rotate(10 124 48)" fill={def.primary} />
            <ellipse cx="124" cy="50" rx="7" ry="23" transform="rotate(10 124 50)" fill="#fbcfe8" stroke="none" />
          </g>
        )}

        {/* Main body */}
        <ellipse cx="100" cy="126" rx="44" ry="40" fill={`url(#${gradId})`} stroke={outline} strokeWidth="4" />
        {/* Belly patch */}
        <ellipse cx="100" cy="134" rx="28" ry="26" fill={def.belly} />
        {/* Hero Gem at Stage 4+ */}
        {stage >= 4 && (
          <polygon
            points="100,122 108,132 100,142 92,132"
            fill={def.accent}
            stroke={outline}
            strokeWidth="2.2"
          />
        )}

        {/* Head */}
        <circle cx="100" cy="90" r="38" fill={`url(#${gradId})`} stroke={outline} strokeWidth="4" />

        {/* Species face mask / cheeks */}
        {species === 'owl' && (
          <g>
            <circle cx="84" cy="90" r="16" fill="#ffffff" stroke={outline} strokeWidth="2.5" />
            <circle cx="116" cy="90" r="16" fill="#ffffff" stroke={outline} strokeWidth="2.5" />
          </g>
        )}
        {species === 'fox' && (
          <path d="M63,92 Q80,108 100,108 Q120,108 137,92 Q132,126 100,126 Q68,126 63,92 Z" fill={def.belly} />
        )}

        {/* Kawaii Sparkly Eyes */}
        <g>
          <circle cx="83" cy="90" r="7.5" fill={outline} />
          <circle cx="80.5" cy="87.5" r="2.8" fill="#ffffff" />
          <circle cx="85.5" cy="92.5" r="1.4" fill="#ffffff" />

          <circle cx="117" cy="90" r="7.5" fill={outline} />
          <circle cx="114.5" cy="87.5" r="2.8" fill="#ffffff" />
          <circle cx="119.5" cy="92.5" r="1.4" fill="#ffffff" />
        </g>

        {/* Rosy cheeks */}
        <ellipse cx="70" cy="100" rx="6" ry="3.5" fill="#fb7185" opacity="0.55" />
        <ellipse cx="130" cy="100" rx="6" ry="3.5" fill="#fb7185" opacity="0.55" />

        {/* Nose / Beak / Happy smile */}
        {species === 'owl' ? (
          <polygon points="94,95 106,95 100,105" fill="#f59e0b" stroke={outline} strokeWidth="2.4" strokeLinejoin="round" />
        ) : species === 'dragon' ? (
          <g>
            <circle cx="95" cy="97" r="2" fill={outline} />
            <circle cx="105" cy="97" r="2" fill={outline} />
            <path d="M89,105 Q100,114 111,105" fill="none" stroke={outline} strokeWidth="3" strokeLinecap="round" />
          </g>
        ) : (
          <g>
            <ellipse cx="100" cy="98" rx="4.5" ry="3.2" fill={species === 'bunny' ? '#f43f5e' : outline} />
            <path d="M92,104 Q96,109 100,103 Q104,109 108,104" fill="none" stroke={outline} strokeWidth="2.8" strokeLinecap="round" />
          </g>
        )}

        {/* Cute Feet */}
        <ellipse cx="82" cy="164" rx="11" ry="6.5" fill={species === 'owl' ? '#f59e0b' : def.secondary} stroke={outline} strokeWidth="3" />
        <ellipse cx="118" cy="164" rx="11" ry="6.5" fill={species === 'owl' ? '#f59e0b' : def.secondary} stroke={outline} strokeWidth="3" />
      </g>
    );
  };

  return (
    <motion.div
      key={bounceKey}
      animate={
        bounceKey > 0
          ? { y: [0, -18, 0, -8, 0], rotate: [0, -5, 5, -2, 0] }
          : animateIdle
            ? { y: [0, -6, 0] }
            : undefined
      }
      transition={
        bounceKey > 0
          ? { duration: 0.65, ease: 'easeOut' }
          : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
      }
      className={`inline-flex items-center justify-center select-none ${className}`}
    >
      <svg width={size} height={size} viewBox="0 0 200 200">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={def.primary} />
            <stop offset="100%" stopColor={def.secondary} />
          </linearGradient>
          <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.9" />
            <stop offset="70%" stopColor={def.accent} stopOpacity="0.45" />
            <stop offset="100%" stopColor={def.accent} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="100" cy="176" rx="44" ry="8" fill="#0f172a" opacity="0.14" />

        {/* Stage 4+ sparkles */}
        {stage >= 4 && (
          <g fill="#fde047">
            <polygon points="32,54 35,61 42,64 35,67 32,74 29,67 22,64 29,61" />
            <polygon points="168,46 171,52 177,55 171,58 168,64 165,58 159,55 165,52" />
            {stage === 5 && <polygon points="170,136 172,141 177,143 172,145 170,150 168,145 163,143 168,141" />}
          </g>
        )}

        {stage <= 2 ? renderEgg(stage === 2) : renderCreature()}
        {renderAccessory()}
      </svg>
    </motion.div>
  );
}
