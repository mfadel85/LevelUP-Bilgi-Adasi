import { SHOP_ITEMS } from '../../../shared/shop.ts';
import type { AvatarConfig } from '../../../shared/types.ts';

interface Props {
  avatar: AvatarConfig;
  size?: number;
  className?: string;
}

const find = (id?: string) => SHOP_ITEMS.find((i) => i.id === id);

export function AvatarSVG({ avatar, size = 140, className = '' }: Props) {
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
  const topColor = top?.accent ?? '#ff8fab';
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
        <path d="M55 72 C55 42 75 34 100 34 C125 34 145 42 145 72 C136 56 122 50 100 52 C78 50 64 56 55 72 Z" fill={hairColor} stroke={outline} strokeWidth="3.8" strokeLinejoin="round" />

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
