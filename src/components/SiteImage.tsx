import { useState } from 'react';
import { Landmark } from 'lucide-react';
import type { HistoricalSite } from '../types';

interface SiteImageProps {
  site: HistoricalSite;
  className?: string;
  alt?: string;
}

export function SiteImage({ site, className = '', alt }: SiteImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#CFC3B2] via-[#B8A894] to-[#8C7560] p-4 text-center text-[#FAF6F0] ${className}`}
        role="img"
        aria-label={alt ?? site.name}
      >
        <Landmark className="h-9 w-9 text-[#F5ECDE]" aria-hidden="true" />
        <p className="font-geez text-base font-bold leading-tight">{site.amharicName}</p>
        <p className="text-xs text-white/80">{site.name}</p>
      </div>
    );
  }

  return (
    <img
      src={site.imageUrl}
      alt={alt ?? `${site.name}, ${site.region}, Ethiopia`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
      draggable={false}
    />
  );
}
