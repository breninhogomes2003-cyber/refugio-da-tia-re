import { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import type { RescueTransformation } from '../data/refugioData';

interface BeforeAfterSliderProps {
  rescue: RescueTransformation;
}

export function BeforeAfterSlider({ rescue }: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50);
  const [beforeError, setBeforeError] = useState(false);
  const [afterError, setAfterError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const updatePositionFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, raw)));
  };

  return (
    <figure className="flex flex-col">
      <div
        ref={containerRef}
        className="group relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-[#E6DAC0] bg-[#F4E8CA] select-none touch-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          updatePositionFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons !== 1 && e.pointerType === 'mouse') return;
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            updatePositionFromClientX(e.clientX);
          }
        }}
      >
        {/* AFTER Image (base layer — right side visible) */}
        {afterError ? (
          <div className="flex h-full w-full items-center justify-center bg-[#F4E8CA] p-6 text-center text-sm text-[#159947]">
            {rescue.afterAlt}
          </div>
        ) : (
          <img
            src={rescue.afterImage}
            alt={rescue.afterAlt}
            referrerPolicy="no-referrer"
            draggable={false}
            onError={() => setAfterError(true)}
            className="h-full w-full object-cover object-center"
          />
        )}

        {/* BEFORE Image (clipped overlay — left side visible) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          {beforeError ? (
            <div className="flex h-full w-full items-center justify-center bg-[#EFE3C6] p-6 text-center text-sm text-[#5C5044]">
              {rescue.beforeAlt}
            </div>
          ) : (
            <img
              src={rescue.beforeImage}
              alt={rescue.beforeAlt}
              referrerPolicy="no-referrer"
              draggable={false}
              onError={() => setBeforeError(true)}
              className="h-full w-full object-cover object-center"
            />
          )}
        </div>

        {/* Contrast labels inside photo corners */}
        <span
          className="pointer-events-none absolute top-3.5 left-3.5 rounded bg-[#1C1814]/75 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm"
          aria-hidden="true"
        >
          Antes
        </span>
        <span
          className="pointer-events-none absolute top-3.5 right-3.5 rounded bg-[#159947]/90 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm"
          aria-hidden="true"
        >
          Depois
        </span>

        {/* Divider line & circular handle */}
        <div
          className="pointer-events-none absolute inset-y-0 w-px bg-white/95 shadow-[0_0_8px_rgba(0,0,0,0.35)]"
          style={{ left: `${position}%` }}
          aria-hidden="true"
        >
          <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#E6DAC0] bg-white text-[#1C1814] shadow-md transition-transform duration-150 group-hover:scale-105">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>

        {/* Accessible native range input overlay for keyboard & screen readers */}
        <input
          type="range"
          min={4}
          max={96}
          value={Math.round(position)}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label={`Comparar foto antes e depois de ${rescue.name}`}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0 focus-visible:opacity-100 focus-visible:outline-none"
          style={{ WebkitAppearance: 'none', appearance: 'none' }}
        />
      </div>

      {/* Editorial caption */}
      <figcaption className="mt-4 flex flex-col gap-1.5 border-t border-[#E6DAC0] pt-3.5">
        <div className="flex items-baseline justify-between gap-4">
          <span className="font-display text-lg font-medium text-[#1C1814]">
            {rescue.name}
          </span>
          <span className="text-xs font-medium text-[#159947] whitespace-nowrap shrink-0">
            {rescue.statusLabel}
          </span>
        </div>
        <p className="text-sm leading-relaxed text-[#5C5044]">{rescue.story}</p>
      </figcaption>
    </figure>
  );
}
