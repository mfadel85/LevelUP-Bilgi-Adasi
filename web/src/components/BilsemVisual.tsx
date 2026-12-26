import { useId } from 'react';
import type {
  ArrowState,
  BilsemGridData,
  BilsemShapeFig,
  BilsemShapeKey,
  MiniTile,
  TriGridData,
  Visual,
} from '../../../shared/types.ts';

function GridSvg({ grid, boxSize = 108 }: { grid: BilsemGridData; boxSize?: number }) {
  const n = grid.size;
  const cell = boxSize / n;
  return (
    <svg width={boxSize} height={boxSize} viewBox={`0 0 ${boxSize} ${boxSize}`} className="rounded-xl border-2 border-slate-700 bg-white">
      {grid.cells.map((color, idx) => {
        const r = Math.floor(idx / n);
        const c = idx % n;
        return (
          <g key={idx}>
            <rect
              x={c * cell}
              y={r * cell}
              width={cell}
              height={cell}
              fill={color ?? '#ffffff'}
              stroke="#334155"
              strokeWidth="2"
            />
            {grid.dot === idx && (
              <circle cx={c * cell + cell / 2} cy={r * cell + cell / 2} r={cell * 0.2} fill="#0f172a" stroke="#ffffff" strokeWidth="2" />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function ShapeIcon({
  shape,
  color,
  size = 34,
  hollow = false,
  dot = false,
  hole = false,
  strokeWidth = 2.5,
}: {
  shape: string;
  color: string;
  size?: number;
  hollow?: boolean;
  dot?: boolean;
  hole?: boolean;
  strokeWidth?: number;
}) {
  const half = size / 2;
  const fill = hollow ? '#ffffff' : color;
  const stroke = hollow ? color : '#334155';
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {shape === 'circle' && (
        <circle cx={half} cy={half} r={half - 3} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
      )}
      {shape === 'square' && (
        <rect x="4" y="4" width={size - 8} height={size - 8} rx="3" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
      )}
      {shape === 'triangle' && (
        <polygon
          points={`${half},3 ${size - 3},${size - 4} 3,${size - 4}`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      )}
      {shape === 'diamond' && (
        <polygon
          points={`${half},3 ${size - 3},${half} ${half},${size - 3} 3,${half}`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      )}
      {shape === 'star' && (
        <polygon
          points={`${half},2 ${half + size * 0.12},${half - size * 0.12} ${size - 2},${half - size * 0.12} ${half + size * 0.18},${half + size * 0.06} ${half + size * 0.26},${size - 3} ${half},${half + size * 0.18} ${half - size * 0.26},${size - 3} ${half - size * 0.18},${half + size * 0.06} 2,${half - size * 0.12} ${half - size * 0.12},${half - size * 0.12}`}
          fill={fill}
          stroke={stroke}
          strokeWidth={Math.max(1.8, strokeWidth - 0.5)}
          strokeLinejoin="round"
        />
      )}
      {shape === 'hex' && (
        <polygon
          points={`${half},3 ${size - 4},${half * 0.55} ${size - 4},${half * 1.45} ${half},${size - 3} 4,${half * 1.45} 4,${half * 0.55}`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      )}
      {dot && <circle cx={half} cy={half + (shape === 'triangle' ? size * 0.12 : 0)} r={Math.max(3, size * 0.12)} fill="#0f172a" />}
      {hole && (
        <circle
          cx={half}
          cy={half + (shape === 'triangle' ? size * 0.12 : 0)}
          r={Math.max(4, size * 0.16)}
          fill="#ffffff"
          stroke="#334155"
          strokeWidth="1.8"
        />
      )}
    </svg>
  );
}

function ShapeFigBox({ fig, boxSize = 84 }: { fig: BilsemShapeFig; boxSize?: number }) {
  const iconSize = fig.size === 'sm' ? Math.round(boxSize * 0.36) : fig.size === 'lg' ? Math.round(boxSize * 0.62) : Math.round(boxSize * 0.5);
  return (
    <div
      className="rounded-xl border-2 border-slate-300 bg-white flex items-center justify-center gap-1.5"
      style={{ width: boxSize, height: boxSize }}
    >
      {Array.from({ length: fig.count }).map((_, i) => (
        <ShapeIcon
          key={i}
          shape={fig.shape}
          color={fig.color}
          size={fig.count >= 3 ? Math.round(iconSize * 0.72) : iconSize}
          hollow={fig.hollow}
          dot={fig.dot}
          hole={fig.hole}
          strokeWidth={fig.hollow ? 3 : 2.2}
        />
      ))}
    </div>
  );
}

function NestedShapeIcon({
  outer,
  inner,
  innerColor,
  size = 44,
}: {
  outer: BilsemShapeKey;
  inner: BilsemShapeKey;
  innerColor: string;
  size?: number;
}) {
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <ShapeIcon shape={outer} color="#e2e8f0" size={size} strokeWidth={2.2} />
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{ paddingTop: outer === 'triangle' ? Math.round(size * 0.18) : 0 }}
      >
        <ShapeIcon shape={inner} color={innerColor} size={Math.round(size * 0.44)} strokeWidth={1.6} />
      </div>
    </div>
  );
}

function MiniTileSvg({ tile, size = 34 }: { tile: MiniTile; size?: number }) {
  const h = size / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="border border-slate-400 bg-white shrink-0">
      {tile.colors.map((col, idx) => {
        const r = Math.floor(idx / 2);
        const c = idx % 2;
        return (
          <g key={idx}>
            <rect x={c * h} y={r * h} width={h} height={h} fill={col} stroke="#cbd5e1" strokeWidth="0.6" />
            {tile.dotIdx === idx && (
              <circle cx={c * h + h / 2} cy={r * h + h / 2} r={h * 0.25} fill="#0f172a" />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function ArrowBoxSvg({ state, boxSize = 72 }: { state: ArrowState; boxSize?: number }) {
  const pad = Math.round(boxSize * 0.16);
  const dotR = Math.max(4, Math.round(boxSize * 0.085));
  const corners = [
    [pad, pad],
    [boxSize - pad, pad],
    [boxSize - pad, boxSize - pad],
    [pad, boxSize - pad],
  ];
  const [dx, dy] = corners[state.dotCorner];
  const half = boxSize / 2;
  return (
    <svg width={boxSize} height={boxSize} viewBox={`0 0 ${boxSize} ${boxSize}`} className="rounded-xl border-2 border-slate-300 bg-white">
      <g transform={`rotate(${state.deg} ${half} ${half})`}>
        <polygon
          points={`${half - 18},${half} ${half - 4},${half - 12} ${half - 4},${half - 5} ${half + 18},${half - 5} ${half + 18},${half + 5} ${half - 4},${half + 5} ${half - 4},${half + 12}`}
          fill="#22c55e"
          stroke="#14532d"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </g>
      <circle cx={dx} cy={dy} r={dotR} fill="#0f172a" />
    </svg>
  );
}

function TriGridSvg({ grid, boxSize = 108 }: { grid: TriGridData; boxSize?: number }) {
  const n = grid.size;
  const cell = boxSize / n;
  return (
    <svg width={boxSize} height={boxSize} viewBox={`0 0 ${boxSize} ${boxSize}`} className="border-2 border-slate-700 bg-white rounded-lg">
      {grid.cells.map((tc, idx) => {
        const r = Math.floor(idx / n);
        const c = idx % n;
        const x = c * cell;
        const y = r * cell;
        return (
          <g key={idx}>
            <rect x={x} y={y} width={cell} height={cell} fill="#ffffff" stroke="#94a3b8" strokeWidth="1" />
            {tc.mode === 'full' && (
              <rect x={x} y={y} width={cell} height={cell} fill={tc.fill} stroke="#94a3b8" strokeWidth="1" />
            )}
            {tc.mode === 'tl' && (
              <polygon points={`${x},${y} ${x + cell},${y} ${x},${y + cell}`} fill={tc.fill} />
            )}
            {tc.mode === 'tr' && (
              <polygon points={`${x},${y} ${x + cell},${y} ${x + cell},${y + cell}`} fill={tc.fill} />
            )}
            {tc.mode === 'bl' && (
              <polygon points={`${x},${y} ${x},${y + cell} ${x + cell},${y + cell}`} fill={tc.fill} />
            )}
            {tc.mode === 'br' && (
              <polygon points={`${x + cell},${y} ${x + cell},${y + cell} ${x},${y + cell}`} fill={tc.fill} />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function HiddenCodeSvg({ code, seed }: { code: string; seed: number }) {
  const letterColors = ['#f97316', '#9333ea', '#ef4444', '#0284c7', '#16a34a'];
  const curveColors = ['#38bdf8', '#22c55e', '#facc15', '#fb7185', '#a855f7'];
  const s = (n: number) => Math.abs(Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453) % 1;
  const w = 320;
  const h = 120;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-sm mx-auto rounded-2xl border-2 border-slate-300 bg-[#fefce8]">
      {/* Translucent background circles */}
      {[0, 1, 2, 3, 4].map((i) => (
        <circle
          key={`c${i}`}
          cx={30 + s(i + 1) * (w - 60)}
          cy={20 + s(i + 10) * (h - 40)}
          r={12 + s(i + 20) * 18}
          fill={curveColors[i % curveColors.length]}
          opacity="0.2"
        />
      ))}
      {/* Dot cluster decoration */}
      <g fill="#60a5fa" opacity="0.4">
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2, 3, 4].map((c) => (
            <circle key={`d${r}${c}`} cx={240 + c * 9} cy={78 + r * 8} r="2" />
          )),
        )}
      </g>
      {/* Bold slightly tilted hidden code letters */}
      {[...code].map((ch, i) => {
        const spacing = w / (code.length + 1);
        const x = spacing * (i + 1);
        const y = 78 + (s(i + 30) - 0.5) * 10;
        const rot = (s(i + 40) - 0.5) * 26;
        return (
          <text
            key={i}
            x={x}
            y={y}
            textAnchor="middle"
            fontSize="58"
            fontWeight="900"
            fontFamily="system-ui, sans-serif"
            fill={letterColors[(i + seed) % letterColors.length]}
            transform={`rotate(${rot} ${x} ${y})`}
          >
            {ch}
          </text>
        );
      })}
      {/* Wavy distracting ribbons over letters */}
      {[0, 1, 2, 3].map((i) => {
        const y0 = 25 + i * 22;
        const y1 = 10 + s(i + 50) * 95;
        const y2 = 10 + s(i + 60) * 95;
        const y3 = 25 + ((i + 2) % 4) * 22;
        return (
          <path
            key={`w${i}`}
            d={`M -10 ${y0} Q 80 ${y1}, 160 ${y2} T 330 ${y3}`}
            fill="none"
            stroke={curveColors[(i + seed) % curveColors.length]}
            strokeWidth={i % 2 === 0 ? 4 : 3}
            opacity="0.65"
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
}

function ScrambledStripsSvg({ label, order }: { label: string; order: number[] }) {
  const uid = useId();
  const fullW = 240;
  const fullH = 156;
  const stripW = fullW / 3;
  const scene = (
    <g>
      {/* Sky */}
      <rect x="0" y="0" width={fullW} height={fullH} fill="#fef9c3" />
      {/* Sun */}
      <circle cx="48" cy="40" r="24" fill="#f59e0b" />
      <circle cx="48" cy="40" r="18" fill="#fde047" />
      {/* Rainbow arcs */}
      {[
        { r: 108, col: '#ef4444' },
        { r: 99, col: '#f97316' },
        { r: 90, col: '#facc15' },
        { r: 81, col: '#22c55e' },
        { r: 72, col: '#3b82f6' },
      ].map((arc) => (
        <circle key={arc.col} cx="120" cy="148" r={arc.r} fill="none" stroke={arc.col} strokeWidth="9" />
      ))}
      {/* Rolling green hills */}
      <ellipse cx="62" cy="148" rx="95" ry="42" fill="#84cc16" />
      <ellipse cx="185" cy="150" rx="100" ry="44" fill="#4ade80" />
      {/* Bold label spanning across all 3 strips */}
      <text
        x="120"
        y="108"
        textAnchor="middle"
        fontSize="74"
        fontWeight="900"
        fontFamily="system-ui, sans-serif"
        fill="#0f766e"
        stroke="#ffffff"
        strokeWidth="3"
        paintOrder="stroke"
        letterSpacing="8"
      >
        {label}
      </text>
    </g>
  );

  return (
    <div className="flex items-start justify-center gap-2">
      {order.map((sliceIdx, slotIdx) => {
        const clipId = `strip-${uid}-${slotIdx}`;
        const sx = sliceIdx * stripW;
        return (
          <div key={slotIdx} className="flex flex-col items-center">
            <div className="w-[82px] bg-rose-600 text-white text-xs font-black text-center py-0.5 rounded-t-lg">
              {slotIdx + 1}
            </div>
            <svg
              width={82}
              height={156}
              viewBox={`${sx} 0 ${stripW} ${fullH}`}
              className="border-2 border-slate-700 bg-white rounded-b-lg"
            >
              <defs>
                <clipPath id={clipId}>
                  <rect x={sx} y="0" width={stripW} height={fullH} />
                </clipPath>
              </defs>
              <g clipPath={`url(#${clipId})`}>{scene}</g>
            </svg>
          </div>
        );
      })}
    </div>
  );
}

function IsoCubes({ cols }: { cols: number[][] }) {
  const dx = 24;
  const dy = 13;
  const hStep = 24;
  const originX = 110;
  const originY = 125;

  const cubes: { x: number; y: number }[] = [];
  for (let r = 0; r < cols.length; r++) {
    for (let c = 0; c < cols[r].length; c++) {
      const h = cols[r][c];
      for (let z = 0; z < h; z++) {
        const sx = originX + (c - r) * dx;
        const sy = originY + (c + r) * dy - z * hStep;
        cubes.push({ x: sx, y: sy });
      }
    }
  }

  return (
    <svg viewBox="0 0 230 190" className="w-56 h-44 mx-auto">
      {cubes.map(({ x, y }, i) => {
        const top = `${x},${y - dy * 2} ${x + dx},${y - dy} ${x},${y} ${x - dx},${y - dy}`;
        const left = `${x - dx},${y - dy} ${x},${y} ${x},${y + hStep} ${x - dx},${y + hStep - dy}`;
        const right = `${x},${y} ${x + dx},${y - dy} ${x + dx},${y + hStep - dy} ${x},${y + hStep}`;
        return (
          <g key={i} stroke="#334155" strokeWidth="1.8" strokeLinejoin="round">
            <polygon points={top} fill="#e0f2fe" />
            <polygon points={left} fill="#bae6fd" />
            <polygon points={right} fill="#7dd3fc" />
          </g>
        );
      })}
    </svg>
  );
}

export function BilsemVisual({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case 'b_grid':
      return <div className="flex justify-center"><GridSvg grid={visual.grid} boxSize={96} /></div>;

    case 'b_overlay':
      return (
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <div className="flex flex-col items-center gap-1">
            <span className="text-xs font-black bg-sky-600 text-white px-2 py-0.5 rounded-full">1</span>
            <GridSvg grid={visual.a} boxSize={96} />
          </div>
          <span className="text-3xl font-black text-slate-600">+</span>
          <div className="flex flex-col items-center gap-1">
            <span className="text-xs font-black bg-sky-600 text-white px-2 py-0.5 rounded-full">2</span>
            <GridSvg grid={visual.b} boxSize={96} />
          </div>
          <span className="text-3xl font-black text-slate-600">=</span>
          <div className="w-24 h-24 rounded-xl border-3 border-dashed border-rose-400 flex items-center justify-center text-4xl font-black text-rose-500">?</div>
        </div>
      );

    case 'b_xor':
      return (
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <div className="flex flex-col items-center gap-1">
            <span className="text-xs font-black bg-violet-600 text-white px-2 py-0.5 rounded-full">1</span>
            <GridSvg grid={visual.a} boxSize={96} />
          </div>
          <span className="text-3xl font-black text-violet-700" title="Ortak kareler silinir">⊖</span>
          <div className="flex flex-col items-center gap-1">
            <span className="text-xs font-black bg-violet-600 text-white px-2 py-0.5 rounded-full">2</span>
            <GridSvg grid={visual.b} boxSize={96} />
          </div>
          <span className="text-3xl font-black text-slate-600">=</span>
          <div className="w-24 h-24 rounded-xl border-3 border-dashed border-rose-400 flex items-center justify-center text-4xl font-black text-rose-500">?</div>
        </div>
      );

    case 'b_analogy':
      return (
        <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
          <div className="flex items-center gap-2 bg-sky-50 border-2 border-sky-200 rounded-2xl p-2.5">
            <GridSvg grid={visual.a} boxSize={84} />
            <span className="text-2xl font-black text-sky-600">→</span>
            <GridSvg grid={visual.b} boxSize={84} />
          </div>
          <span className="text-2xl font-black text-slate-400">::</span>
          <div className="flex items-center gap-2 bg-rose-50 border-2 border-rose-200 rounded-2xl p-2.5">
            <GridSvg grid={visual.c} boxSize={84} />
            <span className="text-2xl font-black text-rose-500">→</span>
            <div className="w-[84px] h-[84px] rounded-xl border-2 border-dashed border-rose-400 bg-white flex items-center justify-center text-4xl font-black text-rose-500">
              ?
            </div>
          </div>
        </div>
      );

    case 'b_mirror':
      return (
        <div className="flex items-center justify-center gap-4">
          <GridSvg grid={visual.grid} boxSize={96} />
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-black text-sky-600">AYNA</span>
            <div className="w-1 h-24 border-r-4 border-dashed border-sky-400" />
          </div>
          <div className="w-24 h-24 rounded-xl border-3 border-dashed border-rose-400 flex items-center justify-center text-4xl font-black text-rose-500">?</div>
        </div>
      );

    case 'b_rotate':
      return (
        <div className="flex items-center justify-center gap-4">
          <GridSvg grid={visual.grid} boxSize={96} />
          <div className="flex flex-col items-center text-amber-600 font-black text-center">
            <span className="text-3xl">{visual.ccw ? '↺' : '↻'}</span>
            <span className="text-sm">{visual.deg}°</span>
            {visual.ccw && <span className="text-[10px] text-rose-600">Ters Yön</span>}
          </div>
          <div className="w-24 h-24 rounded-xl border-3 border-dashed border-rose-400 flex items-center justify-center text-4xl font-black text-rose-500">?</div>
        </div>
      );

    case 'b_matrix': {
      // Single cell preview (used inside choice buttons)
      if (visual.rows.length === 1 && visual.rows[0].length === 1) {
        const cell = visual.rows[0][0];
        return <div className="flex justify-center"><ShapeIcon shape={cell.shape} color={cell.color} size={46} /></div>;
      }
      return (
        <div className="inline-grid grid-cols-3 gap-1 bg-slate-200 p-2 rounded-2xl mx-auto">
          {visual.rows.flatMap((row, r) =>
            row.map((cell, c) => (
              <div key={`${r}-${c}`} className="w-16 h-16 bg-white rounded-xl flex items-center justify-center">
                {r === 2 && c === 2 ? (
                  <span className="text-3xl font-black text-rose-500">?</span>
                ) : (
                  <ShapeIcon shape={cell.shape} color={cell.color} size={40} />
                )}
              </div>
            )),
          )}
        </div>
      );
    }

    case 'b_cubes':
      return <IsoCubes cols={visual.cols} />;

    case 'b_shapes':
      if (visual.shape === 'tri') {
        const w = 180, h = 130;
        return (
          <svg viewBox={`0 0 ${w} ${h}`} className="w-48 h-36 mx-auto">
            <polygon points={`${w / 2},10 ${w - 12},${h - 10} 12,${h - 10}`} fill="#fef9c3" stroke="#334155" strokeWidth="3" strokeLinejoin="round" />
            {Array.from({ length: visual.parts - 1 }).map((_, i) => {
              const x = 12 + ((w - 24) * (i + 1)) / visual.parts;
              return <line key={i} x1={w / 2} y1={10} x2={x} y2={h - 10} stroke="#334155" strokeWidth="2.5" />;
            })}
          </svg>
        );
      }
      return (
        <svg viewBox="0 0 210 80" className="w-52 h-20 mx-auto">
          <rect x="10" y="10" width="190" height="60" fill="#fef9c3" stroke="#334155" strokeWidth="3" />
          {Array.from({ length: visual.parts - 1 }).map((_, i) => {
            const x = 10 + (190 * (i + 1)) / visual.parts;
            return <line key={i} x1={x} y1={10} x2={x} y2={70} stroke="#334155" strokeWidth="2.5" />;
          })}
        </svg>
      );

    case 'b_words':
      return (
        <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-4 font-mono text-lg md:text-xl font-black tracking-widest text-slate-800 text-center space-y-1">
          {visual.lines.map((l, i) => <div key={i}>{l}</div>)}
        </div>
      );

    case 'b_cipher':
      return (
        <div className="max-w-xs mx-auto space-y-2 text-lg font-black">
          <div className="flex justify-between items-center bg-sky-100 border-2 border-sky-300 rounded-2xl px-5 py-2.5">
            <span className="text-sky-900">{visual.sampleWord}</span>
            <span className="text-sky-700">{visual.sampleCode}</span>
          </div>
          <div className="flex justify-between items-center bg-rose-100 border-2 border-rose-300 rounded-2xl px-5 py-2.5">
            <span className="text-rose-900">{visual.targetWord}</span>
            <span className="text-rose-600">?</span>
          </div>
        </div>
      );

    case 'b_hidden_code':
      return <HiddenCodeSvg code={visual.code} seed={visual.seed} />;

    case 'b_shape_fig':
      return <ShapeFigBox fig={visual.fig} boxSize={84} />;

    case 'b_shape_analogy':
      return (
        <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
          <div className="flex items-center gap-2 bg-sky-50 border-2 border-sky-200 rounded-2xl p-2.5">
            <ShapeFigBox fig={visual.a} boxSize={82} />
            <span className="text-2xl font-black text-amber-500">→</span>
            <ShapeFigBox fig={visual.b} boxSize={82} />
          </div>
          <span className="text-2xl font-black text-slate-400">::</span>
          <div className="flex items-center gap-2 bg-rose-50 border-2 border-rose-200 rounded-2xl p-2.5">
            <ShapeFigBox fig={visual.c} boxSize={82} />
            <span className="text-2xl font-black text-amber-500">→</span>
            <div className="w-[82px] h-[82px] rounded-xl border-2 border-dashed border-rose-400 bg-white flex items-center justify-center text-4xl font-black text-rose-500">
              ?
            </div>
          </div>
        </div>
      );

    case 'b_seq_boxes':
      return (
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {visual.nums.map((n, i) => (
            <div
              key={i}
              className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-sky-50 border-3 border-sky-400 flex items-center justify-center text-2xl font-black text-slate-800 shadow-sm"
            >
              {n}
            </div>
          ))}
          <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-rose-50 border-3 border-dashed border-rose-400 flex items-center justify-center text-3xl font-black text-rose-500">
            ?
          </div>
        </div>
      );

    case 'b_cross_table': {
      const colCount = visual.colItems.length;
      const clueSet = new Set(visual.clues.map((cl) => `${cl.r}:${cl.c}`));
      return (
        <div
          className="inline-grid gap-1 bg-violet-100 p-2 rounded-2xl mx-auto border-2 border-violet-200"
          style={{ gridTemplateColumns: `repeat(${colCount + 1}, 54px)` }}
        >
          <div className="w-[54px] h-[54px]" />
          {visual.colItems.map((ci, cIdx) => (
            <div key={`h${cIdx}`} className="w-[54px] h-[54px] rounded-xl bg-violet-200/80 flex items-center justify-center">
              <ShapeIcon shape={ci.shape ?? 'circle'} color={ci.color} size={30} />
            </div>
          ))}
          {visual.rowShapes.map((rs, rIdx) => (
            <div key={`r${rIdx}`} className="contents">
              <div className="w-[54px] h-[54px] rounded-xl bg-violet-200/80 flex items-center justify-center">
                <ShapeIcon shape={rs} color="#cbd5e1" size={30} />
              </div>
              {visual.colItems.map((ci, cIdx) => {
                const isTarget = visual.target.r === rIdx && visual.target.c === cIdx;
                const isClue = clueSet.has(`${rIdx}:${cIdx}`);
                return (
                  <div
                    key={`c${rIdx}_${cIdx}`}
                    className={`w-[54px] h-[54px] rounded-xl flex items-center justify-center ${
                      isTarget ? 'bg-rose-50 border-2 border-dashed border-rose-400' : 'bg-white'
                    }`}
                  >
                    {isTarget ? (
                      <span className="text-2xl font-black text-rose-500">?</span>
                    ) : isClue ? (
                      visual.variant === 'color' ? (
                        <ShapeIcon shape={rs} color={ci.color} size={32} />
                      ) : (
                        <NestedShapeIcon outer={rs} inner={ci.shape ?? 'circle'} innerColor={ci.color} size={40} />
                      )
                    ) : null}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      );
    }

    case 'b_solid_icon':
      return <ShapeIcon shape={visual.shape} color={visual.color} size={48} />;

    case 'b_nest_icon':
      return <NestedShapeIcon outer={visual.outer} inner={visual.inner} innerColor={visual.innerColor} size={56} />;

    case 'b_count_tiles':
      return (
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-2 bg-amber-50 border-2 border-amber-300 rounded-2xl px-4 py-2">
            <span className="text-sm font-black text-amber-900">Örnek:</span>
            <MiniTileSvg tile={visual.sample} size={42} />
          </div>
          <div className="inline-flex flex-col gap-1.5 bg-slate-100 p-3 rounded-2xl border-2 border-slate-200">
            {visual.grid.map((row, rIdx) => (
              <div key={rIdx} className="flex gap-1.5">
                {row.map((tile, cIdx) => (
                  <MiniTileSvg key={cIdx} tile={tile} size={36} />
                ))}
              </div>
            ))}
          </div>
        </div>
      );

    case 'b_arrow_seq':
      return (
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {visual.items.map((st, i) => (
            <ArrowBoxSvg key={i} state={st} boxSize={70} />
          ))}
          <div className="w-[70px] h-[70px] rounded-xl border-2 border-dashed border-rose-400 bg-rose-50 flex items-center justify-center text-3xl font-black text-rose-500">
            ?
          </div>
        </div>
      );

    case 'b_arrow_box':
      return <ArrowBoxSvg state={visual.state} boxSize={74} />;

    case 'b_tri_grid':
      return (
        <div className="flex justify-center">
          <TriGridSvg grid={visual.grid} boxSize={visual.boxSize ?? 114} />
        </div>
      );

    case 'b_strips':
      return <ScrambledStripsSvg label={visual.label} order={visual.order} />;

    case 'b_mirror_dir': {
      const qBox = (
        <div className="w-24 h-24 rounded-xl border-3 border-dashed border-rose-400 flex items-center justify-center text-4xl font-black text-rose-500">
          ?
        </div>
      );
      if (visual.dir === 'right' || visual.dir === 'left') {
        const line = (
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-black text-sky-600">AYNA</span>
            <div className="w-1 h-24 border-r-4 border-dashed border-sky-400" />
          </div>
        );
        return (
          <div className="flex items-center justify-center gap-4">
            {visual.dir === 'right' ? <GridSvg grid={visual.grid} boxSize={96} /> : qBox}
            {line}
            {visual.dir === 'right' ? qBox : <GridSvg grid={visual.grid} boxSize={96} />}
          </div>
        );
      }
      const hLine = (
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-[10px] font-black text-sky-600">{visual.dir === 'bottom' ? 'GÖL / SU' : 'AYNA'}</span>
          <div className="w-28 border-b-4 border-dashed border-sky-400" />
        </div>
      );
      return (
        <div className="flex flex-col items-center gap-2">
          {visual.dir === 'bottom' ? <GridSvg grid={visual.grid} boxSize={92} /> : qBox}
          {hLine}
          {visual.dir === 'bottom' ? qBox : <GridSvg grid={visual.grid} boxSize={92} />}
        </div>
      );
    }

    case 'b_grid_negative':
      return (
        <div className="flex items-center justify-center gap-4">
          <GridSvg grid={visual.grid} boxSize={108} />
          <div className="flex flex-col items-center text-violet-600 font-black">
            <span className="text-2xl">⇄</span>
            <span className="text-[10px]">NEGATİF</span>
          </div>
          <div className="w-24 h-24 rounded-xl border-3 border-dashed border-rose-400 flex items-center justify-center text-4xl font-black text-rose-500">?</div>
        </div>
      );

    case 'b_paper_punch': {
      const size = 128;
      const cell = size / 4;
      const foldV = visual.fold === 'v' || visual.fold === 'vh';
      const foldH = visual.fold === 'h' || visual.fold === 'vh';
      return (
        <div className="flex flex-col items-center gap-2">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rounded-xl border-2 border-slate-700 bg-white">
            {/* Shaded folded region */}
            <rect
              x={foldV ? size / 2 : 0}
              y={foldH ? size / 2 : 0}
              width={foldV ? size / 2 : size}
              height={foldH ? size / 2 : size}
              fill="#e0f2fe"
            />
            {/* Grid guide */}
            {[1, 2, 3].map((k) => (
              <g key={k}>
                <line x1={k * cell} y1={0} x2={k * cell} y2={size} stroke="#cbd5e1" strokeWidth="1" />
                <line x1={0} y1={k * cell} x2={size} y2={k * cell} stroke="#cbd5e1" strokeWidth="1" />
              </g>
            ))}
            {/* Fold lines */}
            {foldV && <line x1={size / 2} y1={0} x2={size / 2} y2={size} stroke="#0284c7" strokeWidth="3" strokeDasharray="6 4" />}
            {foldH && <line x1={0} y1={size / 2} x2={size} y2={size / 2} stroke="#0284c7" strokeWidth="3" strokeDasharray="6 4" />}
            {/* Punched holes */}
            {visual.holes.map(([r, c], i) => (
              <circle
                key={i}
                cx={c * cell + cell / 2}
                cy={r * cell + cell / 2}
                r={cell * 0.28}
                fill="#0f172a"
              />
            ))}
          </svg>
          <span className="text-[11px] font-black text-sky-700">
            {visual.fold === 'vh' ? '2 kez katlandı (4 kat)' : '1 kez katlandı (2 kat)'}
          </span>
        </div>
      );
    }

    case 'b_top_view':
      return (
        <div className="flex flex-col items-center gap-1">
          <IsoCubes cols={visual.cols} />
          <span className="text-[11px] font-black text-sky-700">⬇ Üstten görünüm nasıl olur?</span>
        </div>
      );

    case 'b_shadow': {
      const sh = Boolean(visual.shadow);
      const fl = visual.flaw ?? 'none';
      const dark = '#0f172a';
      const size = sh ? 76 : 124;
      const stroke = sh ? dark : '#1e293b';
      const strokeW = sh ? 1.5 : 2.5;
      const flipX = fl === 'mirror' ? 'translate(100,0) scale(-1,1)' : undefined;

      return (
        <svg width={size} height={size} viewBox="0 0 100 100" className="mx-auto">
          <g transform={flipX}>
            {visual.figure === 'rocket' && (
              <g stroke={stroke} strokeWidth={strokeW} strokeLinejoin="round">
                {/* Nose cone: top flaw makes it flat square */}
                {fl === 'top' ? (
                  <rect x="36" y="10" width="28" height="22" fill={sh ? dark : '#facc15'} />
                ) : (
                  <polygon points="50,6 36,32 64,32" fill={sh ? dark : '#facc15'} />
                )}
                {/* Body */}
                <rect x="36" y="32" width="28" height="40" fill={sh ? dark : '#3b82f6'} />
                {/* Window */}
                {!sh && <circle cx="50" cy="46" r="8" fill="#bae6fd" stroke="#1e293b" strokeWidth="2.2" />}
                {/* Left wing (omitted when mirror flaw; right omitted when fin flaw) */}
                {fl !== 'mirror' && (
                  <polygon points="36,52 16,74 36,70" fill={sh ? dark : '#ef4444'} />
                )}
                {fl !== 'fin' && (
                  <polygon points="64,52 84,74 64,70" fill={sh ? dark : '#ef4444'} />
                )}
                {/* Exhaust flame: flag flaw makes wide 3-prong flame */}
                {fl === 'flag' ? (
                  <polygon points="34,72 28,94 42,84 50,96 58,84 72,94 66,72" fill={sh ? dark : '#f97316'} />
                ) : (
                  <polygon points="43,72 50,94 57,72" fill={sh ? dark : '#f97316'} />
                )}
              </g>
            )}

            {visual.figure === 'castle' && (
              <g stroke={stroke} strokeWidth={strokeW} strokeLinejoin="round">
                {/* Left tall tower */}
                <rect x="14" y="34" width="22" height="54" fill={sh ? dark : '#14b8a6'} />
                <polygon points="12,34 25,14 38,34" fill={sh ? dark : '#f97316'} />
                {!sh && <rect x="21" y="42" width="8" height="10" fill="#e0f2fe" stroke="#1e293b" strokeWidth="2" />}
                {/* Flagpole + flag (flipped left on flag flaw) */}
                <line x1="25" y1="14" x2="25" y2="3" stroke={stroke} strokeWidth="2.5" />
                {fl === 'flag' ? (
                  <polygon points="25,3 8,7 25,11" fill={sh ? dark : '#ef4444'} />
                ) : (
                  <polygon points="25,3 42,7 25,11" fill={sh ? dark : '#ef4444'} />
                )}
                {/* Center wall */}
                <path
                  d={
                    fl === 'fin'
                      ? 'M36,54 H44 V46 H50 V54 H58 V46 H64 V88 H36 Z'
                      : 'M36,54 H44 V46 H50 V54 H58 V46 H64 V88 H57 V74 A7,7 0 0,0 43,74 V88 H36 Z'
                  }
                  fill={sh ? dark : '#facc15'}
                />
                {/* Right tower (pointed roof when top flaw) */}
                <rect x="64" y="42" width="22" height="46" fill={sh ? dark : '#8b5cf6'} />
                {fl === 'top' ? (
                  <polygon points="62,42 75,24 88,42" fill={sh ? dark : '#ec4899'} />
                ) : (
                  <path d="M64,42 V36 H70 V42 H76 V36 H82 V42 H86 V44 H64 Z" fill={sh ? dark : '#8b5cf6'} />
                )}
              </g>
            )}

            {visual.figure === 'robot' && (
              <g stroke={stroke} strokeWidth={strokeW} strokeLinejoin="round">
                {/* Angled antenna (left on top flaw, right normally) */}
                {fl === 'top' ? (
                  <>
                    <line x1="50" y1="22" x2="36" y2="9" stroke={stroke} strokeWidth="3" />
                    <circle cx="35" cy="8" r="4" fill={sh ? dark : '#facc15'} />
                  </>
                ) : (
                  <>
                    <line x1="50" y1="22" x2="64" y2="9" stroke={stroke} strokeWidth="3" />
                    <circle cx="65" cy="8" r="4" fill={sh ? dark : '#facc15'} />
                  </>
                )}
                {/* Head + right ear knob */}
                <rect x="33" y="22" width="34" height="22" rx="5" fill={sh ? dark : '#3b82f6'} />
                <rect x="67" y="28" width="6" height="10" rx="2" fill={sh ? dark : '#ef4444'} />
                {!sh && (
                  <>
                    <circle cx="43" cy="31" r="4" fill="#ffffff" />
                    <rect x="53" y="27" width="8" height="8" fill="#facc15" />
                  </>
                )}
                {/* Torso */}
                <rect x="31" y="46" width="38" height="30" rx="4" fill={sh ? dark : '#10b981'} />
                {/* Arms */}
                {fl === 'flag' ? (
                  <>
                    <path d="M31,52 L16,72" stroke={stroke} strokeWidth="6" strokeLinecap="round" />
                    <circle cx="15" cy="74" r="5" fill={sh ? dark : '#ef4444'} />
                  </>
                ) : (
                  <>
                    <path d="M31,52 L15,36" stroke={stroke} strokeWidth="6" strokeLinecap="round" />
                    <circle cx="13" cy="34" r="5" fill={sh ? dark : '#ef4444'} />
                  </>
                )}
                {fl === 'fin' ? (
                  <>
                    <path d="M69,52 L85,36" stroke={stroke} strokeWidth="6" strokeLinecap="round" />
                    <circle cx="87" cy="34" r="5" fill={sh ? dark : '#ef4444'} />
                  </>
                ) : (
                  <>
                    <path d="M69,52 L84,72" stroke={stroke} strokeWidth="6" strokeLinecap="round" />
                    <circle cx="85" cy="74" r="5" fill={sh ? dark : '#ef4444'} />
                  </>
                )}
                {/* Legs */}
                <rect x="36" y="76" width="9" height="16" rx="2" fill={sh ? dark : '#facc15'} />
                <rect x="55" y="76" width="9" height="16" rx="2" fill={sh ? dark : '#8b5cf6'} />
              </g>
            )}

            {visual.figure === 'fish' && (
              <g stroke={stroke} strokeWidth={strokeW} strokeLinejoin="round">
                {/* Dorsal fin */}
                {fl !== 'top' && (
                  <polygon
                    points={fl === 'flag' ? '34,34 46,12 54,28 62,14 68,34' : '36,34 48,14 62,34'}
                    fill={sh ? dark : '#facc15'}
                  />
                )}
                {/* Bottom fin */}
                {fl !== 'fin' && <polygon points="44,68 54,84 62,68" fill={sh ? dark : '#ef4444'} />}
                {/* Tail */}
                <polygon
                  points={fl === 'flag' ? '72,50 92,34 92,66' : '70,50 92,32 86,50 92,68'}
                  fill={sh ? dark : '#8b5cf6'}
                />
                {/* Body */}
                <ellipse cx="44" cy="50" rx="30" ry="20" fill={sh ? dark : '#14b8a6'} />
                {!sh && <circle cx="26" cy="46" r="4" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />}
                {!sh && <circle cx="25" cy="46" r="2" fill="#0f172a" stroke="none" />}
              </g>
            )}

            {visual.figure === 'boat' && (
              <g stroke={stroke} strokeWidth={strokeW} strokeLinejoin="round">
                {/* Mast */}
                <line x1="50" y1="14" x2="50" y2="68" stroke={stroke} strokeWidth="3.5" />
                {/* Flag (omitted on fin, flipped left on flag) */}
                {fl !== 'fin' && (
                  <polygon
                    points={fl === 'flag' ? '50,14 32,20 50,26' : '50,14 68,20 50,26'}
                    fill={sh ? dark : '#ef4444'}
                  />
                )}
                {/* Left sail */}
                <polygon points="48,26 18,64 48,64" fill={sh ? dark : '#facc15'} />
                {/* Extra right sail on top flaw */}
                {fl === 'top' && <polygon points="52,32 80,64 52,64" fill={sh ? dark : '#38bdf8'} />}
                {/* Cabin bump on right deck */}
                <rect x="58" y="58" width="16" height="10" rx="2" fill={sh ? dark : '#f97316'} />
                {/* Hull */}
                <polygon points="10,68 90,68 78,86 22,86" fill={sh ? dark : '#8b5cf6'} />
              </g>
            )}
          </g>
        </svg>
      );
    }

    case 'b_square_grid': {
      const cell = 52;
      const w = visual.cols * cell + 8;
      const h = visual.rows * cell + 8;
      return (
        <svg viewBox={`0 0 ${w} ${h}`} className="mx-auto max-w-xs w-full">
          <rect x="4" y="4" width={visual.cols * cell} height={visual.rows * cell} fill="#fef9c3" stroke="#1e293b" strokeWidth="3" />
          {Array.from({ length: visual.rows - 1 }).map((_, r) => (
            <line key={`hr${r}`} x1="4" y1={4 + (r + 1) * cell} x2={4 + visual.cols * cell} y2={4 + (r + 1) * cell} stroke="#1e293b" strokeWidth="2.5" />
          ))}
          {Array.from({ length: visual.cols - 1 }).map((_, c) => (
            <line key={`vc${c}`} x1={4 + (c + 1) * cell} y1="4" x2={4 + (c + 1) * cell} y2={4 + visual.rows * cell} stroke="#1e293b" strokeWidth="2.5" />
          ))}
        </svg>
      );
    }

    default:
      return null;
  }
}
