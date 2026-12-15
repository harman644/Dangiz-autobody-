import React, { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { SmartImage } from './SmartImage';

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  title: string;
}

export function BeforeAfterSlider({ beforeSrc, afterSrc, title }: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50);

  return (
    <div className="space-y-3">
      <div className="relative w-full aspect-[16/10] overflow-hidden border border-[#123B72] select-none bg-[#06152B]">
        <SmartImage
          src={afterSrc}
          alt={`${title} after finish`}
          className="w-full h-full object-cover"
        />

        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <SmartImage
            src={beforeSrc}
            alt={`${title} before work`}
            className="w-full h-full object-cover filter brightness-90 saturate-75"
          />
        </div>

        {/* Vertical divider */}
        <div
          className="absolute top-0 bottom-0 w-[2px] bg-white pointer-events-none"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 bg-[#D71920] border border-white flex items-center justify-center shadow-lg">
            <MoveHorizontal className="w-4 h-4 text-white" />
          </div>
        </div>

        {/* Clean corner labels */}
        <span className="absolute top-3 left-3 bg-[#06152B]/85 px-2.5 py-1 text-[11px] uppercase tracking-[0.16em] text-[#C8D0DA]">
          Before
        </span>
        <span className="absolute top-3 right-3 bg-[#06152B]/85 px-2.5 py-1 text-[11px] uppercase tracking-[0.16em] text-white">
          After
        </span>

        <input
          type="range"
          min={5}
          max={95}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label={`Before and after comparison slider for ${title}`}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
        />
      </div>
      <div className="flex items-center justify-between text-xs text-[#C8D0DA]">
        <span>Drag slider to compare pre-restoration intake and finished result</span>
        <span className="tabular-nums font-mono-data">{position}%</span>
      </div>
    </div>
  );
}
