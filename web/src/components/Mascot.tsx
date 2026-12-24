import { mediaUrl } from '../lib/api.ts';

export type MascotPose = 'happy' | 'cheer' | 'thinking' | 'encourage';

interface Props {
  pose?: MascotPose;
  message?: string;
  size?: number;
  className?: string;
}

export function Mascot({ pose = 'happy', message, size = 84, className = '' }: Props) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div
        className="shrink-0 rounded-full overflow-hidden border-4 border-white shadow-md bg-white animate-float"
        style={{ width: size, height: size }}
      >
        <img
          src={mediaUrl(`seed/mascot/${pose}.jpg`)}
          alt="Bilge"
          className="w-full h-full object-cover"
        />
      </div>
      {message && (
        <div className="relative bg-white/95 border-2 border-sky-200 rounded-2xl px-4 py-2.5 shadow-sm text-sm md:text-base font-bold text-slate-700 max-w-md">
          {message}
        </div>
      )}
    </div>
  );
}
