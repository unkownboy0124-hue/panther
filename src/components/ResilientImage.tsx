import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  priority?: boolean;
  onClick?: () => void;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'MILANIST',
  priority = false,
  onClick,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        onClick={onClick}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#D90416] via-[#6B020B] to-[#050505] text-white p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="font-display text-3xl font-extrabold tracking-tight uppercase">
          {fallbackLabel}
        </span>
        <span className="mt-2 text-xs text-white/75 max-w-xs">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      onClick={onClick}
      className={className}
    />
  );
}
