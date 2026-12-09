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
      {/* Delicate curved botanical stem */}
      <path
        d="M4 34C4 17 17 4 34 4"
        stroke="#60A5FA"
        strokeOpacity="0.6"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      {/* Simple elegant leaves */}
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
      {/* Minimal 4-petal rose blossom at the corner */}
      <circle cx="8" cy="8" r="2.1" fill="#FB7185" fillOpacity="0.95" />
      <circle cx="8" cy="4.2" r="1.6" stroke="#FDA4AF" strokeOpacity="0.85" strokeWidth="1" fill="#881337" fillOpacity="0.6" />
      <circle cx="8" cy="11.8" r="1.6" stroke="#FDA4AF" strokeOpacity="0.85" strokeWidth="1" fill="#881337" fillOpacity="0.6" />
      <circle cx="4.2" cy="8" r="1.6" stroke="#FDA4AF" strokeOpacity="0.85" strokeWidth="1" fill="#881337" fillOpacity="0.6" />
      <circle cx="11.8" cy="8" r="1.6" stroke="#FDA4AF" strokeOpacity="0.85" strokeWidth="1" fill="#881337" fillOpacity="0.6" />
    </svg>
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
