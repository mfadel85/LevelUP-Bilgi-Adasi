import type { BilsemGridData, Visual } from '../../../shared/types.ts';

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

function ShapeIcon({ shape, color, size = 34 }: { shape: string; color: string; size?: number }) {
  const half = size / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {shape === 'circle' && <circle cx={half} cy={half} r={half - 3} fill={color} stroke="#334155" strokeWidth="2.5" />}
      {shape === 'square' && <rect x="4" y="4" width={size - 8} height={size - 8} rx="3" fill={color} stroke="#334155" strokeWidth="2.5" />}
      {shape === 'triangle' && (
        <polygon points={`${half},3 ${size - 3},${size - 4} 3,${size - 4}`} fill={color} stroke="#334155" strokeWidth="2.5" strokeLinejoin="round" />
      )}
      {shape === 'diamond' && (
        <polygon points={`${half},3 ${size - 3},${half} ${half},${size - 3} 3,${half}`} fill={color} stroke="#334155" strokeWidth="2.5" strokeLinejoin="round" />
      )}
      {shape === 'star' && (
        <polygon
          points={`${half},2 ${half + 4},${half - 4} ${size - 2},${half - 4} ${half + 6},${half + 2} ${half + 9},${size - 3} ${half},${half + 6} ${half - 9},${size - 3} ${half - 6},${half + 2} 2,${half - 4} ${half - 4},${half - 4}`}
          fill={color}
          stroke="#334155"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {shape === 'hex' && (
        <polygon
          points={`${half},3 ${size - 4},${half * 0.55} ${size - 4},${half * 1.45} ${half},${size - 3} 4,${half * 1.45} 4,${half * 0.55}`}
          fill={color}
          stroke="#334155"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}
    </svg>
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
          <div className="flex flex-col items-center text-amber-600 font-black">
            <span className="text-3xl">↻</span>
            <span className="text-sm">{visual.deg}°</span>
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

    default:
      return null;
  }
}
