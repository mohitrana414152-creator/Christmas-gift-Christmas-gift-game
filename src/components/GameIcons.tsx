export function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 sm:h-7 sm:w-7 drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)]" aria-hidden="true">
      <path
        d="M12 20.5s-7.5-4.7-9.2-9.1C1.4 7.8 3.6 4.2 7.2 4.2c2 0 3.7 1.1 4.8 2.8 1.1-1.7 2.8-2.8 4.8-2.8 3.6 0 5.8 3.6 4.4 7.2-1.7 4.4-9.2 9.1-9.2 9.1z"
        fill={filled ? '#e63946' : 'rgba(15, 29, 58, 0.7)'}
        stroke={filled ? '#ffd1d6' : 'rgba(203, 216, 232, 0.45)'}
        strokeWidth="1.8"
      />
      {filled && <ellipse cx="8.2" cy="8.4" rx="2.1" ry="1.3" transform="rotate(-25 8.2 8.4)" fill="#fff" opacity="0.7" />}
    </svg>
  );
}

export function GiftIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="4" y="9" width="16" height="12" rx="2" fill="#c82333" stroke="#0c1830" strokeWidth="1.5" />
      <rect x="2.5" y="6" width="19" height="4.5" rx="1.2" fill="#e03545" stroke="#0c1830" strokeWidth="1.5" />
      <rect x="10.2" y="6" width="3.6" height="15" fill="#f8cc5c" />
      <rect x="4" y="13.5" width="16" height="3" fill="#f8cc5c" />
      <ellipse cx="9.2" cy="4.8" rx="3.1" ry="2.2" transform="rotate(-20 9.2 4.8)" fill="none" stroke="#f8cc5c" strokeWidth="2" />
      <ellipse cx="14.8" cy="4.8" rx="3.1" ry="2.2" transform="rotate(20 14.8 4.8)" fill="none" stroke="#f8cc5c" strokeWidth="2" />
    </svg>
  );
}

export function CoinIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" fill="#f59e0b" stroke="#78350f" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="7" fill="#fde047" />
      <path d="M12 7.2l1.3 3.2 3.4.3-2.6 2.2.8 3.3L12 14.5l-2.9 1.7.8-3.3-2.6-2.2 3.4-.3z" fill="#d97706" />
    </svg>
  );
}

export function CandyCaneIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M15 20V8a4.5 4.5 0 0 0-9 0" fill="none" stroke="#fff" strokeWidth="4.4" strokeLinecap="round" />
      <path d="M15 20V8a4.5 4.5 0 0 0-9 0" fill="none" stroke="#dc2626" strokeWidth="4.4" strokeDasharray="3.2 3.2" strokeLinecap="butt" />
    </svg>
  );
}

export function StarIcon({ filled, className = 'h-8 w-8' }: { filled: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 2.4l2.9 6.1 6.7.8-4.9 4.6 1.2 6.6L12 17.3l-5.9 3.2 1.2-6.6-4.9-4.6 6.7-.8z"
        fill={filled ? '#fde047' : 'rgba(15, 29, 58, 0.7)'}
        stroke={filled ? '#a16207' : 'rgba(203, 216, 232, 0.35)'}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ShieldIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 2.5L4.5 6v6c0 4.8 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.7 7.5-9.5V6L12 2.5z" fill="#7dd3fc" stroke="#0c4a6e" strokeWidth="1.6" />
    </svg>
  );
}

export function BellIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6z" fill="#fde047" stroke="#854d0e" strokeWidth="1.6" />
      <circle cx="12" cy="18.5" r="2.2" fill="#f59e0b" />
    </svg>
  );
}

export function BoostIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z" fill="#fdba74" stroke="#9a3412" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}
