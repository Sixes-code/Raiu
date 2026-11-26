import { useState } from 'react';
import { Film } from 'lucide-react';

interface FilmImageProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
}

export function FilmImage({ src, alt, title, className = '' }: FilmImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#18181D] via-[#111114] to-[#0B0B0D] text-[#A1A1AA] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Film className="w-8 h-8 text-[#D4AF37]/70 mb-3" aria-hidden="true" />
        <span className="font-display text-lg text-[#F5F4F0] line-clamp-2">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
