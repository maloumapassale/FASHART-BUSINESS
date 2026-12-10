import { ReactNode } from 'react';

interface FloralCornerProps {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  className?: string;
}

export function FloralCorner({ position, className = '' }: FloralCornerProps) {
  const transformClass =
    position === 'top-left'
      ? ''
      : position === 'top-right'
        ? '-scale-x-100'
        : position === 'bottom-left'
          ? '-scale-y-100'
          : '-scale-x-100 -scale-y-100';

  const posClass =
    position === 'top-left'
      ? 'top-1.5 left-1.5'
      : position === 'top-right'
        ? 'top-1.5 right-1.5'
        : position === 'bottom-left'
          ? 'bottom-1.5 left-1.5'
          : 'bottom-1.5 right-1.5';

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute w-7 h-7 z-30 ${posClass} ${transformClass} ${className}`}
    >
      <path
        d="M4 34C4 17 17 4 34 4"
        stroke="#60A5FA"
        strokeOpacity="0.6"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M14 14C10 11 10 6 14 5C17 7 17 11 14 14Z"
        stroke="#60A5FA"
        strokeOpacity="0.65"
        strokeWidth="1.15"
        fill="#1D4ED8"
        fillOpacity="0.35"
      />
      <path
        d="M7 22C3 20 3 16 7 15C10 17 10 20 7 22Z"
        stroke="#60A5FA"
        strokeOpacity="0.55"
        strokeWidth="1.15"
        fill="#1D4ED8"
        fillOpacity="0.3"
      />
      <circle cx="8" cy="8" r="2.1" fill="#FB7185" fillOpacity="0.95" />
      <circle cx="8" cy="4.2" r="1.6" stroke="#FDA4AF" strokeOpacity="0.85" strokeWidth="1" fill="#881337" fillOpacity="0.6" />
      <circle cx="8" cy="11.8" r="1.6" stroke="#FDA4AF" strokeOpacity="0.85" strokeWidth="1" fill="#881337" fillOpacity="0.6" />
      <circle cx="4.2" cy="8" r="1.6" stroke="#FDA4AF" strokeOpacity="0.85" strokeWidth="1" fill="#881337" fillOpacity="0.6" />
      <circle cx="11.8" cy="8" r="1.6" stroke="#FDA4AF" strokeOpacity="0.85" strokeWidth="1" fill="#881337" fillOpacity="0.6" />
    </svg>
  );
}

export function IlluminatedFiligreeCorner({
  position,
  className = '',
}: {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  className?: string;
}) {
  const flip =
    position === 'top-left'
      ? ''
      : position === 'top-right'
        ? '-scale-x-100'
        : position === 'bottom-left'
          ? '-scale-y-100'
          : '-scale-x-100 -scale-y-100';

  const anchor =
    position === 'top-left'
      ? 'top-2 left-2'
      : position === 'top-right'
        ? 'top-2 right-2'
        : position === 'bottom-left'
          ? 'bottom-2 left-2'
          : 'bottom-2 right-2';

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute w-16 h-16 sm:w-24 sm:h-24 z-30 ${anchor} ${flip} drop-shadow-[0_0_12px_rgba(251,191,36,0.8)] ${className}`}
    >
      <defs>
        <linearGradient id={`goldFiligree_${position}`} x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#FB7185" />
        </linearGradient>
      </defs>
      {/* Outer luminous scroll */}
      <path
        d="M8 110 C8 54, 54 8, 110 8"
        stroke={`url(#goldFiligree_${position})`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M15 92 C16 48, 48 16, 92 15"
        stroke="#FDE68A"
        strokeOpacity="0.7"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Baroque spiral filigree flourishes */}
      <path
        d="M18 60 C6 54, 10 38, 22 40 C30 42, 30 52, 22 52 C17 52, 17 46, 21 46"
        stroke={`url(#goldFiligree_${position})`}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M60 18 C54 6, 38 10, 40 22 C42 30, 52 30, 52 22 C52 17, 46 17, 46 21"
        stroke={`url(#goldFiligree_${position})`}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M12 12 C28 12, 34 22, 26 30 C20 36, 12 28, 18 22"
        stroke="#FDE047"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Corner Jewel Medallion */}
      <circle cx="13" cy="13" r="4.2" fill="#2563EB" stroke="#FDE047" strokeWidth="1.4" />
      <circle cx="13" cy="13" r="1.6" fill="#FFFFFF" />
      <circle cx="34" cy="13" r="2" fill="#FDE047" />
      <circle cx="13" cy="34" r="2" fill="#FB7185" />
    </svg>
  );
}

export function IlluminatedFiligreeFrame({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none fixed inset-2 sm:inset-3 z-20 ${className}`}>
      {/* Radiant inner & outer golden frame */}
      <div className="absolute inset-0 rounded-[28px] border border-amber-300/60 shadow-[0_0_28px_rgba(251,191,36,0.35),inset_0_0_32px_rgba(251,191,36,0.18)]" />
      <div className="absolute inset-[5px] rounded-[24px] border border-amber-200/35" />
      <IlluminatedFiligreeCorner position="top-left" />
      <IlluminatedFiligreeCorner position="top-right" />
      <IlluminatedFiligreeCorner position="bottom-left" />
      <IlluminatedFiligreeCorner position="bottom-right" />
    </div>
  );
}

interface FloralFrameProps {
  children: ReactNode;
  className?: string;
}

export function FloralFrame({ children, className = '' }: FloralFrameProps) {
  return (
    <div
      className={`relative bg-[#071436] border border-blue-400/30 ring-1 ring-inset ring-rose-400/35 rounded-2xl shadow-2xl shadow-blue-950/60 ${className}`}
    >
      <FloralCorner position="top-left" />
      <FloralCorner position="top-right" />
      <FloralCorner position="bottom-left" />
      <FloralCorner position="bottom-right" />
      {children}
    </div>
  );
}

export function FloralDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-blue-400/45 to-rose-400/60" />
      <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 shrink-0">
        <circle cx="12" cy="12" r="2.3" fill="#FB7185" fillOpacity="0.95" />
        <circle cx="12" cy="6.5" r="2.1" stroke="#60A5FA" strokeOpacity="0.7" strokeWidth="1.2" fill="#4C0519" fillOpacity="0.65" />
        <circle cx="12" cy="17.5" r="2.1" stroke="#60A5FA" strokeOpacity="0.7" strokeWidth="1.2" fill="#4C0519" fillOpacity="0.65" />
        <circle cx="6.5" cy="12" r="2.1" stroke="#60A5FA" strokeOpacity="0.7" strokeWidth="1.2" fill="#4C0519" fillOpacity="0.65" />
        <circle cx="17.5" cy="12" r="2.1" stroke="#60A5FA" strokeOpacity="0.7" strokeWidth="1.2" fill="#4C0519" fillOpacity="0.65" />
      </svg>
      <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-blue-400/45 to-rose-400/60" />
    </div>
  );
}
