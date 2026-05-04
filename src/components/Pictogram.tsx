import { useEffect, useState } from 'react';
import { getPictogramUrl, FALLBACK_EMOJIS } from '../lib/arasaac';

interface PictogramProps {
  keyword: string;
  fallbackEmoji?: string;
  size?: number;
  showLabel?: boolean;
}

export function Pictogram({ 
  keyword, 
  fallbackEmoji,
  size = 80,
  showLabel = false
}: PictogramProps) {
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let mounted = true;
    getPictogramUrl(keyword).then(url => {
      if (mounted) {
        setImgUrl(url);
        setLoading(false);
      }
    });
    return () => { mounted = false; };
  }, [keyword]);

  const emoji = fallbackEmoji || FALLBACK_EMOJIS[keyword.toLowerCase()] || FALLBACK_EMOJIS.default;

  return (
    <div className="flex flex-col items-center justify-center shrink-0" style={{ width: size }}>
      {loading ? (
        <div className="pictogram-skeleton" style={{ width: size, height: size }} />
      ) : imgUrl && !error ? (
        <img
          src={imgUrl}
          alt={keyword}
          width={size}
          height={size}
          className="rounded-xl object-contain shadow-sm"
          referrerPolicy="no-referrer"
          onError={() => setError(true)}
        />
      ) : (
        <span style={{ fontSize: size * 0.72 }} className="block text-center leading-none">
          {emoji}
        </span>
      )}
      {showLabel && (
        <p className="mt-1 text-center text-[10px] uppercase font-righteous tracking-wider text-gray-500">
          {keyword}
        </p>
      )}
    </div>
  );
}
