import { useId } from 'react';
import { SHOP_ITEMS } from '../../../shared/shop.ts';
import type { AvatarConfig } from '../../../shared/types.ts';
import { mediaUrl } from '../lib/api.ts';

interface Props {
  avatar: AvatarConfig;
  size?: number;
  className?: string;
}

const find = (id?: string) => SHOP_ITEMS.find((i) => i.id === id);

export function AvatarSVG({ avatar, size = 140, className = '' }: Props) {
  const clipId = `shirt-print-${useId()}`;
  const skin = find(avatar.skin)?.value ?? '#fde2c8';
  const eyes = find(avatar.eyes)?.value ?? 'happy';
  const hair = find(avatar.hair)?.value ?? 'long';
  const hairColor = find(avatar.hairColor)?.value ?? '#5c3a21';
  const top = find(avatar.top);
  const bottom = find(avatar.bottom);
  const shoes = find(avatar.shoes);
  const hat = find(avatar.hat);
  const glasses = find(avatar.glasses);
  const pet = find(avatar.pet);
  const bg = find(avatar.bg)?.value ?? 'linear-gradient(180deg, #bae6fd 0%, #dcfce7 100%)';

  const outline = '#334155';
  const topColor = top?.value === 'custom' ? (avatar.topColor || '#ffffff') : (top?.accent ?? '#ff8fab');
  const botColor = bottom?.accent ?? '#5b8def';
  const shoeColor = shoes?.value ?? '#f8fafc';

  return (
    <div
      className={`relative inline-flex items-center justify-center overflow-hidden rounded-3xl border-4 border-white shadow-md ${className}`}
      style={{ width: size, height: size, background: bg }}
    >
      <svg viewBox="0 0 200 220" className="w-full h-full">
        {/* Hair back layer */}
        {hair === 'long' && (
          <path d="M52 75 C42 120 42 155 56 168 L144 168 C158 155 158 120 148 75 Z" fill={hairColor} stroke={outline} strokeWidth="4" strokeLinejoin="round" />
        )}
        {hair === 'bob' && (
          <path d="M50 75 C42 105 46 125 60 128 L140 128 C154 125 158 105 150 75 Z" fill={hairColor} stroke={outline} strokeWidth="4" strokeLinejoin="round" />
        )}
        {hair === 'pigtails' && (
          <>
            <ellipse cx="44" cy="102" rx="16" ry="30" fill={hairColor} stroke={outline} strokeWidth="4" />
            <ellipse cx="156" cy="102" rx="16" ry="30" fill={hairColor} stroke={outline} strokeWidth="4" />
            <circle cx="52" cy="80" r="6" fill="#ff6b9d" stroke={outline} strokeWidth="2.5" />
            <circle cx="148" cy="80" r="6" fill="#ff6b9d" stroke={outline} strokeWidth="2.5" />
          </>
        )}
        {hair === 'bun' && (
          <circle cx="100" cy="30" r="22" fill={hairColor} stroke={outline} strokeWidth="4" />
        )}
        {hair === 'curly' && (
          <g fill={hairColor} stroke={outline} strokeWidth="3.5">
            <circle cx="52" cy="88" r="18" />
            <circle cx="148" cy="88" r="18" />
            <circle cx="55" cy="114" r="16" />
            <circle cx="145" cy="114" r="16" />
          </g>
        )}
        {hair === 'ponytail' && (
          <g fill={hairColor} stroke={outline} strokeWidth="3.8" strokeLinejoin="round">
            <path d="M136 62 C164 64 170 102 154 128 C142 122 140 94 132 76 Z" />
            <circle cx="136" cy="64" r="6" fill="#ff6b9d" stroke={outline} strokeWidth="2.5" />
          </g>
        )}
        {hair === 'spacebuns' && (
          <g fill={hairColor} stroke={outline} strokeWidth="3.8">
            <circle cx="62" cy="36" r="16" />
            <circle cx="138" cy="36" r="16" />
          </g>
        )}

        {/* Legs & Shoes */}
        <rect x="74" y="168" width="18" height="28" rx="8" fill={skin} stroke={outline} strokeWidth="3.5" />
        <rect x="108" y="168" width="18" height="28" rx="8" fill={skin} stroke={outline} strokeWidth="3.5" />
        <ellipse cx="81" cy="198" rx="15" ry="9" fill={shoeColor} stroke={outline} strokeWidth="3.5" />
        <ellipse cx="119" cy="198" rx="15" ry="9" fill={shoeColor} stroke={outline} strokeWidth="3.5" />

        {/* Bottoms */}
        {bottom?.value === 'skirt' ? (
          <path d="M68 148 L132 148 L142 178 Q100 184 58 178 Z" fill={botColor} stroke={outline} strokeWidth="3.5" strokeLinejoin="round" />
        ) : bottom?.value === 'shorts' ? (
          <path d="M68 148 L132 148 L135 174 L106 174 L100 162 L94 174 L65 174 Z" fill={botColor} stroke={outline} strokeWidth="3.5" strokeLinejoin="round" />
        ) : (
          <path d="M68 148 L132 148 L132 184 L106 184 L100 164 L94 184 L68 184 Z" fill={botColor} stroke={outline} strokeWidth="3.5" strokeLinejoin="round" />
        )}

        {/* Arms */}
        <path d="M64 114 C48 122 44 138 52 145 C58 150 66 142 70 130" fill={skin} stroke={outline} strokeWidth="3.5" strokeLinecap="round" />
        <path d="M136 114 C152 122 156 138 148 145 C142 150 134 142 130 130" fill={skin} stroke={outline} strokeWidth="3.5" strokeLinecap="round" />

        {/* Top / Torso */}
        <path d="M66 110 C66 104 134 104 134 110 L138 152 Q100 158 62 152 Z" fill={topColor} stroke={outline} strokeWidth="3.5" strokeLinejoin="round" />
        {top?.value === 'hoodie' && (
          <path d="M84 110 Q100 124 116 110" fill="none" stroke={outline} strokeWidth="3" strokeLinecap="round" />
        )}
        {top?.value === 'star' && (
          <text x="100" y="138" textAnchor="middle" fontSize="22">⭐</text>
        )}
        {top?.value === 'rainbow' && (
          <path d="M82 136 A18 18 0 0 1 118 136" fill="none" stroke="#fef08a" strokeWidth="5" strokeLinecap="round" />
        )}
        {top?.value === 'astronaut' && (
          <>
            <rect x="82" y="118" width="36" height="22" rx="6" fill="#ffffff" stroke={outline} strokeWidth="2.5" />
            <circle cx="92" cy="129" r="3.5" fill="#ef4444" />
            <circle cx="102" cy="129" r="3.5" fill="#38bdf8" />
            <line x1="66" y1="114" x2="134" y2="114" stroke="#94a3b8" strokeWidth="4" />
          </>
        )}
        {top?.value === 'hero' && (
          <>
            <polygon points="100,115 105,127 118,127 107,135 111,147 100,139 89,147 93,135 82,127 95,127" fill="#fbbf24" stroke={outline} strokeWidth="2" />
            <path d="M64 112 L52 150 L64 148 Z" fill="#f59e0b" stroke={outline} strokeWidth="2.5" />
            <path d="M136 112 L148 150 L136 148 Z" fill="#f59e0b" stroke={outline} strokeWidth="2.5" />
          </>
        )}
        {top?.value === 'ninja' && (
          <>
            <path d="M66 112 L134 150 M134 112 L66 150" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
            <rect x="64" y="142" width="72" height="8" rx="3" fill="#ef4444" stroke={outline} strokeWidth="2" />
          </>
        )}
        {top?.value === 'wizard' && (
          <>
            <path d="M100 108 L100 154" stroke="#fbbf24" strokeWidth="3.5" />
            <text x="84" y="136" textAnchor="middle" fontSize="14">✨</text>
            <text x="116" y="136" textAnchor="middle" fontSize="14">🌙</text>
          </>
        )}
        {top?.value === 'custom' && avatar.topImage && (
          <>
            <defs>
              <clipPath id={clipId}>
                <rect x="74" y="114" width="52" height="35" rx="7" />
              </clipPath>
            </defs>
            <image
              href={mediaUrl(avatar.topImage)}
              x="74"
              y="114"
              width="52"
              height="35"
              preserveAspectRatio="xMidYMid slice"
              clipPath={`url(#${clipId})`}
            />
            <rect x="74" y="114" width="52" height="35" rx="7" fill="none" stroke={outline} strokeWidth="1.5" opacity="0.4" />
          </>
        )}

        {/* Head */}
        <ellipse cx="100" cy="76" rx="44" ry="40" fill={skin} stroke={outline} strokeWidth="4" />

        {/* Cheeks */}
        <ellipse cx="72" cy="86" rx="7" ry="4.5" fill="#ff8fa3" opacity="0.55" />
        <ellipse cx="128" cy="86" rx="7" ry="4.5" fill="#ff8fa3" opacity="0.55" />

        {/* Eyes */}
        {eyes === 'wink' ? (
          <>
            <circle cx="82" cy="74" r="5.5" fill={outline} />
            <circle cx="84" cy="72" r="2" fill="#fff" />
            <path d="M111 74 Q118 68 125 74" fill="none" stroke={outline} strokeWidth="3.5" strokeLinecap="round" />
          </>
        ) : eyes === 'cool' ? (
          <>
            <path d="M74 70 L90 74 L74 78" fill="none" stroke={outline} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M126 70 L110 74 L126 78" fill="none" stroke={outline} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : eyes === 'cat' ? (
          <>
            <ellipse cx="82" cy="74" rx="5.5" ry="7" fill="#10b981" stroke={outline} strokeWidth="2.5" />
            <ellipse cx="82" cy="74" rx="2" ry="5" fill={outline} />
            <ellipse cx="118" cy="74" rx="5.5" ry="7" fill="#10b981" stroke={outline} strokeWidth="2.5" />
            <ellipse cx="118" cy="74" rx="2" ry="5" fill={outline} />
          </>
        ) : eyes === 'sparkle' ? (
          <>
            <circle cx="82" cy="74" r="6.5" fill={outline} />
            <circle cx="84" cy="71.5" r="2.5" fill="#fff" />
            <circle cx="80" cy="76" r="1.2" fill="#fff" />
            <circle cx="118" cy="74" r="6.5" fill={outline} />
            <circle cx="120" cy="71.5" r="2.5" fill="#fff" />
            <circle cx="116" cy="76" r="1.2" fill="#fff" />
          </>
        ) : (
          <>
            <circle cx="82" cy="74" r="5.5" fill={outline} />
            <circle cx="84" cy="72" r="2" fill="#fff" />
            <circle cx="118" cy="74" r="5.5" fill={outline} />
            <circle cx="120" cy="72" r="2" fill="#fff" />
          </>
        )}

        {/* Smile */}
        <path d="M90 90 Q100 99 110 90" fill="none" stroke={outline} strokeWidth="3.5" strokeLinecap="round" />

        {/* Hair front bangs */}
        {hair === 'spiky' ? (
          <path d="M55 72 C55 44 74 34 100 34 C126 34 145 44 145 72 L134 54 L122 64 L110 42 L98 62 L84 44 L72 62 L62 52 Z" fill={hairColor} stroke={outline} strokeWidth="3.8" strokeLinejoin="round" />
        ) : hair === 'short' ? (
          <path d="M56 70 C56 38 76 32 100 32 C124 32 144 38 144 70 C134 54 118 48 100 48 C82 48 66 54 56 70 Z" fill={hairColor} stroke={outline} strokeWidth="3.8" strokeLinejoin="round" />
        ) : hair === 'side' ? (
          <path d="M55 72 C55 40 76 32 100 32 C125 32 145 42 145 72 C132 50 96 46 62 66 Z" fill={hairColor} stroke={outline} strokeWidth="3.8" strokeLinejoin="round" />
        ) : (
          <path d="M55 72 C55 42 75 34 100 34 C125 34 145 42 145 72 C136 56 122 50 100 52 C78 50 64 56 55 72 Z" fill={hairColor} stroke={outline} strokeWidth="3.8" strokeLinejoin="round" />
        )}

        {/* Glasses */}
        {glasses?.value === 'round' && (
          <g fill="none" stroke={glasses.accent || outline} strokeWidth="3">
            <circle cx="82" cy="74" r="11" />
            <circle cx="118" cy="74" r="11" />
            <line x1="93" y1="74" x2="107" y2="74" />
          </g>
        )}
        {glasses?.value === 'sun' && (
          <g stroke={outline} strokeWidth="2.8">
            <rect x="69" y="65" width="25" height="17" rx="6" fill="#1e293b" />
            <rect x="106" y="65" width="25" height="17" rx="6" fill="#1e293b" />
            <line x1="94" y1="72" x2="106" y2="72" />
          </g>
        )}
        {glasses?.value === 'star' && (
          <g fill="none" stroke="#ec4899" strokeWidth="3">
            <polygon points="82,61 86,70 95,70 88,76 90,85 82,79 74,85 76,76 69,70 78,70" fill="#fbcfe8" fillOpacity="0.45" />
            <polygon points="118,61 122,70 131,70 124,76 126,85 118,79 110,85 112,76 105,70 114,70" fill="#fbcfe8" fillOpacity="0.45" />
            <line x1="94" y1="72" x2="106" y2="72" />
          </g>
        )}
        {glasses?.value === 'heart' && (
          <g stroke="#f43f5e" strokeWidth="2.8" fill="#fecdd3" fillOpacity="0.45">
            <path d="M82 82 C70 74 70 63 78 63 C81 63 82 66 82 66 C82 66 83 63 86 63 C94 63 94 74 82 82 Z" />
            <path d="M118 82 C106 74 106 63 114 63 C117 63 118 66 118 66 C118 66 119 63 122 63 C130 63 130 74 118 82 Z" />
            <line x1="93" y1="71" x2="107" y2="71" />
          </g>
        )}
        {glasses?.value === 'visor' && (
          <g stroke={outline} strokeWidth="3">
            <rect x="64" y="62" width="72" height="22" rx="10" fill="#38bdf8" fillOpacity="0.55" />
            <line x1="72" y1="68" x2="92" y2="68" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {/* Hats */}
        {hat?.value === 'bow' && (
          <g transform="translate(125,38)" stroke={outline} strokeWidth="3">
            <path d="M0 0 L-16 -10 L-16 10 Z" fill={hat.accent} />
            <path d="M0 0 L16 -10 L16 10 Z" fill={hat.accent} />
            <circle cx="0" cy="0" r="5" fill="#fff" />
          </g>
        )}
        {hat?.value === 'cap' && (
          <g stroke={outline} strokeWidth="3.5" strokeLinejoin="round">
            <path d="M58 50 C60 28 140 28 142 50 Z" fill={hat.accent} />
            <path d="M56 50 L156 50 C156 56 140 58 120 55 L56 55 Z" fill="#3b82f6" />
          </g>
        )}
        {hat?.value === 'crown' && (
          <path d="M72 42 L76 18 L90 32 L100 14 L110 32 L124 18 L128 42 Z" fill="#fbbf24" stroke={outline} strokeWidth="3.5" strokeLinejoin="round" />
        )}
        {hat?.value === 'catEars' && (
          <g fill={hat.accent} stroke={outline} strokeWidth="3.5" strokeLinejoin="round">
            <polygon points="62,48 68,20 88,38" />
            <polygon points="138,48 132,20 112,38" />
          </g>
        )}
        {hat?.value === 'wizard' && (
          <g stroke={outline} strokeWidth="3.5" strokeLinejoin="round">
            <path d="M54 48 L146 48 L130 42 L104 6 L74 42 Z" fill={hat.accent} />
            <line x1="78" y1="38" x2="122" y2="38" stroke="#fbbf24" strokeWidth="4" />
          </g>
        )}
        {hat?.value === 'helmet' && (
          <g>
            <ellipse cx="100" cy="72" rx="50" ry="46" fill="#e0f2fe" fillOpacity="0.28" stroke="#94a3b8" strokeWidth="4" />
            <path d="M68 44 Q82 34 98 36" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
          </g>
        )}
        {hat?.value === 'beanie' && (
          <g stroke={outline} strokeWidth="3.5" strokeLinejoin="round">
            <path d="M56 54 C58 24 142 24 144 54 Z" fill={hat.accent} />
            <rect x="54" y="46" width="92" height="12" rx="6" fill="#ea580c" />
            <circle cx="100" cy="24" r="9" fill="#fef08a" />
          </g>
        )}
        {hat?.value === 'flower' && (
          <g stroke={outline} strokeWidth="2">
            <circle cx="72" cy="40" r="7" fill="#f472b6" />
            <circle cx="90" cy="36" r="7" fill="#fbbf24" />
            <circle cx="110" cy="36" r="7" fill="#a78bfa" />
            <circle cx="128" cy="40" r="7" fill="#f472b6" />
          </g>
        )}
      </svg>

      {pet && pet.value !== 'none' && pet.emoji && (
        <span
          className="absolute bottom-1 right-1.5 text-2xl drop-shadow-sm select-none"
          title={pet.name}
        >
          {pet.emoji}
        </span>
      )}
    </div>
  );
}
