import React, { useEffect, useState } from 'react';
import { resolveMediaUrl } from '../lib/firebase';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SmartImage({ src, alt, className = '', fallbackTitle }: SmartImageProps) {
  const [resolvedSrc, setResolvedSrc] = useState<string>(
    src.startsWith('firestore-media://') ? '' : src
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);
    if (!src) {
      setFailed(true);
      return;
    }
    if (src.startsWith('firestore-media://')) {
      void resolveMediaUrl(src).then((url) => {
        if (!active) return;
        if (url) {
          setResolvedSrc(url);
        } else {
          setFailed(true);
        }
      });
    } else {
      setResolvedSrc(src);
    }
    return () => {
      active = false;
    };
  }, [src]);

  if (failed || !resolvedSrc) {
    return (
      <div
        className={`bg-gradient-to-br from-[#06152B] via-[#071D3B] to-[#123B72] flex flex-col items-center justify-center p-6 text-center border border-[#123B72]/60 ${className}`}
        aria-label={alt}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          className="text-[#C8D0DA]/50 mb-3"
          aria-hidden="true"
        >
          <path
            d="M4 22L8 13C9 11 11 10 13 10H23C25 10 27 11 28 13L32 22V27H28V24H8V27H4V22Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="10.5" cy="20" r="1.5" fill="currentColor" />
          <circle cx="25.5" cy="20" r="1.5" fill="currentColor" />
        </svg>
        <span className="font-garamond text-base tracking-wide text-[#C8D0DA]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
