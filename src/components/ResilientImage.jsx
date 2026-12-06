import { useState } from 'react';
import { Wrench } from 'lucide-react';

export function ResilientImage({ src, alt, className = '', fallbackLabel = 'Sahulat' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#059669] via-[#064E3B] to-[#022C22] text-white/90 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Wrench className="h-8 w-8 text-emerald-200 mb-2 opacity-90" />
        <span className="text-xs font-medium tracking-wide">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
