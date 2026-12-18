import type { Visual } from '../../../shared/types.ts';
import { BilsemVisual } from './BilsemVisual.tsx';

export function MathVisual({ visual }: { visual: Visual }) {
  if (visual.kind.startsWith('b_')) {
    return <BilsemVisual visual={visual} />;
  }
  if (visual.kind === 'count') {
    return (
      <div className="flex flex-wrap items-center justify-center gap-3 bg-amber-50/70 rounded-2xl p-4 text-3xl md:text-4xl select-none">
        {visual.op === '+' ? (
          <>
            <span>{visual.emoji.repeat(visual.a)}</span>
            <span className="font-black text-sky-600 text-2xl">+</span>
            <span>{visual.emoji.repeat(visual.b)}</span>
          </>
        ) : (
          <div className="flex flex-wrap gap-1.5 justify-center">
            {Array.from({ length: visual.a }).map((_, i) => {
              const gone = i >= visual.a - visual.b;
              return (
                <span key={i} className={gone ? 'opacity-25 line-through grayscale' : ''}>
                  {visual.emoji}
                </span>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (visual.kind === 'fraction') {
    const { num, den, shape = 'pie' } = visual;
    if (shape === 'bar') {
      return (
        <svg viewBox="0 0 260 64" className="w-64 h-16 mx-auto">
          {Array.from({ length: den }).map((_, i) => {
            const w = 240 / den;
            return (
              <rect
                key={i}
                x={10 + i * w}
                y={10}
                width={w}
                height={44}
                fill={i < num ? '#fb7185' : '#f1f5f9'}
                stroke="#334155"
                strokeWidth="3"
              />
            );
          })}
        </svg>
      );
    }

    const r = 64;
    const cx = 80;
    const cy = 80;
    return (
      <svg viewBox="0 0 160 160" className="w-40 h-40 mx-auto">
        {Array.from({ length: den }).map((_, i) => {
          const a0 = (i / den) * Math.PI * 2 - Math.PI / 2;
          const a1 = ((i + 1) / den) * Math.PI * 2 - Math.PI / 2;
          const x0 = cx + r * Math.cos(a0);
          const y0 = cy + r * Math.sin(a0);
          const x1 = cx + r * Math.cos(a1);
          const y1 = cy + r * Math.sin(a1);
          const large = a1 - a0 > Math.PI ? 1 : 0;
          const d = `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`;
          return <path key={i} d={d} fill={i < num ? '#38bdf8' : '#f1f5f9'} stroke="#334155" strokeWidth="3" />;
        })}
      </svg>
    );
  }

  if (visual.kind === 'angle') {
    const rad = (visual.deg * Math.PI) / 180;
    const cx = 60, cy = 115, len = 85;
    const x2 = cx + len * Math.cos(-rad);
    const y2 = cy + len * Math.sin(-rad);
    const arcR = 28;
    const ax2 = cx + arcR * Math.cos(-rad);
    const ay2 = cy + arcR * Math.sin(-rad);
    return (
      <svg viewBox="0 0 190 140" className="w-48 h-36 mx-auto">
        <line x1={cx} y1={cy} x2={cx + len} y2={cy} stroke="#334155" strokeWidth="4" strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="#334155" strokeWidth="4" strokeLinecap="round" />
        {visual.deg === 90 ? (
          <path d={`M ${cx} ${cy - 20} L ${cx + 20} ${cy - 20} L ${cx + 20} ${cy}`} fill="none" stroke="#f59e0b" strokeWidth="3" />
        ) : (
          <path d={`M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 0 0 ${ax2} ${ay2}`} fill="none" stroke="#f59e0b" strokeWidth="3.5" />
        )}
        <circle cx={cx} cy={cy} r="5" fill="#0284c7" />
        <text x={cx + 36} y={cy - 14} fontSize="14" fontWeight="bold" fill="#0369a1">{visual.deg}°</text>
      </svg>
    );
  }

  if (visual.kind === 'rect') {
    const ratio = visual.w / visual.h;
    const rw = ratio >= 1 ? 150 : Math.max(70, 110 * ratio);
    const rh = ratio >= 1 ? Math.max(60, 150 / ratio) : 110;
    const x = (220 - rw) / 2;
    const y = (150 - rh) / 2;
    const u = visual.unit ?? 'cm';
    return (
      <svg viewBox="0 0 220 165" className="w-56 h-40 mx-auto">
        <rect x={x} y={y} width={rw} height={rh} rx="6" fill="#bae6fd" stroke="#0369a1" strokeWidth="3.5" />
        <text x={110} y={y + rh + 20} textAnchor="middle" fontSize="14" fontWeight="bold" fill="#334155">
          {visual.w} {u}
        </text>
        <text x={x + rw + 10} y={y + rh / 2 + 5} fontSize="14" fontWeight="bold" fill="#334155">
          {visual.h} {u}
        </text>
      </svg>
    );
  }

  if (visual.kind === 'f_magnet') {
    const poleColor = (p: 'N' | 'S') => (p === 'N' ? '#ef4444' : '#94a3b8');
    const drawMagnet = (x: number, poles: ['N' | 'S', 'N' | 'S']) => (
      <g>
        <rect x={x} y="25" width="52" height="44" rx="4" fill={poleColor(poles[0])} stroke="#334155" strokeWidth="3" />
        <rect x={x + 52} y="25" width="52" height="44" rx="4" fill={poleColor(poles[1])} stroke="#334155" strokeWidth="3" />
        <text x={x + 26} y="54" textAnchor="middle" fontSize="20" fontWeight="900" fill="#ffffff">{poles[0]}</text>
        <text x={x + 78} y="54" textAnchor="middle" fontSize="20" fontWeight="900" fill="#ffffff">{poles[1]}</text>
      </g>
    );
    return (
      <svg viewBox="0 0 280 94" className="w-72 h-24 mx-auto">
        {drawMagnet(16, visual.left)}
        <text x="140" y="55" textAnchor="middle" fontSize="22" fontWeight="900" fill="#475569">↔</text>
        {drawMagnet(160, visual.right)}
      </svg>
    );
  }

  return null;
}
