import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { TopBar } from '../components/TopBar.tsx';
import { playCheer, playClick, playCorrect, playWrong } from '../lib/audio.ts';

type LabTab = 'clock' | 'play' | 'tricks' | 'quiz';
type DemoShape = 'grid3' | 'grid2' | 'arrow' | 'rocket';

interface MiniGrid {
  size: 2 | 3;
  cells: (string | null)[];
  dot: number;
}

const PALETTE = ['#fbbf24', '#38bdf8', '#a855f7', '#34d399', '#fb7185'];

function makeRandomGrid(size: 2 | 3): MiniGrid {
  const len = size * size;
  const cols = [...PALETTE].sort(() => Math.random() - 0.5).slice(0, size === 2 ? 2 : 3);
  const cells: (string | null)[] = Array.from({ length: len }, () =>
    Math.random() < 0.55 ? cols[Math.floor(Math.random() * cols.length)] : null,
  );
  if (cells.every((c) => !c)) cells[0] = cols[0];
  if (cells.every((c) => c)) cells[len - 1] = null;
  // Asymmetric dot so every rotation looks clearly different
  const dot = 0;
  return { size, cells, dot };
}

function rotateCells90(cells: (string | null)[], size: 2 | 3): (string | null)[] {
  const out = new Array<string | null>(size * size).fill(null);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      out[c * size + (size - 1 - r)] = cells[r * size + c];
    }
  }
  return out;
}

function rotateDot90(idx: number, size: 2 | 3): number {
  const r = Math.floor(idx / size);
  const c = idx % size;
  return c * size + (size - 1 - r);
}

function rotateGridCW(g: MiniGrid, deg: number): MiniGrid {
  const steps = (((Math.round(deg / 90) % 4) + 4) % 4);
  let cells = [...g.cells];
  let dot = g.dot;
  for (let i = 0; i < steps; i++) {
    cells = rotateCells90(cells, g.size);
    dot = rotateDot90(dot, g.size);
  }
  return { size: g.size, cells, dot };
}

function gridKey(g: MiniGrid): string {
  return `${g.size}|${g.cells.map((c) => c ?? '_').join(',')}|${g.dot}`;
}

function normDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function GridCard({ grid, size = 128 }: { grid: MiniGrid; size?: number }) {
  const n = grid.size;
  const cell = size / n;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rounded-2xl border-3 border-slate-700 bg-white shadow-sm">
      {grid.cells.map((col, idx) => {
        const r = Math.floor(idx / n);
        const c = idx % n;
        return (
          <g key={idx}>
            <rect x={c * cell} y={r * cell} width={cell} height={cell} fill={col ?? '#ffffff'} stroke="#334155" strokeWidth="2" />
            {grid.dot === idx && (
              <circle
                cx={c * cell + cell / 2}
                cy={r * cell + cell / 2}
                r={cell * 0.22}
                fill="#ef4444"
                stroke="#ffffff"
                strokeWidth="2.5"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function ShapeView({ shape, grid, size = 128 }: { shape: DemoShape; grid: MiniGrid; size?: number }) {
  if (shape === 'grid3' || shape === 'grid2') return <GridCard grid={grid} size={size} />;
  if (shape === 'arrow') {
    return (
      <div
        className="rounded-2xl border-3 border-slate-700 bg-white shadow-sm flex items-center justify-center relative"
        style={{ width: size, height: size }}
      >
        <svg width={size * 0.72} height={size * 0.72} viewBox="0 0 100 100">
          <polygon points="50,6 90,48 64,48 64,92 36,92 36,48 10,48" fill="#22c55e" stroke="#14532d" strokeWidth="5" strokeLinejoin="round" />
          <circle cx="50" cy="28" r="8" fill="#ef4444" stroke="#ffffff" strokeWidth="3" />
        </svg>
      </div>
    );
  }
  return (
    <div
      className="rounded-2xl border-3 border-slate-700 bg-sky-50 shadow-sm flex items-center justify-center select-none"
      style={{ width: size, height: size }}
    >
      <span style={{ fontSize: size * 0.56, transform: 'rotate(-45deg)', display: 'inline-block' }}>🚀</span>
    </div>
  );
}

function ClockFace({ angle }: { angle: number }) {
  const n = normDeg(angle);
  const clockLabel =
    n === 0 ? '12\'yi gösteriyor (Başlangıç)' : n === 90 ? '3\'ü gösteriyor (Çeyrek Tur!)' : n === 180 ? '6\'yı gösteriyor (Yarım Tur!)' : '9\'u gösteriyor (Üç Çeyrek Tur!)';
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-56 h-56 rounded-full bg-white border-8 border-sky-400 shadow-lg flex items-center justify-center">
        {/* Clock numbers */}
        <span className="absolute top-2.5 text-2xl font-black text-sky-700">12</span>
        <span className="absolute right-3.5 text-2xl font-black text-sky-700">3</span>
        <span className="absolute bottom-2.5 text-2xl font-black text-sky-700">6</span>
        <span className="absolute left-3.5 text-2xl font-black text-sky-700">9</span>

        {/* Clockwise curved arrow hint */}
        <svg viewBox="0 0 200 200" className="w-full h-full absolute inset-0 pointer-events-none">
          <path
            d="M 118 28 A 74 74 0 0 1 172 82"
            fill="none"
            stroke="#10b981"
            strokeWidth="4"
            strokeDasharray="6 4"
            strokeLinecap="round"
          />
          <polygon points="174,88 164,77 177,74" fill="#10b981" />
          <path
            d="M 82 28 A 74 74 0 0 0 28 82"
            fill="none"
            stroke="#a855f7"
            strokeWidth="4"
            strokeDasharray="6 4"
            strokeLinecap="round"
          />
          <polygon points="26,88 23,74 36,77" fill="#a855f7" />
        </svg>

        {/* Rotating clock hand */}
        <motion.div
          animate={{ rotate: angle }}
          transition={{ type: 'spring', stiffness: 120, damping: 16 }}
          className="absolute w-3 h-24 origin-bottom"
          style={{ bottom: '50%' }}
        >
          <div className="w-3 h-20 bg-rose-500 rounded-full mx-auto shadow-sm relative">
            <div className="w-5 h-5 bg-amber-400 border-2 border-white rounded-full absolute -top-2 -left-1" />
          </div>
        </motion.div>
        <div className="w-5 h-5 rounded-full bg-slate-800 z-10 border-2 border-white" />
      </div>

      <div className="px-4 py-1.5 rounded-full bg-sky-100 text-sky-900 font-black text-sm">
        {clockLabel}
      </div>
    </div>
  );
}

interface QuizQuestion {
  prompt: string;
  sub: string;
  grid: MiniGrid;
  netDeg: number; // total CW degrees to animate
  steps: number[]; // step-by-step animated rotation deltas
  choices: MiniGrid[];
  answer: number;
  explanation: string;
}

function makeQuizQuestion(): QuizQuestion {
  const shuffledCols = [...PALETTE].sort(() => Math.random() - 0.5);
  const g: MiniGrid = {
    size: 3,
    cells: Array.from({ length: 9 }, (_, i) => (i === 0 ? shuffledCols[0] : Math.random() < 0.5 ? shuffledCols[Math.floor(Math.random() * 3)] : null)),
    dot: 0,
  };
  const patterns: { prompt: string; sub: string; steps: number[]; explanation: string }[] = [
    {
      prompt: 'Şekil saat yönünde 90° döndürülürse hangisi olur?',
      sub: 'Kolay • 1 çeyrek tur sağa (12 → 3)',
      steps: [90],
      explanation: 'Saat yönünde 90° döndürmek = çeyrek tur sağa! Kırmızı nokta sol üstten sağ üste gider.',
    },
    {
      prompt: 'Şekil saat yönünde 180° döndürülürse hangisi olur?',
      sub: 'Kolay • Yarım tur (baş aşağı!)',
      steps: [180],
      explanation: '180° = yarım tur! Kırmızı nokta sol üstten çapraz sağ alta gider.',
    },
    {
      prompt: 'Şekil saat yönünün tersine 90° döndürülürse hangisi olur?',
      sub: 'Orta • 1 çeyrek tur sola (12 → 9)',
      steps: [-90],
      explanation: 'Saat yönünün tersine 90° = çeyrek tur sola! Kırmızı nokta sol üstten sol alta iner.',
    },
    {
      prompt: 'Şekil saat yönünün tersine 270° döndürülürse hangisi olur?',
      sub: 'Zor • İpucu: tersine 270° = saat yönü 90°!',
      steps: [-270],
      explanation: 'Süper kısa yol: saat yönünün tersine 270° ile saat yönünde 90° aynı yere gider!',
    },
    {
      prompt: 'Şekil önce saat yönünde 90°, sonra yine saat yönünde 90° döndürülürse hangisi olur?',
      sub: 'Zor • İki adım: 90° + 90° = 180°',
      steps: [90, 90],
      explanation: 'İki kez sağa 90° = toplam 180° (yarım tur)!',
    },
    {
      prompt: 'Şekil önce saat yönünün tersine 90°, sonra saat yönünde 180° döndürülürse hangisi olur?',
      sub: 'Zor • İki adım: −90° + 180° = +90°',
      steps: [-90, 180],
      explanation: 'Önce sola 90°, sonra sağa 180° → net olarak sağa 90° dönmüş olur!',
    },
  ];
  const p = patterns[Math.floor(Math.random() * patterns.length)];
  const netDeg = p.steps.reduce((a, b) => a + b, 0);
  const correct = rotateGridCW(g, netDeg);

  // Build 4 unique choices (0, 90, 180, 270 rotations of g!)
  const rots = [0, 90, 180, 270].map((d) => rotateGridCW(g, d));
  const unique: MiniGrid[] = [];
  const seen = new Set<string>();
  for (const r of rots) {
    const k = gridKey(r);
    if (!seen.has(k)) {
      seen.add(k);
      unique.push(r);
    }
  }
  while (unique.length < 4) {
    const alt = { ...correct, dot: (correct.dot + unique.length) % 9 };
    unique.push(alt);
  }
  const choices = unique.sort(() => Math.random() - 0.5);
  return {
    prompt: p.prompt,
    sub: p.sub,
    grid: g,
    netDeg,
    steps: p.steps,
    choices,
    answer: choices.findIndex((c) => gridKey(c) === gridKey(correct)),
    explanation: p.explanation,
  };
}

export function RotationLabPage() {
  const [tab, setTab] = useState<LabTab>('clock');

  // Tab 1: Clock
  const [clockAngle, setClockAngle] = useState(0);

  // Tab 2: Interactive Playground
  const [shape, setShape] = useState<DemoShape>('grid3');
  const [playGrid, setPlayGrid] = useState<MiniGrid>(() => makeRandomGrid(3));
  const [playAngle, setPlayAngle] = useState(0);
  const [history, setHistory] = useState<string[]>([]);

  // Tab 3: Magic Tricks
  const [trickIdx, setTrickIdx] = useState(0);
  const [trickA, setTrickA] = useState(0);
  const [trickB, setTrickB] = useState(0);

  // Tab 4: Mini Quiz
  const [quiz, setQuiz] = useState<QuizQuestion>(() => makeQuizQuestion());
  const [picked, setPicked] = useState<number | null>(null);
  const [previewAngle, setPreviewAngle] = useState(0);
  const [streak, setStreak] = useState(0);

  const normalizedPlay = normDeg(playAngle);
  const trickDefs = useMemo(
    () => [
      {
        title: 'Süper İpucu #1: Tersine 270° = Saat yönü 90°',
        desc: 'Sola 3 kez dönmek yerine sağa 1 kez dön! İkisi de aynı yere gider!',
        labelA: '↺ Tersine 270°',
        degA: -270,
        labelB: '↻ Saat yönü 90°',
        degB: 90,
      },
      {
        title: 'Süper İpucu #2: Tersine 180° = Saat yönü 180°',
        desc: 'Yarım tur sağdan da soldan da dönsen her zaman baş aşağı olur!',
        labelA: '↺ Tersine 180°',
        degA: -180,
        labelB: '↻ Saat yönü 180°',
        degB: 180,
      },
      {
        title: 'Süper İpucu #3: Önce ↻90°, sonra ↻90° = ↻180°',
        desc: 'Zor sorularda açıları topla! Sağa (+), sola (−) diye düşün.',
        labelA: '↻90° + ↻90°',
        degA: 180,
        labelB: '↺90° + ↻180° = ↻90°',
        degB: 90,
      },
    ],
    [],
  );
  const curTrick = trickDefs[trickIdx];

  function turnPlay(delta: number, label: string) {
    playClick();
    setPlayAngle((a) => a + delta);
    setHistory((h) => [...h.slice(-4), label]);
  }

  function resetPlay() {
    playClick();
    setPlayAngle(0);
    setHistory([]);
  }

  function watchTrick() {
    playClick();
    setTrickA(0);
    setTrickB(0);
    window.setTimeout(() => {
      setTrickA(curTrick.degA);
      setTrickB(curTrick.degB);
      playCheer();
    }, 80);
  }

  function pickQuizChoice(idx: number) {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === quiz.answer) {
      playCorrect();
      setStreak((s) => s + 1);
      confetti({ particleCount: 55, spread: 70, origin: { y: 0.65 } });
    } else {
      playWrong();
      setStreak(0);
    }
    watchQuizSpin();
  }

  function watchQuizSpin() {
    setPreviewAngle(0);
    let acc = 0;
    quiz.steps.forEach((step, i) => {
      window.setTimeout(() => {
        acc += step;
        setPreviewAngle(acc);
      }, 250 + i * 700);
    });
  }

  function nextQuiz() {
    playClick();
    setQuiz(makeQuizQuestion());
    setPicked(null);
    setPreviewAngle(0);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-violet-50 to-amber-50 flex flex-col">
      <TopBar backTo="/island/bilsem" title="Döndürme Atölyesi" />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 space-y-5">
        <div className="kid-card p-4 bg-gradient-to-r from-violet-100/90 to-sky-100/90 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg md:text-xl font-black text-slate-800">🔄 BİLSEM Döndürme Atölyesi</h2>
            <p className="text-xs md:text-sm font-bold text-slate-600">
              Saat yönü ve saat yönünün tersini dokunarak, döndürerek kolayca öğren!
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-white text-violet-700 font-black text-xs">
            İpucu: Kırmızı noktayı takip et! 🔴
          </span>
        </div>

        {/* Section Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {([
            ['clock', '🕐 1. Saat Yönü'],
            ['play', '🎨 2. Kendin Döndür'],
            ['tricks', '✨ 3. Kısa Yollar'],
            ['quiz', '🎮 4. Mini Oyun'],
          ] as [LabTab, string][]).map(([id, label]) => (
            <button
              key={id}
              onClick={() => { playClick(); setTab(id); }}
              className={`kid-btn py-3 px-2 text-xs md:text-sm ${
                tab === id
                  ? 'bg-violet-600 text-white shadow-[0_4px_0_#5b21b6]'
                  : 'bg-white text-slate-700 hover:bg-violet-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* TAB 1: CLOCK METAPHOR */}
        {tab === 'clock' && (
          <div className="kid-card p-6 space-y-6 text-center">
            <div className="space-y-1">
              <h3 className="text-xl font-black text-slate-800">Saatin Akrebi Gibi Düşün!</h3>
              <p className="text-sm font-bold text-slate-600">
                Sağa doğru (<b>12 → 3 → 6 → 9</b>) dönmek <span className="text-emerald-700">saat yönü</span>, sola doğru dönmek <span className="text-violet-700">saat yönünün tersi</span>dir.
              </p>
            </div>

            <ClockFace angle={clockAngle} />

            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={() => { playClick(); setClockAngle((a) => a - 90); }}
                className="kid-btn px-5 py-3 bg-violet-500 hover:bg-violet-600 text-white shadow-[0_4px_0_#6d28d9]"
              >
                ↺ Saat Yönünün Tersi (−90°)
              </button>
              <button
                onClick={() => { playClick(); setClockAngle(0); }}
                className="kid-btn px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                🔄 12'ye Dön
              </button>
              <button
                onClick={() => { playClick(); setClockAngle((a) => a + 90); }}
                className="kid-btn px-5 py-3 bg-emerald-500 hover:bg-emerald-600 text-white shadow-[0_4px_0_#047857]"
              >
                ↻ Saat Yönü (+90°)
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm font-bold pt-2">
              <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3">
                <div className="text-lg font-black text-sky-700">90° = Çeyrek Tur</div>
                <div className="text-xs text-slate-600">12'den 3'e (sadece 1 tık!)</div>
              </div>
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3">
                <div className="text-lg font-black text-amber-800">180° = Yarım Tur</div>
                <div className="text-xs text-slate-600">12'den 6'ya (tam baş aşağı!)</div>
              </div>
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3">
                <div className="text-lg font-black text-rose-700">270° = 3 Çeyrek</div>
                <div className="text-xs text-slate-600">12'den 9'a (ters yönde 90°!)</div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: INTERACTIVE PLAYGROUND */}
        {tab === 'play' && (
          <div className="kid-card p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {([
                  ['grid3', '3×3 Kare'],
                  ['grid2', '2×2 Kare'],
                  ['arrow', '⬆️ Ok'],
                  ['rocket', '🚀 Roket'],
                ] as [DemoShape, string][]).map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => {
                      playClick();
                      setShape(id);
                      if (id === 'grid2') setPlayGrid(makeRandomGrid(2));
                      if (id === 'grid3') setPlayGrid(makeRandomGrid(3));
                      setPlayAngle(0);
                      setHistory([]);
                    }}
                    className={`kid-btn px-3 py-1.5 text-xs ${shape === id ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-700'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {(shape === 'grid3' || shape === 'grid2') && (
                <button
                  onClick={() => {
                    playClick();
                    setPlayGrid(makeRandomGrid(shape === 'grid2' ? 2 : 3));
                    setPlayAngle(0);
                    setHistory([]);
                  }}
                  className="kid-btn px-3 py-1.5 text-xs bg-amber-100 hover:bg-amber-200 text-amber-900"
                >
                  🔀 Yeni Desen
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 py-3">
              <div className="flex flex-col items-center gap-2">
                <span className="text-xs font-black text-slate-500">Başlangıç (0°)</span>
                <ShapeView shape={shape} grid={playGrid} size={136} />
              </div>
              <div className="text-3xl font-black text-violet-500">→</div>
              <div className="flex flex-col items-center gap-2">
                <span className="text-xs font-black text-violet-700">Dönmüş Hali ({normalizedPlay}°)</span>
                <motion.div
                  animate={{ rotate: playAngle }}
                  transition={{ type: 'spring', stiffness: 120, damping: 16 }}
                >
                  <ShapeView shape={shape} grid={playGrid} size={136} />
                </motion.div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button onClick={() => turnPlay(90, '↻90°')} className="kid-btn py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm">↻ Saat yönü 90°</button>
              <button onClick={() => turnPlay(180, '↻180°')} className="kid-btn py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm">↻ Saat yönü 180°</button>
              <button onClick={() => turnPlay(270, '↻270°')} className="kid-btn py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm">↻ Saat yönü 270°</button>
              <button onClick={() => turnPlay(-90, '↺90°')} className="kid-btn py-2.5 bg-violet-500 hover:bg-violet-600 text-white text-sm">↺ Tersine 90°</button>
              <button onClick={() => turnPlay(-180, '↺180°')} className="kid-btn py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-sm">↺ Tersine 180°</button>
              <button onClick={() => turnPlay(-270, '↺270°')} className="kid-btn py-2.5 bg-violet-700 hover:bg-violet-800 text-white text-sm">↺ Tersine 270°</button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 rounded-2xl p-3 text-xs font-bold text-slate-600">
              <span>
                Adımlar: {history.length === 0 ? 'Henüz çevirmedin!' : `Başlangıç → ${history.join(' → ')} (Toplam: saat yönünde ${normalizedPlay}°)`}
              </span>
              <button onClick={resetPlay} className="kid-btn px-3 py-1 bg-slate-200 text-slate-700 text-xs">🔄 Sıfırla</button>
            </div>
          </div>
        )}

        {/* TAB 3: MAGIC SHORTCUTS */}
        {tab === 'tricks' && (
          <div className="kid-card p-6 space-y-5 text-center">
            <div className="flex flex-wrap justify-center gap-2">
              {trickDefs.map((_, i) => (
                <button
                  key={i}
                  onClick={() => { playClick(); setTrickIdx(i); setTrickA(0); setTrickB(0); }}
                  className={`kid-btn px-4 py-2 text-xs ${trickIdx === i ? 'bg-amber-400 text-amber-950' : 'bg-slate-100 text-slate-700'}`}
                >
                  İpucu #{i + 1}
                </button>
              ))}
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-black text-slate-800">{curTrick.title}</h3>
              <p className="text-sm font-bold text-slate-600">{curTrick.desc}</p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-8 py-3">
              <div className="flex flex-col items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-violet-100 text-violet-800 font-black text-xs">{curTrick.labelA}</span>
                <motion.div animate={{ rotate: trickA }} transition={{ duration: 0.9, ease: 'easeInOut' }}>
                  <ShapeView shape="arrow" grid={playGrid} size={126} />
                </motion.div>
              </div>
              <span className="text-4xl font-black text-emerald-600">=</span>
              <div className="flex flex-col items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-black text-xs">{curTrick.labelB}</span>
                <motion.div animate={{ rotate: trickB }} transition={{ duration: 0.9, ease: 'easeInOut' }}>
                  <ShapeView shape="arrow" grid={playGrid} size={126} />
                </motion.div>
              </div>
            </div>

            <button
              onClick={watchTrick}
              className="kid-btn px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white text-base shadow-[0_4px_0_#047857]"
            >
              ▶ İkisini Birlikte Döndür &amp; İzle!
            </button>
          </div>
        )}

        {/* TAB 4: MINI QUIZ */}
        {tab === 'quiz' && (
          <div className="kid-card p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full bg-violet-100 text-violet-800 text-xs font-black">{quiz.sub}</span>
              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-black">🔥 Seri: {streak}</span>
            </div>

            <h3 className="text-lg md:text-xl font-black text-slate-800 text-center">{quiz.prompt}</h3>

            <div className="flex flex-col items-center gap-2">
              <motion.div
                animate={{ rotate: previewAngle }}
                transition={{ type: 'spring', stiffness: 110, damping: 16 }}
              >
                <GridCard grid={quiz.grid} size={136} />
              </motion.div>
              {picked !== null && (
                <button
                  onClick={watchQuizSpin}
                  className="kid-btn px-4 py-1.5 bg-sky-100 hover:bg-sky-200 text-sky-800 text-xs"
                >
                  ▶ Dönüşü Tekrar İzle
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {quiz.choices.map((ch, idx) => {
                const isPicked = picked === idx;
                const isRight = idx === quiz.answer;
                const style =
                  picked === null
                    ? 'bg-sky-50 border-sky-200 hover:bg-sky-100'
                    : isRight
                      ? 'bg-emerald-100 border-emerald-400 ring-4 ring-emerald-200'
                      : isPicked
                        ? 'bg-rose-100 border-rose-400'
                        : 'bg-slate-50 border-slate-200 opacity-60';
                return (
                  <button
                    key={idx}
                    onClick={() => pickQuizChoice(idx)}
                    className={`rounded-2xl p-3 border-2 flex flex-col items-center gap-1.5 transition cursor-pointer ${style}`}
                  >
                    <span className="text-xs font-black text-slate-500">{String.fromCharCode(65 + idx)})</span>
                    <GridCard grid={ch} size={88} />
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div className={`rounded-2xl p-4 text-center space-y-2 ${picked === quiz.answer ? 'bg-emerald-50 border-2 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-2 border-amber-200 text-amber-900'}`}>
                <div className="font-black text-base">
                  {picked === quiz.answer ? 'Harikasın! Tam doğru! 🎉' : 'Çok yaklaştın! Yukarıdaki dönüşü izle! 👀'}
                </div>
                <div className="text-sm font-bold text-slate-700">{quiz.explanation}</div>
                <button
                  onClick={nextQuiz}
                  className="kid-btn px-5 py-2.5 bg-sky-500 hover:bg-sky-600 text-white text-sm shadow-[0_4px_0_#0369a1]"
                >
                  Sonraki Soru →
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
