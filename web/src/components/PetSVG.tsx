import { motion } from 'motion/react';
import { useEffect, useId, useState } from 'react';
import { getSpeciesDef, type PetMood } from '../../../shared/pets.ts';
import type { PetAccessory, PetSpecies } from '../../../shared/types.ts';

interface Props {
  species: PetSpecies;
  stage: 1 | 2 | 3 | 4 | 5;
  accessory?: PetAccessory;
  mood?: PetMood;
  size?: number;
  bounceKey?: number;
  animateIdle?: boolean;
  className?: string;
}

export function PetSVG({
  species,
  stage,
  accessory = 'none',
  mood = 'happy',
  size = 180,
  bounceKey = 0,
  animateIdle = true,
  className = '',
}: Props) {
  const uid = useId().replace(/:/g, '');
  const def = getSpeciesDef(species);
  const gradId = `petGrad_${uid}`;
  const glowId = `petGlow_${uid}`;
  const wingGradId = `petWing_${uid}`;
  const outline = '#1e293b';

  const [blinking, setBlinking] = useState(false);
  const [joyEyes, setJoyEyes] = useState(false);

  // Periodic natural blink when idle
  useEffect(() => {
    if (!animateIdle) return;
    let closeTimer: number | undefined;
    const interval = window.setInterval(() => {
      setBlinking(true);
      closeTimer = window.setTimeout(() => setBlinking(false), 150);
    }, 3600);
    return () => {
      clearInterval(interval);
      if (closeTimer) clearTimeout(closeTimer);
    };
  }, [animateIdle]);

  // Brief joyful crescent eyes whenever tapped/fed (bounceKey increments)
  useEffect(() => {
    if (bounceKey <= 0) return;
    setJoyEyes(true);
    const t = window.setTimeout(() => setJoyEyes(false), 950);
    return () => clearTimeout(t);
  }, [bounceKey]);

  const renderAccessory = () => {
    if (accessory === 'none' || stage < 2) return null;
    const isEgg = stage === 2;
    const headY = isEgg ? 56 : stage === 3 ? 58 : stage === 4 ? 50 : 44;
    const eyeY = isEgg ? 114 : stage === 3 ? 96 : 88;
    const neckY = stage === 3 ? 128 : 122;

    return (
      <g>
        {accessory === 'crown' && (
          <g transform={`translate(100, ${headY - 10})`}>
            <polygon
              points="-22,12 -26,-10 -11,2 0,-16 11,2 26,-10 22,12"
              fill="#fbbf24"
              stroke={outline}
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <circle cx="0" cy="-2" r="4" fill="#ef4444" />
            <circle cx="-13" cy="4" r="2.8" fill="#38bdf8" />
            <circle cx="13" cy="4" r="2.8" fill="#38bdf8" />
          </g>
        )}
        {accessory === 'ribbon' && (
          <g transform={`translate(124, ${headY + 6}) rotate(14)`}>
            <polygon points="0,0 -16,-9 -14,9" fill="#f43f5e" stroke={outline} strokeWidth="2.5" strokeLinejoin="round" />
            <polygon points="0,0 16,-9 14,9" fill="#f43f5e" stroke={outline} strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="0" cy="0" r="5" fill="#fda4af" stroke={outline} strokeWidth="2.2" />
          </g>
        )}
        {accessory === 'glasses' && (
          <g transform={`translate(100, ${eyeY})`} stroke={outline} strokeWidth="3" fill="rgba(255,255,255,0.28)">
            <circle cx="-18" cy="0" r="13.5" />
            <circle cx="18" cy="0" r="13.5" />
            <line x1="-4.5" y1="-2" x2="4.5" y2="-2" strokeWidth="3" />
          </g>
        )}
        {accessory === 'scarf' && !isEgg && (
          <g transform={`translate(100, ${neckY})`}>
            <path d="M-32,-4 Q0,10 32,-4 L36,8 Q0,20 -36,8 Z" fill="#ef4444" stroke={outline} strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M12,6 L24,29 L9,32 L3,10 Z" fill="#dc2626" stroke={outline} strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        )}
        {accessory === 'backpack' && !isEgg && (
          <g stroke={outline} strokeWidth="2.8">
            <path d="M67,120 Q63,142 73,158" fill="none" stroke="#92400e" strokeWidth="5" strokeLinecap="round" />
            <path d="M133,120 Q137,142 127,158" fill="none" stroke="#92400e" strokeWidth="5" strokeLinecap="round" />
            <circle cx="138" cy="144" r="9.5" fill="#fbbf24" />
          </g>
        )}
      </g>
    );
  };

  const renderEgg = (cracked: boolean) => (
    <g>
      {/* Warmth glow behind egg */}
      <circle cx="100" cy="112" r={cracked ? 66 : 56} fill={`url(#${glowId})`} opacity={cracked ? 0.65 : 0.35} />

      {/* Cozy nest / woven twigs & leaves */}
      <ellipse cx="100" cy="168" rx="50" ry="13" fill="#a16207" stroke={outline} strokeWidth="3" />
      <ellipse cx="100" cy="165" rx="44" ry="9" fill="#86efac" stroke={outline} strokeWidth="2.5" />
      <path d="M58,166 Q76,156 94,166 Q110,156 128,166 Q139,158 145,166" fill="none" stroke="#16a34a" strokeWidth="2.8" strokeLinecap="round" />

      {/* Tiny ear/feather tuft poking through cracked top at Stage 2 */}
      {cracked && (
        <g stroke={outline} strokeWidth="2.8" strokeLinejoin="round">
          <polygon points="94,48 100,32 107,48" fill={def.accent} />
          <polygon points="103,50 113,37 114,52" fill={def.primary} />
        </g>
      )}

      {/* Egg body */}
      <path
        d="M100,46 C135,46 149,95 145,130 C141,158 125,166 100,166 C75,166 59,158 55,130 C51,95 65,46 100,46 Z"
        fill={`url(#${gradId})`}
        stroke={outline}
        strokeWidth="4"
      />
      {/* Glossy 3D highlight */}
      <ellipse cx="81" cy="79" rx="9.5" ry="19" transform="rotate(-18 81 79)" fill="#ffffff" opacity="0.48" />
      <circle cx="74" cy="103" r="3.5" fill="#ffffff" opacity="0.42" />

      {/* Species shell crest */}
      {species === 'owl' && (
        <polygon points="100,64 105,76 118,76 107,83 111,95 100,88 89,95 93,83 82,76 95,76" fill={def.accent} opacity="0.9" />
      )}
      {species === 'fox' && (
        <path d="M63,132 Q82,118 100,132 Q118,144 137,130" fill="none" stroke={def.eggPattern} strokeWidth="7.5" strokeLinecap="round" />
      )}
      {species === 'dragon' && (
        <g fill={def.eggPattern} opacity="0.9">
          <polygon points="100,70 110,84 100,98 90,84" />
          <polygon points="77,122 87,134 77,146 67,134" />
          <polygon points="123,122 133,134 123,146 113,134" />
        </g>
      )}
      {species === 'bunny' && (
        <g fill={def.eggPattern} opacity="0.92">
          <circle cx="79" cy="134" r="8.5" />
          <circle cx="119" cy="132" r="9.5" />
          <circle cx="102" cy="80" r="7.5" />
        </g>
      )}
      {species === 'capybara' && (
        <g>
          {/* Warm tangerine emblem + cozy stripe on Capybara egg */}
          <path d="M62,135 Q82,126 100,135 Q118,144 138,135" fill="none" stroke="#92400e" strokeWidth="6" strokeLinecap="round" opacity="0.32" />
          <circle cx="100" cy="82" r="14" fill="#fb923c" stroke={outline} strokeWidth="2.4" />
          <ellipse cx="95" cy="77" rx="3.2" ry="5" transform="rotate(-25 95 77)" fill="#ffedd5" opacity="0.7" />
          <path d="M100,68 Q106,61 112,66 Q106,71 100,68 Z" fill="#22c55e" stroke={outline} strokeWidth="1.8" strokeLinejoin="round" />
        </g>
      )}

      {/* Stage 2 Glowing Cracks & Animated Peeking Eyes */}
      {cracked && (
        <g>
          <path d="M60,101 L77,92 L92,105 L108,91 L124,103 L140,95" fill="none" stroke="#fef08a" strokeWidth="5.5" strokeLinejoin="round" />
          <path d="M60,101 L77,92 L92,105 L108,91 L124,103 L140,95" fill="none" stroke={outline} strokeWidth="3.2" strokeLinejoin="round" />
          <rect x="67" y="104" width="66" height="21" rx="10.5" fill="#0f172a" stroke="#fde047" strokeWidth="1.8" />
          {blinking ? (
            <g stroke="#fef08a" strokeWidth="3" strokeLinecap="round">
              <line x1="77" y1="114" x2="89" y2="114" />
              <line x1="111" y1="114" x2="123" y2="114" />
            </g>
          ) : (
            <g>
              <circle cx="83" cy="114" r="6.8" fill="#fef08a" />
              <circle cx="85" cy="113" r="3" fill="#0f172a" />
              <circle cx="86" cy="111" r="1.5" fill="#ffffff" />
              <circle cx="117" cy="114" r="6.8" fill="#fef08a" />
              <circle cx="115" cy="113" r="3" fill="#0f172a" />
              <circle cx="116" cy="111" r="1.5" fill="#ffffff" />
            </g>
          )}
        </g>
      )}
    </g>
  );

  const renderCreature = () => {
    const isHatchling = stage === 3;
    const isCompanion = stage === 4;
    const isMythic = stage === 5;

    const headY = isHatchling ? 92 : 86;
    const headR = isHatchling ? 40 : 38;
    const bodyY = isHatchling ? 132 : 126;
    const bodyRx = isHatchling ? 35 : isCompanion ? 43 : 46;
    const bodyRy = isHatchling ? 29 : isCompanion ? 39 : 42;

    return (
      <g>
        {/* Stage 5 Mythic Cosmic Halo & Twin Aura */}
        {isMythic && (
          <g>
            <circle cx="100" cy="108" r="82" fill={`url(#${glowId})`} opacity="0.72" />
            <circle cx="100" cy="108" r="72" fill="none" stroke="#fde047" strokeWidth="3.2" strokeDasharray="10 7" opacity="0.9" />
            <circle cx="100" cy="108" r="62" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.55" />
          </g>
        )}

        {/* Distinct Wings / Tails by Evolution Stage */}
        {species === 'owl' && (
          <g stroke={outline} strokeWidth="3.4" strokeLinejoin="round">
            {isMythic && (
              <>
                <path d="M48,96 C8,62 6,134 48,148 Z" fill={`url(#${wingGradId})`} />
                <path d="M152,96 C192,62 194,134 152,148 Z" fill={`url(#${wingGradId})`} />
              </>
            )}
            <path
              d={isHatchling ? 'M64,124 C48,120 48,146 66,148 Z' : 'M50,106 C22,92 20,144 54,152 Z'}
              fill={def.secondary}
            />
            <path
              d={isHatchling ? 'M136,124 C152,120 152,146 134,148 Z' : 'M150,106 C178,92 180,144 146,152 Z'}
              fill={def.secondary}
            />
          </g>
        )}

        {species === 'fox' && (
          <g stroke={outline} strokeWidth="3.4" strokeLinejoin="round">
            {/* Mythic second spirit tail */}
            {isMythic && (
              <path d="M126,138 C164,108 188,62 154,54 C140,78 132,104 122,124 Z" fill={def.accent} />
            )}
            <path
              d={
                isHatchling
                  ? 'M126,146 C154,142 158,116 142,112 C136,126 130,136 124,140 Z'
                  : 'M130,146 C178,136 188,82 154,76 C142,102 134,122 126,132 Z'
              }
              fill={def.primary}
            />
            <path
              d={
                isHatchling
                  ? 'M142,112 C149,114 153,120 150,129 L137,123 Z'
                  : 'M154,76 C165,78 172,87 168,102 L147,93 Z'
              }
              fill="#ffffff"
              stroke="none"
            />
          </g>
        )}

        {species === 'dragon' && (
          <g stroke={outline} strokeWidth="3.4" strokeLinejoin="round">
            <path
              d={
                isHatchling
                  ? 'M66,124 L44,106 L48,126 L64,136 Z'
                  : isCompanion
                    ? 'M56,112 L20,76 L32,104 L20,120 L54,138 Z'
                    : 'M54,108 L10,58 L26,94 L10,114 L28,130 L54,142 Z'
              }
              fill={isMythic ? `url(#${wingGradId})` : def.accent}
            />
            <path
              d={
                isHatchling
                  ? 'M134,124 L156,106 L152,126 L136,136 Z'
                  : isCompanion
                    ? 'M144,112 L180,76 L168,104 L180,120 L146,138 Z'
                    : 'M146,108 L190,58 L174,94 L190,114 L172,130 L146,142 Z'
              }
              fill={isMythic ? `url(#${wingGradId})` : def.accent}
            />
            <path d="M132,146 Q170,152 164,124" fill="none" stroke={def.secondary} strokeWidth="8.5" strokeLinecap="round" />
          </g>
        )}

        {species === 'bunny' && (
          <g>
            {isMythic && (
              <g stroke={outline} strokeWidth="2.8" fill={`url(#${wingGradId})`}>
                <path d="M56,116 C24,96 24,136 56,142 Z" />
                <path d="M144,116 C176,96 176,136 144,142 Z" />
              </g>
            )}
            <circle cx="138" cy="146" r={isHatchling ? 10 : 13} fill="#ffffff" stroke={outline} strokeWidth="3.2" />
          </g>
        )}

        {species === 'capybara' && (
          <g>
            {isMythic && (
              <g stroke={outline} strokeWidth="2.5">
                {/* Tiny golden leaf spirit aura for Mandalina Kralı */}
                <path d="M54,124 C22,110 22,146 56,146 Z" fill="#86efac" />
                <path d="M146,124 C178,110 178,146 144,146 Z" fill="#86efac" />
              </g>
            )}
            {/* Cute stubby capybara bottom puff */}
            <circle cx="136" cy="148" r={isHatchling ? 7 : 8.5} fill={def.secondary} stroke={outline} strokeWidth="2.6" />
          </g>
        )}

        {/* Ears / Horns (scaled by stage) */}
        {species === 'owl' && (
          <g fill={isMythic ? def.accent : def.secondary} stroke={outline} strokeWidth="3.4" strokeLinejoin="round">
            <polygon points={isHatchling ? '64,74 56,56 78,66' : '56,70 42,38 76,58'} />
            <polygon points={isHatchling ? '136,74 144,56 122,66' : '144,70 158,38 124,58'} />
          </g>
        )}
        {species === 'fox' && (
          <g stroke={outline} strokeWidth="3.4" strokeLinejoin="round">
            <polygon points={isHatchling ? '62,82 54,48 86,66' : '56,78 44,30 86,58'} fill={def.primary} />
            <polygon points={isHatchling ? '65,75 59,55 80,67' : '60,71 52,42 79,59'} fill="#fef3c7" stroke="none" />
            <polygon points={isHatchling ? '138,82 146,48 114,66' : '144,78 156,30 114,58'} fill={def.primary} />
            <polygon points={isHatchling ? '135,75 141,55 120,67' : '140,71 148,42 121,59'} fill="#fef3c7" stroke="none" />
          </g>
        )}
        {species === 'dragon' && (
          <g fill="#fde047" stroke={outline} strokeWidth="3.2" strokeLinejoin="round">
            <polygon points={isHatchling ? '74,66 68,48 86,62' : isMythic ? '68,60 52,24 84,54' : '70,62 60,34 84,56'} />
            <polygon points={isHatchling ? '126,66 132,48 114,62' : isMythic ? '132,60 148,24 116,54' : '130,62 140,34 116,56'} />
          </g>
        )}
        {species === 'bunny' && (
          <g stroke={outline} strokeWidth="3.4">
            <ellipse
              cx="76"
              cy={isHatchling ? 54 : 42}
              rx={isHatchling ? 11 : 13.5}
              ry={isHatchling ? 25 : 36}
              transform={`rotate(-10 76 ${isHatchling ? 54 : 42})`}
              fill={def.primary}
            />
            <ellipse
              cx="76"
              cy={isHatchling ? 55 : 44}
              rx={isHatchling ? 5.5 : 7}
              ry={isHatchling ? 16 : 24}
              transform={`rotate(-10 76 ${isHatchling ? 55 : 44})`}
              fill="#fbcfe8"
              stroke="none"
            />
            <ellipse
              cx="124"
              cy={isHatchling ? 54 : 42}
              rx={isHatchling ? 11 : 13.5}
              ry={isHatchling ? 25 : 36}
              transform={`rotate(10 124 ${isHatchling ? 54 : 42})`}
              fill={def.primary}
            />
            <ellipse
              cx="124"
              cy={isHatchling ? 55 : 44}
              rx={isHatchling ? 5.5 : 7}
              ry={isHatchling ? 16 : 24}
              transform={`rotate(10 124 ${isHatchling ? 55 : 44})`}
              fill="#fbcfe8"
              stroke="none"
            />
          </g>
        )}
        {species === 'capybara' && (
          <g stroke={outline} strokeWidth="3.2">
            {/* Iconic small rounded capybara ears */}
            <ellipse cx="66" cy={isHatchling ? 68 : 62} rx="11" ry="12" transform={`rotate(-20 66 ${isHatchling ? 68 : 62})`} fill={def.secondary} />
            <ellipse cx="66" cy={isHatchling ? 69 : 63} rx="6" ry="7" transform={`rotate(-20 66 ${isHatchling ? 69 : 63})`} fill="#e9c8a6" stroke="none" />
            <ellipse cx="134" cy={isHatchling ? 68 : 62} rx="11" ry="12" transform={`rotate(20 134 ${isHatchling ? 68 : 62})`} fill={def.secondary} />
            <ellipse cx="134" cy={isHatchling ? 69 : 63} rx="6" ry="7" transform={`rotate(20 134 ${isHatchling ? 69 : 63})`} fill="#e9c8a6" stroke="none" />
          </g>
        )}

        {/* Main body */}
        <ellipse cx="100" cy={bodyY} rx={bodyRx} ry={bodyRy} fill={`url(#${gradId})`} stroke={outline} strokeWidth="4" />
        <ellipse cx="100" cy={bodyY + 6} rx={bodyRx * 0.63} ry={bodyRy * 0.64} fill={def.belly} />

        {/* Stage 3 Hatchling lower cracked eggshell pants! */}
        {isHatchling && (
          <path
            d="M64,138 L74,130 L85,140 L100,129 L115,140 L126,130 L136,138 C134,158 120,165 100,165 C80,165 66,158 64,138 Z"
            fill="#fffbeb"
            stroke={outline}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
        )}

        {/* Stage 4+ Hero Crystal Crest */}
        {stage >= 4 && (
          <polygon
            points="100,118 109,129 100,140 91,129"
            fill={isMythic ? '#fde047' : def.accent}
            stroke={outline}
            strokeWidth="2.4"
          />
        )}

        {/* Head */}
        <circle cx="100" cy={headY} r={headR} fill={`url(#${gradId})`} stroke={outline} strokeWidth="4" />

        {/* Hatchling baby tuft */}
        {isHatchling && (
          <path d="M95,53 Q100,40 106,52 Q112,43 111,55" fill="none" stroke={outline} strokeWidth="3.2" strokeLinecap="round" />
        )}

        {/* Stage 5 Mythic Forehead Star Gem (or Capybara Signature Yuzu/Tangerine!) */}
        {species === 'capybara' ? (
          <g transform={`translate(100, ${headY - headR + (isHatchling ? 1 : -1)})`}>
            {isMythic && <circle cx="0" cy="-2" r="18" fill="#fef08a" opacity="0.55" />}
            <circle
              cx="0"
              cy="0"
              r={isHatchling ? 10 : isCompanion ? 12.5 : 14.5}
              fill={isMythic ? '#facc15' : '#fb923c'}
              stroke={outline}
              strokeWidth="2.8"
            />
            <ellipse cx="-4" cy="-4" rx="2.6" ry="4.2" transform="rotate(-28 -4 -4)" fill="#fff7ed" opacity="0.72" />
            <path
              d="M0,-12 Q7,-20 14,-14 Q7,-9 0,-12 Z"
              fill="#22c55e"
              stroke={outline}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {isMythic && (
              <path
                d="M0,-12 Q-6,-20 -12,-14 Q-6,-9 0,-12 Z"
                fill="#4ade80"
                stroke={outline}
                strokeWidth="2"
                strokeLinejoin="round"
              />
            )}
          </g>
        ) : isMythic ? (
          <polygon
            points="100,56 103,63 110,65 103,68 100,75 97,68 90,65 97,63"
            fill="#fef08a"
            stroke={outline}
            strokeWidth="1.8"
          />
        ) : null}

        {/* Species face masks */}
        {species === 'owl' && (
          <g>
            <circle cx="83" cy={headY} r="16" fill="#ffffff" stroke={outline} strokeWidth="2.5" />
            <circle cx="117" cy={headY} r="16" fill="#ffffff" stroke={outline} strokeWidth="2.5" />
          </g>
        )}
        {species === 'fox' && (
          <path d={`M63,${headY + 4} Q80,${headY + 18} 100,${headY + 18} Q120,${headY + 18} 137,${headY + 4} Q132,${headY + 34} 100,${headY + 34} Q68,${headY + 34} 63,${headY + 4} Z`} fill={def.belly} />
        )}
        {species === 'capybara' && (
          <ellipse cx="100" cy={headY + 11} rx="22" ry="14" fill="#8c5832" stroke={outline} strokeWidth="2.2" opacity="0.92" />
        )}

        {/* Expressive Animated Eyes (Joy ^ ^ / Blink / Hungry / Sparkly Default) */}
        {joyEyes ? (
          <g fill="none" stroke={outline} strokeWidth="3.8" strokeLinecap="round">
            <path d={`M75,${headY + 2} Q83,${headY - 8} 91,${headY + 2}`} />
            <path d={`M109,${headY + 2} Q117,${headY - 8} 125,${headY + 2}`} />
          </g>
        ) : blinking ? (
          <g stroke={outline} strokeWidth="3.6" strokeLinecap="round">
            <line x1="75" y1={headY} x2="91" y2={headY} />
            <line x1="109" y1={headY} x2="125" y2={headY} />
          </g>
        ) : (
          <g>
            <circle cx="83" cy={headY} r={isHatchling ? 8.5 : 7.8} fill={outline} />
            <circle cx="80.2" cy={headY - 2.6} r="3" fill="#ffffff" />
            <circle cx="85.5" cy={headY + 2.5} r="1.5" fill="#ffffff" />

            <circle cx="117" cy={headY} r={isHatchling ? 8.5 : 7.8} fill={outline} />
            <circle cx="114.2" cy={headY - 2.6} r="3" fill="#ffffff" />
            <circle cx="119.5" cy={headY + 2.5} r="1.5" fill="#ffffff" />

            {mood === 'hungry' && (
              <g stroke={outline} strokeWidth="2.6" strokeLinecap="round">
                <line x1="74" y1={headY - 12} x2="88" y2={headY - 9} />
                <line x1="126" y1={headY - 12} x2="112" y2={headY - 9} />
              </g>
            )}
          </g>
        )}

        {/* Rosy cheeks */}
        <ellipse cx="69" cy={headY + 10} rx="6.5" ry="3.8" fill="#fb7185" opacity={joyEyes ? 0.8 : 0.55} />
        <ellipse cx="131" cy={headY + 10} rx="6.5" ry="3.8" fill="#fb7185" opacity={joyEyes ? 0.8 : 0.55} />

        {/* Nose / Beak / Mouth */}
        {species === 'owl' ? (
          <polygon points={`94,${headY + 5} 106,${headY + 5} 100,${headY + 15}`} fill="#f59e0b" stroke={outline} strokeWidth="2.4" strokeLinejoin="round" />
        ) : species === 'dragon' ? (
          <g>
            <circle cx="95" cy={headY + 7} r="2" fill={outline} />
            <circle cx="105" cy={headY + 7} r="2" fill={outline} />
            <path
              d={mood === 'hungry' && !joyEyes ? `M92,${headY + 17} Q100,${headY + 12} 108,${headY + 17}` : `M89,${headY + 14} Q100,${headY + 24} 111,${headY + 14}`}
              fill="none"
              stroke={outline}
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        ) : (
          <g>
            <ellipse cx="100" cy={headY + 8} rx="4.5" ry="3.2" fill={species === 'bunny' ? '#f43f5e' : outline} />
            <path
              d={
                mood === 'hungry' && !joyEyes
                  ? `M93,${headY + 17} Q100,${headY + 13} 107,${headY + 17}`
                  : `M91,${headY + 14} Q96,${headY + 20} 100,${headY + 13} Q104,${headY + 20} 109,${headY + 14}`
              }
              fill="none"
              stroke={outline}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Feet */}
        <ellipse cx="82" cy="165" rx="11" ry="6.5" fill={species === 'owl' ? '#f59e0b' : def.secondary} stroke={outline} strokeWidth="3" />
        <ellipse cx="118" cy="165" rx="11" ry="6.5" fill={species === 'owl' ? '#f59e0b' : def.secondary} stroke={outline} strokeWidth="3" />
      </g>
    );
  };

  return (
    <motion.div
      key={bounceKey}
      animate={
        bounceKey > 0
          ? { y: [0, -20, 0, -9, 0], rotate: [0, -6, 6, -3, 0], scale: [1, 1.06, 0.97, 1.02, 1] }
          : animateIdle
            ? stage <= 2
              ? { rotate: [-2.2, 2.2, -2.2], y: [0, -3, 0] }
              : { y: [0, -7, 0], scale: [1, 1.015, 1] }
            : undefined
      }
      transition={
        bounceKey > 0
          ? { duration: 0.68, ease: 'easeOut' }
          : { duration: stage <= 2 ? 2.2 : 2.8, repeat: Infinity, ease: 'easeInOut' }
      }
      className={`inline-flex items-center justify-center select-none ${className}`}
    >
      <svg width={size} height={size} viewBox="0 0 200 200">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={def.primary} />
            <stop offset="100%" stopColor={def.secondary} />
          </linearGradient>
          <linearGradient id={wingGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="50%" stopColor={def.accent} />
            <stop offset="100%" stopColor={def.primary} />
          </linearGradient>
          <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
            <stop offset="68%" stopColor={def.accent} stopOpacity="0.48" />
            <stop offset="100%" stopColor={def.accent} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="100" cy="177" rx="44" ry="8" fill="#0f172a" opacity="0.15" />

        {/* Stage 4+ floating sparkles */}
        {stage >= 4 && (
          <g fill="#fde047">
            <polygon points="28,52 31,59 38,62 31,65 28,72 25,65 18,62 25,59" />
            <polygon points="170,44 173,50 179,53 173,56 170,62 167,56 161,53 167,50" />
            {stage === 5 && (
              <>
                <polygon points="172,136 174,141 179,143 174,145 172,150 170,145 165,143 170,141" />
                <polygon points="26,132 28,137 33,139 28,141 26,146 24,141 19,139 24,137" />
              </>
            )}
          </g>
        )}

        {stage <= 2 ? renderEgg(stage === 2) : renderCreature()}
        {renderAccessory()}
      </svg>
    </motion.div>
  );
}
