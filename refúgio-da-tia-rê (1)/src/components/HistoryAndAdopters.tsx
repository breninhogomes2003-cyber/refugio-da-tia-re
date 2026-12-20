import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
} from 'lucide-react';
import {
  FULL_HISTORY_MILESTONES,
  PRIMARY_MILESTONES,
} from '../data/refugioData';

export function HistoryAndAdopters() {
  const [showFullHistory, setShowFullHistory] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [imgError, setImgError] = useState(false);

  const scrollCarousel = (direction: 'prev' | 'next') => {
    const el = carouselRef.current;
    if (!el) return;
    const distance = Math.round(el.clientWidth * 0.72);
    el.scrollBy({
      left: direction === 'next' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  return (
    <>
      {/* 15 anos de história — vertical timeline matching reference screenshot */}
      <section
        id="historia"
        className="scroll-mt-16 border-t border-[#E6DAC0] bg-[#FBF2DA] py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center gap-3 text-[11px] font-bold tracking-[0.16em] uppercase text-[#8B5220]">
              <span className="h-px w-8 bg-[#C8A47A]" aria-hidden="true" />
              <span>15 anos de história</span>
              <span className="h-px w-8 bg-[#C8A47A]" aria-hidden="true" />
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#1C1814] sm:text-4xl lg:text-[2.6rem] text-balance">
              Isso não começou hoje
            </h2>
          </div>

          {/* Vertical Timeline Container */}
          <div className="mx-auto mt-14 max-w-[660px]">
            <ol className="relative space-y-12 pl-9 sm:pl-11">
              {/* Vertical hairline rail */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2 bottom-2 left-[5px] w-px bg-[#CBB697]"
              />
              {/* Accent brown segment linking 2011 onward */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-[4.5px] h-[66%] w-[2px] bg-[#8B5220]"
              />

              {PRIMARY_MILESTONES.map((item) => (
                <li key={item.year} className="relative">
                  {/* Solid brown timeline dot */}
                  <span
                    aria-hidden="true"
                    className="absolute top-2 -left-9 h-3 w-3 rounded-full bg-[#8B5220] ring-4 ring-[#FBF2DA] sm:-left-11"
                  />

                  <p className="font-display text-3xl font-semibold tabular-nums leading-none text-[#8B5220]">
                    {item.year}
                  </p>
                  <h3 className="mt-3 font-display text-lg font-bold text-[#1C1814]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[#5C5044]">
                    {item.description}
                  </p>

                  {item.year === '2011' && (
                    <figure className="mt-5 max-w-[540px]">
                      <div className="overflow-hidden border border-[#E2D4B7] bg-[#EFE3C6]">
                        <img
                          src="/assets/images/historia_2011.png"
                          alt={item.caption || 'Os primeiros resgatados do Refúgio da Tia Rê'}
                          referrerPolicy="no-referrer"
                          className="block h-auto w-full object-cover"
                        />
                      </div>
                      <figcaption className="sr-only">
                        {item.caption || 'Os primeiros resgatados do Refúgio da Tia Rê'}
                      </figcaption>
                    </figure>
                  )}
                </li>
              ))}

              {showFullHistory &&
                FULL_HISTORY_MILESTONES.map((item) => (
                  <li key={item.year} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute top-2 -left-9 h-3 w-3 rounded-full bg-[#8B5220] ring-4 ring-[#FBF2DA] sm:-left-11"
                    />
                    <p className="font-display text-3xl font-semibold tabular-nums leading-none text-[#8B5220]">
                      {item.year}
                    </p>
                    <h3 className="mt-3 font-display text-lg font-bold text-[#1C1814]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[#5C5044]">
                      {item.description}
                    </p>
                  </li>
                ))}
            </ol>

            {/* Centered outlined CTA button matching reference screenshot */}
            <div className="mt-12 flex justify-center">
              <button
                type="button"
                onClick={() => setShowFullHistory((prev) => !prev)}
                aria-expanded={showFullHistory}
                className="inline-flex min-h-[60px] min-w-[240px] cursor-pointer flex-col items-center justify-center gap-1 rounded-sm border border-[#8B5220] bg-[#FFFEFA] px-7 py-3 text-[11px] font-bold tracking-[0.08em] uppercase text-[#8B5220] transition-colors duration-150 hover:bg-[#8B5220] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5220] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF2DA]"
              >
                <span>
                  {showFullHistory ? 'Recolher história' : 'Ver a história completa'}
                </span>
                {showFullHistory ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ArrowDown className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Adotantes Carousel — Polaroid cards with amber tape matching reference screenshot */}
      <section
        id="adotantes"
        className="border-t border-[#E6DAC0] bg-[#FCF5E6] py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center gap-3 text-[11px] font-bold tracking-[0.16em] uppercase text-[#8B5220]">
              <span className="h-px w-8 bg-[#C8A47A]" aria-hidden="true" />
              <span>Adotantes</span>
              <span className="h-px w-8 bg-[#C8A47A]" aria-hidden="true" />
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#5C5044] sm:text-base">
              Histórias reais de pessoas que fazem parte da família Refúgio da Tia Rê.
            </p>
          </div>
        </div>

        {/* Horizontal scroll-snap Polaroid gallery with real uploaded photos */}
        <div className="relative mx-auto mt-10 max-w-[1280px]">
          <div
            ref={carouselRef}
            className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 py-5 sm:px-10 lg:justify-center"
          >
            {[
              {
                id: 'real-1',
                src: '/assets/aistudio/image_98b97fbe.png',
                alt: 'Adotante com o animal adotado no Refúgio da Tia Rê',
                positionClass: 'object-[50%_45%]',
                tiltClass: '-rotate-1 hover:rotate-0',
                tapeClass: '-rotate-2',
              },
              {
                id: 'real-2',
                src: '/assets/aistudio/image_98ae477a.png',
                alt: 'Adotante com o animal adotado no Refúgio da Tia Rê',
                positionClass: 'object-[50%_45%]',
                tiltClass: 'rotate-1 hover:rotate-0',
                tapeClass: 'rotate-2',
              },
              {
                id: 'real-3',
                src: '/assets/aistudio/image_51b64e70.png',
                alt: 'Adotante com o animal adotado no Refúgio da Tia Rê',
                positionClass: 'object-[50%_30%]',
                tiltClass: '-rotate-[0.6deg] hover:rotate-0',
                tapeClass: '-rotate-1',
              },
              {
                id: 'real-4',
                src: '/assets/aistudio/image_446b0f36.png',
                alt: 'Adotante com o animal adotado no Refúgio da Tia Rê',
                positionClass: 'object-[50%_18%]',
                tiltClass: 'rotate-[0.8deg] hover:rotate-0',
                tapeClass: 'rotate-2',
              },
            ].map((photo) => (
              <figure
                key={photo.id}
                className={`relative flex w-[260px] shrink-0 snap-center flex-col border border-[#E6DAC0] bg-white p-3 pb-7 shadow-[0_12px_28px_-14px_rgba(43,29,19,0.3)] transition-transform duration-200 sm:w-[275px] ${photo.tiltClass}`}
              >
                {/* Warm amber masking tape strip at top center */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-2.5 left-1/2 z-10 h-4 w-14 -translate-x-1/2 bg-[#F0B248]/90 shadow-xs ${photo.tapeClass}`}
                />
                <div className="relative aspect-square w-full overflow-hidden bg-[#F4E8CA]">
                  {imgError ? (
                    <div className="flex h-full w-full items-center justify-center p-4 text-center text-xs text-[#5C5044]">
                      {photo.alt}
                    </div>
                  ) : (
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className={`h-full w-full object-cover ${photo.positionClass}`}
                    />
                  )}
                </div>
              </figure>
            ))}
          </div>

          {/* Subtle carousel controls */}
          <div className="mx-auto mt-3 flex max-w-[1160px] items-center justify-center gap-4 px-5">
            <button
              type="button"
              onClick={() => scrollCarousel('prev')}
              aria-label="Ver histórias anteriores"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DFD2B6] bg-white text-[#8B5220] transition-colors hover:border-[#8B5220] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5220]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B5220]">
              <span>Arraste para o lado e conheça mais histórias</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </p>
            <button
              type="button"
              onClick={() => scrollCarousel('next')}
              aria-label="Ver próximas histórias"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DFD2B6] bg-white text-[#8B5220] transition-colors hover:border-[#8B5220] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5220]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
