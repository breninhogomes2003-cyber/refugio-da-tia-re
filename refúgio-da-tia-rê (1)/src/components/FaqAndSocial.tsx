import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS, SOCIAL_LINKS } from '../data/refugioData';

function BrandSocialIcon({ id }: { id: string }) {
  if (id === 'youtube') {
    return (
      <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden="true">
        <rect x="1.5" y="4.5" width="21" height="15" rx="4.2" fill="#FF0000" />
        <path d="M10 9l5.5 3L10 15V9z" fill="#FFFFFF" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#1877F2" />
      <path
        d="M13.3 19v-6.1h2l.3-2.4h-2.3V9c0-.7.2-1.2 1.2-1.2h1.2V5.7a16 16 0 0 0-1.8-.1c-1.8 0-3 1.1-3 3.1v1.8H8.9v2.4h2V19h2.4z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function FaqAndSocial() {
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <>
      {/* Social / Acompanhe de perto matching reference screenshot */}
      <section className="border-t border-[#E6DAC0] bg-[#FCF5E6] py-20 lg:py-24">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center gap-3 text-[11px] font-bold tracking-[0.16em] uppercase text-[#8B5220]">
              <span className="h-px w-8 bg-[#C8A47A]" aria-hidden="true" />
              <span>Acompanhe de perto</span>
              <span className="h-px w-8 bg-[#C8A47A]" aria-hidden="true" />
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#1C1814] sm:text-4xl lg:text-[2.6rem] text-balance">
              Os resgates, todo dia, nas redes
            </h2>
          </div>

          <div className="mx-auto mt-10 grid max-w-[400px] grid-cols-2 gap-4 sm:gap-5">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.id}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[118px] flex-col items-center justify-center gap-3 rounded-lg border border-[#E6DAC0] bg-white px-4 py-6 text-center shadow-[0_8px_20px_-16px_rgba(43,29,19,0.2)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#C8A47A] hover:shadow-[0_14px_26px_-16px_rgba(43,29,19,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5220]"
              >
                <BrandSocialIcon id={social.id} />
                <span className="text-sm font-bold text-[#1C1814]">
                  {social.name}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Dúvidas frequentes */}
      <section
        id="duvidas"
        className="scroll-mt-16 border-t border-[#E6DAC0] bg-[#FBF2DA] py-20 lg:py-24"
      >
        <div className="mx-auto max-w-[900px] px-5 sm:px-8">
          <div className="text-center">
            <p className="inline-flex items-center gap-3 text-[11px] font-bold tracking-[0.16em] uppercase text-[#8B5220]">
              <span className="h-px w-8 bg-[#C8A47A]" aria-hidden="true" />
              <span>Dúvidas frequentes</span>
              <span className="h-px w-8 bg-[#C8A47A]" aria-hidden="true" />
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#1C1814] sm:text-4xl">
              Perguntas e respostas
            </h2>
          </div>

          <div className="mt-12 divide-y divide-[#E6DAC0] border-y border-[#E6DAC0]">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    className="flex min-h-[64px] w-full cursor-pointer items-center justify-between gap-4 py-5 text-left transition-colors hover:text-[#8B5220] focus-visible:outline-none focus-visible:underline underline-offset-4"
                  >
                    <span className="font-display text-lg font-medium text-[#1C1814] sm:text-xl">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#5C5044] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#8B5220]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-6 pr-8 text-base leading-relaxed text-[#5C5044]">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
