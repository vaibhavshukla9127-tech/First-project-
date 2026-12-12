import { useState } from 'react';
import { Activity } from 'lucide-react';

interface MediaVisualProps {
  src?: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

export function MediaVisual({ src, alt, fallbackTitle, className = '' }: MediaVisualProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0f172e] via-[#131e3d] to-[#1a1638] text-slate-300 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'radial-gradient(circle at 22% 24%, rgba(59, 130, 246, 0.25), transparent 55%), radial-gradient(circle at 78% 76%, rgba(139, 92, 246, 0.22), transparent 55%)',
          }}
        />
        <Activity className="relative z-10 h-8 w-8 text-blue-400" aria-hidden="true" />
        <span className="relative z-10 mt-2 px-4 text-center text-sm font-medium text-slate-200">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#0b1124] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060811]/70 via-transparent to-transparent"
        aria-hidden="true"
      />
    </div>
  );
}
