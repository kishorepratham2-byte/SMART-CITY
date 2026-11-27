import { useState } from 'react';
import { Cpu } from 'lucide-react';

interface ExhibitionImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ExhibitionImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Exhibition Model Preview',
}: ExhibitionImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-100 border border-slate-200 text-slate-500 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Cpu className="w-8 h-8 mb-2 text-slate-400" strokeWidth={1.5} />
        <p className="text-sm font-medium text-slate-700">{fallbackTitle}</p>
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
